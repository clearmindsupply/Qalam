// IV&V A (TO-24). Usage: node scan.cjs <dir> <needle> [--selftest]
// Lists files under <dir> that hold <needle>: as ASCII/UTF-8, as UTF-16LE, as base64 at any of the
// three alignments, or inside a zstd frame (Chrome 153 compresses some session storage pages).
// Based on program-file/verification/TO-19-second/scan.cjs.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), os = require('node:os');
function makePats(needle) {
  const raw = Buffer.from(needle, 'latin1');
  const b64 = [0, 1, 2].map((o) => {
    const s = Buffer.concat([Buffer.alloc(o), raw]).toString('base64');
    const start = Math.ceil((o * 4) / 3) + 1, end = Math.floor(((o + raw.length) * 4) / 3) - 1;
    return Buffer.from(s.slice(start, end), 'latin1');
  });
  return { raw, u16: Buffer.from(needle, 'utf16le'), b64 };
}
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
function hasAny(buf, P) {
  return buf.includes(P.raw) || buf.includes(P.u16) || P.b64.some((x) => buf.includes(x));
}
function inZstd(b, P) {
  for (let i = b.indexOf(MAGIC); i >= 0; i = b.indexOf(MAGIC, i + 1)) {
    // Whole remainder first (a frame followed by other bytes fails, so also try growing prefixes).
    for (let n = 9; n <= Math.min(4096, b.length - i); n++) {
      let out;
      try { out = zlib.zstdDecompressSync(b.subarray(i, i + n)); } catch { continue; }
      if (out.length && hasAny(out, P)) return true;
    }
  }
  return false;
}
function scan(root, needle) {
  const P = makePats(needle);
  const hits = [];
  let files = 0, bytes = 0;
  (function walk(d) {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) {
        let b; try { b = fs.readFileSync(p); } catch { continue; }
        files++; bytes += b.length;
        const rel = path.relative(root, p);
        if (b.includes(P.raw)) hits.push('ascii:' + rel);
        else if (b.includes(P.u16)) hits.push('utf16:' + rel);
        else if (P.b64.some((x) => b.includes(x))) hits.push('base64:' + rel);
        else if (b.includes(MAGIC) && inZstd(b, P)) hits.push('zstd:' + rel);
      }
    }
  })(root);
  return { files, bytes, hits };
}
module.exports = { scan };
if (require.main === module) {
  const [, , root, needle, flag] = process.argv;
  if (flag === '--selftest' || root === '--selftest') {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ivva-scan-'));
    const N = 'IVVASELFTEST';
    fs.writeFileSync(path.join(d, 'plain'), Buffer.concat([Buffer.from('xx'), Buffer.from('sk-' + N + '-k', 'latin1')]));
    fs.writeFileSync(path.join(d, 'u16'), Buffer.from('zz sk-' + N + '-k', 'utf16le'));
    for (const o of [0, 1, 2]) fs.writeFileSync(path.join(d, 'b64-' + o), Buffer.from('a'.repeat(o) + 'sk-' + N + '-k').toString('base64'));
    // zstd frame whose plain text holds the needle only via a back-reference to an earlier copy split by noise.
    const text = Buffer.from('sk-IVVASELF-one-two-three-TEST-four-five-' + 'sk-IVVASELFTEST', 'latin1');
    fs.writeFileSync(path.join(d, 'z'), Buffer.concat([Buffer.from('hdr'), zlib.zstdCompressSync(text), Buffer.from('tail')]));
    fs.writeFileSync(path.join(d, 'none'), 'nothing here');
    const r = scan(d, N);
    console.log(JSON.stringify(r));
    const want = ['ascii:plain', 'utf16:u16', 'base64:b64-0', 'base64:b64-1', 'base64:b64-2', 'zstd:z'];
    const ok = want.every((w) => r.hits.includes(w)) && r.hits.length === want.length;
    console.log('literal needle in zstd file:', fs.readFileSync(path.join(d, 'z')).includes(Buffer.from(N)));
    console.log('selftest', ok ? 'PASS' : 'FAIL');
    process.exit(ok ? 0 : 1);
  }
  console.log(JSON.stringify(scan(root, needle)));
}
