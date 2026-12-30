/* The website is static. It uses no API tokens, training service or analytics. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const $$ = (sel,root=document) => Array.from(root.querySelectorAll(sel));
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const two = n => String(n).padStart(2,'0');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const steps = window.RSESteps, config = window.RSEConfig;
const params = new URLSearchParams(location.search);
let en = params.get('lang') === 'en';
const tr = (zh,eng) => en ? eng : zh;
const glyphs = {
 github:'<path fill="currentColor" stroke="none" d="M12 .9a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.13c-3.12.68-3.78-1.33-3.78-1.33-.5-1.3-1.24-1.64-1.24-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.4-1.22.72-1.5-2.5-.28-5.12-1.24-5.12-5.54 0-1.23.44-2.23 1.16-3.01-.11-.29-.5-1.43.12-2.97 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.54.23 2.68.12 2.97a4.3 4.3 0 0 1 1.16 3.01c0 4.31-2.63 5.25-5.13 5.53.41.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .9Z"/>',
 external:'M6 18 18 6M7 6h11v11', up:'M12 21V3M4 11l8-8 8 8',right:'M4 12h16M14 6l6 6-6 6',menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M5 19 19 5',
 sliders:'M3 7h3m6 0h9M3 17h9m6 0h3M6 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 branch:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
 activity:'M2 12h5l3-9 4 18 3-9h5', chart:'M4 4v16h17M8 15l4-5 3 2 5-7',
 play:'<path stroke="currentColor" fill="currentColor" d="M6 4l14 8-14 8Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 previous:'<path d="M5.5 5v14"/><path fill="currentColor" d="M19 5 9 12l10 7Z"/>',
 next:'<path d="M18.5 5v14"/><path fill="currentColor" d="m5 5 10 7-10 7Z"/>',
 restart:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 copy:'M9 9h11v12H9zM5 15H3V3h11v2',
 check:'M4.5 12.5 10 18 20 6',down:'M5 9l7 7 7-7',chev:'M9 5l7 7-7 7',
 language:'M3 5h12M9 2v3M5 9c1.5 3 4 5 6 6M13 5c-1 6-6 10-10 12M12 21l5-12 5 12M14 17h6',
 db:'M4 5c0-4 16-4 16 0S4 9 4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0',
 compass:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M16 8l-2 6-6 2 2-6Z',
 code:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 4l-4 16',
 loop:'M4 9V4h5m11 11v5h-5M4 4c7-5 16-1 17 7M20 20C13 25 4 21 3 13',
 spark:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z',
 lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 layers:'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 terminal:'M4 6l6 6-6 6M13 18h7',
 zoom:'M17 17l5 5M11 7v8M7 11h8M19.5 11a8.5 8.5 0 1 0-17 0 8.5 8.5 0 1 0 17 0',
 left:'M20 12H4m6-6-6 6 6 6'
};
const icon = key => `<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[key][0]==='<'?glyphs[key]:`<path d="${glyphs[key]}"/>`}</svg>`;
const label=(id,t)=>{$(id).title=t;$(id).setAttribute('aria-label',t)};
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const description=document.querySelector('meta[name="description"]');
const chineseDescription=description.content;
const fixedText=$$('[data-en]').map(el=>[el,el.textContent,el.dataset.en]);
function navigation(){
  const nav=$('nav'), menu=$('menu');
  const links=$$('a',nav), sections=links.map(l=>document.querySelector(l.hash));
  let current=-2;
  function highlight(){
    let index=sections.findLastIndex(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.35,260));
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)index=sections.length-1;
    if(current===index)return;
    current=index;
    links.forEach((l,i)=>i===current?l.setAttribute('aria-current','location'):l.removeAttribute('aria-current'));
  }
  addEventListener('scroll',highlight,{passive:true});addEventListener('resize',highlight);addEventListener('load',highlight);
  function toggle(on){nav.classList.toggle('open',on); menu.innerHTML=icon(on?'close':'menu');menu.setAttribute('aria-expanded',String(on))}
  menu.onclick=()=>toggle(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!e.composedPath().includes(menu))toggle(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
  // Translation changes the heights of earlier sections. Keep the same part
  // of the page under the sticky header, even when switching mid-experiment.
  function readingAnchor(){
    const top=document.querySelector('.mast').getBoundingClientRect().bottom;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)return $('publication');
    return $$('#replay,.chapter,#evo-board,#inspector,#method-browser,#taskbar,#study-trace,#coverage,#guide-panel')
      .reverse().find(el=>el.getBoundingClientRect().top<=top+38);
  }
  $('language').onclick=()=>{
    const anchor=readingAnchor(),before=anchor?.getBoundingClientRect().top;
    en=!en;
    try{const url=new URL(location.href);if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');history.replaceState(null,'',url)}catch{}
    localize();
    if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-before,behavior:'instant'});
    highlight();
  };
  // Quiet contour lines around the original fox and wordmark.
  function mesh(side) {
    const main=side===1;
    let paths='';
    for(let i=0;i<29;i++){
      const t=i/28;
      let y=main?24+227*t:83+235*t;
      let end=main?203-118*t:243-140*t;
      let path=`M-10 ${y} C 142 ${y+(main?140:-115)}, 182 ${(main?-34:374)+(main?342:-315)*t}, 350 ${(main?175:142)+(main?56:-38)*t} S 548 ${end},640 ${end}`;
      paths+=`<path id="wave-${side}-${i}" d="${path}" opacity="${.15+.18*Math.sin(t*Math.PI)}"/>`;
    }
    return `<svg viewBox="0 0 640 340" preserveAspectRatio="none" class="mesh mesh-${side}" fill="none" stroke="#d07847" stroke-width="0.85">${paths}<g id="sites-${side}"></g></svg>`;
  }
  $('field').innerHTML=mesh(1)+mesh(2);
  for(const d of [1,2]){
    for(const [i,t,r] of [[5,.24,3.5],[11,.39,2.2],[22,.18,2.6],[18,.5,3],[2,.1,2],[26,.32,1.7]]){
      const path=$('wave-'+d+'-'+i),p=path.getPointAtLength((t+(d===2?.06:0))*path.getTotalLength());
      $('sites-'+d).insertAdjacentHTML('beforeend',`<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#db763e" stroke="none"/>`);
    }
  }
}
const phases=()=>[tr('提出方案','Proposal'),tr('执行实验','Execution'),tr('自进化','Self-evolution')];
function phase(n){return n<=5?0:n<=10?1:2}
const time=()=>performance.now();
function toast(s){
 $('notice').textContent=s;$('notice').classList.add('show');
 clearTimeout(toast.t);toast.t=setTimeout(()=>$('notice').classList.remove('show'),2300);
}


// Draw the model as a stack of individually addressable blocks.
function chipStack(n, x, tone='orange') {
  const warm=tone==='orange', edge=warm?'#c14e21':'#846d66', top=warm?'url(#chip-top)':'#fffaf6';
  let parts='';
  for(let i=0;i<n;i++){
    parts+=`<g transform="translate(${x} ${91-i*15})" stroke="${edge}" stroke-width="1.35" stroke-linejoin="round">
     <path d="M-55 0v7L0 32l55-25V0Z" fill="${warm?'#e88450':'#e0d4ce'}"/>
     <path d="M0 25v7l55-25V0Z" fill="${edge}" opacity=".5"/>
     <path d="M-55 0 0-25 55 0 0 25Z" fill="${top}"/>
     <path d="M-45 0 0-20 45 0 0 20Z" fill="none" opacity=".45"/>
     <path d="M-25-2 0 10 25-2 M-18-6 0 3 18-6 M-10-10 0-5 10-10" fill="none" stroke-width="2" opacity=".8"/>
    </g>`;
  }
  return parts;
}
function modelArt(change,baselineRank){
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 let content;
 if(change){
   content=chipStack(4,135,'neutral')+chipStack(3,425)+`<g fill="none" stroke="#c45a2d" stroke-width="2"><path class="stream" d="M208 71H351"/><path d="M341 64l10 7-10 7"/><path d="M370 46l55-25 55 25-55 25Z" stroke-width="1.1" opacity=".65" stroke-dasharray="4 4"/></g>
   <text x="280" y="55" font-family="monospace">num_blocks</text><text x="135" y="149">${tr('基线 · 4 层','Baseline · 4 blocks')}</text><text x="425" y="149" fill="#ad4118">${tr('候选 · 3 层','Candidate · 3 blocks')}</text>`;
 }else{
   const c=['#608b81','#956853','#e2964f','#da6031'];
   const paths=c.map((color,i)=>{
     const y=26+28*i;
     return `<path class="stream" d="M100 ${y}C156 ${y} 160 72 211 72" stroke="${color}" stroke-width="1.4" fill="none"/>
     <rect x="42" y="${y-11}" width="62" height="22" rx="6" fill="white" stroke="#dccac1"/>
     ${dot(54,y,4,color)}<path d="M65 ${y}h${[27,14,21,30][i]}" stroke="#cdbcb4" stroke-width="3.5" stroke-linecap="round"/>`
   }).join('');
   const rows=Array.from({length:10},(_,i)=>{
     const hit=i+1===baselineRank;
     return `<g class="rank-line" transform="translate(440 ${17+i*11})">${dot(0,0,hit?3.7:2.5,hit?'#b34319':'#cfbfb7')}<rect x="10" y="-2.9" width="${58-i*4}" height="5.8" rx="2.8" fill="${hit?'#cf4e1d':'#ead3c4'}"/>${hit?`<text x="72" y="6" fill="#ae421a">#${baselineRank}</text>`:''}</g>`;
   }).join('');
   content=paths+chipStack(4,275)+`<path class="stream" d="M340 72H415" fill="none" stroke-width="1.7" stroke="#ca5f31"/><path d="M405 65l10 7-10 7" fill="none" stroke="#ca5f31" stroke-width="2"/>
    <rect x="427" y="6" width="111" height="121" rx="12" fill="white" stroke="#dbc6b7"/>${rows}
    <text x="74" y="149">${tr('用户 A 的历史','User A’s history')}</text><text x="275" y="149">${tr('4 层 HSTU','4-block HSTU')}</text><text x="482" y="149">Top 10</text>`;
 }
 const alt=change?tr('HSTU 从 4 层改为 3 层','HSTU goes from 4 blocks to 3'):tr(`4 层 HSTU 将用户 A 的目标商品排在第 ${baselineRank} 名`,`The four-block HSTU model ranks User A’s target item at #${baselineRank}`);
 return `<svg viewBox="0 0 560 158" class="architecture" role="img" aria-label="${alt}"><defs><linearGradient id="chip-top" x1="0" x2="0.25" y1="0" y2="1"><stop stop-color="#ffddc1"/><stop offset="1" stop-color="#ffa36a"/></linearGradient></defs><g font-size="15" fill="#704a37" font-weight="600" text-anchor="middle">${content}</g></svg>`;
}
let rank=3, seconds=0, scene=-1, rate=1, run=!motion.matches, visible=true, last=time();
// A scene may span multiple steps. Its link focuses the method depicted in the scene.
const focalSteps=[[2,'task_diagnostics'],[5,'model_plan'],[7,'intent_verification'],[8,'mechanism_verification'],[9,'fixed_protocol'],[10,'effect_analysis'],[13,'context_memory']];
const sceneIcons=['layers','branch','code','check','sliders','chart','loop'];
function tracks(){
 const {before,after,delta,baseline}=window.replayViz.compare(rank);
 const direction=delta>0?tr('提高','increases by'):tr('降低','decreases by');
 const result=delta===0?tr('平均得分不变','The mean score is unchanged'):tr(`平均得分${direction} ${Math.abs(delta).toFixed(4)}`,`The mean score ${direction} ${Math.abs(delta).toFixed(4)}`);
 return [
 [1,2,tr('分析基线','Analyze the baseline'),tr('目标商品排在第几位？','Where does the target item rank?'),tr(`根据用户 A 的交互历史，4 层 HSTU 把下一次交互的商品排在第 ${baseline[0]} 名。图中橙色条标出了它的位置。`,`Using User A’s history, the four-block HSTU model ranks their next item at #${baseline[0]}. The orange bar marks its position.`)],
 [3,5,tr('提出假设','Form a hypothesis'),tr('减少一层能改善排序吗？','Can removing one block improve the ranking?'),tr('计划只把 HSTU 从 4 层改成 3 层，保持随机种子、验证集和评分规则不变。','The plan reduces HSTU from four blocks to three, keeping the random seed, validation set and scoring rule fixed.')],
 [6,7,tr('修改代码','Edit code'),tr('只修改模型层数','Change only the number of blocks'),tr('在 model.json 中将 num_blocks 从 4 改为 3，核对改动是否符合实验计划。','Change num_blocks from 4 to 3 in model.json, then check that the edit matches the experiment plan.')],
 [8,8,tr('训练并验证','Train and verify'),tr('训练实际用了几层？','How many blocks did training use?'),tr('训练后，从 checkpoint.pt 的 model_config 中读出 num_blocks，与计划的 3 层核对。','After training, open checkpoint.pt and check that num_blocks in model_config is 3, as planned.')],
 [9,9,tr('固定协议评测','Fixed-protocol evaluation'),tr('改变排名，看看得分','Change the rank to see the score'),tr('为 3 层候选选择一个排名。目标商品越靠前，用户 A 的得分越高。未进前 10 得 0 分。','Set the target item’s rank for the three-block candidate. A higher rank raises User A’s score. Items outside the top 10 score zero.')],
 [10,10,tr('分析结果','Analyze results'),result,tr('表中是三位模拟用户的目标排名。只改变 A 的排名，计算三人的平均 NDCG@10。','The table shows target item ranks for three simulated users. Only User A’s rank changes. We average NDCG@10 across all three.')],
 [11,13,tr('更新经验','Update memory'),tr('下一轮用哪个模型？','Which model starts the next round?'),tr(`本例要求得分严格提高。${after.toFixed(4)} ${delta>0?'高于':delta<0?'低于':'等于'} ${before.toFixed(4)}，${delta>0?'改用 3 层候选':'保留 4 层基线'}，同时记录本次实验。`,`In this example, only a higher score wins. Since ${after.toFixed(4)} ${delta>0?'exceeds':delta<0?'is below':'equals'} ${before.toFixed(4)}, ${delta>0?'use the three-block candidate':'keep the four-block baseline'} and record the result.`)]
 ];
}
function artwork(i){
 const viz=window.replayViz, result=viz.compare(rank);
 if(i<2)return modelArt(i===1,result.baseline[0]);
 if(i===2)return `<div class="diff"><div>${icon('file')}model.json <small>−1 &nbsp; +1</small></div><code>{</code><code class="del">− &nbsp;"num_blocks": 4</code><code class="add">+ &nbsp;"num_blocks": 3</code><code>}</code></div>`;
 if(i===3)return viz.checkpoint(en,chipStack,icon);
 if(i===4)return viz.ranking(en,rank);
 if(i===5)return viz.analysis(en,result);
 const promote=result.delta>0;
 const memory=promote?tr('减层后得分提高','One fewer block raised the score'):result.delta<0?tr('减层后得分回落','One fewer block lowered the score'):tr('减层后得分持平','One fewer block gave the same score');
 const items=[
 ['branch',tr('下一轮基线','Next round’s baseline'),promote?tr('改用 3 层模型','Use the 3-block model'):tr('保留 4 层模型','Keep the 4-block model')],
 ['loop',tr('研究记忆','Research memory'),memory]
 ];
 return `<div class="outputs o6">${items.map(([ic,title,item])=>`<div>${icon(ic)}<strong>${title}</strong><span>${item}</span></div>`).join('')}</div>`;
}
function drawScene(force=false){
 const i=Math.min(6,Math.floor(seconds/3));
 if(i===scene&&!force)return;
 scene=i;
 const a=tracks(),[lo,hi,,title,desc]=a[i];
 if(force)$('stages').innerHTML=a.map(([start,end,name],k)=>`<button data-scene="${k}" title="${name}" aria-label="${tr('第 '+(k+1)+' 幕 · ','Scene '+(k+1)+' · ')}${name}" aria-controls="frame"><span class="bullet"></span><span class="stage-text">${name}</span><span class="signal"><i></i><i></i><i></i></span></button>`).join('');
 $$('#stages button').forEach((el,k)=>{
   el.className=k===i?'on':k<i?'past':'';
   el.setAttribute('aria-current',k===i?'step':'false');
   el.firstElementChild.innerHTML=icon(sceneIcons[k]);
 });
 $('range-label').textContent=(lo===hi?'STEP ':'STEPS ')+two(lo)+(lo===hi?'':'–'+two(hi))+'   /   '+phases()[phase(lo)];
 $('range-label').insertAdjacentHTML('beforeend',icon('right'));
 const focus=focalSteps[i][0];
 $('range-label').title=tr('查看第 '+two(focus)+' 步','View step '+two(focus))+' · '+stepName(steps[focus-1]);
 $('frame').innerHTML=`<div class="slide"><h3>${title}</h3><div class="art">${artwork(i)}</div><p>${desc}</p></div>`;
}
function progress(){
 $('seek').value=seconds;
 $('seek').style.setProperty('--pct',seconds/21*100+'%');
 $('now').textContent='00:'+two(Math.floor(seconds));
 $('prev').disabled=seconds<.01;
 $('next').disabled=seconds>=18;
}
function updateRate(){
 $('rate').textContent=rate+'×';
 label('rate',tr('切换倍速','Change playback speed')+' · '+rate+'×');
}
function playButton(){
 $('play').innerHTML=icon(run?'pause':seconds>=21?'restart':'play');
 label('play',run?tr('暂停','Pause'):seconds>=21?tr('重新播放','Play again'):tr('播放','Play'));
 $('replay').classList.toggle('paused',!run);
}
function seek(s,play=false){
 seconds=Math.min(Math.max(s,0),21);run=play&&seconds<21;last=time();drawScene();progress();playButton();
}
function player(){
 const a=$('replay');
 $('range-label').onclick=()=>{
   seek(seconds);
   const [n,key]=focalSteps[scene];
   openStep(n,steps[n-1].methods.findIndex(m=>m.value===key));
 };
 $('play').onclick=()=>seek(seconds>=21?0:seconds,!run);
 $('prev').onclick=()=>seek((scene-1)*3);
 $('next').onclick=()=>seek((scene+1)*3);
 $('replay-again').onclick=()=>seek(0,true);
 $('rate').onclick=()=>{rate=({1:1.5,1.5:2,2:.5,.5:1})[rate];updateRate()};
 $('seek').oninput=e=>seek(+e.target.value);
 $('stages').onclick=e=>{const b=e.target.closest('[data-scene]');if(b)seek(+b.dataset.scene*3)};
 $('frame').onclick=e=>{
   const b=e.target.closest('[data-rank]');if(!b)return;
   rank=+b.dataset.rank;seek(12);
   $('frame').querySelector('.art').innerHTML=artwork(4);
   $('frame').querySelector('[data-rank="'+rank+'"]').focus({preventScroll:true});
 };
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=time()}).observe(a);
 document.addEventListener('visibilitychange',()=>last=time());
 motion.addEventListener?.('change',e=>{if(e.matches){seek(seconds);halt();refreshFlow()}});
 setInterval(()=>{
   const t=time(),delta=(t-last)/1000;last=t;
   if(!run||document.hidden||!visible||document.querySelector('dialog[open]'))return;
   seconds=Math.min(21,seconds+delta*rate);
   drawScene();progress();
   if(seconds>=21){run=false;playButton()}
 },50);
 $('report').onclick=()=>{
   seek(seconds);
   openResults('hstu');
 };
 $$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
}


// Steps are shown in the same order as the framework registry.
const linkedTask = (params.get('task') || '').toLowerCase();
let task=config.tasks.some(t=>t.id===linkedTask)?linkedTask:'hstu';
let values=config.defaults(task), yaml='';
const taskName=()=>config.tasks.find(t=>t.id===task).name;
let configured=config.workflow(task,values);
function methodKeys(n){
 const value=configured[steps[n-1].key];
 return Array.isArray(value)?value:[value];
}
function firstMethod(n){
 return steps[n-1].methods.findIndex(m=>m.value===methodKeys(n)[0]);
}
let step=1, method=firstMethod(step), flowTimer=null, flowPosition=0;
const stepName=s=>en?s.en:s.title;
function diagram(){
 $('phase-switch').innerHTML=phases().map((name,i)=>`<button class="p${i}" data-phase="${i}">${name}</button>`).join('');
 $('lanes').innerHTML=phases().map((name,i)=>{
   const all=steps.filter(s=>phase(s.id)===i);
   return `<div class="lane p${i}">
    <div class="lane-head">${icon(['compass','code','loop'][i])}<h3>${name}</h3></div>
    <div class="nodes">${all.map(s=>`<button data-step="${s.id}" aria-controls="inspector"><span class="sn">${two(s.id)}</span><span>${stepName(s)}</span>${icon('chev')}</button>`).join('')}</div>
    <span class="handoff"><span>${tr('阶段产物','Phase output')}</span>${['ExperimentPlan','ExperimentResult','EvolutionUpdate'][i]}</span>
    ${i===2?'':`<span class="join">${icon('right')}</span>`}</div>`;
 }).join('');
 $('feedback').innerHTML=`<svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-width="1.6">
    <path class="rs" stroke="#3f836d" d="M500 0v15q0 9-9 9H210q-9 0-9-9V1m-5 7 5-7 5 7"/>
    <path class="me" stroke="#c05d31" stroke-dasharray="6 4" d="M842 0v44q0 10-10 10H134q-10 0-10-10V1"/><path stroke="#c05d31" d="M119 8l5-7 5 7"/>
   </svg><span title="${tr('按验证结果选择下一轮的基线模型','Use validation results to select the baseline model for the next round')}">${icon('loop')}${tr('模型进化','Model evolution')}</span><span title="${tr('根据实验反馈更新 Harness 的记忆与策略','Use experimental feedback to update the harness’s memory and strategies')}">${icon('loop')}${tr('Harness 进化','Harness evolution')}</span>`;
 refreshFlow();
}
function refreshFlow(){
 const s=steps[step-1],m=s.methods[method],p=phase(step);
 const enabled=methodKeys(step);
 $$('#lanes [data-step]').forEach(b=>{
   b.setAttribute('aria-pressed',Number(b.dataset.step)===step?'true':'false');
   b.classList.toggle('done',flowPosition>Number(b.dataset.step));
 });
 $$('.lane').forEach((l,i)=>l.classList.toggle('current',p===i));
 $$('#phase-switch button').forEach((b,i)=>b.setAttribute('aria-pressed',p===i));
 $('feedback').classList.toggle('rs-on',flowPosition>=10 || (!flowPosition&&step===10));
 $('feedback').classList.toggle('me-on',flowPosition>=13 || (!flowPosition&&step===13));
 $('flow-play').innerHTML=icon(flowTimer?'pause':flowPosition===14?'restart':'play')+ (flowTimer?tr('暂停','Pause'):flowPosition===14?tr('重新播放','Play again'):flowPosition?tr('继续播放','Resume'):tr('播放工作流','Play workflow'));
 $('workflow').classList.toggle('animating',!!flowTimer);
 const send=[3,4,12].includes(step);
 $('inspector').className='inspector p'+p;
 $('inspector').innerHTML=`<div class="contract">
   <div class="spec-label"><span>STEP ${two(step)}</span><span>${esc(s.key)}</span></div>
   <h3>${stepName(s)}</h3><p>${en?s.descEn:s.description}</p>
   <div class="io"><span><small>${tr('步骤输入','Step input')}</small><code>${esc(s.input)}</code></span>${icon('right')}<span><small>${tr('步骤输出','Step output')}</small><code>${esc(s.output)}</code></span></div>
   </div>
   <div class="method">
    <div class="spec-label">${tr('方法与实现','Methods and implementation')}${s.composable?`<span>${tr('支持组合','Composable')}</span>`:''}</div>
    <div class="choices">${s.methods.map((choice,i)=>`<button data-method="${i}" title="${choice.name}" aria-pressed="${i===method}">${enabled.includes(choice.value)?'<span class="configured" aria-label="'+tr('已配置','Configured')+'">'+icon('check')+'</span>':''}${window.RSEMethods.label(choice,en)}</button>`).join('')}</div>
    <p>${en?m.noteEn:m.note}</p>
    <code class="assign">${s.key}: <b>${enabled.length>1&&enabled.includes(m.value)?'['+enabled.map(key=>key===m.value?'<mark>'+key+'</mark>':key).join(', ')+']':m.value}</b></code>
    <div class="associated"><small>${m.papers.length?tr('相关工作','Related work')+' · '+m.papers.join(' / '):!m.counted?tr('框架基础实现','Built into the framework'):''}</small>
    <div class="flow-targets">${m.counted?`<button id="find-method" class="plain">${tr('在方法库查看','View in library')}${icon('right')}</button>`:''}
    ${send?`<button id="apply" class="plain">${tr('用于配置','Apply to config')}${icon('right')}</button>`:''}</div></div>
   </div>`;
 if(send)$('apply').onclick=()=>applyMethod(step,method);
 if(m.counted)$('find-method').onclick=()=>{
   halt();flowPosition=0;refreshFlow();
   window.RSEMethods.showMethod(m.value);
   reveal(innerWidth<=760?document.querySelector('.mb-split'):$('method-browser'));
 };
}
function halt(){clearInterval(flowTimer);flowTimer=null}
function chooseStep(n,focus=false,index=firstMethod(n)){
 halt();flowPosition=0;step=n;method=index;refreshFlow();
 if(focus)document.querySelector('[data-step="'+n+'"]').focus({preventScroll:true});
}
function framework(){
 $('lanes').onclick=e=>{const b=e.target.closest('[data-step]');if(b)chooseStep(+b.dataset.step)};
 $('lanes').onkeydown=e=>{
   const b=e.target.closest('[data-step]');if(!b)return;
   const id=+b.dataset.step;
   const dest={ArrowDown:id+1,ArrowRight:id+1,ArrowUp:id-1,ArrowLeft:id-1,Home:1,End:13}[e.key];
   if(dest!=null){e.preventDefault();chooseStep(Math.min(13,Math.max(1,dest)),true)}
 };
 $('phase-switch').onclick=e=>{const b=e.target.closest('[data-phase]');if(b)chooseStep([1,6,11][+b.dataset.phase])};
 $('inspector').onclick=e=>{
   const b=e.target.closest('[data-method]');if(!b)return;
   halt();flowPosition=0;method=+b.dataset.method;refreshFlow();
   $('inspector').querySelector('[data-method="'+method+'"]').focus({preventScroll:true});
 };
 $('flow-reset').onclick=()=>chooseStep(1);
 $('flow-play').onclick=()=>{
   if(flowTimer){halt();refreshFlow();return}
   seek(seconds);
   if(flowPosition===0||flowPosition>=14){flowPosition=1;step=1;method=firstMethod(step)}
   flowTimer=setInterval(()=>{
     if(document.hidden)return;
     flowPosition++;
     if(flowPosition>13)halt();else {step=flowPosition;method=firstMethod(step)}
     refreshFlow();
   },1650);
   refreshFlow();
 };
}
// Build complete task files directly from validated templates.
function selectBox(id,title,options,help,stepNo){
 return `<div class="choice-field"><label for="${id}">${stepNo?`<span>STEP ${two(stepNo)}</span>`:icon('db')}${title}</label>
 <div class="select-wrap"><select id="${id}" aria-describedby="help-${id}">${options}</select>${icon('down')}</div>
 <small id="help-${id}">${help}</small></div>`;
}
const opt=(val,title,current)=>`<option value="${val}" ${val===current?'selected':''}>${esc(title)}</option>`;
function renderControls(){
 const t=config.tasks.find(t=>t.id===task);
 $('taskbar').innerHTML=config.tasks.map(item=>`<button data-task="${item.id}" aria-pressed="${item.id===task}">${item.name}</button>`).join('');
 $('controls').innerHTML=`<div class="scope">${icon('db')}<strong>${t.dataset}</strong><span>${t.metric}</span></div>`+
   config.controls(task,en?'en':'zh').map(c=>selectBox(c.key,c.label,c.options.map(o=>opt(o.value,o.label,values[c.key])).join(''),c.options.find(o=>o.value===values[c.key]).help,c.step)).join('');
}
function colorLine(line){
 if(line.startsWith('#'))return `<i>${esc(line)}</i>`;
 const [_,key,value]=line.match(/^([^:]+:)(.*)$/)||[];
 return key?`<b>${esc(key)}</b>${esc(value)}`:esc(line);
}
function refreshCode(highlight=''){
 configured=config.workflow(task,values);
 const def=config.defaults(task);
 const diff=Object.keys(def).filter(k=>values[k]!==def[k]);
 yaml=config.generate(task,values);
 const lines=yaml.trimEnd().split('\n');
 $('filename').textContent=config.filename(task);
 $('yaml').innerHTML=lines.map((line,i)=>{
   const key=line.split(':')[0].trim();
   const cls=[diff.includes(key)?'edited':'',key===highlight?'flash':''].join(' ');
   return `<span class="loc ${cls}"><span class="num" aria-hidden="true">${two(i+1)}</span><span>${colorLine(line)}</span></span>`;
 }).join('');
 const line=$('yaml').querySelector('.flash');
 $('yaml').scrollLeft=0;
 $('yaml').scrollTop=line ? Math.max(0,line.offsetTop-$('yaml').clientHeight/3) : 0;
 $('command').textContent=config.command(task);
 $('instruction').innerHTML=tr('下载后将文件放入仓库的 <code>configs/tasks/</code>。在仓库根目录执行这条命令，仅预览计划，不调用模型或启动训练。','Save the downloaded file in <code>configs/tasks/</code>. Run this command from the repository root to preview the plan without calling a model or starting training.');
 $('changed').textContent=diff.length?(diff.length+tr(' 项已调整',diff.length===1?' setting changed':' settings changed')):tr('默认方案','Task defaults');
 $('line-count').textContent=lines.length+tr(' 行',' lines');
 window.RSEGuide.sync();
}
function setOption(k,v){
 values[k]=v;
 const c=config.controls(task,en?'en':'zh').find(o=>o.key===k);
 $(k).value=v;$('help-'+k).textContent=c.options.find(o=>o.value===v).help;
 refreshCode(k);
 chooseStep(c.step);
}
async function copy(text){
 try{
  if(!navigator.clipboard)throw new Error();
  await navigator.clipboard.writeText(text);
 }catch{
   const input=document.createElement('textarea');input.value=text;input.style.cssText='position:fixed;top:0;left:-2000px';document.body.append(input);
   const prev=document.activeElement;
   input.select();let ok=false;
   try{ok=document.execCommand('copy')}catch{}
   input.remove();prev?.focus({preventScroll:true});
   if(!ok){
     const dlg=$('manual-copy');
     dlg.innerHTML=`<button class="close" aria-label="${tr('关闭','Close')}">${icon('close')}</button><h3>${tr('请复制下方内容','Copy the text below')}</h3><textarea readonly></textarea>`;
     const ta=dlg.querySelector('textarea');ta.value=text;
     dlg.querySelector('button').onclick=()=>dlg.close();dlg.showModal();ta.select();return;
   }
 }
 toast(tr('已复制到剪贴板','Copied to clipboard'));
}
function playground(){
 $('controls').onchange=e=>setOption(e.target.id,e.target.value);
 $('taskbar').onclick=e=>{
   const b=e.target.closest('[data-task]');
   if(!b||b.dataset.task===task)return;
   task=b.dataset.task;
   values=config.defaults(task);
   renderControls();refreshCode();chooseStep(step);
   $('taskbar').querySelector('[aria-pressed=true]').focus({preventScroll:true});
   toast(tr('已载入该任务的默认方法','Default methods loaded for this task'));
 };
 $('defaults').onclick=()=>{values=config.defaults(task);renderControls();refreshCode();chooseStep(step);toast(tr('已恢复任务默认值','Task defaults restored'))};
 $('copy-yaml').onclick=()=>copy(yaml);
 $('copy-command').onclick=()=>copy(config.command(task));
 $('download').onclick=()=>{
   const url=URL.createObjectURL(new Blob([yaml],{type:'text/yaml;charset=utf-8'})),a=document.createElement('a');
   a.href=url;a.download=config.filename(task);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 };
}
// Reuse the same selection and configuration state across the whole page.
function reveal(element,block='start'){
 element.scrollIntoView({behavior:motion.matches?'instant':'smooth',block});
}
function openStep(n,index){
 chooseStep(n,true,index);
 reveal(innerHeight<790 || innerWidth<=760 ? document.querySelector('[data-step="'+n+'"]') : $('workflow'));
}
function applyMethod(n,index){
 const s=steps[n-1], m=s.methods[index];
 setOption(s.key,m.value);
 $(s.key).focus({preventScroll:true});reveal($('playground'));
 toast(tr('已选用 ','Selected ')+window.RSEMethods.label(m,en));
}
function openResults(id){
 window.RSEBenchmark.showTask(id);
 reveal($('benchmark'));
}
function localize(){
 document.documentElement.lang=en?'en':'zh-CN';
 description.content=tr(chineseDescription,'OpenRSE is an open-source framework for building and evaluating recommender systems engineer agents. Connect your own recommender, combine or extend research methods, and use experimental feedback to improve both the model and the research strategy.');
 document.title=tr('OpenRSE · 推荐系统研究智能体','OpenRSE · Recommender Systems Engineer Agents');
 fixedText.forEach(([el,z,e])=>el.textContent=tr(z,e));
 $('language').innerHTML=icon('language')+tr('EN','中文');
 $('nav').setAttribute('aria-label',tr('主导航','Main navigation'));
 $('menu').setAttribute('aria-label',tr('导航菜单','Navigation menu'));
 label('language',tr('Switch to English','切换到中文'));
 label('prev',tr('上一幕','Previous scene'));label('next',tr('下一幕','Next scene'));updateRate();
 label('replay-again',tr('从头播放','Restart')); label('seek',tr('演示进度','Playback time'));
 $('taskbar').setAttribute('aria-label',tr('内置任务模板','Built-in task templates'));
 label('flow-reset',tr('返回第一步','Reset to step one'));
 label('copy-command',tr('复制命令','Copy command'));
 $('copy-yaml').innerHTML=icon('copy')+tr('复制','Copy');
 drawScene(true);progress();playButton();diagram();renderControls();refreshCode();
 const context={en,tr,esc,icon,two,steps,phases,phase,openStep,applyMethod,openResults,motion,copy,reveal,
   config:()=>({task,yaml,filename:config.filename(task),plan:config.command(task),name:taskName()})};
 window.RSEEvolution.render(context);
 window.RSEMethods.render(context);
 window.RSEBenchmark.render(context);
 window.RSEGuide.render(context);
 window.RSEPaper.render(context);
}
navigation();player();framework();playground();localize();
// Resolve numbered step links after the localized workflow has been rendered.
function followStepLink(){
 const code=location.hash==='#workflow' ? params.get('step') : /^#step-(\d{2})$/.exec(location.hash)?.[1];
 if(!/^\d{2}$/.test(code))return;
 const n=Number(code);
 if(n<1||n>steps.length)return;
 chooseStep(n);
 const target=innerWidth<=760 ? document.querySelector('#lanes [data-step="'+n+'"]') :
   innerHeight<790 ? $('inspector') : $('workflow');
 target.scrollIntoView({behavior:'instant',block:'start'});
}
window.addEventListener('hashchange',followStepLink);
// Let native fragment navigation complete before positioning the selected step.
if(location.hash==='#workflow'&&params.has('step')){
 window.addEventListener('pageshow',()=>setTimeout(followStepLink,0),{once:true});
}
followStepLink();
})();
