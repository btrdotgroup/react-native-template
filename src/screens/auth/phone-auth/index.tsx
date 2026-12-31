import React from 'react';

import { useToastContext } from '../../../contexts';
import { AsyncError } from '../../../types';
import AuthLayout from '../auth-layout';

import PhoneAuthForm from './phone-auth-form';

const PhoneAuth: React.FC = () => {
  const { showToast } = useToastContext();

  const onSuccess = () => {
    showToast({
      title: 'OTP sent successfully',
    });
  };

  const onError = (err: AsyncError) => {
    showToast({
      title: err.message,
    });
  };

  return (
    <AuthLayout primaryTitle="Better." secondaryTitle="">
      <PhoneAuthForm onSuccess={onSuccess} onError={onError} />
    </AuthLayout>
  );
};

export default PhoneAuth;
