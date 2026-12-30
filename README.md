# Olivia's DINO Park 🦕

A free, ad-free dinosaur game for preschoolers who can't read yet, built for an Android tablet.

Hatch a baby dino, then feed it, pet it, blow it kisses and teach it tricks. Visitors pay coins to watch, and the coins grow the zoo: more dinos, more pens, hats, face paint and nail polish. Nine mini-games teach counting, colours, shapes, letters, memory and rhythm.

**Status:** Step 1 of 12. There is a title screen and an egg to tap. The dinos come next.

## Documents

- [docs/PLAN.md](docs/PLAN.md): the full build plan, with the tests that prove each step is done
- [docs/RESEARCH.md](docs/RESEARCH.md): what the plan is based on, with sources
- [docs/TABLET_CHECK.md](docs/TABLET_CHECK.md): how to install it on a tablet
- [docs/CREDITS.md](docs/CREDITS.md): fonts, engine and licences
- [CLAUDE.md](CLAUDE.md): rules for anyone, human or AI, working on the code

## Promises

- No ads, purchases, accounts, tracking or notifications
- Works fully offline
- Progress stays on the tablet
- Dinos can get hungry and a bit less friendly, but never sick, lost or gone

## Working on it

```bash
npm ci
```

```bash
npm run dev
```

`npm run check` runs every automatic test. Pushing to `main` runs the same tests and then publishes the game.
