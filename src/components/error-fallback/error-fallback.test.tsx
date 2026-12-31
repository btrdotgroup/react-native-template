import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { theme } from '../../theme';
import { ErrorFallback } from '../index';

it('shows the error message inside the safe area', () => {
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { height: 800, width: 400, x: 0, y: 0 },
        insets: { bottom: 34, left: 0, right: 0, top: 59 },
      }}
    >
      <PaperProvider theme={theme}>
        <ErrorFallback />
      </PaperProvider>
    </SafeAreaProvider>,
  );

  expect(screen.getByText('error:oops!')).toBeTruthy();
  expect(screen.getByText('error:somethingWrong')).toBeTruthy();
  const [container] = screen.UNSAFE_getByType(ErrorFallback).findAllByType(View);
  expect(StyleSheet.flatten(container.props.style)).toMatchObject({
    paddingBottom: 34,
    paddingTop: 59,
  });
});
