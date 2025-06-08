import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs', 'iife'],
  globalName: 'Layout',
  dts: true,
  sourcemap: true,
  clean: true,
  minify: false,
  treeshake: true,
  target: 'es2020',
  outExtension({ format }) {
    switch (format) {
      case 'esm':
        return { js: '.js' };
      case 'cjs':
        return { js: '.cjs' };
      default:
        return { js: '.global.js' };
    }
  },
});
