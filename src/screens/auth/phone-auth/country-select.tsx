import React, { useRef, useState } from 'react';
import {
  LayoutRectangle,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  ViewInstance,
} from 'react-native';
import { Menu, Surface, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CountrySelectOptions } from '../../../constants';

import { useCountrySelectStyles } from './country-select.styles';

interface CountrySelectProps {
  label: string;
  onChange: (value: string) => void;
}

const CountrySelect: React.FC<CountrySelectProps> = ({ label, onChange }) => {
  const buttonRef = useRef<ViewInstance>(null);
  const [buttonLayout, setButtonLayout] = useState<LayoutRectangle>();
  const [isOpen, setIsOpen] = useState(false);
  const { top } = useSafeAreaInsets();
  const styles = useCountrySelectStyles(buttonLayout);

  const measureButton = () =>
    buttonRef.current?.measureInWindow((x, y, width, height) =>
      setButtonLayout({ height, width, x, y }),
    );

  const openMenu = () => {
    measureButton();
    setIsOpen(true);
  };

  const closeMenu = () => setIsOpen(false);

  const handleSelect = (value: string) => {
    onChange(value);
    closeMenu();
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={openMenu}
        ref={buttonRef}
        style={styles.button}
      >
        <Text variant="bodySmall">{label}</Text>
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={closeMenu}
        supportedOrientations={['portrait', 'landscape']}
        transparent
        visible={isOpen}
      >
        <Pressable
          accessibilityLabel="Close menu"
          accessibilityRole="button"
          // Turning an iPhone moves the button once more when the notch space changes, so this measures again.
          key={top}
          onLayout={measureButton}
          onPress={closeMenu}
          style={StyleSheet.absoluteFill}
        />
        {buttonLayout && (
          <View pointerEvents="box-none" style={styles.menuArea}>
            <Surface elevation={2} style={styles.menu}>
              <ScrollView>
                {CountrySelectOptions.map(option => (
                  <Menu.Item
                    contentStyle={styles.optionContent}
                    key={option.value}
                    onPress={() => handleSelect(option.value)}
                    style={styles.option}
                    title={option.label}
                    titleMaxFontSizeMultiplier={0}
                    titleStyle={styles.optionText}
                  />
                ))}
              </ScrollView>
            </Surface>
          </View>
        )}
      </Modal>
    </>
  );
};

export default CountrySelect;
