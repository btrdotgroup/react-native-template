import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const usePhoneAuthFormStyles = () => {
  const { colors, radius, spacing } = useAppTheme();

  return StyleSheet.create({
    phoneRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      width: '100%',
    },
    inputBox: {
      borderRadius: radius.md,
      flex: 3,
      justifyContent: 'center',
    },
    errorStyle: {
      borderColor: palette.danger[600],
      borderWidth: 1,
    },
    errorText: {
      color: palette.danger[600],
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 24,
      marginTop: spacing.xs,
      paddingVertical: 0,
    },
    privacyRow: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    checkbox: {
      marginTop: spacing.xxs,
    },
    privacyText: {
      alignItems: 'baseline',
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    link: {
      color: colors.primary,
      textDecorationLine: 'underline',
    },
  });
};
