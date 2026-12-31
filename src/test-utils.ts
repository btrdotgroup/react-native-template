import { screen } from '@testing-library/react-native';

export const queryAllByHostType = (type: string) =>
  screen.container.queryAll(element => element.type === type);

export const getByHostType = (type: string) => {
  const elements = queryAllByHostType(type);
  expect(elements).toHaveLength(1);
  return elements[0];
};
