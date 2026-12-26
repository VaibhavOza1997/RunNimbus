// https://docs.expo.dev/guides/using-eslint/
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

// eslint-config-expo names its resolver "typescript", which here resolves to the TypeScript
// compiler instead of the resolver it ships. Point at that shipped resolver by path (no new package).
const tsResolver = require.resolve('eslint-import-resolver-typescript', {
  paths: [path.dirname(require.resolve('eslint-config-expo/package.json'))],
});

const withResolver = expoConfig.map(entry => {
  const resolver = entry.settings?.['import/resolver'];
  if (!resolver || !('typescript' in resolver)) return entry;
  const { typescript, ...rest } = resolver;
  return {
    ...entry,
    settings: {
      ...entry.settings,
      'import/resolver': { ...rest, [tsResolver]: { project: './tsconfig.json' } },
    },
  };
});

// Architecture boundaries (tasks.md 6.1). Game logic in src/core stays free of UI, platform and
// framework code so it can be reused on Android; only src/platform may touch browser storage.
const coreBoundary = {
  files: ['src/core/**'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@/ui', '@/ui/**', '@/platform', '@/platform/**', '@/app', '@/app/**'],
            message: 'src/core must not depend on UI, platform or route code.',
          },
          {
            group: ['**/ui', '**/ui/**', '**/platform', '**/platform/**', '**/app', '**/app/**'],
            message: 'src/core must not reach UI, platform or route code by relative path.',
          },
          {
            group: [
              'react',
              'react/**',
              'react-native',
              'react-native/**',
              'expo-*',
              'expo-*/**',
              'expo',
            ],
            message: 'src/core is plain TypeScript: no React, React Native or Expo imports.',
          },
        ],
      },
    ],
  },
};

const storageMessage = 'Use the storage interface in src/platform/storage.ts.';
const storageBoundary = {
  files: ['**/*.{js,jsx,ts,tsx}'],
  ignores: ['src/platform/**'],
  rules: {
    'no-restricted-globals': ['error', { name: 'localStorage', message: storageMessage }],
    'no-restricted-properties': [
      'error',
      { object: 'window', property: 'localStorage', message: storageMessage },
      { object: 'globalThis', property: 'localStorage', message: storageMessage },
    ],
  },
};

// Lesson text ships only with its own page (openspec/changes/scale-foundations, D29). Pages and components
// use the small catalog; only a session's route file imports that session's content file.
const contentMessage =
  'Import @/content/catalog (or @/content/examples). Only a session route file may import its own session content.';
// Matches the registry or a session/library file by alias or relative path ("../content", "./tracks/...").
const REGISTRY = '^(@/|(\\.{1,2}/)+)(.*/)?content(/index)?$';
const LESSONS = '^(@/|(\\.{1,2}/)+)(.*/)?content/(tracks|concepts|mistakes)(/.*)?$';
const contentBoundary = {
  files: ['src/app/**', 'src/ui/**'],
  ignores: ['src/app/track/1/session/s[0-9]*.tsx', '**/*.test.{ts,tsx}'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { regex: REGISTRY, message: contentMessage },
          { regex: LESSONS, message: contentMessage },
        ],
      },
    ],
  },
};

// A session route file may import its own session file, but never the whole registry.
const sessionRouteBoundary = {
  files: ['src/app/track/1/session/s[0-9]*.tsx'],
  rules: {
    'no-restricted-imports': [
      'error',
      { patterns: [{ regex: REGISTRY, message: contentMessage }] },
    ],
  },
};

module.exports = defineConfig([
  withResolver,
  prettierConfig,
  coreBoundary,
  storageBoundary,
  contentBoundary,
  sessionRouteBoundary,
  { ignores: ['dist/*', '.expo/*'] },
]);
