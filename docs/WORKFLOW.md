# Workflow

## Phases

Move to the next phase when the user says so. A small, clear fix may go straight to Build.

| Phase | Done when |
|---|---|
| Align | Every open decision is answered by the user |
| Spec | Behavior, scope and out-of-scope are written down |
| Slice | Each ticket is a thin end-to-end change that can ship alone |
| Build | The ticket's behavior is tested and `check` passes |
| Review | Findings are fixed or explicitly declined by the user |
| Ship | The user approved, it merged, and `main` is still green |

## Claiming a ticket

- A ticket is a GitHub issue. Agents take issues labelled `ready-for-agent`.
- An issue with an open PR is taken. Do not start one.
- To claim issue 42: branch `42-short-slug` from `main`, push it and open a draft PR whose body says `Closes #42`, before any other work.

## Building a ticket

This order replaces the one in `/implement`.

1. Note the starting commit of the branch.
2. Build test first (see `TESTING_AND_REVIEW.md`) until `check` passes.
3. Commit and push the branch. Merging waits for the user.
4. Review the commits since the starting commit (`mattpocock-skills:code-review`, the starting commit as its fixed point).
5. Fix the findings, rerun `check` and commit the fixes separately. Tell the user any finding left unfixed and why.

## Git

- Trunk-based: `main` is always deployable and changes only through a PR.
- Short-lived branches, squash merge: each PR becomes one commit on `main`.
- One PR, one reason. A refactor and a behavior change go in separate PRs.
- Merge one PR at a time. Before merging, update the branch from `main` and let `check` pass again.
- Never force-push `main`.

## Parallel agents

- One chat = one ticket = one branch = one worktree = one PR.
- Before editing, list the files you expect to change and compare them with open branches and PRs. On overlap, stop and tell the user.
- A cross-cutting rename or move runs alone, merges first, and other branches then update from `main`.
- Delegated agents get explicit file ownership and do not commit; the agent that delegated reviews and commits.
- Anything worth keeping is committed or copied out before a worktree is removed; ignored files vanish with it.

## Handing off

Each branch keeps its own `docs/handoff/<BRANCH_NAME>.md` (branch name in `UPPER_SNAKE_CASE`, `/` becomes `_`), updated in the same commits as the work, so parallel branches never edit the same file. Sections: Goal, Status, Decisions, Pending, How to verify.

Before merge, move what stays true to the document that owns it (`GLOSSARY.md`, `docs/ARCHITECTURE.md`, `docs/CI_CD.md`, an ADR), then delete the branch file. If work remains, keep the file and say so in the PR.
