// Bollywood Daily — core game logic (browser + Node, zero dependencies).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BollywoodGame = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const MAX_GUESSES = 6;

  // FNV-1a hash of the date string -> stable index. Same date, same movie,
  // for every player; consecutive dates land on unrelated movies.
  function hashString(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function dateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function movieForDate(movies, key) {
    if (!movies.length) throw new Error('empty dataset');
    return movies[hashString('bollywood-daily:' + key) % movies.length];
  }

  function normalizeTitle(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function findMovie(movies, title) {
    const n = normalizeTitle(title);
    return movies.find((m) => normalizeTitle(m.title) === n) || null;
  }

  // Feedback for one guess against the target.
  function evaluateGuess(guess, target) {
    const correct = normalizeTitle(guess.title) === normalizeTitle(target.title);
    return {
      title: guess.title,
      year: guess.year,
      correct,
      genreMatch: guess.genre === target.genre,
      // 'newer' = target is newer than the guess (guess higher), etc.
      yearHint: correct || guess.year === target.year ? 'same'
        : target.year > guess.year ? 'newer' : 'older',
    };
  }

  // Ordered hints. Index 0 (emoji) is visible from the start; each wrong
  // guess reveals the next one.
  function hintList(movie) {
    return [
      { label: 'Emoji clue', value: movie.emoji },
      { label: 'Year & genre', value: `${movie.year} · ${movie.genre}` },
      { label: 'Director', value: movie.director },
      { label: 'Lead actors', value: movie.actors },
      { label: 'Famous dialogue', value: `“${movie.dialogue}”` },
      { label: 'Plot hint', value: movie.plot },
    ];
  }

  function visibleHints(movie, wrongGuesses) {
    const hints = hintList(movie);
    return hints.slice(0, Math.min(hints.length, 1 + wrongGuesses));
  }

  // Wordle-style share text. guesses: array of evaluateGuess results.
  function shareGrid(guesses, won, key, practice) {
    const head = practice
      ? `🎬 Bollywood Daily (practice) ${won ? guesses.length : 'X'}/${MAX_GUESSES}`
      : `🎬 Bollywood Daily ${key} ${won ? guesses.length : 'X'}/${MAX_GUESSES}`;
    const rows = guesses.map((g) => {
      if (g.correct) return '🟩🟩🟩';
      const genre = g.genreMatch ? '🟨' : '⬛';
      const year = g.yearHint === 'newer' ? '⬆️' : g.yearHint === 'older' ? '⬇️' : '🟨';
      return `⬛${genre}${year}`;
    });
    return [head, ...rows].join('\n');
  }

  function addDays(key, n) {
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d + n);
    return dateKey(dt);
  }

  // Pure streak/stats update. stats: {played,won,streak,maxStreak,lastDate}
  function updateStats(stats, key, won) {
    const s = Object.assign({ played: 0, won: 0, streak: 0, maxStreak: 0, lastDate: null }, stats);
    if (s.lastDate === key) return s; // already counted today
    s.played += 1;
    if (won) {
      s.won += 1;
      s.streak = s.lastDate === addDays(key, -1) ? s.streak + 1 : 1;
      s.maxStreak = Math.max(s.maxStreak, s.streak);
    } else {
      s.streak = 0;
    }
    s.lastDate = key;
    return s;
  }

  function msUntilMidnight(now) {
    const d = now instanceof Date ? now : new Date(now);
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    return next - d;
  }

  return { MAX_GUESSES, hashString, dateKey, movieForDate, normalizeTitle, findMovie,
    evaluateGuess, hintList, visibleHints, shareGrid, addDays, updateStats, msUntilMidnight };
});
