import type TranslateOptions from 'i18next';
import type { DefaultLocale, Language } from './resources';
import type { RecursiveKeyOf } from './types';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import memoize from 'lodash.memoize';
import * as React from 'react';
import { initReactI18next } from 'react-i18next';

import { I18nManager, NativeModules, Platform } from 'react-native';
import { storage } from '../storage';
import { resources } from './resources';

export type TxKeyPath = RecursiveKeyOf<DefaultLocale>;

export const LOCAL = 'local';

export const getLanguage = () => storage.getString(LOCAL);

export const translate = memoize(
  (key: TxKeyPath, options = undefined) =>
    i18n.t(key, options) as unknown as string,
  (key: TxKeyPath, options: typeof TranslateOptions) =>
    options ? key + JSON.stringify(options) : key,
);

export function changeLanguage(lang: Language) {
  i18n.changeLanguage(lang);
  if (lang === 'ar') {
    I18nManager.forceRTL(true);
  }
  else {
    I18nManager.forceRTL(false);
  }
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    if (__DEV__)
      NativeModules.DevSettings?.reload();
    else
      window.location.reload();
  }
  else if (Platform.OS === 'web') {
    window.location.reload();
  }
}

export function useSelectedLanguage() {
  const [language, setLanguage] = React.useState<Language | undefined>(() =>
    getLanguage() as Language | undefined,
  );

  const applyLanguage = React.useCallback(
    (lang: Language) => {
      setLanguage(lang);
      storage.set(LOCAL, lang);
      changeLanguage(lang);
    },
    [setLanguage],
  );

  return { language, setLanguage: applyLanguage };
}

i18n.use(initReactI18next).init({
  resources,
  lng: getLanguage() || getLocales()[0]?.languageTag,
  fallbackLng: 'en',
  compatibilityJSON: 'v4',

  interpolation: {
    escapeValue: false,
  },
});

export const isRTL: boolean = i18n.dir() === 'rtl';

I18nManager.allowRTL(isRTL);
I18nManager.forceRTL(isRTL);

export default i18n;
