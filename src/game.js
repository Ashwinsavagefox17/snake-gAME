import {
  advanceState,
  createInitialState,
  setDirection,
  togglePause
} from './snakeLogic.js';

const GRID_SIZE = 20;
const TICK_MS = 140;

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const restartEl = document.getElementById('restart');
const pauseEl = document.getElementById('pause');
const controlsEl = document.querySelector('.controls');

let state = createInitialState({ gridSize: GRID_SIZE });
let timerId;

function render() {
  boardEl.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${GRID_SIZE}, 1fr)`;
  boardEl.innerHTML = '';

  const snakeSet = new Set(state.snake.map((part) => `${part.x},${part.y}`));
  const headKey = `${state.snake[0].x},${state.snake[0].y}`;
  const foodKey = state.food ? `${state.food.x},${state.food.y}` : null;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = document.createElement('div');
      const key = `${x},${y}`;
      cell.className = 'cell';

      if (key === foodKey) {
        cell.classList.add('food');
      }

      if (snakeSet.has(key)) {
        cell.classList.add(key === headKey ? 'snake-head' : 'snake');
      }

      boardEl.appendChild(cell);
    }
  }

  scoreEl.textContent = `Score: ${state.score}`;
  if (state.gameOver) {
    statusEl.textContent = 'Game Over';
  } else if (state.paused) {
    statusEl.textContent = 'Paused';
  } else {
    statusEl.textContent = 'Running';
  }

  pauseEl.textContent = state.paused ? 'Resume' : 'Pause';
}

function tick() {
  state = advanceState(state);
  render();
}

function startLoop() {
  stopLoop();
  timerId = window.setInterval(tick, TICK_MS);
}

function stopLoop() {
  if (timerId) {
    window.clearInterval(timerId);
  }
}

function restartGame() {
  state = createInitialState({ gridSize: GRID_SIZE });
  render();
  startLoop();
}

function handleDirectionInput(direction) {
  state = setDirection(state, direction);
}

function bindKeyboard() {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();

    if (key === 'arrowup' || key === 'w') {
      handleDirectionInput('UP');
      event.preventDefault();
    } else if (key === 'arrowdown' || key === 's') {
      handleDirectionInput('DOWN');
      event.preventDefault();
    } else if (key === 'arrowleft' || key === 'a') {
      handleDirectionInput('LEFT');
      event.preventDefault();
    } else if (key === 'arrowright' || key === 'd') {
      handleDirectionInput('RIGHT');
      event.preventDefault();
    } else if (key === ' ') {
      state = togglePause(state);
      render();
      event.preventDefault();
    } else if (key === 'r') {
      restartGame();
    }
  });
}

function bindButtons() {
  restartEl.addEventListener('click', restartGame);
  pauseEl.addEventListener('click', () => {
    state = togglePause(state);
    render();
  });

  controlsEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-direction]');
    if (!button) {
      return;
    }

    handleDirectionInput(button.dataset.direction);
  });
}

bindKeyboard();
bindButtons();
render();
startLoop();