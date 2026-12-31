import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Keychain from 'react-native-keychain';

import { AuthOptions } from '../constants';
import { PhoneNumber } from '../types';

import { AuthContextProvider, useAuthContext } from './auth-context';

jest.mock('../services', () => ({
  AuthService: jest.fn(() => ({
    verifyOTP: async () => ({ data: { account_id: 'account-1', token: 'token-1' } }),
  })),
}));

const service = AuthOptions.AccessTokenStorageKey;
const phoneNumber = new PhoneNumber({ country_code: '91', phone_number: '9999999999' });
const token = { accountId: 'account-1', token: 'token-1' };

const startApp = async () => {
  const app = await renderHook(() => useAuthContext(), { wrapper: AuthContextProvider });
  await waitFor(() => expect(app.result.current.isAuthLoading).toBe(false));
  return app;
};

const signIn = async () => {
  const app = await startApp();
  await act(() => app.result.current.verifyOTP('1234', phoneNumber));
  return app;
};

beforeEach(async () => {
  await AsyncStorage.clear();
  await Keychain.resetGenericPassword({ service });
});
afterEach(() => jest.restoreAllMocks());

it('keeps the user signed in after a restart', async () => {
  const app = await signIn();
  expect(app.result.current.isUserAuthenticated).toBe(true);
  await app.unmount();

  const { result } = await startApp();
  expect(result.current.isUserAuthenticated).toBe(true);
  expect(result.current.getAccessToken()).toEqual(token);
});

it('removes the token on sign out', async () => {
  const app = await signIn();
  await act(async () => app.result.current.logout());

  expect(app.result.current.isUserAuthenticated).toBe(false);
  expect(app.result.current.getAccessToken).toThrow('User is not authenticated');
  expect(await Keychain.getGenericPassword({ service })).toBe(false);
  await app.unmount();

  const { result } = await startApp();
  expect(result.current.isUserAuthenticated).toBe(false);
});

it('keeps the user signed in after updating from an older version', async () => {
  await AsyncStorage.setItem(AuthOptions.AccessTokenStorageKey, JSON.stringify(token));

  const { result } = await startApp();
  expect(result.current.isUserAuthenticated).toBe(true);
  expect(result.current.getAccessToken()).toEqual(token);
});

it('still signs in when the keychain cannot save the token', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(Keychain.setGenericPassword).mockRejectedValueOnce(new Error('keychain'));

  const { result } = await signIn();
  expect(result.current.isUserAuthenticated).toBe(true);
  expect(result.current.getAccessToken()).toEqual(token);
});

it('still signs out when the keychain cannot delete the token', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  const { result } = await signIn();
  jest.mocked(Keychain.resetGenericPassword).mockRejectedValueOnce(new Error('keychain'));
  await act(async () => result.current.logout());

  expect(result.current.isUserAuthenticated).toBe(false);
  expect(result.current.getAccessToken).toThrow('User is not authenticated');
});

it('shows the user as signed out when the token cannot be read', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AsyncStorage, 'getMany').mockRejectedValueOnce(new Error('storage'));

  const { result } = await startApp();
  expect(result.current.isUserAuthenticated).toBe(false);
});
