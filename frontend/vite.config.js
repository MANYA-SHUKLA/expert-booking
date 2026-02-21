import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_SERVER_ORIGIN;

  return {
    plugins: [react()],
    server: {
      port: 3000,
      ...(proxyTarget && {
        proxy: {
          '/api': { target: proxyTarget, changeOrigin: true },
          '/socket.io': { target: proxyTarget, ws: true },
        },
      }),
    },
  };
});
