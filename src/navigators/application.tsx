import { DdRumReactNavigationTracking } from '@datadog/mobile-react-navigation';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApplicationStackParamList } from '../../@types/navigation';
import { Startup } from '../screens';
import { useAppTheme } from '../theme';
import { useNavigationBarInsets } from '../utils';

import { styles } from './application.styles';
import MainNavigator from './main';

const Stack = createStackNavigator<ApplicationStackParamList>();

// @refresh reset
const ApplicationNavigator = () => {
  const navigationRef = useNavigationContainerRef();
  const insets = useSafeAreaInsets();
  const { left, right } = useNavigationBarInsets();
  const { colors } = useAppTheme();

  const onNavigationReady = () => {
    DdRumReactNavigationTracking.startTrackingViews(navigationRef.current);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingLeft: left,
          paddingRight: right,
          paddingTop: insets.top,
        },
      ]}
    >
      {/* React Navigation adds these insets itself, so it gets only the part not padded above. */}
      <SafeAreaInsetsContext.Provider
        value={{ ...insets, left: insets.left - left, right: insets.right - right }}
      >
        <NavigationContainer ref={navigationRef} onReady={onNavigationReady}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Startup" component={Startup} />
            <Stack.Screen name="Main" component={MainNavigator} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaInsetsContext.Provider>
    </View>
  );
};

export default ApplicationNavigator;
