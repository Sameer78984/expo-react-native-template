import type { ScrollViewProps } from 'react-native';
import { ScrollView } from 'react-native';
import { isNative } from '@/lib/runtime';

/**
 * KeyboardAwareScrollView wrapper that falls back to a standard ScrollView when
 * the native modules are not linked (Expo Go / web). In native dev-client /
 * production builds it uses the react-native-keyboard-controller
 * KeyboardAwareScrollView (loaded lazily so the Nitro/C++ module is never
 * evaluated on the Expo Go path).
 */
export function KeyboardAwareScrollView(props: ScrollViewProps) {
  if (!isNative)
    return <ScrollView {...props} />;

  // Lazy-load the native module only where the capability probe passed
  const { KeyboardAwareScrollView: NativeKeyboardAwareScrollView }
    = require('react-native-keyboard-controller');

  return <NativeKeyboardAwareScrollView {...props} />;
}
