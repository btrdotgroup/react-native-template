import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Button } from 'react-native-template/src/components';

import { ButtonKind } from '../../../types';

import { useTasksErrorStyles } from './tasks-error.styles';

interface TasksErrorProps {
  message: string;
  onTryAgain: () => void;
}

const TasksError: React.FC<TasksErrorProps> = ({ message, onTryAgain }) => {
  const { t } = useTranslation();
  const styles = useTasksErrorStyles();

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  return (
    <View style={styles.container}>
      <Text variant="bodySmall" style={styles.message}>
        {message}
      </Text>
      <Button kind={ButtonKind.LINK} onClick={onTryAgain}>
        {t('task:tryAgain')}
      </Button>
    </View>
  );
};

export default TasksError;
