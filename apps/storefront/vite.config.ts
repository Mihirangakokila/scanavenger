import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/store': {
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
      },
      '/auth': {
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
      },
      '/static': {
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
            if (id.includes('swiper')) return 'vendor-swiper';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('jsbarcode') || id.includes('qrcode')) return 'vendor-barcode';
          }
        },
      },
    },
  },
});
