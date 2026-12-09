# Testing and review

## Testing

- Logic and rules are built test first: failing test, make it pass, simplify.
- A bug gets a failing regression test before its fix.
- Test through public interfaces, so a refactor that keeps behavior keeps tests green.
- Tests are deterministic: control time, randomness, network and order. A flaky test is a bug to fix now.
- Mock only what you cannot run: external services and the clock.
- No coverage threshold. The bar is that breaking the behavior breaks a test.
- Keep a few end-to-end tests for the paths that must never break.

## Review

Review the whole branch diff before merge, on two separate axes:

- **Spec:** does it do what was asked, all of it and nothing more?
- **Quality:** correctness, security, data loss, error paths, untested risk, then anything to delete, merge or simplify.

Each finding names the file, the concrete input or state, and the wrong result. Verify a finding before reporting it.

Before merge, in this order:

1. Large or structural branch only: suggest `/thermo-nuclear-code-quality-review` on the branch diff. It may propose bold restructures when they delete complexity.
2. Once per branch that changes code: run the built-in `/code-review medium` to find bugs. Skip docs-only branches.
3. Fix, rerun `check` and report the results to the user before the merge.

The goal of every review: fewer concepts, fewer branches, fewer lines.
