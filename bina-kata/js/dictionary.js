// Bina Kata's dictionary: the root words (words.js), the common affixed forms built from them
// (so the board solver and Petunjuk know them too), and a checker for other affixed words a
// player may trace. Pure, no DOM: unit-tested in tests/rules.test.mjs.
//
// Words are upper case, A–Z, 3 to 12 letters. Accepted: the roots, and their clearest affixed
// forms (affixedForms: meN- and ber- on roots of 4 to 8 letters). Clitics
// (-ku, -mu, -nya, -lah, -kah, -tah) don't count: a dictionary doesn't list BADANMU or MAKANLAH.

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
 * Roots that already begin like an affix take no further prefix (no TERTERBANG, SESEKOLAH,
 * PERPERANG): too many stacked forms aren't words.
 */
const AFFIX_START = /^(BER|BE|TER|PER|PE|ME|DI|KE|SE)/;

/** meN- and peN- as DBP's sound rules give them: [meN-form, peN-form], or null. */
function nasal(r) {
  const first = r[0];
  const rest = r.slice(1);
  const vowelNext = VOWELS.includes(r[1] ?? '');
  if ('LMNRWY'.includes(first)) return [`ME${r}`, `PE${r}`];
  if (first === 'B' || first === 'F') return [`MEM${r}`, `PEM${r}`];
  if (first === 'P' && vowelNext) return [`MEM${rest}`, `PEM${rest}`];
  if ('CDJZ'.includes(first)) return [`MEN${r}`, `PEN${r}`];
  if (first === 'T' && vowelNext) return [`MEN${rest}`, `PEN${rest}`];
  if ('AEIOUGH'.includes(first)) return [`MENG${r}`, `PENG${r}`];
  if (first === 'K' && vowelNext) return [`MENG${rest}`, `PENG${rest}`];
  if (first === 'S' && vowelNext) return [`MENY${rest}`, `PENY${rest}`];
  return null;
}

/**
 * The affixed forms of a root the game accepts: only meN- (MENULIS) and ber- (BERJALAN), on
 * roots of 4 to 8 letters. di- and peN- need a verb (on every root they made DIANAK and
 * PENGUSAL); the common peN- words (PENULIS, PEMBACA, PELAJAR) are in words.js. Suffixes need to
 * know which
 * roots are verbs: blanket -an made UTARAAN and DUTAAN, -i KAYUI and SURAUI; blanket se-, ke- and
 * ter- made SEKIAI, KEBAGAS and TERBASA. Those, and affixes on short roots, are out. Affixed words
 * that are words in their own right (PAKAIAN, MAKANAN, PENULISAN) belong in words.js.
 */
export function affixedForms(r) {
  const out = [];
  if (r.length < 4 || r.length > 8 || AFFIX_START.test(r)) return out;
  out.push(r.startsWith('R') ? `BE${r}` : `BER${r}`);
  const n = nasal(r);
  if (n) out.push(n[0]);
  return out;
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

  /**
   * Whether a traced word counts (case-insensitive): a root, or one of its affixed forms above.
   * One list for everything: the board's solver, the hints and this check always agree.
   */
  function isWord(raw) {
    const w = String(raw).toUpperCase();
    return w.length >= MIN && w.length <= MAX && words.has(w);
  }

  return { roots, words, trie, isWord };
}
