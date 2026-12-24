import { ThemeId } from './types';

export interface GameTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  statusBarStyle: 'light' | 'dark';
  pixelated: boolean;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    border: string;
    boardBg: string;
    boardBorder: string;
    gridLine: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    accent: string;
    accentSoft: string;
    snakeHead: string;
    snakeMid: string;
    snakeTail: string;
    snakeEyeBg: string;
    snakeEyePupil: string;
    food: string;
    foodGlow: string;
    golden: string;
    goldenGlow: string;
    combo: string;
    danger: string;
    dpadBg: string;
    dpadBorder: string;
    dpadIcon: string;
  };
}

export const THEMES: Record<ThemeId, GameTheme> = {
  'oled-neon': {
    id: 'oled-neon',
    name: 'OLED Neon',
    tagline: 'Saf siyah OLED zemin, canlı siber parıltı',
    statusBarStyle: 'light',
    pixelated: false,
    colors: {
      background: '#000000',
      surface: '#0C0E14',
      surfaceElevated: '#151924',
      border: '#1F2636',
      boardBg: '#04060B',
      boardBorder: '#00F5D4',
      gridLine: 'rgba(0, 245, 212, 0.06)',
      text: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textMuted: '#64748B',
      accent: '#00F5D4',
      accentSoft: 'rgba(0, 245, 212, 0.14)',
      snakeHead: '#00F5D4',
      snakeMid: '#00BBF9',
      snakeTail: '#9B5DE5',
      snakeEyeBg: '#050811',
      snakeEyePupil: '#FFFFFF',
      food: '#FF2E93',
      foodGlow: 'rgba(255, 46, 147, 0.5)',
      golden: '#FFD60A',
      goldenGlow: 'rgba(255, 214, 10, 0.65)',
      combo: '#F72585',
      danger: '#FF4D6D',
      dpadBg: '#101521',
      dpadBorder: '#243047',
      dpadIcon: '#00F5D4',
    },
  },
  'retro-nokia': {
    id: 'retro-nokia',
    name: 'Retro Nokia 3310',
    tagline: 'Klasik yeşil LCD piksel ekran nostaljisi',
    statusBarStyle: 'dark',
    pixelated: true,
    colors: {
      background: '#8BAC0F',
      surface: '#9BBC0F',
      surfaceElevated: '#A6C616',
      border: '#306230',
      boardBg: '#9BBC0F',
      boardBorder: '#0F380F',
      gridLine: 'rgba(15, 56, 15, 0.10)',
      text: '#0F380F',
      textSecondary: '#1B4D1B',
      textMuted: '#306230',
      accent: '#0F380F',
      accentSoft: 'rgba(15, 56, 15, 0.16)',
      snakeHead: '#0F380F',
      snakeMid: '#1C4A1C',
      snakeTail: '#306230',
      snakeEyeBg: '#9BBC0F',
      snakeEyePupil: '#0F380F',
      food: '#0F380F',
      foodGlow: 'rgba(15, 56, 15, 0.25)',
      golden: '#0F380F',
      goldenGlow: 'rgba(15, 56, 15, 0.4)',
      combo: '#0F380F',
      danger: '#0F380F',
      dpadBg: '#8BAC0F',
      dpadBorder: '#0F380F',
      dpadIcon: '#0F380F',
    },
  },
  'minimal-apple': {
    id: 'minimal-apple',
    name: 'Minimal Apple Dark',
    tagline: 'Zarif iOS karanlık mod ve yumuşak renk geçişleri',
    statusBarStyle: 'light',
    pixelated: false,
    colors: {
      background: '#0B0B0F',
      surface: '#1C1C1E',
      surfaceElevated: '#2C2C2E',
      border: '#38383A',
      boardBg: '#141417',
      boardBorder: '#3A3A3C',
      gridLine: 'rgba(255, 255, 255, 0.045)',
      text: '#F2F2F7',
      textSecondary: '#D1D1D6',
      textMuted: '#8E8E93',
      accent: '#30D158',
      accentSoft: 'rgba(48, 209, 88, 0.16)',
      snakeHead: '#30D158',
      snakeMid: '#34C759',
      snakeTail: '#1B7A37',
      snakeEyeBg: '#FFFFFF',
      snakeEyePupil: '#0B0B0F',
      food: '#FF453A',
      foodGlow: 'rgba(255, 69, 58, 0.35)',
      golden: '#FFD60A',
      goldenGlow: 'rgba(255, 214, 10, 0.45)',
      combo: '#0A84FF',
      danger: '#FF453A',
      dpadBg: '#1C1C1E',
      dpadBorder: '#38383A',
      dpadIcon: '#F2F2F7',
    },
  },
};

export const THEME_LIST: GameTheme[] = [
  THEMES['oled-neon'],
  THEMES['retro-nokia'],
  THEMES['minimal-apple'],
];

/** Linearly interpolate between two #RRGGBB hex colors. */
export function interpolateHexColor(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.replace('#', ''), 16);
  const b = parseInt(hexB.replace('#', ''), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const bl = Math.round(ab + (bb - ab) * clamped);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}
