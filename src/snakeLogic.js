export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
};

const OPPOSITES = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT'
};

export function createInitialState(config, randomFn = Math.random) {
  const center = Math.floor(config.gridSize / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];

  return {
    gridSize: config.gridSize,
    snake,
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    food: nextFoodPosition(config.gridSize, snake, randomFn),
    score: 0,
    gameOver: false,
    paused: false
  };
}

export function setDirection(state, direction) {
  if (!DIRECTIONS[direction] || state.gameOver) {
    return state;
  }

  if (OPPOSITES[state.direction] === direction) {
    return state;
  }

  return { ...state, nextDirection: direction };
}

export function togglePause(state) {
  if (state.gameOver) {
    return state;
  }

  return { ...state, paused: !state.paused };
}

export function advanceState(state, randomFn = Math.random) {
  if (state.gameOver || state.paused) {
    return state;
  }

  const directionVector = DIRECTIONS[state.nextDirection];
  const currentHead = state.snake[0];
  const newHead = {
    x: currentHead.x + directionVector.x,
    y: currentHead.y + directionVector.y
  };

  if (isWallCollision(newHead, state.gridSize) || isSelfCollision(newHead, state.snake)) {
    return {
      ...state,
      direction: state.nextDirection,
      gameOver: true
    };
  }

  const ateFood =
    state.food !== null && newHead.x === state.food.x && newHead.y === state.food.y;
  const nextSnake = ateFood
    ? [newHead, ...state.snake]
    : [newHead, ...state.snake.slice(0, -1)];

  return {
    ...state,
    snake: nextSnake,
    direction: state.nextDirection,
    food: ateFood ? nextFoodPosition(state.gridSize, nextSnake, randomFn) : state.food,
    score: ateFood ? state.score + 1 : state.score
  };
}

export function nextFoodPosition(gridSize, snake, randomFn = Math.random) {
  const occupied = new Set(snake.map((part) => `${part.x},${part.y}`));
  const totalCells = gridSize * gridSize;

  if (occupied.size >= totalCells) {
    return null;
  }

  const maxAttempts = totalCells;
  for (let i = 0; i < maxAttempts; i += 1) {
    const candidate = {
      x: Math.floor(randomFn() * gridSize),
      y: Math.floor(randomFn() * gridSize)
    };

    if (!occupied.has(`${candidate.x},${candidate.y}`)) {
      return candidate;
    }
  }

  // Deterministic fallback if random attempts fail.
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        return { x, y };
      }
    }
  }

  return null;
}

function isWallCollision(point, gridSize) {
  return point.x < 0 || point.y < 0 || point.x >= gridSize || point.y >= gridSize;
}

function isSelfCollision(head, snake) {
  return snake.some((part) => part.x === head.x && part.y === head.y);
}
