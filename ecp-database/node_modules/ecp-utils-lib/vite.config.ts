import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import packageJson from './package.json';

export default defineConfig({
  plugins: [react(), dts({ insertTypesEntry: true })],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/services/index.ts'),
      name: 'EcpUtilsLib',
      fileName: (format) => `index.${format}.js`,
      formats: ['es', 'cjs']
    },
    rollupOptions: {
      external: [...Object.keys(packageJson.peerDependencies || {})],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    },
    sourcemap: true,
    emptyOutDir: false,
    copyPublicDir: false,
    minify: false,
    terserOptions: {
      compress: {
        drop_console: true, // Remove console logs in library builds later in prod
        drop_debugger: true, // Remove debugger statements in library builds
        pure_funcs: [], // Disable pure function annotations that cause Rollup issues
      },
      mangle: false, // Disable mangling for libraries - consuming apps handle final optimization
    }
  }
});
