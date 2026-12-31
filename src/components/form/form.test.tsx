import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { getByHostType, queryAllByHostType } from '../../test-utils';
import { theme } from '../../theme';
import { ButtonKind, InputStatus } from '../../types';
import {
  Button,
  Checkbox,
  FormControl,
  Input,
  OTPInput,
  PasswordInput,
  RadioButton,
  TextAreaInput,
} from '../index';

jest.mock('react-native-template/assets/icons/visibility.svg', () => 'VisibilityIcon');
jest.mock('react-native-template/assets/icons/visibility-off.svg', () => 'VisibilityOffIcon');

const renderWithTheme = (element: React.ReactElement) =>
  render(<PaperProvider theme={theme}>{element}</PaperProvider>);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Button', () => {
  it('calls onClick when pressed', async () => {
    const onClick = jest.fn();
    await renderWithTheme(<Button onClick={onClick}>Save</Button>);

    await fireEvent.press(screen.getByText('Save'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each([{ isLoading: true }, { disabled: true }])('ignores presses with %p', async props => {
    const onClick = jest.fn();
    await renderWithTheme(
      <Button {...props} onClick={onClick}>
        Save
      </Button>,
    );

    await fireEvent.press(screen.getByText('Save'));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a text enhancer as text', async () => {
    await renderWithTheme(<Button startEnhancer="+">Add</Button>);

    expect(screen.getByText('+')).toBeTruthy();
  });

  it('leaves no gap beside an icon without a label', async () => {
    const icon = <View testID="icon" />;
    const getGap = () =>
      StyleSheet.flatten(screen.getByTestId('button-icon-container').parent?.props.style).gap;

    const { unmount } = await renderWithTheme(<Button startEnhancer={icon}>Edit</Button>);
    expect(getGap()).toBe(theme.spacing.sm);
    await unmount();

    await renderWithTheme(<Button startEnhancer={icon} />);
    expect(getGap()).toBe(0);
  });

  it.each(Object.values(ButtonKind))('shows its label and end icon when %s', async kind => {
    await renderWithTheme(
      <Button endEnhancer=">" kind={kind}>
        Next
      </Button>,
    );

    expect(screen.getByText('Next')).toBeTruthy();
    expect(screen.getByText('>')).toBeTruthy();
  });
});

describe('Input', () => {
  it('shows a text enhancer while the field is empty', async () => {
    await renderWithTheme(<Input placeholder="Amount" startEnhancer="$" />);

    expect(screen.getByText('$')).toBeVisible();
  });

  it('keeps focus when an icon appears beside the text', async () => {
    const { rerender } = await renderWithTheme(<Input value="" />);
    const field = getByHostType('TextInput');

    await rerender(
      <PaperProvider theme={theme}>
        <Input endEnhancer="Clear" value="Rao" />
      </PaperProvider>,
    );

    expect(screen.getByText('Clear')).toBeVisible();
    expect(getByHostType('TextInput')).toBe(field);
  });

  it('shows the message only with an error or success status', async () => {
    const { rerender } = await renderWithTheme(
      <Input message="Too short" status={InputStatus.ERROR} />,
    );
    expect(screen.getByText('Too short')).toBeTruthy();

    await rerender(
      <PaperProvider theme={theme}>
        <Input message="Too short" />
      </PaperProvider>,
    );

    expect(screen.queryByText('Too short')).toBeNull();
  });

  it('cannot be edited when disabled', async () => {
    await renderWithTheme(<Input disabled value="Rao" />);

    expect(screen.getByDisplayValue('Rao').props.editable).toBe(false);
  });

  it.each([InputStatus.ERROR, InputStatus.SUCCESS])(
    'keeps its %s message when disabled',
    async status => {
      await renderWithTheme(<Input disabled message="Checked" status={status} />);

      expect(screen.getByText('Checked')).toBeTruthy();
    },
  );
});

describe('TextAreaInput', () => {
  it('accepts several lines', async () => {
    await renderWithTheme(<TextAreaInput value="Buy milk" />);

    expect(screen.getByDisplayValue('Buy milk').props.multiline).toBe(true);
  });
});

describe('OTPInput', () => {
  const OTPForm = () => {
    const [otp, setOtp] = useState(['', '', '', '']);
    return <OTPInput length={4} otp={otp} setOtp={setOtp} />;
  };

  it('moves to the next box on a digit and back on backspace in an empty box', async () => {
    await renderWithTheme(<OTPForm />);
    const inputs = queryAllByHostType('TextInput');
    const focus = jest.spyOn(TextInput.prototype, 'focus').mockClear();
    const focusedBoxes = () =>
      focus.mock.contexts.map(({ props }) =>
        inputs.findIndex(input => input.props.onChangeText === props.onChangeText),
      );

    await fireEvent.changeText(inputs[0], '1');
    expect(focusedBoxes()).toEqual([1]);

    await fireEvent(inputs[0], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    await fireEvent.changeText(inputs[1], '2');
    await fireEvent(inputs[1], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    expect(focusedBoxes()).toEqual([1, 2]);

    await fireEvent.changeText(inputs[1], '');
    await fireEvent(inputs[1], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    expect(focusedBoxes()).toEqual([1, 2, 0]);
    expect(screen.getByDisplayValue('1')).toBeTruthy();
  });
});

describe('PasswordInput', () => {
  it('shows and hides the password', async () => {
    await renderWithTheme(<PasswordInput value="secret" />);
    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(true);

    await fireEvent.press(screen.getByLabelText('Show password'));

    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(false);
    expect(screen.getByLabelText('Hide password')).toBeTruthy();
  });
});

describe('Checkbox and RadioButton', () => {
  it('report their state and value', async () => {
    const onCheck = jest.fn();
    const onSelect = jest.fn();
    await renderWithTheme(
      <>
        <Checkbox checked label="Agree" onPress={onCheck} />
        <RadioButton label="Daily" onPress={onSelect} selected={false} value="daily" />
      </>,
    );

    await fireEvent.press(screen.getByRole('checkbox', { checked: true }));
    await fireEvent.press(screen.getByRole('radio', { selected: false }));

    expect(onCheck).toHaveBeenCalledWith('Agree');
    expect(onSelect).toHaveBeenCalledWith('daily');
  });

  it('reports a partly selected checkbox as mixed', async () => {
    await renderWithTheme(<Checkbox checked indeterminate label="All" onPress={jest.fn()} />);

    expect(screen.getByRole('checkbox', { checked: 'mixed' })).toBeTruthy();
  });

  it('ignore presses when disabled', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <>
        <Checkbox disabled label="Agree" onPress={onPress} />
        <RadioButton disabled label="Daily" onPress={onPress} selected value="daily" />
      </>,
    );

    await fireEvent.press(screen.getByRole('checkbox'));
    await fireEvent.press(screen.getByRole('radio'));

    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('FormControl', () => {
  it('shows the error only when there is one', async () => {
    const { rerender } = await renderWithTheme(
      <FormControl label="Title" error="Title is required" />,
    );
    expect(screen.getByText('Title is required')).toBeTruthy();

    await rerender(
      <PaperProvider theme={theme}>
        <FormControl label="Title" error="" />
      </PaperProvider>,
    );

    expect(screen.queryByText('Title is required')).toBeNull();
    expect(screen.getByText('Title')).toBeTruthy();
  });
});
