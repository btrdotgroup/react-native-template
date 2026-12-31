import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

import { AuthOptions } from '../constants';
import { AccessToken } from '../types';

const { AccessTokenSavedFlagKey, AccessTokenStorageKey } = AuthOptions;

const keychainEntry = { service: AccessTokenStorageKey };

export class AccessTokenStorageService {
  public static async getAccessToken(): Promise<AccessToken | null> {
    const stored = await AsyncStorage.getMany([AccessTokenStorageKey, AccessTokenSavedFlagKey]);

    const tokenFromOlderVersion = stored[AccessTokenStorageKey];

    if (stored[AccessTokenSavedFlagKey]) {
      if (tokenFromOlderVersion) {
        await AsyncStorage.removeItem(AccessTokenStorageKey).catch(error =>
          console.warn('Failed to delete the old copy of the access token:', error),
        );
      }
      const credentials = await Keychain.getGenericPassword(keychainEntry);
      return credentials ? (JSON.parse(credentials.password) as AccessToken) : null;
    }

    if (tokenFromOlderVersion) {
      const token = JSON.parse(tokenFromOlderVersion) as AccessToken;
      await AccessTokenStorageService.saveAccessToken(token).catch(error =>
        console.warn('Failed to move the access token to secure storage:', error),
      );
      return token;
    }

    // iOS keeps Keychain items when the app is deleted, but not AsyncStorage. Without the flag,
    // any token in the Keychain was left by an earlier install.
    await Keychain.resetGenericPassword(keychainEntry);
    return null;
  }

  public static async saveAccessToken(token: AccessToken): Promise<void> {
    await Keychain.setGenericPassword(AccessTokenStorageKey, JSON.stringify(token), {
      ...keychainEntry,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.setItem(AccessTokenSavedFlagKey, 'true');
    await AsyncStorage.removeItem(AccessTokenStorageKey);
  }

  public static async removeAccessToken(): Promise<void> {
    // The flag goes first: if the Keychain fails to delete the token, the next start wipes it.
    try {
      await AsyncStorage.removeMany([AccessTokenSavedFlagKey, AccessTokenStorageKey]);
    } finally {
      await Keychain.resetGenericPassword(keychainEntry);
    }
  }
}
