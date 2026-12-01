import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

// Dev build configuration - development optimized with terser
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: false, // Keep console logs for development debugging
      drop_debugger: false, // Keep debugger statements for development
    },
    mangle: true, // Minify variable names for optimization
  }
}

export default {
  ...ports,
  ...commonConfig,
  buildConfig,
  remotes: {
    'ecp-store': '/mfe-store/assets/remoteEntry.js',
    'ecp-compute': '/mfe-compute/assets/remoteEntry.js',
    'ecp-network': '/mfe-network/assets/remoteEntry.js',
    'ecp-storage': '/mfe-storage/assets/remoteEntry.js',
    'ecp-database': '/mfe-database/assets/remoteEntry.js',
    'ecp-awx': '/mfe-awx/assets/remoteEntry.js'
  }
}
