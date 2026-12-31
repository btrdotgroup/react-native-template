import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Config from 'react-native-config';
import GearIcon from 'react-native-template/assets/icons/gear.svg';
import { Button } from 'react-native-template/src/components';
import { ButtonKind } from 'react-native-template/src/types/button';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

import ChangeApiUrlModal from './change-api-url-modal';

const useChangeApiUrlStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    buttonContainer: {
      paddingTop: spacing.sm,
    },
  });
};

const ChangeApiUrlButton = () => {
  const isNonProdEnv = Config.ENVIRONMENT !== 'production';

  const styles = useChangeApiUrlStyles();

  const [isChangeAPIUrlModalOpen, setIsChangeAPIUrlModalOpen] = useState(false);

  if (!isNonProdEnv) {
    return null;
  }

  return (
    isNonProdEnv && (
      <>
        <View style={styles.buttonContainer}>
          <Button
            kind={ButtonKind.LINK}
            onClick={() => setIsChangeAPIUrlModalOpen(true)}
            startEnhancer={<GearIcon width={24} height={24} fill={palette.secondary[100]} />}
          />
        </View>
        <ChangeApiUrlModal
          handleModalClose={() => setIsChangeAPIUrlModalOpen(false)}
          isModalOpen={isChangeAPIUrlModalOpen}
        />
      </>
    )
  );
};

export default ChangeApiUrlButton;
