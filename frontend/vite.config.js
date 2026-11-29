import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Forwards /api requests to the Spring Boot backend (default port 8080).
    proxy: { '/api': 'http://localhost:8080' },
  },
});
