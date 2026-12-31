const reactNativeConfig = require('@react-native/eslint-config/flat');
const importPlugin = require('eslint-plugin-import');
const jestPlugin = require('eslint-plugin-jest');

module.exports = [
  { ignores: ['**/vendor/'] },
  ...reactNativeConfig,
  {
    languageOptions: {
      globals: jestPlugin.environments.globals.globals,
    },
    plugins: {
      import: importPlugin,
    },
    rules: {
      'react-hooks/exhaustive-deps': 'off',
      quotes: ['error', 'single', { avoidEscape: true }],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'react/require-default-props': ['error', { ignoreFunctionalComponents: true }],
      'react/default-props-match-prop-types': ['error'],
      'react/sort-prop-types': ['error'],
      'import/order': [
        'error',
        {
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },
];
