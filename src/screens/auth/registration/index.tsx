import React from 'react';

import { useToastContext } from '../../../contexts';
import { AsyncError } from '../../../types';
import AuthLayout from '../auth-layout';

import RegistrationForm from './registration-form';

const RegistrationScreen: React.FC = () => {
  const { showToast } = useToastContext();

  const onSuccess = () => {
    showToast({
      title: 'Account Created Successfully',
    });
  };

  const onError = (err: AsyncError) => {
    showToast({
      title: err.message,
    });
  };
  return (
    <AuthLayout primaryTitle="Create" secondaryTitle="Account">
      <RegistrationForm onError={onError} onSuccess={onSuccess} />
    </AuthLayout>
  );
};

export default RegistrationScreen;
