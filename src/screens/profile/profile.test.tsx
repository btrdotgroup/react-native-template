import { HeaderHeightContext } from '@react-navigation/elements';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { ProfileStackScreenProps } from '../../../@types/navigation';
import { ToastContextProvider, useAccountContext, useAuthContext } from '../../contexts';
import { getByHostType } from '../../test-utils';
import { theme } from '../../theme';
import { Account } from '../../types';

import EditProfile from './edit-profile/edit-profile';
import Profile from './home';

jest.mock('react-native-template/assets/icons/chevron-right.svg', () => 'ChevronRightIcon');
jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/delete.svg', () => 'DeleteIcon');
jest.mock('react-native-template/assets/icons/edit.svg', () => 'EditIcon');
jest.mock('react-native-template/assets/icons/logout.svg', () => 'LogoutIcon');
jest.mock('../../contexts', () => ({
  ...jest.requireActual('../../contexts'),
  useAccountContext: jest.fn(),
  useAuthContext: jest.fn(),
}));

const accountDetails = new Account({
  first_name: 'Ada',
  id: '1',
  last_name: 'Lovelace',
  phone_number: { country_code: '1', phone_number: '2025550143' },
});

const deleteAccount = jest.fn();
const logout = jest.fn();
const updateAccountDetails = jest.fn();
const navigation = { navigate: jest.fn(), reset: jest.fn() };

const settle = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(1000);
  });

const renderScreen = async (element: React.ReactElement) => {
  await render(
    <PaperProvider theme={theme}>
      <HeaderHeightContext.Provider value={64}>
        <ToastContextProvider>{element}</ToastContextProvider>
      </HeaderHeightContext.Provider>
    </PaperProvider>,
  );
  await settle();
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (useAuthContext as jest.Mock).mockReturnValue({ logout });
  (useAccountContext as jest.Mock).mockReturnValue({
    accountDetails,
    deleteAccount,
    isDeleteAccountLoading: false,
    isUpdateAccountLoading: false,
    updateAccountDetails,
  });
});
afterEach(() => jest.useRealTimers());

describe('Profile', () => {
  const confirmDelete = async () => {
    await fireEvent.press(screen.getByText('Delete Account'));
    await fireEvent.press(screen.getByText('Delete'));
    await settle();
  };

  beforeEach(() =>
    renderScreen(<Profile {...({ navigation } as unknown as ProfileStackScreenProps<'Home'>)} />),
  );

  it('shows the account and opens the edit screen', async () => {
    expect(screen.getByText('Ada Lovelace')).toBeTruthy();
    expect(screen.getByText('+1 202-555-0143')).toBeTruthy();

    await fireEvent.press(getByHostType('EditIcon'));

    expect(navigation.navigate).toHaveBeenCalledWith('EditProfile');
  });

  it('logs out', async () => {
    await fireEvent.press(screen.getByText('Logout'));

    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('deletes the account after confirming, then logs out', async () => {
    deleteAccount.mockResolvedValue(undefined);

    await confirmDelete();

    expect(logout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Your account has been deleted successfully')).toBeTruthy();
  });

  it('stays signed in when the account can not be deleted', async () => {
    deleteAccount.mockRejectedValue({ message: 'Not deleted' });

    await confirmDelete();

    expect(screen.getByText('Not deleted')).toBeTruthy();
    expect(logout).not.toHaveBeenCalled();
  });
});

describe('EditProfile', () => {
  const save = async () => {
    await fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'Augusta');
    await fireEvent.press(screen.getByText('Save Changes'));
    await settle();
  };

  beforeEach(() =>
    renderScreen(
      <EditProfile {...({ navigation } as unknown as ProfileStackScreenProps<'EditProfile'>)} />,
    ),
  );

  it('saves the new name and goes back to the profile', async () => {
    updateAccountDetails.mockResolvedValue(undefined);

    await save();

    expect(updateAccountDetails).toHaveBeenCalledWith('Augusta', 'Lovelace');
    expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Home' }] });
    expect(screen.getByText('Profile Updated')).toBeTruthy();
  });

  it('stays on the screen when the name can not be saved', async () => {
    updateAccountDetails.mockRejectedValue({ message: 'Not saved' });

    await save();

    expect(screen.getByText('Not saved')).toBeTruthy();
    expect(navigation.reset).not.toHaveBeenCalled();
  });
});
