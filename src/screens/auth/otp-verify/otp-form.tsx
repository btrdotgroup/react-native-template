import React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Button, FormControl, OTPInput, ScreenHeading } from '../../../components';
import { AuthOptions } from '../../../constants';
import { AsyncError } from '../../../types';
import { useAuthFormStyles } from '../auth-form.styles';

import useOTPForm from './otp-form-hook';
import { useOTPFormStyles } from './otp-form.styles';

interface OTPFormProps {
  countryCode: string;
  isResendEnabled: boolean;
  onError: (err: AsyncError) => void;
  onResendOTPSuccess: () => void;
  onVerifyOTPSuccess: () => void;
  phoneNumber: string;
  remainingSecondsStr: string;
}

const OTPForm: React.FC<OTPFormProps> = ({
  countryCode,
  isResendEnabled,
  onError,
  onResendOTPSuccess,
  onVerifyOTPSuccess,
  phoneNumber,
  remainingSecondsStr,
}) => {
  const formStyles = useAuthFormStyles();
  const styles = useOTPFormStyles(isResendEnabled);
  const { formik, handleResendOTP, isVerifyOTPLoading } = useOTPForm({
    onError,
    onResendOTPSuccess,
    onVerifyOTPSuccess,
    countryCode,
    phoneNumber,
  });

  const handleSetOtp = (otp: string[]) => {
    formik.setFieldValue('otp', otp);
  };

  return (
    <View style={formStyles.container}>
      <View style={formStyles.fields}>
        <ScreenHeading>Verify OTP</ScreenHeading>
        <View style={styles.otp}>
          <FormControl label="Enter your otp sent to your mobile number">
            <View style={styles.otpInput}>
              <OTPInput
                length={AuthOptions.OTPLength}
                otp={formik.values.otp}
                setOtp={handleSetOtp}
              />
            </View>
          </FormControl>

          <View style={styles.resendRow}>
            <Text variant="bodySmall" style={styles.resendText}>
              Didn't receive the OTP?{' '}
            </Text>
            <Pressable accessibilityRole="link" onPress={handleResendOTP}>
              <Text variant="bodySmall" style={styles.resendLink}>
                {isResendEnabled ? 'Resend OTP' : `Resend OTP in 00:${remainingSecondsStr}`}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <Button
        isLoading={isVerifyOTPLoading}
        onClick={() => formik.handleSubmit()}
        disabled={!(formik.isValid && formik.dirty)}
      >
        Verify OTP
      </Button>
    </View>
  );
};

export default OTPForm;
