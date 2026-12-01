import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation';
import compression from 'vite-plugin-compression';
import { loadAppConfig, getPortFromEnvOrConfig } from './config/scripts/vite-utils';

export default defineConfig(async (): Promise<UserConfig> => {
  const appConfig = await loadAppConfig('dev');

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
        remotes: appConfig.remotes,
        shared: ['react', 'react-dom', 'react-router-dom'],
      })
    ],
    server: {
      port: getPortFromEnvOrConfig(appConfig) },
    preview: {
      port: getPortFromEnvOrConfig(appConfig)
    },
    build: {
      ...appConfig.buildConfig
    }
  };
});
