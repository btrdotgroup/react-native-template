import 'react-native-gesture-handler';
import { DatadogProvider } from '@datadog/mobile-react-native';
import React, { useCallback } from 'react';
import ErrorBoundary from 'react-native-error-boundary';
import { PaperProvider, Portal } from 'react-native-paper';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';

import { ErrorFallback } from './components';
import {
  AccountContextProvider,
  AuthContextProvider,
  TaskContextProvider,
  ToastContextProvider,
} from './contexts';
import Logger from './logger/logger';
import ApplicationNavigator from './navigators/application';
import './translations';
import DatadogConfig, { onDataDogSDKInitialized } from './services/datadog';
import { theme } from './theme';

const App = () => {
  Logger.initializeLoggers();
  const ErrorComponent = useCallback(() => <ErrorFallback />, []);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PaperProvider theme={theme}>
        <ErrorBoundary
          onError={(e, stack) => Logger.error(`App Error: ${e} ${stack}`)}
          FallbackComponent={ErrorComponent}
        >
          <DatadogProvider configuration={DatadogConfig} onInitialization={onDataDogSDKInitialized}>
            <ToastContextProvider>
              <AuthContextProvider>
                <AccountContextProvider>
                  <TaskContextProvider>
                    <Portal.Host>
                      <ApplicationNavigator />
                    </Portal.Host>
                  </TaskContextProvider>
                </AccountContextProvider>
              </AuthContextProvider>
            </ToastContextProvider>
          </DatadogProvider>
        </ErrorBoundary>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default App;
