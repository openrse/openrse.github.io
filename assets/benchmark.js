/* Fixed public-validation observations. The playground never changes these. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {tasks,steps,totals,focus,run,source}=window.RSEBenchData;
  const root=$('bench-browser');
  let ui, pane='scores', taskId='hstu', relative=false, measure='tokens', stepId=0, costId='total';
  const pctKeys={tokens:'tokenPct',calls:'callPct',minutes:'wallPct'};
  const hues={6:'#eca05b',7:'#d75a25',8:'#357b67'};
  const tint=row=>row.id===stepId?'#493539':hues[row.id]||'#b9a99f';
  const pct=x=>x.toFixed(1)+'%';
  const number=x=>x.toLocaleString('en-US');
  const signed=(x,n)=> (x<0?'−':x>0?'+':'')+Math.abs(x).toFixed(n)+'%';
  const valuesOf=t=>relative?t.values.map(v=>(v/t.values[0]-1)*100):t.values;
  const formatScore=x=>relative?signed(x,2):x.toFixed(4);
  const qty=(row,n=2)=>measure==='tokens'?row.tokens.toFixed(n)+'M':measure==='minutes'?row.minutes.toFixed(1)+' min':number(row.calls);
  const percent=row=>pct(row[pctKeys[measure]]);
  const byId=id=>tasks.find(t=>t.id===id);
  const classFor=x=>x<0?'bm-down':x>0?'bm-up':'';
  const metrics=()=>({tokens:'Tokens',calls:ui.tr('模型调用','Calls'),minutes:ui.tr('用时','Time')});
  const rowName=s=>ui.en?ui.steps[s.id-1].en:ui.steps[s.id-1].title;
  const costRow=()=>costId==='total'?totals:byId(costId);
  const aboveBase=round=>tasks.filter(t=>t.values[round]>t.values[0]).length;
  // The six-round study and the coverage experiment have different baselines.
  // Keep their selections independent, including across language switches.
  const study=window.RSEStudy;
  let selected=study.tasks.find(t=>t.id==='intsr');
  const gain=t=>t.means.at(-1)-t.baseline;

  function showTask(id){
    selected=study.tasks.find(t=>t.id===id)||selected;
    const {tr}=ui;
    const t=selected;
    const scores=[t.baseline,...t.means];
    const labels=[tr('基线','Baseline'),...study.rounds.map(r=>'R'+r)];
    const increase=gain(t)/t.baseline*100;
    // Use only the checkpoints reported in the paper. Each task has its own scale.
    const span=Math.max(...scores)-t.baseline;
    const points=scores.map((score,i)=>({
      x:i*100/(scores.length-1), y:span?100-87*(score-t.baseline)/span:100,
      value:score.toFixed(4), deviation:i?'± '+t.std[i-1].toFixed(4):''
    }));
    const line='M'+points.map(p=>p.x+' '+p.y).join(' L');
    const alt=points.map((p,i)=>labels[i]+' '+p.value+' '+p.deviation).join(', ');
    $('study-trace').innerHTML=`
      <div class="or-caption">
        <div><h3>${t.name}<span class="or-data">${t.dataset}</span></h3><p>${t.metric} ↑</p></div>
        <div class="or-lift"><strong>${signed(increase,1)}</strong><p>${tr('较基线提升','vs. baseline')}</p></div>
      </div>
      <div class="or-plot" role="img" aria-label="${t.name} · ${t.metric} · ${alt}">
        <div class="or-grid"></div>
        <svg aria-hidden="true" class="or-path" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs><linearGradient id="or-linewash" x1="0" y1="0" x2="0" y2="1">
            <stop stop-color="currentColor" stop-opacity=".18"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/>
          </linearGradient></defs>
          <path d="${line} L100 100 H0 Z" fill="url(#or-linewash)"/>
          <path d="${line}" stroke="currentColor" fill="none" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        </svg>
        ${points.map(({x,y,value,deviation},i)=>{
          // Raise labels before steep segments so the line stays clear of the SD.
          const rise=Math.max(12,(y-(points[i+1]?.y??y))*.36+4);
          return `<span class="or-x" style="left:${x}%">${labels[i]}</span>
            <div class="or-point" style="top:${y}%;left:${x}%;--rise:${rise}px">
              <span class="or-score">${value}${deviation?`<small>${deviation}</small>`:''}</span>
            </div>`;
        }).join('')}
      </div>`;
    $('study-tasks').querySelectorAll('[data-result]').forEach(b=>
      b.setAttribute('aria-pressed',String(b.dataset.result===selected.id)));
  }

  function renderStudy(){
    const {tr}=ui;
    const table=$('study-tasks');
    const labels=[tr('任务','Task'),tr('基线','Baseline'),tr('截至 R6','Best @ R6'),tr('绝对增益','Absolute gain')];
    $('study-model').textContent=study.model;
    table.setAttribute('aria-label',tr('选择推荐任务','Select a recommendation task'));
    table.innerHTML=`<div class="or-cols or-labels">${labels.map(s=>`<span>${s}</span>`).join('')}</div>
      ${study.tasks.map(t=>{
        const cells=[t.name+' '+t.metric,t.baseline.toFixed(4),t.means.at(-1).toFixed(4),'+'+gain(t).toFixed(4)];
        const description=labels.map((label,i)=>label+' '+cells[i]).join(', ');
        return `<button type="button" class="or-cols" data-result="${t.id}" aria-controls="study-trace" aria-label="${description}">
          <span><b>${t.name}</b><small>${t.metric}</small></span>
          <span class="or-before">${cells[1]}</span><span>${cells[2]}</span><span class="or-gain">${cells[3]}</span>
        </button>`;
      }).join('')}`;
    showTask(selected.id);
  }

  $('study-tasks').onclick=e=>{
    const row=e.target.closest('[data-result]');
    if(!row)return;
    showTask(row.dataset.result);
    const plot=$('study-trace');
    if(innerWidth<=840 && plot.getBoundingClientRect().top<70)
      plot.scrollIntoView({block:'start',behavior:ui.motion.matches?'instant':'smooth'});
  };

  function exportStudy(){
    const fields=study.rounds.flatMap(n=>['best_r'+n+'_mean','best_r'+n+'_sd']);
    const rows=study.tasks.map(t=>[t.name,t.dataset,t.metric,t.baseline.toFixed(4),
      ...t.means.flatMap((v,i)=>[v.toFixed(4),t.std[i].toFixed(4)]),
      gain(t).toFixed(4),study.runs]);
    downloadCSV('six-round-results',[
      ['task','dataset','metric','baseline',...fields,'absolute_gain','runs'],...rows
    ]);
  }

  function resultSummary(){
    const {tr,two}=ui;
    if(pane==='scores'){
      return tr(`第一轮有 ${aboveBase(1)} 项任务的验证得分超过初始基线，第二轮有 ${aboveBase(2)} 项。`,
        `${aboveBase(1)} of ${tasks.length} tasks beat their initial baselines in round one and ${aboveBase(2)} did so in round two.`);
    }
    if(pane==='costs'){
      const t=costRow(), name=t.name||tr('六项任务','All six tasks');
      return tr(`${name} 两轮共用时 ${t.minutes.toFixed(1)} 分钟，调用模型 ${number(t.calls)} 次。`,
        `${name} took ${t.minutes.toFixed(1)} minutes and ${number(t.calls)} model calls across both rounds.`);
    }
    const peak=steps.reduce((a,b)=>a[measure]>b[measure]?a:b);
    const unit={tokens:tr('token 用量','token usage'),calls:tr('模型调用次数','model calls'),minutes:tr('运行时间','elapsed time')}[measure];
    return tr(`汇总六项任务的${unit}后，第 ${two(peak.id)} 步「${rowName(peak)}」占比最高，达 ${percent(peak)}。`,
      `Step ${two(peak.id)} (${rowName(peak)}) accounted for the largest share of ${unit} at ${percent(peak)}.`);
  }
  function options(entries,active,attr,label){
    return `<div class="bm-options" role="group" aria-label="${label}">${Object.entries(entries).map(([k,v])=>
      `<button data-${attr}="${k}" aria-pressed="${String(active)===k}">${v}</button>`).join('')}</div>`;
  }
  // Pick tick spacing in integer units of the printed precision. Tiny AUC
  // differences must keep distinct, legible labels on the y-axis.
  function domain(nums){
    const factor=relative?100:10000;
    const ticks=nums.map(x=>+(x*factor).toFixed(7));
    const lo=Math.min(...ticks),hi=Math.max(...ticks),span=hi-lo||1;
    const ideal=Math.max(1,span/3.2);
    const scale=10**Math.floor(Math.log10(ideal));
    const unit=[1,2,2.5,3,4,5,6,8,10].map(n=>Math.ceil(n*scale)).find(n=>n>=ideal);
    const low=Math.floor(lo/unit)*unit;
    const high=Math.max(low+unit*3,Math.ceil(hi/unit)*unit);
    return {low:low/factor,high:high/factor,labels:Array.from({length:(high-low)/unit+1},(_,i)=>(high-i*unit)/factor)};
  }
  function plot(t){
    const {tr}=ui, nums=valuesOf(t), {low,high,labels}=domain(nums);
    const position=n=>(high-n)/(high-low)*100;
    const rounds=[tr('基线','Baseline'),tr('第一轮','Round 1'),tr('第二轮','Round 2')];
    const points=nums.map((x,i)=>[i*50,position(x)]);
    const line='M'+points.map(p=>p.join(',')).join(' L');
    const axis=x=>relative?(Math.abs(x)<1e-9?'0%':Number(x.toFixed(2))+'%'):x.toFixed(4);
    const alt=rounds.map((r,i)=>r+' '+formatScore(nums[i])).join(', ');
    return `<div class="bm-plot" role="img" aria-label="${t.name} · ${t.metric} · ${alt}">
      ${labels.map(x=>`<div class="bm-rule" style="top:${position(x)}%"><span>${axis(x)}</span></div>`).join('')}
      <div class="bm-origin" style="top:${points[0][1]}%"></div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="bm-fill" x1="0" x2="0" y1="0" y2="1">
          <stop stop-color="#ee8747" stop-opacity=".19"/><stop offset="1" stop-color="#ee8747" stop-opacity=".02"/>
        </linearGradient></defs>
        <path d="${line} L100,100H0Z" fill="url(#bm-fill)"/>
        <path class="bm-curve" d="${line}" stroke="#d65b24" fill="none" stroke-width="2.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      </svg>
      ${points.map(([x,y],i)=>`<span class="bm-dot ${classFor(nums[i]-nums[0])}" style="left:${x}%;top:${y}%"><b>${formatScore(nums[i])}</b></span>
        <span class="bm-x" style="left:${x}%">${rounds[i]}</span>`).join('')}
    </div>`;
  }
  function performanceView(){
    const {tr}=ui,t=byId(taskId);
    const delta=t.values.slice(1).map(v=>(v/t.values[0]-1)*100);
    const mode=options({raw:tr('原始分数','Scores'),relative:tr('相对变化','Relative %')},relative?'relative':'raw','bm-mode',tr('显示方式','Display'));
    return `<div class="bm-scores">
      <div class="bm-viz">
        <div class="bm-viz-title"><div><h3>${t.name} <small>· ${t.dataset}</small></h3><p>${t.metric} ↑${relative?tr(' · 相对基线',' · vs. baseline'):''}</p></div>${mode}</div>
        ${plot(t)}
        <div class="bm-deltas"><span>${relative?tr('基线','Baseline')+' <b>'+t.values[0].toFixed(4)+'</b>':tr('较初始基线','vs. baseline')}</span>
           ${delta.map((d,i)=>`<span>R${i+1} <b class="${classFor(d)}">${relative?t.values[i+1].toFixed(4):signed(d,2)}</b></span>`).join('')}</div>
      </div>
      <div class="bm-comparison">
        <div class="bm-thead bm-task-row"><span>${tr('选择任务','Select task')}</span><span>${tr('初始基线','Baseline')}</span><span>${tr('第一轮','Round 1')}</span><span>${tr('第二轮','Round 2')}</span></div>
        ${tasks.map(item=>`<button class="bm-task-row" data-bm-task="${item.id}" aria-pressed="${t===item}">
          <span><b>${item.name}</b><small>${item.metric}</small></span>
          ${valuesOf(item).map((x,i)=>`<span class="${i?classFor(item.values[i]-item.values[0]):''}">${formatScore(x)}</span>`).join('')}
          </button>`).join('')}
      </div>
    </div>`;
  }
  function donut(){
    const {tr,two}=ui;
    const selected=stepId?steps[stepId-1]:focus, value=percent(selected);
    const circumference=2*Math.PI*84;
    let offset=0;
    const sections=steps.map(s=>{
      if(!s[measure])return '';
      const length=s[measure]/totals[measure]*circumference;
      const arc=`<circle cx="105" cy="105" r="84" fill="none" stroke="${tint(s)}" stroke-width="${s.id===stepId?31:25}"
        stroke-dasharray="${Math.max(length*.95,length-1.9)} ${circumference}" stroke-dashoffset="${-offset}"
        opacity="${stepId && stepId!==s.id?'.4':'1'}" data-arc="${s.id}"/>`;
      offset+=length;return arc;
    });
    return `<div class="bm-donut">
        <svg viewBox="0 0 210 210" aria-hidden="true">
          <g transform="rotate(-90 105 105)">${sections.join('')}</g></svg>
        <div><small>${stepId?'STEP '+two(stepId):'STEPS 06–08'}</small><strong>${value}</strong><span>${qty(selected)}</span></div>
      </div>`;
  }
  function usageDescription(row){
    const {tr}=ui;
    if(!row[measure]){
      return measure==='minutes'
        ?tr('用时保留一位小数后为 0.0 分钟，图中没有对应扇区。','The time rounds to 0.0 minutes, so this step has no slice.')
        :tr('这一步未调用模型，也未消耗 token，图中没有对应扇区。','This step used no model calls or tokens, so there is no slice.');
    }
    const subject=row===focus?tr('这三步','These three steps'):tr('这一步','This step');
    if(measure==='tokens'){
      return tr(`${subject}消耗 ${qty(row)} 个 token，占总量的 ${percent(row)}。`,
        `${subject} used ${qty(row)} tokens, ${percent(row)} of the total.`);
    }
    if(measure==='calls'){
      const calls=number(row.calls);
      const text=tr(`${subject}调用模型 ${calls} 次，占总调用次数的 ${percent(row)}。`,
        `${subject} made ${calls} model calls, ${percent(row)} of the total.`);
      return row.checkCalls?text+tr(`其中 ${number(row.checkCalls)} 次用于检查。`,` Checks used ${number(row.checkCalls)} of those calls.`):text;
    }
    const text=tr(`${subject}用时 ${row.minutes.toFixed(1)} 分钟，占总用时的 ${percent(row)}。`,
      `${subject} took ${row.minutes.toFixed(1)} minutes, ${percent(row)} of total elapsed time.`);
    if(row.inclusiveMinutes)return text+tr(`若计入嵌套的 WuKong 短测，则为 ${row.inclusiveMinutes} 分钟。`,
      ` Including nested WuKong probes brings this to ${row.inclusiveMinutes} minutes.`);
    if(row.gpuTrainingMinutes)return text+tr(`其中 GPU 训练用时 ${row.gpuTrainingMinutes} 分钟。`,
      ` GPU training took ${row.gpuTrainingMinutes} of those minutes.`);
    return text;
  }
  function stepsView(){
    const {tr,two,icon}=ui;
    const selected=steps[stepId-1];
    return `<div class="bm-all"><h3>${tr('六个任务合计','All six tasks')} <small>· ${qty(totals)}${measure==='calls'?tr(' 次',' calls'):''}</small></h3>
      ${options(metrics(),measure,'bm-unit',tr('统计指标','Measure'))}</div>
      <div class="bm-steps"><div class="bm-drawing">${donut()}
        <div class="bm-focus">
          <h3>${stepId?rowName(selected):tr('分析仓库、实现改动和训练','Repository analysis, edits and training')}</h3>
          <p>${usageDescription(selected||focus)}</p>
          ${stepId?`<div><button id="bm-focus-reset" class="plain">${tr('返回汇总','Summary')}</button>
           <button id="bm-step-link" class="plain"> ${tr('查看步骤','View step')} ${two(stepId)}${icon('right')}</button></div>`:''}
        </div></div>
        <div class="bm-bars">${steps.map(s=>`<button data-bm-step="${s.id}" aria-pressed="${stepId===s.id}">
          <span>${two(s.id)}</span><span>${rowName(s)}</span>
          <span class="bm-track"><i style="width:${s[measure]/totals[measure]*100}%;background:${tint(s)}"></i></span>
          <span>${qty(s)}</span><span>${percent(s)}</span>
        </button>`).join('')}</div>
      </div>`;
  }
  function costsView(){
    const {tr}=ui;
    const total=tr('六项合计','Total');
    const t=costRow();
    const names=[tr('GPU 训练','GPU training'),tr('其他开销','Overhead'),tr('评测等剩余用时','Evaluation and other time')];
    const shares=[t.trainPct,t.overheadPct,100-t.trainPct-t.overheadPct];
    const [pass,fail,error]=t.checks;
    const count=pass+fail+error;
    const checkText=count?tr(`${pass} 次通过，${fail} 次未通过，${error} 次检查出错。`,`${pass} passed, ${fail} failed, ${error} errors.`):tr('该任务没有正式检查记录。','No formal checks for this task.');
    return `<div class="bm-costs">
      <div class="bm-cost-table">
        <div class="bm-cost-row bm-thead"><span>${tr('选择任务','Select task')}</span><span>Tokens</span><span>${tr('调用','Calls')}</span><span>${tr('分钟','Min')}</span><span>${tr('检查 P/F/E','Checks P/F/E')}</span></div>
        ${[...tasks,totals].map(r=>`<button class="bm-cost-row" data-bm-cost="${r.id || 'total'}" aria-pressed="${r===t}">
          <b>${r.name || total}</b><span>${r.tokens.toFixed(r===totals?2:1)}M</span><span>${number(r.calls)}</span><span>${r.minutes.toFixed(1)}</span>
          <span>${r.checks.join(' / ')}</span></button>`).join('')}
        <p>${tr('P / F / E 分别表示通过、未通过、检查出错。','P / F / E indicate passes, failures and errors during checks.')}</p>
      </div>
      <div class="bm-cost-summary">
        <h3>${t.name || total} <small>· ${tr('两轮用时','Time over two rounds')}</small></h3>
        <strong>${t.minutes.toFixed(1)} <small>${tr('分钟','min')}</small></strong>
        <div class="bm-stack">${shares.map((n,i)=>`<i class="bm-c${i}" style="width:${n}%"></i>`).join('')}</div>
        ${shares.map((n,i)=>`<div class="bm-key"><i class="bm-c${i}"></i>${names[i]} <b>${pct(n)}</b></div>`).join('')}
        <div class="bm-checks"><h4>${tr('正式检查','Formal checks')} · ${count}</h4>
        <p>${checkText} ${t.probeChecks?tr('另有 4 次短测检查均通过。','Four additional probe checks passed.'):tr('检查记录与验证得分分开统计。','Check results are recorded separately from validation scores.')}</p></div>
      </div>
    </div>`;
  }
  function exportCsv(){
    const headings=['run','task','dataset','metric'];
    const rows=pane==='steps'?
      [['run','step','name','tokens_millions','tokens_pct','llm_calls','calls_pct','exclusive_minutes','wall_pct','check_pass','check_fail','check_error'],
        ...steps.map(s=>[run,s.id,ui.steps[s.id-1].en,s.tokens.toFixed(2),s.tokenPct,s.calls,s.callPct,s.minutes,s.wallPct,...(s.checks || [0,0,0])])]:
      pane==='scores'?
      [[...headings,'baseline','round_1','round_2','round_1_rel_pct','round_2_rel_pct'],
        ...tasks.map(t=>[run,t.name,t.dataset,t.metric,...t.values.map(x=>x.toFixed(4)),...t.values.slice(1).map(x=>((x/t.values[0]-1)*100).toFixed(2))])]:
      [['run','task','tokens_millions','llm_calls','minutes','training_pct','overhead_pct','check_pass','check_fail','check_error'],
        ...[...tasks,totals].map(t=>[run,t.name||'Total',t.tokens,t.calls,t.minutes,t.trainPct,t.overheadPct,...t.checks])];
    downloadCSV(run+'-'+pane,rows);
  }
  function downloadCSV(name,rows){
    const csv=rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
    const a=document.createElement('a');
    a.download='OpenRSE-'+name+'.csv';
    a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  function draw(focusSelector){
    const {tr}=ui;
    const titles={scores:tr('验证得分','Scores'),steps:tr('旧版步骤消耗','Past step usage'),costs:tr('旧版任务成本','Past task costs')};
    const notes={
      scores:tr('各任务单独计分，越高越好。虚线标出初始基线，变化率按表中四位小数计算。','Each task is scored separately. Higher is better. The dashed line marks the initial baseline. Relative changes use scores rounded to four decimal places.'),
      steps:measure==='minutes'
        ?tr(`短测按实际执行步骤计时。13 步独占用时合计 ${totals.exclusiveMinutes} 分钟，完整运行 ${totals.minutes.toFixed(1)} 分钟。`,
            `Probe time counts toward the steps that ran the probes. Exclusive time across all 13 steps totals ${totals.exclusiveMinutes} minutes. The full run took ${totals.minutes.toFixed(1)} minutes.`)
        :tr('点击扇区或步骤行查看该步骤的消耗，再次点击返回汇总。','Select a slice or step to see its share. Select it again to return to the summary.'),
      costs:tr('其他开销指训练和评测之外的用时。剩余用时占比由 100% 减去训练和其他开销的占比得到。','Overhead excludes training and evaluation. The remaining share is 100% minus the shares for training and overhead.')
    };
    const label=tr('下载当前视图的 CSV','Download CSV for this view');
    $('coverage-export').title=label;
    $('coverage-export').setAttribute('aria-label',label+' · '+titles[pane]);
    const view={scores:performanceView,steps:stepsView,costs:costsView}[pane]();
    const wasOpen=root.querySelector('details')?.open;
    root.innerHTML=`<div class="bm-head" role="group" aria-label="${tr('结果视图','Result view')}">${Object.entries(titles).map(([k,v])=>
      `<button data-bm-pane="${k}" aria-pressed="${pane===k}">${v}</button>`).join('')}</div>
      <div id="bm-body">${view}</div><p class="bm-note">${notes[pane]}</p>
      <details ${wasOpen?'open':''}><summary><span>${tr('结果摘要与评测范围','Results and evaluation protocol')}</span><code>${run}</code>${ui.icon('down')}</summary>
        <p><strong>${resultSummary()}</strong></p>
        <p>${tr('附录 B 给出各任务连续两轮的候选得分，使用 AutoRSE 公开验证集。TIGER 固定模型权重，只调整解码。OneTrans 使用 204,800 条验证样本。这里未使用隐藏测试集。','Appendix B reports candidate scores from two consecutive rounds on each task using AutoRSE’s public validation sets. TIGER keeps the weights fixed and changes only the decoding strategy. OneTrans uses 204,800 validation examples. The hidden test set is excluded.')}</p>
        <p>${tr('步骤消耗和任务成本来自旧版两轮运行记录，分项四舍五入后可能与合计略有差异。M 表示百万。更改上方的 Agent 配置不会重新运行这些实验。','Step usage and task costs come from the earlier two-round run. Rounded entries may differ slightly from the totals. M means million. Editing the agent configuration does not rerun these experiments.')}</p>
        <p>LLM · ${source.model} &nbsp; / &nbsp; SHA-256 · ${source.revisionHashPrefix}…</p>
      </details>`;
    if(focusSelector)root.querySelector(focusSelector)?.focus({preventScroll:true});
  }
  // On small displays the detail can be above or below the clicked row.
  function keepVisible(selector){
    if(innerWidth>760)return;
    const el=root.querySelector(selector), box=el.getBoundingClientRect();
    if(box.top<65||box.bottom>innerHeight)
      el.scrollIntoView({block:'start',behavior:ui.motion.matches?'instant':'smooth'});
  }
  function render(ctx){ui=ctx;renderStudy();draw()}
  root.onclick=e=>{
    const b=e.target.closest('button,[data-arc]');
    if(!b)return;
    const d=b.dataset;
    if(d.bmPane)pane=d.bmPane;
    else if(d.bmTask)taskId=costId=d.bmTask;
    else if(d.bmMode)relative=d.bmMode==='relative';
    else if(d.bmUnit)measure=d.bmUnit;
    else if(d.bmStep||d.arc){
      const n=Number(d.bmStep||d.arc);
      stepId=n===stepId?0:n;
      draw('[data-bm-step="'+n+'"]');
      if(!d.arc)keepVisible('.bm-drawing');
      return;
    }
    else if(d.bmCost){
      costId=d.bmCost;
      if(costId!=='total')taskId=costId;
    }
    else if(b.id==='bm-focus-reset'){stepId=0;draw('[data-bm-unit="'+measure+'"]');return}
    else if(b.id==='bm-step-link'){ui.openStep(stepId);return}
    else return;
    const attr=b.getAttributeNames().find(n=>n.startsWith('data-bm-'));
    draw('['+attr+'="'+b.getAttribute(attr)+'"]');
    if(d.bmTask)keepVisible('.bm-viz');
    if(d.bmCost)keepVisible('.bm-cost-summary');
  };
  $('bench-export').onclick=exportStudy;
  $('coverage-export').onclick=exportCsv;
  window.RSEBenchmark={render,showTask};
})();
