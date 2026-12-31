import React from 'react';
import { View } from 'react-native';
import { Avatar, Text } from 'react-native-paper';
import EditIcon from 'react-native-template/assets/icons/edit.svg';
import { Button } from 'react-native-template/src/components';
import { ButtonKind, ButtonSize } from 'react-native-template/src/types/button';

import { useAppTheme } from '../../../theme';
import { Account, Nullable } from '../../../types';

import { useProfileInfoStyles } from './profile-info-section.styles';

interface ProfileInfoSectionProps {
  accountDetails: Nullable<Account>;
  handleEditProfilePress: () => void;
}

const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({
  accountDetails,
  handleEditProfilePress,
}) => {
  const { colors } = useAppTheme();
  const styles = useProfileInfoStyles();

  return (
    <View style={styles.container}>
      <Avatar.Text
        label={accountDetails?.initials() || '?'}
        labelStyle={styles.avatarText}
        size={48}
        style={styles.avatar}
      />
      <View style={styles.nameRow}>
        <Text variant="headlineSmall" style={styles.name}>
          {accountDetails?.displayName()}
        </Text>
        <Button
          kind={ButtonKind.LINK}
          onClick={handleEditProfilePress}
          size={ButtonSize.COMPACT}
          startEnhancer={<EditIcon width={20} height={20} fill={colors.primary} />}
        />
      </View>
      <Text variant="bodySmall">{accountDetails?.phoneNumber.getFormattedPhoneNumber()}</Text>
    </View>
  );
};

export default ProfileInfoSection;
