import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

// Production build configuration - production environment optimized
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: true, // Remove console logs in production environment
      drop_debugger: true, // Remove debugger statements in production 
    },
    mangle: true, // Minify variable names for optimization
  }
}

export default {
  ...ports,
  ...commonConfig,
  buildConfig,
  remotes: {
    'ecp-store': 'https://ecpportal.us-central-1.tcsecp.com/mfe-store/assets/remoteEntry.js',
    'ecp-compute': 'https://ecpportal.us-central-1.tcsecp.com/mfe-compute/assets/remoteEntry.js',
    'ecp-network': 'https://ecpportal.us-central-1.tcsecp.com/mfe-network/assets/remoteEntry.js',
    'ecp-storage': 'https://ecpportal.us-central-1.tcsecp.com/mfe-storage/assets/remoteEntry.js',
    'ecp-database': 'https://ecpportal.us-central-1.tcsecp.com/mfe-database/assets/remoteEntry.js',
    'ecp-awx': 'https://ecpportal.us-central-1.tcsecp.com/mfe-awx/assets/remoteEntry.js'
  }
}
