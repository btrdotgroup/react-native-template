import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';
import {
  Button,
  Checkbox,
  FormControl,
  Input,
  ScreenHeading,
} from 'react-native-template/src/components';
import { ButtonKind } from 'react-native-template/src/types/button';
import { CheckboxSize } from 'react-native-template/src/types/checkbox';

import Logger from '../../../logger/logger';
import { AsyncError, PhoneNumber } from '../../../types';
import { useAuthFormStyles } from '../auth-form.styles';

import CountrySelect from './country-select';
import usePhoneAuthForm from './phone-auth-form-hook';
import { usePhoneAuthFormStyles } from './phone-auth-form.styles';

interface PhoneAuthFormProps {
  onSuccess: () => void;
  onError: (error: AsyncError) => void;
}

const PRIVACY_POLICY_URL = 'https://btrdotgroup.github.io/react-native-template/';

const openPrivacyPolicy = () => {
  Linking.openURL(PRIVACY_POLICY_URL).catch(error =>
    Logger.error(`Could not open the privacy policy: ${error}`),
  );
};

const PhoneAuthForm: React.FC<PhoneAuthFormProps> = ({ onSuccess, onError }) => {
  const formStyles = useAuthFormStyles();
  const styles = usePhoneAuthFormStyles();
  const { formik, isSendOTPLoading } = usePhoneAuthForm({
    onSendOTPSuccess: onSuccess,
    onError: onError,
  });

  const [isChecked, setIsChecked] = useState(false);

  const handleSelectChange = (value: string) => {
    const [countryCode, country] = value.split(', ');
    formik.setFieldValue('countryCode', countryCode);
    formik.setFieldValue('country', country);
  };

  const phoneNumber = new PhoneNumber({
    country_code: formik.values.countryCode.replace('+', ''),
    phone_number: formik.values.phoneNumber,
  });

  const phoneNumberPlaceholder = new PhoneNumber({
    country_code: formik.values.countryCode.replace('+', ''),
    phone_number: '9999999999',
  }).getFormattedWithoutCountryCode();

  return (
    <View style={formStyles.container}>
      <View style={formStyles.fields}>
        <ScreenHeading>Login</ScreenHeading>
        <FormControl label={'Mobile Number'}>
          <View style={styles.phoneRow}>
            <CountrySelect
              label={`${formik.values.country} (${formik.values.countryCode})`}
              onChange={handleSelectChange}
            />
            <View
              style={[
                styles.inputBox,
                formik.touched.phoneNumber && formik.errors.phoneNumber
                  ? styles.errorStyle
                  : undefined,
              ]}
            >
              <Input
                value={phoneNumber.getFormattedWithoutCountryCode()}
                onChangeText={formik.handleChange('phoneNumber')}
                keyboardType="numeric"
                placeholder={phoneNumberPlaceholder}
              />
            </View>
          </View>
          {formik.touched.phoneNumber && formik.errors.phoneNumber ? (
            <HelperText
              maxFontSizeMultiplier={null}
              type="error"
              padding="none"
              style={styles.errorText}
            >
              {formik.errors.phoneNumber}
            </HelperText>
          ) : null}
        </FormControl>

        <View style={styles.privacyRow}>
          <View style={styles.checkbox}>
            <Checkbox
              accessibilityLabel="Agree to privacy policy"
              checked={isChecked}
              onPress={() => setIsChecked(prev => !prev)}
              size={CheckboxSize.LARGE}
            />
          </View>
          <View style={styles.privacyText}>
            <Text variant="bodySmall">By continuing, you agree to our </Text>
            <Pressable accessibilityRole="link" onPress={openPrivacyPolicy}>
              <Text variant="bodySmall" style={styles.link}>
                Privacy Policy
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <Button
        disabled={!isChecked}
        isLoading={isSendOTPLoading}
        onClick={() => formik.handleSubmit()}
        kind={ButtonKind.CONTAINED}
      >
        Send OTP
      </Button>
    </View>
  );
};

export default PhoneAuthForm;
