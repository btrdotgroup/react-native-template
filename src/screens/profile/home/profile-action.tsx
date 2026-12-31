import React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';
import ChevronRightIcon from 'react-native-template/assets/icons/chevron-right.svg';

import { useAppTheme } from '../../../theme';

import { useProfileActionStyles } from './profile-action.styles';

interface ProfileActionProps {
  icon: React.ReactNode;
  onPress: () => void;
  title: string;
}

const ProfileAction: React.FC<ProfileActionProps> = ({ icon, onPress, title }) => {
  const { colors } = useAppTheme();
  const styles = useProfileActionStyles();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.label}>
        {icon}
        <Text variant="bodyMedium" style={styles.title}>
          {title}
        </Text>
      </View>
      <ChevronRightIcon width={20} height={20} fill={colors.primary} />
    </Pressable>
  );
};

export default ProfileAction;
