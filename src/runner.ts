import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import type { JSONReport, JSONReportSuite, JSONReportTestResult, TestError } from '@playwright/test/reporter';
import type { Challenge } from './challenges.ts';

export type RunResult = { passed: boolean; message: string };

const root = fileURLToPath(new URL('..', import.meta.url));
// The Player's code is spliced into a test file on purpose: running it is the product (docs/adr/0001-local-execution.md).
// Runs live inside the project so the generated test resolves @playwright/test from node_modules.
const runsDir = join(root, '.runs');
const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
// The time limit the Player sees: Playwright stops a test that waits longer, such as on a locator that matches nothing.
const timeLimitMs = 5_000;
// Backstop for code that blocks the worker, such as an endless loop, which Playwright's own timeout cannot stop.
// It also covers starting Playwright and the browser, so it is longer than the time limit.
const runLimitMs = 15_000;
const tooLong = `Your test took longer than the ${timeLimitMs / 1000} second time limit and was stopped.`;

/** Deletes run folders left behind when the server stopped during a run. Call before any run starts. */
export async function clearRuns(): Promise<void> {
  await rm(runsDir, { recursive: true, force: true });
}

export async function runChallenge(challenge: Challenge, code: string): Promise<RunResult> {
  const first = await runOnce(challenge.sandboxPage, challenge, code);
  if (!first.passed || !challenge.wrongTextPage) return first;
  // An assertion leaves no effect, so a test that checks nothing would pass. It must also fail on the page with the wrong text.
  const second = await runOnce(challenge.wrongTextPage, challenge, code);
  if (second.passed) {
    return { passed: false, message: 'Your test also passed on a page with the wrong text, so it does not check the text. Make the assertion compare the text you expect.' };
  }
  return { passed: true, message: '' };
}

async function runOnce(page: string, challenge: Challenge, code: string): Promise<RunResult> {
  await mkdir(runsDir, { recursive: true });
  const dir = await mkdtemp(join(runsDir, 'run-'));
  try {
    await writeFile(join(dir, 'playwright.config.ts'), config);
    await writeFile(join(dir, 'challenge.spec.ts'), testFile(page, challenge, code));
    const { stdout, stderr, timedOut } = await runPlaywright(dir);
    if (timedOut) return { passed: false, message: `Your code ran for ${runLimitMs / 1000} seconds without finishing and was stopped. Look for a loop that never ends.` };
    const report = parseReport(stdout) ?? { status: 'failed', errors: [{ message: stderr }] };
    if (report.status === 'passed') return { passed: true, message: '' };
    if (report.status === 'syntaxError') return { passed: false, message: syntaxErrorMessage(report.error, code) };
    const messages = report.errors.flatMap((error) => error.message ?? []);
    if (report.status === 'timedOut') {
      // Playwright's call log stays: it shows what the test was waiting for.
      const details = messages.filter((text) => !/^Test timeout of \d+ms exceeded\.$/.test(text));
      return { passed: false, message: readable([`${tooLong} A locator or assertion that never matches waits until the limit, so check that yours matches the page.`, ...details]) };
    }
    return { passed: false, message: readable(messages) || 'Your test did not run to the end. If you used test.skip() or test.fail(), remove it.' };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function readable(messages: string[]): string {
  return stripVTControlCharacters(messages.join('\n\n')).trim();
}

// Babel reports the line in the generated test file, so it is shifted back to the Player's own line.
function syntaxErrorMessage(error: TestError, code: string): string {
  const reason = error.message?.match(/^SyntaxError: .*?: (.+) \(\d+:\d+\)$/m)?.[1] ?? 'the code cannot be read';
  const lastLine = code.trimEnd().split('\n').length;
  // An unclosed bracket or quote is reported after the Player's code ends, so the line is capped at their last one.
  const line = Math.min(Math.max((error.location?.line ?? 0) - codeStartLine + 1, 1), lastLine);
  return `Your code has a syntax error on line ${line}: ${reason}. Look for a missing or extra bracket, quote or comma, fix it and run again.`;
}

const config = `export default {
  testDir: '.',
  timeout: ${timeLimitMs},
  reporter: 'json',
  workers: 1,
  use: { browserName: 'chromium' },
};
`;

function testHead(sandboxPage: string): string {
  const url = pathToFileURL(join(root, 'public', 'sandbox', sandboxPage)).href;
  return `import { test, expect } from '@playwright/test';

test('Challenge', async ({ page }) => {
  await page.goto(${JSON.stringify(url)});
  await (async () => {
`;
}

// The line of the generated test file where the Player's code starts. The head has the same line count for every Challenge.
const codeStartLine = testHead('').split('\n').length;

function testFile(sandboxPage: string, challenge: Challenge, code: string): string {
  const effectCheck =
    challenge.expectedEffect === undefined
      ? ''
      : `
  // shortcut: the Player can set data-effect directly with page.evaluate and pass; accepted for a learning game.
  const effect = await page.locator('body').getAttribute('data-effect');
  if (effect !== ${JSON.stringify(challenge.expectedEffect)}) {
    throw new Error(${JSON.stringify(`Goal not reached: ${challenge.goal}`)});
  }`;
  return `${testHead(sandboxPage)}${code}
  })();${effectCheck}
});
`;
}

function runPlaywright(cwd: string): Promise<{ stdout: string; stderr: string; timedOut: boolean }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, 'test', '--config', 'playwright.config.ts'], {
      cwd,
      env: { ...process.env, FORCE_COLOR: '0' },
      // A process group lets killTree stop Playwright's workers and browser too on POSIX.
      detached: process.platform !== 'win32',
    });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child.pid);
    }, runLimitMs);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', () => {
      clearTimeout(timer);
      resolve({ stdout, stderr, timedOut });
    });
  });
}

function killTree(pid: number | undefined): void {
  if (pid === undefined) return;
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(pid), '/T', '/F']);
  else process.kill(-pid, 'SIGKILL');
}

type Report =
  | { status: 'passed' | 'failed' | 'timedOut'; errors: TestError[] }
  | { status: 'syntaxError'; error: TestError };

// The exit code is not enough: test.skip() and test.fail() exit 0 without reaching the goal.
function parseReport(stdout: string): Report | undefined {
  let report: JSONReport;
  try {
    report = JSON.parse(stdout);
  } catch {
    return undefined;
  }
  const results: JSONReportTestResult[] = [];
  const collect = (suite: JSONReportSuite): void => {
    for (const spec of suite.specs) for (const test of spec.tests) results.push(...test.results);
    suite.suites?.forEach(collect);
  };
  report.suites.forEach(collect);
  const syntaxError = report.errors.find((error) => error.message?.startsWith('SyntaxError:'));
  if (syntaxError) return { status: 'syntaxError', error: syntaxError };
  const errors = [...report.errors, ...results.flatMap((result) => result.errors)];
  if (results.some((result) => result.status === 'timedOut')) return { status: 'timedOut', errors };
  const passed = results.length > 0 && results.every((result) => result.status === 'passed');
  return { status: passed ? 'passed' : 'failed', errors };
}
