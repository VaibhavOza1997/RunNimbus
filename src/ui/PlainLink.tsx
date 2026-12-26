// A plain <a href> on the web: a full page load, never a client-side route change.
// Used where the host must see the request (counted pages) or where the router must not run.
import React from 'react';
import { Linking, Platform, Text, type TextStyle } from 'react-native';

import { textStyles } from '@/ui/Screen';

export default function PlainLink({
  href,
  children,
  style,
}: {
  href: string;
  children: React.ReactNode;
  style?: TextStyle;
}) {
  const webProps =
    Platform.OS === 'web' ? ({ href } as object) : { onPress: () => Linking.openURL(href) };
  return (
    <Text role="link" style={[textStyles.link, style]} {...webProps}>
      {children}
    </Text>
  );
}
