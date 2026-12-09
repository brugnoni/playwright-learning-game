import { test, expect } from '@playwright/test';
import { level1 } from '../src/challenges.ts';

test('the Player solves Challenge 1 through the game UI', async ({ page }) => {
  const challenge = level1[0];
  await page.goto('/');
  await expect(page.getByText(challenge.goal)).toBeVisible();
  await page.getByRole('textbox', { name: 'Your code' }).fill(challenge.solution);
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });
});
