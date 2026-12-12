import js from '@eslint/js';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist/',
    'dist-windows/',
    'node_modules/',
    'coverage/',
    'playwright-report/',
    'test-results/',
    'program-file/',
    'native/android/',
    'native/ios/',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      // The two classic hook rules. The newer React Compiler rules are left off on purpose:
      // the ink pad keeps per-stroke state in refs for speed, which those rules flag.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['tests/**/*.ts', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  // The stricter subset the TO-33 audit recommends (section 06). The type-aware rules read the
  // TypeScript project, so they run on the files tsconfig.json includes.
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts', '*.config.ts'],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: dirname(fileURLToPath(import.meta.url)) } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: true } }],
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true, allowBoolean: true }],
    },
  },
  {
    rules: {
      'no-duplicate-imports': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  {
    // The build scripts in tools/ report on the console.
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts'],
    rules: { 'no-console': ['error', { allow: ['warn', 'error'] }] },
  },
  {
    // Part 2 (TO-36): files the FLOW seats (TO-30, TO-31) are editing keep these hits until FLOW
    // merges. Fix them then and remove this block.
    files: [
      'src/exercises/WritingExercise.tsx',
      'src/ink/InkPad.tsx',
      'src/screens/Settings.tsx',
      'src/debug.ts',
      'src/exercises/explain.test.ts',
      'src/writing/recognize.test.ts',
      'src/writing/wordModel.test.ts',
      'tests/e2e/retry.spec.ts',
      'tests/e2e/recognize.spec.ts',
    ],
    rules: {
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/prefer-optional-chain': 'off',
      '@typescript-eslint/no-misused-promises': 'off',
      'no-duplicate-imports': 'off',
      'no-console': 'off',
    },
  },
]);
