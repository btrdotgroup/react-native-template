import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { ToastContextProvider, useTaskContext } from '../../../contexts';
import { getByHostType } from '../../../test-utils';
import { theme } from '../../../theme';
import { APIError, Task } from '../../../types';

import TaskSection from './index';

jest.mock('react-native-template/assets/icons/add.svg', () => 'AddIcon');
jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/delete.svg', () => 'DeleteIcon');
jest.mock('react-native-template/assets/icons/edit.svg', () => 'EditIcon');
jest.mock('../../../contexts', () => ({
  ...jest.requireActual('../../../contexts'),
  useTaskContext: jest.fn(),
}));

const task = { id: '1', title: 'Buy milk', description: 'Two litres' } as Task;

const addTask = jest.fn();
const deleteTask = jest.fn();
const getTasks = jest.fn();
const updateTask = jest.fn();

const showTasks = (tasks: Task[]) =>
  (useTaskContext as jest.Mock).mockImplementation(() => ({
    addTask,
    deleteTask,
    getTasks,
    tasks,
    updateTask,
  }));

const taskSection = () => (
  <PaperProvider theme={theme}>
    <ToastContextProvider>
      <TaskSection />
    </ToastContextProvider>
  </PaperProvider>
);

const renderTasks = (tasks = [task]) => {
  showTasks(tasks);
  updateTask.mockImplementation(async (updated: Task) => {
    showTasks(tasks.map(saved => (saved.id === updated.id ? updated : saved)));
  });
  return render(taskSection());
};

const replySlowly = (error?: APIError) =>
  getTasks.mockImplementation(
    () =>
      new Promise<void>((resolve, reject) => {
        setTimeout(() => (error ? reject(error) : resolve()), 500);
      }),
  );

const settle = () =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(1000);
  });

const pressAddTaskInDialog = async () => {
  const buttons = screen.getAllByText('Add Task');
  await act(async () => {
    await fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  getTasks.mockResolvedValue(undefined);
});
afterEach(() => jest.useRealTimers());

const fillTask = async () => {
  await fireEvent.press(screen.getByText('Add Task'));
  await fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');
  await fireEvent.changeText(screen.getByPlaceholderText('Description'), 'Wholemeal please');
};

it('closes the task dialog once the task is added', async () => {
  addTask.mockResolvedValue(undefined);
  await renderTasks();
  await fillTask();

  await pressAddTaskInDialog();
  await settle();

  expect(addTask).toHaveBeenCalledWith('Wholemeal please', 'Buy bread');
  expect(screen.getByText('Success')).toBeTruthy();
  expect(screen.queryByPlaceholderText('Title')).toBeNull();
});

it('keeps the task dialog as it was when adding the task fails', async () => {
  addTask.mockRejectedValue({ message: 'Not saved' });
  await renderTasks();
  await fillTask();

  await pressAddTaskInDialog();
  await settle();

  expect(screen.getByText('Error')).toBeTruthy();
  expect(screen.getByText('Not saved')).toBeTruthy();
  expect(screen.getByDisplayValue('Buy bread')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Add Task' })).toBeTruthy();
});

it('goes back to the saved task when an edit is cancelled', async () => {
  await renderTasks();
  await settle();
  await fireEvent.press(screen.getByText(/Edit/));
  await fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Changed');

  await fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
  await act(() => jest.runAllTimers());
  await fireEvent.press(screen.getByText(/Edit/));

  expect(screen.getByPlaceholderText('Title').props.value).toBe(task.title);
});

it('saves an edit without carrying its text over to a task that had the same text', async () => {
  await renderTasks([task, { ...task, id: '2' } as Task]);
  await fireEvent.press(screen.getAllByText(/^Edit$/)[0]);
  await fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');

  await act(async () => {
    await fireEvent.press(screen.getByText('Save Changes'));
    await jest.advanceTimersByTimeAsync(1000);
  });
  await settle();
  expect(updateTask).toHaveBeenCalledWith({ ...task, title: 'Buy bread' });
  expect(screen.queryByPlaceholderText('Title')).toBeNull();

  await fireEvent.press(screen.getAllByText(/^Edit$/)[1]);
  expect(screen.getByPlaceholderText('Title').props.value).toBe(task.title);
});

it('keeps the typed edit when the task leaves the list', async () => {
  const { rerender } = await renderTasks();
  await fireEvent.press(screen.getByText(/^Edit$/));
  await fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');

  showTasks([]);
  await rerender(taskSection());

  expect(screen.getByPlaceholderText('Title').props.value).toBe('Buy bread');
  await act(async () => {
    await fireEvent.press(screen.getByText('Save Changes'));
    await jest.advanceTimersByTimeAsync(1000);
  });
  expect(updateTask).toHaveBeenCalledWith({ ...task, title: 'Buy bread' });
  expect(addTask).not.toHaveBeenCalled();
});

it('keeps the text when the dialog is closed during a save that then fails', async () => {
  let failSave: (error: { message: string }) => void = jest.fn();
  addTask.mockReturnValue(
    new Promise((_, reject) => {
      failSave = reject;
    }),
  );
  await renderTasks();
  await fillTask();
  await pressAddTaskInDialog();

  await fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
  await act(async () => {
    failSave({ message: 'Not saved' });
    await jest.advanceTimersByTimeAsync(1000);
  });
  await fireEvent.press(screen.getByText('Add Task'));

  expect(screen.getByDisplayValue('Buy bread')).toBeTruthy();
});

it('keeps the delete dialog open when deleting fails', async () => {
  deleteTask.mockRejectedValue({ message: 'Not deleted' });
  await renderTasks();
  await fireEvent.press(screen.getByText(/Delete/));

  const buttons = screen.getAllByText(/^ ?Delete$/);
  await act(async () => {
    await fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });
  await settle();

  expect(screen.getByText('Error')).toBeTruthy();
  expect(screen.getByText('Not deleted')).toBeTruthy();
  expect(screen.getByText('Are you sure you want to delete this task?')).toBeTruthy();
});

it('deletes the task only after confirming', async () => {
  deleteTask.mockResolvedValue(undefined);
  await renderTasks();

  await fireEvent.press(screen.getByText(/Delete/));
  expect(screen.getByText('Are you sure you want to delete this task?')).toBeTruthy();
  expect(deleteTask).not.toHaveBeenCalled();

  const buttons = screen.getAllByText(/^ ?Delete$/);
  await act(async () => {
    await fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });
  await settle();

  expect(deleteTask).toHaveBeenCalledWith(task);
  expect(screen.getByText('Success')).toBeTruthy();
  expect(screen.queryByText('Are you sure you want to delete this task?')).toBeNull();
});

it('says there are no tasks only once they have loaded', async () => {
  replySlowly();
  await renderTasks([]);
  expect(screen.getByRole('progressbar')).toBeTruthy();
  expect(screen.queryByText('task:noTaskFound')).toBeNull();

  await settle();

  expect(screen.getByText('task:noTaskFound')).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
});

it('shows why the tasks could not be loaded until trying again works', async () => {
  replySlowly(new APIError({ message: 'Not loaded' }));
  await renderTasks([]);
  await settle();
  expect(screen.getByText('Not loaded')).toBeTruthy();
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Not loaded');
  expect(screen.queryByText('task:noTaskFound')).toBeNull();

  replySlowly();
  await fireEvent.press(screen.getByText('task:tryAgain'));
  expect(screen.queryByText('Not loaded')).toBeNull();
  expect(screen.getByRole('progressbar')).toBeTruthy();
  await settle();

  expect(getTasks).toHaveBeenCalledTimes(2);
  expect(screen.queryByText('Not loaded')).toBeNull();
  expect(screen.getByText('task:noTaskFound')).toBeTruthy();
});

it('keeps the tasks and shows the error when refreshing fails', async () => {
  await renderTasks();
  await settle();
  const refreshControl = () => getByHostType('RCTScrollView').props.refreshControl;

  replySlowly(new APIError({ message: 'Not loaded' }));
  await act(() => refreshControl().props.onRefresh());
  expect(refreshControl().props.refreshing).toBe(true);
  await settle();

  expect(refreshControl().props.refreshing).toBe(false);
  expect(screen.getByText('Not loaded')).toBeTruthy();
  expect(screen.getByText(task.title)).toBeTruthy();

  await fireEvent.press(screen.getByText('task:tryAgain'));
  expect(refreshControl().props.refreshing).toBe(true);
  await settle();
});

it('does not announce an error once the screen is gone', async () => {
  replySlowly(new APIError({ message: 'Not loaded' }));
  const { unmount } = await renderTasks([]);

  await unmount();
  await settle();

  expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalled();
});

it('shows a general message when the reply can not be read', async () => {
  getTasks.mockRejectedValue(new TypeError('undefined is not a function'));
  await renderTasks([]);
  await settle();

  expect(screen.getByText('error:somethingWrong')).toBeTruthy();
});
