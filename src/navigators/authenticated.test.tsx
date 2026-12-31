import { NavigationContainer } from '@react-navigation/native';
import { act, render, screen } from '@testing-library/react-native';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { useAccountContext, useAuthContext } from '../contexts';
import { queryAllByHostType } from '../test-utils';
import { theme } from '../theme';
import { palette } from '../theme/palette';

import AuthenticatedStack from './authenticated';

jest.mock('react-native-template/assets/icons/home.svg', () => 'HomeIcon');
jest.mock('react-native-template/assets/icons/person.svg', () => 'PersonIcon');
jest.mock('../contexts', () => ({ useAccountContext: jest.fn(), useAuthContext: jest.fn() }));
jest.mock('../screens', () => {
  const { Text } = jest.requireActual('react-native');

  return {
    Dashboard: () => <Text>Dashboard screen</Text>,
    EditProfile: () => <Text>Edit profile screen</Text>,
    Profile: () => <Text>Profile screen</Text>,
    RegistrationScreen: () => <Text>Registration screen</Text>,
  };
});

const getAccountDetails = jest.fn();
const logout = jest.fn();

const renderStack = async (account: object) => {
  (useAuthContext as jest.Mock).mockReturnValue({ logout });
  (useAccountContext as jest.Mock).mockReturnValue({ getAccountDetails, ...account });
  await render(
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <AuthenticatedStack />
      </NavigationContainer>
    </PaperProvider>,
  );
  await act(async () => {});
};

beforeEach(() => {
  jest.clearAllMocks();
  getAccountDetails.mockResolvedValue(undefined);
});

it('shows the tabs, with the open one in the primary color', async () => {
  await renderStack({ accountDetails: { displayName: () => 'Ada', id: '1' } });

  expect(screen.getByText('Dashboard screen')).toBeTruthy();
  // Each tab draws its active icon first, then its inactive one.
  const iconColors = (name: string) =>
    queryAllByHostType(name).map(icon => icon.props.fill);
  const colors = [theme.colors.primary, palette.secondary[400]];
  expect(iconColors('HomeIcon')).toEqual(colors);
  expect(iconColors('PersonIcon')).toEqual(colors);
});

it('asks a new user to register', async () => {
  await renderStack({ isNewUser: true });

  expect(screen.getByText('Registration screen')).toBeTruthy();
});

it('shows a spinner while the account loads', async () => {
  await renderStack({ isAccountLoading: true });

  expect(screen.getByRole('progressbar').parent).toHaveStyle({ flex: 1, justifyContent: 'center' });
});

it('logs out when the account can not be loaded', async () => {
  getAccountDetails.mockRejectedValue({ message: 'Unauthorized' });

  await renderStack({});

  expect(logout).toHaveBeenCalledTimes(1);
});
