import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'whiteboard-flow': ['@xyflow/react'],
          'pdf-export': ['jspdf'],
        },
      },
    },
  },
});
