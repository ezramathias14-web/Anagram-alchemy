// Painting the game: the DOM is rebuilt from the state whenever it changes,
// so what the player sees is always exactly what the state holds. The timer
// bar is the only thing painted every frame.
import { ROUND_SECONDS } from './config.js';
import { guessPoints } from './state.js';

const $ = (id) => document.getElementById(id);

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Which cauldron tiles the current guess has spent, by position. */
function spentTiles(game) {
  const spent = new Set();
  const letters = game.source.split('');
  for (const letter of game.guess) {
    for (let i = 0; i < letters.length; i += 1) {
      if (!spent.has(i) && letters[i] === letter) {
        spent.add(i);
        break;
      }
    }
  }
  return spent;
}

function renderCauldron(game) {
  const spent = spentTiles(game);
  const box = $('cauldron');
  box.innerHTML = '';
  game.source.split('').forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (letter === game.golden ? ' golden' : '') + (spent.has(index) ? ' spent' : '');
    tile.textContent = letter;
    tile.dataset.letter = letter;
    tile.setAttribute('aria-label', `letter ${letter}${letter === game.golden ? ', golden' : ''}${spent.has(index) ? ', used' : ''}`);
    box.appendChild(tile);
  });
}

function renderGuess(game) {
  const row = $('guess-row');
  row.innerHTML = '';
  game.guess.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile guess-tile' + (letter === game.golden ? ' golden' : '');
    tile.textContent = letter;
    tile.dataset.index = String(index);
    tile.setAttribute('aria-label', `remove ${letter} from your word`);
    row.appendChild(tile);
  });
  for (let i = game.guess.length; i < 3; i += 1) {
    const empty = document.createElement('span');
    empty.className = 'tile guess-slot';
    empty.textContent = '·';
    row.appendChild(empty);
  }
  const preview = guessPoints(game);
  $('guess-points').textContent = game.guess.length === 0
    ? 'Brew a word of 3 or more letters'
    : preview > 0 ? `Worth ${preview} points — press Enter to brew` : 'Too short to brew';
}

function renderFound(game) {
  const list = $('found-list');
  list.innerHTML = '';
  for (const entry of game.foundOrder) {
    const chip = document.createElement('span');
    chip.className = 'found-chip';
    chip.textContent = `${entry.word} +${entry.points}`;
    list.appendChild(chip);
  }
  $('found-count').textContent = `${game.found.size} brewed`;
  $('found-empty').style.display = game.found.size === 0 ? 'block' : 'none';
}

function renderPlay(game) {
  $('combo-text').textContent = game.combo > 1 ? `Combo ×${game.combo}` : 'No combo yet';
  $('combo-text').classList.toggle('hot', game.combo > 1);
  $('golden-note').textContent = `Golden letter ${game.golden} scores ×2`;
  $('golden-note').classList.add('golden-text');
  renderCauldron(game);
  renderGuess(game);
  renderFound(game);
  const message = $('message');
  message.textContent = game.message;
  message.className = `message ${game.messageKind}`;
  $('hint-btn').textContent = `Hint −25 points (${game.hintsUsed} used)`;
}

function renderTitle(game, best) {
  $('best-line').textContent = best > 0 ? `Best score so far: ${best} points` : 'No score yet — be the first alchemist.';
}

function renderEnd(game, best) {
  $('final-score').textContent = String(game.score);
  $('final-best').textContent = best > 0 ? `Best: ${best}` : '';
  $('final-words').textContent = `${game.found.size} word${game.found.size === 1 ? '' : 's'} brewed · best combo ×${game.bestCombo} · ${game.hintsUsed} hint${game.hintsUsed === 1 ? '' : 's'}`;
  $('final-best-word').textContent = game.bestWord
    ? `Best brew: ${game.bestWord} (+${game.bestWordPoints})`
    : 'No words brewed — the cauldron stays cold.';
  const list = $('final-list');
  list.innerHTML = '';
  for (const entry of game.foundOrder) {
    const chip = document.createElement('span');
    chip.className = 'found-chip';
    chip.textContent = `${entry.word} +${entry.points}`;
    list.appendChild(chip);
  }
}

/** Paint the whole screen for the state's status, and the timer bar. */
export function render(game, best) {
  $('screen-title').hidden = game.status !== 'title';
  $('screen-play').hidden = game.status !== 'play';
  $('screen-end').hidden = game.status !== 'end';
  // The header score is shown on every screen, so it is painted here, not
  // only while a round is played: the results screen keeps the final score.
  $('score-text').textContent = String(game.score);
  if (game.status === 'title') renderTitle(game, best);
  if (game.status === 'play') renderPlay(game);
  if (game.status === 'end') renderEnd(game, best);
  $('timer-text').textContent = formatTime(game.timeLeft);
  $('timer-fill').style.width = `${Math.max(0, Math.min(100, (game.timeLeft / ROUND_SECONDS) * 100))}%`;
  $('timer-fill').classList.toggle('low', game.timeLeft <= 15);
}
