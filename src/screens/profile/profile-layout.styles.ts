import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';

export const useProfileLayoutStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      backgroundColor: colors.background,
      flex: 1,
      padding: spacing.lg,
    },
  });
};
