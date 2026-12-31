import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { ToastContextProvider, useAccountContext } from '../../../contexts';
import { theme } from '../../../theme';

import RegistrationScreen from './index';

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/gear.svg', () => 'GearIcon');
jest.mock('../../../contexts', () => ({
  ...jest.requireActual('../../../contexts'),
  useAccountContext: jest.fn(),
}));

const setIsNewUser = jest.fn();
const updateAccountDetails = jest.fn();

const settle = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(500);
  });

const register = async (firstName: string) => {
  await fireEvent.changeText(screen.getByPlaceholderText('First Name'), firstName);
  await fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Lovelace');
  await fireEvent.press(screen.getByText('Create Account'));
  await settle();
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (useAccountContext as jest.Mock).mockReturnValue({
    isUpdateAccountLoading: false,
    setIsNewUser,
    updateAccountDetails,
  });
  await render(
    <PaperProvider theme={theme}>
      <ToastContextProvider>
        <RegistrationScreen />
      </ToastContextProvider>
    </PaperProvider>,
  );
  await settle();
});
afterEach(() => jest.useRealTimers());

it('creates the account', async () => {
  updateAccountDetails.mockResolvedValue(undefined);

  await register('Ada');

  expect(updateAccountDetails).toHaveBeenCalledWith('Ada', 'Lovelace');
  expect(setIsNewUser).toHaveBeenCalledWith(false);
  expect(screen.getByText('Account Created Successfully')).toBeTruthy();
});

it('asks for a longer first name', async () => {
  await register('Al');

  expect(screen.getByText('First name must be at least 3 characters')).toBeTruthy();
  expect(updateAccountDetails).not.toHaveBeenCalled();
});

it('stays on the form when the account can not be created', async () => {
  updateAccountDetails.mockRejectedValue({ message: 'Not saved' });

  await register('Ada');

  expect(screen.getByText('Not saved')).toBeTruthy();
  expect(setIsNewUser).not.toHaveBeenCalled();
});
