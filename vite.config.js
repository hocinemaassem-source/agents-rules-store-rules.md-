import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isAdminApk = process.env.VITE_APP_MODE === 'admin-apk';

export default defineConfig({
  base: isAdminApk ? './' : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          firebase: ['firebase/app', 'firebase/firestore', 'firebase/auth']
        }
      }
    }
  }
});
