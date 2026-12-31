import { useHeaderHeight } from '@react-navigation/elements';
import React from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, FormControl, Input } from 'react-native-template/src/components';

import { ProfileStackScreenProps } from '../../../../@types/navigation';
import { useToastContext } from '../../../contexts';
import { AsyncError } from '../../../types';
import ProfileLayout from '../profile-layout';

import { useEditProfileStyles } from './edit-profile.styles';
import useProfileUpdateForm from './profile-update-form.hook';

const EditProfile: React.FC<ProfileStackScreenProps<'EditProfile'>> = ({ navigation }) => {
  const headerHeight = useHeaderHeight();
  const { top } = useSafeAreaInsets();
  const styles = useEditProfileStyles();
  const { showToast } = useToastContext();

  const onProfileUpdateSuccess = () => {
    showToast({
      title: 'Profile Updated',
      description: 'Your profile has been updated successfully',
    });
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const onProfileUpdateError = (err: AsyncError) => {
    showToast({
      title: 'Profile Update Failed',
      description: err.message,
    });
  };

  const { formik, isUpdateAccountLoading } = useProfileUpdateForm({
    onProfileUpdateError,
    onProfileUpdateSuccess,
  });

  return (
    <ProfileLayout>
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : top + headerHeight}
        style={styles.container}
      >
        <View style={styles.fields}>
          <FormControl error={formik.errors.firstName} label={'First Name'}>
            <Input
              onChangeText={formik.handleChange('firstName')}
              placeholder={'First Name'}
              value={formik.values.firstName}
            />
          </FormControl>

          <FormControl error={formik.errors.lastName} label={'Last Name'}>
            <Input
              onChangeText={formik.handleChange('lastName')}
              placeholder={'Last Name'}
              value={formik.values.lastName}
            />
          </FormControl>

          <FormControl label={'Phone Number'}>
            <Input value={formik.values.phoneNumber} editable={false} disabled={true} />
          </FormControl>
        </View>

        <Button onClick={() => formik.handleSubmit()} isLoading={isUpdateAccountLoading}>
          Save Changes
        </Button>
      </KeyboardAvoidingView>
    </ProfileLayout>
  );
};

export default EditProfile;
