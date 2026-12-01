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
        remotes: appConfig.remotes,
        shared: ['react', 'react-dom', 'react-router-dom'],
      })
    ],
    server: {
      host: '0.0.0.0',
      port: getPortFromEnvOrConfig(appConfig)
    },
    preview: {
      host: '0.0.0.0',
      port: getPortFromEnvOrConfig(appConfig)
    },
    build: {
      ...appConfig.buildConfig,
      outDir: 'dist_prod',
      emptyOutDir: false,
      copyPublicDir: false,
    }
  };
});
