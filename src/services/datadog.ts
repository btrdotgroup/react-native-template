import { DatadogProviderConfiguration, TrackingConsent } from '@datadog/mobile-react-native';
import {
  ImagePrivacyLevel,
  SessionReplay,
  TextAndInputPrivacyLevel,
  TouchPrivacyLevel,
} from '@datadog/mobile-react-native-session-replay';
import Config from 'react-native-config';

const DatadogConfig = new DatadogProviderConfiguration(
  Config.DD_CLIENT_TOKEN || '',
  Config.DD_ENVIRONMENT_NAME || 'development',
  TrackingConsent.GRANTED,
  {
    // Datadog turns logs and traces off unless they are configured here.
    logsConfiguration: {},
    traceConfiguration: {},
    rumConfiguration: {
      applicationId: Config.DD_APPLICATION_ID || '',
      trackInteractions: true, // track User interactions (e.g.: Tap on buttons. You can use 'accessibilityLabel' element property to give tap action the name, otherwise element type will be reported)
      trackResources: true, // track XHR Resources
      trackErrors: true, // track Errors
      nativeCrashReportEnabled: true, // Optional: enable or disable native crash reports
      resourceTraceSampleRate: 20, // Default = 100%
      // Optional: Enable JavaScript long task collection
      // longTaskThresholdMs: 100,
      // Optional: sample RUM sessions (here, 100% of session will be sent to Datadog. Default = 100%)
      // sessionSampleRate: 100,
    },
  },
);

// Optional: Select your Datadog website (one of "US1", "EU1", "US3", "US5", "AP1", "AP2", "UK1", "US1_FED" or "US2_FED")
DatadogConfig.site = 'US5';

export const onDataDogSDKInitialized = async () => {
  await SessionReplay.enable({
    replaySampleRate: 20,
    textAndInputPrivacyLevel: TextAndInputPrivacyLevel.MASK_SENSITIVE_INPUTS,
    imagePrivacyLevel: ImagePrivacyLevel.MASK_NONE,
    touchPrivacyLevel: TouchPrivacyLevel.SHOW,
  });
};

export default DatadogConfig;
