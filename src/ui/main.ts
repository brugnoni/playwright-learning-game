import { level1 } from '../challenges.ts';
import type { RunResult } from '../runner.ts';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const code = byId<HTMLTextAreaElement>('code');
const runButton = byId<HTMLButtonElement>('run');
const status = byId<HTMLParagraphElement>('status');
const message = byId<HTMLPreElement>('message');
const nextButton = byId<HTMLButtonElement>('next');

let challengeIndex = 0;
const challenge = () => level1[challengeIndex];

function showChallenge() {
  byId('challenge-title').textContent = `Challenge ${challengeIndex + 1}`;
  byId('goal').textContent = challenge().goal;
  byId<HTMLIFrameElement>('sandbox').src = `/sandbox/${challenge().sandboxPage}`;
  code.value = challenge().starterCode;
  nextButton.hidden = true;
  show('', '');
}
showChallenge();

nextButton.addEventListener('click', () => {
  challengeIndex += 1;
  showChallenge();
});

function show(text: string, className: string, details = '') {
  status.textContent = text;
  status.className = className;
  message.textContent = details;
  message.hidden = !details;
}

runButton.addEventListener('click', async () => {
  runButton.disabled = true;
  // Hidden during a run so the Player cannot leave before the result arrives.
  nextButton.hidden = true;
  show('Running…', '');
  try {
    const response = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challenge().id, code: code.value }),
    });
    const body = await response.json().catch(() => ({ error: `Server error ${response.status}.` }));
    if (!response.ok) show('Could not run your code.', 'failed', body.error);
    else {
      const result = body as RunResult;
      if (result.passed) {
        show('Passed!', 'passed');
        nextButton.hidden = challengeIndex === level1.length - 1;
      }
      else show('Failed', 'failed', result.message);
    }
  } catch (error) {
    show('Could not reach the game server.', 'failed', String(error));
  } finally {
    runButton.disabled = false;
  }
});
