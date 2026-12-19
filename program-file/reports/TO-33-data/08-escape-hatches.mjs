// TO-33: count type-system escape hatches with the TypeScript compiler API, with locations.
// Run from the repository root: node program-file/reports/TO-33-data/08-escape-hatches.mjs > out.txt
// (or from anywhere: node <this file> <repo root>). Reads only; writes to stdout.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? process.cwd();
const ts = createRequire(join(root, 'package.json'))('typescript');

const files = [];
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) files.push(p);
  }
};
walk(join(root, 'src'));
walk(join(root, 'tests'));

const hits = { any: [], as: [], asConst: [], asUnknown: [], angle: [], nonNull: [], tsIgnore: [], tsExpectError: [], tsNocheck: [], eslintDisable: [] };
const isTest = (f) => /\.test\.ts(:|$)/.test(f) || f.startsWith('tests/');

for (const abs of files.sort()) {
  const f = relative(root, abs).split('\\').join('/');
  const text = readFileSync(abs, 'utf8');
  const sf = ts.createSourceFile(abs, text, ts.ScriptTarget.Latest, true, abs.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const at = (node) => `${f}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`;
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.AnyKeyword) hits.any.push(at(node));
    if (ts.isAsExpression(node)) {
      const t = node.type.getText(sf);
      if (t === 'const') hits.asConst.push(at(node));
      else if (t === 'unknown') hits.asUnknown.push(at(node));
      else hits.as.push(`${at(node)}  as ${t.replace(/\s+/g, ' ').slice(0, 60)}`);
    }
    if (ts.isTypeAssertionExpression?.(node)) hits.angle.push(at(node));
    if (ts.isNonNullExpression(node)) hits.nonNull.push(at(node));
    ts.forEachChild(node, visit);
  };
  visit(sf);
  text.split('\n').forEach((line, i) => {
    const loc = `${f}:${i + 1}`;
    if (/@ts-ignore/.test(line)) hits.tsIgnore.push(loc);
    if (/@ts-expect-error/.test(line)) hits.tsExpectError.push(loc);
    if (/@ts-nocheck/.test(line)) hits.tsNocheck.push(loc);
    const m = line.match(/eslint-disable(?:-next-line|-line)?\s*([^*]*)/);
    if (m && /\/\/|\/\*/.test(line)) hits.eslintDisable.push(`${loc}  ${m[0].trim()}`);
  });
}

const split = (arr) => {
  const prod = arr.filter((h) => !isTest(h));
  return { total: arr.length, prod: prod.length, test: arr.length - prod.length };
};
console.log('SUMMARY (production = src/** except *.test.ts; test = *.test.ts and tests/**)');
for (const [k, v] of Object.entries(hits)) {
  const s = split(v);
  console.log(`${k.padEnd(14)} total ${String(s.total).padStart(4)}  production ${String(s.prod).padStart(4)}  test ${String(s.test).padStart(4)}`);
}
for (const [k, v] of Object.entries(hits)) {
  if (!v.length) continue;
  console.log(`\n== ${k} (${v.length})`);
  for (const h of v) console.log(`  ${isTest(h) ? 'T' : 'P'} ${h}`);
}
