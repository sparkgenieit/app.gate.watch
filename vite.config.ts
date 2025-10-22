// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { fileURLToPath, URL } from 'node:url';

// Allow configuring API base via env (e.g. VITE_API_BASE_URL=http://localhost:3000/api)
const API_BASE = process.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
let API_ORIGIN = 'http://localhost:3000';
try { API_ORIGIN = new URL(API_BASE).origin; } catch {}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: true,
    port: 5173,
    open: true,
    proxy: {
      // API routes
      '/api': {
        target: API_ORIGIN,
        changeOrigin: true,
        secure: false,
      },
      // Static uploads (so <img src="/uploads/.."> works from Vite origin)
      '/uploads': {
        target: API_ORIGIN,
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: { host: true, port: 4173 },
  build: { outDir: 'dist', sourcemap: true },
});
