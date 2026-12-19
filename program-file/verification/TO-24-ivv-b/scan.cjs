// IV&V B scanner. Usage: node scan.cjs <dir> <key> [--selftest]
// Reports every file under <dir> that holds the key's unique tag in any of these forms:
//   raw latin1/UTF-8, UTF-16LE, UTF-16BE; base64 of the key (ASCII or UTF-16LE form, 3 alignments);
//   inside a zstd frame (parsed to its exact end), a gzip or zlib stream, a snappy block of a LevelDB
//   table (.ldb/.sst, parsed through its index), a LevelDB log (records reassembled), a snappy framed
//   stream; and inside any SQLite database's rows (read from a scratch copy, values decompressed).
// Decompressed output is scanned again, recursively (depth 3).
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), os = require('node:os');
const { execFileSync } = require('node:child_process');

function needlesFor(key) {
  // The tag is the part of the key after the fixed prefix: unique, no repeats.
  const tag = key.replace(/^sk-ant-api03-/, '').slice(0, 24);
  const n = [
    ['ascii', Buffer.from(tag, 'latin1')],
    ['utf16le', Buffer.from(tag, 'utf16le')],
    ['utf16be', Buffer.from(tag, 'utf16le').swap16()],
  ];
  for (const [form, bytes] of [['ascii', Buffer.from(key, 'latin1')], ['utf16le', Buffer.from(key, 'utf16le')]])
    for (let a = 0; a < 3; a++) {
      const b64 = Buffer.concat([Buffer.alloc(a, 0x20), bytes]).toString('base64');
      // Skip the first 8 and last 8 characters, which depend on the neighbours.
      n.push([`base64-${form}-${a}`, Buffer.from(b64.slice(8, b64.length - 8), 'latin1')]);
    }
  return n;
}

const ZSTD = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
function zstdFrameEnd(b, i) {
  let p = i + 4;
  if (p >= b.length) return -1;
  const fhd = b[p++];
  const fcsFlag = fhd >> 6, single = (fhd >> 5) & 1, checksum = (fhd >> 2) & 1, dictFlag = fhd & 3;
  if (!single) p += 1;
  p += [0, 1, 2, 4][dictFlag];
  p += [single ? 1 : 0, 2, 4, 8][fcsFlag];
  for (let guard = 0; guard < 100000; guard++) {
    if (p + 3 > b.length) return -1;
    const h = b[p] | (b[p + 1] << 8) | (b[p + 2] << 16);
    p += 3;
    const last = h & 1, type = (h >> 1) & 3, size = h >> 3;
    if (type === 3) return -1;
    p += type === 1 ? 1 : size;
    if (last) return p + (checksum ? 4 : 0) <= b.length ? p + (checksum ? 4 : 0) : -1;
  }
  return -1;
}
function zstdOutputs(b) {
  const out = [];
  for (let i = b.indexOf(ZSTD); i >= 0; i = b.indexOf(ZSTD, i + 1)) {
    const end = zstdFrameEnd(b, i);
    if (end > 0) {
      try { out.push(zlib.zstdDecompressSync(b.subarray(i, end))); continue; } catch {}
    }
    // Fallback: stream decode as far as it goes.
    try { out.push(zlib.zstdDecompressSync(b.subarray(i), { finishFlush: zlib.constants.ZSTD_e_continue })); } catch {}
  }
  return out;
}
function inflateOutputs(b) {
  const out = [];
  const opts = { finishFlush: zlib.constants.Z_SYNC_FLUSH };
  for (let i = 0; i < b.length - 2; i++) {
    if (b[i] === 0x1f && b[i + 1] === 0x8b && b[i + 2] === 0x08) {
      // Inflate the member's deflate body directly: gunzip rejects trailing bytes.
      const flg = b[i + 3];
      let p = i + 10;
      try {
        if (flg & 4) p += 2 + b.readUInt16LE(p);
        if (flg & 8) p = b.indexOf(0, p) + 1;
        if (flg & 16) p = b.indexOf(0, p) + 1;
        if (flg & 2) p += 2;
        out.push(zlib.inflateRawSync(b.subarray(p), opts));
      } catch {}
    } else if (b[i] === 0x78 && (b[i + 1] === 0x01 || b[i + 1] === 0x5e || b[i + 1] === 0x9c || b[i + 1] === 0xda) && ((b[i] << 8) | b[i + 1]) % 31 === 0) {
      try { const o = zlib.inflateSync(b.subarray(i), opts); if (o.length) out.push(o); } catch {}
    }
  }
  return out;
}
function varint(b, p) {
  let v = 0, s = 0, x;
  do { if (p >= b.length) throw new Error('eof'); x = b[p++]; v += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80);
  return [v, p];
}
function snappy(b) {
  let [n, p] = varint(b, 0);
  if (n > 64 << 20) throw new Error('big');
  const o = Buffer.alloc(n); let q = 0;
  while (p < b.length) {
    const t = b[p++];
    if ((t & 3) === 0) {
      let len = t >> 2;
      if (len >= 60) { const k = len - 59; len = 0; for (let j = 0; j < k; j++) len |= b[p++] << (8 * j); }
      len += 1;
      b.copy(o, q, p, p + len); p += len; q += len;
    } else {
      let len, off;
      if ((t & 3) === 1) { len = ((t >> 2) & 7) + 4; off = ((t >> 5) << 8) | b[p++]; }
      else if ((t & 3) === 2) { len = (t >> 2) + 1; off = b[p] | (b[p + 1] << 8); p += 2; }
      else { len = (t >> 2) + 1; off = b.readUInt32LE(p); p += 4; }
      if (off === 0 || off > q) throw new Error('bad copy');
      for (let j = 0; j < len; j++) o[q + j] = o[q - off + j];
      q += len;
    }
  }
  return o.subarray(0, q);
}
function ldbBlocks(b) {
  const out = [];
  if (b.length < 48) return out;
  const magic = b.subarray(b.length - 8);
  if (!magic.equals(Buffer.from([0x57, 0xfb, 0x80, 0x8b, 0x24, 0x75, 0x47, 0xdb]))) return out;
  const readBlock = (off, size) => {
    const raw = b.subarray(off, off + size), type = b[off + size];
    if (type === 0) return raw;
    if (type === 1) return snappy(raw);
    if (type === 2) return zlib.zstdDecompressSync(raw);
    throw new Error('type ' + type);
  };
  let p = b.length - 48;
  let mo, ms, io, is;
  [mo, p] = varint(b, p); [ms, p] = varint(b, p); [io, p] = varint(b, p); [is, p] = varint(b, p);
  const index = readBlock(io, is);
  out.push(index);
  try { out.push(readBlock(mo, ms)); } catch {}
  const nr = index.readUInt32LE(index.length - 4), lim = index.length - 4 - 4 * nr;
  let q = 0;
  while (q < lim) {
    let sh, ns, vl;
    [sh, q] = varint(index, q); [ns, q] = varint(index, q); [vl, q] = varint(index, q);
    q += ns;
    const v = index.subarray(q, q + vl); q += vl;
    let [bo, r] = varint(v, 0); let bs; [bs, r] = varint(v, r);
    try { out.push(readBlock(bo, bs)); } catch (e) { out.push(Buffer.from('[block error ' + e.message + ']')); }
  }
  return out;
}
function leveldbLog(b) {
  const parts = [];
  for (let blk = 0; blk < b.length; blk += 32768) {
    let p = blk;
    while (p + 7 <= Math.min(b.length, blk + 32768)) {
      const len = b.readUInt16LE(p + 4), type = b[p + 6];
      if (type === 0 && len === 0) break;
      if (type < 1 || type > 4) break;
      parts.push(b.subarray(p + 7, p + 7 + len));
      p += 7 + len;
    }
  }
  return parts.length ? [Buffer.concat(parts)] : [];
}
function snappyFramed(b) {
  const out = [], sig = Buffer.from([0xff, 0x06, 0x00, 0x00, 0x73, 0x4e, 0x61, 0x50, 0x70, 0x59]);
  for (let i = b.indexOf(sig); i >= 0; i = b.indexOf(sig, i + 1)) {
    let p = i + 10; const chunks = [];
    while (p + 4 <= b.length) {
      const t = b[p], len = b[p + 1] | (b[p + 2] << 8) | (b[p + 3] << 16);
      const d = b.subarray(p + 4, p + 4 + len);
      if (t === 0x00) { try { chunks.push(snappy(d.subarray(4))); } catch { break; } }
      else if (t === 0x01) chunks.push(d.subarray(4));
      else if (t !== 0xfe && !(t >= 0x80)) break;
      p += 4 + len;
    }
    if (chunks.length) out.push(Buffer.concat(chunks));
  }
  return out;
}
function sqliteDump(file) {
  // Copy the database and its journal files to scratch, so reading never changes the profile.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ivvb-sql-'));
  const base = path.join(dir, 'db');
  try {
    fs.copyFileSync(file, base);
    for (const ext of ['-wal', '-journal', '-shm']) if (fs.existsSync(file + ext)) fs.copyFileSync(file + ext, base + ext);
    execFileSync('python3', ['-I', path.join(__dirname, 'sqldump.py'), base, base + '.dump'], { stdio: ['ignore', 'ignore', 'ignore'], timeout: 60000 });
    return [fs.readFileSync(base + '.dump')];
  } catch { return []; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function check(b, needles, depth, name) {
  for (const [form, n] of needles) if (b.includes(n)) return form;
  if (depth >= 3) return null;
  const subs = [];
  if (b.includes(ZSTD)) subs.push(...zstdOutputs(b).map((o) => ['zstd', o]));
  subs.push(...inflateOutputs(b).map((o) => ['zlib', o]));
  if (depth === 0) {
    if (/\.(ldb|sst)$/.test(name)) { try { subs.push(...ldbBlocks(b).map((o) => ['ldb', o])); } catch {} }
    if (/(\.log|MANIFEST-\d+)$/.test(name)) subs.push(...leveldbLog(b).map((o) => ['ldblog', o]));
    subs.push(...snappyFramed(b).map((o) => ['snappyframed', o]));
    if (b.subarray(0, 16).toString('latin1') === 'SQLite format 3\0') subs.push(...sqliteDump(name).map((o) => ['sqlite-rows', o]));
  }
  for (const [kind, o] of subs) {
    const r = check(o, needles, depth + 1, '');
    if (r) return `${kind}>${r}`;
  }
  return null;
}

function scan(root, key) {
  const needles = needlesFor(key);
  const hits = [];
  let files = 0;
  const walk = (d) => {
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) {
        let b; try { b = fs.readFileSync(p); } catch { continue; }
        files++;
        const r = check(b, needles, 0, p);
        if (r) hits.push(`${r}:${path.relative(root, p)}`);
      }
    }
  };
  walk(root);
  return { files, hits };
}

module.exports = { scan, needlesFor, snappy };

if (require.main === module) {
  const [, , root, key, flag] = process.argv;
  if (flag === '--selftest') {
    // Build one file per form and check every one is found, and a clean file is not.
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ivvb-self-'));
    const k16 = Buffer.from(`{"k":"${key}"}`, 'utf16le');
    const filler = Buffer.from('x'.repeat(3000));
    // A snappy block holding the key as a literal, then a copy of the tag.
    const lit = Buffer.from(`AB${key}`, 'latin1');
    const snap = Buffer.concat([Buffer.from([lit.length + 20]), Buffer.from([60 << 2, lit.length - 1]), lit, Buffer.from([((20 - 1) << 2) | 2, (lit.length - 2) & 0xff, (lit.length - 2) >> 8])]);
    // A zstd frame where the key's second copy is only a back-reference.
    const z = zlib.zstdCompressSync(Buffer.concat([filler, Buffer.from(key + key + key)]));
    const forms = {
      'raw.bin': Buffer.concat([filler, Buffer.from(key), filler]),
      'u16.bin': Buffer.concat([filler, k16]),
      'u16be.bin': Buffer.concat([filler, Buffer.from(key, 'utf16le').swap16()]),
      'b64.txt': Buffer.from('zz' + Buffer.from('q' + key).toString('base64')),
      'b64u16.txt': Buffer.from(Buffer.from('ab' + key, 'utf16le').toString('base64')),
      'zstd.bin': Buffer.concat([filler, z, filler]),
      'zstd16.bin': Buffer.concat([filler, zlib.zstdCompressSync(Buffer.concat([k16, k16]))]),
      'gzip.bin': Buffer.concat([filler, zlib.gzipSync(Buffer.from(key)), filler]),
      'zlib.bin': Buffer.concat([filler, zlib.deflateSync(k16)]),
      'snappyframed.bin': (() => {
        const crc = Buffer.alloc(4);
        const body = Buffer.concat([crc, snap]);
        const hdr = Buffer.from([0x00, body.length & 0xff, (body.length >> 8) & 0xff, 0]);
        return Buffer.concat([Buffer.from([0xff, 0x06, 0x00, 0x00, 0x73, 0x4e, 0x61, 0x50, 0x70, 0x59]), hdr, body]);
      })(),
      'clean.bin': Buffer.concat([filler, Buffer.from('sk-ant-api03-SOMETHINGELSE'), filler]),
    };
    for (const [n, b] of Object.entries(forms)) fs.writeFileSync(path.join(d, n), b);
    // The snappy decoder on its own: the copy must reproduce the tag.
    const dec = snappy(snap).toString('latin1');
    console.log('snappy decode ok:', dec.startsWith('AB' + key) && dec.length === lit.length + 20);
    const { files, hits } = scan(d, key);
    console.log('selftest files', files);
    console.log(hits.sort().join('\n'));
    const missing = Object.keys(forms).filter((n) => n !== 'clean.bin' && !hits.some((h) => h.endsWith(':' + n)));
    const falsePos = hits.some((h) => h.endsWith(':clean.bin'));
    console.log('missing:', JSON.stringify(missing), 'false positive:', falsePos);
    fs.rmSync(d, { recursive: true, force: true });
    process.exit(missing.length || falsePos ? 1 : 0);
  }
  const { files, hits } = scan(root, key);
  console.log(JSON.stringify({ files, hits }));
}
