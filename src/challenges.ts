export type Challenge = {
  id: string;
  goal: string;
  /** File under public/sandbox/ that the Player's code runs against. */
  sandboxPage: string;
  /** Value the Sandbox page writes to its body's data-effect attribute once the goal is reached. Absent for an assertion Challenge, which leaves no effect. */
  expectedEffect?: string;
  /** Assertion Challenge only: a copy of the Sandbox page with the wrong text, on which the Player's test must fail. */
  wrongTextPage?: string;
  solution: string;
  starterCode: string;
};

export const level1: Challenge[] = [
  {
    id: 'click-the-button',
    goal: 'Boog needs to start the bug hunt. Click the "Start the hunt" button.',
    sandboxPage: 'click-the-button.html',
    expectedEffect: 'hunt-started',
    solution: "await page.getByRole('button', { name: 'Start the hunt' }).click();\n",
    starterCode: '// Find the button and click it\n',
  },
  {
    id: 'type-into-a-field',
    goal: 'Boog found a bug and must report it. Type "Button does nothing" into the "Bug title" field.',
    sandboxPage: 'type-into-a-field.html',
    expectedEffect: 'bug-title:Button does nothing',
    solution: "await page.getByLabel('Bug title').fill('Button does nothing');\n",
    starterCode: '// Find the field and type the bug title\n',
  },
  {
    id: 'check-a-text',
    goal: 'Boog filed the bug report. Check that the page shows the confirmation "Bug report sent".',
    sandboxPage: 'check-a-text.html',
    wrongTextPage: 'check-a-text-wrong.html',
    solution: "await expect(page.getByRole('status')).toHaveText('Bug report sent');\n",
    starterCode: '// Find the confirmation and assert its text\n',
  },
];
