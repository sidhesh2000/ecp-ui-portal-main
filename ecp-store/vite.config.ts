declare const process: any;
import { defineConfig } from 'vite'
import type { UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation';
import { loadAppConfig, getPortFromEnvOrConfig } from './config/scripts/vite-utils';

export default defineConfig(async (): Promise<UserConfig> => {
  const appConfig = await loadAppConfig(process.env.APP_ENV || 'local');

  return {
    plugins: [react(),
      federation({
        name: appConfig.name,
        filename: appConfig.filename,
        exposes: appConfig.exposes,
        shared: ['react', 'react-dom', 'redux', 'react-redux'],
      })
    ],
    server: {
      host: '0.0.0.0',
      port: getPortFromEnvOrConfig(appConfig)
    },
    preview: {
      port: getPortFromEnvOrConfig(appConfig)
    },
    define: {
      __ENABLE_REDUX_LOGGER__: true,
      'process.env': {
        BASE_URL: 'https://bff.us-central-1.tcsecp.com'
      }
    },
    build: {
      ...appConfig.buildConfig,
      outDir: 'dist_prod',
      emptyOutDir: false,
      copyPublicDir: false,
    }
  };
});
