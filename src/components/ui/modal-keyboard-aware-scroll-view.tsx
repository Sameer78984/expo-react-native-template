import type { BottomSheetScrollViewProps } from '@gorhom/bottom-sheet/src/components/bottomSheetScrollable/types';
import type { ReactNode } from 'react';
import type { KeyboardAwareScrollViewProps } from 'react-native-keyboard-controller';
// source https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-aware-scroll-view
/**
 * Keyboard-aware scroll view for use *inside a modal / bottom sheet*.
 *
 * In a native dev-client / production build it wires the real
 * `react-native-keyboard-controller` `KeyboardAwareScrollView` into
 * `@gorhom/bottom-sheet`'s scrollable API (via an animated component), so the
 * bottom sheet tracks the keyboard.
 *
 * In Expo Go (and anywhere the native module is absent) it degrades to the
 * already-safe `KeyboardAwareScrollView` from `keyboard-aware-scroll-view.tsx`,
 * which renders a plain `ScrollView` — so the bundle never evaluates the
 * Reanimated + bottom-sheet scrollable graph on the Expo Go path.
 *
 * Example usage:
 * ```tsx
 * export function Example() {
 *   return (
 *     <Modal>
 *       <BottomSheetKeyboardAwareScrollView>
 *         …
 *       </BottomSheetKeyboardAwareScrollView>
 *     </Modal>
 *   );
 * }
 * ```
 */
import { createBottomSheetScrollableComponent, SCROLLABLE_TYPE } from '@gorhom/bottom-sheet';
import { memo } from 'react';
import { KeyboardAwareScrollView as GatedKASV } from '@/components/ui/keyboard-aware-scroll-view';
import { isNative } from '@/lib/runtime';

type ModalKASVProps = BottomSheetScrollViewProps & KeyboardAwareScrollViewProps;

// The Expo Go / fallback path: the safe, already-gated KASV. No Reanimated or
// bottom-sheet scrollable wiring is evaluated here.
function GatedFallback(props: ModalKASVProps) {
  const { children, ...rest } = props;
  return (
    <GatedKASV {...rest}>
      {children as ReactNode}
    </GatedKASV>
  );
}

// The native path: real KCC KASV, wrapped as an animated component and wired
// into the bottom sheet. Only evaluated when `isNative` is true.
function createNativeComponent() {
  const { KeyboardAwareScrollView: NativeKASV } = require('react-native-keyboard-controller');
  const Reanimated = require('react-native-reanimated').default;
  const AnimatedScrollView
    = Reanimated.createAnimatedComponent(NativeKASV as unknown as React.ComponentType<Record<string, unknown>>);
  const BottomSheetScrollViewComponent = createBottomSheetScrollableComponent<
    Record<string, unknown>,
    Record<string, unknown>
  >(SCROLLABLE_TYPE.SCROLLVIEW, AnimatedScrollView as never);
  return memo(BottomSheetScrollViewComponent);
}

// Resolve the implementation once at module load; the branch is driven by the
// runtime capability probe so the Expo Go bundle only touches the fallback.
const Impl = isNative ? createNativeComponent() : GatedFallback;

const BottomSheetKeyboardAwareScrollView = memo(Impl);
BottomSheetKeyboardAwareScrollView.displayName = 'BottomSheetKeyboardAwareScrollView';

export default BottomSheetKeyboardAwareScrollView as (
  props: ModalKASVProps,
) => ReturnType<typeof BottomSheetKeyboardAwareScrollView>;
