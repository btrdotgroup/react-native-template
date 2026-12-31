import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import {
  Dimensions,
  Linking,
  MeasureInWindowOnSuccessCallback,
  StyleSheet,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { ToastContextProvider, useAuthContext } from '../../../contexts';
import Logger from '../../../logger/logger';
import { getByHostType } from '../../../test-utils';
import { theme } from '../../../theme';
import { PhoneNumber } from '../../../types';

import PhoneAuth from './index';

const mockNavigate = jest.fn();

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/gear.svg', () => 'GearIcon');
jest.mock('../../../contexts', () => ({
  ...jest.requireActual('../../../contexts'),
  useAuthContext: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

const sendOTP = jest.fn();

const settle = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(1000);
  });

const placeCountryButton = ({ height, y }: { height: number; y: number }) =>
  jest
    .requireActual('@react-native/jest-preset/jest/MockNativeMethods')
    .default.measureInWindow.mockImplementation((onSuccess: MeasureInWindowOnSuccessCallback) =>
      onSuccess(16, y, 60, height),
    );

const menuAreaStyles = () =>
  screen.container
    .queryAll(({ props }) => props.pointerEvents === 'box-none')
    .map(({ props }) => StyleSheet.flatten(props.style));

const acceptPrivacyPolicy = () => fireEvent.press(screen.getByLabelText('Agree to privacy policy'));

const sendPhoneNumber = async (phoneNumber: string) => {
  await fireEvent.changeText(screen.getByPlaceholderText(/999-9999/), phoneNumber);
  await acceptPrivacyPolicy();
  await fireEvent.press(screen.getByText('Send OTP'));
  await settle();
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (useAuthContext as jest.Mock).mockReturnValue({ isSendOTPLoading: false, sendOTP });
  placeCountryButton({ height: 40, y: 300 });
  await render(
    <PaperProvider theme={theme}>
      <ToastContextProvider>
        <PhoneAuth />
      </ToastContextProvider>
    </PaperProvider>,
  );
  await settle();
});
afterEach(() => jest.useRealTimers());

it('sends the OTP and opens the next screen', async () => {
  sendOTP.mockResolvedValue(undefined);

  await sendPhoneNumber('2025550143');

  expect(sendOTP).toHaveBeenCalledWith(
    new PhoneNumber({ country_code: '+1', phone_number: '2025550143' }),
  );
  expect(mockNavigate).toHaveBeenCalledWith('OTPVerify', {
    countryCode: '+1',
    phoneNumber: '2025550143',
  });
  expect(screen.getByText('OTP sent successfully')).toBeTruthy();
});

it('sends nothing until the privacy policy is accepted', async () => {
  await fireEvent.press(screen.getByText('Send OTP'));
  await settle();
  expect(screen.queryByText('auth:phoneNumberRequired')).toBeNull();

  await acceptPrivacyPolicy();
  await fireEvent.press(screen.getByText('Send OTP'));
  await settle();

  expect(screen.getByText('auth:phoneNumberRequired')).toBeTruthy();
  expect(sendOTP).not.toHaveBeenCalled();
});

it('shows an error for a phone number that is not valid', async () => {
  await sendPhoneNumber('123');

  expect(screen.getByText('error:phoneValidation')).toBeTruthy();
  expect(sendOTP).not.toHaveBeenCalled();
});

it('shows the server error when the OTP can not be sent', async () => {
  sendOTP.mockRejectedValue({ message: 'Try again later' });

  await sendPhoneNumber('2025550143');

  expect(screen.getByText('Try again later')).toBeTruthy();
  expect(mockNavigate).not.toHaveBeenCalled();
});

it('changes the country from the menu', async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'US (+1)' }));
  await fireEvent.press(screen.getByText(' IN (+91)'));

  expect(screen.getByRole('button', { name: 'IN (+91)' })).toBeTruthy();
  expect(screen.queryByText(' US (+1)')).toBeNull();
});

it.each([
  ['the back button', () => fireEvent(getByHostType('Modal'), 'requestClose')],
  ['a press outside it', () => fireEvent.press(screen.getByLabelText('Close menu'))],
])('closes the country menu with %s and keeps the country', async (_, close) => {
  await fireEvent.press(screen.getByRole('button', { name: 'US (+1)' }));
  expect(screen.getByText(' IN (+91)')).toBeTruthy();

  await close();

  expect(screen.queryByText(' IN (+91)')).toBeNull();
  expect(screen.getByRole('button', { name: 'US (+1)' })).toBeTruthy();
});

it.each([
  ['below the button', { height: 40, y: 300 }, { left: 16, top: 340 }],
  [
    'above the button near the bottom of the screen',
    { height: 40, y: 1200 },
    { height: 1200, top: 0 },
  ],
])('opens the country menu %s', async (_, button, position) => {
  placeCountryButton(button);

  await fireEvent.press(screen.getByRole('button', { name: 'US (+1)' }));

  expect(menuAreaStyles()).toContainEqual(expect.objectContaining(position));
});

it('moves the country menu when the button moves', async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'US (+1)' }));
  placeCountryButton({ height: 40, y: 200 });

  await fireEvent(screen.getByLabelText('Close menu'), 'layout');

  expect(menuAreaStyles()).toContainEqual(expect.objectContaining({ top: 240 }));
});

it('keeps the country menu inside the space next to the button', async () => {
  const spaceBelow = 100;
  const { height } = Dimensions.get('window');
  placeCountryButton({ height: height - 2 * spaceBelow, y: spaceBelow });

  await fireEvent.press(screen.getByRole('button', { name: 'US (+1)' }));

  const menus = screen.container.queryAll(
    ({ props }) => StyleSheet.flatten(props.style)?.maxHeight === spaceBelow,
  );
  expect(menus).not.toHaveLength(0);
});

it('opens the privacy policy, and logs when it can not be opened', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('No browser'));
  const logError = jest.spyOn(Logger, 'error').mockImplementation(jest.fn());

  await fireEvent.press(screen.getByRole('link', { name: 'Privacy Policy' }));
  await settle();

  expect(openURL).toHaveBeenCalledWith('https://btrdotgroup.github.io/react-native-template/');
  expect(logError).toHaveBeenCalledWith(expect.stringContaining('No browser'));
});
