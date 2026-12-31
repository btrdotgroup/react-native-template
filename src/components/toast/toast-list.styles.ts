import { Platform, StyleSheet, useWindowDimensions } from 'react-native';

import { useAppTheme } from '../../theme';
import { useKeyboardTop, useNavigationBarInsets } from '../../utils';

const BOTTOM_OFFSET = 50;

export const useToastListStyles = () => {
  const { bottom } = useNavigationBarInsets();
  const { height } = useWindowDimensions();
  const keyboardTop = useKeyboardTop(Platform.OS === 'android');
  const { colors, radius, spacing } = useAppTheme();

  return StyleSheet.create({
    stack: {
      alignItems: 'center',
      bottom: BOTTOM_OFFSET + Math.max(bottom, height - keyboardTop),
      gap: spacing.sm,
      left: 0,
      position: 'absolute',
      right: 0,
    },
    wrapper: {
      paddingBottom: 0,
      position: 'relative',
      width: 'auto',
    },
    toast: {
      borderRadius: radius.sm,
      margin: 0,
      minHeight: 0,
    },
    content: {
      flex: 0,
      flexShrink: 1,
      marginHorizontal: spacing.sm,
      marginVertical: spacing.sm,
    },
    title: {
      color: colors.inverseOnSurface,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    description: {
      color: colors.inverseOnSurface,
    },
  });
};
