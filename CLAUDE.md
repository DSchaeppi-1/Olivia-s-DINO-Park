# Project rules

Educational dinosaur zoo game for preschoolers who can't read yet. Android tablet, landscape, offline.
Read `docs/PLAN.md` before starting work. Build one step at a time, in order.

## Finishing a step
- A step is done only when every test listed for it in `docs/PLAN.md` passes and the parent has confirmed each 👤 item. Never mark a 👤 item as passed yourself.
- Update the Progress table in `docs/PLAN.md` in the same commit.
- Once it exists (Step 1), `npm run check` must be green before every push.

## Never break these
- **Privacy:** this repo and its site are public. First name only. Never commit a surname, age, birthday, photo, family voice recording, email address or saved progress. No analytics or network calls from the game.
- **Rights:** only assets with a licence that allows this use, each listed in `docs/CREDITS.md`. Characters are original. Never name or imitate an existing character, film, studio or app in a prompt, and never use another app's art as model input.
- **Money:** $0 budget. Ask before using anything that costs money.
- **Secrets:** no keys in the repo, in notebooks or in chat.

## Design rules
- No task may depend on reading. Every instruction is spoken, 8 words or fewer, and shown.
- Touch targets at least 126 CSS px (about 2 cm). Tap must be enough for everything; dragging always has a tap-tap alternative. No double-tap, pinch or long press.
- Idle help at 7, 14 and 21 s (rephrase and wiggle, ghost hand, fade wrong options). A glow alone is not a guide.
- No fail states, buzzers, lives, lost coins, strobing, screen shake, sudden loud sounds, streaks or guilt.
- Hunger and friendship fall only during active zoo play, never while closed or in a mini-game. Friendship never drops below 1 heart. At most 3 dinos have needs at once.
- Letter sounds are pure ("mmm", not "muh"). Long dino names are split by syllable, never sounded out letter by letter.

## Code rules
- Phaser is pinned to 4.3.0. Version 3 habits break on version 4, so read `node_modules/phaser/skills/` first.
- Keep `fps.smoothStep: false` in `src/main.ts`. Phaser's default hides slow frames and makes every timer run slow on a slow tablet.
- Game rules live in `src/core/` as plain TypeScript with an injected clock and no Phaser imports.
- All tuning numbers live in `src/content/balance.json`.
- Every mini-game implements the shared `MiniGame` contract and passes its shared tests.
- `window.__game` exists in test builds only.
