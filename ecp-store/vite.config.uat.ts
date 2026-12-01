import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation';
import compression from 'vite-plugin-compression';
import { loadAppConfig, getPortFromEnvOrConfig } from './config/scripts/vite-utils';

export default defineConfig(async (): Promise<UserConfig> => {
  const appConfig = await loadAppConfig('uat');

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
      __ENABLE_REDUX_LOGGER__: false, // UAT environment - disable redux logger
      'process.env': {
        BASE_URL: JSON.stringify('https://bff.us-central-1.tcsecp.com')
      }
    },
    build: {
      ...appConfig.buildConfig
    }
  };
});