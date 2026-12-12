// IV&V TO-23: how many graded pen items each 3.5 kind selector routes where, over every course part.
import { MODULES, partsOf } from './src/course/index';
let recallAudioNoReveal = 0, recallAudioReveal = 0, recallNoAudio = 0, copyTrace = 0, multi = 0, write = 0, build = 0, buildNoSay = 0, match = 0, choose = 0, wbAr = 0, wbEn = 0;
for (const m of MODULES) for (const l of m.lessons) for (const p of partsOf(l)) for (const ex of l.parts[p.id] ?? []) {
  if (ex.kind === 'write') {
    write++;
    if (ex.text.trim().split(/\s+/).length > 1) multi++;
    if (ex.mode === 'recall' && ex.audio && !ex.reveal) recallAudioNoReveal++;
    else if (ex.audio && ex.reveal) recallAudioReveal++;
    else if (ex.mode === 'recall') recallNoAudio++;
    else copyTrace++;
  } else if (ex.kind === 'build') { build++; if (!ex.say) buildNoSay++; }
  else if (ex.kind === 'match') match++;
  else if (ex.kind === 'choose') choose++;
  else if (ex.kind === 'wordbank') ex.answerLang === 'ar' ? wbAr++ : wbEn++;
}
console.log(JSON.stringify({ write, multi, recallAudioNoReveal, recallAudioReveal, recallNoAudio, copyTrace, build, buildNoSay, match, choose, wbAr, wbEn }));
