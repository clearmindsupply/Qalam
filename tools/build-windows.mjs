/* global process, console */
// Builds Qalam-Setup-x64.exe and Qalam-Setup-arm64.exe into dist-windows/.
// Run with: npm run build:windows
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const goDir = join(root, 'tools', 'windows');
const out = join(root, 'dist-windows');
const goBin = process.env.GO ?? (existsSync('/usr/local/go/bin/go') ? '/usr/local/go/bin/go' : 'go');
const pkgVersion = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const GO_VERSION = 'go1.24.7';

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.status !== 0) {
    console.error(`failed: ${cmd} ${args.join(' ')}`);
    process.exit(r.status ?? 1);
  }
}

const ver = spawnSync(goBin, ['version'], { encoding: 'utf8', env: { ...process.env, GOTOOLCHAIN: 'local' } });
if (!ver.stdout || !ver.stdout.includes(` ${GO_VERSION} `)) {
  console.error(`Go ${GO_VERSION} is required. Found: ${ver.stdout?.trim() || 'none'}`);
  process.exit(1);
}

if (process.argv.includes('--ci')) run('npm', ['ci'], { cwd: root });
run('npm', ['run', 'build'], { cwd: root });
if (spawnSync('git', ['diff', '--quiet', '--', 'dist/'], { cwd: root }).status !== 0) {
  console.error('dist/ differs from the commit; commit the build first.');
  process.exit(1);
}

// Regenerate the resource objects and fail if they differ from the commit.
const gen = { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '' };
delete gen.GOOS;
delete gen.GOARCH;
run(goBin, ['run', './genrsrc'], { cwd: goDir, env: gen });
if (
  spawnSync('git', ['diff', '--quiet', '--', 'tools/windows/rsrc_windows_amd64.syso', 'tools/windows/rsrc_windows_arm64.syso'], {
    cwd: root,
  }).status !== 0
) {
  console.error('The .syso objects differ from genrsrc output; regenerate and commit them on purpose.');
  process.exit(1);
}

mkdirSync(join(goDir, 'payload'), { recursive: true });
copyFileSync(join(root, 'dist', 'index.html'), join(goDir, 'payload', 'Qalam.html'));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
copyFileSync(join(root, 'dist', 'index.html'), join(out, 'Qalam.html'));

const targets = [
  ['amd64', 'Qalam-Setup-x64.exe'],
  ['arm64', 'Qalam-Setup-arm64.exe'],
];
for (const [arch, name] of targets) {
  run(
    goBin,
    [
      'build',
      '-trimpath',
      '-buildvcs=false',
      '-ldflags',
      `-s -w -buildid= -H windowsgui -X main.version=${pkgVersion}`,
      '-o',
      join(out, name),
      '.',
    ],
    {
      cwd: goDir,
      env: {
        ...process.env,
        GOTOOLCHAIN: 'local',
        CGO_ENABLED: '0',
        GOOS: 'windows',
        GOARCH: arch,
        GOFLAGS: '',
        GOAMD64: 'v1',
        GOARM64: 'v8.0',
        GOEXPERIMENT: '',
      },
    },
  );
}

const files = ['Qalam-Setup-x64.exe', 'Qalam-Setup-arm64.exe', 'Qalam.html'];
const lines = files.map(
  (f) =>
    `${createHash('sha256')
      .update(readFileSync(join(out, f)))
      .digest('hex')}  ${f}`,
);
writeFileSync(join(out, 'SHA256SUMS.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
