// @ts-check
// The ESLint config every project on the preset uses. A project's eslint.config.js is the preset's stub, which calls
// preset() with the project's directory and adds nothing: lint fails on any other eslint.config.js.
//
// It holds ts-ianf-strict-baseline's rules that need no role. The baseline's role rules, which tell a role by its
// directory, aren't adopted yet: they wait for a check that tells a declaration's role from its code.
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import { bannedSyntax } from '@ianflanagan1/ts-ianf-strict-baseline/eslint';
import { plugin as baselinePlugin } from '@ianflanagan1/ts-ianf-strict-baseline/plugin';

const tests = ['**/*.test.ts', '**/*.test.tsx'];

/** @type {import('eslint').Linter.RulesRecord} */
const everywhere = {
  'ts-ianf-strict-baseline/no-unused-result': 'error',
  '@typescript-eslint/switch-exhaustiveness-check': [
    'error',
    { considerDefaultExhaustiveForUnions: false, allowDefaultCaseForExhaustiveSwitch: false, requireDefaultForNonUnion: false },
  ],
  '@typescript-eslint/no-floating-promises': 'error',
  '@typescript-eslint/only-throw-error': 'error',
  '@typescript-eslint/prefer-readonly': 'error',
  '@typescript-eslint/no-unnecessary-condition': 'error',
  '@typescript-eslint/consistent-type-imports': 'error',
  // Ports are interfaces and variant families are types, so neither form is preferred everywhere.
  '@typescript-eslint/consistent-type-definitions': 'off',
  '@typescript-eslint/array-type': ['error', { default: 'array', readonly: 'generic' }],
  '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true, allowBoolean: true }],
  // No comment turns type checking off for some code, not even with a description.
  '@typescript-eslint/ban-ts-comment': ['error', { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true, 'ts-check': false }],
  // A core class with no fields still has a private constructor, so that only its factory method builds it.
  '@typescript-eslint/no-empty-function': ['error', { allow: ['private-constructors'] }],
  'no-restricted-syntax': ['error', ...bannedSyntax],
  // A parameter holds the argument it was given for the whole function.
  'no-param-reassign': ['error', { props: false }],
  // An underscore marks a name bound only to leave it out, as when a rest pattern drops fields.
  '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_', ignoreRestSiblings: true }],
  // Modified complexity counts a switch once: exhaustive switches over closed families grow with the family, not with risk.
  complexity: ['warn', { max: 10, variant: 'modified' }],
  'max-depth': ['warn', 3],
  'max-params': ['warn', 3],
};

/** @type {import('eslint').Linter.Config} */
const testBlock = {
  files: tests,
  rules: {
    'no-restricted-properties': [
      'error',
      { object: 'vi', property: 'mock', message: 'Pass a fake in through a port instead.' },
      { object: 'vi', property: 'spyOn', message: 'Pass a fake in through a port instead.' },
      { object: 'vi', property: 'useFakeTimers', message: 'Take time from a clock port and pass a fixed clock.' },
      { object: 'vi', property: 'setSystemTime', message: 'Take time from a clock port and pass a fixed clock.' },
    ],
    // Builders and test helpers are stateless functions, so a test may pass several values to them.
    'max-params': 'off',
  },
};

/**
 * The config for a project whose tsconfig.json is in `tsconfigRootDir`.
 *
 * @param {string} tsconfigRootDir
 * @returns {import('eslint').Linter.Config[]}
 */
export function preset(tsconfigRootDir) {
  return defineConfig(
    { ignores: ['**/node_modules/', '**/dist/', '**/.devbox/', '**/coverage/', 'cache/'] },
    // No comment turns a rule off or changes its settings: fix the code, or ask for the rule to change in the preset.
    { linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' } },
    js.configs.recommended,
    tseslint.configs.strictTypeChecked,
    tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: { parserOptions: { projectService: true, tsconfigRootDir } },
      plugins: { 'ts-ianf-strict-baseline': baselinePlugin },
      rules: everywhere,
    },
    {
      files: ['**/*.tsx', '**/*.jsx'],
      // Only react-hooks' rules: its configs are typed for ESLint 9, and the preset turns the two rules on itself.
      plugins: { 'react-hooks': { rules: reactHooks.rules }, 'jsx-a11y': jsxA11y },
      rules: {
        ...jsxA11y.flatConfigs.recommended.rules,
        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'error',
      },
    },
    testBlock,
  );
}
