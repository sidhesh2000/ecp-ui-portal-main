import { defineConfig } from 'vite'
import type { UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation';
import { loadAppConfig, getPortFromEnvOrConfig } from './config/scripts/vite-utils';

declare const process: any;

export default defineConfig(async (): Promise<UserConfig> => {
  const variant = process.env.APP_ENV || 'local';
  console.log('>>> Building with variant:', variant);

  const appConfig = await loadAppConfig(variant);
  console.log('>>> Remotes:', appConfig.remotes);

  return {
    plugins: [react(),
      federation({
        name: appConfig.name,
        remotes: appConfig.remotes,
        shared: ['react', 'react-dom', 'redux', 'react-redux', 'react-router-dom']
      })
    ],
    server: {
      host: '0.0.0.0',
      port: getPortFromEnvOrConfig(appConfig),
      allowedHosts: ['ecpportal.us-central-1.tcsecp.com']
    },
    preview: {
      port: getPortFromEnvOrConfig(appConfig)
    },
    define: {
      'process.env': {
        ENABLE_ANALYTICS: false,
        METERING_URL: 'https://tcs.com/v1',
        ADVANCE_NETWORKING_URL: 'https://tcs.com/v2',
      }
    },
    build: {
      ...appConfig.buildConfig,
      outDir: 'dist_prod',
      emptyOutDir: false,
    }
  };
});
