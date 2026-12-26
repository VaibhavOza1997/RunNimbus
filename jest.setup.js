// Reanimated has no native part under Jest, and its shipped mock still loads native-only code.
// This mock covers only what src/ui uses; animations jump straight to their end value.
// Tests can set `globalThis.__REDUCED_MOTION__ = true` to simulate the reduced-motion setting.
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  const last = (...values) => values[values.length - 1];
  const easing = () => t => t;
  return {
    __esModule: true,
    default: { View, Text },
    useSharedValue: initial => ({ value: initial }),
    useAnimatedStyle: factory => factory(),
    useReducedMotion: () => globalThis.__REDUCED_MOTION__ === true,
    cancelAnimation: () => {},
    withTiming: value => value,
    withSpring: value => value,
    withRepeat: jest.fn(value => value),
    withSequence: last,
    Easing: { linear: t => t, sin: t => t, quad: t => t, inOut: easing, in: easing, out: easing, steps: easing },
  };
});
