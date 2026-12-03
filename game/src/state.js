// The round's state: one cauldron word, a clock, a score, a combo streak and
// the potions brewed so far. Every rule in the game reads and writes this
// one object, so a screenshot can stage a round just by setting its fields.
import { COMBO_BONUS, GOLDEN_MULTIPLIER, ROUND_SECONDS, SOURCE_WORDS, basePoints } from './config.js';
import { createRandom } from './random.js';
import { brewableWords, failureMessage, judgeGuess } from './validate.js';
import { letterCounts } from './validate.js';

/** A fresh round for `seed`: the source word and golden letter follow from it. */
export function createGame(seed) {
  const random = createRandom(seed);
  const source = SOURCE_WORDS[seed % SOURCE_WORDS.length];
  const golden = source[Math.floor(random() * source.length)];
  return {
    seed,
    source,
    golden,
    counts: letterCounts(source),
    timeLeft: ROUND_SECONDS,
    score: 0,
    combo: 0,
    bestCombo: 0,
    found: new Set(),
    foundOrder: [],
    guess: [],
    message: 'Type or tap letters, then press Enter to brew.',
    messageKind: 'info',
    status: 'title',
    hintsUsed: 0,
    bestWord: '',
    bestWordPoints: 0,
  };
}

/** Letters of the source word not yet spent by the current guess. */
export function remainingLetters(game) {
  const remaining = new Map(game.counts);
  for (const letter of game.guess) remaining.set(letter, remaining.get(letter) - 1);
  return remaining;
}

/** The points the current guess would earn if brewed now. */
export function guessPoints(game) {
  const word = game.guess.join('');
  if (word.length < 3) return 0;
  let points = basePoints(word.length);
  if (word.includes(game.golden)) points *= GOLDEN_MULTIPLIER;
  return points + COMBO_BONUS * game.combo;
}

/** Add one letter to the guess, when the cauldron still holds it. */
export function addLetter(game, letter) {
  if (game.status !== 'play') return false;
  const remaining = remainingLetters(game);
  if ((remaining.get(letter) ?? 0) === 0) return false;
  game.guess.push(letter);
  return true;
}

/** Take the last letter of the guess back. */
export function removeLetter(game) {
  game.guess.pop();
}

/** Empty the guess without brewing. */
export function clearGuess(game) {
  game.guess = [];
}

/**
 * Brew the current guess. A good word scores, grows the combo and joins the
 * shelf; a bad one breaks the combo and says why. Returns true on a brew.
 */
export function submitGuess(game) {
  if (game.status !== 'play' || game.guess.length === 0) return false;
  const word = game.guess.join('');
  const verdict = judgeGuess(game.guess, game);
  if (!verdict.ok) {
    game.combo = 0;
    game.message = failureMessage(verdict.reason, word);
    game.messageKind = 'bad';
    clearGuess(game);
    return false;
  }
  const points = guessPoints(game);
  game.score += points;
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.found.add(word);
  game.foundOrder.push({ word, points });
  if (points > game.bestWordPoints) {
    game.bestWord = word;
    game.bestWordPoints = points;
  }
  const goldenNote = word.includes(game.golden) ? ' Golden letter ×2!' : '';
  const comboNote = game.combo > 1 ? ` Combo ×${game.combo}!` : '';
  game.message = `"${word}" brewed! +${points} points.${goldenNote}${comboNote}`;
  game.messageKind = 'good';
  clearGuess(game);
  return true;
}

/** A hint names the first letter and length of a word still unbrewed; it costs points. */
export function takeHint(game) {
  if (game.status !== 'play') return;
  const options = brewableWords(game);
  if (options.length === 0) {
    game.message = 'No words left to find in this cauldron.';
    game.messageKind = 'info';
    return;
  }
  const pick = options[Math.floor(Math.random() * options.length)];
  game.score = Math.max(0, game.score - 25);
  game.hintsUsed += 1;
  game.message = `Hint (−25): a ${pick.length}-letter word starts with ${pick[0]}.`;
  game.messageKind = 'info';
}

/** The clock ran out: the round is over and the shelf is final. */
export function finishGame(game) {
  game.status = 'end';
  game.timeLeft = 0;
  game.guess = [];
  game.message = `Time! You brewed ${game.found.size} word${game.found.size === 1 ? '' : 's'} for ${game.score} points.`;
  game.messageKind = 'info';
}
