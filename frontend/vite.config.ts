import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "",
  build: {
    outDir: "dist",
    rollupOptions: {
      external: [],
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom']
        }
      }
    }
  },
  esbuild: {
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
  },
  // serve static files from the frontend/public directory during dev and build
  publicDir: path.resolve(__dirname, 'public'),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared/types': path.resolve(__dirname, '../shared/types/index.ts'),
  '@public': path.resolve(__dirname, 'public'),
    },
  },
  server: {
    hmr: {
      host: 'localhost',
      protocol: 'ws',
    },
    open: true,
    port: 5173,
    proxy: {
        // All API requests go to the backend server directly
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
    },
  },
})
