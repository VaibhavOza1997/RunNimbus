// Cloudy, the guide. Artwork carried over from legacy-scaffold-v0; moods reworked for task 7.1.
// Moods follow events (specs/guide-character): there is deliberately no worried or sad mood.
// After a wrong answer Cloudy shows "lookTogether": a curious tilt with eyes turned to the work.
// Only `idle` loops; with reduced motion on, every mood is a still pose.
// Animated with React Native's built-in Animated API so no animation library ships to the browser.
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { useReducedMotion } from '@/ui/motion';
import { Colors } from '@/ui/theme';

export type CloudyMood = 'idle' | 'happy' | 'lookTogether' | 'celebrating';
export const CLOUDY_MOODS: readonly CloudyMood[] = ['idle', 'happy', 'lookTogether', 'celebrating'];

export interface CloudyProps {
  mood?: CloudyMood;
  size?: number;
  /** Draw the pale-blue disc behind Cloudy (off when Cloudy sits on a sticker). */
  backdrop?: boolean;
  color?: string;
}

// Artwork colours: a white cloud on a sky-soft disc so it shows on the light page (design.md D25).
const DEFAULT_COLOR = '#FFFFFF';
const INK = Colors.textPrimary;
const OUTLINE = Colors.ink;
/** The still tilt used for "let's look together", in degrees. */
const LOOK_TILT = -8;

export default function Cloudy({
  mood = 'idle',
  size = 120,
  color = DEFAULT_COLOR,
  backdrop = true,
}: CloudyProps) {
  const reduceMotion = useReducedMotion();
  // One pair of animated values for the component's lifetime (lazy state, so they are created once).
  const [translateY] = useState(() => new Animated.Value(0));
  const [rotate] = useState(() => new Animated.Value(0));

  useEffect(() => {
    translateY.stopAnimation();
    rotate.stopAnimation();
    translateY.setValue(0);
    rotate.setValue(mood === 'lookTogether' ? LOOK_TILT : 0);
    if (reduceMotion) return;

    // The web has no native animation driver, so every timing runs on the JS side.
    const move = (
      value: Animated.Value,
      toValue: number,
      duration: number,
      easing: (t: number) => number
    ) => Animated.timing(value, { toValue, duration, easing, useNativeDriver: false });

    let animation: Animated.CompositeAnimation | undefined;
    switch (mood) {
      case 'idle':
        // Up and back down, forever: the same as a reversing repeat.
        animation = Animated.loop(
          Animated.sequence([
            move(translateY, -6, 1800, Easing.inOut(Easing.sin)),
            move(translateY, 0, 1800, Easing.inOut(Easing.sin)),
          ])
        );
        break;
      case 'happy':
        animation = Animated.sequence([
          move(translateY, -12, 200, Easing.out(Easing.quad)),
          move(translateY, 0, 180, Easing.in(Easing.quad)),
        ]);
        break;
      case 'lookTogether':
        rotate.setValue(0);
        animation = move(rotate, LOOK_TILT, 300, Easing.out(Easing.quad));
        break;
      case 'celebrating': {
        // A short burst of three hops that ends, not a loop.
        const hop = () =>
          Animated.sequence([
            move(translateY, -16, 180, Easing.out(Easing.quad)),
            move(translateY, 0, 160, Easing.in(Easing.quad)),
          ]);
        animation = Animated.sequence([hop(), hop(), hop()]);
        break;
      }
    }
    animation?.start();
    return () => {
      animation?.stop();
    };
  }, [mood, reduceMotion, translateY, rotate]);

  const animatedStyle = useMemo(
    () => ({
      transform: [
        { translateY },
        {
          rotate: rotate.interpolate({
            inputRange: [-360, 360],
            outputRange: ['-360deg', '360deg'],
          }),
        },
      ],
    }),
    [translateY, rotate]
  );

  const headSize = size * 0.6;
  const eyeY = headSize * 0.42 + size * 0.08;
  const eyeSpacing = headSize * 0.18;
  const eyeRadius = headSize * 0.055;
  // Eyes shift sideways when looking at the work together.
  const look = mood === 'lookTogether' ? eyeRadius * 0.6 : 0;
  const smileY = headSize * 0.6 + size * 0.06;
  const smileDepth = mood === 'happy' || mood === 'celebrating' ? size * 0.09 : size * 0.06;
  const mid = size / 2;
  // Outline width: about 2.5 px at 100 px, never thinner than 1.5 px.
  const outline = Math.max(1.5, size * 0.025);
  const shapes = () => (
    <>
      <Ellipse cx={mid} cy={size * 0.83} rx={size * 0.13} ry={size * 0.12} />
      <Circle cx={size * 0.32} cy={size * 0.36} r={headSize * 0.22} />
      <Circle cx={size * 0.5} cy={size * 0.28} r={headSize * 0.28} />
      <Circle cx={size * 0.68} cy={size * 0.36} r={headSize * 0.22} />
      <Ellipse cx={mid} cy={size * 0.46} rx={headSize * 0.44} ry={headSize * 0.38} />
    </>
  );

  return (
    <View
      testID={`cloudy-${mood}`}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'flex-end',
        borderRadius: size / 2,
        backgroundColor: backdrop ? Colors.primarySoft : 'transparent',
      }}
    >
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Ink copy behind, then the white cloud on top: only the outer edge shows, so Cloudy
              stays visible on light paper and on stickers. */}
          <G stroke={OUTLINE} strokeWidth={outline * 2} strokeLinejoin="round" fill={OUTLINE}>
            {shapes()}
          </G>
          <G fill={color}>{shapes()}</G>
          {mood === 'celebrating' ? (
            // Closed, smiling eyes.
            [-1, 1].map(side => (
              <Path
                key={side}
                d={`M ${mid + side * eyeSpacing - eyeRadius} ${eyeY} Q ${mid + side * eyeSpacing} ${eyeY - eyeRadius * 1.4} ${mid + side * eyeSpacing + eyeRadius} ${eyeY}`}
                stroke={INK}
                strokeWidth={headSize * 0.03}
                fill="none"
                strokeLinecap="round"
              />
            ))
          ) : (
            <>
              <Circle cx={mid - eyeSpacing + look} cy={eyeY} r={eyeRadius} fill={INK} />
              <Circle cx={mid + eyeSpacing + look} cy={eyeY} r={eyeRadius} fill={INK} />
              <Circle
                cx={mid - eyeSpacing + look + eyeRadius * 0.4}
                cy={eyeY - eyeRadius * 0.4}
                r={eyeRadius * 0.35}
                fill="white"
                opacity={0.8}
              />
              <Circle
                cx={mid + eyeSpacing + look + eyeRadius * 0.4}
                cy={eyeY - eyeRadius * 0.4}
                r={eyeRadius * 0.35}
                fill="white"
                opacity={0.8}
              />
            </>
          )}
          <Path
            d={`M ${mid - headSize * 0.12} ${smileY} Q ${mid} ${smileY + smileDepth} ${mid + headSize * 0.12} ${smileY}`}
            stroke={INK}
            strokeWidth={headSize * 0.03}
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}
