import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Spinner } from 'react-native-template/src/components';

import { TaskOperation } from '../../../constants';
import { useTaskContext, useToastContext } from '../../../contexts';
import { APIError, AsyncError, Nullable, SpinnerSize, Task } from '../../../types';

import TaskCard from './task';
import TaskAddEditModal from './task-add-edit-modal';
import TaskHeader from './task-header';
import { useTaskSectionStyles } from './task-section.styles';
import TasksError from './tasks-error';

const TaskSection = () => {
  const { tasks, getTasks } = useTaskContext();
  const { t } = useTranslation();
  const styles = useTaskSectionStyles();
  const { showToast } = useToastContext();

  const [taskOperation, setTaskOperation] = useState<Nullable<TaskOperation>>(null);
  const [isAddEditTaskModalOpen, setIsAddEditTaskModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Nullable<Task>>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tasksError, setTasksError] = useState<Nullable<string>>(null);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      await getTasks();
      setTasksError(null);
    } catch (err) {
      setTasksError(err instanceof APIError ? err.message : t('error:somethingWrong'));
    }
    setIsLoading(false);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadTasks().then(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    loadTasks();
  }, []);

  const onTaskOperationComplete = (description: string, savedTask: Nullable<Task> = null) => {
    setTaskToEdit(savedTask);
    showToast({
      title: 'Success',
      description,
    });
  };

  const onTaskOperationFailure = (err: AsyncError) => {
    showToast({
      title: 'Error',
      description: err.message,
    });
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setTaskOperation(TaskOperation.EDIT);
    setIsAddEditTaskModalOpen(true);
  };

  const renderNoTasks = () => {
    if (isLoading) {
      return <Spinner size={SpinnerSize.LARGE} />;
    }
    return tasksError ? null : <Text variant="bodySmall">{t('task:noTaskFound')}</Text>;
  };

  return (
    <View style={styles.container}>
      <TaskHeader
        onHeaderButtonPress={() => {
          setTaskOperation(TaskOperation.ADD);
          setIsAddEditTaskModalOpen(true);
        }}
      />
      {tasksError && !isLoading && <TasksError message={tasksError} onTryAgain={onRefresh} />}
      <View style={styles.list}>
        {tasks.length > 0 ? (
          <ScrollView
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {tasks.map(task => (
              <View key={task.id} style={styles.task}>
                <TaskCard task={task} handleEditTask={handleEditTask} />
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.empty}>{renderNoTasks()}</View>
        )}
      </View>

      <TaskAddEditModal
        isModalOpen={isAddEditTaskModalOpen}
        onTaskOperationComplete={onTaskOperationComplete}
        onTaskOperationFailure={onTaskOperationFailure}
        setModalOpen={setIsAddEditTaskModalOpen}
        task={taskToEdit}
        taskOperation={taskOperation}
      />
    </View>
  );
};

export default TaskSection;
