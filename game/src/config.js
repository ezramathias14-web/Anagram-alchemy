// Anagram Alchemy: every tuning number, word and colour in one place.
// One round lasts ROUND_SECONDS; the player brews words from one source word.
export const ROUND_SECONDS = 90;
export const MIN_WORD_LENGTH = 3;
export const HINT_COST = 25;

/** The four cauldrons: one source word is picked per round, by the seed. */
export const SOURCE_WORDS = ['BREWMASTER', 'WORDSMITH', 'STARLIGHT', 'MOONLIGHT'];

/** Points for a word of length n, before the golden-letter and combo bonuses. */
export function basePoints(length) {
  return length * length * 10;
}

/** A word that uses the round's golden letter scores double. */
export const GOLDEN_MULTIPLIER = 2;

/** Each word in a row without a miss adds this many bonus points. */
export const COMBO_BONUS = 25;

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'anagram-alchemy.best';

export const PALETTE = {
  backdrop: '#171224',
  panel: '#221b33',
  panelEdge: '#3d3157',
  cauldron: '#2b2140',
  tile: '#f2c94c',
  tileText: '#241a05',
  golden: '#ff9f43',
  usedTile: '#4a3f66',
  text: '#f4efe8',
  muted: '#a89ec4',
  good: '#7ee081',
  bad: '#ff7a6e',
  accent: '#b388ff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
