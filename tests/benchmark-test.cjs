// node tests/benchmark-test.cjs — local data only. No browser, API or packages.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({window: {}});
for (const file of ['benchmark-data.js', 'config-data.js', 'step-data.js']) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'assets', file), 'utf8');
  vm.runInContext(src, context, {filename: file});
}
const {RSEBenchData: data, RSEConfig: config, RSESteps: workflow} =
  JSON.parse(JSON.stringify(context.window));
const {tasks, steps, focus, totals} = data;
const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);
const countChecks = rows => [0, 1, 2].map(i =>
  rows.reduce((n, row) => n + (row.checks ? row.checks[i] : 0), 0));
const near = (a, b, margin) => assert.ok(Math.abs(a - b) <= margin + 1e-8,
  [a, 'vs', b, 'tolerance', margin].join(' '));
assert.equal(data.run, 'extensibility-20261203');
assert.equal(data.source.rounds, 2);
assert.equal(data.source.methodsCovered, workflow.flatMap(s => s.methods).filter(m => m.counted).length);
assert.equal(tasks.length, 6);
assert.equal(steps.length, 13);
assert.deepEqual(tasks.map(t => t.id), config.tasks.map(t => t.id));

// Section 5, Table 2. Baseline, cumulative best mean and SD at R2/4/6, absolute gain.
const study=JSON.parse(JSON.stringify(context.window.RSEStudy));
assert.equal(study.runs,3);
assert.deepEqual(study.rounds,[2,4,6]);
assert.equal(study.model,'deepseek-v4.1-flash-1017');
assert.deepEqual(study.tasks.map(t=>[
  t.id,t.baseline,...t.means.flatMap((v,i)=>[v,t.std[i]]),
  Number((t.means.at(-1)-t.baseline).toFixed(4))
]),[
  ['tiger',     0.0145, 0.0178, 0.0011, 0.0185, 0.0015, 0.0185, 0.0015, 0.0040],
  ['hstu',      0.0666, 0.0679, 0.0019, 0.0684, 0.0016, 0.0689, 0.0019, 0.0023],
  ['intsr',     0.0388, 0.0416, 0.0004, 0.0479, 0.0065, 0.0528, 0.0054, 0.0140],
  ['wukong',    0.9624, 0.9634, 0.0005, 0.9638, 0.0003, 0.9638, 0.0003, 0.0014],
  ['rankmixer', 0.7468, 0.7496, 0.0014, 0.7519, 0.0026, 0.7595, 0.0041, 0.0127],
  ['onetrans',  0.5455, 0.5903, 0.0237, 0.6188, 0.0421, 0.6279, 0.0429, 0.0824]
]);
for(const t of study.tasks){
  const template=config.tasks.find(item=>item.id===t.id);
  assert.equal(t.name,template.name);
  assert.equal(t.dataset,template.dataset);
  assert.equal(t.metric,template.metric.replace('Click AUC','AUC'));
  assert.equal(t.std.length,study.rounds.length);
  assert.equal(t.means.length,study.rounds.length);
}

// Appendix B, tab:coverage_audit, in the order of the two-round templates.
// Resource usage comes from the earlier run, not the six-round study.
assert.deepEqual(tasks.map(t => [t.id, ...t.values, t.minutes, t.trainPct, t.overheadPct,
  t.calls, t.tokens, ...t.checks]), [
  ['tiger',     0.0172, 0.0193, 0.0179,  54.3,  0.1, 83.3, 156,  7.3, 0, 0, 0],
  ['hstu',      0.0655, 0.0659, 0.0634,  67.0, 46.8, 52.3, 159,  4.8, 6, 0, 0],
  ['wukong',    0.9617, 0.9620, 0.9620, 128.8, 16.4, 81.7, 386, 15.0, 0, 1, 1],
  ['rankmixer', 0.7490, 0.7540, 0.7598,  64.6, 49.5, 46.0, 118,  3.4, 1, 0, 1],
  ['intsr',     0.0389, 0.0407, 0.0429, 116.3, 23.5, 64.8, 265, 11.5, 2, 0, 2],
  ['onetrans',  0.5370, 0.5863, 0.4698,  96.1, 40.9, 54.2, 206,  7.3, 4, 0, 0]
]);
for (const [i, task] of tasks.entries()) {
  for (const field of ['name', 'dataset', 'metric']) assert.equal(task[field], config.tasks[i][field]);
}
assert.equal(tasks[0].fixedWeights, true);
assert.deepEqual(tasks[2].probeChecks, [4, 0, 0]);
assert.equal(tasks[5].validationSamples, 204800);
assert.deepEqual([1, 2].map(i => tasks.filter(t => t.values[i] > t.values[0]).length), [6, 4]);
assert.deepEqual(tasks.filter(t => t.values[2] < t.values[0]).map(t => t.id), ['hstu', 'onetrans']);

// Historical tab:step_audit. Durations rotate between rounded exclusive rows, inclusive
// probe times and run totals. Treat each reported precision independently.
assert.deepEqual(steps.map(s => [s.id, s.key]), workflow.map(s => [s.id, s.key]));
assert.deepEqual(steps.map(s => s.minutes), [0, 18.9, 8.7, 2.8, 12.1, 83.1, 159.2, 194.7, 33.3, 6.4, 0, 7.2, 0]);
assert.deepEqual(steps.map(s => s.calls), [0, 85, 13, 10, 16, 292, 662, 182, 0, 16, 0, 14, 0]);
assert.deepEqual(steps.map(s => s.tokens), [0, 1.59, .45, .24, .57, 13.34, 26.66, 5.50, 0, .48, 0, .54, 0]);
assert.equal(steps[3].inclusiveMinutes, 94.7);
assert.deepEqual(steps.filter(s => s.checks).map(s => [s.id, s.checkCalls, ...s.checks]),
  [[7, 272, 8, 1, 2], [8, 182, 5, 0, 2]]);
assert.equal(steps[7].gpuTrainingMinutes, 151);
assert.deepEqual(totals.checks, [13, 1, 4]);
assert.equal(totals.calls, 1290);
for (const rows of [tasks, steps]) {
  assert.deepEqual(countChecks(rows), totals.checks);
  assert.equal(sum(rows, 'calls'), totals.calls);
}
assert.equal(totals.tokens, 49.37);
assert.equal(totals.minutes, 527);
assert.equal(totals.exclusiveMinutes, 526.3);
assert.equal(totals.trainPct, 28.7);
assert.equal(totals.overheadPct, 65.0);
near(sum(steps, 'tokens'), totals.tokens, 0);
near(sum(tasks, 'tokens'), totals.tokens, 0.1);
near(sum(tasks, 'minutes'), totals.minutes, 0.1);
near(sum(steps, 'minutes'), totals.exclusiveMinutes, 0.1);
assert.deepEqual(focus.ids, [6, 7, 8]);
const highlighted = steps.filter(s => focus.ids.includes(s.id));
near(sum(highlighted,'minutes'), focus.minutes, 0.1);
near(sum(highlighted,'tokens'), focus.tokens, 0);
assert.equal(sum(highlighted,'calls'), focus.calls);
assert.deepEqual([focus.tokenPct, focus.callPct, focus.wallPct], [92.1, 88.0, 82.9]);
for (const row of [...steps, focus]) {
  near(row.tokens / totals.tokens * 100, row.tokenPct, 0.1);
  near(row.calls / totals.calls * 100, row.callPct, 0.1);
  near(row.minutes / totals.minutes * 100, row.wallPct, 0.1);
}
console.log('OpenRSE: 6 tasks at R2/R4/R6 verified. Separate two-round scores, 13 step costs, 1,290 calls and 18 checks verified.');
