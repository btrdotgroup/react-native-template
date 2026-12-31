import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { Button, FormControl, Input, ScreenHeading } from 'react-native-template/src/components';

import { AsyncError } from '../../../types';

import useRegistrationForm from './registration-form-hook';
import { useRegistrationFormStyles } from './registration-form.styles';

interface RegistrationFormProps {
  onError: (error: AsyncError) => void;
  onSuccess: () => void;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess, onError }) => {
  const styles = useRegistrationFormStyles();
  const { formik, isUpdateAccountLoading } = useRegistrationForm({
    onRegistrationError: onError,
    onRegistrationSuccess: onSuccess,
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ScreenHeading>New User Registration</ScreenHeading>
        <Text variant="bodySmall" style={styles.subheading}>
          Please fill the form to create an account
        </Text>
      </View>
      <FormControl label={'First Name'} error={formik.errors.firstName}>
        <Input
          onChangeText={formik.handleChange('firstName')}
          value={formik.values.firstName}
          placeholder="First Name"
        />
      </FormControl>
      <FormControl label={'Last Name'} error={formik.errors.lastName}>
        <Input
          onChangeText={formik.handleChange('lastName')}
          value={formik.values.lastName}
          placeholder="Last Name"
        />
      </FormControl>
      <Button onClick={() => formik.handleSubmit()} isLoading={isUpdateAccountLoading}>
        Create Account
      </Button>
    </View>
  );
};

export default RegistrationForm;
