import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

// Production environment configuration
// Production build configuration - optimized for production environment
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: true, // Remove console logs for production optimization
      drop_debugger: true, // Remove debugger statements for production optimization
    },
    mangle: true,
  }
}

export default {
  ...ports,
  ...commonConfig,
  buildConfig
}