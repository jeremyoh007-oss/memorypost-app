import { useWindowDimensions } from 'react-native';

/** On wide screens (PC browser, tablet) the app stays a phone-width column in the middle. */
export const FRAME_MAX = 460;

/** Size of the app itself: the window, capped to the column width. */
export function useFrame() {
  const { width, height } = useWindowDimensions();
  return { width: Math.min(width, FRAME_MAX), height };
}
