import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { THEMES } from './src/engine/themes';
import { GameModeId, HighScores, UserSettings } from './src/engine/types';
import { GameScreen } from './src/screens/GameScreen';
import { MenuScreen } from './src/screens/MenuScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import {
  DEFAULT_HIGH_SCORES,
  DEFAULT_SETTINGS,
  loadHighScores,
  loadSettings,
  resetHighScores,
  saveHighScore,
  saveSettings,
} from './src/storage/gameStorage';

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeMode, setActiveMode] = useState<GameModeId>('classic');
  const [highScores, setHighScores] = useState<HighScores>(DEFAULT_HIGH_SCORES);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadHighScores(), loadSettings()]).then(([scores, storedSettings]) => {
      if (!mounted) return;
      setHighScores(scores);
      setSettings(storedSettings);
      setActiveMode(storedSettings.lastMode);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const theme = THEMES[settings.themeId];

  const handleUpdateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next: UserSettings = { ...prev, ...patch };
      saveSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const handleSelectMode = useCallback(
    (mode: GameModeId) => {
      setActiveMode(mode);
      handleUpdateSettings({ lastMode: mode });
    },
    [handleUpdateSettings]
  );

  const handleStartGame = useCallback(
    (mode: GameModeId) => {
      setActiveMode(mode);
      handleUpdateSettings({ lastMode: mode });
      setScreen('game');
    },
    [handleUpdateSettings]
  );

  const handleScoreCommit = useCallback(async (mode: GameModeId, score: number) => {
    const updated = await saveHighScore(mode, score);
    setHighScores(updated);
  }, []);

  const handleResetScores = useCallback(async () => {
    const fresh = await resetHighScores();
    setHighScores(fresh);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={theme.statusBarStyle} />
      <View style={styles.root}>
        {screen === 'menu' ? (
          <MenuScreen
            selectedMode={activeMode}
            highScores={highScores}
            theme={theme}
            hapticsEnabled={settings.hapticsEnabled}
            onSelectMode={handleSelectMode}
            onStartGame={handleStartGame}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : (
          <GameScreen
            mode={activeMode}
            highScore={highScores[activeMode]}
            theme={theme}
            settings={settings}
            onScoreCommit={handleScoreCommit}
            onOpenSettings={() => setSettingsOpen(true)}
            onExitMenu={() => setScreen('menu')}
          />
        )}

        {settingsOpen ? (
          <View style={StyleSheet.absoluteFill}>
            <SettingsScreen
              settings={settings}
              highScores={highScores}
              theme={theme}
              onUpdateSettings={handleUpdateSettings}
              onResetScores={handleResetScores}
              onClose={() => setSettingsOpen(false)}
            />
          </View>
        ) : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
