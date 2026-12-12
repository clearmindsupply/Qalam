// TO-33 probe: the project's rules plus typescript-eslint strict and stylistic type-checked,
// react-hooks recommended (including the React Compiler rules the project leaves off),
// jsx-a11y recommended and eslint-plugin-react recommended (for jsx-key and friends).
// Run from the worktree root: /tmp/to33-lint/node_modules/.bin/eslint -c /tmp/to33-lint/strict.config.js src tests vite.config.ts vitest.config.ts playwright.config.ts
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const root = process.cwd();

export default defineConfig([
  globalIgnores(['dist/', 'dist-windows/', 'node_modules/', 'coverage/', 'playwright-report/', 'test-results/', 'program-file/', 'tools/']),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: root } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    files: ['src/**/*.tsx'],
    ...react.configs.flat.recommended,
    settings: { react: { version: '18.3' } },
  },
  {
    files: ['src/**/*.tsx'],
    rules: { 'react/react-in-jsx-scope': 'off', 'react/prop-types': 'off' },
  },
  {
    files: ['tests/**/*.ts', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
]);
