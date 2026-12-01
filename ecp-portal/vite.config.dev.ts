import { defineConfig } from 'vite'
import type { UserConfig } from 'vite'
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
        remotes: appConfig.remotes,
        shared: ['react', 'react-dom', 'redux', 'react-redux', 'react-router-dom']
      })
    ],
    server: {
      port: getPortFromEnvOrConfig(appConfig) },
    preview: {
      port: getPortFromEnvOrConfig(appConfig)
    },
    define: {
      'process.env': {
        // IMPORTANT: If enabling analytics, ensure ANALYTICS_BASE_URL is properly configured in ecp-store
        // ENABLE_ANALYTICS is read from window.appConfig in deployed environments
      }
    },
    build: appConfig.buildConfig
  };
});
