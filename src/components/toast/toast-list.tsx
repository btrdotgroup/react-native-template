import React from 'react';
import { View } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';

import { Toast } from '../../types';

import { useToastListStyles } from './toast-list.styles';

const TOAST_DURATION_IN_MS = 5000;

interface ToastListProps {
  onHide: (id: number) => void;
  toasts: Toast[];
}

const ToastList: React.FC<ToastListProps> = ({ onHide, toasts }) => {
  const styles = useToastListStyles();

  return (
    <View pointerEvents="box-none" style={styles.stack}>
      {toasts.map(({ description, id, isVisible, title }) => (
        <Snackbar
          contentStyle={styles.content}
          duration={TOAST_DURATION_IN_MS}
          key={id}
          onDismiss={() => onHide(id)}
          style={styles.toast}
          visible={isVisible}
          wrapperStyle={styles.wrapper}
        >
          <Text variant="bodySmall" style={styles.title}>
            {title}
          </Text>
          {description && (
            <Text variant="bodySmall" style={styles.description}>
              {description}
            </Text>
          )}
        </Snackbar>
      ))}
    </View>
  );
};

export default ToastList;
