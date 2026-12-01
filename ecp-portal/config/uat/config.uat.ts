import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: 'terser',
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: false,
      drop_debugger: false,
    },
    mangle: true,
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
