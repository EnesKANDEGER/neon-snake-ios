import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DPadControls } from '../components/DPadControls';
import { GameBoard } from '../components/GameBoard';
import { GameOverModal, PauseModal } from '../components/GameModals';
import { ScoreHud } from '../components/ScoreHud';
import { createInitialGameState, enqueueDirection, stepGame } from '../engine/gameEngine';
import { GameTheme } from '../engine/themes';
import { Direction, GameModeId, GameState, UserSettings } from '../engine/types';
import { hapticCrash, hapticEatGolden, hapticEatNormal, hapticTap } from '../storage/haptics';

interface GameScreenProps {
  mode: GameModeId;
  highScore: number;
  theme: GameTheme;
  settings: UserSettings;
  onScoreCommit: (mode: GameModeId, score: number) => Promise<void>;
  onOpenSettings: () => void;
  onExitMenu: () => void;
}

export function GameScreen({
  mode,
  highScore,
  theme,
  settings,
  onScoreCommit,
  onOpenSettings,
  onExitMenu,
}: GameScreenProps) {
  const { width, height } = useWindowDimensions();

  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState(mode));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isNewRecord, setIsNewRecord] = useState(false);

  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const highScoreRef = useRef(highScore);
  highScoreRef.current = highScore;

  const hapticsRef = useRef(settings.hapticsEnabled);
  hapticsRef.current = settings.hapticsEnabled;

  const lastTickAtRef = useRef<number>(Date.now());
  const pausedAtRef = useRef<number | null>(null);
  const committedGameOverRef = useRef<boolean>(false);

  // Compute optimal square board size for all iPhone screen sizes
  const reservedVertical = settings.showDPad ? 340 : 210;
  const maxBoardWidth = Math.min(width - 28, 430);
  const maxBoardHeight = Math.max(240, height - reservedVertical);
  const rawBoardSize = Math.min(maxBoardWidth, maxBoardHeight);
  // Snap to exact multiple of gridSize for pixel-sharp cell alignment
  const boardSize = Math.floor(rawBoardSize / gameState.gridSize) * gameState.gridSize;

  const resetGame = useCallback(() => {
    const fresh = createInitialGameState(mode);
    stateRef.current = fresh;
    committedGameOverRef.current = false;
    pausedAtRef.current = null;
    lastTickAtRef.current = Date.now();
    setIsNewRecord(false);
    setNowMs(Date.now());
    setGameState(fresh);
  }, [mode]);

  const pauseGame = useCallback(() => {
    setGameState((prev) => {
      if (prev.phase !== 'playing') return prev;
      pausedAtRef.current = Date.now();
      return { ...prev, phase: 'paused' };
    });
  }, []);

  const resumeGame = useCallback(() => {
    setGameState((prev) => {
      if (prev.phase !== 'paused') return prev;
      const now = Date.now();
      const pausedDelta = pausedAtRef.current ? Math.max(0, now - pausedAtRef.current) : 0;
      pausedAtRef.current = null;
      lastTickAtRef.current = now;
      return {
        ...prev,
        phase: 'playing',
        startedAt: prev.startedAt ? prev.startedAt + pausedDelta : prev.startedAt,
        comboExpiresAt: prev.comboExpiresAt > 0 ? prev.comboExpiresAt + pausedDelta : 0,
        goldenFood: prev.goldenFood
          ? {
              ...prev.goldenFood,
              spawnedAt: prev.goldenFood.spawnedAt + pausedDelta,
              expiresAt: prev.goldenFood.expiresAt + pausedDelta,
            }
          : null,
      };
    });
  }, []);

  // Auto-pause when iOS puts app into background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState !== 'active' && stateRef.current.phase === 'playing') {
        pauseGame();
      }
    });
    return () => sub.remove();
  }, [pauseGame]);

  // High-precision requestAnimationFrame loop with drift compensation
  useEffect(() => {
    let rafId = 0;
    let lastHudSync = 0;

    const frame = () => {
      const current = stateRef.current;
      const now = Date.now();

      if (current.phase === 'playing') {
        if (now - lastTickAtRef.current >= current.tickMs) {
          lastTickAtRef.current = now;
          const next = stepGame(current, now);
          stateRef.current = next;
          setGameState(next);
          setNowMs(now);

          if (next.lastEvent === 'ate-normal') {
            hapticEatNormal(hapticsRef.current);
          } else if (next.lastEvent === 'ate-golden') {
            hapticEatGolden(hapticsRef.current);
          } else if (next.lastEvent === 'crashed') {
            hapticCrash(hapticsRef.current);
          }

          if (next.phase === 'gameover' && !committedGameOverRef.current) {
            committedGameOverRef.current = true;
            if (next.score > highScoreRef.current) {
              setIsNewRecord(true);
            }
            onScoreCommit(next.mode, next.score).catch(() => {});
          }
        } else if (
          (current.goldenFood !== null || current.comboMultiplier > 1) &&
          now - lastHudSync >= 50
        ) {
          // Smooth 20Hz progress bar refresh for golden food 6s timer & combo bar
          lastHudSync = now;
          setNowMs(now);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [onScoreCommit]);

  const handleDirection = useCallback((dir: Direction) => {
    setGameState((prev) => {
      const now = Date.now();
      const updated = enqueueDirection(prev, dir, now);
      if (prev.phase === 'ready' && updated.phase === 'playing') {
        lastTickAtRef.current = now;
      }
      if (updated !== prev && updated.inputQueue.length !== prev.inputQueue.length) {
        hapticTap(hapticsRef.current);
      }
      stateRef.current = updated;
      return updated;
    });
  }, []);

  const handlePauseToggle = () => {
    hapticTap(settings.hapticsEnabled);
    if (gameState.phase === 'playing') {
      pauseGame();
    } else if (gameState.phase === 'paused') {
      resumeGame();
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <View style={styles.container}>
        <ScoreHud
          state={gameState}
          highScore={highScore}
          nowMs={nowMs}
          theme={theme}
          onPausePress={handlePauseToggle}
          onBackPress={() => {
            hapticTap(settings.hapticsEnabled);
            onExitMenu();
          }}
        />

        <View style={styles.boardWrap}>
          <GameBoard
            state={gameState}
            theme={theme}
            boardSize={boardSize}
            onDirection={handleDirection}
          />
        </View>

        {settings.showDPad ? (
          <View style={styles.dpadWrap}>
            <DPadControls theme={theme} onDirection={handleDirection} />
          </View>
        ) : (
          <View style={styles.swipeHintWrap}>
            <Text style={[styles.swipeHint, { color: theme.colors.textMuted }]}>
              Yön değiştirmek için ekranda kaydır • Ayarlardan D-Pad açılabilir
            </Text>
          </View>
        )}
      </View>

      <PauseModal
        visible={gameState.phase === 'paused'}
        theme={theme}
        onResume={() => {
          hapticTap(settings.hapticsEnabled);
          resumeGame();
        }}
        onRestart={() => {
          hapticTap(settings.hapticsEnabled);
          resetGame();
        }}
        onOpenSettings={() => {
          hapticTap(settings.hapticsEnabled);
          onOpenSettings();
        }}
        onExitMenu={() => {
          hapticTap(settings.hapticsEnabled);
          onExitMenu();
        }}
      />

      <GameOverModal
        visible={gameState.phase === 'gameover'}
        state={gameState}
        bestScore={highScore}
        isNewRecord={isNewRecord}
        theme={theme}
        onPlayAgain={() => {
          hapticTap(settings.hapticsEnabled);
          resetGame();
        }}
        onExitMenu={() => {
          hapticTap(settings.hapticsEnabled);
          onExitMenu();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 14,
    gap: 10,
  },
  boardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadWrap: {
    paddingTop: 4,
    paddingBottom: 2,
  },
  swipeHintWrap: {
    paddingVertical: 10,
  },
  swipeHint: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
