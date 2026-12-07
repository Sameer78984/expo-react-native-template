import type { ScrollViewProps } from 'react-native';
import { ScrollView } from 'react-native';
import { isExpoGo } from '@/lib/runtime';

/**
 * KeyboardAwareScrollView wrapper that falls back to a standard ScrollView in
 * Expo Go. In native dev-client / production builds it uses the
 * react-native-keyboard-controller KeyboardAwareScrollView (loaded lazily so the
 * Nitro/C++ module is never evaluated inside Expo Go).
 */
export function KeyboardAwareScrollView(props: ScrollViewProps) {
  if (isExpoGo)
    return <ScrollView {...props} />;

  // Lazy-load the native module only in dev builds
  const { KeyboardAwareScrollView: NativeKeyboardAwareScrollView }
    = require('react-native-keyboard-controller');

  return <NativeKeyboardAwareScrollView {...props} />;
}
