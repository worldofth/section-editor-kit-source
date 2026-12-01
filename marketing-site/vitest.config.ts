import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
  // Built-output tests rebuild the site and rewrite shared files (the docs build
  // truncates and rewrites src/lib/field-reference/_generated/*.mdx, which
  // no-emdash.test.ts reads at module load; the marketing build rewrites dist/
  // and public/downloads/starterkit-kit.zip), so files must not run in parallel.
  fileParallelism: false,
    environment: 'node',
  },
});
