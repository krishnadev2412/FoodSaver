import react from '@vitejs/plugin-react';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

function aquaGridApiPlugin() {
  return {
    name: 'aquagrid-dev-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (!process.env[k]) process.env[k] = v;
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        const urlObj = new URL(req.url, 'http://localhost');
        const pathname = urlObj.pathname.replace(/\/+$/, '');

        let handlerRelPath = null;
        const query = Object.fromEntries(urlObj.searchParams.entries());

        if (pathname === '/api/health') handlerRelPath = 'api/health.js';
        else if (pathname === '/api/supply') handlerRelPath = 'api/supply/index.js';
        else if (pathname === '/api/reports') handlerRelPath = 'api/reports/index.js';
        else if (pathname.startsWith('/api/reports/')) {
          handlerRelPath = 'api/reports/[id].js';
          query.id = pathname.slice('/api/reports/'.length);
        } else if (pathname === '/api/usage') handlerRelPath = 'api/usage/index.js';
        else if (pathname === '/api/coordinator/auth')
          handlerRelPath = 'api/coordinator/auth.js';
        else if (pathname === '/api/coordinator/supply')
          handlerRelPath = 'api/coordinator/supply.js';
        else if (pathname === '/api/ai/chat') handlerRelPath = 'api/ai/chat.js';
        else if (pathname === '/api/ai/analyze-leak')
          handlerRelPath = 'api/ai/analyze-leak.js';
        else if (pathname === '/api/feedback') handlerRelPath = 'api/feedback.js';

        if (!handlerRelPath) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'API route not found' }));
          return;
        }

        try {
          req.query = query;
          const absPath = path.resolve(process.cwd(), handlerRelPath);
          const modUrl = `${pathToFileURL(absPath).href}?t=${Date.now()}`;
          const mod = await import(modUrl);
          await mod.default(req, res);
        } catch (err) {
          console.error('Dev API error:', err?.message || err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), aquaGridApiPlugin()],
});
