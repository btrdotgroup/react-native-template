import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { MainScreenProps } from '../../../../@types/navigation';
import { ToastContextProvider, useAuthContext } from '../../../contexts';
import { queryAllByHostType } from '../../../test-utils';
import { theme } from '../../../theme';
import { palette } from '../../../theme/palette';
import { PhoneNumber } from '../../../types';

import OTPVerify from './index';

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/gear.svg', () => 'GearIcon');
jest.mock('../../../contexts', () => ({
  ...jest.requireActual('../../../contexts'),
  useAuthContext: jest.fn(),
}));

const phoneNumber = new PhoneNumber({ country_code: '+1', phone_number: '2025550143' });
const sendOTP = jest.fn();
const verifyOTP = jest.fn();

const settle = (milliseconds = 500) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(milliseconds);
  });

const verify = async () => {
  for (const [index, digit] of ['1', '2', '3', '4'].entries()) {
    await fireEvent.changeText(queryAllByHostType('TextInput')[index], digit);
    await settle();
  }
  await fireEvent.press(screen.getAllByText('Verify OTP')[1]);
  await settle();
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
  (useAuthContext as jest.Mock).mockReturnValue({ isVerifyOTPLoading: false, sendOTP, verifyOTP });
  const props = { route: { params: { countryCode: '+1', phoneNumber: '2025550143' } } };
  await render(
    <PaperProvider theme={theme}>
      <ToastContextProvider>
        <OTPVerify {...(props as MainScreenProps<'OTPVerify'>)} />
      </ToastContextProvider>
    </PaperProvider>,
  );
  await settle();
});
afterEach(() => jest.useRealTimers());

it('verifies the typed code', async () => {
  verifyOTP.mockResolvedValue(undefined);

  await verify();

  expect(verifyOTP).toHaveBeenCalledWith('1234', phoneNumber);
  expect(screen.getByText('OTP verified successfully')).toBeTruthy();
});

it('shows why a code was refused', async () => {
  verifyOTP.mockRejectedValue({ message: 'Wrong code' });

  await verify();

  expect(Alert.alert).toHaveBeenCalledWith('Error', 'Wrong code');
});

it('counts down after sending a new code', async () => {
  sendOTP.mockResolvedValue(undefined);

  await fireEvent.press(screen.getByRole('link', { name: 'Resend OTP' }));
  await settle();

  expect(sendOTP).toHaveBeenCalledWith(phoneNumber);
  expect(screen.getByRole('link', { name: 'Resend OTP in 00:59' })).toBeTruthy();
  expect(screen.getByText('Resend OTP in 00:59')).toHaveStyle({ color: palette.coolGray[600] });

  await settle(60_000);
  expect(screen.getByText('Resend OTP')).toHaveStyle({ color: theme.colors.primary });
});

it('shows why a new code could not be sent', async () => {
  sendOTP.mockRejectedValue({ message: 'Try again later' });

  await fireEvent.press(screen.getByRole('link', { name: 'Resend OTP' }));
  await settle();

  expect(Alert.alert).toHaveBeenCalledWith('Error', 'Try again later');
});
