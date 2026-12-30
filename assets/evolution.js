/* Model selection and updates to the research harness use feedback from the same experiments. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const compact=matchMedia('(max-width: 700px)');
  const board=$('evo-board');
  let ui, node=-1, inView=!('IntersectionObserver' in window);
  let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const centers=['#268269','#d45920'];

  // Both lobes meet at the same tangent. The second lobe runs in the
  // opposite direction, carrying a memory back to the proposal phase.
  function orbit(mobile){
    const [w,h]=mobile?[360,490]:[1000,344];
    function line(i){
      if(mobile)return 'M180 245 C111 207 '+(54-i)+' 193 '+(54-i)+' 126 C'+(54-i)+' 72 113 '+(36-i)+' 180 '+(36-i)+
        ' S'+(306+i)+' 72 '+(306+i)+' 126 C'+(306+i)+' 193 249 207 180 245';
      return 'M500 172 C394 '+(105-i)+' 344 '+(48-i)+' 231 '+(48-i)+' C132 '+(48-i)+' '+(78-i)+' 105 '+(78-i)+
        ' 172 C'+(78-i)+' 239 132 '+(296+i)+' 231 '+(296+i)+' C344 '+(296+i)+' 394 '+(239+i)+' 500 172';
    }
    const reverse=mobile?'rotate(180 180 245)':'translate(1000 0) scale(-1 1)';
    return `<svg class="evo-orbits" viewBox="0 0 ${w} ${h}" aria-hidden="true" preserveAspectRatio="none">
      ${centers.map((color,k)=>{
        const arrows=mobile?[[89,64,-37],[271,64,37]]:[[124,83,143],[124,261,37],[401,105,-143]];
        const arrow=arrows.map(([x,y,a])=>`<path d="M-4 -5L3 0L-4 5" transform="translate(${x} ${y}) rotate(${a})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        const strands=Array.from({length:17},(_,i)=>`<path d="${line((i-8)*(mobile?1.45:2.1))}" opacity="${.12+.18*Math.sin(i/16*Math.PI)}" stroke-width="0.8"/>`).join('');
        const pulse=[0,1].map(()=>`<g class="evo-light">
          <circle r="12" opacity=".11"/><circle r="7" opacity=".19"/><circle r="4.2" stroke="white" stroke-width="1.6"/>
        </g>`).join('');
        return `<g transform="${k?reverse:''}" stroke="${color}" fill="none">
          <path fill="${color}" opacity=".034" d="${line(0)}" stroke="none"/>
          ${strands}<path class="evo-guide" d="${line(0)}" stroke-width="1.2" stroke-opacity=".72"/>
          ${arrow}<g class="evo-pulses" fill="${color}" stroke="none">${pulse}</g></g>`;
      }).join('')}
    </svg>`;
  }

  function coreArt(k){
    const plates=[2,1,0].map(i=>`<g transform="translate(0 ${i*10})">
      <path d="M10 27v5l46 21 46-21v-5" stroke="#246c59" fill="${['#5eb59c','#8ac9b1','#c2e3d2'][i]}"/>
      <path d="M56 48v5l46-21v-5Z" fill="#267861" opacity=".38"/>
      <path d="M10 27 56 6l46 21-46 21Z" stroke="#246c59" fill="url(#evo-glass)"/></g>`).join('');
    const net=[[34,27],[56,17],[56,37],[78,27],[56,27]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===4?4:2.6}" fill="#277f65" stroke="#fff"/>`).join('');
    const model=`<defs><linearGradient id="evo-glass" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#effdf1"/><stop offset="1" stop-color="#83d4b7"/></linearGradient></defs>
      ${plates}<path stroke="#28876d" fill="none" d="M34 27l22-10 22 10-22 10Z M34 27h44M56 17v20"/>${net}`;
    const memory=`<g stroke="#b34419" stroke-width="1.45" stroke-linecap="round">
      <path fill="#ea814b" d="M16 29 60 8l34 16 2 30-44 21-36-17Z"/>
      <path fill="#fff0d9" d="M21 42l72-14v24L52 71 21 56Z"/>
      <path fill="none" opacity=".62" d="M55 64l38-18M55 58l38-18M55 52l38-18"/>
      <path fill="#f9a56d" d="M16 29v27q0 4 4 6l32 14v-31Z"/>
      <path fill="#ffce99" d="M16 29 60 8l36 16-44 21Z"/>
      <path fill="#fff3df" d="m29 27 27-13 20 9-27 13Z"/>
      <path fill="none" d="m40 27 17-8m-10 11 12-6"/>
      <path d="M22 36v20l24 11" fill="none" stroke="#ffdbb1" stroke-width="2"/>
      <path fill="#cf501e" d="m70 57 10-5v19l-5-2-5 7Z"/>
      <path fill="#ffbd76" d="M88 1q0 11 11 12-11 1-11 12-1-11-11-12Q87 12 88 1Z"/></g>`;
    return `<svg class="evo-symbol" viewBox="0 0 112 80" fill="none" aria-hidden="true" stroke-width="1.35" stroke-linejoin="round">${k?memory:model}</svg>`;
  }
  // Each stop links to a workflow step, using the method in the current task.
  function stops(){
    const {tr}=ui;
    return [
      [3,'compass',tr('提出方案','Propose a change'),tr('Agent 结合研究目标和 Harness 中积累的经验，提出可以通过实验检验的模型改进方案。','The agent uses the research goal and past experience stored in the harness to propose a model improvement it can test.')],
      [7,'code',tr('执行实验','Experiment'),tr('按计划实现改动并运行实验，检查实际行为是否符合预期。','The agent implements the planned change, runs the experiment and checks whether the model behaves as expected.')],
      [10,'chart',tr('评测与分析','Evaluate and analyze'),tr('在相同条件下比较候选方案与当前基线。只有正式验证指标的提升超过预设阈值，候选方案才会成为下一轮基线。','The agent compares the candidate with the current baseline under identical conditions. The candidate becomes the next baseline only if its validation score improves by more than the preset threshold.')],
      [11,'db',tr('收集反馈','Collect feedback'),tr('从评测结果和执行记录中选出有助于判断方案是否有效的证据。','The agent selects evidence from evaluation results and run logs to assess whether the proposed change worked.')],
      [12,'spark',tr('提炼经验','Distill lessons'),tr('分析哪些改动带来了提升，哪些尝试没有奏效，提炼可复用的经验。','The agent identifies which changes improved performance and which failed, then distills lessons for future experiments.')],
      [13,'loop',tr('调整策略','Adapt the strategy'),tr('即使沿用当前模型，Agent 也能在固定的工作流中更新 Harness 的记忆、研究规则或筛选策略，指导下一轮实验。','Even if the agent keeps the current model, it can update the harness’s memory, research rules or selection policy to guide the next round. The workflow stays fixed.')]
    ];
  }
  function update(){
    const {tr,icon,openStep}=ui, info=$('evo-detail');
    const buttons=board.querySelectorAll('[data-orbit]');
    buttons.forEach((button,i)=>button.setAttribute('aria-expanded',String(i===node)));
    if(node<0){info.replaceChildren();return}
    const [step,,title,description]=stops()[node];
    info.innerHTML=`<strong>${title}</strong><p>${description}</p>
      <button id="evo-step" class="plain">${tr('查看工作流','View in workflow')}${icon('right')}</button>
      <button id="evo-close" aria-label="${tr('收起说明','Close details')}">${icon('close')}</button>`;
    $('evo-step').onclick=()=>openStep(step);
    $('evo-close').onclick=()=>{
      const button=buttons[node];
      node=-1;
      update();
      button.focus({preventScroll:true});
    };
  }
  // Use the geometry of the rendered paths on both screen orientations.
  // A paused or background page keeps the same static illustration.
  let paths=[], animation=0, last=0, position=.065;
  function particles(){
    for(const {path,length,lights} of paths){
      lights.forEach((light,i)=>{
        const p=path.getPointAtLength(((position+i*.5)%1)*length);
        light.setAttribute('transform','translate('+p.x+' '+p.y+')');
      });
    }
  }
  function tick(now){
    if(last)position=(position+Math.min(80,now-last)/7100)%1;
    last=now;
    particles();
    animation=requestAnimationFrame(tick);
  }
  function sync(){
    if(!ui)return;
    const {icon,tr}=ui;
    cancelAnimationFrame(animation);last=0;
    if(enabled && inView && !document.hidden)animation=requestAnimationFrame(tick);
    const control=$('evo-motion');
    control.innerHTML=icon(enabled?'pause':'play')+ (enabled?tr('暂停动效','Pause animation'):tr('播放动效','Play animation'));
    board.classList.toggle('evo-paused',!enabled || !inView || document.hidden);
  }
  function render(ctx){
    ui=ctx;
    const {tr,icon}=ctx;
    const compactLabels=['Propose','Experiment','Evaluate','Feedback','Distill lessons','Adapt'];
    board.innerHTML=`<div class="evo-scene">
        ${orbit(compact.matches)}
        <div class="evo-core evo-model">${coreArt(0)}<h3>${tr('推荐模型','Recommender')}</h3><span>${tr('验证改动，择优保留','Test changes, keep the best')}</span></div>
        <div class="evo-core evo-agent">${coreArt(1)}<h3>Harness</h3><span>${tr('积累经验，调整策略','Learn from trials, refine the strategy')}</span></div>
        ${stops().map(([,i,label],k)=>`<button class="evo-stop" data-orbit="${k}" aria-controls="evo-detail" aria-label="${label}">${icon(i)}${ui.en && compact.matches?compactLabels[k]:label}</button>`).join('')}
      </div>
      <div id="evo-detail" aria-live="polite"></div>`;
    board.onclick=e=>{
      const button=e.target.closest('[data-orbit]');
      if(!button)return;
      const next=Number(button.dataset.orbit);
      node=node===next?-1:next;
      update();
      if(node>=0 && $('evo-detail').getBoundingClientRect().bottom>innerHeight){
        $('evo-detail').scrollIntoView({block:'nearest',behavior:ui.motion.matches?'instant':'smooth'});
      }
    };
    board.onkeydown=e=>{
      if(e.key==='Escape' && node>=0)$('evo-close').click();
    };
    $('evo-motion').onclick=()=>{enabled=!enabled;sync()};
    paths=Array.from(board.querySelectorAll('.evo-guide'),path=>({
      path,length:path.getTotalLength(),lights:Array.from(path.parentNode.querySelectorAll('.evo-light'))
    }));
    particles();update();sync();
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;sync();
  }).observe(board);
  document.addEventListener('visibilitychange',sync);
  compact.addEventListener('change',()=>{if(ui)render(ui)});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){enabled=false;sync()}});
  window.RSEEvolution={render};
})();
