import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import compression from 'vite-plugin-compression';
export default defineConfig({
    plugins: [react(),
        compression({
            algorithm: 'gzip',
            ext: '.gz',
            filter: /\.(js|css|html|svg)$/i,
        }),
    ],
    server: {
        port: 3000,
        open: true,
        proxy: {
            "/api": {
                target: "http://localhost:8080", // ecp-mock server or change to your HTTPS endpoint
                changeOrigin: true,
                // Accept self-signed / invalid certs in development only
                // WARNING: this disables TLS verification for the proxy. Do NOT enable in production.
                secure: false,
                rewrite: function (path) { return path.replace(/^\/api/, ""); },
            },
        },
    },
    define: {
        "process.env": {
            ANALYTICS_BASE_URL: "http://localhost:8080"
        }
    },
    build: {
        outDir: "dist",
        minify: 'terser',
        terserOptions: {
            mangle: true,
            compress: {
                drop_console: false, // Remove console logs in production
                drop_debugger: false, // Remove debugger statements
            },
        }
    },
});
