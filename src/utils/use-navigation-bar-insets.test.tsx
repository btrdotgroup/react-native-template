import { renderHook } from '@testing-library/react-native';
import React, { PropsWithChildren } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useNavigationBarInsets } from './use-navigation-bar-insets.hook';

const wrapper = ({ children }: PropsWithChildren) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { height: 915, width: 412, x: 0, y: 0 },
      insets: { bottom: 48, left: 10, right: 20, top: 24 },
    }}
  >
    {children}
  </SafeAreaProvider>
);

afterEach(() => jest.restoreAllMocks());

it('gives the space the navigation bar takes on Android', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');

  const { result } = await renderHook(() => useNavigationBarInsets(), { wrapper });

  expect(result.current).toEqual({ bottom: 48, left: 10, right: 20 });
});

it('gives no space on iOS', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');

  const { result } = await renderHook(() => useNavigationBarInsets(), { wrapper });

  expect(result.current).toEqual({ bottom: 0, left: 0, right: 0 });
});
