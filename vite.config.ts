import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react(), {
    name: 'local-test-harness',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        let path: string;
        try { path = decodeURIComponent((request.url ?? '').split('?')[0] ?? ''); }
        catch { response.statusCode = 400; response.end(); return; }
        if (mode !== 'e2e' && /(?:^|\/)tests\//i.test(path.replaceAll('\\', '/'))) {
          response.statusCode = 404; response.end(); return;
        }
        next();
      });
    },
  }],
  server: {
    host: '127.0.0.1',
    allowedHosts: true,
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    allowedHosts: true,
    port: 4173,
    strictPort: true,
  },
}));
