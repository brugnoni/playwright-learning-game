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

test('the Player can fix a syntax error and run again', async ({ page }) => {
  const challenge = level1[0];
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: 'Your code' });
  await editor.fill('await (;');
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Failed', { timeout: 30_000 });
  await expect(page.getByText('syntax error on line 1')).toBeVisible();
  await editor.fill(challenge.solution);
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });
});
