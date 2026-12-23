import { defineConfig } from 'eslint/config';
import react from 'eslint-plugin-react';
import tseslint from 'typescript-eslint';
export default defineConfig([{ files: ['src/**/*.tsx'], languageOptions: { parser: tseslint.parser }, plugins: { react }, settings: { react: { version: '18.3' } }, rules: { 'react/button-has-type': 'warn', 'react/no-array-index-key': 'warn', 'react/jsx-no-useless-fragment': 'warn', 'react/no-unstable-nested-components': 'warn', 'react/jsx-no-constructed-context-values': 'warn' } }]);
