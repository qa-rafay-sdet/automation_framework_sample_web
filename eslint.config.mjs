// ESLint settings (npm run lint). Catches bugs the type check can't, like a missing `await`.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/'] },

  // Standard JavaScript and TypeScript rules
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // Rules that need type information, so ESLint reads tsconfig.json
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // A Promise that is not awaited: in Playwright that's a click or check that runs "later",
      // after the test has already moved on. The most common cause of random failures.
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error', // `await` on something that isn't a Promise
    },
  },

  // Playwright's own rules, only for the test files: no test.only left behind,
  // no expect() that never runs, no fixed sleeps, and so on.
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
  },
);
