import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../../theme';
import { palette } from '../../theme/palette';
import { SkeletonVariant, SpinnerTypes } from '../../types';
import { FullScreenSpinner, Skeleton, Spinner } from '../index';

const renderWithTheme = (element: React.ReactElement) =>
  render(<PaperProvider theme={theme}>{element}</PaperProvider>);

const spinnerCircles = () =>
  screen
    .getByRole('progressbar')
    .queryAll(({ props }) => Boolean(StyleSheet.flatten(props.style)?.borderColor))
    .map(({ props }) => StyleSheet.flatten(props.style))
    .map(({ borderColor, width }) => ({ color: borderColor, size: width }));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Spinner', () => {
  it.each([
    [SpinnerTypes.PRIMARY, palette.primary[500]],
    [SpinnerTypes.SECONDARY, palette.secondary[50]],
    [SpinnerTypes.TERTIARY, palette.tertiary[500]],
  ])('uses the %s color', async (type, color) => {
    await renderWithTheme(<Spinner type={type} />);

    expect(spinnerCircles()).toEqual([
      { color, size: 20 },
      { color, size: 20 },
    ]);
  });

  it('is large and centered on a full screen', async () => {
    await renderWithTheme(<FullScreenSpinner />);

    expect(screen.getByRole('progressbar').parent).toHaveStyle({
      flex: 1,
      justifyContent: 'center',
    });
    expect(spinnerCircles().map(({ size }) => size)).toEqual([36, 36]);
  });
});

describe('Skeleton', () => {
  it.each([
    [SkeletonVariant.Rect, { borderRadius: theme.radius.md, height: 40, width: 200 }],
    [SkeletonVariant.Rounded, { borderRadius: theme.radius.xl, height: 40, width: 200 }],
    [SkeletonVariant.Circle, { borderRadius: theme.radius.full, height: 40, width: 40 }],
    [SkeletonVariant.Text, { borderRadius: theme.radius.sm, height: 16, width: 200 }],
  ])('shapes the %s variant', async (variant, size) => {
    await renderWithTheme(<Skeleton count={3} height={40} variant={variant} width={200} />);

    const items = screen.getAllByTestId('skeleton-item');
    expect(items).toHaveLength(3);
    expect(StyleSheet.flatten(items[0].props.style)).toMatchObject(size);
  });

  it('shows its children once loaded', async () => {
    const { rerender } = await renderWithTheme(
      <Skeleton>
        <Text>Loaded</Text>
      </Skeleton>,
    );
    expect(screen.queryByText('Loaded')).toBeNull();

    await rerender(
      <PaperProvider theme={theme}>
        <Skeleton isVisible={false}>
          <Text>Loaded</Text>
        </Skeleton>
      </PaperProvider>,
    );

    expect(screen.getByText('Loaded')).toBeTruthy();
    expect(screen.queryByTestId('skeleton-item')).toBeNull();
  });
});
