const STREAK_MIN_XP = 10, REST_EVERY = 7, REST_MAX = 2;
const nextDay = (d) => { const [y, m, dd] = d.split('-').map(Number); const x = new Date(y, m - 1, dd + 1); const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; };
function streakOf(days, today) {
  let run = 0, longest = 0, held = 0, since = 0; const rest = [];
  const first = Object.keys(days).sort()[0];
  for (let d = first; d && d < today; d = nextDay(d)) {
    if ((days[d]?.xp ?? 0) >= STREAK_MIN_XP) { run++; since++; if (since === REST_EVERY) { if (held < REST_MAX) held++; since = 0; } }
    else if (run > 0 && held > 0) { held--; rest.push(d); }
    else { run = 0; since = 0; }
    longest = Math.max(longest, run);
  }
  const todayCounted = (days[today]?.xp ?? 0) >= STREAK_MIN_XP;
  let earnedRestToday = false;
  if (todayCounted) { run++; since++; if (since === REST_EVERY && held < REST_MAX) { held++; earnedRestToday = true; } }
  return { current: run, longest: Math.max(longest, run), todayCounted, held, rest, earnedRestToday };
}
const mk = (start, pattern) => { const o = {}; let d = start; for (const c of pattern) { if (c === '1') o[d] = { xp: 20 }; else if (c === 's') o[d] = { xp: 5 }; d = nextDay(d); } return [o, d]; };
// pattern chars: 1 counted, 0 no entry, s small; last char is today
const cases = {
  'fresh, nothing today': '0',
  '7 counted then today pending': '11111110',
  '7 counted, 1 miss, today counted': '111111101',
  '14 counted, 3 misses, today counted': '11111111111111' + '000' + '1',
  '14 counted, 2 misses, today counted': '11111111111111' + '00' + '1',
  '7th day is today': '1111111',
  'DST spring 2027-03-14 crossing': null,
};
for (const [name, pat] of Object.entries(cases)) {
  if (!pat) continue;
  const [days] = mk('2026-11-01', pat.slice(0, -1));
  const today = (() => { let d = '2026-11-01'; for (let i = 0; i < pat.length - 1; i++) d = nextDay(d); return d; })();
  if (pat.at(-1) === '1') days[today] = { xp: 20 };
  console.log(name.padEnd(40), JSON.stringify(streakOf(days, today)));
}
// DST check: days across 2027-03-14 in a US zone
let d = '2027-03-10'; const seq = []; for (let i = 0; i < 6; i++) { seq.push(d); d = nextDay(d); } console.log('DST walk', seq.join(' '));
