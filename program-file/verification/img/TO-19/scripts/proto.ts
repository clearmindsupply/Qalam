// IV&V TO-19: own "__proto__" keys from JSON in the writing profile and practice set.
import { cleanProfile } from '/home/claude/wt/TO-19/src/ai/profile';
const at = '2026-12-01T10:00:00.000Z';
const v = JSON.parse(`{"sessions":1,"patterns":{"__proto__":{"count":1,"last":"${at}","polluted":true},"constructor":{"count":1,"last":"${at}"},"dots":{"count":2,"last":"${at}"}},"history":[]}`);
console.log('own __proto__ in input:', Object.prototype.hasOwnProperty.call(v.patterns, '__proto__'));
const p = cleanProfile(v);
console.log('kept keys:', JSON.stringify(Object.keys(p.patterns)), 'proto ok:', Object.getPrototypeOf(p.patterns) === Object.prototype, 'polluted:', ({} as any).polluted === true);
const lit = { patterns: { __proto__: { count: 1, last: at } } } as any;
console.log('object literal __proto__ is own key:', Object.prototype.hasOwnProperty.call(lit.patterns, '__proto__'));
