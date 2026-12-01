// Bina Kata: screens, Cabaran Harian and Main Bebas, the 4×4 board (trace by dragging or by
// tapping), Kocok and Petunjuk, the result and the board.
import {
  CELLS, SIZE, DURATIONS, DAILY_SECONDS, STAR_STEP, adjacent, wordScore, stars, newRound, submit, hint,
  shuffleRound, remaining, end, summary, dailySeed, expireStreak, wordOf, MAX_POINTS_PER_SEC,
} from './rules.js';
import { WORDS } from './words.js';
import { AFFIXED } from './affixed.js';
import { createDictionary } from './dictionary.js';
import { setMuted, unlockSound, play as playSound } from './sound.js';
import { initAppsWarga, appsWargaHaptic, appsWargaShare, closeMiniApp, notifyAppReady } from '../../shared/appswarga.js';
import { initTouchButtons } from '../../shared/touch-buttons.js';
import { icon } from '../../shared/icons.js';
import { initFromArked, backToArked, shareUrl } from '../../shared/arked-link.js';
import { initProfile, loadProfile, withProfile } from '../../shared/profile.js';
import { gameKey, readShared, writeShared } from '../../shared/shared-store.js';
import { todayKL, randomSeed } from '../../shared/rng.js';
import * as lb from '../../shared/leaderboard.js';
import { createBoard } from '../../shared/board.js';
import { hardReload } from '../../shared/reload.js';

const GAME_ID = 'bina-kata';
const board = createBoard({ game: GAME_ID }); // Papan Markah (shared/board.js)
const PROGRESS_KEY = gameKey(GAME_ID);
const SCREENS = ['home', 'game', 'result', 'board'];
const K = { stats: 'binakata.stats', settings: 'binakata.settings', daily: 'binakata.daily', seenHelp: 'binakata.seenHelp' };
const $ = (sel) => document.querySelector(sel);
const number = (n) => Number(n).toLocaleString('ms-MY');
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function storeGet(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function storeSet(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* unavailable */ } }
function h(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

// The dictionary is built once, on the first round (about 85,000 words with the affixed forms).
let dict = null;
const dictionary = () => (dict ??= createDictionary(WORDS, AFFIXED));

function settings() {
  const s = { seconds: DURATIONS[1], input: 'leret', sound: true, ...storeGet(K.settings, {}) };
  if (!DURATIONS.includes(s.seconds)) s.seconds = DURATIONS[1];
  if (s.input !== 'ketik') s.input = 'leret';
  return s;
}
const stats = () => ({ played: 0, best: 0, mostWords: 0, ...storeGet(K.stats, {}) });
const todaysDaily = () => { const d = storeGet(K.daily, null); return d?.date === todayKL() ? d : null; };

/**
 * session: { r, startedAt, endsAt, timer, paused, leftMs, path, dragging, pointer, input } —
 * null when no round is open. endsAt is on Date.now(), so the clock keeps running while the app
 * is in the background (Main Bebas pauses instead).
 */
let session = null;
let lastResult = null;
let tiles = [];

// ---------- routing (as in the other games: no game entry is left under home) ----------

function show(name) {
  for (const s of SCREENS) $(`#screen-${s}`).hidden = s !== name;
  document.body.dataset.screen = name;
  if (name === 'game') fitFound();
}

/**
 * "Kata anda" above the board takes the height left over; when that's too little to be of use
 * (less than a heading and a row of words), it's hidden and the words line's sheet does instead.
 */
const FOUND_MIN = 96;
function fitFound() {
  const screen = $('#screen-game');
  if (screen.hidden) return;
  screen.classList.remove('no-found');
  const room = $('#found-inline').getBoundingClientRect().height;
  screen.classList.toggle('no-found', room < FOUND_MIN);
}

function go(name, { replace = false } = {}) {
  const hash = `#/${name}`;
  if (!name) {
    if (history.state?.up) return history.back();
    if (location.hash !== hash) history.replaceState({ ...(history.state ?? {}), up: false }, '', hash);
    return route();
  }
  if (location.hash === hash) return route();
  if (replace) history.replaceState({ ...(history.state ?? {}), up: true }, '', hash);
  else history.pushState({ up: true }, '', hash);
  route();
}

function route() {
  const name = location.hash.replace(/^#\/?/, '');
  if (name === 'harian' || name === 'bebas') {
    if (session) return show('game');
    return withProfile(name === 'harian' ? startDaily : startFree);
  }
  // The phone's Back during Cabaran Harian: stay on the board and ask first (one try a day).
  if (session?.r.daily && !session.r.over && !session.leaving) {
    history.pushState({ up: true }, '', '#/harian');
    return askLeaveDaily();
  }
  leaveRound(); // ‹ or the phone's Back during a round
  if (name === 'tamat' && lastResult) return renderResult();
  if (name === 'papan') return openBoard();
  renderHome();
}

// ---------- home ----------

function renderSettings() {
  const s = settings();
  setMuted(!s.sound);
  for (const b of document.querySelectorAll('[data-time]')) b.setAttribute('aria-pressed', String(Number(b.dataset.time) === s.seconds));
  for (const b of document.querySelectorAll('[data-input]')) b.setAttribute('aria-pressed', String(b.dataset.input === s.input));
  $('#time-hint').textContent = { 60: 'Pantas', 90: 'Seimbang', 120: 'Lebih masa' }[s.seconds];
  $('#input-hint').textContent = s.input === 'leret' ? 'Leret jari, lepaskan untuk hantar' : 'Ketik huruf, kemudian Hantar kata';
  $('#set-sound').setAttribute('aria-checked', String(s.sound));
  $('#set-sound-hint').textContent = s.sound ? 'Kesan bunyi' : 'Senyap';
}

function saveSetting(key, value) {
  storeSet(K.settings, { ...settings(), [key]: value });
  renderSettings();
  appsWargaHaptic('selection');
}

function renderHome() {
  show('home');
  renderSettings();
  $('#daily-date').textContent = new Intl.DateTimeFormat('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
  const d = todaysDaily();
  if (d?.status === 'done') {
    $('#daily-status').textContent = `Selesai: ${number(d.result.points)} mata, ${d.result.count} kata. Cabaran baharu esok!`;
    $('#btn-daily').textContent = 'Keputusan';
  } else {
    $('#daily-status').textContent = `Papan yang sama untuk semua pemain hari ini. ${DAILY_SECONDS} saat, satu cubaan.`;
    $('#btn-daily').textContent = 'Main';
  }
  const t = stats();
  $('#st-best').textContent = number(t.best);
  $('#st-words').textContent = number(t.mostWords);
  $('#st-played').textContent = number(t.played);
}

/** Tells Arked Warga what was played (arked.game.bina-kata): when, and today's Cabaran Harian. */
function recordProgress(daily) {
  const prev = readShared(PROGRESS_KEY);
  const keep = prev?.daily?.date === todayKL() ? prev.daily : null;
  writeShared(PROGRESS_KEY, { lastPlayedAt: Date.now(), daily: daily === undefined ? keep : daily });
}

// ---------- the round ----------

function startDaily() {
  const d = todaysDaily();
  if (d?.status === 'done') {
    lastResult = { ...d.result, submit: { status: 'saved' } };
    return go('tamat', { replace: true });
  }
  const date = todayKL();
  recordProgress({ date, status: 'playing' });
  const r = newRound({ seconds: DAILY_SECONDS, seed: dailySeed(date), daily: true, dict: dictionary() });
  r.date = date; // the challenge's day, sent with its score
  startRound(r);
  saveDailyProgress();
}

/**
 * Cabaran Harian is one try. While it plays, the result so far is kept on the phone, so a game
 * cut off by closing the app (or the page reloading) still counts: see settleClosedDaily.
 */
function saveDailyProgress() {
  const s = session;
  if (!s?.r.daily || s.r.over) return;
  storeSet(K.daily, { date: s.r.date ?? todayKL(), status: 'playing', result: resultOf(s.r, playedSeconds(), 'closed') });
}

/**
 * Opening the game with today's Cabaran Harian still marked as playing means it was cut off: it
 * counts as today's try, with the score it had, and is recorded; no second try.
 */
function settleClosedDaily() {
  const d = todaysDaily();
  if (d?.status !== 'playing' || session) return;
  const result = { points: 0, count: 0, longest: '', stars: 0, bestCombo: 0, words: [], missed: [], seconds: 1, daily: true, reason: 'closed', ...d.result, date: d.date };
  record(result);
  toast('Cabaran Harian yang terhenti tadi telah direkodkan.');
}

function startFree() {
  recordProgress();
  startRound(newRound({ seconds: settings().seconds, seed: randomSeed(), dict: dictionary() }));
}

function startRound(r) {
  unlockSound();
  const now = Date.now();
  session = { r, startedAt: now, endsAt: now + r.seconds * 1000, timer: 0, paused: false, leftMs: 0, path: [], dragging: false, pointer: null, input: settings().input, lastSecond: r.seconds };
  show('game');
  $('#game-mode').textContent = r.daily ? 'Cabaran Harian' : `Main Bebas · ${r.seconds} saat`;
  // Cabaran Harian can't be paused: its clock runs on, as in the other games' daily challenges.
  $('#btn-pause').style.visibility = r.daily ? 'hidden' : '';
  $('#overlay').hidden = true;
  setInput(session.input);
  renderBoard(true);
  renderPath();
  renderHud();
  renderWords();
  session.timer = setInterval(tick, 100);
}

/** Ends the round on the way out: with points it counts (and is recorded); with none it's dropped. */
function leaveRound() {
  const s = session;
  if (!s) return;
  if (!s.r.over && (s.r.daily || s.r.score > 0)) finish('quit', { navigate: false });
  stopRound();
}

/** ‹ during a round: Main Bebas just leaves; Cabaran Harian asks first. */
function quitRound() {
  if (session?.r.daily && !session.r.over) return askLeaveDaily();
  go('');
}

function askLeaveDaily() {
  const dlg = $('#dlg-leave');
  if (!dlg.open) dlg.showModal();
}

function confirmLeaveDaily() {
  $('#dlg-leave').close();
  if (!session) return;
  session.leaving = true;
  go('');
}

function stopRound() {
  if (session) clearInterval(session.timer);
  session = null;
}

const msLeft = () => (!session ? 0 : session.paused ? session.leftMs : Math.max(0, session.endsAt - Date.now()));
/** The round's seconds of play so far (pauses don't count), at least 1. */
const playedSeconds = () => (!session ? 1 : Math.max(1, Math.ceil((session.r.seconds * 1000 - msLeft()) / 1000)));

function tick() {
  const s = session;
  if (!s || s.paused) return;
  const left = Math.ceil(msLeft() / 1000);
  if (left !== s.lastSecond) {
    s.lastSecond = left;
    renderClock();
    if (left > 0 && left <= 10) playSound('tick');
    if (left === 10) announce('10 saat lagi.');
  }
  if (expireStreak(s.r, Date.now())) renderStreak();
  if (left <= 0) finish('time');
}

/** Rehat (Main Bebas only): the clock stops and the board is covered. */
function pause() {
  const s = session;
  if (!s || s.paused || s.r.daily || s.r.over) return;
  s.leftMs = msLeft();
  s.paused = true;
  clearPath();
  $('#overlay').hidden = false;
  $('#overlay-resume').focus({ preventScroll: true });
}

function resume() {
  const s = session;
  if (!s?.paused) return;
  s.paused = false;
  s.endsAt = Date.now() + s.leftMs;
  $('#overlay').hidden = true;
  unlockSound();
}

const playing = () => session && !session.paused && !session.r.over;

// ---------- the board ----------

function renderBoard(animate = false) {
  const r = session.r;
  const grid = $('#bk-grid');
  tiles = r.board.map((ch, i) => {
    const t = h('button', `bk-tile${animate && !reduceMotion() ? ' deal' : ''}`);
    t.append(h('span', 'bk-ch', ch)); // the letter sits above the Leret beam; the tile, below it
    t.type = 'button';
    t.dataset.index = String(i);
    t.style.setProperty('--d', `${(i * 0.02).toFixed(2)}s`);
    t.setAttribute('aria-label', `${ch}, baris ${Math.floor(i / SIZE) + 1}, lajur ${(i % SIZE) + 1}`);
    t.setAttribute('aria-pressed', 'false');
    return t;
  });
  grid.replaceChildren(...tiles);
  renderLeft();
}

function renderClock() {
  const s = session;
  const left = Math.ceil(msLeft() / 1000);
  $('#hud-time').textContent = clock(left);
  $('#hud-time-cell').classList.toggle('low', left <= 10);
  // The bar drains as the time goes, red in the last 10 s.
  $('#hud-bar').style.width = `${Math.max(0, (msLeft() / (s.r.seconds * 1000)) * 100)}%`;
  $('#hud-bar').classList.toggle('low', left <= 10);
}

function renderHud() {
  const r = session.r;
  renderClock();
  $('#hud-score').textContent = number(r.score);
  const n = r.found.length, st = stars(n);
  $('#hud-goal').textContent = st === 3 ? `${n} kata` : `${n} / ${(st + 1) * STAR_STEP} kata`;
  paintStars($('#hud-stars'), st);
  $('#hint-left').textContent = String(r.hintsLeft);
  $('#hint-left').hidden = r.hintsLeft <= 0;
  $('#btn-hint').disabled = r.hintsLeft <= 0;
  $('#btn-hint').setAttribute('aria-label', `Petunjuk, ${r.hintsLeft} lagi`);
  renderStreak();
}

function paintStars(el, n) {
  el.setAttribute('aria-label', `${n} daripada 3 bintang`);
  [...el.children].forEach((star, i) => star.classList.toggle('on', i < n));
}

function renderStreak() {
  const r = session.r;
  $('#streak').textContent = r.combo > 1 ? `×${r.combo}` : '';
  $('#streak').classList.toggle('hot', r.combo > 1);
}

/** What's left on the board, by length (3, 4, 5 or more letters): a nudge to look for longer words. */
function renderLeft() {
  const left = remaining(session.r);
  if (!left.length) { $('#words-left').textContent = 'Semua ditemui. Cuba Kocok!'; return; }
  const by = [0, 0, 0];
  for (const w of left) by[Math.min(2, w.length - 3)]++;
  $('#words-left').textContent = `3 huruf ${by[0]} · 4: ${by[1]} · 5+: ${by[2]}`;
  $('#words-left').title = `Kata lagi di papan: ${left.length}`;
}

function renderWords(newest = null) {
  const r = session.r;
  $('#word-count').textContent = String(r.found.length);
  // The words line shows the count; the words are in "Kata anda" and the sheet (#dlg-words).
  $('#words-open').setAttribute('aria-label', `${r.found.length} kata. Lihat semua`);
  const chips = () => r.found.map(({ word, points }) => {
    const longest = word === r.longest && word.length >= 4;
    const chip = h('span', `bk-chip${longest ? ' longest' : ''}${word === newest ? ' new' : ''}`);
    if (longest) chip.append(icon('crown')); // the longest so far, drawn (no emoji)
    chip.append(h('b', null, word), h('small', null, `+${points}`));
    return chip;
  });
  // The same chips in the sheet and under the board (taller phones).
  for (const list of [$('#word-list'), $('#found-inline')]) {
    if (!r.found.length) list.replaceChildren(h('p', 'bk-empty', 'Kata yang anda temui akan muncul di sini.'));
    else list.replaceChildren(...chips());
    list.scrollTop = 0;
  }
}

// The word being traced, its line, and the preview above the board.
function renderPath() {
  const s = session;
  const path = s.path;
  tiles.forEach((t, i) => {
    const k = path.indexOf(i);
    t.classList.toggle('on', k >= 0);
    t.classList.toggle('head', k >= 0 && k === path.length - 1);
    t.setAttribute('aria-pressed', String(k >= 0));
  });
  drawLine();
  const pill = $('#preview');
  const word = $('#preview-word');
  const pts = $('#preview-pts');
  delete pill.dataset.state;
  if (!path.length) {
    word.textContent = s.input === 'ketik' ? 'KETIK HURUF' : 'LERET HURUF';
    pill.dataset.state = 'idle';
    pts.hidden = true;
    return;
  }
  const w = wordOf(s.r, path);
  word.textContent = w;
  pts.hidden = w.length < 3;
  if (s.r.foundSet.has(w)) { pill.dataset.state = 'dup'; pts.textContent = 'Sudah ada'; } else if (w.length >= 3 && s.r.dict.isWord(w)) { pill.dataset.state = 'ok'; pts.textContent = `+${wordScore(w.length)}`; } else pts.textContent = `${wordScore(w.length)} mata`;
}

// Leret's look, in the theme's own colour (it follows the AppsWarga theme): a glowing beam with
// light flowing along it toward the finger, a ring round every letter it passes, and a loose end that
// follows the finger. The letters stay above the beam. Joining a letter sends a ring out from it. A word sent flashes light along
// the beam and throws sparks from its letters; a wrong one breaks into dots and drops.
const SVG = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}
const pointsOf = (at) => at.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const dropAfter = (anim, el) => anim.finished.then(() => el.remove(), () => el.remove());

/** A tile's centre, in the board's own coordinates (the line's SVG covers the board). */
function centreOf(i) {
  const box = $('#bk-board').getBoundingClientRect();
  const r = tiles[i].getBoundingClientRect();
  return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
}

let nodeCount = 0; // nodes drawn last time, so only a new one pops in
function drawLine() {
  const s = session;
  const path = s?.path ?? [];
  const at = path.map(centreOf);
  const pts = at.length < 2 ? '' : pointsOf(at);
  for (const id of ['#bk-line-glow', '#bk-line-core', '#bk-line-flow']) $(id).setAttribute('points', pts);
  // The beam brightens while it spells a new word, and dims on one already found.
  const w = path.length >= 3 ? wordOf(s.r, path) : '';
  $('#bk-line').dataset.state = !w ? '' : s.r.foundSet.has(w) ? 'dup' : s.r.dict.isWord(w) ? 'ok' : '';
  $('#bk-nodes').replaceChildren(...at.map(([x, y], k) => {
    const head = k === at.length - 1;
    const r = tiles[path[k]].getBoundingClientRect().width * (head ? 0.36 : 0.32);
    return svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), class: `bk-node${head ? ' head' : ''}${k >= nodeCount ? ' new' : ''}` });
  }));
  nodeCount = at.length;
  drawTail();
}

/** The loose end of the beam, from the last letter to the finger, while dragging. */
function drawTail() {
  const s = session;
  const tail = $('#bk-line-tail');
  if (!s?.dragging || !s.finger || !s.path.length) { tail.setAttribute('visibility', 'hidden'); return; }
  const [x1, y1] = centreOf(s.path[s.path.length - 1]);
  const [x2, y2] = s.finger;
  for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) tail.setAttribute(k, v.toFixed(1));
  tail.setAttribute('visibility', Math.hypot(x2 - x1, y2 - y1) < 16 ? 'hidden' : 'visible');
}

/** A ring out of a letter as the beam takes it. */
function ripple(i) {
  if (reduceMotion()) return;
  const [x, y] = centreOf(i);
  const r = tiles[i].getBoundingClientRect().width * 0.45;
  const ring = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), class: 'bk-ripple' });
  $('#bk-fx').append(ring);
  dropAfter(ring.animate([{ transform: 'scale(0.5)', opacity: 0.9 }, { transform: 'scale(1.3)', opacity: 0 }],
    { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' }), ring);
}

/** What's left of a sent beam: a flash of light and sparks (ok), or dots that drop (bad, dup). */
function beamEnd(path, kind) {
  if (reduceMotion() || path.length < 2) return;
  const at = path.map(centreOf);
  const fx = $('#bk-fx');
  const g = svgEl('g', { class: `bk-ghost ${kind}` });
  const beam = svgEl('polyline', { points: pointsOf(at), pathLength: 100, class: 'bk-ghost-beam' });
  g.append(beam);
  fx.append(g);
  if (kind !== 'ok') {
    beam.animate([{ strokeDasharray: '100 0' }, { strokeDasharray: '0.1 7' }], { duration: 280, easing: 'ease-out', fill: 'forwards' });
    dropAfter(g.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(0)', opacity: 1, offset: 0.4 }, { transform: 'translateY(16px)', opacity: 0 }],
      { duration: 560, easing: 'ease-in' }), g);
    return;
  }
  const flashLine = svgEl('polyline', { points: pointsOf(at), pathLength: 100, class: 'bk-ghost-flash' });
  g.append(flashLine);
  const run = 140 + path.length * 45;
  flashLine.animate([{ strokeDashoffset: 18 }, { strokeDashoffset: -100 }], { duration: run, easing: 'ease-in', fill: 'forwards' });
  dropAfter(g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: run + 260 }), g);
  // Sparks: five small dots out of each letter, in turn as the light passes it.
  at.forEach(([x, y], k) => {
    for (let n = 0; n < 5; n++) {
      const a = (n / 5) * Math.PI * 2 + k * 0.9;
      const d = 20 + (n % 2) * 10;
      const spark = svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: n % 2 ? 2.4 : 3.2, class: 'bk-spark' });
      fx.append(spark);
      dropAfter(spark.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${(Math.cos(a) * d).toFixed(1)}px, ${(Math.sin(a) * d).toFixed(1)}px) scale(0.2)`, opacity: 0 },
      ], { duration: 480, delay: (run * k) / path.length, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }), spark);
    }
  });
}

/** Shows a message in the preview for a moment (ok, dup or bad), with a pop or a shake. */
let flashTimer = 0;
function flash(text, badge, kind) {
  const pill = $('#preview');
  $('#preview-word').textContent = text;
  $('#preview-pts').hidden = !badge;
  $('#preview-pts').textContent = badge ?? '';
  pill.dataset.state = kind;
  pill.classList.remove('pop', 'shake');
  void pill.offsetWidth;
  if (!reduceMotion()) pill.classList.add(kind === 'ok' ? 'pop' : 'shake');
  announce(`${text} ${badge ?? ''}`);
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { if (session && !session.path.length) renderPath(); }, 1400);
}

function announce(text) {
  const el = $('#bk-sr');
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = text; });
}

function clearHint() { tiles.forEach((t) => t.classList.remove('hint', 'hint-start')); }

function clearPath() {
  if (!session) return;
  session.path = [];
  session.dragging = false;
  session.pointer = null;
  renderPath();
}

/** Sends the traced word: scores it, or says why not. */
function send() {
  const s = session;
  if (!playing() || !s.path.length) return;
  const path = s.path;
  s.path = [];
  renderPath();
  if (path.length < 2) return; // a single tap while dragging is no try
  const res = submit(s.r, path, Date.now());
  beamEnd(path, res.result === 'ok' ? 'ok' : res.result === 'dup' ? 'dup' : 'bad');
  if (res.result === 'short') { playSound('miss'); flash(`${res.word}: sekurang-kurangnya 3 huruf`, null, 'bad'); renderStreak(); return; }
  if (res.result === 'dup') { playSound('miss'); flash(res.word, 'Sudah ada', 'dup'); renderStreak(); return; }
  if (res.result !== 'ok') { playSound('miss'); appsWargaHaptic('notification', 'warning'); flash(`${res.word}: tiada dalam kamus`, null, 'bad'); renderStreak(); return; }
  playSound('word', res.word.length);
  appsWargaHaptic('impact', 'light');
  flash(res.word, `+${res.points}`, 'ok');
  floatScore(res.points, res.word.length);
  if (!reduceMotion()) for (const i of path) { tiles[i].classList.remove('pop'); void tiles[i].offsetWidth; tiles[i].classList.add('pop'); }
  renderHud();
  renderWords(res.word);
  renderLeft();
  saveDailyProgress();
}

function floatScore(points, len) {
  if (reduceMotion()) return;
  const tag = len >= 7 ? 'LUAR BIASA! ' : len >= 6 ? 'PADU! ' : len === 5 ? 'CANTIK! ' : '';
  const el = h('span', 'bk-float', `${tag}+${points}`);
  $('#bk-board').append(el); // over the board's middle, clear of the timer and the preview
  setTimeout(() => el.remove(), 950);
}

// Dragging: press on a letter, slide through its neighbours, let go to send. Sliding back onto
// the letter before takes the last one off. Past the first tile, a tile counts only inside its
// inner circle (72% of its width), so diagonals don't catch the corners of their neighbours.
let rects = null; // the tiles' rectangles, read once a press (not on every move)
function tileAt(x, y, inner) {
  rects ??= tiles.map((t) => t.getBoundingClientRect());
  for (let i = 0; i < tiles.length; i++) {
    const r = rects[i];
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    if (!inner) return i;
    return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) <= r.width * 0.36 ? i : -1;
  }
  return -1;
}

function onDown(e) {
  const s = session;
  rects = null; // the board may have moved or been dealt again
  if (!playing() || s.dragging) return;
  // Ketik: a tap is taken where the finger lifts (onUp), at once, without waiting for a click.
  if (s.input !== 'leret') {
    const at = tileAt(e.clientX, e.clientY, false);
    s.tap = at >= 0 ? { pointer: e.pointerId, index: at } : null;
    return;
  }
  const hit = tileAt(e.clientX, e.clientY, false);
  if (hit < 0) return;
  e.preventDefault();
  try { $('#bk-board').setPointerCapture(e.pointerId); } catch { /* not capturable */ }
  unlockSound();
  clearHint();
  s.dragging = true;
  s.pointer = e.pointerId;
  s.path = [hit];
  s.finger = fingerAt(e);
  playSound('pop', 1);
  renderPath();
  ripple(hit);
}

/** Where the finger is, in the board's coordinates (for the beam's loose end). */
function fingerAt(e) {
  const box = $('#bk-board').getBoundingClientRect();
  return [e.clientX - box.left, e.clientY - box.top];
}

function onMove(e) {
  const s = session;
  if (!s?.dragging || e.pointerId !== s.pointer || !playing()) return;
  e.preventDefault();
  s.finger = fingerAt(e);
  const hit = tileAt(e.clientX, e.clientY, true);
  const path = s.path, last = path[path.length - 1];
  if (hit < 0 || hit === last) { drawTail(); return; }
  if (path.length >= 2 && hit === path[path.length - 2]) path.pop();
  else if (!path.includes(hit) && adjacent(last, hit)) path.push(hit);
  else { drawTail(); return; }
  playSound('pop', path.length);
  renderPath();
  if (path[path.length - 1] === hit) ripple(hit);
}

function onUp(e) {
  const s = session;
  if (s?.tap && e.pointerId === s.tap.pointer) {
    const { index } = s.tap;
    s.tap = null;
    if (tileAt(e.clientX, e.clientY, false) === index) tapTile(index);
    return;
  }
  if (!s?.dragging || e.pointerId !== s.pointer) return;
  s.dragging = false;
  s.pointer = null;
  s.finger = null;
  if (playing()) send();
  else clearPath();
}

/** Tapping (Ketik, or a keyboard): a neighbour adds, the last letter (or the one before) takes off. */
function tapTile(i) {
  const s = session;
  if (!playing()) return;
  const path = s.path;
  if (path.length && path[path.length - 1] === i) path.pop();
  else if (path.length >= 2 && path[path.length - 2] === i) path.pop();
  else if (!path.includes(i) && (!path.length || adjacent(path[path.length - 1], i))) path.push(i);
  else { playSound('miss'); flash('Pilih huruf bersebelahan', null, 'bad'); return; }
  unlockSound();
  clearHint();
  playSound('pop', path.length);
  renderPath();
}

function setInput(mode) {
  if (!session) return;
  session.input = mode;
  clearPath();
  $('#tap-actions').hidden = mode !== 'ketik';
  $('#screen-game').classList.toggle('ketik', mode === 'ketik'); // the board makes room for its bar
  fitFound(); // the Ketik bar takes height from "Kata anda"
}

function doShuffle() {
  const s = session;
  if (!playing()) return;
  clearPath();
  clearHint();
  // Where each letter was, before the new order (to slide it from there).
  const before = tiles.map((t) => ({ ch: t.textContent, rect: t.getBoundingClientRect() }));
  shuffleRound(s.r);
  playSound('shuffle');
  renderBoard(false);
  if (!reduceMotion()) slideFrom(before);
  flash('Huruf dikocok!', null, 'dup');
}

/**
 * Kocok's letters move: each tile starts where a tile with its letter was (the same letters, in a
 * new order) and slides to its new place, with a little lift as it travels.
 */
function slideFrom(before) {
  const from = new Map(); // letter → the old places with that letter, used once each
  for (const b of before) (from.get(b.ch) ?? from.set(b.ch, []).get(b.ch)).push(b.rect);
  tiles.forEach((t, i) => {
    const old = from.get(t.textContent)?.shift();
    if (!old) return;
    const now = t.getBoundingClientRect();
    const dx = old.left - now.left, dy = old.top - now.top;
    if (!dx && !dy) return;
    t.animate([
      { transform: `translate(${dx}px, ${dy}px)`, zIndex: 2 },
      { transform: `translate(${dx / 2}px, ${dy / 2}px) scale(1.12)`, zIndex: 2, offset: 0.5 },
      { transform: 'translate(0, 0)', zIndex: 2 },
    ], { duration: 420, delay: i * 12, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'backwards' });
  });
}

function doHint() {
  const s = session;
  if (!playing()) return;
  const left = s.r.hintsLeft;
  const hnt = hint(s.r);
  if (!hnt) {
    playSound('miss');
    flash(left <= 0 ? 'Petunjuk habis' : 'Cuba Kocok huruf!', null, 'dup');
    return;
  }
  clearPath();
  clearHint();
  hnt.path.slice(0, 2).forEach((cell, k) => tiles[cell].classList.add('hint', ...(k === 0 ? ['hint-start'] : [])));
  playSound('pop', 5);
  flash(`Cuba: ${hnt.word.slice(0, 2)}${'•'.repeat(hnt.word.length - 2)}`, `+${wordScore(hnt.word.length)}`, 'ok');
  renderHud();
}

// ---------- the end of a round ----------

const REASON = {
  time: 'Masa tamat!',
  quit: 'Anda keluar sebelum masa tamat.',
  closed: 'Permainan ditutup sebelum tamat. Cubaan hari ini dikira dengan markah setakat itu.',
};

/** What the result screen and the board need from a round. */
function resultOf(r, seconds, reason) {
  return { ...summary(r), seconds, roundSeconds: r.seconds, daily: r.daily, date: r.daily ? r.date ?? null : null, reason };
}

/** Keeps a finished round: stats, today's Cabaran Harian, Arked Warga's progress, the board. */
function record(result) {
  lastResult = { ...result, submit: { status: 'pending' } };
  const t = stats();
  t.played++;
  t.best = Math.max(t.best, result.points);
  t.mostWords = Math.max(t.mostWords, result.count);
  storeSet(K.stats, t);
  if (result.daily) {
    // The round's own day: one that crosses midnight mustn't use up the next day's try.
    const date = result.date ?? todayKL();
    storeSet(K.daily, { date, status: 'done', result });
    recordProgress({ date, status: 'done', won: true, score: result.points });
  }
  submitResult(lastResult);
}

function finish(reason, { navigate = true } = {}) {
  const s = session;
  if (!s) return;
  const seconds = playedSeconds();
  end(s.r);
  clearInterval(s.timer);
  if ($('#dlg-leave').open) $('#dlg-leave').close();
  record(resultOf(s.r, seconds, reason));
  if (navigate) {
    playSound('end');
    appsWargaHaptic('notification', 'success');
  }
  stopRound();
  if (navigate) go('tamat', { replace: true });
}

// Each word on the result screen opens its entry in DBP's Pusat Rujukan Persuratan Melayu.
const PRPM = 'https://prpm.dbp.gov.my/Cari1?keyword=';

function chips(box, items, empty) {
  if (!items.length) { box.replaceChildren(h('p', 'bk-empty', empty)); return; }
  box.replaceChildren(...items.map(({ word, points, top }) => {
    const c = h('a', `bk-chip bk-chip-link${top ? ' longest' : ''}`);
    c.href = PRPM + encodeURIComponent(word.toLowerCase());
    c.target = '_blank';
    c.rel = 'noopener noreferrer';
    c.setAttribute('aria-label', `${word}, ${points} mata${top ? ', kata terpanjang di papan' : ''}. Lihat maknanya di PRPM`);
    if (top) { c.append(icon('crown')); c.title = 'Kata terpanjang di papan'; }
    c.append(h('b', null, word), h('small', null, `+${points}`));
    return c;
  }));
}

function renderResult() {
  const r = lastResult;
  show('result');
  $('#res-title').textContent = r.daily ? 'Cabaran Harian' : r.stars === 3 ? 'Jaguh kata!' : 'Syabas!';
  const next = (Math.min(3, r.stars) + 1) * STAR_STEP;
  $('#res-detail').textContent = r.reason === 'time'
    ? (r.stars === 3 ? '15 kata atau lebih! Tiga bintang milik anda.' : `${r.count} kata ditemui. ${next - r.count} kata lagi untuk bintang seterusnya.`)
    : REASON[r.reason] ?? '';
  paintStars($('#res-stars'), r.stars);
  $('#res-score').textContent = number(r.points);
  $('#res-count').textContent = number(r.count);
  $('#res-longest').textContent = r.longest || '–';
  $('#res-combo').textContent = number(r.bestCombo);
  chips($('#res-words'), r.words ?? [], 'Tiada perkataan dibina pada pusingan ini.');
  chips($('#res-missed'), r.missed ?? [], 'Luar biasa! Anda menjumpai semua perkataan di papan.');
  const hintLine = $('#res-hint');
  hintLine.replaceChildren('Ketik kata untuk lihat maknanya di PRPM DBP.');
  const top = [...(r.words ?? []), ...(r.missed ?? [])].some((w) => w.top);
  if (top) hintLine.prepend(icon('crown'), ' Kata terpanjang di papan. ');
  $('#res-time').textContent = `${r.daily ? 'Cabaran Harian' : 'Main Bebas'} · ${lb.formatDuration(r.seconds)}`;
  $('#res-again').textContent = r.daily ? 'Main Bebas' : 'Main Lagi';
  renderSubmit();
}

function renderSubmit() {
  if (!lastResult || document.body.dataset.screen !== 'result') return;
  const r = lastResult, box = $('#res-submit');
  box.replaceChildren();
  box.className = 'res-submit';
  const st = r.submit?.status ?? 'done';
  box.textContent = st === 'offline' ? 'Papan markah belum dikonfigurasi. Markah disimpan dalam peranti ini sahaja.'
    : st === 'sending' || st === 'pending' ? 'Menghantar markah…'
      : st === 'done' ? 'Markah direkodkan.'
        : st === 'dup' ? 'Markah Cabaran Harian anda sudah direkodkan hari ini.'
          : st === 'saved' ? 'Keputusan Cabaran Harian anda hari ini.'
            : `Gagal menghantar: ${r.submit.message}`;
  if (st === 'done' || st === 'dup') box.classList.add('ok');
  if (st === 'error') {
    box.classList.add('err');
    const retry = h('button', 'btn btn-link', 'Cuba semula');
    retry.type = 'button';
    retry.addEventListener('click', () => submitResult(r));
    box.append(retry);
  }
}

async function submitResult(r) {
  if (r.sending) return;
  const profile = loadProfile();
  if (!profile || !lb.boardsConfigured()) { r.submit = { status: 'offline' }; renderSubmit(); return; }
  r.sending = true;
  r.submit = { status: 'sending' };
  renderSubmit();
  try {
    // Cabaran Harian goes with the daily mark and its own day, so the database takes only one a
    // player a day (game contract: arked_record's p_daily).
    // Never more than the per-second limit allows (arked_games), or the server refuses the round
    // on every try: a very quick long word, then leaving.
    const points = Math.min(r.points, r.seconds * MAX_POINTS_PER_SEC);
    await lb.recordRound({ game: GAME_ID, profile, points, seconds: r.seconds, daily: Boolean(r.daily), date: (r.daily && r.date) || todayKL() });
    r.submit = { status: 'done' };
  } catch (err) {
    r.submit = err.code === '23505' ? { status: 'dup' }
      : { status: 'error', message: err.code === '54000' ? 'Terlalu cepat. Tunggu sebentar.' : err.message };
  } finally {
    r.sending = false;
    if (lastResult === r) renderSubmit();
  }
}

/** Kongsi: the round's words and points, through AppsWarga, the phone's share sheet, or copied. */
async function shareResult() {
  const r = lastResult;
  if (!r) return;
  const title = 'Bina Kata';
  const head = r.daily ? `${title} · Cabaran Harian ${r.date ?? ''}`.trim() : title;
  const text = `${head}\n${r.count} kata · ${r.points.toLocaleString('ms-MY')} mata${r.longest ? ` · terpanjang ${r.longest}` : ''}`;
  const url = shareUrl();
  if (await appsWargaShare({ text, url, title })) return;
  try {
    if (navigator.share) return await navigator.share({ text, url, title });
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('Disalin ke papan klip');
  } catch {
    toast('Tidak dapat berkongsi');
  }
}

// ---------- leaderboard ----------

function openBoard() { show('board'); board.open(); } // shared/board.js: always opens on Hari Ini

// ---------- wiring ----------

function init() {
  initTouchButtons();
  initFromArked();
  initAppsWarga();
  initProfile();
  const help = () => $('#dlg-help').showModal();
  $('#btn-help').addEventListener('click', help);
  $('#help-close').addEventListener('click', () => $('#dlg-help').close());
  $('#btn-hub').addEventListener('click', backToArked);
  $('#btn-close-app').addEventListener('click', closeMiniApp);
  $('#btn-version').addEventListener('click', () => { $('#btn-version').disabled = true; toast('Memuat semula…'); hardReload(); });

  for (const b of document.querySelectorAll('[data-time]')) b.addEventListener('click', () => saveSetting('seconds', Number(b.dataset.time)));
  for (const b of document.querySelectorAll('[data-input]')) b.addEventListener('click', () => saveSetting('input', b.dataset.input));
  $('#set-sound').addEventListener('click', () => { saveSetting('sound', !settings().sound); unlockSound(); playSound('pop', 5); });

  $('#btn-daily').addEventListener('click', () => go('harian'));
  $('#btn-free').addEventListener('click', () => go('bebas'));
  $('#btn-board').addEventListener('click', () => go('papan'));
  $('#btn-quit').addEventListener('click', quitRound);
  $('#btn-pause').addEventListener('click', () => (session?.paused ? resume() : pause()));
  $('#overlay-resume').addEventListener('click', resume);
  $('#leave-stay').addEventListener('click', () => $('#dlg-leave').close());
  $('#leave-go').addEventListener('click', confirmLeaveDaily);
  $('#res-home').addEventListener('click', () => go(''));
  $('#res-again').addEventListener('click', () => go('bebas', { replace: true }));
  $('#res-board').addEventListener('click', () => go('papan'));
  $('#res-share').addEventListener('click', shareResult);
  $('#btn-board-back').addEventListener('click', () => go(''));

  // The board: drag (Leret), or tap and send (Ketik). A keyboard's Enter or Space on a tile
  // (a click with no pointer) taps it, whichever is set.
  const boardEl = $('#bk-board');
  boardEl.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', (e) => { if (session && e.pointerId === session.pointer) clearPath(); if (session) session.tap = null; });
  // A release lost (the finger left the page, a system gesture): the drag ends, as if let go.
  boardEl.addEventListener('lostpointercapture', (e) => { if (session?.dragging && e.pointerId === session.pointer) onUp(e); });
  boardEl.addEventListener('contextmenu', (e) => e.preventDefault());
  $('#bk-grid').addEventListener('click', (e) => {
    const t = e.target.closest('[data-index]');
    if (!t || !session) return;
    // Pointer taps are taken in onUp (Ketik); a click here is a keyboard's Enter or Space.
    if (e.detail === 0) tapTile(Number(t.dataset.index));
  });
  $('#bk-grid').addEventListener('keydown', (e) => {
    if (!session) return;
    if (e.key === 'Enter' && session.path.length >= 2 && e.target.dataset.index && session.path.at(-1) === Number(e.target.dataset.index)) { e.preventDefault(); send(); return; }
    if (e.key === 'Escape') { e.preventDefault(); clearPath(); return; }
    const delta = { ArrowUp: -SIZE, ArrowDown: SIZE, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const i = Number(e.target.dataset.index);
    if (delta && Number.isInteger(i) && i + delta >= 0 && i + delta < CELLS) { e.preventDefault(); tiles[i + delta].focus(); }
  });
  $('#btn-clear').addEventListener('click', clearPath);
  $('#btn-send').addEventListener('click', send);
  $('#btn-shuffle').addEventListener('click', doShuffle);
  $('#btn-hint').addEventListener('click', doHint);
  $('#words-open').addEventListener('click', () => $('#dlg-words').showModal());
  window.addEventListener('resize', fitFound);
  $('#words-close').addEventListener('click', () => $('#dlg-words').close());

  // Main Bebas pauses when the player looks away: the page is hidden, or AppsWarga goes to the background.
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  window.addEventListener('appswargaDeactivated', pause);
  window.addEventListener('resize', () => { if (session?.path.length >= 2) drawLine(); });
  window.addEventListener('hashchange', route);
  settleClosedDaily();
  if (!storeGet(K.seenHelp, false)) {
    storeSet(K.seenHelp, true);
    help();
  }
  route();
  requestAnimationFrame(() => notifyAppReady());
}

init();
