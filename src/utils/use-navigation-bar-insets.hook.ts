import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Space at the bottom and sides that Android's navigation bar and camera cutout take.
 * Android draws the app behind them. On iOS every value is 0.
 */
export const useNavigationBarInsets = () => {
  const { bottom, left, right } = useSafeAreaInsets();

  return Platform.OS === 'android' ? { bottom, left, right } : { bottom: 0, left: 0, right: 0 };
};
