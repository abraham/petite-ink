import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const srcDir = resolve(import.meta.dirname, 'src');

export default defineConfig({
  root: srcDir,
  publicDir: resolve(import.meta.dirname, 'public'),
  build: {
    outDir: resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    target: 'esnext',
    rolldownOptions: {
      input: {
        features: resolve(srcDir, 'index.html'),
        components: resolve(srcDir, 'components.html'),
      },
    },
  },
});
