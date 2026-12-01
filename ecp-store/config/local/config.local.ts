import { commonConfig, ports } from '../common/app.config'
import type { BuildOptions } from 'vite'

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
  ...ports,
  ...commonConfig,
  buildConfig
}