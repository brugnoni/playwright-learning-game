# Playwright Learning Game

A browser game that teaches Playwright test automation to manual QA testers. You help Boog Johnson, an insect who tests software, by writing real Playwright code, Level by Level.

The game runs on your machine: a local server executes your code with real Playwright against the game's own pages. See `docs/adr/0001-local-execution.md`.

## Requirements

- Node.js 24 or later

## Setup

```sh
npm install
npx playwright install chromium
```

## Run

```sh
npm start
```

The game opens in your browser at http://127.0.0.1:5173. It is reachable only from your own machine.

## Develop

`sh scripts/check` runs the full quality gate (secrets, links, dependency audit, lint, types, tests). The pre-commit hook and CI run it too.
