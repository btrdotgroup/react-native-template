import { renderHook } from '@testing-library/react-native';
import React, { PropsWithChildren } from 'react';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../theme';
import { palette } from '../theme/palette';

import { useThemeColor } from './use-theme-color.hook';

const wrapper = ({ children }: PropsWithChildren) => (
  <PaperProvider theme={theme}>{children}</PaperProvider>
);

it.each([
  ['a palette color with a shade', 'danger.600', palette.danger[600]],
  ['a palette color without a shade', 'primary', palette.primary[500]],
  ['a theme color', 'onSurface', theme.colors.onSurface],
  ['a palette color with an unknown shade', 'primary.950', 'primary.950'],
  ['a theme color with a shade', 'error.50', 'error.50'],
  ['a color value', '#123456', '#123456'],
  ['an unknown name', 'unknown.500', 'unknown.500'],
  ['a theme entry that is not a color', 'elevation', 'elevation'],
])('resolves %s', async (_, color, expected) => {
  const { result } = await renderHook(() => useThemeColor(color), { wrapper });

  expect(result.current).toBe(expected);
});
