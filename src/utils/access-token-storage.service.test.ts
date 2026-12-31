import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

import { AuthOptions } from '../constants';
import { AccessToken } from '../types';

import { AccessTokenStorageService } from './access-token-storage.service';

const service = AuthOptions.AccessTokenStorageKey;
const token = new AccessToken({ account_id: 'account-1', token: 'token-1' });
const otherToken = new AccessToken({ account_id: 'account-2', token: 'token-2' });

const getKeychainToken = async () => {
  const credentials = await Keychain.getGenericPassword({ service });
  return credentials && JSON.parse(credentials.password);
};

const saveTokenLikeOlderVersion = (oldToken: AccessToken) =>
  AsyncStorage.setItem(AuthOptions.AccessTokenStorageKey, JSON.stringify(oldToken));

beforeEach(async () => {
  await AsyncStorage.clear();
  await Keychain.resetGenericPassword({ service });
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('saving, reading and deleting', () => {
  it('reads back the saved token', async () => {
    await AccessTokenStorageService.saveAccessToken(token);

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
  });

  it('saves the token only in the keychain, for this device only', async () => {
    await AccessTokenStorageService.saveAccessToken(token);

    expect(await getKeychainToken()).toEqual(token);
    expect(Keychain.setGenericPassword).toHaveBeenLastCalledWith(
      expect.any(String),
      expect.any(String),
      { accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY, service },
    );
    const keys = await AsyncStorage.getAllKeys();
    const values = Object.values(await AsyncStorage.getMany(keys));
    expect(values.join()).not.toContain(token.token);
  });

  it('deletes the token', async () => {
    await AccessTokenStorageService.saveAccessToken(token);
    await AccessTokenStorageService.removeAccessToken();

    expect(await getKeychainToken()).toBe(false);
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
  });

  it('stays signed out when the keychain fails to delete the token', async () => {
    await AccessTokenStorageService.saveAccessToken(token);
    jest.mocked(Keychain.resetGenericPassword).mockRejectedValueOnce(new Error('keychain'));
    await expect(AccessTokenStorageService.removeAccessToken()).rejects.toThrow('keychain');
    expect(await getKeychainToken()).toEqual(token);

    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
    expect(await getKeychainToken()).toBe(false);
  });

  it('deletes the keychain token even when AsyncStorage fails', async () => {
    await AccessTokenStorageService.saveAccessToken(token);
    jest.spyOn(AsyncStorage, 'removeMany').mockRejectedValueOnce(new Error('storage'));

    await expect(AccessTokenStorageService.removeAccessToken()).rejects.toThrow('storage');
    expect(await getKeychainToken()).toBe(false);
  });

  it('keeps the token when AsyncStorage cannot be read', async () => {
    await AccessTokenStorageService.saveAccessToken(token);
    jest.spyOn(AsyncStorage, 'getMany').mockRejectedValueOnce(new Error('storage'));

    await expect(AccessTokenStorageService.getAccessToken()).rejects.toThrow('storage');
    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
  });
});

describe('updating from a version that kept the token in AsyncStorage', () => {
  it('moves the token once and deletes the old copy', async () => {
    await saveTokenLikeOlderVersion(token);
    jest.mocked(Keychain.setGenericPassword).mockClear();

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await getKeychainToken()).toEqual(token);
    expect(await AsyncStorage.getItem(AuthOptions.AccessTokenStorageKey)).toBeNull();

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(Keychain.setGenericPassword).toHaveBeenCalledTimes(1);
  });

  it('replaces a token left in the keychain by an earlier install', async () => {
    await Keychain.setGenericPassword('user', JSON.stringify(otherToken), { service });
    await saveTokenLikeOlderVersion(token);

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await getKeychainToken()).toEqual(token);
  });

  it('keeps the old copy when the keychain fails, and moves it on the next start', async () => {
    await saveTokenLikeOlderVersion(token);
    jest.mocked(Keychain.setGenericPassword).mockRejectedValueOnce(new Error('keychain'));

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await AsyncStorage.getItem(AuthOptions.AccessTokenStorageKey)).not.toBeNull();

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await getKeychainToken()).toEqual(token);
    expect(await AsyncStorage.getItem(AuthOptions.AccessTokenStorageKey)).toBeNull();
  });
});

describe('when the move is interrupted', () => {
  it('keeps the old copy until the new one can be read back', async () => {
    await saveTokenLikeOlderVersion(token);
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('storage'));

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await AsyncStorage.getItem(AuthOptions.AccessTokenStorageKey)).toBeNull();
  });

  it('never uses a leftover keychain token after a failed save', async () => {
    await Keychain.setGenericPassword('user', JSON.stringify(otherToken), { service });
    jest.mocked(Keychain.setGenericPassword).mockRejectedValueOnce(new Error('keychain'));
    await expect(AccessTokenStorageService.saveAccessToken(token)).rejects.toThrow('keychain');

    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
  });

  it('stays signed out when the user signs out before the move succeeds', async () => {
    await saveTokenLikeOlderVersion(token);
    jest.mocked(Keychain.setGenericPassword).mockRejectedValueOnce(new Error('keychain'));
    await AccessTokenStorageService.getAccessToken();
    await AccessTokenStorageService.removeAccessToken();

    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
  });

  it('prefers the keychain token over an old copy that could not be deleted', async () => {
    await saveTokenLikeOlderVersion(otherToken);
    jest.spyOn(AsyncStorage, 'removeItem').mockRejectedValueOnce(new Error('storage'));
    await expect(AccessTokenStorageService.saveAccessToken(token)).rejects.toThrow('storage');

    expect(await AccessTokenStorageService.getAccessToken()).toEqual(token);
    expect(await AsyncStorage.getItem(AuthOptions.AccessTokenStorageKey)).toBeNull();
  });
});

describe('a fresh install', () => {
  it('starts signed out', async () => {
    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
  });

  it('wipes a token left in the keychain by an earlier install', async () => {
    await AccessTokenStorageService.saveAccessToken(token);
    await AsyncStorage.clear();

    expect(await AccessTokenStorageService.getAccessToken()).toBeNull();
    expect(await getKeychainToken()).toBe(false);
  });
});
