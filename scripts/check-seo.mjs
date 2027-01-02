// Run after next build. Only the local production server receives requests.
import assert from 'node:assert/strict';
import { createServer, get } from 'node:http';
import next from 'next';

const origin = 'https://yesnooracle.dev';
const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

function request(path, host = 'yesnooracle.dev') {
  return new Promise((resolve, reject) => {
    get({ hostname: '127.0.0.1', port: server.address().port, path, headers: { host } }, res => {
      let html = '';
      res.setEncoding('utf8');
      res.on('data', part => { html += part; });
      res.on('error', reject);
      res.on('end', () => resolve({ html, status: res.statusCode, headers: res.headers }));
    }).on('error', reject);
  });
}

function checkCanonical(html, url) {
  const links = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  assert.equal(links.length, 1, 'Expected one canonical on ' + url);
  assert.equal(new URL(links[0][0].match(/\bhref=["']([^"']+)["']/i)?.[1]).href, url, url);
}

try {
  const robots = await request('/robots.txt');
  assert(robots.html.includes('Sitemap: ' + origin + '/sitemap.xml'));
  const sitemap = await request('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  const urls = [...sitemap.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const pages = new Set(urls);
  assert(pages.has(origin + '/'));
  assert.equal(pages.size, urls.length, 'Duplicate sitemap entries');
  const linked = new Set();
  for (const url of pages) {
    const { pathname } = new URL(url);
    assert.equal(url, origin + pathname);
    const { html, status, headers } = await request(pathname);
    assert.equal(status, 200, url);
    checkCanonical(html, url);
    assert.doesNotMatch(headers['x-robots-tag'] || '', /noindex/i, url);
    assert.doesNotMatch(html, /<meta\b(?=[^>]*name=["'](?:robots|googlebot)["'])[^>]*noindex/i, url);
    for (const [, href] of html.matchAll(/<a\s[^>]*?\bhref=["']([^"']+)/gi)) {
      const target = new URL(href, url);
      if (target.origin !== origin || target.pathname === '/sitemap.xml') continue;
      const dest = origin + target.pathname;
      if (url !== dest) linked.add(dest);
      assert(pages.has(dest), url + ' links outside sitemap: ' + href);
    }
  }
  for (const url of pages) assert(linked.has(url), 'No inbound links: ' + url);
  for (const path of ['/', '/yes-no-button', '/crystal-ball', '/truth-or-dare.html',
    '/risk-assessment-tool.html', '/lucky-numbers.html']) {
    checkCanonical((await request(path + '?__pvhp=1')).html, origin + path);
  }
  checkCanonical((await request('/?ref=xinquji')).html, origin + '/');
  for (const [from, to] of Object.entries({
    '/index.html': '/', '/decision-wheel-tool.html': '/yes-no-wheel.html',
    '/yes-no-button.html': '/yes-no-button', '/pendulum.html': '/pendulum',
    '/crystal-ball.html': '/crystal-ball', '/blog-2.html': '/blog/ask-better-questions.html',
    '/blog-4.html': '/blog/divination-personal-growth.html', '/blog-5.html': '/blog/yes-no-tools-comparison.html',
  })) {
    const res = await request(from);
    assert.equal(res.status, 308, from);
    assert.equal(res.headers.location, to);
    assert(pages.has(origin + to));
  }
  for (const path of ['/', '/yes-no-wheel.html?ref=test']) {
    const res = await request(path, 'www.yesnooracle.dev');
    assert.equal(res.status, 308);
    assert.equal(new URL(res.headers.location).href, origin + path);
  }
  console.log('SEO checks passed for ' + pages.size + ' pages, parameter variants and redirects.');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  server.close();
  await app.close();
}
