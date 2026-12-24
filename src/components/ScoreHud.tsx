import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COMBO_WINDOW_MS, GAME_MODES, GOLDEN_FOOD_DURATION_MS } from '../engine/constants';
import { GameTheme } from '../engine/themes';
import { GameState } from '../engine/types';

interface ScoreHudProps {
  state: GameState;
  highScore: number;
  nowMs: number;
  theme: GameTheme;
  onPausePress: () => void;
  onBackPress: () => void;
}

export function ScoreHud({
  state,
  highScore,
  nowMs,
  theme,
  onPausePress,
  onBackPress,
}: ScoreHudProps) {
  const { colors, pixelated } = theme;
  const modeCfg = GAME_MODES[state.mode];

  const goldenRemainingMs = state.goldenFood
    ? Math.max(0, state.goldenFood.expiresAt - nowMs)
    : 0;
  const goldenRatio = Math.min(1, goldenRemainingMs / GOLDEN_FOOD_DURATION_MS);

  const comboRemainingMs =
    state.comboMultiplier > 1 && state.comboExpiresAt > nowMs
      ? state.comboExpiresAt - nowMs
      : 0;
  const comboRatio = Math.min(1, comboRemainingMs / COMBO_WINDOW_MS);

  const speedFactor = (modeCfg.baseTickMs / state.tickMs).toFixed(1);
  const displayBest = Math.max(highScore, state.score);

  return (
    <View style={styles.wrapper}>
      {/* Main Score Header */}
      <View
        style={[
          styles.topRow,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: pixelated ? 4 : 16,
          },
        ]}
      >
        <TouchableOpacity
          onPress={onBackPress}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
          activeOpacity={0.75}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.scoresCenter}>
          <View style={styles.scoreCol}>
            <Text style={[styles.scoreLabel, { color: colors.textMuted }]}>SKOR</Text>
            <Text style={[styles.scoreValue, { color: colors.text }]}>{state.score}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.scoreCol}>
            <Text style={[styles.scoreLabel, { color: colors.textMuted }]}>
              REKOR ({modeCfg.shortName.toUpperCase()})
            </Text>
            <View style={styles.bestRow}>
              <Ionicons name="trophy" size={13} color={colors.golden} />
              <Text style={[styles.bestValue, { color: colors.textSecondary }]}>
                {displayBest}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={onPausePress}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
          activeOpacity={0.75}
        >
          <Ionicons
            name={state.phase === 'paused' ? 'play' : 'pause'}
            size={18}
            color={colors.accent}
          />
        </TouchableOpacity>
      </View>

      {/* Fixed-height status bar: Combo + Golden Food 6s countdown */}
      <View style={styles.subStrip}>
        <View
          style={[
            styles.subPill,
            {
              backgroundColor: comboRemainingMs > 0 ? colors.accentSoft : colors.surface,
              borderColor: comboRemainingMs > 0 ? colors.combo : colors.border,
              borderRadius: pixelated ? 4 : 11,
            },
          ]}
        >
          {comboRemainingMs > 0 ? (
            <View style={styles.barContent}>
              <View style={styles.barLabelRow}>
                <Text style={[styles.comboText, { color: colors.combo }]}>
                  KOMBO x{state.comboMultiplier}
                </Text>
                <Text style={[styles.timerMini, { color: colors.textMuted }]}>
                  {(comboRemainingMs / 1000).toFixed(1)}s
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.surfaceElevated }]}>
                <View
                  style={[
                    styles.fill,
                    { width: `${Math.round(comboRatio * 100)}%`, backgroundColor: colors.combo },
                  ]}
                />
              </View>
            </View>
          ) : (
            <View style={styles.modeMetaRow}>
              <Ionicons name="speedometer-outline" size={14} color={colors.accent} />
              <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                {modeCfg.shortName} • {speedFactor}x
              </Text>
            </View>
          )}
        </View>

        <View
          style={[
            styles.subPill,
            {
              backgroundColor: goldenRemainingMs > 0 ? colors.surfaceElevated : colors.surface,
              borderColor: goldenRemainingMs > 0 ? colors.golden : colors.border,
              borderRadius: pixelated ? 4 : 11,
            },
          ]}
        >
          {goldenRemainingMs > 0 ? (
            <View style={styles.barContent}>
              <View style={styles.barLabelRow}>
                <Text style={[styles.goldenText, { color: colors.golden }]}>ALTIN +50</Text>
                <Text style={[styles.timerMini, { color: colors.golden }]}>
                  {(goldenRemainingMs / 1000).toFixed(1)}s
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.background }]}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.round(goldenRatio * 100)}%`,
                      backgroundColor: colors.golden,
                    },
                  ]}
                />
              </View>
            </View>
          ) : (
            <View style={styles.modeMetaRow}>
              <Ionicons name="sparkles-outline" size={13} color={colors.textMuted} />
              <Text style={[styles.metaLabel, { color: colors.textMuted }]}>
                Yem: {state.foodsEaten} • Altın: {state.goldenEaten}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 1,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoresCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  scoreCol: {
    alignItems: 'center',
    minWidth: 74,
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  bestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  bestValue: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    width: 1,
    height: 28,
  },
  subStrip: {
    flexDirection: 'row',
    gap: 8,
    height: 38,
  },
  subPill: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  barContent: {
    gap: 4,
  },
  barLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  comboText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  goldenText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  timerMini: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
  modeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  metaLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
