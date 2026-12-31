import { LayoutRectangle, StyleSheet, useWindowDimensions } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';
import { useNavigationBarInsets } from '../../../utils';

const MENU_MAX_HEIGHT = 216;

export const useCountrySelectStyles = (
  buttonLayout: LayoutRectangle = { height: 0, width: 0, x: 0, y: 0 },
) => {
  const { radius, spacing } = useAppTheme();
  const { height: windowHeight } = useWindowDimensions();
  const { bottom } = useNavigationBarInsets();

  const spaceAbove = buttonLayout.y;
  const buttonBottom = buttonLayout.y + buttonLayout.height;
  const spaceBelow = windowHeight - bottom - buttonBottom;
  const opensBelow = spaceBelow >= Math.min(MENU_MAX_HEIGHT, spaceAbove);

  return StyleSheet.create({
    button: {
      borderColor: palette.secondary[300],
      borderRadius: radius.sm,
      borderWidth: 1,
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    menuArea: {
      left: buttonLayout.x,
      position: 'absolute',
      ...(opensBelow
        ? { bottom, top: buttonBottom }
        : { height: spaceAbove, justifyContent: 'flex-end', top: 0 }),
    },
    menu: {
      backgroundColor: palette.secondary[50],
      borderRadius: radius.sm,
      flexShrink: 1,
      maxHeight: Math.min(MENU_MAX_HEIGHT, opensBelow ? spaceBelow : spaceAbove),
      paddingVertical: spacing.sm,
    },
    option: {
      height: 'auto',
      minWidth: 0,
      paddingVertical: spacing.sm,
    },
    optionContent: {
      marginLeft: 0,
      minWidth: 0,
      paddingHorizontal: spacing.md,
    },
    optionText: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 24,
    },
  });
};
