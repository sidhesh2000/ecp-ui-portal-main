import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import compression from 'vite-plugin-compression';

export default defineConfig({
  base: '/ecp-analytics/',
  plugins: [react(),
    compression({
      algorithm: 'gzip',
      ext: '.gz',
      filter: /\.(js|css|html|svg)$/i,
    }),
  ],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    minify: 'terser',
    terserOptions: {
      mangle: true,
      compress: {
        drop_console: false, // Keep console logs for development debugging
        drop_debugger: false, // Keep debugger statements for development
      },
    }
  }
})