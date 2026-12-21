# 🎬 Bollywood Daily

**Guess the Bollywood movie of the day — in 6 tries.**

👉 **Play free:** https://klakhotia96.github.io/bollywood-daily/

A Wordle-style daily game for Hindi cinema lovers. Everyone gets the same
film each day, chosen deterministically from the date. No sign-up, no ads,
no tracking — your streak lives in your browser.

## How to play

1. You start with an **emoji clue** for today's movie 🐴🔫🏜️
2. Guess a title (autocomplete helps). You have **6 guesses**.
3. Every wrong guess reveals the next hint, in order:
   **year & genre → director → lead actors → famous dialogue → plot hint**
4. Each guess also tells you:
   - 🟨/⬛ whether the **genre** matches
   - ⬆️/⬇️ whether the answer is **newer or older** than your guess
5. Win or lose, copy your emoji result grid and share it — no spoilers:

```
🎬 Bollywood Daily 2026-12-21 3/6
⬛🟨⬆️
⬛⬛⬇️
🟩🟩🟩
```

Come back tomorrow for a new film — the countdown timer tells you when.
Can't wait? **Practice mode** gives you a random movie without touching
your streak.

## Features

- 📅 One movie per day, same for everyone (seeded from the date — no server)
- 🎞️ 120+ well-known Bollywood films, from *Awara* (1951) to *12th Fail* (2023)
- 💬 Emoji clues, famous one-liners and hand-written plot hints
- 🔥 Streaks and stats saved in `localStorage`
- 📋 Wordle-style shareable result grid (native share sheet on mobile)
- 🎲 Unlimited practice mode
- 📱 Mobile-first, zero dependencies, pure HTML/CSS/JS — loads instantly

## Run it yourself

```bash
git clone https://github.com/klakhotia96/bollywood-daily.git
cd bollywood-daily
# open index.html in a browser, or:
npx serve .
npm test   # 12 tests, node --test, no install needed
```

## Project structure

```
index.html      page shell
styles.css      Bollywood-poster-inspired styling (CSS only, no images)
app.js          UI wiring, localStorage stats/streak
lib/game.js     pure game logic (date seeding, hints, share grid, streaks)
data/movies.js  the movie dataset
test/           node --test suite, incl. dataset validation
```

## Contributing

The best contribution is a new movie! See [CONTRIBUTING.md](CONTRIBUTING.md)
for the dataset format and hint-writing guidelines. Bug fixes and UI polish
are equally welcome.

## Licence

MIT © Keshav Lakhotia. Movie titles and short famous one-liners are used for
identification in a guessing game; all plot hints are written for this
project. This is an unofficial fan-made game, not affiliated with any studio.
