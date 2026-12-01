import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

// PT build configuration - optimized for performance testing env (not production)
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: true, // Remove console logs for PT optimization
      drop_debugger: true, // Remove debugger statements for PT optimization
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