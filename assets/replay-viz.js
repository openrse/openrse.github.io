// A three-user example shared by the baseline, ranking, analysis and decision scenes.
// A rank of 0 means the target is outside the top ten. These are not paper results.
(() => {
  'use strict';
  const baseline = [5, 2, 0];
  const gain = r => r >= 1 && r <= 10 ? 1 / Math.log2(r + 1) : 0;
  const mean = ranks => ranks.reduce((sum,r) => sum + gain(r), 0) / ranks.length;
  function compare(rank) {
    const candidate = [rank, ...baseline.slice(1)];
    const before = mean(baseline), after = mean(candidate);
    return {baseline, candidate, before, after, delta:after-before};
  }

  function checkpoint(en, stack, icon) {
    return `<div class="rv-check">
      <div><strong>model.json</strong><code>num_blocks = 3</code></div>
      <div class="rv-training">
        <svg viewBox="0 0 132 100" aria-hidden="true">
          <defs><linearGradient id="chip-top" x2=".25" y2="1"><stop stop-color="#ffddc1"/><stop offset="1" stop-color="#ffa36a"/></linearGradient></defs>
          <g transform="translate(0 -28)">${stack(3,66)}</g>
        </svg>
        <b>${en?'Train':'训练'}</b>
      </div>
      <div><strong>checkpoint.pt</strong><code>num_blocks = 3</code></div>
      <span>${icon('check')}${en?'Checkpoint matches the plan (3 blocks)':'检查点与计划一致，均为 3 层'}</span>
    </div>`;
  }

  function ranking(en, rank) {
    const prompt = en ? 'Set the rank for User A’s item' : '选择用户 A 的目标商品排名';
    const buttons = Array.from({length: 10}, (_, i) => {
      const r = i + 1, h = 36 * gain(r);
      const label = en ? 'Rank ' + r : '第 ' + r + ' 名';
      return `<button class="rv-rank" type="button" data-rank="${r}" aria-label="${label}" aria-pressed="${r===rank}">
        <svg aria-hidden="true" width="100%" height="36" viewBox="0 0 24 36" preserveAspectRatio="none">
          <path d="M0 36v-${(h-2).toFixed(2)}q0 -2 2 -2h20q2 0 2 2V36Z" fill="currentColor"/>
        </svg><span>${r}</span>
      </button>`;
    }).join('');
    return `<div class="rv-ranking" role="group" aria-label="${prompt}">
      <div class="rv-prompt">
        <span>${prompt}</span>
        <button type="button" class="rv-miss" data-rank="0" aria-pressed="${rank===0}">${en?'Outside top 10':'未进前 10'}</button>
      </div>
      <div class="rv-choices">${buttons}</div>
      <div class="rv-metric" aria-live="polite" aria-atomic="true">
        <span class="rv-caption"><span>${en?'User A':'用户 A'}</span> NDCG@10</span>
        <span class="rv-formula">${rank ? `1 / log₂(<b>${rank}</b> + 1) =` : en?'Miss →':'未命中 →'}</span>
        <strong class="rv-score">${gain(rank).toFixed(4)}</strong>
      </div>
    </div>`;
  }

  function analysis(en, result) {
    const {baseline, candidate, before, after} = result;
    const row = (name, ranks, score) => `<tr><th scope="row">${name}</th>
      ${ranks.map(r=>`<td>${r ? '#' + r : en?'Miss':'未命中'}</td>`).join('')}
      <td>${score.toFixed(4)}</td></tr>`;
    return `<table class="rv-analysis">
      <thead><tr><th scope="col">${en?'Target rank':'目标排名'}</th><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">NDCG@10</th></tr></thead>
      <tbody>${row(en?'4-block baseline':'4 层基线',baseline,before)}${row(en?'3-block candidate':'3 层候选',candidate,after)}</tbody>
    </table>`;
  }
  window.replayViz = {compare, checkpoint, ranking, analysis};
})();
