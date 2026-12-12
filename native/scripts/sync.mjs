/* global process, console */
// Copies the built app into the Android and iOS projects with `cap sync`, then checks that every
// copied index.html is byte for byte the dist/index.html the Windows build ships (ruling R-80).
// Run from the repository root with: npm --prefix native run sync
//
// The Capacitor CLI runs with no terminal on its input, so it never prompts and never sends
// usage data, whatever the machine's telemetry setting.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const nativeDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Where `cap sync` puts the web app in each generated project. */
export const COPY_DIRS = ['android/app/src/main/assets/public', 'ios/App/App/public'];

const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

/** Every file named index.html under a folder. */
function indexFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    return d.isDirectory() ? indexFiles(p) : d.name === 'index.html' ? [p] : [];
  });
}

/**
 * Compares each copied index.html with the built one. Returns one line per problem; an empty
 * list means every copy matches. A project with no index.html at the top of its copy folder
 * counts as a problem, so a platform that was not synced cannot pass.
 */
export function checkCopies(dir = nativeDir, distFile = resolve(dir, '..', 'dist', 'index.html')) {
  if (!existsSync(distFile)) return [`${distFile} is missing. Run npm run build at the repository root first.`];
  const want = sha256(distFile);
  console.log(`${want}  ${relative(dir, distFile)}`);
  const problems = [];
  for (const copyDir of COPY_DIRS) {
    const top = join(dir, copyDir, 'index.html');
    if (!existsSync(top)) problems.push(`${copyDir}/index.html is missing.`);
    for (const file of indexFiles(join(dir, copyDir))) {
      const got = sha256(file);
      const name = relative(dir, file);
      console.log(`${got}  ${name}`);
      if (got !== want) problems.push(`${name} does not match dist/index.html.`);
    }
  }
  return problems;
}

function main() {
  const cli = join(nativeDir, 'node_modules', '@capacitor', 'cli', 'bin', 'capacitor');
  if (!existsSync(cli)) {
    console.error('The Capacitor CLI is not installed. Run npm --prefix native ci first.');
    process.exit(1);
  }
  const r = spawnSync(process.execPath, [cli, 'sync'], { cwd: nativeDir, stdio: ['ignore', 'inherit', 'inherit'] });
  if (r.status !== 0) {
    console.error(`cap sync failed (exit ${r.status ?? r.signal}).`);
    process.exit(r.status || 1);
  }
  const problems = checkCopies();
  if (problems.length) {
    for (const p of problems) console.error(`Sync check failed: ${p}`);
    process.exit(1);
  }
  console.log('Sync check passed: every copied index.html matches dist/index.html.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
