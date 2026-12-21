# Contributing to Bollywood Daily

Thanks for helping grow the film list! 🎬

## Adding a movie

Add one entry to the array in `data/movies.js`:

```js
{
  "title": "Sholay",
  "year": 1975,
  "genre": "Action",
  "director": "Ramesh Sippy",
  "actors": "Amitabh Bachchan, Dharmendra, Hema Malini, Amjad Khan",
  "emoji": "🐴🔫🏜️",
  "dialogue": "Kitne aadmi the?",
  "plot": "A retired policeman hires two small-time rogues to capture a ruthless dacoit terrorising a village."
}
```

Guidelines:

- **Well-known films only** — a casual fan should have a fair chance.
  Hindi/Bollywood films; no dubs of other industries, please.
- **One primary genre**: Drama, Romance, Comedy, Action or Thriller.
- **Emoji clue**: 3 emojis that hint at the story without giving it away.
- **Dialogue**: one short, famous one-liner (a few words). No long quotes,
  no song lyrics beyond a famous hook line.
- **Plot hint**: one sentence **in your own words** — never copy summaries
  from Wikipedia, IMDb or anywhere else. Don't name the characters, and
  don't spoil the ending.
- **No duplicate titles.** Check the existing list first.
- Verify year, director and lead actors before submitting.

Run the tests before opening a PR — the dataset validation test checks for
duplicates, missing fields and sane years:

```bash
npm test
```

## Code contributions

- Zero dependencies is a feature: plain HTML/CSS/JS, no build step.
- Game rules live in `lib/game.js` as pure functions so they stay testable
  in Node. UI code goes in `app.js`.
- Add or update tests in `test/` for any logic change.

## Reporting a wrong hint

Open an issue with the movie title and what's wrong (year, director,
dialogue…). Corrections are very welcome.
