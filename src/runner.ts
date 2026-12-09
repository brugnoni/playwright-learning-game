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

export async function runChallenge(challenge: Challenge, code: string): Promise<RunResult> {
  await mkdir(runsDir, { recursive: true });
  const dir = await mkdtemp(join(runsDir, 'run-'));
  try {
    await writeFile(join(dir, 'playwright.config.ts'), config);
    await writeFile(join(dir, 'challenge.spec.ts'), testFile(challenge, code));
    const { stdout, stderr } = await runPlaywright(dir);
    const report = parseReport(stdout) ?? { passed: false, messages: [stderr] };
    if (report.passed) return { passed: true, message: '' };
    const message = stripVTControlCharacters(report.messages.join('\n\n')).trim();
    return { passed: false, message: message || 'Your test did not run to the end. Remove test.skip() or test.fail().' };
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

function testFile(challenge: Challenge, code: string): string {
  const url = pathToFileURL(join(root, 'public', 'sandbox', challenge.sandboxPage)).href;
  return `import { test, expect } from '@playwright/test';

test('Challenge', async ({ page }) => {
  await page.goto(${JSON.stringify(url)});
  await (async () => {
${code}
  })();
  const effect = await page.locator('body').getAttribute('data-effect');
  if (effect !== ${JSON.stringify(challenge.expectedEffect)}) {
    throw new Error(${JSON.stringify(`Goal not reached: ${challenge.goal}`)});
  }
});
`;
}

function runPlaywright(cwd: string): Promise<{ exitCode: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, 'test', '--config', 'playwright.config.ts'], {
      cwd,
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', reject);
    child.on('close', (exitCode) => resolve({ exitCode, stdout, stderr }));
  });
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
