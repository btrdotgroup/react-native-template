import 'react-native';
import { render } from '@testing-library/react-native';
import React from 'react';

import App from './app';

test('App', async () => {
  const component = <App />;

  await render(component);

  expect(component).toBeDefined();
});
