// TO-24. Usage: node scan.cjs <dir> <needle> -> files under <dir> that hold the needle: as ASCII,
// as UTF-16LE, inside a zstd frame (Chrome 153 compresses some session storage pages), or as base64
// at any of the three alignments. Based on verification/TO-19-second/scan.cjs.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const [, , root, needle] = process.argv;
const raw = Buffer.from(needle, 'latin1');
const pats = [raw, Buffer.from(needle, 'utf16le')];
// base64 of the needle at offsets 0, 1, 2, trimmed to the characters that do not depend on neighbours.
const b64 = [0, 1, 2].map((o) => {
  const s = Buffer.concat([Buffer.alloc(o), raw]).toString('base64');
  const start = Math.ceil((o * 4) / 3) + 1, end = Math.floor(((o + raw.length) * 4) / 3) - 1;
  return Buffer.from(s.slice(start, end), 'latin1');
});
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const hits = [];
function inZstd(b) {
  for (let i = b.indexOf(MAGIC); i >= 0; i = b.indexOf(MAGIC, i + 1)) {
    for (let n = 9; n <= Math.min(2048, b.length - i); n++) {
      let out;
      try { out = zlib.zstdDecompressSync(b.subarray(i, i + n)); } catch { continue; }
      if (out.length && (pats.some((p) => out.includes(p)) || b64.some((p) => out.includes(p)))) return true;
    }
  }
  return false;
}
let files = 0, bytes = 0;
function walk(d) {
  let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.isFile()) {
      let b; try { b = fs.readFileSync(p); } catch { continue; }
      files++; bytes += b.length;
      const rel = path.relative(root, p);
      if (b.includes(pats[0])) hits.push('ascii:' + rel);
      else if (b.includes(pats[1])) hits.push('utf16:' + rel);
      else if (b64.some((x) => b.includes(x))) hits.push('base64:' + rel);
      else if (b.includes(MAGIC) && inZstd(b)) hits.push('zstd:' + rel);
    }
  }
}
walk(root);
console.log(JSON.stringify({ files, bytes, hits }));
