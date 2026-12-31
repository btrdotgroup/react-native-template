module.exports = {
  preset: '@react-native/jest-preset',
  // Jest 29 can't format inline snapshots with Prettier 3.
  prettierPath: null,
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  setupFilesAfterEnv: [
    './node_modules/react-native-gesture-handler/jestSetup.js',
    '<rootDir>/jest.setup.js',
  ],
  transform: {
    '^.+\\.[tj]sx?$': 'babel-jest',
    '^.+\\.ttf$': require.resolve('@react-native/jest-preset/jest/assetFileTransformer.js'),
  },
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native|@react-native-community|@react-navigation)',
  ],
  collectCoverageFrom: [
    '<rootDir>/src/**/*.{ts,tsx}',
    '!<rootDir>/src/**/*.test.{ts,tsx}',
    '!<rootDir>/src/**/*.d.ts',
    '!<rootDir>/src/test-utils.ts',
  ],
  coverageReporters: ['html', 'text', 'text-summary', 'cobertura', 'lcovonly'],
  testMatch: ['**/*.test.ts?(x)', '**/*.test.js?(x)'],
};
