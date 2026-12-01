declare const process: any;
import { commonConfig, ports } from '../common/app.config'
import { getPortFromEnvOrFallback } from '../common/ports.config'
import type { BuildOptions } from 'vite'

const storePort = getPortFromEnvOrFallback('ECP_STORE_PORT', ports['ecp-store']);
const computePort = getPortFromEnvOrFallback('ECP_COMPUTE_PORT', ports['ecp-compute']);
const networkPort = getPortFromEnvOrFallback('ECP_NETWORK_PORT', ports['ecp-network']);
const storagePort = getPortFromEnvOrFallback('ECP_STORAGE_PORT', ports['ecp-storage']);
const databasePort = getPortFromEnvOrFallback('ECP_DATABASE_PORT', ports['ecp-database']);
const awxPort = getPortFromEnvOrFallback('ECP_AWX_PORT', ports['ecp-awx']);

const mfeBaseUrl = 'http://localhost'

// Local build configuration - development optimized
const buildConfig: BuildOptions = {
  modulePreload: false,
  target: 'esnext',
  minify: false,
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
    'ecp-store': `${mfeBaseUrl}:${storePort}/assets/remoteEntry.js`,
    'ecp-compute': `${mfeBaseUrl}:${computePort}/assets/remoteEntry.js`,
    'ecp-network': `${mfeBaseUrl}:${networkPort}/assets/remoteEntry.js`,
    'ecp-storage': `${mfeBaseUrl}:${storagePort}/assets/remoteEntry.js`,
    'ecp-database': `${mfeBaseUrl}:${databasePort}/assets/remoteEntry.js`,
    'ecp-awx': `${mfeBaseUrl}:${awxPort}/assets/remoteEntry.js`
  }
}
