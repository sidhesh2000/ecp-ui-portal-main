declare const process: any;
import { commonConfig, ports } from '../common/app.config'
import { getPortFromEnvOrFallback } from '../common/ports.config'
import type { BuildOptions } from 'vite'

const storePort = getPortFromEnvOrFallback('ECP_STORE_PORT', ports['ecp-store']);
const mfeBaseUrl = 'http://localhost'

// Local build configuration - development with debugging enabled
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: false,
  cssCodeSplit: false,
  terserOptions: {
    compress: {
      drop_console: false, // Keep console logs for local development
      drop_debugger: false, // Keep debugger statements for local development
    },
    mangle: true,
  }
}

export default {
  ...commonConfig,
  buildConfig,
  remotes: {
    'ecp-store': `${mfeBaseUrl}:${storePort}/assets/remoteEntry.js`
  }
}