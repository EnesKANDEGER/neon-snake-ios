import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { GAME_MODE_LIST } from '../engine/constants';
import { GameTheme, interpolateHexColor } from '../engine/themes';
import { GameModeId, HighScores } from '../engine/types';
import { hapticTap } from '../storage/haptics';

interface MenuScreenProps {
  selectedMode: GameModeId;
  highScores: HighScores;
  theme: GameTheme;
  hapticsEnabled: boolean;
  onSelectMode: (mode: GameModeId) => void;
  onStartGame: (mode: GameModeId) => void;
  onOpenSettings: () => void;
}

export function MenuScreen({
  selectedMode,
  highScores,
  theme,
  hapticsEnabled,
  onSelectMode,
  onStartGame,
  onOpenSettings,
}: MenuScreenProps) {
  const { colors, pixelated } = theme;
  const previewSegments = [0, 1, 2, 3, 4, 5, 6];
  const ctaTextColor =
    theme.id === 'oled-neon' ? '#04060B' : theme.id === 'retro-nokia' ? '#9BBC0F' : '#0B0B0F';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={[styles.themeChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.themeDot, { backgroundColor: colors.snakeHead }]} />
            <Text style={[styles.themeChipText, { color: colors.textSecondary }]}>
              {theme.name}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              hapticTap(hapticsEnabled);
              onOpenSettings();
            }}
            style={[
              styles.settingsBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: pixelated ? 4 : 13,
              },
            ]}
            activeOpacity={0.75}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Hero Logo & Live Snake Preview */}
        <View style={styles.hero}>
          <View
            style={[
              styles.previewStage,
              {
                backgroundColor: colors.boardBg,
                borderColor: colors.boardBorder,
                borderRadius: pixelated ? 4 : 20,
              },
            ]}
          >
            <View style={styles.previewSnakeRow}>
              {previewSegments.map((idx) => {
                const isHead = idx === previewSegments.length - 1;
                const t = 1 - idx / (previewSegments.length - 1);
                const bg = isHead
                  ? colors.snakeHead
                  : t < 0.5
                  ? interpolateHexColor(colors.snakeHead, colors.snakeMid, t * 2)
                  : interpolateHexColor(colors.snakeMid, colors.snakeTail, (t - 0.5) * 2);
                const size = isHead ? 22 : Math.max(13, 21 - t * 8);
                return (
                  <View
                    key={idx}
                    style={{
                      width: size,
                      height: size,
                      borderRadius: pixelated ? 1 : size * 0.32,
                      backgroundColor: bg,
                      opacity: pixelated ? 1 : Math.max(0.72, 1 - t * 0.25),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isHead ? (
                      <View style={styles.miniEyes}>
                        <View style={[styles.miniEye, { backgroundColor: colors.snakeEyeBg }]} />
                        <View style={[styles.miniEye, { backgroundColor: colors.snakeEyeBg }]} />
                      </View>
                    ) : null}
                  </View>
                );
              })}
              <View style={{ width: 12 }} />
              <View
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: pixelated ? 1 : 8,
                  backgroundColor: colors.food,
                }}
              />
              <View style={{ width: 8 }} />
              <View
                style={{
                  width: 13,
                  height: 13,
                  borderRadius: pixelated ? 1 : 6.5,
                  backgroundColor: colors.golden,
                  transform: [{ rotate: '45deg' }],
                }}
              />
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>NEON SNAKE</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Kombo çarpanlı • Süreli altın yem • 2-adımlı akıllı kontrol
          </Text>
        </View>

        {/* Mode Selector */}
        <View style={styles.modesSection}>
          <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>OYUN MODU SEÇ</Text>
          {GAME_MODE_LIST.map((mode) => {
            const active = selectedMode === mode.id;
            const best = highScores[mode.id];
            return (
              <TouchableOpacity
                key={mode.id}
                onPress={() => {
                  hapticTap(hapticsEnabled);
                  onSelectMode(mode.id);
                }}
                activeOpacity={0.8}
                style={[
                  styles.modeCard,
                  {
                    backgroundColor: active ? colors.surfaceElevated : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                    borderRadius: pixelated ? 4 : 16,
                  },
                ]}
              >
                <View
                  style={[
                    styles.modeIconWrap,
                    {
                      backgroundColor: active ? colors.accentSoft : colors.background,
                      borderRadius: pixelated ? 3 : 12,
                    },
                  ]}
                >
                  <Ionicons
                    name={mode.accentIcon as keyof typeof Ionicons.glyphMap}
                    size={21}
                    color={active ? colors.accent : colors.textSecondary}
                  />
                </View>

                <View style={styles.modeBody}>
                  <View style={styles.modeTitleRow}>
                    <Text style={[styles.modeName, { color: colors.text }]}>{mode.name}</Text>
                    {mode.scoreMultiplier > 1 ? (
                      <View style={[styles.multPill, { backgroundColor: colors.accentSoft }]}>
                        <Text style={[styles.multText, { color: colors.accent }]}>
                          {mode.scoreMultiplier}x PUAN
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                    {mode.subtitle}
                  </Text>
                </View>

                <View style={styles.modeScoreBox}>
                  <Ionicons name="trophy-outline" size={13} color={colors.golden} />
                  <Text style={[styles.modeScoreVal, { color: colors.text }]}>{best}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Play CTA */}
        <TouchableOpacity
          onPress={() => {
            hapticTap(hapticsEnabled);
            onStartGame(selectedMode);
          }}
          activeOpacity={0.86}
          style={[
            styles.playBtn,
            {
              backgroundColor: colors.accent,
              borderRadius: pixelated ? 5 : 18,
              shadowColor: colors.accent,
              shadowOpacity: pixelated ? 0 : 0.42,
              shadowRadius: 16,
            },
          ]}
        >
          <Ionicons name="play" size={22} color={ctaTextColor} />
          <Text style={[styles.playBtnText, { color: ctaTextColor }]}>OYNA</Text>
        </TouchableOpacity>

        {/* Rules Legend */}
        <View
          style={[
            styles.legendCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: pixelated ? 4 : 15,
            },
          ]}
        >
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: colors.food }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              Normal Yem: +10 puan (hızlı kombo ile x2 / x3)
            </Text>
          </View>
          <View style={styles.legendRow}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: colors.golden, transform: [{ rotate: '45deg' }] },
              ]}
            />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>
              Altın Yem: 6 sn süreli, +50 puan (komboyla +150+)
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  themeDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  themeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  previewStage: {
    width: '100%',
    height: 76,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewSnakeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  miniEyes: {
    gap: 5,
    alignSelf: 'flex-end',
    marginRight: 3,
  },
  miniEye: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 2.2,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  modesSection: {
    gap: 10,
  },
  sectionHeader: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1,
    paddingLeft: 4,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderWidth: 1.5,
  },
  modeIconWrap: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBody: {
    flex: 1,
    gap: 3,
  },
  modeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  modeName: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  multPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  multText: {
    fontSize: 10,
    fontWeight: '800',
  },
  modeDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  modeScoreBox: {
    alignItems: 'center',
    gap: 2,
    minWidth: 42,
  },
  modeScoreVal: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  playBtnText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  legendCard: {
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12.5,
    fontWeight: '500',
    flex: 1,
  },
});
