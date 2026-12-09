import { test, expect } from '@playwright/test';
import { level1 } from '../src/challenges.ts';

test('the Player solves Challenge 1 through the game UI and moves on', async ({ page }) => {
  const [first, second, third] = level1;
  await page.goto('/');
  await expect(page.getByText(first.goal)).toBeVisible();
  await page.getByRole('textbox', { name: 'Your code' }).fill(first.solution);
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });

  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('button', { name: 'Next Challenge' })).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Next Challenge' }).click();
  await expect(page.getByRole('heading', { name: 'Challenge 2' })).toBeVisible();
  await expect(page.getByText(second.goal)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your code' })).toHaveValue(second.starterCode);
  await expect(page.getByRole('status')).toHaveText('');

  await page.getByRole('textbox', { name: 'Your code' }).fill(second.solution);
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });
  await page.getByRole('button', { name: 'Next Challenge' }).click();
  await expect(page.getByRole('heading', { name: 'Challenge 3' })).toBeVisible();
  await expect(page.getByText(third.goal)).toBeVisible();
  await page.getByRole('textbox', { name: 'Your code' }).fill(third.solution);
  await page.getByRole('button', { name: 'Run' }).click();
  await expect(page.getByRole('status')).toHaveText('Passed!', { timeout: 30_000 });
  await expect(page.getByRole('button', { name: 'Next Challenge' })).toBeHidden();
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
