import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";

export default [
  js.configs.recommended,
  eslintConfigPrettier,
  {
    ignores: [
      'dist/',
      'node_modules/',
      '.husky/',
      '**/dist/',
      '**/node_modules/',
      'test-app-v1/',
      'test-design-app/',
      'showcase-site/',
      'dist-test/',
      'templates/'
    ]
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        Bun: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': ['error', {
        args: 'after-used',
        argsIgnorePattern: '^_',
        caughtErrors: 'all',
        caughtErrorsIgnorePattern: '^_',
        varsIgnorePattern: '^_'
      }],
      'no-undef': 'error',
      'no-shadow': 'error',
      'no-unreachable': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'eqeqeq': 'error',
      'prefer-const': 'error',
      'curly': 'error'
    }
  }
];
