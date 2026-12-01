/// <reference types="vitest" />
import { defineConfig } from 'vite'
import path from 'path'
import { manualChunks, sharedTestConfig, sharedViteConfig } from './vite-plugins/shared-config'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  ...sharedViteConfig(command),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'site/web/app/plugins/section-editor-kit/dist',
    manifest: true,
    sourcemap: true,
    minify: false,
    rollupOptions: {
      input: {
        main: 'src/main.tsx',
        preview: 'src/preview/preview.ts',
        // yoastIntegration is a free-build feature: Yoast SEO is available on
        // both free and premium installs, and the bridge module is unconditionally
        // bundled so the free dist does not need a premium rebuild to gain Yoast
        // support. Premium's AssetLoader can dequeue and re-enqueue if needed.
        yoastIntegration: 'src/integrations/yoast/index.ts',
      },
      output: {
        format: 'es',
        manualChunks,
      },
    },
  },
  test: {
    ...sharedTestConfig,
    include: ['**/*.{test,spec}.{ts,tsx}'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '.claude/context/**',
      '.claude/parallel-worktrees/**',
      // docs-site/ and marketing-site/ are independent nested git repos
      // (gitignored by the monorepo). Vitest include globs do not read
      // .gitignore, so they are excluded explicitly; each nested repo runs its
      // own tests through the docs-*/marketing-* commands.json tokens.
      'docs-site/**',
      'marketing-site/**',
      // pro/ is a separate product tree with its own Vitest config
      // (pro/vite.config.ts, `npm run test:pro`).
      'pro/**',
      // Exclude Playwright lifecycle and auth files — they are NOT Vitest tests.
      // The broad 'tests/e2e/**' is intentionally narrowed here so that
      // tests/e2e/shared/triage-summariser.test.ts IS discovered by Vitest.
      'tests/e2e/**/global-setup.ts',
      'tests/e2e/**/global-teardown.ts',
      'tests/e2e/auth/**',
      'tests/e2e/free/**',
      'tests/e2e/premium/**',
      'tests/e2e/mu-plugin/**',
      'tests/e2e/fixtures/**',
      // Explicit boundary: every Playwright spec under tests/e2e/ is excluded
      // from Vitest's default discovery.  The directory-level entries above
      // are sufficient today, but a future config edit that narrows or removes
      // any one of them would silently regress the boundary unless this
      // pattern remains as an explicit catch-all.  See automated-e2e-tests
      // Phase 6 review-fix M3.  The Vitest CLI also enforces this from the
      // sibling test `tests/e2e/__meta__/vitest-exclude-boundary.test.ts`.
      'tests/e2e/**/*.spec.ts',
      'tests/e2e/**/*.spec.tsx',
    ],
  },
}))
