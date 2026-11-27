import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const INITIAL_JS_BUDGET_BYTES = 150 * 1024;
const FORBIDDEN_PATTERNS = [
  /azurin-tmao/i,
  /pankajadhikary16@gmail\.com/i,
  /malhaar/i,
  /merged_manuscript/i,
  /supporting_information/i,
  /OPENALEX_API_KEY/,
];
const EXACT_TAGLINE = 'Exploring Molecular Science through Simulation, Spectroscopy & AI';

async function walk(dir) {
  const files = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(full)));
    else if (e.isFile()) files.push(full);
  }
  return files;
}

async function gzipSize(filePath) {
  const buf = await fs.readFile(filePath);
  return zlib.gzipSync(buf, { level: 9 }).length;
}

async function main() {
  const allFiles = await walk(DIST);
  const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
  const textFiles = allFiles.filter((f) => /\.(html|js|css|json|svg|webmanifest)$/i.test(f));

  // 1. Privacy / confidentiality / secret scan
  for (const file of textFiles) {
    const txt = await fs.readFile(file, 'utf-8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.test(txt)) {
        throw new Error(`Forbidden pattern ${pat} found in ${path.relative(DIST, file)}`);
      }
    }
  }
  console.log(`1. Privacy & secret scan passed across ${textFiles.length} built files.`);

  // 2. Tagline & Indic font isolation check
  const enHome = await fs.readFile(path.join(DIST, 'en/index.html'), 'utf-8');
  const enHomeNormalized = enHome.replace(/&amp;/g, '&');
  if (!enHomeNormalized.includes(EXACT_TAGLINE)) {
    throw new Error('Exact primary tagline missing on /en/index.html');
  }
  if (/noto-sans-(bengali|devanagari)|\/fonts\/(bn|hi)\.css/i.test(enHome)) {
    throw new Error('Indic font leaked into /en/index.html');
  }
  console.log('2. Exact tagline & /en/ Indic font isolation passed.');

  // 3. Initial compressed JS budget per route + internal link integrity
  let maxRouteJs = 0;
  let maxRouteName = '';
  const jsSizeCache = new Map();

  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, 'utf-8');
    const relHtml = path.relative(DIST, htmlFile);

    // Check internal links
    const hrefMatches = [...html.matchAll(/href="(\/[^"#?]+)"/g)].map((m) => m[1]);
    for (const href of hrefMatches) {
      if (href.startsWith('/_astro/') || href.startsWith('/fonts/') || href.startsWith('/icons/') || href.endsWith('.webmanifest')) {
        const assetPath = path.join(DIST, href);
        try {
          await fs.access(assetPath);
        } catch {
          throw new Error(`Broken asset href "${href}" in ${relHtml}`);
        }
        continue;
      }
      const clean = href.replace(/\/$/, '');
      const candidateA = path.join(DIST, clean, 'index.html');
      const candidateB = path.join(DIST, href);
      let exists = false;
      for (const cand of [candidateA, candidateB]) {
        try {
          await fs.access(cand);
          exists = true;
          break;
        } catch {}
      }
      if (!exists) {
        throw new Error(`Broken internal link "${href}" in ${relHtml}`);
      }
    }

    // Measure eager & initial hydrated island JS (excludes post-click dynamic imports like 3dmol/three/cytoscape/plotly)
    const scriptSrcs = new Set();
    for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) {
      if (m[1].startsWith('/')) scriptSrcs.add(m[1]);
    }
    for (const m of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)) {
      if (m[1].startsWith('/')) scriptSrcs.add(m[1]);
    }
    for (const m of html.matchAll(/<astro-island\b([^>]*)>/g)) {
      const attrs = m[1];
      if (/\bclient="none"/i.test(attrs)) continue;
      const compMatch = attrs.match(/\bcomponent-url="(\/[^"]+)"/);
      const rendMatch = attrs.match(/\brenderer-url="(\/[^"]+)"/);
      if (compMatch) scriptSrcs.add(compMatch[1]);
      if (rendMatch) scriptSrcs.add(rendMatch[1]);
    }

    let routeGzip = 0;
    for (const src of scriptSrcs) {
      if (!jsSizeCache.has(src)) {
        const fp = path.join(DIST, src);
        jsSizeCache.set(src, await gzipSize(fp));
      }
      routeGzip += jsSizeCache.get(src);
    }

    if (routeGzip > maxRouteJs) {
      maxRouteJs = routeGzip;
      maxRouteName = relHtml;
    }
    if (routeGzip > INITIAL_JS_BUDGET_BYTES) {
      throw new Error(
        `Initial JS budget exceeded on ${relHtml}: ${(routeGzip / 1024).toFixed(2)} KB > 150 KB`
      );
    }
  }
  console.log(
    `3. Initial compressed JS budget passed across ${htmlFiles.length} HTML routes (max: ${(maxRouteJs / 1024).toFixed(2)} KB gz on ${maxRouteName}).`
  );

  // 4. Verify every inline <script> across all built HTML routes has its SHA-256 in dist/_headers
  const headersTxt = await fs.readFile(path.join(DIST, '_headers'), 'utf-8');
  let verifiedHashes = 0;
  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, 'utf-8');
    const relHtml = path.relative(DIST, htmlFile);
    for (const m of html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc=/i.test(m[0]) || !m[1].trim()) continue;
      const sha = crypto.createHash('sha256').update(m[1], 'utf-8').digest('base64');
      if (!headersTxt.includes(`'sha256-${sha}'`)) {
        throw new Error(`CSP _headers missing inline script hash 'sha256-${sha}' from ${relHtml}`);
      }
      verifiedHashes += 1;
    }
  }
  console.log(`4. CSP strict SHA-256 verification passed across ${verifiedHashes} inline script occurrences.`);

  // 5. Verify first-party built JS chunks contain no eval( / Function(
  const jsFiles = allFiles.filter((f) => f.includes(`${path.sep}_astro${path.sep}`) && f.endsWith('.js'));
  for (const jsFile of jsFiles) {
    const baseName = path.basename(jsFile);
    if (/^(3Dmol|cytoscape\.esm)\./i.test(baseName)) continue;
    const code = await fs.readFile(jsFile, 'utf-8');
    if (/\bFunction\s*\(/.test(code) || /\beval\s*\(/.test(code)) {
      throw new Error(`Unsafe dynamic code evaluation (eval/Function) found in ${baseName}`);
    }
  }
  console.log(`5. First-party JS CSP safety scan passed across ${jsFiles.length} chunks.`);

  // 6. Verify sitemap excludes /404/ and /offline/ routes
  const sitemapPath = path.join(DIST, 'sitemap-0.xml');
  const sitemapXml = await fs.readFile(sitemapPath, 'utf-8');
  if (/\/(404|offline)\//i.test(sitemapXml)) {
    throw new Error('sitemap-0.xml must exclude /404/ and /offline/ noindex routes');
  }
  console.log('6. Sitemap exclusion check (/404/, /offline/) passed.');
}

main().catch((err) => {
  console.error('Budget/integrity check failed:', err);
  process.exit(1);
});
