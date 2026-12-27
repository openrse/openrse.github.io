// Keep the rank control, per-user score and comparison table in sync.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const context = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/replay-viz.js'), 'utf8'), context);
const viz = context.window.replayViz;

// One relevant item per user. Index zero is a miss outside the top ten.
const scores = [0, 1, 0.63092975, 0.5, 0.43067656, 0.38685281, 0.35620719, 1/3, 0.31546488, 0.30103000, 0.28906483];
scores.forEach((score, rank) => {
  const result = viz.compare(rank);
  assert.deepEqual([...result.baseline], [5, 2, 0]);
  assert.deepEqual([...result.candidate], [rank, 2, 0]);
  assert.ok(Math.abs(result.before - (scores[5] + scores[2]) / 3) < 1e-8);
  assert.ok(Math.abs(result.after - (score + scores[2]) / 3) < 1e-8);
  assert.equal(Math.sign(result.delta), Math.sign(score - scores[5]));
  for (const en of [false, true]) {
    const control = viz.ranking(en, rank);
    assert.equal((control.match(/data-rank=/g) || []).length, 11);
    assert.equal((control.match(/aria-pressed="true"/g) || []).length, 1);
    assert.match(control, new RegExp('data-rank="' + rank + '"[^>]*aria-pressed="true"'));
    assert.ok(control.includes('class="rv-score">' + score.toFixed(4) + '</strong>'));
    const table = viz.analysis(en, result).replace(/>\s+</g, '><');
    const miss = en ? 'Miss' : '未命中';
    for (const [r, mean] of [[5, result.before], [rank, result.after]]) {
      const cells = [r ? '#' + r : miss, '#2', miss, mean.toFixed(4)];
      assert.ok(table.includes(cells.map(v => '<td>' + v + '</td>').join('')));
    }
  }
});
console.log('Replay ranks and tables OK (11 selections × 2 languages)');
