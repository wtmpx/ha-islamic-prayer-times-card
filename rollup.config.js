import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/islamic-prayer-times-card.ts',
  output: {
    file: 'dist/islamic-prayer-times-card.js',
    format: 'es',
    inlineDynamicImports: true,
    sourcemap: false,
  },
  plugins: [
    resolve({
      browser: true,
    }),
    typescript({
      tsconfig: './tsconfig.json',
      declaration: false,
      sourceMap: false,
    }),
    terser({
      maxWorkers: 1,
      format: {
        comments: false,
      },
    }),
  ],
};
