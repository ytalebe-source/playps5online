import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildNotFoundMeta,
  buildRoutesData,
  escapeHtml,
  renderMetaHead,
  renderSsrContent,
} from './seo/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/bun.lockb',
  '/metadata.json',
  '/_headers',
  '/_redirects',
  '/.assetsignore',
  '/wrangler.toml',
  '/wrangler.json',
  '/wrangler.jsonc',
]);

const BLOCKED_PREFIXES = ['/node_modules', '/seo/', '/scripts/', '/prerendered/'];

function loadSeoData() {
  const routesPath = path.join(__dirname, 'seo-routes.json');
  if (fs.existsSync(routesPath)) {
    return JSON.parse(fs.readFileSync(routesPath, 'utf-8'));
  }
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog-ps5.json'), 'utf-8'));
  return buildRoutesData(catalog, new Date().toISOString().slice(0, 10));
}

const indexTemplate = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
let seoData = loadSeoData();
let consoleMap = new Map(seoData.consoles.map(c => [c.path, c]));
let gameMap = new Map(seoData.games.map(g => [g.slug, g]));

function injectSeoHtml(meta, ssrHtml, bootTitleText) {
  let html = indexTemplate;
  html = html.replace(
    /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
    `<!-- SEO_HEAD_START -->\n  ${renderMetaHead(meta)}\n  <!-- SEO_HEAD_END -->`
  );
  html = html.replace(
    /<!-- SEO_BODY_START -->[\s\S]*?<!-- SEO_BODY_END -->/,
    `<!-- SEO_BODY_START -->\n  <div id="seo-ssr-root">${ssrHtml}</div>\n  <!-- SEO_BODY_END -->`
  );
  if (bootTitleText !== undefined) {
    html = html.replace(
      /<(h1|div) class="ws-title">[\s\S]*?<\/\1>/,
      `<div class="ws-title">${escapeHtml(bootTitleText)}</div>`
    );
  }
  return html;
}

function sendSeoPage(res, status, meta, routeInfo, bootTitleText) {
  res.status(status);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.send(injectSeoHtml(meta, renderSsrContent(seoData, routeInfo), bootTitleText));
}

function resolveRoute(pathname) {
  if (pathname === '/') {
    return { status: 200, meta: seoData.home, info: { kind: 'home' } };
  }
  if (consoleMap.has(pathname)) {
    const hub = consoleMap.get(pathname);
    return {
      status: 200,
      meta: hub.meta,
      info: { kind: 'console', console: hub },
      bootTitleText: hub.h1,
    };
  }
  const gameMatch = /^\/game\/([^/]+)$/.exec(pathname);
  if (gameMatch) {
    const slug = decodeURIComponent(gameMatch[1]).toLowerCase();
    const game = gameMap.get(slug);
    if (game) {
      return {
        status: 200,
        meta: game.meta,
        info: { kind: 'game', game },
        bootTitleText: game.meta.h1,
      };
    }
    return {
      status: 404,
      meta: buildNotFoundMeta(pathname),
      info: { kind: 'notfound' },
      bootTitleText: 'Page Not Found',
    };
  }
  return null;
}

// Block internal server/build/config paths.
app.use((req, res, next) => {
  const p = req.path;
  if (
    BLOCKED_FILES.has(p) ||
    BLOCKED_PREFIXES.some(prefix => p === prefix.slice(0, -1) || p.startsWith(prefix))
  ) {
    return res.status(404).end();
  }
  next();
});

// Rewrite relative asset requests made by prebuilt bundles on nested routes (/ps5, /game/<slug>, etc.).
const NESTED_ASSET_RE =
  /^\/(?:game|ps5|ps4|ps3|xbox|launchers)\/(?:[^/]+\/)?((?:assets|media|sounds|fonts|css|js)\/.+|browser-defaults\.json|catalog-ps5\.json|seo-routes\.json|favicon\.png)$/;
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const match = NESTED_ASSET_RE.exec(req.path);
  if (match) {
    const qIdx = req.originalUrl.indexOf('?');
    const qs = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';
    req.url = `/${match[1]}${qs}`;
  }
  next();
});

// Normalize trailing slashes on canonical SEO routes with 301 redirect.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (req.path.length > 1 && req.path.endsWith('/')) {
    const stripped = req.path.replace(/\/+$/, '');
    if (consoleMap.has(stripped) || /^\/game\/[^/]+$/.test(stripped)) {
      const qIdx = req.originalUrl.indexOf('?');
      const qs = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';
      return res.redirect(301, `${stripped}${qs}`);
    }
  }
  next();
});

// Dynamic SSR SEO injection for /, console hubs, and /game/:slug.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const resolved = resolveRoute(req.path);
  if (resolved) {
    return sendSeoPage(res, resolved.status, resolved.meta, resolved.info, resolved.bootTitleText);
  }
  next();
});

app.use(
  express.static(__dirname, {
    dotfiles: 'ignore',
    index: false,
    setHeaders(res, filePath) {
      const rel = path.relative(__dirname, filePath).replaceAll(path.sep, '/');
      if (rel === 'index.html') {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else if (rel === 'robots.txt') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
      } else if (rel === 'sitemap.xml') {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
      } else if (rel === 'seo-routes.json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=3600');
      } else if (
        rel.startsWith('assets/') ||
        rel.startsWith('public/assets/') ||
        rel.startsWith('fonts/') ||
        rel.startsWith('sounds/')
      ) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (rel === 'js/dist/chunk-6H3MMM2L.js') {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      } else if (rel.startsWith('js/dist/') || rel.startsWith('css/')) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'same-origin');
    },
  })
);

app.use((req, res) => {
  if (req.method === 'GET' && req.accepts('html') && !path.extname(req.path)) {
    return sendSeoPage(res, 404, buildNotFoundMeta(req.path), { kind: 'notfound' }, 'Page Not Found');
  }
  res.status(404).end();
});

app.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});
