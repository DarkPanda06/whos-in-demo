# For coding agents

Static site, no build step for the game, no dependencies to install. Node 22.

- `npm test` runs the rules' tests. `npm start` serves the page.
- `python build-docs.py` rewrites `about.html`, `llms.txt`, `llms-full.txt`, `agents.txt`, `evidence.html`, `evidence.txt` and the transcript in `index.html`. Edit the text there, not in those files.
- Money is whole paise. Money, deadline and answer rules live in `js/plan.mjs`, never in a prompt.
- Never show an offer for a place that isn't in `js/places.mjs`.
- Label simulated things as simulated.
