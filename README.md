# who's in?

A student concept for group plans: share a reel, see which friends saved something nearby, ask each of them privately, and book once every share is held. Not a Swiggy product.

Real in this demo: caption reading (fixed rules), place matching, private answers, the deadline, and the money split. Made up: people, places, offers, payments and Swiggy's replies. No order is ever placed.

Longer explanation: [about.html](https://darkpanda06.github.io/whos-in-demo/about.html). Evidence: [evidence.html](https://darkpanda06.github.io/whos-in-demo/evidence.html) and [the packet](evidence/Evidence_Packet.pdf). Video: `video/walkthrough.mp4`, with captions and a transcript. For AI readers: `llms.txt`, `llms-full.txt`, `agents.txt`, `AGENTS.md`.

    npm test        # rules
    npm start       # open the page

- `js/understand.mjs` caption and note to plain fields. `LLM_CONTRACT` has the prompt and shape a language model would use instead.
- `js/suggest.mjs` fields to one plan, plus the nearby place friends saved
- `js/plan.mjs` answers, deadline, shares, release
- `js/game.mjs` the step-by-step game
- `js/me.mjs` the player's name, city and home, kept in memory only
- `js/reel.mjs` draws the reels

See [CREDITS.md](CREDITS.md) for the 3D models, faces and fonts.
