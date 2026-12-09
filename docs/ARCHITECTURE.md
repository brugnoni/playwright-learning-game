# Architecture

Principles that hold for a script, a service or a large system. Record the project's actual shape under "This project".

## Principles

- **Deep modules:** a small interface hiding a lot of behavior. A module that only forwards calls should be removed.
- **One owner per rule.** Each business rule and piece of data has a single source of truth that others call.
- **Dependencies point one way**, from the edges (UI, transport, storage) toward the core. No cycles.
- **A boundary needs a reason:** a second implementation, a test that cannot run otherwise, or a part that changes at a different pace.
- **Public interfaces are contracts.** Version stored data and external APIs, and keep a migration path.

## Growing

Start with the fewest modules that work. Split when one part has two unrelated reasons to change or keeps causing merge conflicts. Add processes, services or repositories only when one deployable unit demonstrably cannot do the job.

## Decisions

Write an ADR (`docs/adr/`) only when a decision is hard to reverse, surprising without context, and the result of a real trade-off.

## This project

- **Challenge catalog** (`src/challenges.ts`): Levels and Challenges as data. Imports nothing.
- **Challenge runner** (`src/runner.ts`): the deep module. Takes a Challenge and the Player's code, runs it with real Playwright in a child process against the Sandbox page, opened by file URL so the runner does not depend on the server, and returns passed plus a message. Temporary run files live in `.runs/` and are deleted after each run.
- **Local server** (`vite.config.ts`): the Vite dev server, bound to 127.0.0.1, serves the UI and `public/sandbox/`, and exposes `POST /api/run`, which calls the runner. It accepts only same-origin requests; Vite's host check blocks other hosts.
- **Game UI** (`index.html`, `src/ui/`): reads the catalog directly and runs code only through `/api/run`.
- Imports point toward the catalog: UI and server → runner → catalog.
