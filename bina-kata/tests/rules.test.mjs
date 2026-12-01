import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../js/words.js';
import { AFFIXED } from '../js/affixed.js';
import { createDictionary } from '../js/dictionary.js';
import {
  CELLS, NEIGHBORS, HINTS, MAX_POINTS, MAX_POINTS_PER_SEC, adjacent, validPath, wordScore, stars, plantWord, solve, makeBoard, newRound, submit, hint, shuffleRound, summary, dailySeed, expireStreak, remaining, wordOf, STREAK_MS,
} from '../js/rules.js';
import { mulberry32 } from '../../shared/rng.js';

const dict = createDictionary(WORDS, AFFIXED);

test('the word list is lower-case a–z, 3 to 12 letters, sorted, with no repeats', () => {
  const words = WORDS.trim().split(/\s+/);
  assert.ok(words.length > 7000);
  for (const w of words) assert.match(w, /^[a-z]{3,12}$/, w);
  assert.deepEqual(words, [...new Set(words)].sort());
});

test('crude words are left out, with their affixed forms', () => {
  for (const w of ['onani', 'zakar', 'pantat', 'sundal', 'rogol', 'merogol']) assert.equal(dict.isWord(w), false, w);
});

test('roots and real affixed words count; nonsense does not', () => {
  for (const w of ['sela', 'loket', 'rumah', 'menulis', 'memilih', 'mengawal', 'menyapu', 'melukis', 'bermain', 'berjalan', 'pakaian', 'makanan', 'pengalaman', 'kebersihan', 'memerlukan', 'BACA']) {
    assert.ok(dict.isWord(w), w);
  }
  for (const w of ['xyzq', 'mekan', 'ab', '', 'rumah1']) assert.equal(dict.isWord(w), false, w);
});

test('nothing is built by rule: only listed words count (no SEKIAI, KAYUI, BERANA, MENGAKAK)', () => {
  for (const w of ['kayui', 'suraui', 'sekiai', 'kebagas', 'terbasa', 'utaraan', 'dianak', 'pengusal', 'berana', 'berasi', 'mengakak', 'berajal', 'terterbang', 'sesekolah']) {
    assert.equal(dict.isWord(w), false, w);
  }
  // Every word the game knows is in words.js or affixed.js, as written there.
  const listed = new Set(`${WORDS} ${AFFIXED}`.toUpperCase().split(/\s+/).filter(Boolean));
  for (const w of dict.words) assert.ok(listed.has(w), w);
  assert.ok(dict.words.size > 10_000, `${dict.words.size} words`);
});

test('the affixed list (malaytextr) is a–z, 3 to 12 letters, no clitic forms, and credits its source', async () => {
  const words = AFFIXED.trim().split(/\s+/);
  for (const w of words) assert.match(w, /^[a-z]{3,12}$/, w);
  assert.ok(words.length > 3000);
  for (const w of ['pakaiannya', 'menulisnya', 'makanlah', 'badanmu']) assert.ok(!words.includes(w), w);
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/affixed.js', import.meta.url), 'utf8');
  assert.match(src, /MIT License/);
  assert.match(src, /Copyright \(c\) 2021 Zahier Nasrudin/);
});

test('Petunjuk gives an easy word (3 or 4 letters, at random), the same for the same board', () => {
  const words = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const a = newRound({ seed, seconds: 90, dict });
    const b = newRound({ seed, seconds: 90, dict });
    const ha = hint(a), hb = hint(b);
    if (!ha) continue;
    assert.ok(ha.word.length <= 4, ha.word);
    assert.equal(ha.word, hb.word, 'the same board, the same hint');
    words.add(ha.word);
  }
  assert.ok(words.size > 10, 'not always the same word');
});

test('hints and the words to try come from the word list itself, never a built form', () => {
  const round = newRound({ seed: 12345, seconds: 90, dict });
  const listed = (w) => dict.roots.has(w);
  for (let i = 0; i < 3; i++) {
    const h = hint(round);
    if (h) assert.ok(listed(h.word), h.word);
  }
  for (const m of summary(round).missed) assert.ok(listed(m.word), m.word);
});

test('clitics (-ku, -mu, -nya, -lah, -kah, -tah) are not words of their own', () => {
  for (const w of ['badanmu', 'badanku', 'badannya', 'makanlah', 'rumahkah', 'pakaiannya', 'menulisnya']) assert.equal(dict.isWord(w), false, w);
  // Roots that merely end that way stay.
  for (const w of ['ialah', 'hanya', 'buku', 'ilmu']) assert.ok(dict.isWord(w), w);
});

test('everyday things count: bas, kucing, komputer, kantin…', () => {
  for (const w of ['bas', 'teksi', 'kucing', 'almari', 'komputer', 'pejabat', 'restoran', 'kantin', 'makmal', 'peperiksaan']) assert.ok(dict.isWord(w), w);
});

test('common words count: tempat, belajar, tulang, jurutera, biasiswa…', () => {
  for (const w of ['dengan', 'daripada', 'tempat', 'hak', 'belajar', 'tulang', 'minit', 'matematik', 'jurutera', 'biasiswa', 'jerebu']) assert.ok(dict.isWord(w), w);
});

test('neighbours: 3 in a corner, 5 on an edge, 8 inside; diagonals count', () => {
  assert.equal(NEIGHBORS[0].length, 3);
  assert.equal(NEIGHBORS[1].length, 5);
  assert.equal(NEIGHBORS[5].length, 8);
  assert.ok(adjacent(0, 5));
  assert.ok(!adjacent(0, 2));
  assert.ok(!adjacent(3, 4)); // the end of a row is not next to the start of the next
  assert.ok(!adjacent(6, 6));
});

test('a path must be traceable: on the board, each cell once, each next to the last', () => {
  assert.ok(validPath([0, 1, 5, 10]));
  assert.ok(!validPath([]));
  assert.ok(!validPath([0, 2]));
  assert.ok(!validPath([0, 1, 0]));
  assert.ok(!validPath([15, 16]));
  assert.ok(!validPath([0, 1.5]));
});

test('points by length', () => {
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8, 9, 16].map(wordScore), [0, 10, 25, 50, 90, 140, 200, 260, 680]);
  assert.deepEqual([0, 4, 5, 9, 10, 15, 40].map(stars), [0, 0, 1, 1, 2, 3, 3]);
});

test('a planted word can be traced on the board', () => {
  const rng = mulberry32(7);
  for (const w of ['SEKOLAH', 'BINTANG', 'KENANGAN']) {
    const grid = new Array(CELLS).fill(null);
    assert.ok(plantWord(grid, w, rng), w);
    const found = solve(grid.map((c) => c ?? 'Q'), { ...build([w]) });
    assert.ok(found.has(w), w);
    assert.ok(validPath(found.get(w)));
  }
});

function build(words) {
  const trie = {};
  for (const w of words) {
    let n = trie;
    for (const ch of w) n = n[ch] ??= {};
    n.$ = w;
  }
  return trie;
}

test('the solver finds every word with a real path that spells it', () => {
  const { board, solutions } = makeBoard(mulberry32(42), dict);
  assert.equal(board.length, CELLS);
  assert.ok(board.every((c) => /^[A-Z]$/.test(c)));
  for (const [word, path] of solutions) {
    assert.ok(validPath(path), word);
    assert.equal(path.map((i) => board[i]).join(''), word);
    assert.ok(dict.isWord(word), word);
  }
});

test('boards are rich: at least 30 words on each of 60 seeds, 5 or more vowels', () => {
  // Planted seed words can leave as few as 5 vowels; the words stay plentiful (42 at least over 300 seeds).
  for (let seed = 1; seed <= 60; seed++) {
    const { board, solutions } = makeBoard(mulberry32(seed), dict);
    assert.ok(solutions.size >= 30, `seed ${seed}: ${solutions.size}`);
    assert.ok(board.filter((c) => 'AEIOU'.includes(c)).length >= 5, `seed ${seed}`);
  }
});

test('Cabaran Harian: the same board for everyone on a day, a different one the next', () => {
  const a = newRound({ seconds: 90, seed: dailySeed('2026-11-30'), daily: true, dict });
  const b = newRound({ seconds: 90, seed: dailySeed('2026-11-30'), daily: true, dict });
  const c = newRound({ seconds: 90, seed: dailySeed('2026-12-01'), daily: true, dict });
  assert.deepEqual(a.board, b.board);
  assert.notDeepEqual(a.board, c.board);
});

test('a round: words score once; short, unknown and repeated words break the streak', () => {
  const r = newRound({ seconds: 60, seed: 5, dict });
  const [word, path] = [...r.solutions].find(([w]) => w.length >= 4);
  let res = submit(r, path, 1000);
  assert.equal(res.result, 'ok');
  assert.equal(res.word, word);
  assert.equal(res.points, wordScore(word.length));
  assert.equal(r.score, res.points);
  assert.equal(r.combo, 1);
  assert.equal(r.longest, word);
  assert.equal(submit(r, path, 2000).result, 'dup');
  assert.equal(r.combo, 0);
  assert.equal(submit(r, path.slice(0, 2), 2000).result, 'short');
  assert.equal(submit(r, [0, 2], 2000).result, 'bad');
  assert.equal(r.score, wordScore(word.length));
  assert.deepEqual(r.found, [{ word, points: wordScore(word.length) }]);
});

test('the streak grows within 10 s and breaks after', () => {
  const r = newRound({ seconds: 60, seed: 9, dict });
  const words = [...r.solutions].slice(0, 3);
  submit(r, words[0][1], 0);
  submit(r, words[1][1], STREAK_MS);
  assert.equal(r.combo, 2);
  assert.equal(expireStreak(r, STREAK_MS * 2), false);
  assert.equal(expireStreak(r, STREAK_MS * 2 + 1), true);
  assert.equal(r.combo, 0);
  submit(r, words[2][1], STREAK_MS * 5);
  assert.equal(r.combo, 1);
  assert.equal(r.bestCombo, 2);
});

test('Petunjuk: three a round, each an easy word still on the board, traced by its path', () => {
  const r = newRound({ seconds: 60, seed: 11, dict });
  for (let k = 0; k < HINTS; k++) {
    const hnt = hint(r);
    assert.ok(hnt);
    assert.equal(wordOf(r, hnt.path), hnt.word);
    assert.ok(remaining(r).includes(hnt.word));
    assert.ok(hnt.word.length <= 4, hnt.word);
  }
  assert.equal(hint(r), null);
  assert.equal(r.hintsLeft, 0);
});

test('Kocok keeps the letters and what was found', () => {
  const r = newRound({ seconds: 60, seed: 13, dict });
  const [, path] = [...r.solutions][0];
  submit(r, path, 0);
  const before = [...r.board].sort().join('');
  shuffleRound(r);
  assert.equal([...r.board].sort().join(''), before);
  assert.equal(r.found.length, 1);
  for (const [w, p] of r.solutions) assert.equal(wordOf(r, p), w);
});

test('summary: words best first, the 12 longest missed, the stars', () => {
  const r = newRound({ seconds: 60, seed: 17, dict });
  for (const [, path] of [...r.solutions].slice(0, 6)) submit(r, path, 0);
  const s = summary(r);
  assert.equal(s.count, 6);
  assert.equal(s.stars, 1);
  assert.equal(s.points, r.score);
  assert.ok(s.words.every((w, i) => i === 0 || s.words[i - 1].points >= w.points));
  assert.ok(s.missed.length <= 12);
  assert.ok(s.missed.every((m) => !r.foundSet.has(m.word) && m.points === wordScore(m.word.length)));
});

test('summary: the longest word on the board is marked, missed or found', () => {
  const r = newRound({ seconds: 60, seed: 23, dict });
  const most = Math.max(...[...r.solutions.keys()].map((w) => w.length));
  let s = summary(r);
  assert.equal(s.missed[0].word.length, most);
  assert.ok(s.missed[0].top);
  assert.ok(s.missed.every((m) => m.top === (m.word.length === most)));
  for (const [w, path] of r.solutions) if (w.length === most) submit(r, path, 0);
  s = summary(r);
  assert.ok(s.words.length && s.words.every((w) => w.top === (w.word.length === most)));
  assert.ok(s.words.some((w) => w.top));
  assert.ok(s.missed.every((m) => !m.top));
});

test('a round never scores more than the board allows', () => {
  const r = newRound({ seconds: 120, seed: 19, dict });
  r.score = MAX_POINTS - 5;
  const [, path] = [...r.solutions].find(([w]) => w.length >= 4);
  assert.equal(submit(r, path, 0).points, 5);
  assert.equal(r.score, MAX_POINTS);
  assert.ok(MAX_POINTS_PER_SEC * 60 >= MAX_POINTS / 2);
});
