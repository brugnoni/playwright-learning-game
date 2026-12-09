# Project rules

A browser game that teaches Playwright test automation to manual QA testers who are new to automation. The Player writes real Playwright code, Level by Level, and runs it locally against the game's Sandbox pages.

## Always

- **The user steers.** Ask until the intent is clear before changing anything. The user picks each phase.
- **Ask for approval, each time, before** push to `main`, merge, deploy, release, deleting data or files you did not create, and adding a paid or remote service. Local commits are fine once `check` passes. Pushing your own branch and opening or updating its draft PR need no approval.
- **`check` is the gate.** `sh scripts/check` passes before every commit. Fix the cause of a failure; hooks and tests stay on.
- **Never merge a PR whose CI `check` is not green.** This holds even where the plan cannot enforce it.
- **Smallest complete change.** Reuse the codebase, then the standard library, then the platform, then an installed dependency, then write new code.
- **Evidence over claims.** Report what you ran and what it printed. Say what you skipped.
- **Use the glossary.** Names in code, docs and replies follow `GLOSSARY.md`.
- **Markdown file names** are `UPPER_SNAKE_CASE.md` (for example `CI_CD.md`), including files a skill generates. Exceptions: ADRs are `NNNN-slug.md`, and a name a tool reads by path stays as the tool expects (for example `docs/agents/*.md`).
- **Keep secrets out of the repository.**
- **Commits:** a brief subject and a short description. No `Co-Authored-By` or other attribution lines.

## Read before you

| When you are about to | Read |
|---|---|
| write or change code | `docs/CODING_STANDARDS.md` |
| add a module, dependency or boundary, or restructure | `docs/ARCHITECTURE.md` |
| create, move or name files and folders | `docs/ORGANIZATION.md` |
| start work, branch, commit, open a PR or run agents in parallel | `docs/WORKFLOW.md` |
| write tests, fix a bug or review a change | `docs/TESTING_AND_REVIEW.md` |
| touch the gate, CI, deploy or releases | `docs/CI_CD.md` |
| handle secrets, user input, dependencies or permissions | `docs/SECURITY.md` |
| pick a skill for a task | `docs/SKILLS.md` |

Past decisions live in `docs/adr/`. Check it before reopening one.

## Agent skills

### Issue tracker

Tickets are GitHub Issues, handled with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The skills' five default labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the root. See `docs/agents/domain.md`.

## Keeping these documents true

One fact lives in one place. Change a document in the same commit that changes the behavior it describes. When the code or config already says it, do not repeat it here. Delete rules that stopped changing what anyone does.
