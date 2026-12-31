import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const useOTPFormStyles = (isResendEnabled: boolean) => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    otp: {
      marginTop: spacing.md,
    },
    otpInput: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    resendRow: {
      alignItems: 'baseline',
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: spacing.sm,
    },
    resendText: {
      fontSize: 12,
    },
    resendLink: {
      color: isResendEnabled ? colors.primary : palette.coolGray[600],
      fontSize: 12,
      textDecorationLine: 'underline',
    },
  });
};
