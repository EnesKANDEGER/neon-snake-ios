import AsyncStorage from '@react-native-async-storage/async-storage';

import { GameModeId, HighScores, UserSettings } from '../engine/types';

const KEY_HIGH_SCORES = '@neon_snake_high_scores_v1';
const KEY_SETTINGS = '@neon_snake_settings_v1';

export const DEFAULT_HIGH_SCORES: HighScores = {
  classic: 0,
  portal: 0,
  arcade: 0,
};

export const DEFAULT_SETTINGS: UserSettings = {
  themeId: 'oled-neon',
  showDPad: true,
  hapticsEnabled: true,
  lastMode: 'classic',
};

export async function loadHighScores(): Promise<HighScores> {
  try {
    const raw = await AsyncStorage.getItem(KEY_HIGH_SCORES);
    if (!raw) return { ...DEFAULT_HIGH_SCORES };
    const parsed = JSON.parse(raw) as Partial<HighScores>;
    return {
      classic: typeof parsed.classic === 'number' ? parsed.classic : 0,
      portal: typeof parsed.portal === 'number' ? parsed.portal : 0,
      arcade: typeof parsed.arcade === 'number' ? parsed.arcade : 0,
    };
  } catch {
    return { ...DEFAULT_HIGH_SCORES };
  }
}

export async function saveHighScore(mode: GameModeId, score: number): Promise<HighScores> {
  const current = await loadHighScores();
  if (score <= current[mode]) {
    return current;
  }
  const updated: HighScores = { ...current, [mode]: score };
  try {
    await AsyncStorage.setItem(KEY_HIGH_SCORES, JSON.stringify(updated));
  } catch {
    // Ignore storage write errors gracefully
  }
  return updated;
}

export async function resetHighScores(): Promise<HighScores> {
  const fresh = { ...DEFAULT_HIGH_SCORES };
  try {
    await AsyncStorage.setItem(KEY_HIGH_SCORES, JSON.stringify(fresh));
  } catch {
    // Ignore
  }
  return fresh;
}

export async function loadSettings(): Promise<UserSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEY_SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      themeId:
        parsed.themeId === 'oled-neon' ||
        parsed.themeId === 'retro-nokia' ||
        parsed.themeId === 'minimal-apple'
          ? parsed.themeId
          : DEFAULT_SETTINGS.themeId,
      showDPad: typeof parsed.showDPad === 'boolean' ? parsed.showDPad : DEFAULT_SETTINGS.showDPad,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_SETTINGS.hapticsEnabled,
      lastMode:
        parsed.lastMode === 'classic' ||
        parsed.lastMode === 'portal' ||
        parsed.lastMode === 'arcade'
          ? parsed.lastMode
          : DEFAULT_SETTINGS.lastMode,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
