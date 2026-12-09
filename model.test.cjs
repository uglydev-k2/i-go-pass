/* Dependency-free checks: node tests/model.test.cjs */
const assert = require('assert');
globalThis.window = globalThis;
require('../config.js'); require('../model.js');
const { assess } = globalThis.PASS_MODEL;
const C = globalThis.QUIZ_CONFIG;
const n = C.questions.length;
const best = C.questions.map(q => q.answers.findIndex(a => a.score === 3));
const worst = C.questions.map(q => q.answers.findIndex(a => a.score === 0));
let r = assess(best); assert.strictEqual(r.percent, 100); assert.strictEqual(r.grade, 'A'); assert.strictEqual(r.tips.length, 0); assert.strictEqual(r.crunch, false);
r = assess(worst); assert.strictEqual(r.percent, 0); assert.strictEqual(r.grade, 'F'); assert.strictEqual(r.crunch, true); assert.strictEqual(r.tips.length, 2);
const mid = C.questions.map(q => q.answers.findIndex(a => a.score === 2));
r = assess(mid); assert.strictEqual(r.percent, 67); assert.strictEqual(r.grade, 'B');
assert.throws(() => assess([0, 1]));
assert.throws(() => assess(Array(n).fill(9)));
for (const v of C.verdicts) assert.ok(v.name && v.emoji && v.roast && v.nextStep);
console.log('All model checks passed.');
