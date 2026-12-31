import { DdSdkReactNative } from '@datadog/mobile-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import App from '../app';
import { queryAllByHostType } from '../test-utils';

const mockRequest = jest.fn();

jest.mock('axios', () => ({
  create: () => ({
    interceptors: { response: { use: jest.fn() } },
    request: (config: object) => mockRequest(config),
  }),
}));
jest.mock('@datadog/mobile-react-native', () => ({
  ...jest.createMockFromModule<object>('@datadog/mobile-react-native'),
  DatadogProvider: ({ children }: React.PropsWithChildren) => children,
}));
jest.mock('@datadog/mobile-react-native-session-replay', () => ({
  ImagePrivacyLevel: {},
  SessionReplay: {},
  TextAndInputPrivacyLevel: {},
  TouchPrivacyLevel: {},
}));
jest.mock('@datadog/mobile-react-navigation', () => ({
  DdRumReactNavigationTracking: { startTrackingViews: jest.fn() },
}));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('react-native-template/assets/img/logo.svg', () => 'BrandLogo');
jest.mock('react-native-template/assets/icons/add.svg', () => 'AddIcon');
jest.mock('react-native-template/assets/icons/chevron-right.svg', () => 'ChevronRightIcon');
jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/delete.svg', () => 'DeleteIcon');
jest.mock('react-native-template/assets/icons/edit.svg', () => 'EditIcon');
jest.mock('react-native-template/assets/icons/gear.svg', () => 'GearIcon');
jest.mock('react-native-template/assets/icons/home.svg', () => 'HomeIcon');
jest.mock('react-native-template/assets/icons/logout.svg', () => 'LogoutIcon');
jest.mock('react-native-template/assets/icons/person.svg', () => 'PersonIcon');

const ada = { id: 'ada', name: 'Ada', phone: '2025550143', task: 'Call the bank' };
const grace = { id: 'grace', name: 'Grace', phone: '2025550144', task: 'Buy milk' };
const users = [ada, grace];

const loadGraceTasks = jest.fn();

const tasksOf = (user: typeof ada) => ({
  data: { items: [{ description: `Task of ${user.name}`, id: user.id, title: user.task }] },
});

const answer = async ({ data, method, url }: { data?: any; method: string; url: string }) => {
  if (url === '/access-tokens') {
    const user = users.find(({ phone }) => phone === data.phone_number.phone_number);
    return { data: { account_id: user?.id, token: 'token' } };
  }
  const user = users.find(({ id }) => url.startsWith(`/accounts/${id}`));
  if (!user || method === 'delete') {
    return { data: {} };
  }
  if (url.endsWith('/tasks')) {
    return user === grace ? loadGraceTasks() : tasksOf(user);
  }
  return {
    data: {
      first_name: user.name,
      id: user.id,
      last_name: 'Smith',
      phone_number: { country_code: '+1', phone_number: user.phone },
    },
  };
};

const settle = (milliseconds = 1000) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(milliseconds);
  });

const press = async (label: string) => {
  const matches = screen.getAllByText(label);
  await fireEvent.press(matches[matches.length - 1]);
  await settle();
};

const logIn = async (user: typeof ada) => {
  await fireEvent.changeText(screen.getByPlaceholderText('(999) 999-9999'), user.phone);
  await fireEvent.press(screen.getByRole('checkbox'));
  await press('Send OTP');
  for (const [index, digit] of ['1', '2', '3', '4'].entries()) {
    await fireEvent.changeText(queryAllByHostType('TextInput').slice(-4)[index], digit);
    await settle();
  }
  await press('Verify OTP');
};

const logOut = async () => {
  await press('Profile');
  await press('Logout');
};

const deleteAccount = async () => {
  await press('Profile');
  await press('Delete Account');
  await press('Delete');
};

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  await AsyncStorage.clear();
  mockRequest.mockImplementation(answer);
  await render(<App />);
  await settle(3000);
});
afterEach(() => jest.useRealTimers());

describe.each([
  ['logs out', logOut],
  ['deletes their account', deleteAccount],
])('when a user %s and another logs in', (_, leave) => {
  beforeEach(async () => {
    await logIn(ada);
    expect(screen.getByText(ada.task)).toBeTruthy();
    await leave();
    (DdSdkReactNative.setUserInfo as jest.Mock).mockClear();
  });

  it('shows only their own data while and after their tasks load slowly', async () => {
    let finishLoading: (tasks: object) => void = jest.fn();
    loadGraceTasks.mockReturnValue(
      new Promise(resolve => {
        finishLoading = resolve;
      }),
    );

    await logIn(grace);

    expect(loadGraceTasks).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(ada.task)).toBeNull();
    expect(screen.queryByText('task:noTaskFound')).toBeNull();
    expect(screen.getByRole('progressbar')).toBeTruthy();

    finishLoading(tasksOf(grace));
    await settle();

    expect(screen.getByText(grace.task)).toBeTruthy();
    expect(screen.queryByText(ada.task)).toBeNull();
    await press('Profile');
    expect(screen.getByText('Grace Smith')).toBeTruthy();
    expect(DdSdkReactNative.setUserInfo).toHaveBeenCalledTimes(1);
    expect(DdSdkReactNative.setUserInfo).toHaveBeenCalledWith({ id: 'grace', name: 'Grace Smith' });
  });

  it('shows an error instead of the previous tasks when theirs can not be loaded', async () => {
    loadGraceTasks.mockRejectedValue(new Error('Network Error'));

    await logIn(grace);

    expect(screen.getByText(/^Couldn't reach the server/)).toBeTruthy();
    expect(screen.queryByText(ada.task)).toBeNull();
    expect(screen.queryByText('task:noTaskFound')).toBeNull();
    await press('Profile');
    expect(screen.getByText('Grace Smith')).toBeTruthy();
  });
});

it('lets a signed-in user delete a task from its dialog', async () => {
  await logIn(ada);

  await press(' Delete');
  await press('Delete');

  expect(mockRequest).toHaveBeenCalledWith(
    expect.objectContaining({ method: 'delete', url: '/accounts/ada/tasks/ada' }),
  );
  expect(screen.queryByText(ada.task)).toBeNull();
});
