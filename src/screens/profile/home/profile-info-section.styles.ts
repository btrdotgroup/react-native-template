import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useProfileInfoStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      alignItems: 'center',
    },
    nameRow: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      padding: spacing.xs,
    },
    avatar: {
      backgroundColor: colors.outline,
    },
    avatarText: {
      color: colors.primary,
      fontSize: 18,
      fontWeight: 'bold',
    },
    name: {
      fontWeight: '600',
      lineHeight: 32,
      marginRight: spacing.sm,
    },
  });
};
