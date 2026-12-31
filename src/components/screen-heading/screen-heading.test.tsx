import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { Dimensions } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../../theme';
import { ScreenHeading } from '../index';

it.each([
  ['a phone', 393, 24],
  ['a tablet or a phone in landscape', 768, 30],
])('sizes the heading for %s', async (_, width, fontSize) => {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ fontScale: 1, height: 800, scale: 1, width });

  await render(
    <PaperProvider theme={theme}>
      <ScreenHeading>Tasks</ScreenHeading>
    </PaperProvider>,
  );

  expect(screen.getByText('Tasks')).toHaveStyle({ fontSize });
});
