# 3-tracer-bullet-challenge-1

## Goal

Issue #3: Challenge 1 (click) playable end to end.

## Status

Built and tested; awaiting review and merge.

## Decisions

- The local server is Vite's dev server with a plugin for `POST /api/run`; no separate Node server.
- The runner opens Sandbox pages by file URL, so it does not depend on the server.
- The generated test has a 5 s timeout so wrong locators fail fast; the time-limit message is issue #6.

## Pending

- Nothing for this ticket. Delete this file before merge.

## How to verify

`sh scripts/check`, then `npm start` and solve Challenge 1.
