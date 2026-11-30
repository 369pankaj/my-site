import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CHROME = '/data/data/com.termux/files/usr/bin/chromium-browser';
const ARTIFACT_DIR = process.env.QA_SCREENSHOT_DIR || path.join(ROOT, 'docs');
const PORT = 4330;
const CDP_PORT = 9224;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.sdf': 'text/plain; charset=utf-8',
  '.pdb': 'text/plain; charset=utf-8',
};

async function readCspHeader() {
  const txt = await fs.readFile(path.join(DIST, '_headers'), 'utf-8');
  const m = txt.match(/Content-Security-Policy:\s*(.+)/);
  if (!m) throw new Error('CSP header missing in dist/_headers');
  return m[1].trim();
}

function startStaticServer(csp) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let target = path.join(DIST, urlPath);
      try {
        const st = await fs.stat(target);
        if (st.isDirectory()) target = path.join(target, 'index.html');
      } catch {
        target = path.join(DIST, urlPath, 'index.html');
      }
      try {
        const data = await fs.readFile(target);
        const ext = path.extname(target);
        const headers = {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
        };
        if (ext === '.html') {
          headers['Content-Security-Policy'] = csp;
        }
        res.writeHead(200, headers);
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

async function waitForCdp(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Timed out waiting for Chromium CDP');
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  async connect() {
    await this.ready;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function main() {
  const csp = await readCspHeader();
  const server = await startStaticServer(csp);
  const userDataDir = await fs.mkdtemp('/data/data/com.termux/files/usr/tmp/pa-chrome-');
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  try {
    const wsUrl = await waitForCdp();
    const cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    const routes = [
      '/en/',
      '/bn/',
      '/hi/',
      '/en/publications/urea-water-vibrational-spectroscopy-2024/',
      '/en/research/',
      '/en/research/urea/',
      '/en/research/nanoconfinement/',
      '/en/research/rotaxane/',
      '/en/search/',
      '/en/collaborations/',
      '/en/gallery/',
      '/en/contact/',
      '/en/offline/',
    ];

    const consoleErrors = [];
    const pageExceptions = [];
    const cspViolations = [];
    const viewports = [
      { name: '320px', w: 320, h: 812 },
      { name: '375px', w: 375, h: 812 },
      { name: '768px', w: 768, h: 1024 },
      { name: '1440px', w: 1440, h: 900 },
    ];

    for (const route of routes) {
      const httpRes = await fetch(`http://127.0.0.1:${PORT}${route}`);
      if (httpRes.status !== 200) throw new Error(`HTTP ${httpRes.status} on ${route}`);

      cdp.events.length = 0;
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${route}` });
      await new Promise((r) => setTimeout(r, 1200));

      // Install securitypolicyviolation listener check & check overflow across viewports
      await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          window.__cspViolations = window.__cspViolations || [];
          document.addEventListener('securitypolicyviolation', (e) => {
            window.__cspViolations.push({ directive: e.violatedDirective, blockedURI: e.blockedURI });
          });
        })()`,
      });

      for (const vp of viewports) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: vp.w,
          height: vp.h,
          deviceScaleFactor: 1,
          mobile: vp.w < 768,
        });
        await new Promise((r) => setTimeout(r, 150));
        const ov = await cdp.send('Runtime.evaluate', {
          expression: `JSON.stringify({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
          returnByValue: true,
        });
        const { scrollWidth, innerWidth } = JSON.parse(ov.result.value);
        if (scrollWidth > innerWidth) {
          throw new Error(`Horizontal overflow on ${route} at ${vp.name}: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`);
        }
      }

      // Check search functionality on /en/search/
      if (route === '/en/search/') {
        await cdp.send('Runtime.evaluate', {
          expression: `(() => {
            const inp = document.getElementById('research-search-input');
            if (!inp) throw new Error('missing search input');
            const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            setter.call(inp, 'urea');
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          })()`,
        });
        await new Promise((r) => setTimeout(r, 600));
        const searchCount = await cdp.send('Runtime.evaluate', {
          expression: `document.querySelectorAll('main ul li').length`,
          returnByValue: true,
        });
        if (!searchCount.result.value || searchCount.result.value < 1) {
          throw new Error('Search on /en/search/ for "urea" returned 0 results');
        }
        console.log(`Search verified on /en/search/: "urea" returned ${searchCount.result.value} results.`);
      }

      for (const ev of cdp.events) {
        if (ev.method === 'Runtime.consoleAPICalled' && ev.params?.type === 'error') {
          consoleErrors.push(`${route}: ${JSON.stringify(ev.params.args)}`);
        }
        if (ev.method === 'Runtime.exceptionThrown') {
          pageExceptions.push(`${route}: ${ev.params?.exceptionDetails?.text}`);
        }
      }
      const cspCheck = await cdp.send('Runtime.evaluate', {
        expression: `JSON.stringify(window.__cspViolations || [])`,
        returnByValue: true,
      });
      const vList = JSON.parse(cspCheck.result.value);
      for (const v of vList) cspViolations.push(`${route}: ${JSON.stringify(v)}`);
    }

    // Capture screenshots
    await fs.mkdir(ARTIFACT_DIR, { recursive: true });
    const shots = [
      { file: 'qa-en-desktop.png', url: '/en/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-en-mobile-320.png', url: '/en/', w: 320, h: 812, mobile: true, dark: false },
      { file: 'qa-research-index.png', url: '/en/research/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-research-urea.png', url: '/en/research/urea/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-research-nanoconfinement.png', url: '/en/research/nanoconfinement/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-research-rotaxane.png', url: '/en/research/rotaxane/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-collaborations.png', url: '/en/collaborations/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-gallery.png', url: '/en/gallery/', w: 1440, h: 900, mobile: false, dark: false },
      { file: 'qa-pub-geo-2024.png', url: '/en/publications/urea-water-vibrational-spectroscopy-2024/', w: 1440, h: 900, mobile: false, dark: false, scrollToId: 'citation-geography' },
      { file: 'qa-pub-geo-2024-dark.png', url: '/en/publications/urea-water-vibrational-spectroscopy-2024/', w: 1440, h: 900, mobile: false, dark: true, scrollToId: 'citation-geography' },
      { file: 'qa-en-dark.png', url: '/en/', w: 1440, h: 900, mobile: false, dark: true },
    ];
    for (const s of shots) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: s.w,
        height: s.h,
        deviceScaleFactor: 1,
        mobile: s.mobile,
      });
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}${s.url}` });
      await new Promise((r) => setTimeout(r, 1200));
      if (s.scrollToId) {
        await cdp.send('Runtime.evaluate', {
          expression: `document.getElementById(${JSON.stringify(s.scrollToId)})?.scrollIntoView({ behavior: 'instant', block: 'start' })`,
        });
        await new Promise((r) => setTimeout(r, 400));
      }
      if (s.dark) {
        await cdp.send('Runtime.evaluate', {
          expression: `document.getElementById('theme-toggle-btn')?.click()`,
        });
        await new Promise((r) => setTimeout(r, 250));
      }
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(ARTIFACT_DIR, s.file), Buffer.from(shot.data, 'base64'));
    }

    if (consoleErrors.length || pageExceptions.length || cspViolations.length) {
      throw new Error(
        JSON.stringify({ consoleErrors, pageExceptions, cspViolations }, null, 2)
      );
    }

    console.log(
      `Browser QA passed across ${routes.length} routes × 4 viewports (320/375/768/1440): 0 horizontal overflow, 0 console errors, 0 page exceptions, 0 CSP violations.`
    );
    cdp.close();
  } finally {
    chrome.kill('SIGKILL');
    server.close();
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error('Browser QA failed:', err);
  process.exit(1);
});
