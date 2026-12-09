import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import type { JSONReport, JSONReportSuite } from '@playwright/test/reporter';
import type { Challenge } from './challenges.ts';

export type RunResult = { passed: boolean; message: string };

const root = fileURLToPath(new URL('..', import.meta.url));
// Runs live inside the project so the generated test resolves @playwright/test from node_modules.
const runsDir = join(root, '.runs');
const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');

export async function runChallenge(challenge: Challenge, code: string): Promise<RunResult> {
  await mkdir(runsDir, { recursive: true });
  const dir = await mkdtemp(join(runsDir, 'run-'));
  try {
    await writeFile(join(dir, 'playwright.config.ts'), config);
    await writeFile(join(dir, 'challenge.spec.ts'), testFile(challenge, code));
    const { exitCode, stdout, stderr } = await runPlaywright(dir);
    const messages = parseMessages(stdout) ?? [stderr];
    return {
      passed: exitCode === 0,
      message: exitCode === 0 ? '' : stripVTControlCharacters(messages.join('\n\n')).trim(),
    };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const config = `export default {
  testDir: '.',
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

function parseMessages(stdout: string): string[] | undefined {
  let report: JSONReport;
  try {
    report = JSON.parse(stdout);
  } catch {
    return undefined;
  }
  const errors = [...report.errors];
  const collect = (suite: JSONReportSuite): void => {
    for (const spec of suite.specs)
      for (const test of spec.tests)
        for (const result of test.results) errors.push(...result.errors);
    suite.suites?.forEach(collect);
  };
  report.suites.forEach(collect);
  return errors.flatMap((error) => error.message ?? []);
}
