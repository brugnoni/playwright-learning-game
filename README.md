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

The game is not playable yet. The first Level is in progress.

## Develop

`sh scripts/check` runs the full quality gate (secrets, links, dependency audit, lint, types, tests). The pre-commit hook and CI run it too.
