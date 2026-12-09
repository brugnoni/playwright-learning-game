# Organization

## Layout

```
AGENTS.md      rules every agent loads
GLOSSARY.md    domain language
README.md      what it is, how to run it
docs/          detail documents, adr/, agents/ (skill config) and handoff/ (one file per open branch)
scripts/       check and other project commands
src/           product code
tests/         tests that exercise the built product
```

The stack's own convention wins over this layout. Create a folder when its first file exists.

## Rules

- Group by feature or domain concept before grouping by technical kind.
- Keep things that change together next to each other, unit tests included.
- Avoid `utils`, `helpers` and `common` as dumping grounds; name a file for what it holds.
- Markdown naming follows the rule in `AGENTS.md`.
- One naming convention per language, the one its community uses.
- Generated output and local scratch files stay out of version control.
