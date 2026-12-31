import React, { PropsWithChildren } from 'react';
import {
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { useNavigationBarInsets } from '../../utils';

import ChangeApiUrlButton from './change-api-url/change-api-url';

interface AuthLayoutProps {
  primaryTitle: string;
  secondaryTitle: string;
}

const useAuthLayoutStyles = () => {
  const { bottom } = useNavigationBarInsets();
  const { colors, radius, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.primary,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
    },
    header: {
      backgroundColor: colors.primary,
      paddingTop:
        Platform.OS === 'android'
          ? (StatusBar.currentHeight || 24) + spacing.lg
          : spacing['4xl'] + spacing.lg,
      paddingBottom: spacing.lg,
      paddingHorizontal: '5%',
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    titleContainer: {
      flex: 1,
      paddingHorizontal: '5%',
    },
    title: {
      fontSize: 36,
      fontWeight: 'bold',
      color: palette.secondary[50],
    },
    cardContainer: {
      flex: 1,
      backgroundColor: colors.background,
      borderTopLeftRadius: radius['2xl'],
      borderTopRightRadius: radius['2xl'],
    },
    cardContent: {
      flex: 1,
      paddingTop: spacing['2xl'],
      paddingBottom: spacing['3xl'] + bottom,
      paddingHorizontal: '10%',
    },
  });
};

const AuthLayout: React.FC<PropsWithChildren<AuthLayoutProps>> = ({
  primaryTitle,
  secondaryTitle,
  children,
}) => {
  const { top } = useSafeAreaInsets();
  const styles = useAuthLayoutStyles();

  return (
    <View style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          behavior="padding"
          keyboardVerticalOffset={Platform.OS === 'android' ? top : 0}
          style={styles.flex}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <View style={styles.titleContainer}>
                  <Text style={styles.title}>{primaryTitle}</Text>
                  <Text style={styles.title}>{secondaryTitle}</Text>
                </View>
                <ChangeApiUrlButton />
              </View>
            </View>
            <View style={styles.cardContainer}>
              <View style={styles.cardContent}>{children}</View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </View>
  );
};

export default AuthLayout;
