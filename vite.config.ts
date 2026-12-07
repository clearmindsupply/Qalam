import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** The folder this config file is in (the repository root), whatever the working directory. */
const root = fileURLToPath(new URL('.', import.meta.url));

/** Every file under a folder, as absolute paths. */
function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    return d.isDirectory() ? filesUnder(p) : d.isFile() ? [p] : [];
  });
}

/**
 * The source fingerprint shown in Settings (ruling R-09): the first 7 hex digits of a SHA-256
 * over the sorted paths and contents of src/** and package.json. It changes with any source
 * change and never with the time of the build, so building twice gives the same file. Line
 * endings are made LF first, so a Windows checkout gives the same value.
 */
function sourceFingerprint(): string {
  // Paths relative to the root with forward slashes ("src/App.tsx"), so every machine sorts and hashes the same names.
  const files = [...filesUnder(join(root, 'src')), join(root, 'package.json')].map((f) => relative(root, f).split('\\').join('/')).sort();
  const h = createHash('sha256');
  for (const f of files) {
    h.update(`${f}\n`);
    h.update(readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n'));
    h.update('\n');
  }
  return h.digest('hex').slice(0, 7);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };

// The build is one self-contained HTML file (fonts and code inlined), so the app
// opens straight from disk on the Surface with no install and no local server.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: { target: 'es2020', outDir: 'dist' },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_SOURCE__: JSON.stringify(sourceFingerprint()),
  },
});
