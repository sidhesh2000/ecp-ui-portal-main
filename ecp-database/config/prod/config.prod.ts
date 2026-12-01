import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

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
  buildConfig,
  remotes: {
    'ecp-store': 'https://ecpportal.us-central-1.tcsecp.com/mfe-store/assets/remoteEntry.js',
    'ecp-compute': 'https://ecpportal.us-central-1.tcsecp.com/mfe-compute/assets/remoteEntry.js'
  }
}
