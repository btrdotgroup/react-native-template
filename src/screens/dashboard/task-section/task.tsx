import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import DeleteIcon from 'react-native-template/assets/icons/delete.svg';
import EditIcon from 'react-native-template/assets/icons/edit.svg';
import { Button } from 'react-native-template/src/components';
import { Task } from 'react-native-template/src/types';
import { ButtonKind } from 'react-native-template/src/types/button';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

import TaskDeleteModal from './task-delete-modal';
import { useTaskStyles } from './task.style';

interface TaskProps {
  task: Task;
  handleEditTask: (task: Task) => void;
}

const TaskCard: React.FC<TaskProps> = ({ task, handleEditTask }) => {
  const { description, title } = task;

  const { colors } = useAppTheme();

  const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] = useState(false);

  const styles = useTaskStyles();

  const handleDeleteTask = () => {
    setIsDeleteTaskModalOpen(true);
  };

  const handleCloseDeleteTaskModal = () => {
    setIsDeleteTaskModalOpen(false);
  };

  return (
    <>
      <Card
        contentStyle={styles.cardContent}
        elevation={Platform.OS === 'android' ? 2 : 0}
        style={styles.card}
      >
        <Card.Title
          title={title}
          titleNumberOfLines={0}
          titleStyle={styles.titleText}
          titleVariant="titleMedium"
          style={styles.title}
        />
        <Card.Content style={styles.description}>
          <Text variant="bodySmall">{description}</Text>
        </Card.Content>
        <Card.Actions style={styles.actions}>
          <View style={styles.container}>
            <Button
              kind={ButtonKind.LINK}
              startEnhancer={<EditIcon width={16} height={16} fill={colors.primary} />}
              onClick={() => handleEditTask(task)}
            >
              Edit
            </Button>

            <Button
              kind={ButtonKind.LINK}
              startEnhancer={<DeleteIcon width={16} height={16} fill={palette.danger[600]} />}
              onClick={handleDeleteTask}
            >
              <Text variant="bodySmall" style={styles.deleteText}>
                {' Delete'}
              </Text>
            </Button>
          </View>
        </Card.Actions>
      </Card>
      <TaskDeleteModal
        task={task}
        handleModalClose={handleCloseDeleteTaskModal}
        isModalOpen={isDeleteTaskModalOpen}
      />
    </>
  );
};

export default TaskCard;
