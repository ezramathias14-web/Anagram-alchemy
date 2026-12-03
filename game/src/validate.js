// Word checks: a guess is judged on three things, in this order —
// long enough, built only from the cauldron's letters, and in the book.
// Each failure names its own reason, so the player always knows what to fix.
import { MIN_WORD_LENGTH } from './config.js';
import { WORDS } from './words.js';

/** How many of each letter the source word holds. */
export function letterCounts(word) {
  const counts = new Map();
  for (const letter of word) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return counts;
}

/** True when every letter of `guess` is spent from `counts` (which is not changed). */
export function fitsLetters(guess, counts) {
  const remaining = new Map(counts);
  for (const letter of guess) {
    const left = remaining.get(letter) ?? 0;
    if (left === 0) return false;
    remaining.set(letter, left - 1);
  }
  return true;
}

/**
 * Judge one guess. Returns { ok: true } or { ok: false, reason } where reason
 * is one of 'short', 'letters', 'book', 'repeat' — the message the game shows.
 */
export function judgeGuess(guess, game) {
  const word = guess.join('');
  if (word.length < MIN_WORD_LENGTH) return { ok: false, reason: 'short' };
  if (!fitsLetters(word, game.counts)) return { ok: false, reason: 'letters' };
  if (!WORDS.has(word.toLowerCase())) return { ok: false, reason: 'book' };
  if (game.found.has(word)) return { ok: false, reason: 'repeat' };
  return { ok: true };
}

/** The message shown for a failed brew. */
export function failureMessage(reason, word) {
  if (reason === 'short') return `"${word}" is too short — brew at least ${MIN_WORD_LENGTH} letters.`;
  if (reason === 'letters') return `"${word}" uses letters the cauldron does not hold.`;
  if (reason === 'book') return `"${word}" is not in the book of words.`;
  return `"${word}" is already brewed — find a fresh one.`;
}

/** Every word in the book that this round's cauldron can still brew. */
export function brewableWords(game) {
  const found = [];
  for (const word of WORDS) {
    const upper = word.toUpperCase();
    if (upper.length < MIN_WORD_LENGTH) continue;
    if (game.found.has(upper)) continue;
    if (fitsLetters(upper, game.counts)) found.push(upper);
  }
  return found;
}
