import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

async function walkHtml(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkHtml(full)));
    else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

async function main() {
  const htmlFiles = await walkHtml(DIST);
  const hashSet = new Set();

  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf-8');
    for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc=/i.test(m[0])) continue;
      const body = m[1];
      if (!body.trim()) continue;
      const sha = crypto.createHash('sha256').update(body, 'utf-8').digest('base64');
      hashSet.add(`'sha256-${sha}'`);
    }
  }

  const sortedHashes = Array.from(hashSet).sort();
  const hasCfAnalytics = Boolean(process.env.PUBLIC_CF_ANALYTICS_TOKEN?.trim());
  const scriptOrigins = ["'self'", ...sortedHashes];
  const connectOrigins = ["'self'"];

  if (hasCfAnalytics) {
    scriptOrigins.push('https://static.cloudflareinsights.com');
    connectOrigins.push('https://cloudflareinsights.com');
  }

  const csp = [
    "default-src 'self'",
    `script-src ${scriptOrigins.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectOrigins.join(' ')}`,
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');

  const headersContent = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${csp}

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate

/*.html
  Cache-Control: max-age=0, must-revalidate

/data/*
  Cache-Control: max-age=0, must-revalidate
`;

  await fs.writeFile(path.join(DIST, '_headers'), headersContent, 'utf-8');
  await fs.writeFile(path.join(ROOT, 'public', '_headers'), headersContent, 'utf-8');
  console.log(`Generated strict CSP _headers with ${sortedHashes.length} unique script SHA-256 hashes.`);
}

main().catch((err) => {
  console.error('postbuild-csp failed:', err);
  process.exit(1);
});
