import { useMemo } from 'react';

import { useAppTheme } from '../theme';
import { palette } from '../theme/palette';

/**
 * Custom React hook that resolves a color string into its corresponding hex or RGB
 * value, from the palette or the Paper theme, with support for palette shades.
 *
 * @param color - A string identifier for the desired theme color. It may include
 *                an optional shade suffix separated by a dot (e.g., "primary.600").
 *
 * @returns The resolved color value from the theme (e.g., "#ff5722"), or
 *          the original `color` string if the key is not found in the theme.
 *
 * @remarks
 * - Looks in the palette first, then in the theme colors from `useAppTheme`.
 * - Uses `useMemo` for performance optimization, recalculating only when `color`
 *   or the theme changes.
 * - A palette color without a shade resolves to its 500 shade. Theme colors have no shades.
 *
 * @example
 * ```tsx
 * const MyComponent = () => {
 *   const textColor = useThemeColor("primary.700");
 *   return <Text style={{ color: textColor }}>Hello, world!</Text>;
 * };
 * ```
 */
export const useThemeColor = (color: string): string => {
  const { colors } = useAppTheme();

  return useMemo(() => {
    const [colorKey, shade = '500'] = color.split('.');
    const shades: Record<string, string> | undefined = palette[colorKey as keyof typeof palette];
    if (shades) {
      return shades[shade] ?? color;
    }

    const themeColor = colors[color as keyof typeof colors];
    return typeof themeColor === 'string' ? themeColor : color;
  }, [color, colors]);
};
