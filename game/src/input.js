// Controls: type letters on the keyboard or tap the cauldron tiles with the
// mouse. Enter brews, Backspace takes a letter back, H asks for a hint and
// Escape clears the guess. Space or a click starts the game.
//
// The handlers read the game through `getGame` on every event, because a new
// round replaces the game object and the old handlers must follow it.
import { addLetter, clearGuess, removeLetter, submitGuess, takeHint } from './state.js';

/** Wire the page's keys and clicks to the game. */
export function createInput(getGame, onStart, onChanged) {
  function changed() {
    onChanged();
  }

  function handleLetter(letter) {
    const game = getGame();
    if (game.status !== 'play') return;
    if (addLetter(game, letter)) changed();
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const game = getGame();
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      if (game.status === 'title' || game.status === 'end') {
        event.preventDefault();
        onStart();
      } else if (key === 'Enter') {
        event.preventDefault();
        submitGuess(game);
        changed();
      }
      return;
    }
    if (game.status !== 'play') return;
    if (/^[a-zA-Z]$/.test(key)) {
      handleLetter(key.toUpperCase());
    } else if (key === 'Backspace') {
      event.preventDefault();
      removeLetter(game);
      changed();
    } else if (key === 'Escape') {
      clearGuess(game);
      changed();
    } else if (key === 'h' || key === 'H') {
      takeHint(game);
      changed();
    }
  });

  document.getElementById('cauldron').addEventListener('click', (event) => {
    const tile = event.target.closest('[data-letter]');
    if (!tile || tile.classList.contains('spent')) return;
    handleLetter(tile.dataset.letter);
  });

  document.getElementById('guess-row').addEventListener('click', (event) => {
    const game = getGame();
    const tile = event.target.closest('[data-index]');
    if (!tile || game.status !== 'play') return;
    game.guess.splice(Number(tile.dataset.index), 1);
    changed();
  });

  document.getElementById('brew-btn').addEventListener('click', () => {
    const game = getGame();
    if (game.status !== 'play') return;
    submitGuess(game);
    changed();
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    const game = getGame();
    if (game.status !== 'play') return;
    takeHint(game);
    changed();
  });

  document.getElementById('clear-btn').addEventListener('click', () => {
    const game = getGame();
    if (game.status !== 'play') return;
    clearGuess(game);
    changed();
  });
}
