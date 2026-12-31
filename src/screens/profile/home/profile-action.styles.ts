import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const useProfileActionStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: spacing.sm,
    },
    pressed: {
      backgroundColor: palette.coolGray[200],
    },
    label: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    title: {
      color: palette.coolGray[800],
      fontWeight: 'bold',
    },
  });
};
