import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import type { JSONReport, JSONReportSuite, JSONReportTestResult } from '@playwright/test/reporter';
import type { Challenge } from './challenges.ts';

export type RunResult = { passed: boolean; message: string };

const root = fileURLToPath(new URL('..', import.meta.url));
// The Player's code is spliced into a test file on purpose: running it is the product (docs/adr/0001-local-execution.md).
// Runs live inside the project so the generated test resolves @playwright/test from node_modules.
const runsDir = join(root, '.runs');
const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
// Backstop for code that blocks the worker, such as an endless loop, which Playwright's own timeout cannot stop.
const runLimitMs = 15_000;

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
    if (timedOut) {
      return { passed: false, message: `Your code took too long and was stopped after ${runLimitMs / 1000} seconds. Look for a loop that never ends.` };
    }
    const report = parseReport(stdout) ?? { passed: false, messages: [stderr] };
    if (report.passed) return { passed: true, message: '' };
    const message = stripVTControlCharacters(report.messages.join('\n\n')).trim();
    return { passed: false, message: message || 'Your test did not run to the end. If you used test.skip() or test.fail(), remove it.' };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const config = `export default {
  testDir: '.',
  // shortcut: a fixed 5 s limit with Playwright's own timeout message; issue #6 adds a clear time-limit message.
  timeout: 5000,
  reporter: 'json',
  workers: 1,
  use: { browserName: 'chromium' },
};
`;

function testFile(sandboxPage: string, challenge: Challenge, code: string): string {
  const url = pathToFileURL(join(root, 'public', 'sandbox', sandboxPage)).href;
  const effectCheck =
    challenge.expectedEffect === undefined
      ? ''
      : `
  // shortcut: the Player can set data-effect directly with page.evaluate and pass; accepted for a learning game.
  const effect = await page.locator('body').getAttribute('data-effect');
  if (effect !== ${JSON.stringify(challenge.expectedEffect)}) {
    throw new Error(${JSON.stringify(`Goal not reached: ${challenge.goal}`)});
  }`;
  return `import { test, expect } from '@playwright/test';

test('Challenge', async ({ page }) => {
  await page.goto(${JSON.stringify(url)});
  await (async () => {
${code}
  })();
${effectCheck}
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

// The exit code is not enough: test.skip() and test.fail() exit 0 without reaching the goal.
function parseReport(stdout: string): { passed: boolean; messages: string[] } | undefined {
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
  const errors = [...report.errors, ...results.flatMap((result) => result.errors)];
  return {
    passed: results.length > 0 && results.every((result) => result.status === 'passed'),
    messages: errors.flatMap((error) => error.message ?? []),
  };
}
