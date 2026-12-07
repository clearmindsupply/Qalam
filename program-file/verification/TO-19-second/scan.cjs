// Usage: node scan.cjs <dir> <needle> -> files holding the needle, raw (ASCII or UTF-16LE) or inside a zstd frame.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const [, , root, needle] = process.argv;
const pats = [Buffer.from(needle, 'latin1'), Buffer.from(needle, 'utf16le')];
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const hits = [];
function inZstd(b) {
  for (let i = b.indexOf(MAGIC); i >= 0; i = b.indexOf(MAGIC, i + 1)) {
    for (let n = 9; n <= Math.min(2048, b.length - i); n++) {
      let out;
      try { out = zlib.zstdDecompressSync(b.subarray(i, i + n)); } catch { continue; }
      if (out.length && pats.some((p) => out.includes(p))) return true;
    }
  }
  return false;
}
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.isFile()) {
      let b; try { b = fs.readFileSync(p); } catch { continue; }
      const rel = path.relative(root, p);
      if (pats[0] && b.includes(pats[0])) hits.push('ascii:' + rel);
      else if (b.includes(pats[1])) hits.push('utf16:' + rel);
      else if (b.includes(MAGIC) && inZstd(b)) hits.push('zstd:' + rel);
    }
  }
}
walk(root);
console.log(hits.length ? hits.join('\n') : '(none)');
