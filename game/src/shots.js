// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh round for a fixed script of brews, so the frame
// is what a short game really looks like and the same seed always gives the
// same frame. Seed 1 brews from WORDSMITH, whose golden letter is M.
import { createGame, finishGame, submitGuess } from './state.js';

const PLAY_BREWS = ['WORD', 'WISH', 'WITH', 'MOTH', 'SHORT'];
const END_BREWS = ['WORD', 'WISH', 'WITH', 'MOTH', 'SHORT', 'WORTH', 'MOST', 'MIST', 'DISH'];

/** Brew each word of `words` through the real submit, letter by letter. */
function brewScript(game, words) {
  for (const word of words) {
    game.guess = word.split('');
    submitGuess(game);
  }
}

/**
 * Set `game` to the named scene and return the best score to show.
 * The play scene stops mid-round with a guess half typed; the end scene
 * finishes a full round, so its frame is the results screen.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name !== 'play' && name !== 'end') {
    return { game, best: 0 };
  }
  game.status = 'play';
  if (name === 'play') {
    brewScript(game, PLAY_BREWS);
    game.timeLeft = 47;
    game.guess = ['S', 'T'];
    // The message stays the one the last real brew wrote, so the frame shows
    // the game's own feedback, not a line typed for the screenshot.
    return { game, best: game.score };
  }
  brewScript(game, END_BREWS);
  finishGame(game);
  return { game, best: game.score };
}
