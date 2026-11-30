// Jalan Pulang: screens, the game loop, controls, levels in a row, results and the board.
// Nothing about a run is kept: each Main starts fresh, and only the final score is sent to the
// leaderboard. Each try at a level picks its traps afresh, and after a death the section where the
// player fell gets a different trick, so the road can't simply be learnt.
import { parseLevel, createAttempt, step, levelPoints, DT, PLAYER } from './road.js';
import { buildGround, rollTraps, sectionAt, LEVEL_COUNT } from './gen.js';
import { createFx, burst, say, drawScene, setRunner, runnerColor } from './scene.js';
import { setMuted, unlockSound, play as playSound } from './sound.js';
import { initAppsWarga, appsWargaHaptic, appsWargaShare, closeMiniApp, notifyAppReady } from '../../shared/appswarga.js';
import { initFromArked, backToArked, shareUrl } from '../../shared/arked-link.js';
import { initProfile, loadProfile, withProfile } from '../../shared/profile.js';
import { gameKey, readShared, writeShared } from '../../shared/shared-store.js';
import * as lb from '../../shared/leaderboard.js';
import { createBoard } from '../../shared/board.js';
import { hardReload } from '../../shared/reload.js';

const GAME_ID = 'jalan';
const TITLE = 'Jalan Pulang';
const board = createBoard({ game: GAME_ID }); // Papan Markah (shared/board.js)
const SCREENS = ['home', 'game', 'result', 'board'];
const $ = (sel) => document.querySelector(sel);
// For testing on this computer only: ?tahap=5 starts at level 5, and such runs aren't recorded.
const TEST_LEVEL = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? Math.min(LEVEL_COUNT, Math.max(0, Math.floor(Number(new URLSearchParams(location.search).get('tahap')) || 0)))
  : 0;

// Funny, and only ever about the runner's own bad luck.
const QUIPS = {
  lubang: ['Alamak, terjatuh!', 'Eh, mana pergi jalan tadi?!', 'Tersilap langkah!', 'Lantai hilang!', 'Kaki: tak boleh harap!'],
  paku: ['Aduh, kaki!', 'Pedihnya!', 'Kena cucuk!'],
  lori: ['Pon pon!', 'Laju betul!', 'Nasib baik dalam game!'],
  motor: ['Vroom! Tak sempat!', 'Laju betul!', 'Hon pun tak sempat!'],
  kucing: ['Meow! Terkejut!', 'Kucing menang hari ni.', 'Kucing pun nak cepat!', 'Kalah lumba dengan kucing…'],
  bola: ['Gol! Eh, kena muka.', 'Bola siapa ni?!', 'Boing!'],
  burung: ['Burung pun nak lalu!', 'Kena patuk!', 'Ciap ciap!', 'Sepatutnya tunduk tadi…'],
  durian: ['Kena durian! Busuk!', 'Raja buah menang.', 'Aduh, kepala!'],
  kelapa: ['Bonk! Kelapa!', 'Kelapa jatuh, kepala sakit.', 'Air kelapa percuma!'],
  papan: ['Papan tanda pun jatuh!', 'Bonk!', 'Baca papan tu dulu…'],
  pokok: ['Timber!', 'Tak sempat lari!', 'Pokok pun penat berdiri.'],
  tiang: ['Tiang pun nak rehat!', 'Tak sempat lari!', 'Bonk!'],
  longkang: ['Plup! Basah!', 'Mandi percuma!', 'Basah lencun!'],
  jentolak: ['Jentolak menang!', 'Patut undur tadi…', 'Jentolak tak nampak saya!'],
  pancut: ['Basah kuyup!', 'Air dari langit!', 'Sabar, tunggu air berhenti!'],
  wayar: ['Zap! Jangan lompat!', 'Rambut berdiri!', 'Bzzzt!'],
  buaya: ['Buaya lapar!', 'Sabar, tunggu buaya turun!', 'Snap!'],
  batu: ['Batu golek!', 'Bergolek-golek!', 'Undur, undur!'],
};
export const LIVES = 3;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let soundOn = true; // for this visit only: nothing is saved
// The runner: 'lelaki' (a man in a songkok) or 'perempuan' (a woman in a tudung). Kept on this
// phone only (a convenience, not part of the shared profile).
const WATAK_KEY = 'jalan.watak';
let watak = (() => {
  try {
    return localStorage.getItem(WATAK_KEY) === 'perempuan' ? 'perempuan' : 'lelaki';
  } catch {
    return 'lelaki';
  }
})();
let game = null;
// { levels, index, s (the attempt), phase: 'ready'|'running'|'paused'|'dying'|'between'|'over',
//   score, deaths, levelDeaths, levelTime, totalTime, cleared: [], fx, acc, lastTs, prevJump }
let lastResult = null;
let rafId = 0;
let toastTimer = 0;
let view = { w: 300, h: 300, dpr: 1 };
const input = { left: false, right: false, jump: false };

// ---------- helpers ----------

function h(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

const fmt = (n) => n.toLocaleString('ms-MY');
const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ---------- routing ----------

function show(name) {
  for (const s of SCREENS) $(`#screen-${s}`).hidden = s !== name;
  document.body.dataset.screen = name;
}

// History follows the screens, as in the other games: a screen above home is pushed (marked
// `up`), so the phone's Back returns home, and going home steps back over it.
function go(path, replace = false) {
  const target = `#/${path}`;
  if (!path) {
    if (history.state?.up) return history.back();
    if (location.hash !== target) history.replaceState({ ...(history.state ?? {}), up: false }, '', target);
    return route();
  }
  if (location.hash === target) return route();
  if (replace) history.replaceState({ ...(history.state ?? {}), up: true }, '', target);
  else history.pushState({ up: true }, '', target);
  route();
}

/** A run with points on the board: leaving it must not throw them away. */
const atStake = () => Boolean(game && game.phase !== 'over' && game.score > 0);

/**
 * ‹ or the phone's Back during a run with points: the first press pauses (Sambung, Ulang tahap,
 * Tamatkan & rekod markah); a second, while paused, ends the run and records it.
 */
function requestLeave() {
  if (game.phase === 'paused') return finish(false);
  if (game.phase === 'ready') return showPause();
  pause();
}

function route() {
  const path = location.hash.replace(/^#\/?/, '');
  if (path !== 'main' && atStake()) {
    // Back left the game screen: put it back, then pause (or end and record).
    history.pushState({ up: true }, '', '#/main');
    return requestLeave();
  }
  if (path !== 'main') stopGame();
  switch (path) {
    case 'main':
      return withProfile(startGame);
    case 'tamat':
      return lastResult ? renderResult() : go('', true);
    case 'papan':
      return openBoard();
    default:
      return renderHome();
  }
}

// ---------- home ----------

function renderWatak() {
  for (const b of document.querySelectorAll('[data-watak]')) {
    const on = b.dataset.watak === watak;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1; // one tab stop for the group; arrows move within it
  }
  setRunner(watak);
}

function chooseWatak(kind) {
  watak = kind;
  try {
    localStorage.setItem(WATAK_KEY, kind);
  } catch {
    // Not kept: fine for this visit.
  }
  renderWatak();
  appsWargaHaptic('selection');
}

function renderSound() {
  $('#set-sound').setAttribute('aria-checked', String(soundOn));
  $('#set-sound-hint').textContent = soundOn ? 'Kesan bunyi' : 'Senyap';
  setMuted(!soundOn);
}

function renderHome() {
  show('home');
  renderSound();
}

// ---------- the run ----------

function startGame() {
  stopGame();
  game = {
    ground: null, // the level's road (gen.js); its tricks are rolled again on every try
    level: null,
    index: Math.max(0, TEST_LEVEL - 1),
    s: null, phase: 'ready', score: 0, deaths: 0, lives: LIVES, levelDeaths: 0, levelTime: 0, totalTime: 0,
    cleared: [], fx: createFx(), acc: 0, lastTs: 0, prevJump: false,
  };
  show('game');
  $('#lives').replaceChildren(); // a new run starts with fresh red hearts, without a pop
  // Tell Arked Warga this game was played (its continue card).
  writeShared(gameKey(GAME_ID), { ...readShared(gameKey(GAME_ID)), lastPlayedAt: Date.now(), daily: null });
  fitCanvas();
  openLevel();
}

function openLevel() {
  game.ground = buildGround(game.index + 1);
  game.def = rollTraps(game.ground);
  game.level = parseLevel(game.def);
  const level = game.level;
  game.s = createAttempt(level);
  game.levelDeaths = 0;
  game.levelTime = 0;
  game.phase = 'ready';
  game.pauseWanted = false; // the card below is a pause of its own
  renderHud();
  draw(performance.now(), 0);
  const card = h('div');
  card.append(
    h('p', 'jl-level', `Tahap ${game.index + 1}/${LEVEL_COUNT} · ${game.def.kinds.length} helah`),
    h('h2', null, level.name),
    h('p', null, level.hint),
  );
  const btn = h('button', 'btn btn-gold', game.index === 0 ? 'Mula' : 'Teruskan');
  btn.type = 'button';
  btn.addEventListener('click', start);
  card.append(btn);
  overlay(card);
  btn.focus();
}

function start() {
  if (!game || !['ready', 'paused'].includes(game.phase)) return;
  unlockSound();
  playSound('go');
  game.phase = 'running';
  game.lastTs = 0;
  game.acc = 0;
  overlay(null);
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
}

/**
 * Pause, when the player looks away or presses Back. While the runner is dying or a level is
 * being won, the pause waits until play would carry on.
 */
function pause() {
  if (!game) return;
  if (game.phase === 'dying' || game.phase === 'between') game.pauseWanted = true;
  if (game.phase === 'running') showPause();
}

function showPause() {
  game.phase = 'paused';
  game.pauseWanted = false;
  releaseAll();
  playSound('rest');
  const card = h('div');
  // Just the title: the level, lives and points are all in the bar above.
  card.append(h('h2', 'jl-pause-title', 'Rehat'));
  const btn = h('button', 'btn btn-gold', 'Sambung');
  btn.type = 'button';
  btn.addEventListener('click', start);
  // A way out if ever stuck: try the level again, for a life.
  const again = h('button', 'btn btn-ghost');
  const label = h('span', null, 'Ulang tahap (−1');
  label.append(heart(), ')'); // one child, so the button's gap doesn't space out the heart
  again.append(label);
  again.setAttribute('aria-label', 'Ulang tahap, tolak 1 nyawa');
  again.type = 'button';
  again.addEventListener('click', restartLevel);
  const end = h('button', 'btn btn-ghost', 'Tamatkan & rekod markah');
  end.type = 'button';
  end.addEventListener('click', () => finish(false));
  const row = h('div', 'jl-card-actions');
  // Ulang only once this try has begun (not on a level's opening card).
  row.append(...[btn, game.s.t > 0 && again, end].filter(Boolean));
  card.append(row);
  overlay(card);
}

function stopGame() {
  cancelAnimationFrame(rafId);
  releaseAll();
  game = null;
}

function overlay(card) {
  $('#overlay').hidden = !card;
  $('#overlay-card').replaceChildren(...(card ? [card] : []));
}

/** Fixed-step loop: the rules always move in steps of DT, whatever the frame rate. */
function loop(ts) {
  if (!game) return;
  const dt = game.lastTs ? Math.min(ts - game.lastTs, 100) / 1000 : 0;
  game.lastTs = ts;
  if (game.phase === 'running') {
    game.acc += dt;
    while (game.acc >= DT && game.phase === 'running') {
      game.acc -= DT;
      game.levelTime += DT;
      game.totalTime += DT;
      const jumpPressed = input.jump && !game.prevJump;
      game.prevJump = input.jump;
      for (const e of step(game.s, { ...input, jumpPressed })) onEvent(e);
    }
  }
  renderHud();
  draw(ts, dt);
  if (game && ['running', 'dying', 'between'].includes(game.phase)) rafId = requestAnimationFrame(loop);
}

function onEvent(e) {
  const { s, fx } = game;
  const cx = s.x + PLAYER.w / 2;
  switch (e.type) {
    case 'jump':
      playSound('jump');
      break;
    case 'land':
      playSound('land');
      break;
    case 'kunciDapat':
      playSound('kunciDapat');
      appsWargaHaptic('notification', 'success');
      say(fx, cx, s.y, 'Dapat kunci! Balik ke rumah!', '#9dffb0');
      break;
    case 'trap':
      playSound(e.trap);
      if (e.trap === 'pening') say(fx, cx, s.y, 'Pening! Kiri jadi kanan!', '#ffe14a');
      if (e.trap === 'rumahPalsu') say(fx, cx, s.y, 'Rumah palsu!', '#ffd54a');
      if (e.trap === 'suis') say(fx, cx, s.y, 'Klik! Pagar terbuka!', '#9dffb0');
      if (e.trap === 'kunci') say(fx, cx, s.y, 'Berkunci! Kunci di belakang!', '#ffd54a');
      if (e.trap === 'runtuh' || e.trap === 'tembok') fx.shake = 0.6;
      if (e.trap === 'pintu') say(fx, s.exit.x + 0.5, s.exit.y, 'Hehe!', '#ffd54a');
      break;
    case 'die':
      game.phase = 'dying';
      game.deathX = cx;
      game.deaths += 1;
      game.levelDeaths += 1;
      // Keep a held direction through the death (a thumb still on ▶ carries on); only the jump lets go.
      input.jump = false;
      document.querySelector('.jl-pad[data-key="jump"]')?.classList.remove('on');
      playSound('die');
      appsWargaHaptic('notification', 'error');
      fx.shake = 1;
      burst(fx, cx, Math.min(11.5, s.y + PLAYER.h / 2), runnerColor(), 22);
      say(fx, cx, Math.min(11, s.y), pick(QUIPS[e.cause] ?? QUIPS.lubang), '#fff');
      game.lives -= 1;
      $('#lives').classList.remove('shake');
      void $('#lives').offsetWidth;
      $('#lives').classList.add('shake');
      if (game.lives <= 0) {
        // No lives left: the run is over, and the next one starts from level 1.
        later(() => finish(false), 1300);
        break;
      }
      say(fx, cx, Math.min(11, s.y) + 1.2, game.lives === 1 ? 'Nyawa terakhir!' : `Tinggal ${game.lives} nyawa`, '#ffb3b3');
      later(() => {
        retry(game.deathX);
        game.phase = 'running';
        game.acc = 0;
        // Looked away (or pressed Back) while dying: don't carry on unseen.
        if (game.pauseWanted || document.hidden) showPause();
      }, 1000);
      break;
    case 'win': {
      game.phase = 'between';
      releaseAll();
      const points = levelPoints(game.levelTime, game.levelDeaths, game.level.w);
      game.score += points;
      game.cleared.push({ name: game.level.name, deaths: game.levelDeaths, seconds: game.levelTime, points });
      const last = game.index === LEVEL_COUNT - 1;
      playSound(last ? 'done' : 'win');
      appsWargaHaptic('notification', 'success');
      say(fx, cx, s.y, `Sampai! +${points}`, '#ffd54a');
      // A level cleared gives a life back, up to LIVES.
      if (!last && game.lives < LIVES) {
        game.lives += 1;
        say(fx, cx, s.y + 1.2, '+1 nyawa', '#ffb3b3');
      }
      later(() => {
        if (last) return finish(true);
        game.index += 1;
        game.fx = createFx();
        openLevel();
      }, 1100);
      break;
    }
  }
}

/** From the pause card: give up this try (a life lost) and start the level again. */
function restartLevel() {
  if (!game || game.phase !== 'paused') return;
  game.lives -= 1;
  game.deaths += 1;
  game.levelDeaths += 1;
  if (game.lives <= 0) return finish(false);
  retry(game.s.x + PLAYER.w / 2);
  overlay(null);
  start();
}

/**
 * A new try at the current level: same road, all its tricks rolled again, and the section where
 * the player was (at x) never gets the same trick twice in a row. Before the first section, the
 * set as a whole changes.
 */
function retry(x) {
  const before = game.def.kinds;
  const i = sectionAt(game.ground, x);
  let def = rollTraps(game.ground, Math.random, i >= 0 ? { section: i, kind: before[i] } : null);
  for (let n = 0; n < 30 && i < 0 && def.kinds.join() === before.join(); n++) def = rollTraps(game.ground);
  game.def = def;
  game.level = parseLevel(def);
  const seen = game.s.view;
  game.s = createAttempt(game.level);
  game.s.view = seen; // until the next frame measures it again
}

/** Runs `fn` after `ms`, unless the game was left meanwhile. */
function later(fn, ms) {
  const g = game;
  setTimeout(() => game === g && game && fn(), ms);
}

function finish(allDone) {
  const g = game;
  g.phase = 'over';
  releaseAll();
  lastResult = {
    allDone,
    outOfLives: g.lives <= 0,
    score: g.score,
    cleared: g.cleared,
    deaths: g.deaths,
    reached: g.index + 1,
    total: LEVEL_COUNT,
    seconds: Math.max(1, Math.round(g.totalTime)),
    submit: { status: TEST_LEVEL ? 'test' : g.score > 0 ? 'pending' : 'skipped' },
  };
  if (lastResult.submit.status === 'pending') submitResult(lastResult);
  go('tamat', true);
}

// ---------- drawing ----------

function fitCanvas() {
  const stage = $('#stage');
  const w = stage.clientWidth;
  const hgt = stage.clientHeight;
  if (!w || !hgt) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const canvas = $('#road');
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(hgt * dpr);
  // The stage fills the screen; the bar and counts above, and the buttons below, float over it.
  const box = stage.getBoundingClientRect();
  const top = $('.jl-status').getBoundingClientRect().bottom - box.top + 8;
  const bottom = box.bottom - $('.jl-pads').getBoundingClientRect().top + 6;
  view = { w, h: hgt, dpr, top, bottom };
}

function draw(t, dt) {
  if (!game?.s) return;
  // The rules learn where the screen's edges are (s.view), so a lorry, bike, cat, bird or ball
  // drives in from off the screen instead of popping up on it.
  game.s.view = drawScene($('#road').getContext('2d'), view, game.s, game.fx, t, dt);
}

function renderHud() {
  if (!game) return;
  $('#game-title').textContent = `Tahap ${game.index + 1}/${LEVEL_COUNT}`;
  $('#game-sub').textContent = `${fmt(game.score)} mata`;
  renderLives();
  $('#clock').textContent = formatTime(game.totalTime);
}

/**
 * A heart (the #jl-heart symbol in index.html), red, or grey once `lost`. Drawn, not an emoji,
 * so it looks the same on every phone and can change colour.
 */
function heart(lost = false) {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="jl-heart${lost ? ' lost' : ''}" viewBox="0 0 24 24" aria-hidden="true"><use href="#jl-heart"/></svg>`;
  return t.content.firstChild;
}

/** The hearts at the top left: one turns grey (with a pop) when a life goes, red when one comes back. */
function renderLives() {
  const box = $('#lives');
  if (box.children.length !== LIVES) box.replaceChildren(...Array.from({ length: LIVES }, (_, i) => heart(i >= game.lives)));
  [...box.children].forEach((el, i) => {
    const lost = i >= game.lives;
    if (el.classList.contains('lost') === lost) return;
    el.classList.toggle('lost', lost);
    el.classList.remove('pop');
    void el.getBoundingClientRect();
    el.classList.add('pop');
  });
  box.setAttribute('aria-label', `${game.lives} nyawa`);
}

// ---------- controls ----------

function releaseAll() {
  input.left = input.right = input.jump = false;
  for (const b of document.querySelectorAll('.jl-pad.on')) b.classList.remove('on');
}

function initPads() {
  for (const b of document.querySelectorAll('.jl-pad')) {
    const key = b.dataset.key;
    const set = (on) => {
      input[key] = on;
      b.classList.toggle('on', on);
    };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      unlockSound();
      if (game?.phase === 'ready') start();
      b.setPointerCapture?.(e.pointerId);
      set(true);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => set(false));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}

const KEYS = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump',
};

function onKey(e, down) {
  if (document.body.dataset.screen !== 'game' || !game || document.querySelector('dialog[open]')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.key];
  if (k && !(e.key === ' ' && e.target.closest?.('button'))) {
    e.preventDefault();
    if (down && game.phase === 'ready') start();
    input[k] = down;
    document.querySelector(`.jl-pad[data-key="${k}"]`)?.classList.toggle('on', down);
  } else if (down && (e.key === 'p' || e.key === 'P' || e.key === 'Escape')) {
    e.preventDefault();
    if (game.phase === 'running') pause();
    else if (game.phase === 'paused') start();
  }
}

// ---------- result ----------

function renderResult() {
  const r = lastResult;
  show('result');
  $('#res-badge').textContent = r.allDone ? (r.deaths <= 10 ? '🏆' : '🏠') : r.outOfLives ? '😵' : '🏁';
  $('#res-title').textContent = r.allDone ? 'Sampai Rumah!' : r.outOfLives ? 'Nyawa Habis!' : 'Berhenti Rehat';
  $('#res-mode').textContent = r.allDone
    ? `Semua ${r.total} tahap · ${formatTime(r.seconds)}`
    : `Tersangkut di Tahap ${r.reached} daripada ${r.total} · ${formatTime(r.seconds)}. Main lagi bermula dari Tahap 1.`;
  $('#res-levels').textContent = `${r.cleared.length}/${r.total}`;
  $('#res-deaths').textContent = String(r.deaths);
  $('#res-score').textContent = fmt(r.score);
  const worst = [...r.cleared].sort((a, b) => b.deaths - a.deaths)[0];
  $('#res-extra').textContent = worst && worst.deaths > 0 ? `Paling banyak mati: ${worst.name} (${worst.deaths} kali)` : r.cleared.length ? 'Tak mati langsung? Hebat!' : '';
  renderSubmit();
}

function renderSubmit() {
  if (document.body.dataset.screen !== 'result' || !lastResult) return;
  const r = lastResult;
  const box = $('#res-submit');
  box.replaceChildren();
  box.className = 'res-submit';
  const msg = (text, cls) => {
    box.append(h('span', null, text));
    if (cls) box.classList.add(cls);
  };
  switch (r.submit.status) {
    case 'test':
      return msg('Ujian (?tahap): markah tidak direkodkan.');
    case 'skipped':
      return msg('Habiskan sekurang-kurangnya satu tahap untuk direkodkan.');
    case 'offline':
      return msg('Papan markah belum dikonfigurasi.');
    case 'pending':
    case 'sending':
      return msg('Menghantar markah…', 'busy');
    case 'done':
      return msg('Markah direkodkan.', 'ok');
    case 'error': {
      msg(`Gagal menghantar: ${r.submit.msg}`, 'err');
      const retry = h('button', 'btn btn-link', 'Cuba semula');
      retry.type = 'button';
      retry.addEventListener('click', () => submitResult(r));
      box.append(retry);
    }
  }
}

async function submitResult(r) {
  const profile = loadProfile();
  if (!lb.boardsConfigured() || !profile) {
    r.submit = { status: 'offline' };
    return renderSubmit();
  }
  r.submit = { status: 'sending' };
  renderSubmit();
  try {
    await lb.recordRound({ game: GAME_ID, profile, points: r.score, seconds: r.seconds });
    r.submit = { status: 'done' };
  } catch (err) {
    r.submit = { status: 'error', msg: err.message };
  }
  renderSubmit();
}

async function shareResult() {
  const r = lastResult;
  const text = `${TITLE} · ${r.cleared.length}/${r.total} tahap\n💀 Mati ${r.deaths} kali · ${fmt(r.score)} mata`;
  const url = shareUrl();
  const viaApp = await appsWargaShare({ text, url, title: TITLE });
  if (viaApp) return;
  try {
    if (navigator.share) return await navigator.share({ text, url, title: TITLE });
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

function openBoard() {
  show('board');
  board.open(); // shared/board.js: always opens on Hari Ini
}

// ---------- wiring ----------

function init() {
  initFromArked();
  initAppsWarga();
  initProfile();

  $('#btn-help').addEventListener('click', () => $('#dlg-help').showModal());
  $('#help-close').addEventListener('click', () => $('#dlg-help').close());
  $('#btn-close-app').addEventListener('click', closeMiniApp);
  $('#btn-hub').addEventListener('click', backToArked);
  $('#btn-version').addEventListener('click', () => {
    $('#btn-version').disabled = true;
    toast('Memuat semula…');
    hardReload();
  });
  for (const b of document.querySelectorAll('[data-watak]')) b.addEventListener('click', () => chooseWatak(b.dataset.watak));
  // Arrow keys move between the two choices, as in any radio group.
  $('#set-watak').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    chooseWatak(watak === 'lelaki' ? 'perempuan' : 'lelaki');
    document.querySelector(`[data-watak="${watak}"]`).focus();
  });
  renderWatak();
  $('#set-sound').addEventListener('click', () => {
    soundOn = !soundOn;
    renderSound();
    appsWargaHaptic('selection');
    unlockSound();
    playSound('jump');
  });
  $('#btn-play').addEventListener('click', () => go('main'));
  $('#btn-board').addEventListener('click', () => go('papan'));

  $('#btn-quit').addEventListener('click', () => (atStake() ? requestLeave() : go('')));
  $('#btn-pause').addEventListener('click', () => (game?.phase === 'running' ? pause() : start()));
  initPads();
  document.addEventListener('keydown', (e) => onKey(e, true));
  document.addEventListener('keyup', (e) => onKey(e, false));

  $('#res-again').addEventListener('click', () => go('main', true));
  $('#res-share').addEventListener('click', shareResult);
  $('#res-board').addEventListener('click', () => go('papan'));
  $('#res-home').addEventListener('click', () => go(''));
  $('#btn-board-back').addEventListener('click', () => go(''));

  // Pause when the player looks away: the page is hidden, or AppsWarga goes to the background.
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  window.addEventListener('appswargaDeactivated', pause);
  window.addEventListener('blur', pause);
  new ResizeObserver(() => {
    if (document.body.dataset.screen === 'game' && game) {
      fitCanvas();
      draw(performance.now(), 0);
    }
  }).observe($('#stage'));

  window.addEventListener('hashchange', route);
  route();
  requestAnimationFrame(() => notifyAppReady());
}

init();
