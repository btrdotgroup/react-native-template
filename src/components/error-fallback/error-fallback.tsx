import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from './error-fallback.styles';

const ErrorFallback: React.FC = () => {
  const { t } = useTranslation();
  const { bottom, left, right, top } = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: bottom, paddingLeft: left, paddingRight: right, paddingTop: top },
      ]}
    >
      <Text variant="bodyLarge" style={styles.title}>
        {t('error:oops')}!
      </Text>
      <Text variant="bodyMedium" style={styles.message}>
        {t('error:somethingWrong')}
      </Text>
    </View>
  );
};

export default ErrorFallback;
