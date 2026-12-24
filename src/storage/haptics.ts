import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

function canHaptic(enabled: boolean): boolean {
  return enabled && Platform.OS !== 'web';
}

export function hapticEatNormal(enabled: boolean): void {
  if (!canHaptic(enabled)) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function hapticEatGolden(enabled: boolean): void {
  if (!canHaptic(enabled)) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

export function hapticCrash(enabled: boolean): void {
  if (!canHaptic(enabled)) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
}

export function hapticTap(enabled: boolean): void {
  if (!canHaptic(enabled)) return;
  Haptics.selectionAsync().catch(() => {});
}
