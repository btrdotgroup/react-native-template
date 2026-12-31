import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const useProfileStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    sections: {
      gap: spacing.lg,
      width: '100%',
    },
    divider: {
      backgroundColor: palette.secondary[300],
    },
    logout: {
      alignSelf: 'center',
      bottom: spacing.lg,
      position: 'absolute',
      width: '50%',
    },
  });
};
