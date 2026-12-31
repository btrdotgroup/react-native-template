import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useTasksErrorStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    message: {
      color: colors.error,
      textAlign: 'center',
    },
  });
};
