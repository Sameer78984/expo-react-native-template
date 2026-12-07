import * as React from 'react';
import { Uniwind, useUniwind } from 'uniwind';

import { storage } from '../storage';

const SELECTED_THEME = 'SELECTED_THEME';
export type ColorSchemeType = 'light' | 'dark' | 'system';

/**
 * This hook should only be used while selecting the theme.
 * It returns the selected theme which is stored in storage.
 * selectedTheme should be one of the following values: 'light', 'dark' or 'system'.
 * Don't use this hook if you want to use it to style your component based on the theme;
 * use useUniwind from uniwind instead.
 */
export function useSelectedTheme() {
  const { theme: _theme } = useUniwind();
  const [theme, setTheme] = React.useState<ColorSchemeType | undefined>(() =>
    storage.getString(SELECTED_THEME) as ColorSchemeType | undefined,
  );

  const setSelectedTheme = React.useCallback(
    (t: ColorSchemeType) => {
      Uniwind.setTheme(t);
      setTheme(t);
      storage.set(SELECTED_THEME, t);
    },
    [],
  );

  const selectedTheme = (theme ?? 'system') as ColorSchemeType;
  return { selectedTheme, setSelectedTheme } as const;
}

// To be used in the root file to load the selected theme from storage
export function loadSelectedTheme() {
  const theme = storage.getString(SELECTED_THEME);
  if (theme !== undefined) {
    console.log('theme', theme);
    Uniwind.setTheme(theme as ColorSchemeType);
  }
}
