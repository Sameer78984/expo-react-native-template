/* eslint-disable react-refresh/only-export-components */
import i18n from './utils';

export type { DefaultLocale, Language } from './resources';
export { resources } from './resources';
export * from './types';
export {
  changeLanguage,
  getLanguage,
  isRTL,
  LOCAL,
  translate,
  type TxKeyPath,
  useSelectedLanguage,
} from './utils';
export { i18n };
