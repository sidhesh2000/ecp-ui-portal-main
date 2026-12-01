import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

// Dev build configuration - development with debugging enabled
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: false, // Keep console logs for development
      drop_debugger: false, // Keep debugger statements for development
    },
    mangle: true,
  }
}

export default {
  ...ports,
  ...commonConfig,
  buildConfig,
  remotes: {
    'ecp-store': '/ecp-store/assets/remoteEntry.js',
    'ecp-compute': '/ecp-compute/assets/remoteEntry.js'
  }
}