# Coding standards

Formatting, import order and lint rules belong to tools run by `check`. This file holds what tools cannot decide.

## Design

- Write code only for a need that exists now. Options, layers and extension points arrive with their second real use.
- Prefer deleting to adding, and a concept removed to a concept renamed.
- A function or module does one thing its name states.
- Make invalid states unrepresentable where the language allows it.
- Pass dependencies in. Hidden globals make behavior untestable.
- Keep core rules pure; push I/O, time and randomness to the edges and inject them.

## Names

- Domain terms come from `GLOSSARY.md`, spelled the same everywhere.
- Name by what it means to the caller, not by how it is built.

## Errors

- Validate at trust boundaries (user input, network, files, environment). Inside them, trust your types.
- Fail loudly and early, with a message saying what failed and with which value.
- Catch an error only to handle it, add context or protect data.

## Comments

- Explain the why the code cannot show.
- Mark a deliberate limit as `shortcut: <the limit>, <when to upgrade>`.

## Dependencies

A new dependency needs a reason the standard library and installed packages cannot meet, a maintained project, a compatible license and a committed lockfile.
