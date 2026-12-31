import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useTaskHeaderStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
  });
};
