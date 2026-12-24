import { Direction, GameModeConfig, GameModeId, Point } from './types';

export const GRID_SIZE = 18;
export const MAX_INPUT_QUEUE = 2;

export const NORMAL_FOOD_POINTS = 10;
export const GOLDEN_FOOD_POINTS = 50;
export const GOLDEN_FOOD_DURATION_MS = 6000;
export const GOLDEN_SPAWN_EVERY_N_FOODS = 4;

export const COMBO_WINDOW_MS = 3800;
export const POPUP_DURATION_MS = 750;

export const DIRECTION_VECTORS: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

export const GAME_MODES: Record<GameModeId, GameModeConfig> = {
  classic: {
    id: 'classic',
    name: 'Klasik',
    shortName: 'Klasik',
    subtitle: 'Duvarlara çarpma, skor arttıkça hız dengeli yükselir',
    wrapWalls: false,
    baseTickMs: 145,
    minTickMs: 70,
    speedStepMs: 3.2,
    scoreMultiplier: 1,
    accentIcon: 'trophy-outline',
  },
  portal: {
    id: 'portal',
    name: 'Sonsuz / Portal',
    shortName: 'Portal',
    subtitle: 'Duvarlardan geçip karşı kenardan çık, sadece kendine dikkat et',
    wrapWalls: true,
    baseTickMs: 140,
    minTickMs: 68,
    speedStepMs: 2.8,
    scoreMultiplier: 1,
    accentIcon: 'infinite-outline',
  },
  arcade: {
    id: 'arcade',
    name: 'Hız / Arcade',
    shortName: 'Arcade',
    subtitle: 'Agresif hızlanma ve 1.5x puan çarpanıyla adrenalin',
    wrapWalls: false,
    baseTickMs: 112,
    minTickMs: 54,
    speedStepMs: 4.8,
    scoreMultiplier: 1.5,
    accentIcon: 'flash-outline',
  },
};

export const GAME_MODE_LIST: GameModeConfig[] = [
  GAME_MODES.classic,
  GAME_MODES.portal,
  GAME_MODES.arcade,
];
