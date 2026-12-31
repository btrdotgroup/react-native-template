import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useEditProfileStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'space-between',
    },
    fields: {
      gap: spacing.lg,
    },
  });
};
