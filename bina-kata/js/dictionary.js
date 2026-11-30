// Bina Kata's dictionary: the root words (words.js), the common affixed forms built from them
// (so the board solver and Petunjuk know them too), and a checker for other affixed words a
// player may trace. Pure, no DOM: unit-tested in tests/rules.test.mjs.
//
// Words are upper case, A–Z, 3 to 12 letters in the solver's list. The checker also accepts a
// root with a prefix (se-, ke-, di-, ber-/be-, ter-/te-, per-/pe-, meN-/peN- as DBP's
// morphophonemic rules give them), a suffix (-an, -kan, -i), both, and a clitic at the end (-lah,
// -kah, -tah, -nya, -ku, -mu).

const MIN = 3;
const MAX = 12;
const VOWELS = 'AEIOU';

/** A trie node: letters to child nodes; `$` holds the word ending there. */
function insert(trie, word) {
  let node = trie;
  for (const ch of word) node = node[ch] ??= {};
  node.$ = word;
}

/**
 * The common affixed forms of a root, as the solver should know them: short prefixes on roots
 * up to 6 letters, ber-/ter- up to 5, suffixes and meN-/peN- on 4 to 6 letters.
 */
export function affixedForms(r) {
  const out = [];
  if (r.length < 3 || r.length > 7) return out;
  if (r.length <= 6) out.push(`SE${r}`, `DI${r}`, `KE${r}`);
  if (r.length <= 5) out.push(r.startsWith('R') ? `BE${r}` : `BER${r}`, r.startsWith('R') ? `TE${r}` : `TER${r}`);
  if (r.length >= 4 && r.length <= 6) {
    out.push(`${r}AN`, `${r}KAN`, `${r}NYA`, `${r}LAH`, `${r}KU`, `${r}MU`);
    if (!r.endsWith('I')) out.push(`${r}I`);
    const first = r[0];
    const rest = r.slice(1);
    const vowelNext = VOWELS.includes(r[1] ?? '');
    if ('LMNRWY'.includes(first)) out.push(`ME${r}`);
    else if (first === 'B' || first === 'F') out.push(`MEM${r}`, `PEM${r}`);
    else if (first === 'P' && vowelNext) out.push(`MEM${rest}`, `PEM${rest}`);
    else if ('CDJZ'.includes(first)) out.push(`MEN${r}`, `PEN${r}`);
    else if (first === 'T' && vowelNext) out.push(`MEN${rest}`, `PEN${rest}`);
    else if ('AEIOUGH'.includes(first)) out.push(`MENG${r}`, `PENG${r}`);
    else if (first === 'K' && vowelNext) out.push(`MENG${rest}`, `PENG${rest}`);
    else if (first === 'S' && vowelNext) out.push(`MENY${rest}`, `PENY${rest}`);
  }
  return out;
}

/** Whether `word` is a prefix on something `ok` accepts (as the root's form after the prefix). */
function prefixed(word, ok) {
  const starts = (...ps) => ps.some((p) => word.startsWith(p));
  if (starts('SE', 'KE', 'DI') && word.length >= 5 && ok(word.slice(2))) return true;
  if (starts('BER', 'TER', 'PER') && word.length >= 6 && ok(word.slice(3))) return true;
  if (starts('BE', 'TE', 'PE') && word.length >= 6 && ok(word.slice(2))) return true;
  // meny-/peny-: s drops (menyapu ← sapu)
  if (starts('MENY', 'PENY') && word.length >= 6) {
    const sub = word.slice(4);
    if (ok(`S${sub}`) || ok(sub)) return true;
  }
  // meng-/peng-: vowels, g, h, or k drops (mengawal ← kawal)
  if (starts('MENG', 'PENG') && word.length >= 6) {
    const sub = word.slice(4);
    if (ok(sub) || ok(`K${sub}`)) return true;
  }
  // menge-/penge-: one-syllable roots (mengecat)
  if (starts('MENGE', 'PENGE') && word.length >= 8 && ok(word.slice(5))) return true;
  // mem-/pem-: b, f, or p drops (memilih ← pilih)
  if (starts('MEM', 'PEM') && word.length >= 6) {
    const sub = word.slice(3);
    if (ok(sub) || ok(`P${sub}`)) return true;
  }
  // men-/pen-: c, d, j, z, or t drops (menulis ← tulis)
  if (starts('MEN', 'PEN') && word.length >= 6) {
    const sub = word.slice(3);
    if (ok(sub) || ok(`T${sub}`)) return true;
  }
  // me-: l, m, n, r, w, y (melukis ← lukis)
  if (word.startsWith('ME') && word.length >= 6) {
    const sub = word.slice(2);
    if (sub.length >= 3 && 'LMNRWY'.includes(sub[0]) && ok(sub)) return true;
  }
  return false;
}

/** Builds the dictionary from the word list's text (whitespace-separated words). */
export function createDictionary(text) {
  const roots = new Set();
  const words = new Set();
  const trie = {};
  const add = (w) => {
    if (w.length < MIN || w.length > MAX || !/^[A-Z]+$/.test(w) || words.has(w)) return;
    words.add(w);
    insert(trie, w);
  };
  for (const raw of text.split(/\s+/)) {
    const w = raw.trim().toUpperCase();
    if (/^[A-Z]{3,12}$/.test(w)) { roots.add(w); add(w); }
  }
  for (const r of [...roots]) for (const w of affixedForms(r)) add(w);

  const root3 = (w) => w.length >= 3 && roots.has(w);
  const root4 = (w) => w.length >= 4 && roots.has(w);
  /** A root, or a root with a prefix, suffix or both. */
  function stemOrAffixed(w) {
    if (w.length < MIN) return false;
    if (words.has(w)) return true;
    if (prefixed(w, root3)) return true;
    if (w.endsWith('KAN') && w.length >= 6) {
      const base = w.slice(0, -3);
      if (root3(base) || prefixed(base, root3)) return true;
    }
    if (w.endsWith('AN') && w.length >= 5) {
      const base = w.slice(0, -2);
      if (root3(base) || prefixed(base, root3)) return true;
    }
    if (w.endsWith('I') && w.length >= 5) {
      const base = w.slice(0, -1);
      if (root4(base) || prefixed(base, root3)) return true;
    }
    return false;
  }

  const seen = new Map();
  /** Whether a traced word counts (case-insensitive). */
  function isWord(raw) {
    const w = String(raw).toUpperCase();
    if (w.length < MIN || !/^[A-Z]+$/.test(w)) return false;
    if (words.has(w)) return true;
    if (seen.has(w)) return seen.get(w);
    let ok = stemOrAffixed(w);
    for (const cl of ['LAH', 'KAH', 'TAH', 'NYA']) if (!ok && w.endsWith(cl) && w.length >= 6) ok = stemOrAffixed(w.slice(0, -3));
    for (const cl of ['KU', 'MU']) if (!ok && w.endsWith(cl) && w.length >= 5) ok = stemOrAffixed(w.slice(0, -2));
    seen.set(w, ok);
    return ok;
  }

  return { roots, words, trie, isWord };
}
