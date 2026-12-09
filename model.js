/* Pure scoring. No DOM, storage, network or saved answers. */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const C = root.QUIZ_CONFIG;

  function maxOf(q) { return Math.max(...q.answers.map(a => a.score)); }

  function assess(answers) {
    const qs = C.questions;
    if (answers.length !== qs.length || qs.some((q, i) => !Number.isInteger(answers[i]) || !q.answers[answers[i]])) {
      throw new Error('Complete every question first.');
    }
    const scores = qs.map((q, i) => q.answers[answers[i]].score);
    const total = scores.reduce((a, b) => a + b, 0);
    const maximum = qs.reduce((n, q) => n + maxOf(q), 0);
    const percent = Math.round(total / maximum * 100);
    const verdict = C.verdicts.find(v => percent >= v.minPercent) || C.verdicts.at(-1);
    const categories = C.categories.map(cat => {
      const sum = cat.questionIndices.reduce((n, i) => n + scores[i], 0);
      const max = cat.questionIndices.reduce((n, i) => n + maxOf(qs[i]), 0);
      const value = Math.round(sum / max * 100);
      return {
        id: cat.id, name: cat.name, description: cat.description, tip: cat.tip, value,
        label: value >= 75 ? 'Strong' : value >= 40 ? 'Shaky' : 'Needs work now'
      };
    });
    const weakest = [...categories].sort((a, b) => a.value - b.value);
    const tips = weakest.filter(c => c.value < 75).slice(0, 2).map(c => c.tip);
    const countdown = qs.findIndex(q => q.topic === 'Countdown');
    const sleep = qs.findIndex(q => q.topic === 'Sleep & body');
    const crunch = countdown >= 0 && sleep >= 0 && scores[countdown] <= 1 && scores[sleep] <= 1;
    return { ...verdict, total, maximum, percent, categories, tips, crunch, scores };
  }

  root.PASS_MODEL = { assess };
})();
