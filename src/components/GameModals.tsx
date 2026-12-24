import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { GAME_MODES } from '../engine/constants';
import { GameTheme } from '../engine/themes';
import { GameState } from '../engine/types';

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

interface PauseModalProps {
  visible: boolean;
  theme: GameTheme;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onExitMenu: () => void;
}

export function PauseModal({
  visible,
  theme,
  onResume,
  onRestart,
  onOpenSettings,
  onExitMenu,
}: PauseModalProps) {
  const { colors, pixelated } = theme;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: pixelated ? 6 : 22,
            },
          ]}
        >
          <View style={[styles.badgeIcon, { backgroundColor: colors.accentSoft }]}>
            <Ionicons name="pause" size={26} color={colors.accent} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Oyun Duraklatıldı</Text>

          <View style={styles.btnStack}>
            <TouchableOpacity
              onPress={onResume}
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.accent, borderRadius: pixelated ? 4 : 14 },
              ]}
              activeOpacity={0.85}
            >
              <Ionicons
                name="play"
                size={18}
                color={theme.id === 'oled-neon' ? '#04060B' : theme.id === 'retro-nokia' ? '#9BBC0F' : '#0B0B0F'}
              />
              <Text
                style={[
                  styles.primaryBtnText,
                  {
                    color:
                      theme.id === 'oled-neon'
                        ? '#04060B'
                        : theme.id === 'retro-nokia'
                        ? '#9BBC0F'
                        : '#0B0B0F',
                  },
                ]}
              >
                Devam Et
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onRestart}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: pixelated ? 4 : 14,
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={18} color={colors.text} />
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Yeniden Başlat</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onOpenSettings}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                  borderRadius: pixelated ? 4 : 14,
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons name="color-palette-outline" size={18} color={colors.text} />
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Ayarlar & Tema</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onExitMenu}
              style={[
                styles.ghostBtn,
                { borderColor: colors.border, borderRadius: pixelated ? 4 : 14 },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.ghostText, { color: colors.textSecondary }]}>Ana Menü</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface GameOverModalProps {
  visible: boolean;
  state: GameState;
  bestScore: number;
  isNewRecord: boolean;
  theme: GameTheme;
  onPlayAgain: () => void;
  onExitMenu: () => void;
}

export function GameOverModal({
  visible,
  state,
  bestScore,
  isNewRecord,
  theme,
  onPlayAgain,
  onExitMenu,
}: GameOverModalProps) {
  const { colors, pixelated } = theme;
  const modeCfg = GAME_MODES[state.mode];
  const reasonLabel =
    state.deathReason === 'wall'
      ? 'Duvara Çarptın'
      : state.deathReason === 'self'
      ? 'Kuyruğuna Çarptın'
      : 'Tahta Tamamlandı!';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: isNewRecord ? colors.golden : colors.border,
              borderRadius: pixelated ? 6 : 24,
            },
          ]}
        >
          {isNewRecord ? (
            <View style={[styles.recordBadge, { backgroundColor: colors.golden }]}>
              <Ionicons name="trophy" size={14} color="#0A0A0A" />
              <Text style={styles.recordBadgeText}>YENİ REKOR!</Text>
            </View>
          ) : (
            <View style={[styles.reasonBadge, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.reasonText, { color: colors.danger }]}>{reasonLabel}</Text>
            </View>
          )}

          <Text style={[styles.title, { color: colors.text }]}>Oyun Bitti</Text>
          <Text style={[styles.modeSub, { color: colors.textMuted }]}>{modeCfg.name} Modu</Text>

          <Text style={[styles.bigScore, { color: colors.accent }]}>{state.score}</Text>
          <Text style={[styles.bestHint, { color: colors.textSecondary }]}>
            En Yüksek: {Math.max(bestScore, state.score)}
          </Text>

          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.statVal, { color: colors.text }]}>{state.foodsEaten}</Text>
              <Text style={[styles.statLbl, { color: colors.textMuted }]}>Normal Yem</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.statVal, { color: colors.golden }]}>{state.goldenEaten}</Text>
              <Text style={[styles.statLbl, { color: colors.textMuted }]}>Altın Yem</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.statVal, { color: colors.combo }]}>x{state.maxCombo}</Text>
              <Text style={[styles.statLbl, { color: colors.textMuted }]}>Maks. Kombo</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[styles.statVal, { color: colors.text }]}>
                {formatElapsed(state.elapsedMs)}
              </Text>
              <Text style={[styles.statLbl, { color: colors.textMuted }]}>Süre</Text>
            </View>
          </View>

          <View style={styles.btnStack}>
            <TouchableOpacity
              onPress={onPlayAgain}
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.accent, borderRadius: pixelated ? 4 : 14 },
              ]}
              activeOpacity={0.85}
            >
              <Ionicons
                name="refresh"
                size={18}
                color={theme.id === 'oled-neon' ? '#04060B' : theme.id === 'retro-nokia' ? '#9BBC0F' : '#0B0B0F'}
              />
              <Text
                style={[
                  styles.primaryBtnText,
                  {
                    color:
                      theme.id === 'oled-neon'
                        ? '#04060B'
                        : theme.id === 'retro-nokia'
                        ? '#9BBC0F'
                        : '#0B0B0F',
                  },
                ]}
              >
                Tekrar Oyna
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onExitMenu}
              style={[
                styles.ghostBtn,
                { borderColor: colors.border, borderRadius: pixelated ? 4 : 14 },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.ghostText, { color: colors.textSecondary }]}>Ana Menüye Dön</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 350,
    borderWidth: 1.5,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  recordBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  recordBadgeText: {
    color: '#0A0A0A',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  reasonBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  reasonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  modeSub: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: -6,
  },
  bigScore: {
    fontSize: 48,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  bestHint: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: -6,
    marginBottom: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    width: '100%',
    marginBottom: 6,
  },
  statBox: {
    width: '48.5%',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
  },
  btnStack: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  primaryBtnText: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  ghostBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
  },
  ghostText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
