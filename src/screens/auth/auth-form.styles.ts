import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';

export const useAuthFormStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      flex: 1,
      paddingBottom: spacing.lg,
    },
    fields: {
      flex: 1,
      gap: spacing['2xl'],
      marginBottom: spacing['3xl'],
    },
  });
};
