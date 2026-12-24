import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { GameTheme, interpolateHexColor } from '../engine/themes';
import { Direction, GameState } from '../engine/types';

interface GameBoardProps {
  state: GameState;
  theme: GameTheme;
  boardSize: number;
  onDirection: (dir: Direction) => void;
}

const SWIPE_THRESHOLD = 18;

export function GameBoard({ state, theme, boardSize, onDirection }: GameBoardProps) {
  const onDirectionRef = useRef(onDirection);
  onDirectionRef.current = onDirection;
  const boardRef = useRef<React.ComponentRef<typeof View> | null>(null);

  // Prevent iOS Safari pull-to-refresh / rubber-band scroll while swiping on the board,
  // and enable optional keyboard arrow/WASD controls on web.
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const node = boardRef.current as unknown as {
      addEventListener?: (type: string, fn: (e: Event) => void, opts?: AddEventListenerOptions) => void;
      removeEventListener?: (type: string, fn: (e: Event) => void) => void;
    } | null;

    const preventTouchScroll = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    node?.addEventListener?.('touchmove', preventTouchScroll, { passive: false });

    const g = globalThis as unknown as {
      addEventListener?: (type: string, fn: (e: { key: string; preventDefault: () => void }) => void) => void;
      removeEventListener?: (type: string, fn: (e: { key: string; preventDefault: () => void }) => void) => void;
    };
    const handleKeyDown = (e: { key: string; preventDefault: () => void }) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          onDirectionRef.current('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          onDirectionRef.current('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          onDirectionRef.current('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          onDirectionRef.current('RIGHT');
          break;
      }
    };
    g.addEventListener?.('keydown', handleKeyDown);

    return () => {
      node?.removeEventListener?.('touchmove', preventTouchScroll);
      g.removeEventListener?.('keydown', handleKeyDown);
    };
  }, []);

  // Pulse animation for normal & golden food
  const pulseAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 520, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 520, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  // Continuous-drag swipe recognizer: fires immediately upon crossing threshold
  // and resets anchor so rapid L-turns work inside a single finger gesture.
  const anchorRef = useRef({ dx: 0, dy: 0 });
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 6 || Math.abs(gesture.dy) > 6,
        onPanResponderGrant: () => {
          anchorRef.current = { dx: 0, dy: 0 };
        },
        onPanResponderMove: (_, gesture) => {
          const deltaX = gesture.dx - anchorRef.current.dx;
          const deltaY = gesture.dy - anchorRef.current.dy;
          const absX = Math.abs(deltaX);
          const absY = Math.abs(deltaY);

          if (absX < SWIPE_THRESHOLD && absY < SWIPE_THRESHOLD) {
            return;
          }

          if (absX >= absY) {
            onDirectionRef.current(deltaX > 0 ? 'RIGHT' : 'LEFT');
          } else {
            onDirectionRef.current(deltaY > 0 ? 'DOWN' : 'UP');
          }
          anchorRef.current = { dx: gesture.dx, dy: gesture.dy };
        },
      }),
    []
  );

  const cellSize = boardSize / state.gridSize;
  const { colors, pixelated } = theme;
  const gridIndices = useMemo(
    () => Array.from({ length: state.gridSize - 1 }, (_, i) => i + 1),
    [state.gridSize]
  );

  const goldenScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1.12],
  });
  const foodScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.06],
  });

  const renderHeadEyes = () => {
    const eyeSize = Math.max(3.4, cellSize * 0.22);
    const pupilSize = Math.max(1.8, eyeSize * 0.52);
    const insetEdge = cellSize * 0.16;
    const insetSide = cellSize * 0.17;

    let posA: object;
    let posB: object;
    let pupilShift: object;

    switch (state.direction) {
      case 'RIGHT':
        posA = { right: insetEdge, top: insetSide };
        posB = { right: insetEdge, bottom: insetSide };
        pupilShift = { transform: [{ translateX: pupilSize * 0.28 }] };
        break;
      case 'LEFT':
        posA = { left: insetEdge, top: insetSide };
        posB = { left: insetEdge, bottom: insetSide };
        pupilShift = { transform: [{ translateX: -pupilSize * 0.28 }] };
        break;
      case 'UP':
        posA = { top: insetEdge, left: insetSide };
        posB = { top: insetEdge, right: insetSide };
        pupilShift = { transform: [{ translateY: -pupilSize * 0.28 }] };
        break;
      case 'DOWN':
      default:
        posA = { bottom: insetEdge, left: insetSide };
        posB = { bottom: insetEdge, right: insetSide };
        pupilShift = { transform: [{ translateY: pupilSize * 0.28 }] };
        break;
    }

    return (
      <>
        {[posA, posB].map((pos, i) => (
          <View
            key={i}
            style={[
              styles.eye,
              pos,
              {
                width: eyeSize,
                height: eyeSize,
                borderRadius: pixelated ? 0 : eyeSize / 2,
                backgroundColor: colors.snakeEyeBg,
              },
            ]}
          >
            <View
              style={[
                {
                  width: pupilSize,
                  height: pupilSize,
                  borderRadius: pixelated ? 0 : pupilSize / 2,
                  backgroundColor: colors.snakeEyePupil,
                },
                pupilShift,
              ]}
            />
          </View>
        ))}
      </>
    );
  };

  const snakeLen = state.snake.length;

  const webTouchLockStyle =
    Platform.OS === 'web'
      ? ({
          touchAction: 'none',
          overscrollBehavior: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        } as unknown as ViewStyle)
      : undefined;

  return (
    <View
      ref={boardRef}
      {...panResponder.panHandlers}
      style={[
        styles.board,
        webTouchLockStyle,
        {
          width: boardSize,
          height: boardSize,
          backgroundColor: colors.boardBg,
          borderColor: colors.boardBorder,
          borderRadius: pixelated ? 4 : 18,
          shadowColor: theme.id === 'oled-neon' ? colors.boardBorder : '#000',
          shadowOpacity: theme.id === 'oled-neon' ? 0.35 : 0.22,
          shadowRadius: theme.id === 'oled-neon' ? 14 : 8,
        },
      ]}
    >
      {/* Lightweight hairline grid lines */}
      {gridIndices.map((idx) => (
        <React.Fragment key={idx}>
          <View
            pointerEvents="none"
            style={[
              styles.vLine,
              { left: idx * cellSize, backgroundColor: colors.gridLine },
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.hLine,
              { top: idx * cellSize, backgroundColor: colors.gridLine },
            ]}
          />
        </React.Fragment>
      ))}

      {/* Portal mode subtle corner indicators */}
      {state.mode === 'portal' ? (
        <View
          pointerEvents="none"
          style={[
            styles.portalDash,
            {
              borderColor: colors.accent,
              borderRadius: pixelated ? 2 : 16,
            },
          ]}
        />
      ) : null}

      {/* Normal Food */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.cellItem,
          {
            left: state.food.x * cellSize,
            top: state.food.y * cellSize,
            width: cellSize,
            height: cellSize,
            transform: [{ scale: foodScale }],
          },
        ]}
      >
        <View
          style={{
            width: cellSize * (pixelated ? 0.72 : 0.74),
            height: cellSize * (pixelated ? 0.72 : 0.74),
            borderRadius: pixelated ? 1 : cellSize * 0.37,
            backgroundColor: colors.food,
            shadowColor: colors.food,
            shadowOpacity: pixelated ? 0 : 0.85,
            shadowRadius: 8,
            elevation: pixelated ? 0 : 6,
          }}
        />
      </Animated.View>

      {/* Timed Golden Food */}
      {state.goldenFood ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.cellItem,
            {
              left: state.goldenFood.position.x * cellSize,
              top: state.goldenFood.position.y * cellSize,
              width: cellSize,
              height: cellSize,
              transform: [{ scale: goldenScale }],
            },
          ]}
        >
          <View
            style={{
              width: cellSize * 0.92,
              height: cellSize * 0.92,
              borderRadius: pixelated ? 2 : cellSize * 0.46,
              backgroundColor: colors.goldenGlow,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: cellSize * 0.66,
                height: cellSize * 0.66,
                borderRadius: pixelated ? 1 : cellSize * 0.33,
                backgroundColor: colors.golden,
                borderWidth: pixelated ? 2 : 1.5,
                borderColor: pixelated ? colors.boardBg : '#FFFFFF',
                transform: [{ rotate: '45deg' }],
              }}
            />
          </View>
        </Animated.View>
      ) : null}

      {/* Snake Segments (tail first so head always renders on top) */}
      {state.snake
        .slice()
        .reverse()
        .map((seg, revIdx) => {
          const idx = snakeLen - 1 - revIdx;
          const isHead = idx === 0;
          const t = snakeLen > 1 ? idx / (snakeLen - 1) : 0;

          // Two-stage smooth gradient: head -> mid -> tail
          const color = isHead
            ? colors.snakeHead
            : t < 0.5
            ? interpolateHexColor(colors.snakeHead, colors.snakeMid, t * 2)
            : interpolateHexColor(colors.snakeMid, colors.snakeTail, (t - 0.5) * 2);

          // Slight smooth taper toward tail tip
          const scaleFactor = isHead
            ? pixelated
              ? 0.92
              : 0.96
            : pixelated
            ? Math.max(0.72, 0.86 - t * 0.14)
            : Math.max(0.62, 0.9 - t * 0.28);
          const segPx = cellSize * scaleFactor;
          const opacity = isHead ? 1 : pixelated ? 1 : Math.max(0.74, 1 - t * 0.24);
          const radius = pixelated ? 1.5 : isHead ? segPx * 0.34 : segPx * 0.28;

          return (
            <View
              key={`${idx}-${seg.x}-${seg.y}`}
              pointerEvents="none"
              style={[
                styles.cellItem,
                {
                  left: seg.x * cellSize,
                  top: seg.y * cellSize,
                  width: cellSize,
                  height: cellSize,
                },
              ]}
            >
              <View
                style={{
                  width: segPx,
                  height: segPx,
                  borderRadius: radius,
                  backgroundColor: color,
                  opacity,
                  shadowColor: isHead && !pixelated ? colors.snakeHead : 'transparent',
                  shadowOpacity: isHead && !pixelated ? 0.75 : 0,
                  shadowRadius: isHead && !pixelated ? 8 : 0,
                }}
              >
                {isHead ? renderHeadEyes() : null}
              </View>
            </View>
          );
        })}

      {/* Floating Score Popups */}
      {state.popups.map((popup) => (
        <View
          key={popup.id}
          pointerEvents="none"
          style={[
            styles.popupWrap,
            {
              left: Math.max(4, Math.min(boardSize - 76, popup.position.x * cellSize - 18)),
              top: Math.max(4, popup.position.y * cellSize - 16),
            },
          ]}
        >
          <Text
            style={[
              styles.popupText,
              {
                color: popup.isGolden ? colors.golden : colors.accent,
                textShadowColor: pixelated ? 'transparent' : 'rgba(0,0,0,0.85)',
              },
            ]}
          >
            {popup.text}
          </Text>
        </View>
      ))}

      {/* Ready-to-play gentle cue */}
      {state.phase === 'ready' ? (
        <View pointerEvents="none" style={styles.readyOverlay}>
          <View
            style={[
              styles.readyPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.accent,
              },
            ]}
          >
            <Text style={[styles.readyText, { color: colors.text }]}>
              Başlamak için kaydır veya dokun
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  portalDash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    opacity: 0.45,
  },
  cellItem: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eye: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupWrap: {
    position: 'absolute',
    minWidth: 72,
    alignItems: 'center',
  },
  popupText: {
    fontSize: 13,
    fontWeight: '800',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  readyOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 22,
  },
  readyPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    opacity: 0.92,
  },
  readyText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
