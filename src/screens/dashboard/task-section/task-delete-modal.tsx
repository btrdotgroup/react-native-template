import { t } from 'i18next';
import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import DeleteIcon from 'react-native-template/assets/icons/delete.svg';
import { Button, Modal } from 'react-native-template/src/components';
import { useTaskContext, useToastContext } from 'react-native-template/src/contexts';
import { AsyncError, Task } from 'react-native-template/src/types';
import { ButtonKind, ButtonColor } from 'react-native-template/src/types/button';

import { palette } from '../../../theme/palette';

import { styles } from './task-delete-modal.styles';

interface TaskDeleteModalProps {
  handleModalClose: () => void;
  isModalOpen: boolean;
  task: Task;
}

const TaskDeleteModal: React.FC<TaskDeleteModalProps> = ({
  task,
  handleModalClose,
  isModalOpen,
}) => {
  const { deleteTask, isDeleteTaskLoading } = useTaskContext();
  const { showToast } = useToastContext();

  const onTaskOperationComplete = (desc: string) => {
    showToast({
      title: 'Success',
      description: desc,
    });
  };

  const onTaskOperationFailure = (err: AsyncError) => {
    showToast({
      title: 'Error',
      description: err.message,
    });
  };

  const handleDeleteTask = () => {
    deleteTask(task)
      .then(() => {
        onTaskOperationComplete(t('task:deleteTaskSuccess'));
        handleModalClose();
      })
      .catch(err => {
        onTaskOperationFailure(err);
      });
  };

  return (
    <Modal isModalOpen={isModalOpen} handleModalClose={handleModalClose}>
      <Modal.Header title="Delete Task" onClose={handleModalClose} />
      <Modal.Body>
        <Text style={styles.message} variant="bodySmall">
          Are you sure you want to delete this task?
        </Text>
      </Modal.Body>
      <Modal.Footer>
        <View style={styles.action}>
          <Button onClick={handleModalClose} kind={ButtonKind.OUTLINED}>
            Cancel
          </Button>
        </View>
        <View style={styles.action}>
          <Button
            isLoading={isDeleteTaskLoading}
            onClick={handleDeleteTask}
            kind={ButtonKind.CONTAINED}
            color={ButtonColor.DANGER}
            startEnhancer={<DeleteIcon width={16} height={16} fill={palette.secondary[50]} />}
          >
            Delete
          </Button>
        </View>
      </Modal.Footer>
    </Modal>
  );
};

export default TaskDeleteModal;
