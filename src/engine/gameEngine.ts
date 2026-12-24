import {
  COMBO_WINDOW_MS,
  DIRECTION_VECTORS,
  GAME_MODES,
  GOLDEN_FOOD_DURATION_MS,
  GOLDEN_FOOD_POINTS,
  GOLDEN_SPAWN_EVERY_N_FOODS,
  GRID_SIZE,
  MAX_INPUT_QUEUE,
  NORMAL_FOOD_POINTS,
  OPPOSITE_DIRECTION,
  POPUP_DURATION_MS,
} from './constants';
import { Direction, GameModeId, GameState, GoldenFood, Point, ScorePopup } from './types';

function pointsEqual(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return OPPOSITE_DIRECTION[a] === b;
}

export function spawnFreeCell(
  gridSize: number,
  occupied: Point[],
  rng: () => number = Math.random
): Point | null {
  const taken = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!taken.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) {
    return null;
  }
  const idx = Math.floor(rng() * free.length);
  return free[Math.min(idx, free.length - 1)];
}

export function computeTickMs(mode: GameModeId, foodsEaten: number): number {
  const cfg = GAME_MODES[mode];
  const raw = cfg.baseTickMs - foodsEaten * cfg.speedStepMs;
  return Math.max(cfg.minTickMs, Math.round(raw));
}

export function computeComboMultiplier(streak: number): 1 | 2 | 3 {
  if (streak >= 3) return 3;
  if (streak === 2) return 2;
  return 1;
}

export function createInitialGameState(
  mode: GameModeId,
  gridSize: number = GRID_SIZE,
  rng: () => number = Math.random
): GameState {
  const midY = Math.floor(gridSize / 2);
  const startX = Math.floor(gridSize / 2) - 1;
  const snake: Point[] = [
    { x: startX, y: midY },
    { x: startX - 1, y: midY },
    { x: startX - 2, y: midY },
    { x: startX - 3, y: midY },
  ];
  const food = spawnFreeCell(gridSize, snake, rng) ?? { x: gridSize - 2, y: midY };

  return {
    mode,
    phase: 'ready',
    gridSize,
    snake,
    direction: 'RIGHT',
    inputQueue: [],
    food,
    goldenFood: null,
    score: 0,
    foodsEaten: 0,
    goldenEaten: 0,
    comboStreak: 0,
    comboMultiplier: 1,
    comboExpiresAt: 0,
    maxCombo: 1,
    tickMs: GAME_MODES[mode].baseTickMs,
    startedAt: null,
    elapsedMs: 0,
    popups: [],
    nextPopupId: 1,
    lastEvent: 'none',
    deathReason: null,
  };
}

/**
 * 2-step buffered input queue preventing rapid double-turn self-neck collisions.
 * Compares candidate direction against the last queued direction (or committed direction).
 */
export function enqueueDirection(
  state: GameState,
  candidate: Direction,
  now: number = Date.now()
): GameState {
  if (state.phase === 'gameover' || state.phase === 'paused') {
    return state;
  }

  let nextState = state;
  if (state.phase === 'ready') {
    // Allow immediate start in any non-reverse direction (snake initially faces RIGHT)
    if (isOppositeDirection(candidate, state.direction)) {
      return state;
    }
    nextState = {
      ...state,
      phase: 'playing',
      startedAt: now,
    };
  }

  const queue = nextState.inputQueue;
  const referenceDir = queue.length > 0 ? queue[queue.length - 1] : nextState.direction;

  // Reject identical direction or 180-degree self-neck reversal
  if (candidate === referenceDir || isOppositeDirection(candidate, referenceDir)) {
    return nextState;
  }

  if (queue.length < MAX_INPUT_QUEUE) {
    return {
      ...nextState,
      inputQueue: [...queue, candidate],
    };
  }

  // Queue is full (2 slots): replace 2nd slot only if valid against 1st slot
  const firstDir = queue[0];
  if (candidate !== firstDir && !isOppositeDirection(candidate, firstDir)) {
    return {
      ...nextState,
      inputQueue: [firstDir, candidate],
    };
  }

  return nextState;
}

export function stepGame(
  state: GameState,
  now: number = Date.now(),
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'playing') {
    return state;
  }

  const modeCfg = GAME_MODES[state.mode];

  // Pop next buffered direction if queued
  let direction = state.direction;
  let inputQueue = state.inputQueue;
  if (inputQueue.length > 0) {
    direction = inputQueue[0];
    inputQueue = inputQueue.slice(1);
  }

  const vec = DIRECTION_VECTORS[direction];
  const head = state.snake[0];
  let nextX = head.x + vec.x;
  let nextY = head.y + vec.y;

  // Wall collision vs Portal wrap-around
  if (modeCfg.wrapWalls) {
    nextX = (nextX + state.gridSize) % state.gridSize;
    nextY = (nextY + state.gridSize) % state.gridSize;
  } else if (nextX < 0 || nextX >= state.gridSize || nextY < 0 || nextY >= state.gridSize) {
    return {
      ...state,
      direction,
      inputQueue: [],
      phase: 'gameover',
      lastEvent: 'crashed',
      deathReason: 'wall',
      elapsedMs: state.startedAt ? now - state.startedAt : state.elapsedMs,
    };
  }

  const nextHead: Point = { x: nextX, y: nextY };

  // Expire timed golden food before checking collision
  let goldenFood: GoldenFood | null =
    state.goldenFood && now < state.goldenFood.expiresAt ? state.goldenFood : null;

  const ateNormal = pointsEqual(nextHead, state.food);
  const ateGolden = goldenFood !== null && pointsEqual(nextHead, goldenFood.position);
  const willGrow = ateNormal || ateGolden;

  // Pro snake rule: tail tip vacates on non-growing tick
  const bodyToCheck = willGrow ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((seg) => pointsEqual(seg, nextHead))) {
    return {
      ...state,
      direction,
      inputQueue: [],
      phase: 'gameover',
      lastEvent: 'crashed',
      deathReason: 'self',
      elapsedMs: state.startedAt ? now - state.startedAt : state.elapsedMs,
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willGrow) {
    nextSnake.pop();
  }

  // Filter expired floating popups
  const activePopups: ScorePopup[] = state.popups.filter((p) => now - p.createdAt < POPUP_DURATION_MS);

  // Combo decay check if nothing eaten this tick
  let comboStreak = state.comboStreak;
  let comboMultiplier = state.comboMultiplier;
  let comboExpiresAt = state.comboExpiresAt;
  if (!ateNormal && !ateGolden && comboExpiresAt > 0 && now >= comboExpiresAt) {
    comboStreak = 0;
    comboMultiplier = 1;
    comboExpiresAt = 0;
  }

  let score = state.score;
  let foodsEaten = state.foodsEaten;
  let goldenEaten = state.goldenEaten;
  let maxCombo = state.maxCombo;
  let food = state.food;
  let nextPopupId = state.nextPopupId;
  let lastEvent: GameState['lastEvent'] = 'none';

  if (ateNormal || ateGolden) {
    // Update combo chain
    if (comboExpiresAt > 0 && now <= comboExpiresAt) {
      comboStreak += 1;
    } else {
      comboStreak = 1;
    }
    comboMultiplier = computeComboMultiplier(comboStreak);
    comboExpiresAt = now + COMBO_WINDOW_MS;
    if (comboMultiplier > maxCombo) {
      maxCombo = comboMultiplier;
    }

    if (ateGolden) {
      const gained = Math.round(GOLDEN_FOOD_POINTS * modeCfg.scoreMultiplier * comboMultiplier);
      score += gained;
      goldenEaten += 1;
      goldenFood = null;
      lastEvent = 'ate-golden';
      activePopups.push({
        id: nextPopupId++,
        position: nextHead,
        text: comboMultiplier > 1 ? `+${gained} x${comboMultiplier}` : `+${gained}`,
        isGolden: true,
        createdAt: now,
      });
    } else if (ateNormal) {
      const gained = Math.round(NORMAL_FOOD_POINTS * modeCfg.scoreMultiplier * comboMultiplier);
      score += gained;
      foodsEaten += 1;
      lastEvent = 'ate-normal';
      activePopups.push({
        id: nextPopupId++,
        position: nextHead,
        text: comboMultiplier > 1 ? `+${gained} x${comboMultiplier}` : `+${gained}`,
        isGolden: false,
        createdAt: now,
      });

      const occupied = goldenFood ? [...nextSnake, goldenFood.position] : nextSnake;
      const newFood = spawnFreeCell(state.gridSize, occupied, rng);
      if (newFood === null) {
        // Perfect board clear!
        return {
          ...state,
          snake: nextSnake,
          direction,
          inputQueue: [],
          score,
          foodsEaten,
          goldenEaten,
          comboStreak,
          comboMultiplier,
          comboExpiresAt,
          maxCombo,
          goldenFood: null,
          popups: activePopups,
          nextPopupId,
          phase: 'gameover',
          lastEvent: 'ate-normal',
          deathReason: null,
          elapsedMs: state.startedAt ? now - state.startedAt : state.elapsedMs,
        };
      }
      food = newFood;

      // Spawn timed Golden Food every N normal foods if none currently active
      if (goldenFood === null && foodsEaten > 0 && foodsEaten % GOLDEN_SPAWN_EVERY_N_FOODS === 0) {
        const goldenPos = spawnFreeCell(state.gridSize, [...nextSnake, food], rng);
        if (goldenPos !== null) {
          goldenFood = {
            position: goldenPos,
            spawnedAt: now,
            expiresAt: now + GOLDEN_FOOD_DURATION_MS,
          };
        }
      }
    }
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    inputQueue,
    food,
    goldenFood,
    score,
    foodsEaten,
    goldenEaten,
    comboStreak,
    comboMultiplier,
    comboExpiresAt,
    maxCombo,
    tickMs: computeTickMs(state.mode, foodsEaten),
    elapsedMs: state.startedAt ? now - state.startedAt : state.elapsedMs,
    popups: activePopups,
    nextPopupId,
    lastEvent,
    deathReason: null,
  };
}
