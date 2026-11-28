import { defineConfig, type Plugin } from 'vitest/config';
import { loadEnv } from 'vite';
import { handleStudioApi } from './server/studio';

/**
 * Emits `sw-precache.json` next to the built bundles so the service worker can
 * cache every hashed asset on install. Without this the first page load happens
 * before the worker controls the page, which would leave the game online-only
 * until a second visit.
 */
function precacheManifest(): Plugin {
  return {
    name: 'pixel-doc-precache',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => !f.endsWith('.map') && !f.endsWith('sw.js'))
        .map((f) => `./${f}`);
      const extra = [
        './',
        './index.html',
        './manifest.webmanifest',
        './favicon.svg',
        './icon.svg',
        './icon-192.png',
        './icon-512.png',
        './apple-touch-icon.png',
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'sw-precache.json',
        source: JSON.stringify({ version: Date.now().toString(36), files: [...new Set([...extra, ...files])] }),
      });
    },
  };
}

function studioApi(): Plugin {
  const middleware = async (
    req: Parameters<typeof handleStudioApi>[0],
    res: Parameters<typeof handleStudioApi>[1],
    next: (err?: unknown) => void,
  ): Promise<void> => {
    try {
      const handled = await handleStudioApi(req, res);
      if (!handled) next();
    } catch (err) {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Studio API error' }));
      }
      console.error('[studio]', err);
    }
  };
  return {
    name: 'pixel-doc-studio-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => { void middleware(req, res, next); });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => { void middleware(req, res, next); });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load server-side env for the Studio API. Only VITE_* values are exposed to the client bundle.
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return {
    // Relative base keeps the build portable: it works at "/" and at a
    // GitHub Pages project path such as "/pixel-doc/".
    base: './',
    plugins: [studioApi(), precacheManifest()],
    server: { port: 5180, host: '127.0.0.1' },
    preview: { port: 4180, host: '127.0.0.1' },
    build: { target: 'es2022', sourcemap: false },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.ts'],
      reporters: ['default'],
    },
  };
});
