import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { Readable } from 'node:stream';
import { handleProxy, handleText } from './api/_proxy.ts';

/** Serve /api/text and /api/proxy in dev and preview, mirroring the Vercel edge functions. */
function apiProxy(): Plugin {
  const mount = (server: { middlewares: { use: (fn: any) => void } }) => {
    server.middlewares.use(async (req: any, res: any, next: () => void) => {
      const path = req.url?.split('?')[0];
      const handler = path === '/api/text' ? handleText : path === '/api/proxy' ? handleProxy : null;
      if (!handler) return next();
      try {
        const r = await handler(new Request(`http://localhost${req.url}`));
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        if (r.body) Readable.fromWeb(r.body as any).pipe(res);
        else res.end();
      } catch (e) {
        res.statusCode = 502;
        res.end(String(e));
      }
    });
  };
  return { name: 'bookly-api-proxy', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({
  plugins: [react(), apiProxy()],
});
