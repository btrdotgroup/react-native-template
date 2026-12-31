import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { ToastContextProvider } from '../../../contexts';
import { getByHostType } from '../../../test-utils';
import { theme } from '../../../theme';
import { LocalStorageService } from '../../../utils/localstorage.service';

import ChangeApiUrlModal from './change-api-url-modal';

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');

const SAVED_URL = 'https://saved.example.com/api';
const NEW_URL = 'https://new.example.com/api';

const onClose = jest.fn();
const setToStorage = jest.spyOn(LocalStorageService, 'setToStorage');

const field = () => getByHostType('TextInput');
const settle = () => act(async () => {});

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(LocalStorageService, 'getFromStorage').mockResolvedValue(SAVED_URL);
  setToStorage.mockResolvedValue(undefined);

  await render(
    <PaperProvider theme={theme}>
      <ToastContextProvider>
        <ChangeApiUrlModal handleModalClose={onClose} isModalOpen />
      </ToastContextProvider>
    </PaperProvider>,
  );
  await settle();
});

afterEach(() => jest.useRealTimers());

describe('ChangeApiUrlModal', () => {
  it('keeps the typed URL and saves it', async () => {
    expect(field().props.value).toBe(SAVED_URL);

    await fireEvent.changeText(field(), NEW_URL);
    await settle();
    expect(field().props.value).toBe(NEW_URL);

    await fireEvent.press(screen.getByText('Save Changes'));
    await settle();
    expect(setToStorage).toHaveBeenCalledWith('apiBaseUrl', NEW_URL);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('goes back to the saved URL when cancelled', async () => {
    await fireEvent.changeText(field(), NEW_URL);
    await fireEvent.press(screen.getByText('Cancel'));
    await settle();

    expect(field().props.value).toBe(SAVED_URL);
    expect(setToStorage).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not save an empty URL', async () => {
    await fireEvent.changeText(field(), '');
    await fireEvent.press(screen.getByText('Save Changes'));
    await settle();

    expect(screen.getByText('API Base URL can not be empty')).toBeTruthy();
    expect(setToStorage).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
