# Olivia's DINO Park: full build plan

## Context

Olivia's DINO Park is a free, ad-free, educational dinosaur game for preschool children who can't read yet. It is made for one family and played on an Android tablet. The centre is a zoo that grows from one dino, a ticket stand and an empty pen. Around it sit 9 mini-games.

Research ([RESEARCH.md](RESEARCH.md)) found plenty of dino mini-game bundles for ages 2–6 but no preschool app that combines a zoo economy with pet care. The nearest match (Dinorama, 7+) loses younger children with too much to manage, so this plan keeps the sim but limits what the player must track at once.

In this document **"she"** is the player, **"you"** is the parent, and **"I"** is the AI coding agent doing the build.

## Progress

| Step | Status |
|---|---|
| 0. Repository and plan | Done |
| 1. Empty game running on her tablet | Built, waiting for tablet check |
| 2. Art and voice pilot (go/no-go) | Not started |
| 3. The brain | Done. Built before Step 2 while Step 1 waited to be published |
| 4. Pre-reader toolkit | Done, with hums and captions standing in for the voices until Step 2 |
| 5. The full zoo: 8 dinos, 8 pens, 8 toys | Not started |
| 6. First two mini-games | Not started |
| 7. Colouring studio | Not started |
| 8. Archaeologist set | Not started |
| 9. Letters and music | Not started |
| 10. Dress-up | Not started |
| 11. Parent area and backup app | Not started |
| 12. Final acceptance | Not started |

## Decisions

| Topic | Decision |
|---|---|
| Tablet | Android, normal adult account |
| Repo | Public `Olivia-s-DINO-Park`, hosted on GitHub Pages |
| Art | Open-licence models only, **$0 spend**, made on Kaggle's free GPUs |
| Voice | All AI, with openly licensed recordings where AI letter sounds are wrong |
| Sim style | Real sim: hunger and friendship **can fall**, but only during play. Closed = paused |
| Meal wait | 2–3 min, shown as a leaf filling up, no digits |
| Starter | Pick 1 of 3 eggs: T-rex, Triceratops, Long-neck |
| Zoo size | 8 dinos in 8 pens, built and hatched one at a time |
| Toys | 8 toys in the store. Every dino has its own animation for every toy (64) |
| First playtest | When all 8 dinos and 8 toys are done (end of Step 5) |
| Mini-games | Puzzles, memory, bones and silhouettes, colouring, fossil dig, snack counting, letter tracing, egg hatching, dino band |
| Letters | Start with O-L-I-V-A, then M, S, T, D, R, one new letter at a time |
| Money | Prices 1–10, later a "10-coin bag" for prices 20–50 |
| Session | "Dino bedtime" after 20 min, adjustable in a parent area |

**Defaults I chose (say if you disagree):**
- **At most 3 dinos are awake with needs at once.** The rest nap in their pens, paused. Eight dinos each wanting food every 2.5 minutes would be impossible for her, and friendship would fall whatever she did.
- Friendship never drops below 1 heart, never drops during a mini-game, and never takes back items or tricks she owns. A dino is never sick, dead or gone.
- Basic leaf food is always free, so she can't get stuck with no money.
- The public repo holds her first name only: no surname, age, birthday, photo or voice. Commits use a no-reply email address.
- All characters are original. The style was inspired by an existing picture, which is not committed, copied or fed to the image model.

## Technology

| Need | Choice | Why |
|---|---|---|
| Engine | Phaser 4.3.0 (pinned) + TypeScript + Vite 8 | Text-only source, testable here. Fall back to 4.2.1 if 4.3.0 misbehaves. Read `node_modules/phaser/skills/` first, since v3 habits break on v4 |
| Install | Installable web app (vite-plugin-pwa) from Pages; Capacitor 9 APK from GitHub Actions as backup | Works offline. Some 2026 reports of Play Protect blocking web-app installs, so the backup matters |
| Animation | Cut-out puppet rig: JSON bones authored and checked with Rev2D (MIT, made for AI agents), played by our own small Phaser player | No paid editor, and hats, paint and polish attach to bones. Rev2D has no web player yet, so we use only features our player supports |
| Where pictures are made | **Kaggle notebooks**, started and collected from here with the Kaggle command line. Backup: Colab command line. Last resort: this container's CPU | About 30 free GPU hours a week on two 16 GB cards (reported by several guides, not confirmed on Kaggle's own page) |
| Picture models | FLUX.2-klein-4B plus a **custom style add-on (LoRA)** trained on approved dinos; Qwen-Image-Edit-2511 for poses and hidden joints; Qwen-Image-Layered or Ming-Image Design-Layer to split parts; BiRefNet and SAM 2.1 for clean cut-outs | All Apache 2.0 or MIT. Not used: FLUX.3-klein, FLUX.2-klein-9B and Qwen-Image-2.1, whose licences are restricted or non-standard |
| Voice | Kokoro timestamped build (Apache 2.0), run in the container | Free, and gives word timings for highlighting |
| Letter sounds | Feed the Monster recordings (CC BY, credited) where Kokoro fails | AI voices often add "uh" to letter sounds |
| Fonts | Andika for letters, Fredoka for titles (both OFL, via `@fontsource`) | Andika has the simple one-storey a and g she'll learn to write |
| Tests | Vitest (logic), Playwright + Chromium (real taps, fake clock, offline) | All run here and in GitHub Actions |

## Repository layout

```
docs/       PLAN.md  RESEARCH.md  ART_BIBLE.md  PLAYTEST.md  CREDITS.md
src/core/   clock, save, needs, friendship, economy, difficulty, session   (plain TypeScript, no Phaser)
src/ui/     BigButton, HintLadder, Narrator, WordBuilder, DragPiece, CoinSlot, ParentGate
src/rig/    DinoRig.ts, animations.ts, rigs/{biped,quadruped,longneck,flyer}.json
src/scenes/ Title, Hatch, Zoo, Shop, DressUp, Bedtime, ParentArea
src/games/  MiniGame.ts (shared contract) + one folder per mini-game
src/content/ dinos.json toys.json items.json words.json lines.json balance.json      (all tuning lives here)
tools/      art/{kaggle,cutout,rig}/  voice/   (offline generation scripts, prompts, seeds)
tests/      unit/  e2e/  assets/  sim/
```

## Game design

### Zoo loop
1. Dino is hungry → she feeds it → the leaf timer starts → she plays a mini-game or cares for the dino → the leaf is full → feed again.
2. Care raises friendship → friendship unlocks tricks → visitors pay more for better tricks → coins buy food, cosmetics, pens and eggs.

| Hearts | Trick | Visitor pays |
|---|---|---|
| 1 | Wave | 1 |
| 2 | Roar and stomp | 2 |
| 3 | Spin | 3 |
| 4 | Dance | 4 |
| 5 | Grand show with confetti | 5 |

**Starting numbers** (in `balance.json`, tuned by simulation and then by watching her):
- **Needs:** leaf refills in 150 s of play. Then a hopeful tummy rub. After 5 more minutes unfed the dino sits down and won't do tricks. After that it loses 1 heart per 5 minutes ignored.
- **Care:** meal +6, favourite food +10, toy +4, favourite toy +8, snack +3, petting +2, kiss +2. Each gives full points once a minute; repeats still play the happy animation.
- **Coins:** a visitor comes every 60 s of play and up to 3 wait. A finished mini-game round pays 3. Favourite food costs 2.
- **Hearts:** reached at 0, 20, 60, 120 and 200 points.
- **Shop:** snack 1, toys 3–10, hat 3–6, face paint 2–4, nail polish 2, plants 4–8, pen 8, egg 10. The 10-coin bag appears after 10 successful purchases of 5 coins or more.

### The 8 dinos

| Dino | Body shape | Personality | Own style of play | Favourite toy |
|---|---|---|---|---|
| T-rex (starter) | Two legs | Bold, clumsy | Tiny arms try first, then it uses its mouth | Ball |
| Triceratops (starter) | Four legs | Gentle, strong | Tosses and catches with its horns | Tug rope |
| Long-neck (starter) | Long neck | Slow, sweet | Sways and lifts things up high | Bubbles |
| Stegosaurus | Four legs | Shy | Back plates wiggle, tail swishes | Teddy |
| Ankylosaurus | Four legs | Stompy | Whacks with its tail club | Drum |
| Parasaurolophus | Two legs | Musical | Honks through its crest | Splash puddle |
| Velociraptor | Two legs | Fast, cheeky | Zooms around and pounces | Butterfly kite |
| Pteranodon | Flyer | Silly | Flaps, swoops and hovers | Trampoline |

### The 8 toys

| Toy | Price | What happens |
|---|---|---|
| Ball | 3 | Chases it and headbutts it back to her |
| Bubbles | 3 | Snaps at them, one pops on its nose, sneeze |
| Teddy | 4 | Sniffs it, cuddles it, curls up |
| Drum | 5 | Stomps a beat, she can tap along |
| Tug rope | 5 | Pulls, wobbles and tumbles over |
| Splash puddle | 6 | Jumps in, big splash, shakes itself dry |
| Butterfly kite | 8 | Chases it and leaps |
| Trampoline | 10 | Bounces higher with each tap |

- **64 animations (8 × 8).** Each toy has a base movement for each of the 4 body shapes, and each dino then adds its own style from the table. No two dinos play with a toy the same way.
- A toy is bought once and kept. Playing gives +4 friendship, or +8 with the dino's favourite.
- Missing toys show their price in coins. Nothing flashes or nags.

Pteranodon is a flying reptile rather than a true dinosaur, and the narrator says so.

### The 9 mini-games
Each round is 3–5 turns, about 1–2 minutes. It steps up after two rounds without full help, and quietly steps down after two full helps in one round.

| Game | What she does | What it teaches | Easy → harder |
|---|---|---|---|
| Egg hatching | Tap, rub and warm the egg | Cause and effect, counting taps | 3 taps → 5 counted taps |
| Snack counting | Give the dino what it asks for | Counting, colours, shapes | 1–3 of one kind → 5, by colour and shape |
| Memory cards | Find matching dinos | Memory, dino names | 2 → 3 → 4 → 6 pairs |
| Puzzles | Drag or tap pieces into place | Spatial thinking | 4 → 6 → 9 → 12 pieces over a ghost picture |
| Bones and silhouettes | Archaeologist matches bones to shadow to dino | Shape matching, vocabulary | 2 → 3 → 4 choices |
| Fossil dig | Rub away sand, brush, build the skeleton | Fine motor, body parts | 3 → 6 bones |
| Letter tracing | Walk a baby dino along big footprints | Letter names, sounds, strokes | Wide path → narrower; partial strokes count |
| Dino band | Tap dinos that roar, stomp and drum | Rhythm, copying | Free play → copy 2 → 4 beats |
| Colouring | Marker, brush, paint can, stickers, eraser, undo, scrolling colour swatches | Creativity, colour names | Big regions → finer |

### Rules for every screen
- **Touch:** targets at least 2 cm (126 px at Android's standard scale), main choices 2.5–3 cm, plus extra invisible margin. Tap does everything; dragging always has a tap-tap alternative. No double-tap, pinch or long press. Dropped pieces stay where they land.
- **Guides:** voice alone or a glow alone doesn't work at this age, so help escalates and any touch resets it:

| Idle | Help |
|---|---|
| 0 s | Spoken instruction, 8 words or fewer |
| 7 s | Rephrased voice, target wiggles |
| 14 s | Ghost hand demonstrates the exact move, with voice |
| 21 s | Wrong options fade, hand repeats |
| 50 s | Calm idle, stops talking |

- **Mistakes:** name what she picked → give a hint and remove a wrong option → show the answer and let her finish. No buzzer, lives or lost coins.
- **Words:** big, bright letters bounce one at a time with sound, everything else holds still. Short words are sounded out (D-I-G, M-U-D, H-A-T, R-E-X). Dino names go by syllable (Tri-cer-a-tops). New letters give the name first, because the O in her name doesn't make the short "o" sound.
- **Safety:** no strobing, screen shake or sudden roars. No notifications, streaks or daily rewards.

## Build steps

Every step ends with `npm run check` green (types, unit, assets, browser tests), a push, and a live deploy. **👤 marks something only you can confirm.**

### Step 0. Repository and plan
- Offer the new-repo form with `Olivia-s-DINO-Park` filled in; you choose public and create it.
- Push `README.md`, `docs/PLAN.md`, `docs/RESEARCH.md` (findings with sources, including which ones were only seen as search extracts), and `CLAUDE.md` with the project rules.
- **Done when:** `git ls-remote origin main` matches the local commit; the four files show on GitHub; a search of the repo finds no surname, email, age or the reference picture.

### Step 1. Empty game running on her tablet
- Phaser "tap to play" screen with a wobbling egg, drawn at 1920×1200 and scaled to any tablet, landscape, offline install, GitHub Actions for test and deploy, hidden frame-rate display. 👤 You switch Pages to "GitHub Actions" once in the repo settings.
- **Tests:** Playwright loads the live page, waits for it to cache, goes offline, reloads and still plays. A test hook `window.__game` reports scene and state, in test builds only.
- 👤 **Tablet check:** install from Chrome, turn on airplane mode, open it, hear a sound, pin the app. If the install is blocked, build the APK now rather than in Step 11.

### Step 2. Art and voice pilot (go/no-go)
- 👤 **Kaggle setup (you, once):** make a free account, verify your phone (needed for GPUs), create an API token, and save it in the secure form I open. Never paste it in chat. I'll also ask you to approve Kaggle's web addresses for this environment.
- `tools/art/kaggle/` holds the notebooks. Each run is private, uses fixed seeds, has a time limit, stops itself when done, and saves only pictures and a log.
- Write `ART_BIBLE.md` with colours, lighting, eye style and prompts for an **original** baby T-rex.
- **Lock the style:** make about 60 test pictures, 👤 you pick the 20–30 best, then train the style add-on on those. One published run took about 4.5 hours on a free Kaggle GPU. Compare with and without it, side by side.
- Cut the T-rex into parts (tail, body, belly, arms, legs, head, jaw, eyelids, pupils, claws, spikes). Animate idle, blink, chew, jump, wave, roar, spin, petting and playing with the ball. Fit one hat, one face paint and one nail polish.
- Generate 10 voice lines, 10 letter sounds and the "D-I-G" animation.
- **Tests:** one command starts a Kaggle run, waits, and brings the files back; the same seed gives a matching picture; GPU hours used are logged and stay under 25 a week; clean transparent edges; no gaps between parts at the extreme of every pose; hat stays within 4 px of its head point through every animation; one texture sheet of 2048 px or less per dino; each letter sound under 0.6 s.
- 👤 **Your approval** of a preview page: look, movement, and all 10 letter sounds by ear, which I can't judge myself.
- **If the look isn't good enough:** (1) retrain the style with better picks, (2) glossy dinos drawn in code as layered vector art, (3) you reopen the budget or supply art. No other dino is started before this passes.

### Step 3. The brain (no graphics)
- Clock that only runs during play, needs, friendship, economy, difficulty, 20-minute session, versioned save in IndexedDB with backup copy and request for permanent storage.
- **Tests:** unit tests for every rule above, 90% or higher coverage of `src/core`. Closing for 12 hours changes nothing. A corrupted save restores the backup.
- **Measured with 60 simulated players:** an average one hatches all 8 dinos in about 7 sessions and can afford her first purchase after about 3 minutes. These are guesses about how a child plays, so the numbers are checked again when she plays.
- **Simulated players over 10 sessions:** a *caring* player never loses a heart; an *average* player affords something every 3–4 minutes and a new egg about every 1–2 sessions; an *ignoring* player never goes below 1 heart; nobody gets stuck without a free action.

### Step 4. Pre-reader toolkit
- Build everything in `src/ui/`, plus the `MiniGame` contract (`start`, `hint(level)`, `autoSolve`, `finish`) that all 9 games implement.
- **Tests, run automatically against every game from here on:** each hint appears at 7, 14 and 21 s on a fake clock; touch resets it; no two voices overlap; every tappable thing is at least 126 px at 1280×800 and 960×600; five random wrong answers never end a round or lose a coin; home always works; 20 opens and closes don't grow memory.
- **How to add a mini-game:** extend `src/games/MiniGameScene.ts`, add it to `src/games/list.ts`, and every shared test runs on it. `Practice.ts` is a small example, replaced in Step 5.

### Step 5. The full zoo: 8 dinos, 8 pens, 8 toys

Built in four parts. Each part ends with its tests passing, a live update, and 👤 you trying it on the tablet.

**5A. One dino and the care loop.** T-rex, ticket stand, empty pen, leaf timer, hungry poses, feeding, snacks, kisses, petting, hearts, tricks, visitors, coins, and the ball.
- *Tests:* fed at 0 s, can't feed at 149 s, can at 151 s; every care action adds the `balance.json` amount; each heart level unlocks its trick and price; the leaf picture matches the clock.

**5B. Eggs, hatching and pens.** The hatching mini-game, choosing 1 of 3 starter eggs, Triceratops and Long-neck, and a store selling food, eggs and pens through the coin slot that counts aloud. The zoo grows from 2 pens to 8. An egg needs an empty pen, and the game shows her that with a picture.
- *Tests:* each egg gives the right dino and survives a restart; the zoo can be built from 2 to 8 pens and no further; buying an egg with no free pen offers the pen instead and takes no coins; coins never go negative; never more than 3 dinos awake with needs; first launch to first feeding takes under 2 minutes following only the ghost hand.

**5C. Toy store.** All 8 toys, animated for the 3 starter dinos (24 animations).
- *Tests:* the toy animation tests below, for 3 dinos.

**5D. Five more dinos.** Stegosaurus, Ankylosaurus, Parasaurolophus, Velociraptor, then Pteranodon last because it needs its own flying skeleton. Each arrives with every basic movement, all 5 tricks and all 8 toys (40 more animations). Dino bedtime is added here, so it's in place before she plays.
- *Tests:* the toy animation tests below, for all 8 dinos; bedtime starts at 20 minutes but never in the middle of a hatch or a toy.

**Toy animation tests** (automatic, for every dino and toy pair):
- All 64 exist. A missing pair fails the build.
- Each is really different: the movement data for any two toys on one dino, or any two dinos with one toy, must differ by a set amount.
- The toy touches the right body part at the right moment (mouth, horns, foot or tail), within 12 px.
- No gaps between body parts at any frame; each lasts 2–5 s; it can be interrupted by a tap and always returns to standing.
- A contact sheet per dino is saved for you to look over.

**Zoo tests at full size:** all 8 dinos in 8 pens under 100 draw calls, with only pens on or near the screen loaded. A simulated average player affords something every 3–4 minutes and hatches all 8 in about 6–10 sessions.

👤 **First playtest with Olivia, 10–15 min, you mostly silent.** `PLAYTEST.md` has the checklist: did she start alone, which guides appeared, where did she get stuck, what did she repeat? **Pass:** without you touching the screen she feeds a dino, plays with a toy and hatches an egg. We fix what confused her before Step 6.

**Trade-off of testing late:** if something basic confuses her, the fix may touch all 8 dinos. To limit that, all dinos share the same buttons, guides and timing code, so most fixes are made once.

### Step 6. First two mini-games
- Snack counting and memory cards, reached from signposts in the zoo.
- **Tests:** both games pass the shared contract at every difficulty; a round pays its coins once; feeding timers keep filling while she plays, and nothing falls.
- 👤 **Short playtest with her.** **Pass:** she finishes one mini-game without you touching the screen. Fix what fails before Step 7.

### Step 7. Colouring studio
- Layers: paper, paint, stickers, line art. The paint can fills pre-made regions, so colour never leaks. Undo, saved gallery, 6 pictures at first.
- **Tests:** a fill changes only its own region; the eraser leaves the lines alone; 20 undos restore the exact picture; every region is bigger than her fingertip; a drawing survives a restart.

### Step 8. Archaeologist set
- Fossil dig, bones and silhouettes, puzzles. Dug bones feed the museum board.
- **Tests:** silhouette matches the dino outline 98% or better; no bone sits outside the outline; puzzle pieces rebuild the picture exactly; a piece snaps when dropped within 2 cm and stays put otherwise.

### Step 9. Letters and music
- Letter tracing with name, sound and word animation; letter progress; dino band.
- **Tests:** tracing succeeds with 1 cm wobble and with lifted fingers; a new letter unlocks only after the previous one is done twice; highlighted letters stay within 100 ms of the voice; band sounds start within 100 ms of touch.
- 👤 You listen to every letter sound on one page and tick good or redo.

### Step 10. Dress-up
- Hats, face paint, nail polish, plants and the 10-coin bag, added to the store from Step 5.
- **Tests:** coins never go negative; "not yet" always shows how to earn more; every cosmetic fits every dino in every animation, toy play included (automatic contact sheets); the 10-coin bag appears exactly on its trigger.

### Step 11. Parent area and backup app
- Parent area behind a grown-up question: session length, volume cap, music off, calmer motion, letter progress, save export and import. APK in GitHub Releases.
- **Tests:** exported save restores fully on a clean browser; total download 30 MB or less; APK builds in Actions. 👤 APK opens on the tablet.

### Step 12. Final acceptance
- **Automatic:** full `npm run check`; a robot plays 10 sessions from egg to 8 dinos with no errors; offline test on the live site; no request leaves the game's own address; every asset listed in `CREDITS.md` with its licence.
- 👤 **On the tablet:** steady 30 frames a second or more in the full zoo; a whole session in airplane mode; bedtime ends calmly; she can choose and finish at least 5 of the 9 games alone.

## Risks

| Risk | Plan |
|---|---|
| Free art doesn't reach the glossy quality we're aiming for | Biggest risk. Step 2 settles it before anything depends on it |
| Kaggle changes its free limits or a run is cut off | Small batches that can resume; commit each approved picture; the same notebooks are written to run on Colab |
| Kaggle's free use is for personal, non-commercial work | Fine for this game. If you ever sell it or put it in an app store, we recheck Kaggle's terms and every licence first |
| AI letter sounds are wrong | CC BY recordings, plus your ear check |
| Web-app install blocked on the tablet | Found in Step 1; APK is the backup |
| Hunger and hearts falling upsets her | All in `balance.json`; a parent switch turns falling off |
| Tablet clears saved data | Permanent-storage request, backup copy, export in the parent area |

## How to verify the whole thing

`npm run check` runs everything automatic. `npm run dev` plays it locally. The live game will be at this repo's GitHub Pages address. Each 👤 item is confirmed by you on her tablet, and I won't mark a step complete until you've said it passed.
