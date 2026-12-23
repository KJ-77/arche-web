import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// The browser only ever talks to one origin locally, so there is no CORS to configure.
const proxy = {
  '/api': {
    target: `http://127.0.0.1:${process.env.API_PORT ?? 3100}`,
    rewrite: (url: string) => url.replace(/^\/api/, ''),
  },
};

export default defineConfig(({ command, mode }) => {
  // Without this, a build with a missing or mangled address would deploy and fail for every visitor.
  if (command === 'build') {
    const url = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL ?? '';
    if (!/^(https?:\/\/|\/)/.test(url)) {
      throw new Error(`VITE_API_URL must be the API's address (see .env.example). Got: "${url}"`);
    }
  }
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
    server: { port: 5180, strictPort: true, proxy },
    preview: { port: 5181, strictPort: true, proxy },
  };
});
