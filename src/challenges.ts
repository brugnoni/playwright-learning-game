export type Challenge = {
  id: string;
  goal: string;
  /** File under public/sandbox/ that the Player's code runs against. */
  sandboxPage: string;
  /** Value the Sandbox page writes to its body's data-effect attribute once the goal is reached. */
  expectedEffect: string;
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
];
