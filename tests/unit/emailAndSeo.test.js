import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/app.js';

describe('server/SEO endpoints and Contact removal', () => {
  it('serves /robots.txt and /sitemap.xml without /contact or /thank-you', async () => {
    const app = createApp({ siteUrl: 'https://fortis.example.org' });
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const port = server.address().port;
      const robotsRes = await fetch(`http://127.0.0.1:${port}/robots.txt`);
      expect(robotsRes.status).toBe(200);
      const robotsText = await robotsRes.text();
      expect(robotsText).toContain('Disallow: /api/');
      expect(robotsText).toContain('Sitemap: https://fortis.example.org/sitemap.xml');

      const sitemapRes = await fetch(`http://127.0.0.1:${port}/sitemap.xml`);
      expect(sitemapRes.status).toBe(200);
      const sitemapXml = await sitemapRes.text();
      expect(sitemapXml).toContain('<loc>https://fortis.example.org/</loc>');
      expect(sitemapXml).toContain('<loc>https://fortis.example.org/generator</loc>');
      expect(sitemapXml).toContain('<loc>https://fortis.example.org/analyzer</loc>');
      expect(sitemapXml).toContain('<loc>https://fortis.example.org/security/disclosure</loc>');
      expect(sitemapXml).not.toContain('/contact');
      expect(sitemapXml).not.toContain('/thank-you');
      expect(sitemapXml).not.toContain('/404');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
