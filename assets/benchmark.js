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
        ?tr('论文按一位小数记录为 0.0 分钟，图中没有对应扇区。','The reported time rounds to 0.0 minutes, so there is no slice.')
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
    const total=tr('六项合计','All tasks');
    const t=costRow();
    const names=[tr('GPU 训练','GPU training'),tr('其他开销','Overhead'),tr('评测等剩余用时','Remaining time')];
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
        <p>${tr('P / F / E 分别表示通过、未通过、检查出错。','P / F / E stand for passed, failed and checker error.')}</p>
      </div>
      <div class="bm-cost-summary">
        <h3>${t.name || total} <small>· ${tr('两轮用时','Elapsed time')}</small></h3>
        <strong>${t.minutes.toFixed(1)} <small>${tr('分钟','min')}</small></strong>
        <div class="bm-stack">${shares.map((n,i)=>`<i class="bm-c${i}" style="width:${n}%"></i>`).join('')}</div>
        ${shares.map((n,i)=>`<div class="bm-key"><i class="bm-c${i}"></i>${names[i]} <b>${pct(n)}</b></div>`).join('')}
        <div class="bm-checks"><h4>${tr('正式检查','Formal checks')} · ${count}</h4>
        <p>${checkText} ${t.probeChecks?tr('另有 4 次短测检查均通过。','Four additional probe checks passed.'):tr('检查记录与验证得分分开统计。','Checks are recorded separately from scores.')}</p></div>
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
    const csv=rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
    const a=document.createElement('a');
    a.download='OpenRSE-'+run+'-'+pane+'.csv';
    a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  function draw(focusSelector){
    const {tr}=ui;
    const titles={scores:tr('验证得分','Scores'),steps:tr('步骤消耗','Step usage'),costs:tr('任务成本','Task costs')};
    const notes={
      scores:tr('各任务单独计分，越高越好。虚线标出初始基线，变化率按表中四位小数计算。','Higher scores are better within each task. The dashed line marks the initial baseline. Changes use the four-decimal scores.'),
      steps:measure==='minutes'
        ?tr(`短测按实际执行步骤计时。13 步独占用时合计 ${totals.exclusiveMinutes} 分钟，完整运行 ${totals.minutes.toFixed(1)} 分钟。`,
            `Probe time is counted in the steps that ran it. The steps account for ${totals.exclusiveMinutes} of the ${totals.minutes.toFixed(1)} minutes elapsed.`)
        :tr('点击扇区或步骤行查看该步骤的消耗，再次点击返回汇总。','Select a slice or step to see its share. Select it again to return to the summary.'),
      costs:tr('其他开销指训练和评测之外的用时。剩余用时占比由 100% 减去训练和其他开销的占比得到。','Overhead excludes both training and evaluation. Remaining time is calculated as 100% minus the training and overhead shares.')
    };
    const label=tr('下载当前视图的 CSV','Download CSV for this view');
    $('bench-export').title=label;
    $('bench-export').setAttribute('aria-label',label+' · '+titles[pane]);
    const view={scores:performanceView,steps:stepsView,costs:costsView}[pane]();
    const wasOpen=root.querySelector('details')?.open;
    root.innerHTML=`<div class="bm-head" role="group" aria-label="${tr('结果视图','Result view')}">${Object.entries(titles).map(([k,v])=>
      `<button data-bm-pane="${k}" aria-pressed="${pane===k}">${v}</button>`).join('')}</div>
      <div id="bm-body">${view}</div><p class="bm-note">${notes[pane]}</p>
      <details ${wasOpen?'open':''}><summary><span>${tr('结果摘要与评测范围','Results and evaluation protocol')}</span><code>${run}</code>${ui.icon('down')}</summary>
        <p><strong>${resultSummary()}</strong></p>
        <p>${tr('论文第 5 节的六任务验证表和 13 步开销表记录了同一版本上的连续两轮实验，使用 AutoRSE 公开验证协议。TIGER 固定模型权重，只调整解码。OneTrans 使用 204,800 条验证样本。这里未使用隐藏测试集。','Section 5 reports two consecutive rounds per task on one fixed revision under AutoRSE public validation protocols. TIGER uses a fixed checkpoint. OneTrans uses 204,800 validation examples. These are public validation scores only.')}</p>
        <p>${tr('成本与占比沿用原稿汇总，分项四舍五入后可能与合计略有差异。M 表示百万。更改上方的 Agent 配置不会重新运行这些实验。','Totals and shares follow the manuscript. Rounded entries may not sum exactly. M means million. Editing the playground does not rerun the experiments.')}</p>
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
  function showTask(id){pane='scores';taskId=costId=id;relative=false;draw('[data-bm-task="'+id+'"]')}
  function render(ctx){ui=ctx;draw()}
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
  $('bench-export').onclick=exportCsv;
  window.RSEBenchmark={render,showTask};
})();
