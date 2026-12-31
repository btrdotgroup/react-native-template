import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardEvent,
  StyleSheet,
  Text,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { getByHostType, queryAllByHostType } from '../../test-utils';
import { theme } from '../../theme';
import { palette } from '../../theme/palette';
import { AlertPosition, AlertType } from '../../types';
import { Alert, Modal } from '../index';

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/img/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/img/danger.svg', () => 'DangerIcon');
jest.mock('react-native-template/assets/img/delete.svg', () => 'DeleteIcon');
jest.mock('react-native-template/assets/img/info.svg', () => 'InfoIcon');
jest.mock('react-native-template/assets/img/saved.svg', () => 'SavedIcon');
jest.mock('react-native-template/assets/img/success.svg', () => 'SuccessIcon');
jest.mock('react-native-template/assets/img/warning.svg', () => 'WarningIcon');

const withTheme = (element: React.ReactElement) => (
  <PaperProvider theme={theme}>{element}</PaperProvider>
);

const dialogStyle = () =>
  StyleSheet.flatten(screen.getAllByTestId(/^modal-surface(-outer-layer)?$/)[0].props.style);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Modal', () => {
  const onClose = jest.fn();
  const onConfirm = jest.fn();

  const ConfirmModal = ({ isOpen = true, isConfirmDisabled = false }) => (
    <Modal handleModalClose={onClose} isModalOpen={isOpen}>
      <Modal.Header onClose={onClose} title="Change URL" />
      <Modal.Body>
        <Text>New URL</Text>
      </Modal.Body>
      <Modal.Footer
        confirmText="Save"
        isConfirmDisabled={isConfirmDisabled}
        onCancel={onClose}
        onConfirm={onConfirm}
      />
    </Modal>
  );

  beforeEach(() => jest.clearAllMocks());
  afterEach(() => jest.restoreAllMocks());

  it('shows its content only while open', async () => {
    const { rerender } = await render(withTheme(<ConfirmModal isOpen={false} />));
    expect(screen.queryByText('Change URL')).toBeNull();

    await rerender(withTheme(<ConfirmModal />));
    expect(screen.getByText('Change URL')).toBeTruthy();
    expect(screen.getByText('New URL')).toBeTruthy();

    await rerender(withTheme(<ConfirmModal isOpen={false} />));
    await act(() => jest.runAllTimers());
    expect(screen.queryByText('Change URL')).toBeNull();
  });

  it('closes from the header, the cancel button and a tap outside', async () => {
    await render(withTheme(<ConfirmModal />));

    await fireEvent.press(getByHostType('CloseIcon'));
    expect(onClose).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(2);

    await fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirms only while the confirm button is enabled', async () => {
    const { rerender } = await render(withTheme(<ConfirmModal isConfirmDisabled />));
    await fireEvent.press(screen.getByText('Save'));
    expect(onConfirm).not.toHaveBeenCalled();

    await rerender(withTheme(<ConfirmModal />));
    await fireEvent.press(screen.getByText('Save'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it.each([
    [400, 360],
    [900, 400],
  ])('on a screen %i wide is %i wide', async (width, dialogWidth) => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ fontScale: 1, height: 400, scale: 1, width });
    await render(withTheme(<ConfirmModal />));

    expect(dialogStyle().width).toBe(dialogWidth);
  });

  describe('with a keyboard', () => {
    const insets = { bottom: 30, left: 0, right: 0, top: 50 };
    const keyboardEvent = { endCoordinates: { screenY: 500 } } as KeyboardEvent;
    let listeners: Record<string, (event: KeyboardEvent) => void>;

    const sendKeyboardEvent = (name: string) => act(() => listeners[name](keyboardEvent));

    const layOut = async (contentHeight: number) => {
      await fireEvent(screen.getByTestId('modal-screen'), 'layout', {
        nativeEvent: { layout: { height: 800 } },
      });
      await fireEvent(screen.getByTestId('modal-content'), 'layout', {
        nativeEvent: { layout: { height: contentHeight } },
      });
    };

    const withInsets = (element: React.ReactElement) => (
      <SafeAreaInsetsContext.Provider value={insets}>
        {withTheme(element)}
      </SafeAreaInsetsContext.Provider>
    );

    beforeEach(() => {
      listeners = {};
      jest.spyOn(Keyboard, 'metrics').mockReturnValue(undefined);
      jest.spyOn(Keyboard, 'addListener').mockImplementation((name, listener) => {
        listeners[name] = listener;
        return { remove: () => delete listeners[name] } as never;
      });
    });

    it.each([
      ['ios', 'keyboardWillShow', 'keyboardWillHide'],
      ['android', 'keyboardDidShow', 'keyboardDidHide'],
    ])('moves above it and back on the events %s sends', async (_os, showEvent, hideEvent) => {
      await render(withInsets(<ConfirmModal />));
      await layOut(300);
      expect(dialogStyle()).toMatchObject({ marginBottom: 0, marginVertical: 0 });

      await sendKeyboardEvent(showEvent);
      expect(dialogStyle().marginBottom).toBe(270);

      await sendKeyboardEvent(hideEvent);
      expect(dialogStyle().marginBottom).toBe(0);
    });

    it('keeps its buttons above it when the dialog is too tall', async () => {
      await render(withInsets(<ConfirmModal />));
      await layOut(550);

      await sendKeyboardEvent('keyboardWillShow');

      expect(dialogStyle().marginBottom).toBe(370);
    });

    it('opens above one that is already up', async () => {
      jest.spyOn(Keyboard, 'metrics').mockReturnValue(keyboardEvent.endCoordinates);
      await render(withInsets(<ConfirmModal />));
      await layOut(300);

      expect(dialogStyle().marginBottom).toBe(270);
    });

    it('listens only while open', async () => {
      const { rerender } = await render(withInsets(<ConfirmModal isOpen={false} />));
      expect(listeners).toEqual({});

      await rerender(withInsets(<ConfirmModal />));
      expect(Object.keys(listeners)).toHaveLength(4);

      await rerender(withInsets(<ConfirmModal isOpen={false} />));
      expect(listeners).toEqual({});
    });
  });

  it('shows only the footer content it is given', async () => {
    await render(
      withTheme(
        <Modal handleModalClose={onClose} isModalOpen>
          <Modal.Header title="Add Task" />
          <Modal.Footer>
            <Text>Add</Text>
          </Modal.Footer>
        </Modal>,
      ),
    );

    expect(screen.getByText('Add')).toBeTruthy();
    expect(screen.queryByText('Cancel')).toBeNull();
    expect(screen.queryByText('Confirm')).toBeNull();
  });
});

describe('Alert', () => {
  it('shows its content only while open', async () => {
    const alert = (isOpen: boolean) =>
      withTheme(
        <Alert
          isAlertOpen={isOpen}
          onClose={jest.fn()}
          onConfirm={jest.fn()}
          type={AlertType.INFO}
        />,
      );
    const { rerender } = await render(alert(false));
    expect(screen.queryByText('Confirm')).toBeNull();

    await rerender(alert(true));
    expect(screen.getByText('Confirm')).toBeTruthy();

    await rerender(alert(false));
    await act(() => jest.runAllTimers());
    expect(screen.queryByText('Confirm')).toBeNull();
  });

  it.each([
    [AlertType.DANGER, 'DangerIcon', palette.danger],
    [AlertType.DELETE, 'DeleteIcon', palette.danger],
    [AlertType.INFO, 'InfoIcon', palette.primary],
    [AlertType.SAVED, 'SavedIcon', palette.secondary],
    [AlertType.SUCCESS, 'SuccessIcon', palette.success],
    [AlertType.WARNING, 'WarningIcon', palette.warning],
  ])('shows its icon and text and confirms when %s', async (type, icon, colors) => {
    const onConfirm = jest.fn();
    await render(
      withTheme(
        <Alert isAlertOpen onClose={jest.fn()} onConfirm={onConfirm} type={type}>
          <Alert.Title>Task saved</Alert.Title>
          <Alert.Body>
            <Text>See it in your list</Text>
          </Alert.Body>
        </Alert>,
      ),
    );

    const iconBox = getByHostType(icon).parent;
    expect(StyleSheet.flatten(iconBox?.props.style).backgroundColor).toBe(colors[50]);
    expect(screen.getAllByTestId('button-container').at(-1)).toHaveStyle({
      backgroundColor: colors[500],
    });
    expect(screen.getByText('Task saved')).toBeTruthy();
    expect(screen.getByText('See it in your list')).toBeTruthy();
    expect(screen.queryByText('Cancel')).toBeNull();

    await fireEvent.press(screen.getByText('Confirm'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it.each([
    [AlertPosition.BOTTOM, '100%', 'auto', 0],
    [AlertPosition.CENTER, '80%', undefined, 1],
  ])('cancels and closes at the %s', async (position, width, marginTop, closeButtons) => {
    const onCancel = jest.fn();
    const onClose = jest.fn();
    await render(
      withTheme(
        <Alert
          cancelText="Keep"
          isAlertOpen
          onCancel={onCancel}
          onClose={onClose}
          onConfirm={jest.fn()}
          position={position}
          type={AlertType.DELETE}
        />,
      ),
    );

    expect(dialogStyle().width).toBe(width);
    expect(dialogStyle().marginTop).toBe(marginTop);
    expect(queryAllByHostType('CloseIcon')).toHaveLength(closeButtons);

    await fireEvent.press(screen.getByText('Keep'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes from the close button', async () => {
    const onClose = jest.fn();
    await render(
      withTheme(
        <Alert isAlertOpen onClose={onClose} onConfirm={jest.fn()} type={AlertType.INFO} />,
      ),
    );

    await fireEvent.press(getByHostType('CloseIcon'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
