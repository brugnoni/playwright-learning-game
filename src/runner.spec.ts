import { test, expect } from '@playwright/test';
import { level1 } from './challenges.ts';
import { runChallenge } from './runner.ts';

for (const challenge of level1) {
  test.describe(challenge.id, () => {
    test('the catalog solution passes', async () => {
      const result = await runChallenge(challenge, challenge.solution);
      expect(result.message).toBe('');
      expect(result.passed).toBe(true);
    });

    test('a test that checks nothing real fails', async () => {
      const result = await runChallenge(challenge, 'expect(1).toBe(1);\n');
      expect(result.passed).toBe(false);
      expect(result.message).toContain(
        challenge.wrongTextPage ? 'does not check the text' : `Goal not reached: ${challenge.goal}`,
      );
    });

    for (const escape of ['test.skip();', 'test.fail();']) {
      test(`skipping the check with ${escape} fails`, async () => {
        const result = await runChallenge(challenge, `${escape}\n`);
        expect(result.passed).toBe(false);
      });
    }
  });
}

test('a wrong locator fails with Playwright\'s message', async () => {
  const result = await runChallenge(level1[0], "await page.getByRole('button', { name: 'Stop the hunt' }).click();\n");
  expect(result.passed).toBe(false);
  expect(result.message).toContain("getByRole('button', { name: 'Stop the hunt' })");
});

test('code that never ends is stopped', async () => {
  const result = await runChallenge(level1[0], 'while (true) {}\n');
  expect(result.passed).toBe(false);
  expect(result.message).toContain('took too long');
});

test('an assertion on the wrong text fails with Playwright\'s message', async () => {
  const assertion = level1.find((challenge) => challenge.wrongTextPage)!;
  const result = await runChallenge(assertion, "await expect(page.getByRole('status')).toHaveText('Bug report failed');\n");
  expect(result.passed).toBe(false);
  expect(result.message).toContain('toHaveText');
  expect(result.message).toContain('Bug report sent');
});
