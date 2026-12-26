// Pressable that also reports keyboard focus to its style function, on every platform,
// so focused controls get a visible outline (keyboard use, specs/accessibility).
import React, { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

export interface FocusState {
  focused: boolean;
  pressed: boolean;
}

export interface FocusPressableProps extends Omit<PressableProps, 'style'> {
  style?: (state: FocusState) => StyleProp<ViewStyle>;
}

export default function FocusPressable({ style, onFocus, onBlur, ...rest }: FocusPressableProps) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      {...rest}
      onFocus={event => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={event => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={({ pressed }) => style?.({ focused, pressed })}
    />
  );
}
