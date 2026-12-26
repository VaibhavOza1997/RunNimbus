// Cloudy, the guide. Artwork carried over from legacy-scaffold-v0; moods reworked for task 7.1.
// Moods follow events (specs/guide-character): there is deliberately no worried or sad mood.
// After a wrong answer Cloudy shows "lookTogether": a curious tilt with eyes turned to the work.
// Only `idle` loops; with reduced motion on, every mood is a still pose.
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { useReducedMotion } from '@/ui/motion';
import { Colors } from '@/ui/theme';

export type CloudyMood = 'idle' | 'happy' | 'lookTogether' | 'celebrating';
export const CLOUDY_MOODS: readonly CloudyMood[] = ['idle', 'happy', 'lookTogether', 'celebrating'];

export interface CloudyProps {
  mood?: CloudyMood;
  size?: number;
  color?: string;
}

// Artwork colours: a white cloud on a sky-soft disc so it shows on the light page (design.md D25).
const DEFAULT_COLOR = '#FFFFFF';
const INK = Colors.textPrimary;
/** The still tilt used for "let's look together", in degrees. */
const LOOK_TILT = -8;

export default function Cloudy({ mood = 'idle', size = 120, color = DEFAULT_COLOR }: CloudyProps) {
  const reduceMotion = useReducedMotion();
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(translateY);
    cancelAnimation(rotate);
    translateY.value = 0;
    rotate.value = mood === 'lookTogether' ? LOOK_TILT : 0;
    if (reduceMotion) return;

    switch (mood) {
      case 'idle':
        translateY.value = withRepeat(
          withTiming(-6, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          -1,
          true
        );
        break;
      case 'happy':
        translateY.value = withSequence(
          withTiming(-12, { duration: 200, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) })
        );
        break;
      case 'lookTogether':
        rotate.value = 0;
        rotate.value = withTiming(LOOK_TILT, { duration: 300, easing: Easing.out(Easing.quad) });
        break;
      case 'celebrating':
        // A short burst that ends, not a loop.
        translateY.value = withRepeat(
          withSequence(
            withTiming(-16, { duration: 180, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) })
          ),
          3,
          false
        );
        break;
    }
  }, [mood, reduceMotion, translateY, rotate]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { rotate: `${rotate.value}deg` }],
  }));

  const headSize = size * 0.6;
  const eyeY = headSize * 0.42 + size * 0.08;
  const eyeSpacing = headSize * 0.18;
  const eyeRadius = headSize * 0.055;
  // Eyes shift sideways when looking at the work together.
  const look = mood === 'lookTogether' ? eyeRadius * 0.6 : 0;
  const smileY = headSize * 0.6 + size * 0.06;
  const smileDepth = mood === 'happy' || mood === 'celebrating' ? size * 0.09 : size * 0.06;
  const mid = size / 2;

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
        backgroundColor: Colors.primarySoft,
      }}
    >
      <Animated.View style={animatedStyle}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Ellipse
            cx={mid}
            cy={size * 0.86}
            rx={size * 0.14}
            ry={size * 0.16}
            fill={color}
            opacity={0.7}
          />
          <G>
            <Circle cx={size * 0.32} cy={size * 0.36} r={headSize * 0.22} fill={color} />
            <Circle cx={size * 0.5} cy={size * 0.28} r={headSize * 0.28} fill={color} />
            <Circle cx={size * 0.68} cy={size * 0.36} r={headSize * 0.22} fill={color} />
            <Ellipse
              cx={mid}
              cy={size * 0.46}
              rx={headSize * 0.44}
              ry={headSize * 0.38}
              fill={color}
            />
          </G>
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
