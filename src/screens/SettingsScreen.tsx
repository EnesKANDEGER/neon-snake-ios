import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { GameTheme, THEME_LIST } from '../engine/themes';
import { HighScores, ThemeId, UserSettings } from '../engine/types';
import { hapticTap } from '../storage/haptics';

interface SettingsScreenProps {
  settings: UserSettings;
  highScores: HighScores;
  theme: GameTheme;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetScores: () => void;
  onClose: () => void;
}

export function SettingsScreen({
  settings,
  highScores,
  theme,
  onUpdateSettings,
  onResetScores,
  onClose,
}: SettingsScreenProps) {
  const { colors, pixelated } = theme;

  const confirmReset = () => {
    if (Platform.OS === 'web') {
      const g = globalThis as unknown as { confirm?: (msg: string) => boolean };
      if (g.confirm?.('Klasik, Portal ve Arcade modlarındaki tüm en yüksek skorlar silinecek. Emin misiniz?')) {
        onResetScores();
      }
      return;
    }
    Alert.alert(
      'Skorları Sıfırla',
      'Klasik, Portal ve Arcade modlarındaki tüm en yüksek skorlar silinecek. Emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sıfırla',
          style: 'destructive',
          onPress: onResetScores,
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => {
            hapticTap(settings.hapticsEnabled);
            onClose();
          }}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
        >
          <Ionicons name="chevron-back" size={21} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Ayarlar & Temalar</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Theme Selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>GÖRSEL TEMA</Text>
          {THEME_LIST.map((item) => {
            const active = settings.themeId === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => {
                  hapticTap(settings.hapticsEnabled);
                  onUpdateSettings({ themeId: item.id as ThemeId });
                }}
                activeOpacity={0.8}
                style={[
                  styles.themeCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                    borderRadius: pixelated ? 4 : 16,
                  },
                ]}
              >
                <View
                  style={[
                    styles.swatchBox,
                    {
                      backgroundColor: item.colors.boardBg,
                      borderColor: item.colors.boardBorder,
                      borderRadius: item.pixelated ? 2 : 11,
                    },
                  ]}
                >
                  <View style={styles.swatchRow}>
                    <View
                      style={[
                        styles.swatchSeg,
                        { backgroundColor: item.colors.snakeTail, borderRadius: item.pixelated ? 0 : 3 },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchSeg,
                        { backgroundColor: item.colors.snakeMid, borderRadius: item.pixelated ? 0 : 3 },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchSeg,
                        { backgroundColor: item.colors.snakeHead, borderRadius: item.pixelated ? 0 : 3 },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchFood,
                        { backgroundColor: item.colors.food, borderRadius: item.pixelated ? 0 : 4 },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.themeMeta}>
                  <Text style={[styles.themeName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.themeTagline, { color: colors.textSecondary }]}>
                    {item.tagline}
                  </Text>
                </View>

                <Ionicons
                  name={active ? 'checkmark-circle' : 'ellipse-outline'}
                  size={23}
                  color={active ? colors.accent : colors.textMuted}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Controls & Haptics */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>KONTROL & HİSSİYAT</Text>
          <View
            style={[
              styles.cardGroup,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: pixelated ? 4 : 16,
              },
            ]}
          >
            <View style={styles.toggleRow}>
              <View style={styles.toggleMeta}>
                <Text style={[styles.toggleTitle, { color: colors.text }]}>Ekran Altı D-Pad</Text>
                <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>
                  Kaydırma (swipe) hareketine ek olarak ergonomik yön tuşları göster
                </Text>
              </View>
              <Switch
                value={settings.showDPad}
                onValueChange={(val) => {
                  hapticTap(settings.hapticsEnabled);
                  onUpdateSettings({ showDPad: val });
                }}
                trackColor={{ false: colors.surfaceElevated, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.sep, { backgroundColor: colors.border }]} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleMeta}>
                <Text style={[styles.toggleTitle, { color: colors.text }]}>
                  iOS Haptic Titreşim
                </Text>
                <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>
                  Yemde hafif, altın yemde orta, çarpışmada ağır titreşim geri bildirimi
                </Text>
              </View>
              <Switch
                value={settings.hapticsEnabled}
                onValueChange={(val) => {
                  onUpdateSettings({ hapticsEnabled: val });
                  if (val) hapticTap(true);
                }}
                trackColor={{ false: colors.surfaceElevated, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* High Score Summary & Reset */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>EN YÜKSEK SKORLAR</Text>
          <View
            style={[
              styles.cardGroup,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: pixelated ? 4 : 16,
              },
            ]}
          >
            <View style={styles.scoresRow}>
              <View style={styles.scoreItem}>
                <Text style={[styles.scoreVal, { color: colors.text }]}>{highScores.classic}</Text>
                <Text style={[styles.scoreLbl, { color: colors.textMuted }]}>Klasik</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={[styles.scoreVal, { color: colors.text }]}>{highScores.portal}</Text>
                <Text style={[styles.scoreLbl, { color: colors.textMuted }]}>Portal</Text>
              </View>
              <View style={styles.scoreItem}>
                <Text style={[styles.scoreVal, { color: colors.text }]}>{highScores.arcade}</Text>
                <Text style={[styles.scoreLbl, { color: colors.textMuted }]}>Arcade</Text>
              </View>
            </View>

            <View style={[styles.sep, { backgroundColor: colors.border }]} />

            <TouchableOpacity onPress={confirmReset} style={styles.resetBtn} activeOpacity={0.75}>
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
              <Text style={[styles.resetText, { color: colors.danger }]}>
                Tüm Rekorları Sıfırla
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  content: {
    padding: 16,
    gap: 20,
    paddingBottom: 40,
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1,
    paddingLeft: 4,
  },
  themeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1.5,
  },
  swatchBox: {
    width: 58,
    height: 44,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  swatchSeg: {
    width: 9,
    height: 9,
  },
  swatchFood: {
    width: 8,
    height: 8,
    marginLeft: 3,
  },
  themeMeta: {
    flex: 1,
    gap: 2,
  },
  themeName: {
    fontSize: 15,
    fontWeight: '800',
  },
  themeTagline: {
    fontSize: 12,
    lineHeight: 16,
  },
  cardGroup: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
  },
  toggleMeta: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  toggleDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  sep: {
    height: 1,
    marginHorizontal: 14,
  },
  scoresRow: {
    flexDirection: 'row',
    paddingVertical: 14,
  },
  scoreItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  scoreVal: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  scoreLbl: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
