import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, /api va al backend local (pagina/back, `npm run dev`).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
