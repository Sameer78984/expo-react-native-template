import { useIsFocused } from '@react-navigation/native';
import { setStatusBarStyle } from 'expo-status-bar';
import * as React from 'react';
import { Platform } from 'react-native';
import { useUniwind } from 'uniwind';

type Props = { hidden?: boolean };
export function FocusAwareStatusBar({ hidden = false }: Props) {
  const isFocused = useIsFocused();
  const { theme } = useUniwind();

  React.useEffect(() => {
    if (Platform.OS === 'web' || !isFocused)
      return;
    setStatusBarStyle(theme === 'light' ? 'dark' : 'light');
  }, [theme, isFocused, hidden]);

  if (Platform.OS === 'web')
    return null;

  // The native status bar is managed imperatively via expo-status-bar; nothing to render.
  return null;
}
