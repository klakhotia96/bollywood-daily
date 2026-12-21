const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('../lib/game.js');
const movies = require('../data/movies.js');

test('dataset has 120+ movies with unique titles', () => {
  assert.ok(movies.length >= 120, `only ${movies.length}`);
  const titles = movies.map((m) => game.normalizeTitle(m.title));
  assert.equal(new Set(titles).size, titles.length);
});

test('every movie has all fields and a sane year', () => {
  for (const m of movies) {
    for (const f of ['title', 'genre', 'director', 'actors', 'emoji', 'dialogue', 'plot']) {
      assert.ok(typeof m[f] === 'string' && m[f].trim().length > 0, `${m.title} missing ${f}`);
    }
    assert.ok(Number.isInteger(m.year) && m.year >= 1930 && m.year <= 2030, `${m.title} year ${m.year}`);
  }
});

test('same date always gives the same movie', () => {
  const a = game.movieForDate(movies, '2026-12-21');
  const b = game.movieForDate(movies, '2026-12-21');
  assert.equal(a.title, b.title);
});

test('different dates give different movies (mostly)', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    seen.add(game.movieForDate(movies, game.addDays('2026-01-01', i)).title);
  }
  assert.ok(seen.size >= 45, `only ${seen.size} distinct movies in 60 days`);
});

test('dateKey formats local dates', () => {
  assert.equal(game.dateKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(game.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(game.addDays('2026-03-01', -1), '2026-02-28');
});

test('evaluateGuess: correct guess', () => {
  const target = movies[0];
  const r = game.evaluateGuess(target, target);
  assert.equal(r.correct, true);
  assert.equal(r.genreMatch, true);
  assert.equal(r.yearHint, 'same');
});

test('evaluateGuess: year arrow and genre feedback', () => {
  const older = { title: 'Old', year: 1975, genre: 'Action' };
  const newer = { title: 'New', year: 2023, genre: 'Action' };
  const r = game.evaluateGuess(older, newer);
  assert.equal(r.correct, false);
  assert.equal(r.yearHint, 'newer'); // target is newer -> guess higher
  assert.equal(r.genreMatch, true);
  assert.equal(game.evaluateGuess(newer, older).yearHint, 'older');
  assert.equal(game.evaluateGuess({ title: 'X', year: 2000, genre: 'Comedy' }, older).genreMatch, false);
});

test('findMovie is case/punctuation insensitive', () => {
  assert.equal(game.findMovie(movies, '  sholay ').title, 'Sholay');
  assert.equal(game.findMovie(movies, 'Not A Real Movie XYZ'), null);
});

test('hint progression reveals one hint per wrong guess', () => {
  const m = movies[0];
  assert.equal(game.visibleHints(m, 0).length, 1);
  assert.equal(game.visibleHints(m, 0)[0].label, 'Emoji clue');
  assert.equal(game.visibleHints(m, 1)[1].label, 'Year & genre');
  assert.equal(game.visibleHints(m, 4)[4].label, 'Famous dialogue');
  assert.equal(game.visibleHints(m, 5).length, 6);
  assert.equal(game.visibleHints(m, 99).length, 6); // capped
});

test('shareGrid renders win and loss', () => {
  const target = { title: 'T', year: 2000, genre: 'Drama' };
  const wrong = game.evaluateGuess({ title: 'A', year: 1990, genre: 'Drama' }, target);
  const right = game.evaluateGuess(target, target);
  const win = game.shareGrid([wrong, right], true, '2026-12-21');
  assert.match(win, /Bollywood Daily 2026-12-21 2\/6/);
  assert.ok(win.includes('⬛🟨⬆️'));
  assert.ok(win.trimEnd().endsWith('🟩🟩🟩'));
  const loss = game.shareGrid([wrong], false, '2026-12-21');
  assert.match(loss, /X\/6/);
  assert.match(game.shareGrid([right], true, null, true), /practice/);
});

test('streak increments on consecutive wins, resets on loss/gap', () => {
  let s = game.updateStats(null, '2026-12-20', true);
  assert.deepEqual([s.played, s.won, s.streak, s.maxStreak], [1, 1, 1, 1]);
  s = game.updateStats(s, '2026-12-21', true);
  assert.equal(s.streak, 2);
  s = game.updateStats(s, '2026-12-21', true); // same day, no double count
  assert.equal(s.played, 2);
  s = game.updateStats(s, '2026-12-22', false);
  assert.equal(s.streak, 0);
  assert.equal(s.maxStreak, 2);
  s = game.updateStats(s, '2026-12-25', true); // gap day
  assert.equal(s.streak, 1);
});

test('msUntilMidnight is positive and within a day', () => {
  const ms = game.msUntilMidnight(new Date(2026, 11, 21, 23, 0, 0));
  assert.equal(ms, 60 * 60 * 1000);
});
