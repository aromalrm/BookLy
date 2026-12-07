import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleCover } from './api/_lib/cover.ts';
import { handleGutenberg } from './api/_lib/gutenberg.ts';
import { handleSummarize } from './api/_lib/summarize.ts';

const ROUTES: Record<string, (req: Request) => Promise<Response>> = {
  '/api/cover': handleCover,
  '/api/gutenberg': handleGutenberg,
  '/api/summarize': handleSummarize,
};

/** Serve the /api routes in dev and preview, mirroring the Vercel functions. */
function api(): Plugin {
  const mount = (server: { middlewares: { use: (fn: any) => void } }) => {
    server.middlewares.use(async (req: any, res: any, next: () => void) => {
      const handler = ROUTES[req.url?.split('?')[0] ?? ''];
      if (!handler) return next();
      try {
        const r = await handler(new Request(`http://localhost${req.url}`));
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        res.statusCode = 500;
        res.end(String(e));
      }
    });
  };
  return { name: 'bookly-api', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({ plugins: [react(), api()] });
