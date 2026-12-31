import { StyleSheet } from 'react-native';

import { palette } from '../../theme/palette';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  message: {
    color: palette.coolGray[800],
    fontWeight: 'bold',
  },
  title: {
    color: palette.coolGray[800],
    fontWeight: 'bold',
    lineHeight: 20,
  },
});
