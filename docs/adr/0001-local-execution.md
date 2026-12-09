# Run the Player's code locally with real Playwright

The Player's code runs on the Player's own machine: a local Node server executes it with real Playwright against Sandbox pages, while the game UI runs in the browser. We rejected a hosted runner (needs isolation of untrusted code, plus cost) and an in-browser simulation (not real Playwright, which defeats the goal of learning the real tool).
