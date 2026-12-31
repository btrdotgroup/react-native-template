import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const useRegistrationFormStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      gap: spacing.lg,
    },
    header: {
      alignItems: 'flex-start',
      maxWidth: '80%',
    },
    subheading: {
      color: palette.coolGray[600],
      fontWeight: '500',
      lineHeight: 20,
      marginTop: spacing.sm,
    },
  });
};
