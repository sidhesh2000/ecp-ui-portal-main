import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation';
import compression from 'vite-plugin-compression';
import { loadAppConfig, getPortFromEnvOrConfig } from './config/scripts/vite-utils';

export default defineConfig(async (): Promise<UserConfig> => {
  const appConfig = await loadAppConfig('prod');

  return {
    plugins: [react(),
      compression({
        algorithm: 'gzip',
        ext: '.gz',
        filter: /\.(js|css|html|svg)$/i,
      }),
      federation({
        name: appConfig.name,
        filename: appConfig.filename,
        exposes: appConfig.exposes,
        shared: ['react', 'react-dom', 'redux', 'react-redux'],
      })
    ],
    server: {
      port: getPortFromEnvOrConfig(appConfig) },
    preview: {
      port: getPortFromEnvOrConfig(appConfig)
    },
    define: {
      __ENABLE_REDUX_LOGGER__: false, // Production environment - disable redux logger
      'process.env': {
        // Runtime configuration is now used via config.js(helm chart) for BASE_URL

        // Analytics API configuration (for analytics and tracking endpoints)
        // IMPORTANT: If ENABLE_ANALYTICS is set to true in ecp-portal, this URL must be properly configured
        // Analytics configuration moved to runtime config
        // ANALYTICS_BASE_URL will be read from window.appConfig in deployed environments
      }
    },
    build: {
      ...appConfig.buildConfig
    }
  };
});