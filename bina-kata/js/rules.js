// Bina Kata rules: the 4×4 board, its solver, the score and a round. Pure functions on plain
// state with an injected random-number generator, so they are unit-tested (tests/rules.test.mjs)
// and Cabaran Harian gives everyone the same board.
//
// A round: trace adjacent letters (diagonals too, each tile once a word) to make words of 3 or
// more letters before the time runs out. Longer words score more; 5, 10 and 15 words earn the
// round's stars. Kocok reshuffles the same letters; Petunjuk (3 a round) shows the start of a
// word still on the board.
import { mulberry32, hashString, shuffle } from '../../shared/rng.js';

export const SIZE = 4;
export const CELLS = SIZE * SIZE;
export const MIN_LEN = 3;

/** Round lengths in Main Bebas, in seconds; Cabaran Harian is always DAILY_SECONDS. */
export const DURATIONS = [60, 90, 120];
export const DAILY_SECONDS = 90;
export const HINTS = 3;
/** A star for every STAR_STEP words, up to 3. */
export const STAR_STEP = 5;
/** Words this close together (ms) make a streak (rentetan); the streak doesn't change the score. */
export const STREAK_MS = 10_000;

/**
 * The board's limits for arked_record: a round scores at most MAX_POINTS (a strong player finds
 * about 40 words, some 3,000 points, in 2 minutes), and a word takes at least a moment to trace,
 * so no more than MAX_POINTS_PER_SEC over the round's seconds.
 */
export const MAX_POINTS = 6000;
export const MAX_POINTS_PER_SEC = 150;

/** Points for a word: 3 = 10, 4 = 25, 5 = 50, 6 = 90, 7 = 140, 8 = 200, then +60 a letter. */
export function wordScore(len) {
  if (len < MIN_LEN) return 0;
  return [10, 25, 50, 90, 140][len - 3] ?? 200 + (len - 8) * 60;
}

export const stars = (words) => Math.min(3, Math.floor(words / STAR_STEP));

/** The cells round each of the 16 (8 directions). */
export const NEIGHBORS = Array.from({ length: CELLS }, (_, i) => {
  const r = Math.floor(i / SIZE), c = i % SIZE, out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr, nc = c + dc;
      if ((dr || dc) && nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push(nr * SIZE + nc);
    }
  }
  return out;
});

export const adjacent = (a, b) => a !== b && NEIGHBORS[a]?.includes(b);

/** A path a finger can trace: cells on the board, each once, each next to the one before. */
export function validPath(path) {
  if (!Array.isArray(path) || !path.length) return false;
  if (new Set(path).size !== path.length) return false;
  return path.every((p, i) => Number.isInteger(p) && p >= 0 && p < CELLS && (i === 0 || adjacent(path[i - 1], p)));
}

/** Words planted on a new board (5 to 7 letters), so every board has some good ones. */
export const SEED_WORDS = [
  'LOKET', 'POKET', 'ROKET', 'JAKET', 'TIKET', 'SOKET', 'RAKET', 'RUMAH', 'MAKAN', 'MINUM', 'JALAN',
  'KASUT', 'BAKUL', 'KUNCI', 'PINTU', 'SURAT', 'KELAS', 'MURID', 'CIKGU', 'SEKOLAH', 'BELAJAR',
  'SAHABAT', 'GEMBIRA', 'BAHAGIA', 'MERDEKA', 'BINTANG', 'PELANGI', 'CAHAYA', 'LANGIT', 'SUNGAI',
  'LAUTAN', 'GUNUNG', 'PULAU', 'HUTAN', 'BUNGA', 'POKOK', 'SAYUR', 'BERAS', 'PINGGAN', 'CAWAN',
  'PISAU', 'CERMIN', 'KERTAS', 'TULIS', 'LUKIS', 'TERBANG', 'LOMPAT', 'RENANG', 'BANGUN', 'SIMPAN',
  'PINJAM', 'PULANG', 'SAMPAI', 'TENGAH', 'DALAM', 'BERSIH', 'CANTIK', 'PANDAI', 'BERANI', 'IKHLAS',
  'AMANAH', 'SYUKUR', 'TENANG', 'HARAPAN', 'KENANGAN', 'PAKAIAN', 'MAKANAN', 'MINUMAN', 'JALANAN',
];

// Letters to fill the rest, weighted roughly as Malay uses them.
const VOWELS = 'AAAAAAAAAEEEEEEIIIIIIUUUUUOOO';
const CONSONANTS = 'KKKKKNNNNNNRRRRRSSSSSTTTTTLLLLLMMMMMBBBBPPPPGGGGDDDDHHHJJCCWY';
const isVowel = (ch) => 'AEIOU'.includes(ch);
const pick = (rng, s) => s[Math.floor(rng() * s.length)];

/** Plants `word` along a path of free (or matching) cells; true if it fitted. */
export function plantWord(grid, word, rng) {
  for (const start of shuffle([...Array(CELLS).keys()], rng)) {
    if (grid[start] !== null && grid[start] !== word[0]) continue;
    const path = [start];
    const step = (pos, k) => {
      if (k === word.length) return true;
      for (const next of shuffle(NEIGHBORS[pos], rng)) {
        if (path.includes(next) || (grid[next] !== null && grid[next] !== word[k])) continue;
        path.push(next);
        if (step(next, k + 1)) return true;
        path.pop();
      }
      return false;
    };
    if (step(start, 1)) {
      path.forEach((cell, k) => { grid[cell] = word[k]; });
      return true;
    }
  }
  return false;
}

/** Every dictionary word on the board: word → the first path found for it. */
export function solve(board, trie) {
  const found = new Map();
  const used = new Array(CELLS).fill(false);
  const path = [];
  const dfs = (i, node) => {
    const next = node[board[i]];
    if (!next) return;
    used[i] = true;
    path.push(i);
    if (next.$ && !found.has(next.$)) found.set(next.$, [...path]);
    for (const n of NEIGHBORS[i]) if (!used[n]) dfs(n, next);
    path.pop();
    used[i] = false;
  };
  for (let i = 0; i < CELLS; i++) dfs(i, trie);
  return found;
}

/**
 * A new board: up to three seed words planted, the rest filled to at least 6 vowels in 16 (the
 * seeds themselves may leave 5); of 15 tries, the one with the most words (stopping early at 32).
 */
export function makeBoard(rng, dict) {
  const seeds = SEED_WORDS.filter((w) => dict.words.has(w));
  let best = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    const grid = new Array(CELLS).fill(null);
    let planted = 0;
    for (const w of shuffle(seeds, rng)) if (plantWord(grid, w, rng) && ++planted >= 3) break;
    let vowels = grid.filter((ch) => ch && isVowel(ch)).length;
    for (const i of shuffle([...Array(CELLS).keys()].filter((k) => grid[k] === null), rng)) {
      const vowel = vowels < 6 || (vowels < 7 && rng() < 0.42);
      grid[i] = pick(rng, vowel ? VOWELS : CONSONANTS);
      if (vowel) vowels++;
    }
    const solutions = solve(grid, dict.trie);
    if (!best || solutions.size > best.solutions.size) best = { board: grid, solutions };
    if (solutions.size >= 32) break;
  }
  return best;
}

/** Kocok: the same letters in new places; of 10 tries, the one with the most words (stops at 20). */
export function reshuffle(board, rng, trie) {
  let best = null;
  for (let attempt = 0; attempt < 10; attempt++) {
    const grid = shuffle(board, rng);
    const solutions = solve(grid, trie);
    if (!best || solutions.size > best.solutions.size) best = { board: grid, solutions };
    if (solutions.size >= 20) break;
  }
  return best;
}

/** Cabaran Harian's seed: the same board for everyone that day. */
export const dailySeed = (date) => hashString(`bina-kata:${date}`);

/**
 * A round. found: [{ word, points }], newest first. combo: words in a row, each within
 * STREAK_MS of the one before (lastAt, ms on the caller's clock).
 */
export function newRound({ seconds = DURATIONS[1], seed, daily = false, dict }) {
  const rng = mulberry32(seed);
  const { board, solutions } = makeBoard(rng, dict);
  return {
    rng, dict, seconds, daily, board, solutions,
    found: [], foundSet: new Set(), score: 0, longest: '',
    hintsLeft: HINTS, combo: 0, bestCombo: 0, lastAt: null, over: false,
  };
}

export const wordOf = (round, path) => path.map((i) => round.board[i]).join('');

/**
 * A traced word sent in. Returns { result, word, points }: 'ok' (scored), 'short' (under 3
 * letters), 'dup' (already found), 'invalid' (not a word), or 'bad' (not a traceable path).
 * Anything but 'ok' breaks the streak.
 */
export function submit(round, path, now = 0) {
  if (round.over || !validPath(path)) return { result: 'bad', word: '', points: 0 };
  const word = wordOf(round, path);
  let result = 'ok';
  if (word.length < MIN_LEN) result = 'short';
  else if (round.foundSet.has(word)) result = 'dup';
  else if (!round.dict.isWord(word)) result = 'invalid';
  if (result !== 'ok') {
    round.combo = 0;
    round.lastAt = null;
    return { result, word, points: 0 };
  }
  const points = Math.max(0, Math.min(wordScore(word.length), MAX_POINTS - round.score));
  round.foundSet.add(word);
  round.found.unshift({ word, points });
  round.score += points;
  if (word.length > round.longest.length) round.longest = word;
  round.combo = round.lastAt !== null && now - round.lastAt <= STREAK_MS ? round.combo + 1 : 1;
  round.bestCombo = Math.max(round.bestCombo, round.combo);
  round.lastAt = now;
  return { result, word, points };
}

/** Breaks the streak once STREAK_MS has passed with no word; true if it was broken. */
export function expireStreak(round, now) {
  if (!round.combo || round.lastAt === null || now - round.lastAt <= STREAK_MS) return false;
  round.combo = 0;
  round.lastAt = null;
  return true;
}

/** Words on the board not yet found. */
export const remaining = (round) => [...round.solutions.keys()].filter((w) => !round.foundSet.has(w));

/**
 * Words on the board not yet found that are in the word list itself (not built with a prefix):
 * what the game suggests (Petunjuk, "Kata yang boleh dicuba"), so it never offers a doubtful
 * form. Longest first.
 */
const suggestable = (round) => {
  const left = remaining(round);
  const listed = round.dict.roots ? left.filter((w) => round.dict.roots.has(w)) : left;
  return (listed.length ? listed : left).sort((a, b) => b.length - a.length || a.localeCompare(b));
};

/**
 * Petunjuk: an easy word, picked at random from the listed words not yet found with 3 or 4 letters
 * (or the shortest left, if none), with its path (the game lights its first letters). Null when
 * none are left or the hints are used up. The pick is drawn from the board and how many hints are
 * used, not the round's random numbers: those stay for Kocok, and a Cabaran Harian board gives
 * everyone the same hints and shuffles the same for all.
 */
export function hint(round) {
  if (round.over || round.hintsLeft <= 0) return null;
  const left = suggestable(round);
  if (!left.length) return null;
  const easy = left.filter((w) => w.length <= 4);
  const shortest = Math.min(...left.map((w) => w.length));
  const pool = (easy.length ? easy : left.filter((w) => w.length === shortest)).sort();
  const pick = mulberry32(hashString(`${round.board.join('')}:${HINTS - round.hintsLeft}`));
  const word = pool[Math.floor(pick() * pool.length)];
  round.hintsLeft--;
  return { word, path: round.solutions.get(word) };
}

/** Kocok during a round: new places for the letters, keeping what was found. */
export function shuffleRound(round) {
  if (round.over) return;
  const { board, solutions } = reshuffle(round.board, round.rng, round.dict.trie);
  round.board = board;
  round.solutions = solutions;
}

export function end(round) {
  round.over = true;
}

/**
 * What the result screen needs: the words (best first) and the 12 longest ones missed. The
 * longest word the board holds (found or not, before or after a Kocok) is marked `top`, and is
 * always among the missed ones when the player didn't find it.
 */
export function summary(round) {
  const most = Math.max(0, ...[...round.solutions.keys()].map((w) => w.length), ...round.found.map((f) => f.word.length));
  const words = [...round.found].sort((a, b) => b.points - a.points || a.word.localeCompare(b.word))
    .map((f) => ({ ...f, top: f.word.length === most }));
  const missed = suggestable(round).slice(0, 12)
    .map((word) => ({ word, points: wordScore(word.length), top: word.length === most }));
  return {
    points: round.score,
    count: round.found.length,
    longest: round.longest,
    stars: stars(round.found.length),
    bestCombo: round.bestCombo,
    words,
    missed,
  };
}
