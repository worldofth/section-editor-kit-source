import { defineConfig } from 'vite';
import { builtinModules } from 'node:module';

function shebangPlugin() {
  return {
    name: 'shebang',
    transform(code) {
      if (code.startsWith('#!')) {
        return code.replace(/^#!.*\n/, '');
      }
    },
    renderChunk(code) {
      return '#!/usr/bin/env node\n' + code;
    },
  };
}

export default defineConfig({
  build: {
    lib: {
      entry: 'sek-cli.js',
      formats: ['es'],
      fileName: () => 'sek.js',
    },
    outDir: '../site/web/app/plugins/section-editor-kit/cli',
    emptyOutDir: false,
    target: 'node20',
    rollupOptions: {
      external: [...builtinModules, ...builtinModules.map((m) => `node:${m}`)],
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  plugins: [shebangPlugin()],
  define: {
    __SEK_BUNDLED__: 'true',
  },
});
