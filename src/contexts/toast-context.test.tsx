import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { DeviceEventEmitter, Dimensions, Platform, StyleSheet, Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryAllByHostType } from '../test-utils';
import { theme } from '../theme';

import { ToastContextProvider, useToastContext } from './index';

const Screen = () => {
  const { showToast } = useToastContext();

  return (
    <>
      <Text onPress={() => showToast({ title: 'Saved', description: 'Your task is saved' })}>
        Save
      </Text>
      <Text onPress={() => showToast({ title: 'Deleted' })}>Delete</Text>
    </>
  );
};

const wait = async (milliseconds: number) => {
  for (let passed = 0; passed < milliseconds; passed += 100) {
    await act(() => jest.advanceTimersByTime(100));
  }
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const renderScreen = () =>
  render(
    <PaperProvider theme={theme}>
      <ToastContextProvider>
        <Screen />
      </ToastContextProvider>
    </PaperProvider>,
  );

it('shows the title and description, then hides them after five seconds', async () => {
  await renderScreen();
  await fireEvent.press(screen.getByText('Save'));
  await wait(4500);

  expect(screen.getByText('Saved')).toBeTruthy();
  expect(screen.getByText('Your task is saved')).toBeTruthy();

  await wait(1500);
  expect(screen.queryByText('Saved')).toBeNull();
});

it('keeps an earlier toast on screen when another one is shown', async () => {
  await renderScreen();
  await fireEvent.press(screen.getByText('Save'));
  await wait(3000);
  await fireEvent.press(screen.getByText('Delete'));

  expect(screen.getByText('Saved')).toBeTruthy();
  expect(screen.getByText('Deleted')).toBeTruthy();

  await wait(3000);
  expect(screen.queryByText('Saved')).toBeNull();
  expect(screen.getByText('Deleted')).toBeTruthy();
});

it('keeps clear of the notch in landscape', async () => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { height: 393, width: 852, x: 0, y: 0 },
        insets: { bottom: 21, left: 59, right: 59, top: 0 },
      }}
    >
      <PaperProvider theme={theme}>
        <ToastContextProvider>
          <Screen />
        </ToastContextProvider>
      </PaperProvider>
    </SafeAreaProvider>,
  );
  await fireEvent.press(screen.getByText('Delete'));

  const wrappers = queryAllByHostType('View').map(({ props }) => StyleSheet.flatten(props.style));
  expect(wrappers).toContainEqual(expect.objectContaining({ paddingHorizontal: 59 }));
});

it('moves above the keyboard on Android', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  await renderScreen();
  await fireEvent.press(screen.getByText('Delete'));
  const { height } = Dimensions.get('window');
  const getBottoms = () =>
    queryAllByHostType('View').map(({ props }) => StyleSheet.flatten(props.style)?.bottom);
  expect(getBottoms()).toContain(50);

  await act(() => {
    DeviceEventEmitter.emit('keyboardDidShow', {
      duration: 0,
      easing: 'keyboard',
      endCoordinates: { height: 300, screenX: 0, screenY: height - 300, width: 400 },
    });
  });

  expect(getBottoms()).toContain(350);
});
