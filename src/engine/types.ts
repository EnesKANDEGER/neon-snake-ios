export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GameModeId = 'classic' | 'portal' | 'arcade';

export type ThemeId = 'oled-neon' | 'retro-nokia' | 'minimal-apple';

export type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';

export interface Point {
  x: number;
  y: number;
}

export interface GoldenFood {
  position: Point;
  spawnedAt: number;
  expiresAt: number;
}

export interface ScorePopup {
  id: number;
  position: Point;
  text: string;
  isGolden: boolean;
  createdAt: number;
}

export type TickEventType = 'none' | 'ate-normal' | 'ate-golden' | 'crashed';

export interface GameModeConfig {
  id: GameModeId;
  name: string;
  shortName: string;
  subtitle: string;
  wrapWalls: boolean;
  baseTickMs: number;
  minTickMs: number;
  speedStepMs: number;
  scoreMultiplier: number;
  accentIcon: string;
}

export interface GameState {
  mode: GameModeId;
  phase: GamePhase;
  gridSize: number;
  snake: Point[];
  direction: Direction;
  inputQueue: Direction[];
  food: Point;
  goldenFood: GoldenFood | null;
  score: number;
  foodsEaten: number;
  goldenEaten: number;
  comboStreak: number;
  comboMultiplier: 1 | 2 | 3;
  comboExpiresAt: number;
  maxCombo: number;
  tickMs: number;
  startedAt: number | null;
  elapsedMs: number;
  popups: ScorePopup[];
  nextPopupId: number;
  lastEvent: TickEventType;
  deathReason: 'wall' | 'self' | null;
}

export interface HighScores {
  classic: number;
  portal: number;
  arcade: number;
}

export interface UserSettings {
  themeId: ThemeId;
  showDPad: boolean;
  hapticsEnabled: boolean;
  lastMode: GameModeId;
}
