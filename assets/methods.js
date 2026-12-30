// Paper-to-method index. All configuration identifiers and literature mappings
// come from the shared workflow. Keep the original method index for navigation.
(() => {
  'use strict';
  const zhNames = {
    open:'开放探索', constrained:'显式约束', paper_retrieval:'论文检索',
    task_diagnostics:'任务诊断', historical_experience:'历史经验',
    evidence_reasoning:'证据推理', explicit_search:'显式搜索', learned_generation:'学习式生成',
    model_estimate:'模型估计', probe_screening:'短测筛选',
    feature_plan:'特征计划', model_plan:'模型计划', training_plan:'训练计划', decoding_plan:'解码计划',
    intent_verification:'意图验证', mechanism_verification:'机制验证', fixed_protocol:'固定协议评测',
    effect_analysis:'效果分析', segment_diagnostics:'分群诊断', hypothesis_analysis:'假设分析',
    result_feedback:'结果反馈', process_feedback:'过程反馈', facts_only:'仅记录事实',
    reflective_summary:'反思总结', reusable_methods:'可复用方法', context_memory:'上下文记忆',
    selection_statistics:'选择策略统计', research_tools:'研究规则', research_model:'提案评分器'
  };
  // Titles from the accompanying manuscript's bibliography.
  const paperTitles = {
    AgentX:'AgentX: Towards Agent-Driven Self-Iteration of Industrial Recommender Systems',
    Astar:'Astar: Learned Evolution Direction Generation for Self-Evolving Recommender Systems',
    'Auto-RecSys':'Auto-RecSys: Harnessing Autonomous Research Agents for Industry-Scale Recommender Systems',
    AutoRSE:'AutoRSE: Evaluating LLM Agents as Recommendation Engineers for Self-Evolving Recommender Systems',
    DualEvolve:'DualEvolve: Dual-Level Self-Evolution of Mechanism and Orchestration for Recommendation',
    'E2E-SER':'Self-Evolving Recommendation System: End-To-End Autonomous Model Optimization With LLM Agents',
    EvoRec:'EvoRec: Self-Evolving Agentic Recommender Systems',
    RecEvolve:'RecEvolve: A Knowledge-Driven Autonomous Agent System for Recommender Systems',
    RecHarness:'RecHarness: A Bandit-Routed Agentic Harness for Self-Evolving Recommender Systems',
    RecRSI:'RecRSI: Mechanism-Guided Discovery of Recommendation Algorithms',
    'Self-EvolveRec':'Self-EvolveRec: Self-Evolving Recommender Systems with LLM-based Directional Feedback',
    'Try Before You Evolve':'Try Before You Evolve: Ranking-Scored Trials for Recursive Self-Improvement of Recommender Systems',
    VirtualMLE:'VirtualMLE: A Virtual ML Engineer that Optimizes Sequential Recommenders'
  };
  function label(method,en) {
    if(en)return method.name;
    if(method.value==='default'){
      return {'Codebase & Feasibility Analyzer':'代码与可行性分析','Standard Implementation':'标准实现','Standard Training':'标准训练'}[method.name]||method.name;
    }
    return zhNames[method.value]||method.name;
  }
  const examples = {feature_plan:['IntSR'], model_plan:['HSTU'], training_plan:['WuKong','RankMixer','OneTrans']};
  const state = {stage:-1, step:0, paper:'', query:'', selected:'evidence_reasoning'};
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[\s_.\-–—/:]+/g, '');
  const magnifier = '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="6.75"/><path d="m15 15 6 6"/></svg>';

  function render({en,tr,esc,icon,two,steps,phases,phase,openStep,applyMethod,copy}) {
    const root = document.getElementById('method-browser');
    if (!root) return;
    const get = sel => root.querySelector(sel);
    const phaseNames = phases();
    const stepLabel = s => en ? s.en : s.title;
    const methodLabel = m => label(m,en);
    const methods = steps.flatMap(s => s.methods.map((m,index) => ({
      s, m, index, stage:phase(s.id),
      search:[m.name, m.value, zhNames[m.value] || '', s.key, s.title, s.en, two(s.id),
        'Step '+two(s.id), 'Step '+s.id, '第'+s.id+'步', '第'+two(s.id)+'步', s.id===2 ? '知识检索' : '',
        ...m.papers, ...m.papers.map(p => paperTitles[p] || ''), ...(examples[m.value] || [])].map(normalize)
    })).filter(row => row.m.counted));
    const papers = new Map();
    for (const {m} of methods) for (const p of m.papers) papers.set(p, (papers.get(p) || 0) + 1);
    const total = methods.length;
    const resultCount = n => tr(n+' 种方法',n+(n === 1 ? ' method':' methods'));
    const searchLabel = tr('搜索方法、论文或配置键','Search methods, papers or config keys');
    const allSteps = tr('全部步骤','All steps');
    const allPapers = tr('全部论文','All papers');
    const clearLabel = tr('清空搜索','Clear search');
    const resetLabel = tr('清除筛选','Clear filters');
    const stepText = n => tr('第 '+two(n)+' 步','Step '+two(n));
    const option = (value,label,selected) => '<option value="'+esc(value)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';
    root.innerHTML = `
      <div class="mb-phases" role="group" aria-label="${tr('按阶段筛选','Filter by phase')}">
        ${[tr('全部','All'),...phaseNames].map((label,i) => `
          <button type="button" data-mb-phase="${i-1}" class="${i?'p'+(i-1):'mb-all'}">
            ${esc(label)}<span></span>
          </button>`).join('')}
      </div>
      <div class="mb-tools">
        <div class="mb-search">${magnifier}
          <input id="mb-query" type="search" autocomplete="off" spellcheck="false" aria-label="${searchLabel}" placeholder="${en?'Methods, papers or config keys':searchLabel}" value="${esc(state.query)}">
          <button id="mb-clear" type="button" aria-label="${clearLabel}" title="${clearLabel}">${icon('close')}</button>
        </div>
        <div class="select-wrap"><select id="mb-step" aria-label="${tr('按步骤筛选','Filter by step')}"></select>${icon('down')}</div>
        <div class="select-wrap"><select id="mb-paper" aria-label="${tr('按论文筛选','Filter by paper')}">
          ${option('',allPapers,!state.paper)}
          ${Array.from(papers.keys()).sort((a,b) => a.localeCompare(b,'en')).map(p => option(p,p+' · '+papers.get(p),p===state.paper)).join('')}
        </select>${icon('down')}</div>
      </div>
      <div class="mb-status">
        <span id="mb-count" role="status" aria-atomic="true"></span>
        <button id="mb-reset" type="button" class="plain">${icon('restart')}${resetLabel}</button>
      </div>
      <div id="mb-title" hidden></div>
      <div class="mb-split">
        <div id="mb-list" role="listbox" aria-label="${tr('研究方法','Research methods')}"></div>
        <div id="mb-detail" aria-live="polite" aria-atomic="true"></div>
      </div>
      <div id="mb-empty" hidden></div>`;
    const query = get('#mb-query'), stepSelect = get('#mb-step'), paperSelect = get('#mb-paper');
    const list = get('#mb-list'), detail = get('#mb-detail');
    const stageButtons = Array.from(root.querySelectorAll('[data-mb-phase]'));
    let visible = [];
    const selectedRow = () => visible.find(r => r.m.value === state.selected);

    function describe(row) {
      const {s,m,stage} = row;
      const title = methodLabel(m);
      const canApply = [3,4,12].includes(s.id) && typeof applyMethod === 'function';
      const canOpen = typeof openStep === 'function';
      const copyLabel = tr('复制片段','Copy snippet');
      detail.className = 'p'+stage;
      const refs = m.papers.length ? `
        <div class="mb-reference-label">${tr('相关论文','Related papers')} <span>${tr('点击查看同一论文关联的方法','Select a paper to see related methods')}</span></div>
        <div class="mb-related">${m.papers.map(p => {
          const hint = tr('查看 '+p+' 关联的 '+resultCount(papers.get(p)), 'Show '+resultCount(papers.get(p))+' linked to '+p);
          return `<button type="button" data-mb-ref="${esc(p)}" aria-label="${esc(hint)}" title="${esc(paperTitles[p] || p)}" aria-pressed="${state.paper===p}">${esc(p)}<span>${papers.get(p)}</span></button>`;
        }).join('')}</div>` : `
        <div class="mb-reference-label">${tr('论文中的任务示例','Example tasks in the paper')}</div>
        <div class="mb-related">${(examples[m.value] || []).map(t => '<strong>'+esc(t)+'</strong>').join('')}</div>`;
      detail.innerHTML = `
        <div class="mb-context"><span>${esc(phaseNames[stage])}</span><i></i>${stepText(s.id)} · ${esc(stepLabel(s))}</div>
        <h3>${esc(title)}${en?'':'<small lang="en">'+esc(m.name)+'</small>'}</h3>
        <p>${esc(en?m.noteEn:m.note)}</p>
        ${refs}
        <div class="mb-code">
          <div>YAML ${copy?`<button id="mb-copy" type="button" class="plain">${icon('copy')}${copyLabel}</button>`:''}</div>
          <pre><code>methods:\n  ${esc(s.key)}: <b>${esc(m.value)}</b></code></pre>
        </div>
        <div class="mb-actions">
          ${canOpen?`<button type="button" class="plain" id="mb-open">${icon('branch')}${tr('在工作流中查看','View in workflow')}</button>`:''}
          ${canApply?`<button type="button" class="pill hot" id="mb-apply">${tr('用于配置','Apply to config')}${icon('right')}</button>`:''}
        </div>`;
    }

    function choose(value, focus) {
      const row = visible.find(r => r.m.value === value);
      if (!row) return;
      state.selected = value;
      const before = list.querySelector('[aria-selected="true"]');
      if (before) {before.tabIndex=-1; before.setAttribute('aria-selected','false');}
      const target = list.querySelector('[data-mb-value="'+value+'"]');
      target.setAttribute('aria-selected','true');
      target.tabIndex = 0;
      if (focus) target.focus({preventScroll:true});
      const y = target.offsetTop, bottom = y + target.offsetHeight;
      if (y < list.scrollTop) list.scrollTop = y;
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
      describe(row);
    }

    function update() {
      const terms = state.query.trim().split(/\s+/).map(normalize).filter(Boolean);
      const results = methods.filter(({m,search,s}) =>
        (!state.paper || m.papers.includes(state.paper)) &&
        terms.every(term => /^\d{1,2}$/.test(term) ? Number(term)===s.id : search.some(v => v.includes(term)))
      );
      stageButtons.forEach(b => {
        const i = Number(b.dataset.mbPhase);
        b.setAttribute('aria-pressed',String(i===state.stage));
        b.querySelector('span').textContent = results.filter(r => i<0 || r.stage===i).length;
      });
      stepSelect.innerHTML = option(0,allSteps,!state.step)+steps.filter(s => state.stage<0 || phase(s.id)===state.stage).map(s =>
        option(s.id, two(s.id)+' · '+stepLabel(s)+(s.id===6 ? tr('（共享）',' (shared)') : ''), state.step===s.id)).join('');
      paperSelect.value = state.paper;
      get('#mb-clear').hidden = !state.query;
      get('#mb-reset').disabled = state.stage<0 && !state.step && !state.paper && !state.query;
      const paperTitle = get('#mb-title');
      paperTitle.hidden = !state.paper;
      paperTitle.textContent = paperTitles[state.paper] || state.paper;
      visible = results.filter(r => (state.stage<0 || r.stage===state.stage) && (!state.step || r.s.id===state.step));
      get('#mb-count').textContent = tr('内置方法 · '+visible.length+' / '+total, 'Built-in methods · '+visible.length+' / '+total);
      get('.mb-split').hidden = !visible.length;
      const empty = get('#mb-empty');
      empty.hidden = !!visible.length;
      if (!visible.length) {
        list.replaceChildren(); detail.replaceChildren();
        const shared = state.step===6 || /^(?:step)?0?6$/i.test(normalize(state.query));
        empty.innerHTML = `<p>${shared?
          tr('所有任务共用仓库分析步骤，无需单独选择方法。','All tasks share the same repository analysis step. No method selection is needed.'):
          tr('没有符合条件的方法。试试其他关键词，或清除筛选。','No methods match. Try another keyword or clear the filters.')}</p>
          ${shared && openStep?`<button type="button" class="plain" id="mb-shared">${icon('branch')}${tr('查看第 06 步','View step 06')}</button>`:''}
          <button type="button" class="plain" id="mb-show-all">${tr('显示全部方法','Show all methods')}${icon('right')}</button>`;
        return;
      }
      empty.replaceChildren();
      list.innerHTML = visible.map(({s,m,stage}) => `
        <button type="button" role="option" aria-selected="false" tabindex="-1" data-mb-value="${esc(m.value)}" class="p${stage}" aria-controls="mb-detail">
          <span class="mb-num">${two(s.id)}</span>
          <span class="mb-item-text">${esc(methodLabel(m))}<small>${esc(en ? stepLabel(s) : m.name)}</small></span>
          ${icon('chev')}
        </button>`).join('');
      list.scrollTop = 0;
      choose((selectedRow() || visible[0]).m.value, false);
    }

    function reset(paper = '') {
      Object.assign(state,{stage:-1,step:0,query:'',paper});
      query.value = '';
      update();
    }

    query.oninput = () => {state.query = query.value; update();};
    query.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key==='Escape' && query.value) {e.preventDefault(); state.query=query.value=''; update();}
      if ((e.key==='ArrowDown' || e.key==='Enter') && visible.length) {e.preventDefault(); choose(state.selected,true);}
    };
    stepSelect.onchange = () => {state.step = Number(stepSelect.value); update();};
    paperSelect.onchange = () => {state.paper = paperSelect.value; update();};
    list.onkeydown = e => {
      const pos = visible.indexOf(selectedRow());
      const next = {ArrowDown:pos+1,ArrowUp:pos-1,Home:0,End:visible.length-1}[e.key];
      if (typeof next!=='number') return;
      e.preventDefault();
      choose(visible[Math.max(0,Math.min(next,visible.length-1))].m.value,true);
    };
    root.onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const row = selectedRow();
      if (b.hasAttribute('data-mb-phase')) {
        const next = Number(b.dataset.mbPhase);
        if (next!==state.stage) {state.stage=next; state.step=0; update();}
      } else if (b.hasAttribute('data-mb-value')) choose(b.dataset.mbValue,false);
      else if (b.hasAttribute('data-mb-ref')) {
        const p = b.dataset.mbRef;
        reset(p===state.paper?'':p);
        paperSelect.focus({preventScroll:true});
      } else if (b.id==='mb-reset' || b.id==='mb-show-all') {reset(); query.focus({preventScroll:true});}
      else if (b.id==='mb-clear') {state.query=query.value=''; update(); query.focus({preventScroll:true});}
      else if (b.id==='mb-open' && row) openStep(row.s.id,row.index);
      else if (b.id==='mb-apply' && row) applyMethod(row.s.id,row.index);
      else if (b.id==='mb-shared') openStep(6,0);
      else if (b.id==='mb-copy') copy(get('.mb-code code').textContent);
    };
    window.RSEMethods.showMethod=value=>{
      state.selected=value;
      reset();
      list.querySelector('[aria-selected="true"]')?.focus({preventScroll:true});
    };
    update();
  }
  window.RSEMethods = {render,label};
})();
