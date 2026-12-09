import { test, expect } from '@playwright/test';

const body = { challengeId: 'click-the-button', code: '' };

test('another website cannot run code on the Player\'s machine', async ({ request }) => {
  const response = await request.post('/api/run', { data: body, headers: { Origin: 'https://evil.example' } });
  expect(response.status()).toBe(403);
});

test('a body that is not an object is rejected as invalid', async ({ request, baseURL }) => {
  const response = await request.post('/api/run', { data: 'null', headers: { Origin: baseURL!, 'Content-Type': 'application/json' } });
  expect(response.status()).toBe(400);
});
