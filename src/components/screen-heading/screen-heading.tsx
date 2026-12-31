import React, { PropsWithChildren } from 'react';
import { Text } from 'react-native-paper';

import { useScreenHeadingStyles } from './screen-heading.styles';

const ScreenHeading: React.FC<PropsWithChildren> = ({ children }) => {
  const styles = useScreenHeadingStyles();

  return (
    <Text accessibilityRole="header" variant="headlineSmall" style={styles.heading}>
      {children}
    </Text>
  );
};

export default ScreenHeading;
