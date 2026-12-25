// Keys of every accepted answer of every Listen and answer item, as written (before the pool).
import { AS_WRITTEN } from '/home/claude/wt/TO-59/src/course/index';
const want = process.argv.slice(2).filter((a) => a !== '--');
for (const m of AS_WRITTEN)
  for (const l of m.lessons)
    for (const [part, exs] of Object.entries(l.parts))
      (exs ?? []).forEach((ex, at) => {
        if (ex.kind !== 'write' || ex.title !== 'Listen and answer') return;
        const id = `${l.id} ${part} #${at + 1}`;
        if (want.length && !want.some((w) => id.startsWith(w))) return;
        console.log(`${id} | ${ex.prompt}`);
        for (const a of [{ text: ex.text, keys: ex.keys, say: ex.say, en: ex.en }, ...(ex.answers ?? [])])
          console.log(`   [${(a.keys ?? []).join(', ')}] ${a.say} | ${a.en}`);
      });
