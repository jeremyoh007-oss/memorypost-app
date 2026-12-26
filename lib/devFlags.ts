import { Platform } from 'react-native';

/**
 * Dev-only tools (debug menu on long-pressing the date, "바로 도착" on trips).
 * On in development; can be forced on for a preview build with EXPO_PUBLIC_DEV_MENU=1.
 */
export const DEV_TOOLS = __DEV__ || process.env.EXPO_PUBLIC_DEV_MENU === '1';

/**
 * Web only: opening the app with `?demo` shows a lived-in state (23 days, 5 postcards) for a first look.
 * It is saved apart from the visitor's own game and lasts as long as the browser tab.
 */
export const DEMO = ((): boolean => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    if (new URLSearchParams(window.location.search).has('demo')) window.sessionStorage.setItem('mp-demo', '1');
    return window.sessionStorage.getItem('mp-demo') === '1';
  } catch {
    return false;
  }
})();
