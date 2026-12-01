// Bina Kata's dictionary: the words of words.js (the roots) and affixed.js (real affixed words,
// from malaytextr), as a set and a trie for the board's solver. Nothing is built by rule: blanket
// affixes made more non-words than words (SEKIAI, KAYUI, BERANA, MENGAKAK), so every word the game
// accepts, offers or hints at is one of these. Pure, no DOM: unit-tested in tests/rules.test.mjs.
//
// Words are upper case, A–Z, 3 to 12 letters. Clitics (-ku, -mu, -nya, -lah, -kah, -tah) don't
// count: a dictionary doesn't list BADANMU or MAKANLAH as words.

const MIN = 3;
const MAX = 12;

/** A trie node: letters to child nodes; `$` holds the word ending there. */
function insert(trie, word) {
  let node = trie;
  for (const ch of word) node = node[ch] ??= {};
  node.$ = word;
}

/**
 * Builds the dictionary from word lists' text (whitespace-separated words): `roots` and `words`
 * are the same set (every word listed), kept under both names for the solver and the hints.
 */
export function createDictionary(...texts) {
  const words = new Set();
  const trie = {};
  for (const raw of texts.join(' ').split(/\s+/)) {
    const w = raw.trim().toUpperCase();
    if (w.length < MIN || w.length > MAX || !/^[A-Z]+$/.test(w) || words.has(w)) continue;
    words.add(w);
    insert(trie, w);
  }
  /** Whether a traced word counts (case-insensitive): one of the listed words. */
  const isWord = (raw) => words.has(String(raw).toUpperCase());
  return { roots: words, words, trie, isWord };
}
