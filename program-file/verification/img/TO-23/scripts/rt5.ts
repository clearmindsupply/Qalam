// IV&V TO-23 RT-5: review sees a miss then a right retry exactly as a plain miss.
import { nextEntry } from './src/course/review';
import { answer, retry, startTries, reported } from './tries23';
const now = 1_800_000_000_000;
const t = answer(retry(answer(startTries(), false)), true);
const a = nextEntry(undefined, reported(t), now), b = nextEntry(undefined, false, now);
const prev = { step: 3, due: now - 1000, misses: 0 };
const c = nextEntry(prev, reported(t), now), d = nextEntry(prev, false, now);
console.log('new item', JSON.stringify(a), JSON.stringify(b), JSON.stringify(a) === JSON.stringify(b) ? 'EQUAL' : 'DIFF');
console.log('known item', JSON.stringify(c), JSON.stringify(d), JSON.stringify(c) === JSON.stringify(d) ? 'EQUAL' : 'DIFF');
