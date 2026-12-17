import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KNOWN_CLIENT_ROUTES, createSecurityHeadersMiddleware } from './config/security.js';
import { compressionMiddleware } from './middleware/compression.js';
import { createErrorHandler } from './middleware/errorHandler.js';
import { createRateLimiter } from './middleware/rateLimit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DIST_DIR = path.resolve(__dirname, '..', 'dist');
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const INDEXABLE_SITEMAP_ROUTES = [
  '/',
  '/generator',
  '/analyzer',
  '/about',
  '/resources',
  '/privacy',
  '/terms',
  '/security/disclosure'
];

const SAFE_HOST_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveSiteUrl(req, configuredSiteUrl) {
  const cleaned = String(configuredSiteUrl ?? process.env.SITE_URL ?? '')
    .trim()
    .replace(/\/+$/, '');
  if (cleaned) {
    return /^https?:\/\/[^\s<>"']+$/i.test(cleaned) ? cleaned : '';
  }
  const host = String(req.get('host') ?? '').trim();
  if (!host || !SAFE_HOST_PATTERN.test(host)) {
    return '';
  }
  return `${req.protocol}://${host}`;
}

/**
 * Creates the Express application for Fortis production serving, security headers,
 * RFC 9116 security.txt, SEO endpoints (robots.txt, sitemap.xml), and health check.
 *
 * Fortis never creates a password-related API and never accepts passwords on the server.
 *
 * @param {{
 *   distDir?: string,
 *   publicDir?: string,
 *   siteUrl?: string,
 *   nodeEnv?: string,
 *   forceHsts?: boolean,
 *   trustProxy?: boolean,
 *   rateLimitWindowMs?: number,
 *   rateLimitMaxRequests?: number,
 *   requestTimeoutMs?: number
 * }} [options]
 */
export function createApp(options = {}) {
  const distDir = options.distDir ?? DEFAULT_DIST_DIR;
  const publicDir = options.publicDir ?? DEFAULT_PUBLIC_DIR;
  const nodeEnv = options.nodeEnv ?? process.env.NODE_ENV ?? 'development';
  const requestTimeoutMs = Number(options.requestTimeoutMs ?? 10_000);

  const app = express();

  app.disable('x-powered-by');
  if (options.trustProxy ?? process.env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
  }

  app.use(
    createSecurityHeadersMiddleware({
      nodeEnv,
      forceHsts: options.forceHsts
    })
  );

  app.use(compressionMiddleware);

  app.use((req, res, next) => {
    res.setTimeout(requestTimeoutMs, () => {
      if (!res.headersSent) {
        res.status(408).json({ error: 'Request timed out.' });
      }
    });
    next();
  });

  app.get('/.well-known/security.txt', (_req, res) => {
    const distSecurityTxt = path.join(distDir, '.well-known', 'security.txt');
    const publicSecurityTxt = path.join(publicDir, '.well-known', 'security.txt');
    const target = fs.existsSync(distSecurityTxt) ? distSecurityTxt : publicSecurityTxt;

    if (!fs.existsSync(target)) {
      res.status(404).type('text/plain').send('security.txt not found.');
      return;
    }

    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain; charset=utf-8').sendFile(target, { dotfiles: 'allow' });
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveSiteUrl(req, options.siteUrl);
    const lines = ['User-agent: *', 'Allow: /', 'Disallow: /api/'];
    if (baseUrl) {
      lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
    }
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain; charset=utf-8').send(`${lines.join('\n')}\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveSiteUrl(req, options.siteUrl);
    if (!baseUrl) {
      res.status(503).type('text/plain').send('SITE_URL is not configured for sitemap generation.');
      return;
    }

    const safeBaseUrl = escapeXml(baseUrl);
    const urlsXml = INDEXABLE_SITEMAP_ROUTES.map(
      (routePath) =>
        `  <url>\n    <loc>${safeBaseUrl}${routePath === '/' ? '/' : routePath}</loc>\n  </url>`
    ).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('application/xml; charset=utf-8').send(xml);
  });

  const apiRateLimiter = createRateLimiter({
    windowMs: options.rateLimitWindowMs,
    maxRequests: options.rateLimitMaxRequests
  });

  app.get('/api/health', apiRateLimiter, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: 'ok',
      service: 'fortis',
      phase: '05'
    });
  });

  app.use('/api/{*splat}', apiRateLimiter, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (fs.existsSync(distDir)) {
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        index: false,
        maxAge: '1y',
        immutable: true
      })
    );

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d'
      })
    );

    app.get('/{*splat}', (req, res) => {
      const normalizedPath =
        req.path.length > 1 && req.path.endsWith('/') ? req.path.slice(0, -1) : req.path;
      const statusCode = KNOWN_CLIENT_ROUTES.has(normalizedPath) ? 200 : 404;
      const indexPath = path.join(distDir, 'index.html');

      if (!fs.existsSync(indexPath)) {
        res.status(404).type('text/plain').send('Application build not found.');
        return;
      }

      res.setHeader('Cache-Control', 'no-cache');
      res.status(statusCode).sendFile(indexPath);
    });
  } else {
    app.get('/{*splat}', (_req, res) => {
      res.status(503).json({
        error: 'Production build not found. Run "npm run build" first or use "npm run dev".'
      });
    });
  }

  app.use(createErrorHandler({ isProduction: nodeEnv === 'production' }));

  return app;
}
