// Boot and the one loop: the clock ticks down while the round is played, the
// screen is repainted whenever the state changes, and the best score is kept
// between visits. The game moves between three screens: how-to-play, play
// and results.
//
// ?seed=N fixes the cauldron word and the golden letter. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createGame, finishGame } from './state.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, seed);
  let painted = 0;
  function paint() {
    render(scene.game, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let game = createGame(seed);
  let best = readBest();
  let last = performance.now();

  function paint() {
    render(game, best);
  }

  function startGame() {
    game = createGame(Math.floor(Math.random() * 4294967296));
    last = performance.now();
    paint();
    document.getElementById('status').textContent = `Playing. Brew words from ${game.source}.`;
  }

  function endGame() {
    finishGame(game);
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    paint();
    document.getElementById('status').textContent = `Time! Score ${game.score}. Best ${best}.`;
  }

  createInput(() => game, startGame, paint);
  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('again-btn').addEventListener('click', startGame);

  function frame(now) {
    requestAnimationFrame(frame);
    if (game.status !== 'play') {
      last = now;
      return;
    }
    const elapsed = (now - last) / 1000;
    last = now;
    const before = Math.ceil(game.timeLeft);
    game.timeLeft -= elapsed;
    if (Math.ceil(game.timeLeft) !== before) paint();
    if (game.timeLeft <= 0) endGame();
  }

  document.getElementById('status').textContent = 'Anagram Alchemy. Press Space or click Start to play.';
  paint();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
