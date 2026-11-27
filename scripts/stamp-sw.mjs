import fs from 'node:fs/promises';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SW_PATH = path.join(ROOT, 'dist', 'sw.js');

async function main() {
  let sha = 'local';
  try {
    sha = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    sha = 'build';
  }
  const stamp = `${sha}-${Date.now()}`;
  const raw = await fs.readFile(SW_PATH, 'utf-8');
  await fs.writeFile(SW_PATH, raw.replace('__CACHE_VERSION__', stamp), 'utf-8');
  console.log(`Stamped dist/sw.js CACHE_VERSION=${stamp}`);
}

main().catch((err) => {
  console.error('stamp-sw failed:', err);
  process.exit(1);
});
