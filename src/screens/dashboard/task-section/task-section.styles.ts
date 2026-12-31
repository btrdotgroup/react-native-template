import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useTaskSectionStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      backgroundColor: colors.background,
      flex: 1,
      padding: spacing.sm,
    },
    list: {
      flexShrink: 1,
      marginTop: spacing.sm,
    },
    task: {
      marginVertical: spacing.sm,
    },
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.sm,
    },
  });
};
