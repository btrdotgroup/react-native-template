import { StyleSheet, useWindowDimensions } from 'react-native';

import { palette } from '../../theme/palette';

const WIDE_SCREEN_WIDTH = 768;

export const useScreenHeadingStyles = () => {
  const { width } = useWindowDimensions();

  return StyleSheet.create({
    heading: {
      color: palette.coolGray[800],
      fontSize: width >= WIDE_SCREEN_WIDTH ? 30 : 24,
      fontWeight: '600',
      lineHeight: 32,
    },
  });
};
