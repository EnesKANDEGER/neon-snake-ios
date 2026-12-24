import React from 'react';
import { Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { GameTheme } from '../engine/themes';
import { Direction } from '../engine/types';

interface DPadControlsProps {
  theme: GameTheme;
  onDirection: (dir: Direction) => void;
}

export function DPadControls({ theme, onDirection }: DPadControlsProps) {
  const { colors, pixelated } = theme;
  const radius = pixelated ? 5 : 16;

  const webBtnLock =
    Platform.OS === 'web'
      ? ({
          touchAction: 'manipulation',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        } as unknown as ViewStyle)
      : undefined;

  const renderBtn = (dir: Direction, icon: keyof typeof Ionicons.glyphMap) => (
    <Pressable
      onPressIn={() => onDirection(dir)}
      style={({ pressed }) => [
        styles.btn,
        webBtnLock,
        {
          borderRadius: radius,
          backgroundColor: pressed ? colors.accentSoft : colors.dpadBg,
          borderColor: pressed ? colors.accent : colors.dpadBorder,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
      ]}
    >
      <Ionicons name={icon} size={26} color={colors.dpadIcon} />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.row}>{renderBtn('UP', 'chevron-up')}</View>
      <View style={styles.middleRow}>
        {renderBtn('LEFT', 'chevron-back')}
        <View style={[styles.centerDot, { backgroundColor: colors.border }]} />
        {renderBtn('RIGHT', 'chevron-forward')}
      </View>
      <View style={styles.row}>{renderBtn('DOWN', 'chevron-down')}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  btn: {
    width: 68,
    height: 52,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    opacity: 0.45,
  },
});
