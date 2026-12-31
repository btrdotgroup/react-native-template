import 'whatwg-fetch';
import 'react-native-gesture-handler/jestSetup';
import '@testing-library/jest-native/extend-expect';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

jest.mock('react-native-keychain', () => {
  const entries = new Map();

  return {
    ACCESSIBLE: { AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AccessibleAfterFirstUnlockThisDeviceOnly' },
    getGenericPassword: jest.fn(async ({ service }) => entries.get(service) ?? false),
    resetGenericPassword: jest.fn(async ({ service }) => {
      entries.delete(service);
      return true;
    }),
    setGenericPassword: jest.fn(async (username, password, { service }) => {
      entries.set(service, { password, service, storage: 'keychain', username });
      return { service, storage: 'keychain' };
    }),
  };
});

jest.mock('react-native-config', () => ({ __esModule: true, default: {} }));

jest.mock('@datadog/mobile-react-native');

jest.mock('react-i18next', () => ({
  // this mock makes sure any components using the translation hook can use it without a warning being shown
  useTranslation: () => {
    return {
      t: str => str,
      i18n: {
        changeLanguage: () => new Promise(() => {}),
      },
    };
  },
  initReactI18next: {
    type: '3rdParty',
    init: jest.fn(),
  },
}));
