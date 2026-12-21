(function () {
  'use strict';
  const G = window.BollywoodGame;
  const movies = window.BOLLYWOOD_MOVIES;
  const $ = (id) => document.getElementById(id);
  const today = G.dateKey(new Date());

  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem('bd-' + k); return v ? JSON.parse(v) : fallback; }
      catch (e) { return fallback; }
    },
    set(k, v) { try { localStorage.setItem('bd-' + k, JSON.stringify(v)); } catch (e) {} },
  };

  let practice = false;
  let target = G.movieForDate(movies, today);
  let guesses = []; // evaluateGuess results
  let finished = false;

  // Restore today's daily progress.
  const saved = store.get('daily', null);
  if (saved && saved.date === today) {
    guesses = saved.guesses || [];
    finished = !!saved.finished;
  }

  const list = $('movie-list');
  movies.map((m) => m.title).sort().forEach((t) => {
    const o = document.createElement('option'); o.value = t; list.appendChild(o);
  });

  function wrongCount() { return guesses.filter((g) => !g.correct).length; }
  function won() { return guesses.some((g) => g.correct); }

  function renderStats() {
    const s = store.get('stats', { played: 0, won: 0, streak: 0, maxStreak: 0 });
    const pct = s.played ? Math.round((s.won / s.played) * 100) : 0;
    $('stats').innerHTML = [
      [s.played, 'Played'], [pct + '%', 'Win %'], [s.streak + ' 🔥', 'Streak'], [s.maxStreak, 'Best'],
    ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
  }

  function render() {
    $('mode-label').textContent = practice
      ? '🎲 Practice mode — streak safe, guess away!'
      : `Guess today's movie in 6 tries · ${today}`;
    $('hints').innerHTML = G.visibleHints(target, wrongCount())
      .map((h) => `<div class="hint"><small>${h.label}</small>${h.value}</div>`).join('');
    $('guesses').innerHTML = guesses.map((g) => {
      const fb = g.correct ? '🎉 Correct!'
        : `${g.genreMatch ? '🟨 genre' : '⬛ genre'} · ${g.yearHint === 'newer' ? '⬆️ newer' : g.yearHint === 'older' ? '⬇️ older' : '🟨 same year'}`;
      return `<li class="${g.correct ? 'win' : ''}"><span>${g.title} (${g.year})</span><span class="feedback">${fb}</span></li>`;
    }).join('');
    $('guess-input').disabled = finished;
    $('guess-btn').disabled = finished;
    $('practice-btn').hidden = practice;
    $('daily-btn').hidden = !practice;
    renderStats();
    if (finished) showResult(); else $('result').hidden = true;
  }

  function showResult() {
    const w = won();
    const grid = G.shareGrid(guesses, w, today, practice);
    $('result').hidden = false;
    $('result').innerHTML = `
      <h2>${w ? '🎉 Picture hit hai!' : '😢 Interval ke baad bhi nahi?'}</h2>
      <p>The movie was <b>${target.title}</b> (${target.year}) — ${target.director}, starring ${target.actors}.</p>
      <pre>${grid}</pre>
      <button type="button" id="share-btn">📋 Copy result</button>
      ${practice ? '<button type="button" id="again-btn" class="ghost">🎲 Another practice film</button>' : ''}`;
    $('share-btn').addEventListener('click', async () => {
      const text = grid + '\nhttps://klakhotia96.github.io/bollywood-daily/';
      try {
        if (navigator.share) { await navigator.share({ text }); return; }
        throw new Error('no share');
      } catch (e) {
        try { await navigator.clipboard.writeText(text); $('msg').textContent = 'Copied! Paste it anywhere 📋'; }
        catch (e2) { $('msg').textContent = 'Copy the grid above manually.'; }
      }
    });
    const again = $('again-btn');
    if (again) again.addEventListener('click', startPractice);
  }

  function finish() {
    finished = true;
    if (!practice) {
      store.set('stats', G.updateStats(store.get('stats', null), today, won()));
      store.set('daily', { date: today, guesses, finished: true });
    }
    render();
  }

  $('guess-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (finished) return;
    const movie = G.findMovie(movies, $('guess-input').value);
    if (!movie) { $('msg').textContent = 'Pick a movie from the list 🎬'; return; }
    if (guesses.some((g) => G.normalizeTitle(g.title) === G.normalizeTitle(movie.title))) {
      $('msg').textContent = 'Already guessed that one!'; return;
    }
    $('msg').textContent = '';
    $('guess-input').value = '';
    guesses.push(G.evaluateGuess(movie, target));
    if (won() || guesses.length >= G.MAX_GUESSES) { finish(); return; }
    if (!practice) store.set('daily', { date: today, guesses, finished: false });
    render();
  });

  function startPractice() {
    practice = true; finished = false; guesses = [];
    target = movies[Math.floor(Math.random() * movies.length)];
    $('msg').textContent = '';
    render();
  }
  $('practice-btn').addEventListener('click', startPractice);
  $('daily-btn').addEventListener('click', () => {
    practice = false;
    target = G.movieForDate(movies, today);
    const s = store.get('daily', null);
    guesses = s && s.date === today ? s.guesses || [] : [];
    finished = !!(s && s.date === today && s.finished);
    $('msg').textContent = '';
    render();
  });

  function tick() {
    const ms = G.msUntilMidnight(new Date());
    const h = Math.floor(ms / 3.6e6), m = Math.floor(ms % 3.6e6 / 6e4), s = Math.floor(ms % 6e4 / 1e3);
    $('countdown').textContent = `⏳ Next film in ${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  }
  tick(); setInterval(tick, 1000);
  render();
})();
