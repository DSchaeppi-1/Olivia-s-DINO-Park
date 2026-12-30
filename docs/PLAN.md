# Olivia's DINO Park: full build plan

## Context

Olivia's DINO Park is a free, ad-free, educational dinosaur game for preschool children who can't read yet. It is made for one family and played on an Android tablet. The centre is a zoo that grows from one dino, a ticket stand and an empty pen. Around it sit 9 mini-games.

Research ([RESEARCH.md](RESEARCH.md)) found plenty of dino mini-game bundles for ages 2–6 but no preschool app that combines a zoo economy with pet care. The nearest match (Dinorama, 7+) loses younger children with too much to manage, so this plan keeps the sim but limits what the player must track at once.

In this document **"she"** is the player, **"you"** is the parent, and **"I"** is the AI coding agent doing the build.

## Progress

| Step | Status |
|---|---|
| 0. Repository and plan | Done |
| 1. Empty game running on her tablet | Not started |
| 2. Art and voice pilot (go/no-go) | Not started |
| 3. The brain | Not started |
| 4. Pre-reader toolkit | Not started |
| 5. The zoo with one dino | Not started |
| 6. Three eggs | Not started |
| 7. First version for Olivia | Not started |
| 8. Colouring studio | Not started |
| 9. Archaeologist set | Not started |
| 10. Letters and music | Not started |
| 11. Shop, dress-up and a bigger zoo | Not started |
| 12. Seven more dinos, parent area, backup app | Not started |
| 13. Final acceptance | Not started |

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
| Mini-games | Puzzles, memory, bones and silhouettes, colouring, fossil dig, snack counting, letter tracing, egg hatching, dino band |
| Letters | Start with O-L-I-V-A, then M, S, T, D, R, one new letter at a time |
| Money | Prices 1–10, later a "10-coin bag" for prices 20–50 |
| Session | "Dino bedtime" after 20 min, adjustable in a parent area |

**Defaults I chose (say if you disagree):**
- **At most 3 dinos are awake with needs at once.** The rest nap in their pens, paused. Ten dinos each wanting food every 2.5 minutes would be impossible for her, and friendship would fall whatever she did.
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
src/content/ dinos.json items.json words.json lines.json balance.json      (all tuning lives here)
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
- **Care:** meal +6, favourite food +10, toy +4, snack +3, petting +2, kiss +2. Each gives full points once a minute; repeats still play the happy animation.
- **Hearts:** reached at 0, 20, 60, 120 and 200 points.
- **Shop:** snack 1, toy 3, hat 3–6, face paint 2–4, nail polish 2, plants 4–8, pen 8, egg 10. The 10-coin bag appears after 10 successful purchases of 5 coins or more.

**Growth:** 10 pens, bought one at a time. Later dinos: Stegosaurus, Ankylosaurus, Parasaurolophus, Velociraptor, Spinosaurus, Pachycephalosaurus, Pteranodon.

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
- Phaser "tap to play" screen, landscape, offline install, GitHub Actions for test and deploy, hidden frame-rate display. 👤 You switch Pages to "GitHub Actions" once in the repo settings.
- **Tests:** Playwright loads the live page, waits for it to cache, goes offline, reloads and still plays. A test hook `window.__game` reports scene and state, in test builds only.
- 👤 **Tablet check:** install from Chrome, turn on airplane mode, open it, hear a sound, pin the app. If the install is blocked, build the APK now rather than in Step 12.

### Step 2. Art and voice pilot (go/no-go)
- 👤 **Kaggle setup (you, once):** make a free account, verify your phone (needed for GPUs), create an API token, and save it in the secure form I open. Never paste it in chat. I'll also ask you to approve Kaggle's web addresses for this environment.
- `tools/art/kaggle/` holds the notebooks. Each run is private, uses fixed seeds, has a time limit, stops itself when done, and saves only pictures and a log.
- Write `ART_BIBLE.md` with colours, lighting, eye style and prompts for an **original** baby T-rex.
- **Lock the style:** make about 60 test pictures, 👤 you pick the 20–30 best, then train the style add-on on those. One published run took about 4.5 hours on a free Kaggle GPU. Compare with and without it, side by side.
- Cut the T-rex into parts (tail, body, belly, arms, legs, head, jaw, eyelids, pupils, claws, spikes). Animate idle, blink, chew, jump, wave, roar, spin and petting. Fit one hat, one face paint and one nail polish.
- Generate 10 voice lines, 10 letter sounds and the "D-I-G" animation.
- **Tests:** one command starts a Kaggle run, waits, and brings the files back; the same seed gives a matching picture; GPU hours used are logged and stay under 25 a week; clean transparent edges; no gaps between parts at the extreme of every pose; hat stays within 4 px of its head point through every animation; one texture sheet of 2048 px or less per dino; each letter sound under 0.6 s.
- 👤 **Your approval** of a preview page: look, movement, and all 10 letter sounds by ear, which I can't judge myself.
- **If the look isn't good enough:** (1) retrain the style with better picks, (2) glossy dinos drawn in code as layered vector art, (3) you reopen the budget or supply art. No other dino is started before this passes.

### Step 3. The brain (no graphics)
- Clock that only runs during play, needs, friendship, economy, difficulty, 20-minute session, versioned save in IndexedDB with backup copy and request for permanent storage.
- **Tests:** unit tests for every rule above, 90% or higher coverage of `src/core`. Closing for 12 hours changes nothing. A corrupted save restores the backup.
- **Simulated players over 10 sessions:** a *caring* player never loses a heart; an *average* player affords something every 3–4 minutes and a new egg about every 1–2 sessions; an *ignoring* player never goes below 1 heart; nobody gets stuck without a free action.

### Step 4. Pre-reader toolkit
- Build everything in `src/ui/`, plus the `MiniGame` contract (`start`, `hint(level)`, `autoSolve`, `finish`) that all 9 games implement.
- **Tests, run automatically against every game from here on:** each hint appears at 7, 14 and 21 s on a fake clock; touch resets it; no two voices overlap; every tappable thing is at least 126 px at 1280×800 and 960×600; five random wrong answers never end a round or lose a coin; home always works; 20 opens and closes don't grow memory.

### Step 5. The zoo with one dino
- Pen, ticket stand, empty pen, leaf timer, hungry poses, feeding, snack and toy tossing, kisses, petting, hearts, tricks, visitors and coins.
- **Tests:** browser script feeds the dino, jumps 149 s (no feeding yet) then 151 s (feeding allowed); each care action moves friendship by the `balance.json` amount; each heart level unlocks its trick and price; the timer picture matches the clock; under 100 draw calls.

### Step 6. Three eggs
- Hatching game, Triceratops and Long-neck art with four-legged and long-neck rigs, first-run story.
- **Tests:** each egg leads to the right dino and survives a restart; the Step 2 art tests pass for all three; first launch to first feeding is possible in under 2 minutes using only the ghost hand's suggestions.

### Step 7. First version for Olivia
- Snack counting, memory cards, basic Dino bedtime (finish the round, sunset, dinos sleep, goodnight, stays asleep until a grown-up unlocks it).
- **Tests:** both games pass the shared contract at every difficulty; bedtime starts at 20 min but never mid-round.
- 👤 **Playtest with her, 10–15 min, you mostly silent.** `PLAYTEST.md` has the checklist: did she start alone, which guides appeared, where did she get stuck, what did she repeat? **Pass:** she feeds the dino and finishes one mini-game without you touching the screen. Fix what fails before Step 8.

### Step 8. Colouring studio
- Layers: paper, paint, stickers, line art. The paint can fills pre-made regions, so colour never leaks. Undo, saved gallery, 6 pictures at first.
- **Tests:** a fill changes only its own region; the eraser leaves the lines alone; 20 undos restore the exact picture; every region is bigger than her fingertip; a drawing survives a restart.

### Step 9. Archaeologist set
- Fossil dig, bones and silhouettes, puzzles. Dug bones feed the museum board.
- **Tests:** silhouette matches the dino outline 98% or better; no bone sits outside the outline; puzzle pieces rebuild the picture exactly; a piece snaps when dropped within 2 cm and stays put otherwise.

### Step 10. Letters and music
- Letter tracing with name, sound and word animation; letter progress; dino band.
- **Tests:** tracing succeeds with 1 cm wobble and with lifted fingers; a new letter unlocks only after the previous one is done twice; highlighted letters stay within 100 ms of the voice; band sounds start within 100 ms of touch.
- 👤 You listen to every letter sound on one page and tick good or redo.

### Step 11. Shop, dress-up and a bigger zoo
- Coin slot that counts aloud, hats, face paint, nail polish, plants, pens, 10-coin bag, waking and napping dinos.
- **Tests:** coins never go negative; "not yet" always shows how to earn more; every cosmetic fits every dino in every animation (automatic contact sheets); the 10-coin bag appears exactly on its trigger; never more than 3 dinos with needs.

### Step 12. Seven more dinos, parent area, backup app
- Dinos one at a time through the approved pipeline. Parent area behind a grown-up question: session length, volume cap, music off, calmer motion, letter progress, save export and import. APK in GitHub Releases.
- **Tests:** all art and cosmetic checks for all 10 dinos; exported save restores fully on a clean browser; total download 30 MB or less; APK builds in Actions. 👤 APK opens on the tablet.

### Step 13. Final acceptance
- **Automatic:** full `npm run check`; a robot plays 10 sessions from egg to 10 dinos with no errors; offline test on the live site; no request leaves the game's own address; every asset listed in `CREDITS.md` with its licence.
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
