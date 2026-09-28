import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API (be-s6) allows only the origin http://localhost:5173 (CORS),
// so the dev server must use exactly this port.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
