import { level1 } from '../challenges.ts';
import type { RunResult } from '../runner.ts';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const code = byId<HTMLTextAreaElement>('code');
const runButton = byId<HTMLButtonElement>('run');
const status = byId<HTMLParagraphElement>('status');
const message = byId<HTMLPreElement>('message');

const challenge = level1[0];
byId('challenge-title').textContent = 'Challenge 1';
byId('goal').textContent = challenge.goal;
byId<HTMLIFrameElement>('sandbox').src = `/sandbox/${challenge.sandboxPage}`;
code.value = challenge.starterCode;

function show(text: string, className: string, details = '') {
  status.textContent = text;
  status.className = className;
  message.textContent = details;
  message.hidden = !details;
}

runButton.addEventListener('click', async () => {
  runButton.disabled = true;
  show('Running…', '');
  try {
    const response = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challenge.id, code: code.value }),
    });
    const body = await response.json().catch(() => ({ error: `Server error ${response.status}.` }));
    if (!response.ok) show('Could not run your code.', 'failed', body.error);
    else {
      const result = body as RunResult;
      if (result.passed) show('Passed!', 'passed');
      else show('Failed', 'failed', result.message);
    }
  } catch (error) {
    show('Could not reach the game server.', 'failed', String(error));
  } finally {
    runButton.disabled = false;
  }
});
