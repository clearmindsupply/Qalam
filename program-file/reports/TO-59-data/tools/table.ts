// Per item: lesson, part, item number, prompt, rules that made its forms, forms added. Markdown table rows and a TSV.
import { writeFileSync } from 'node:fs';
import FIX from '/home/claude/wt/TO-59/src/course/natural-TO59.json';
import { MODULES } from '/home/claude/wt/TO-59/src/course/index';
import { NATURAL } from '/home/claude/wt/TO-59/src/course/natural';
const OWN: Record<string, string> = {
  'ak1-c4 listen 7': 'own: والخبز for مع الخبز (A)',
  'ak1-c5 together 6': 'own: اليوم to the front or the end',
  'ak1-c7 listen 6': 'own: كل يوم to the front',
  'ak1-c7 together 4': 'own: غدا to the front',
  'ak1-c8 listen 6': 'own: السنة الماضية to the front; لم أسافر for ما سافرت',
  'ak1-c9 listen 4': 'own: في before الساعة السادسة',
  'ak1-c9 listen 5': 'own: مساء to the front',
  'ak1-c9 listen 6': 'own: في before الساعة السابعة',
  'ak1-c10 listen 4': 'own: في الصيف to the front',
  'ak1-c12 listen 5': 'own: في الصيف to the front',
  'ak2-l1 together 4': 'own: بعد الزواج to the front',
  'ak2-l3 listen 5': 'own: شراء for أن أشتري (A)',
  'ak2-l3 listen 7': 'own: اليوم before متأخرا, to the front, or after وصلت (A)',
  'ak2-l6 together 4': 'own: في كندا to the end',
  'ak2-l8 listen 5': 'own: اليوم to the front or after أنا',
  'ak2-l9 together 4': 'own: في الجامعة to the front',
  'ak2-l10 listen 6': 'own: في الساعة الرابعة to the front',
  'ak3-l5 listen 6': 'own: لهم for للشباب (A)',
  'ak3-l5 listen 8': 'own: في جمعية خيرية before مع (A)',
  'ak3-l9 listen 5': 'own: شاركت without في المبادرة (A)',
  'ak3-l10 listen 4': 'own: في البيت to the front',
  'ak3-l10 listen 7': 'own: في المنطقة after المياه',
};
const byId = new Map<string, any>();
for (const m of MODULES) for (const l of m.lessons) for (const [part, exs] of Object.entries(l.parts) as [string, any[]][]) (exs ?? []).forEach((ex: any, at: number) => byId.set(`${l.id} ${part} ${at + 1}`, ex));
const rows: string[] = [], tsv: string[] = ['item\tprompt\trules\tform\tenglish'];
let n = 0;
for (const r of FIX.respond as any[]) {
  if (!r.added.length) continue;
  const id = `${r.lesson} ${r.part} ${r.at + 1}`;
  const ex = byId.get(id);
  const baseKeys = [{ keys: ex.keys }, ...ex.answers].filter((a: any) => r.before.includes(a.text ?? ex.text)).map((a: any) => a.keys as string[]);
  const glob = NATURAL.filter((g: any) => 'swap' in g && baseKeys.some((k) => k.join('\u0001').includes(g.swap.join('\u0001')))).map((g: any) => `${g.swap.join(' ').replace(/\|\w+/g, '')} to ${g.to.join(' ').replace(/\|\w+/g, '')}`);
  const rules = [OWN[id], glob.length ? `course-wide: ${glob.join('; ')}` : ''].filter(Boolean).join('. ');
  rows.push(`| ${id} | ${r.prompt} | ${rules} | ${r.added.join('<br>')} |`);
  for (const f of r.added) tsv.push([id, r.prompt, rules, f, ex.answers.find((a: any) => a.text === f)?.en ?? ''].join('\t'));
  n += r.added.length;
}
writeFileSync('/home/claude/qalam/program-file/reports/TO-59-data/forms-added.tsv', tsv.join('\n') + '\n');
writeFileSync('/home/claude/qalam/program-file/reports/TO-59-data/forms-table.md', rows.join('\n') + '\n');
const others = (FIX.others as any[]).map((o) => `| ${o.lesson} ${o.part} ${o.at + 1} | ${o.kind} | ${o.text} | ${o.added.join('<br>')} |`);
writeFileSync('/home/claude/qalam/program-file/reports/TO-59-data/others-table.md', others.join('\n') + '\n');
console.log(rows.length, 'items', n, 'forms;', others.length, 'other items');
