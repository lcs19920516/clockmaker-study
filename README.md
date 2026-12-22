[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lcs19920516/clockmaker-study/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lcs19920516/clockmaker-study/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Clockmaker's Study — Escape Room

A complete, original, self-contained escape room game. You wake in Mara the
clockmaker's locked study: **one room in a single frame, three locks on the
door**, and every clue hidden in plain sight — stars inked on the window,
four numbered birds in a painting, a note in a locked drawer, a grandfather
clock that guards what it was set to remember.

Built for the make.fun bounty **"Make the best escape room game"**.

**No dependencies, no build step, fully offline.** Art is hand-drawn SVG,
sound is synthesized live with WebAudio — everything lives in `game/`.

![The study](screenshots/01-room.jpg)
![The clock](screenshots/02-clock.jpg)

## The puzzle chain

1. **Rug → brass key → desk drawer**: Mara's note — *"She left at
   twenty-five past seven"* — plus a screwdriver.
2. **Clock dial**: set the hands to **7:25**; the clock gives up a silver key.
3. **Painting → singing shelf**: press the coloured books in the birds'
   order (red, blue, gold, green) to learn the safe's rule.
4. **Safe keypad**: the window stars **7-2-5**, ending with the number of
   locks on the door — inside, a glass fuse.
5. **Vent + fuse**: screwdriver the vent behind the fern, seat the fuse,
   and the door keypad lights up.
6. **Three door locks**: keypad **725**, the silver key, and the colour
   dial in the birds' singing order.

An **inventory bar** holds everything you find (click an item to select it,
then click where to use it), a **timer** and best-escape record keep score,
the objective line always names your next thread, and a **hint button**
nudges only toward the current step.

## Run it

```
node main.ts        # stages game/ + screenshots/ and writes dossier.json
node serve.ts       # then visit http://localhost:8080
```

Or just open `game/index.html` in a desktop browser — it plays fully offline.

## Tech

- Hand-drawn inline SVG room (window, painting, grandfather clock with
  swinging pendulum, bookshelf, desk, safe, rug, three-lock door), every
  object a clickable hotspot with hover glow.
- Split source, one job per file: `game/src/state.js` (inventory, locks,
  timer), `game/src/puzzles.js` (the clue chain, keypads, dials),
  `game/src/audio.js` (WebAudio synth SFX), `game/src/main.js` (wiring,
  decoration, overlays), `game/src/style.css`.
- No external assets, fonts, libraries or network requests.

## Files

- `game/index.html` — the room and page shell
- `game/src/` — game logic, puzzles, audio, styles
- `main.ts` — Node 22 entry point: stages the game and writes `dossier.json`
- `vendor/makefun-game.ts` — make.fun kit library, unchanged
- `screenshots/` — real renders of the game in a browser
