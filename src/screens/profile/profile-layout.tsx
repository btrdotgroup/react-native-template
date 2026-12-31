import React, { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { useProfileLayoutStyles } from './profile-layout.styles';

const ProfileLayout = ({ children }: PropsWithChildren) => {
  const styles = useProfileLayoutStyles();

  return <View style={styles.container}>{children}</View>;
};

export default ProfileLayout;
