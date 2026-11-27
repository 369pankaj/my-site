import fs from 'node:fs/promises';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const LOCALES = ['en', 'bn', 'hi'];

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#38;/g, '&')
    .replace(/&#x27;/gi, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

function stripHtml(html) {
  const stripped = html
    .replace(/<(script|style|nav|header|footer)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(stripped)
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyUrl(url) {
  if (url.includes('/research/')) return 'research';
  if (url.includes('/publications/')) return 'publication';
  if (url.includes('/software/')) return 'software';
  if (url.includes('/teaching/')) return 'teaching';
  if (url.includes('/blog/')) return 'blog';
  return 'research';
}

async function collectHtmlFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await collectHtmlFiles(full)));
    } else if (e.isFile() && e.name === 'index.html') {
      out.push(full);
    }
  }
  return out;
}

async function main() {
  const htmlFiles = await collectHtmlFiles(DIST);
  const byLocale = { en: [], bn: [], hi: [] };

  for (const file of htmlFiles) {
    const rel = '/' + path.relative(DIST, path.dirname(file)).replace(/\\/g, '/') + '/';
    if (rel === '//') continue;
    const match = rel.match(/^\/(en|bn|hi)\//);
    if (!match) continue;
    const locale = match[1];
    if (rel.includes('/404/') || rel.includes('/offline/') || rel.includes('/search/')) continue;

    const raw = await fs.readFile(file, 'utf-8');
    const titleMatch = raw.match(/<title>([\s\S]*?)<\/title>/i);
    const title = decodeHtmlEntities(titleMatch ? titleMatch[1] : rel).replace(/\s+—\s+.*$/, '').trim();
    const mainMatch = raw.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const text = stripHtml(mainMatch ? mainMatch[1] : raw).slice(0, 900);
    const doiMatch = text.match(/10\.\d{4,9}\/[^\s,;)]+/i);

    byLocale[locale].push({
      id: `${locale}:${rel}`,
      title,
      url: rel,
      category: classifyUrl(rel),
      text: text.normalize('NFC'),
      doi: doiMatch ? doiMatch[0].toLowerCase() : undefined,
      locale,
    });
  }

  for (const loc of LOCALES) {
    await fs.writeFile(
      path.join(DIST, `search-fallback-${loc}.json`),
      JSON.stringify(byLocale[loc]),
      'utf-8'
    );
    console.log(`Generated search-fallback-${loc}.json (${byLocale[loc].length} docs)`);
  }

  if (process.platform === 'android') {
    console.log('Android Termux detected: skipping Pagefind native CLI (runs in Linux CI / Cloudflare Pages); NFC fallback search indexes active.');
  } else {
    execSync('npx pagefind --site dist', { cwd: ROOT, stdio: 'inherit' });
  }
}

main().catch((err) => {
  console.error('postbuild-search failed:', err);
  process.exit(1);
});
