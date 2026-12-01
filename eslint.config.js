import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // docs-site/ and marketing-site/ are independent nested git repos (gitignored
  // by the monorepo). ESLint flat config does not read .gitignore, so they must
  // be excluded explicitly; each nested repo owns its own gates.
  globalIgnores([
    'dist',
    '**/.astro/**',
    'site',
    '.claude/parallel-worktrees/**',
    'docs-site/**',
    'marketing-site/**',
    // build/ holds `npm run package:free` output (the packaged free plugin,
    // including its compiled dist/ bundle); it is generated, never linted.
    'build',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': ['error', { allowConstantExport: true, allowExportNames: ['buttonVariants'] }],
    },
  },
])
