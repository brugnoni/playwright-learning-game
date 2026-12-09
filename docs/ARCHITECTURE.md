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

<!--
Fill in as it appears:
- Modules, what each owns, and the allowed direction of imports.
- Where state lives and who may write it.
- External systems.
Leave out anything a directory listing already shows.
-->
