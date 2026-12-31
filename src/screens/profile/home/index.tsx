import React, { useState } from 'react';
import { View } from 'react-native';
import { Divider } from 'react-native-paper';
import DeleteIcon from 'react-native-template/assets/icons/delete.svg';
import LogoutIcon from 'react-native-template/assets/icons/logout.svg';
import { Button } from 'react-native-template/src/components';

import { ProfileStackScreenProps } from '../../../../@types/navigation';
import { useAccountContext, useAuthContext, useToastContext } from '../../../contexts';
import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';
import { AsyncError } from '../../../types';
import ProfileLayout from '../profile-layout';

import AccountDeleteModal from './account-delete-modal';
import ProfileAction from './profile-action';
import ProfileInfoSection from './profile-info-section';
import { useProfileStyles } from './profile.styles';

const Profile: React.FC<ProfileStackScreenProps<'Home'>> = ({ navigation }) => {
  const { colors } = useAppTheme();
  const styles = useProfileStyles();
  const { showToast } = useToastContext();

  const [isAccountDeleteModalOpen, setIsAccountDeleteModalOpen] = useState(false);

  const { deleteAccount, isDeleteAccountLoading, accountDetails } = useAccountContext();
  const { logout } = useAuthContext();

  const handleAccountDeleteSuccess = () => {
    logout();
    showToast({
      title: 'Account Deleted',
      description: 'Your account has been deleted successfully',
    });
  };

  const handleAccountDeleteError = (err: AsyncError) => {
    showToast({
      title: 'Account Deletion Failed',
      description: err.message,
    });
  };

  const handleDeleteAccount = async () => {
    setIsAccountDeleteModalOpen(false);
    deleteAccount()
      .then(() => {
        handleAccountDeleteSuccess();
      })
      .catch((err: AsyncError) => {
        handleAccountDeleteError(err);
      });
  };

  const handleEditProfilePress = () => {
    navigation.navigate('EditProfile');
  };

  return (
    <ProfileLayout>
      <View style={styles.sections}>
        <ProfileInfoSection
          accountDetails={accountDetails}
          handleEditProfilePress={handleEditProfilePress}
        />
        <Divider bold style={styles.divider} />
        <ProfileAction
          title={'Delete Account'}
          icon={<DeleteIcon width={20} height={20} fill={colors.primary} />}
          onPress={() => setIsAccountDeleteModalOpen(true)}
        />
      </View>

      <AccountDeleteModal
        handleDeleteAccountPress={handleDeleteAccount}
        isDeleteAccountLoading={isDeleteAccountLoading}
        isModalOpen={isAccountDeleteModalOpen}
        setIsModalOpen={setIsAccountDeleteModalOpen}
      />

      <View style={styles.logout}>
        <Button
          onClick={logout}
          startEnhancer={<LogoutIcon width={20} height={20} fill={palette.secondary[50]} />}
        >
          Logout
        </Button>
      </View>
    </ProfileLayout>
  );
};

export default Profile;
