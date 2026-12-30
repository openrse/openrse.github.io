/* The five source files and the downloadable archive have one source of truth.
   Only the three toy predictions are computed by the browser. */
(() => {
  'use strict';
  const root=document.getElementById('guide-panel');
  const q=s=>root.querySelector(s);
  const files=window.RSEFiles;
  let ui, builtIn=false, step=0, file=0, recent=false, windows=false;
  const histories=[[0,1,0],[2,1,2],[1,1,2]], truth=[0,2,2];
  const rule='predictions = [h[-1] for h in histories]';
  function model(){
    const code=files.code['algorithm/recommend.py'];
    return !recent?code:code.replace('most frequent','most recent')
      .replace('from collections import Counter\n','')
      .replace(/^predictions = .+$/m,rule);
  }
  function forecast(){
    return histories.map(h=>recent?h[h.length-1]:h.reduce((a,b)=>
      h.filter(x=>x===b).length>h.filter(x=>x===a).length?b:a));
  }
  function stages(){
    const {tr,config}=ui, cfg=config();
    const python=windows?'python':'python3';
    const install=['git clone https://github.com/openrse/OpenRSE.git','cd OpenRSE',python+' -m venv .venv',
      windows?'.\\.venv\\Scripts\\Activate.ps1':'source .venv/bin/activate','python -m pip install -e .'].join('\n');
    const header=windows?'PowerShell':'Bash';
    const needsDocker=windows&&['onetrans','rankmixer'].includes(cfg.task);
    const prepare='python -m pip install -e ".[agent]"\npython -m pip install ".[tasks]"'+
      (needsDocker?'\ndocker build -t openrse-research:cu128 docker/research':'');
    const run=cfg.plan.replace(/ --plan$/,'')+(needsDocker?' --executor docker':'');
    const setup=[tr('安装 OpenRSE','Install OpenRSE'),
      tr('需要 Git 和 Python 3.10 或更高版本。已有仓库时，直接在仓库根目录从第 3 行开始。','You need Git and Python 3.10 or later. If you already have a local copy of the repository, start at line 3 in the repository root.'),
      [[header,install]]];
    if(builtIn)return [
      setup,
      [tr('保存任务配置','Save the task config'),
       tr(`下载配置器中当前的 ${cfg.name} 文件，放到仓库的 configs/tasks/ 下。每次修改上方选项，这里的 YAML 都会同步。`,
         `Download the current ${cfg.name} configuration and save it in the repository’s configs/tasks/ directory. The YAML shown here updates whenever you change the options above.`),
       [[cfg.filename,cfg.yaml]]],
      [tr('预览研究计划','Preview the research plan'),
       tr('在仓库根目录运行。检查任务、方法和执行后端，保留 --plan 即可避免下载任务数据、调用模型或启动训练。','Run this command from the repository root. Keep --plan to check the task, methods and execution backend without downloading task data, calling the model or starting training.'),
       [[header,cfg.plan]]],
      [tr('启动完整实验','Run the full experiment'),
       tr('完整实验会执行任务代码并调用付费模型。先按仓库说明配置模型服务、CUDA 版 PyTorch 和预算，再安装依赖。首次准备数据约需下载 942 MB。','A full run executes the task code and makes paid model calls. Follow the repository instructions to set up the model service, install PyTorch with CUDA support and set a budget. Then install the dependencies below. The initial data download is about 942 MB.')+
       (needsDocker?tr('本任务在原生 Windows 上需支持 GPU 的 Linux Docker。',' On native Windows, this task requires Docker with GPU support for Linux containers.'):''),
       [[tr('安装依赖','Install dependencies'),prepare],[tr('运行命令','Run command'),run]]]
    ];
    const registration=[
      tr('解压示例 ZIP，在同一虚拟环境中进入 openrse-starter 目录，运行下方命令安装任务适配器。','Extract the example ZIP. With the same virtual environment active, change to the openrse-starter directory and run the command below to install the task adapter.'),
      tr('入口 myrec 指向 myrec.py 中的 MyAdapter 类。更改入口后，请重新安装示例。','The myrec entry point refers to the MyAdapter class in myrec.py. Reinstall the example package if you change this entry point.'),
      tr('adapter 与注册名 myrec 一致。任务从 algorithm 目录读取算法，以 hit_at_1 评分。','The adapter field matches the registered name myrec. The task loads the algorithm from the algorithm directory and uses hit_at_1 as its metric.'),
      tr('MyAdapter 运行 recommend.py 生成预测，再将预测与固定目标比较。修改适配器后请重新安装。','MyAdapter runs recommend.py to generate predictions, then compares them with fixed targets. Reinstall the example package after editing the adapter.')
    ];
    return [
      setup,
      [tr('注册自定义任务','Register a custom task'),
       registration[file],
       [[header,'python -m pip install --no-deps .'],...['pyproject.toml','task.yaml','myrec.py'].map(n=>[n,files.code[n]])]],
      [tr('替换推荐算法','Replace the recommender'),
       tr('切换规则可预览预测和代码。示例 ZIP 始终使用「最常出现」，请将所选规则的代码保存到 algorithm/recommend.py。','Switch rules to preview the predictions and code. The example ZIP always uses “Most frequent”. Save the code for your chosen rule to algorithm/recommend.py.'),
       [['algorithm/recommend.py',model()]]],
      [tr('预览与评分','Preview and score'),
       (recent?tr('ZIP 默认使用「最常出现」，请先用「最近出现」的代码替换 algorithm/recommend.py。','The ZIP defaults to “Most frequent”. First replace the contents of algorithm/recommend.py with the code for “Most recent”. '):'')+
       tr('在示例目录预览实验计划，再用 CPU 运行基线评测。将本次运行的 final/metrics.json 与下方预期结果对照。','In the example directory, preview the experiment plan, then evaluate the baseline on the CPU. Compare this run’s final/metrics.json with the expected result below.'),
       [[header,'openrse run --config task.yaml --plan\nopenrse baseline --config task.yaml']]]
    ];
  }
  function example(editing){
    const {tr,icon}=ui, predictions=forecast();
    const hits=predictions.filter((p,i)=>p===truth[i]).length;
    const rules=[tr('最常出现','Most frequent'),tr('最近出现','Most recent')];
    return `<div class="gs-example">
      <div class="gs-example-controls">
       ${editing?`<div class="gs-toggle" role="group" aria-label="${tr('推荐规则','Recommendation rule')}">
        ${rules.map((s,i)=>`<button data-rule="${i}" aria-pressed="${+recent===i}">${s}</button>`).join('')}
       </div>`:`<strong>${tr('当前规则','Selected rule')} · ${rules[+recent]}</strong>`}
       <p>${tr('三条合成样本','Three synthetic examples')}</p>
      </div>
      <div class="gs-predictions">
       <div class="gs-record gs-legend"><span>${tr('交互历史','Item history')}</span><span>${tr('推荐','Pick')}</span><span>${tr('目标','Target')}</span><span>${tr('命中','Hit')}</span></div>
       ${predictions.map((p,i)=>`<div class="gs-record">
        <span>${histories[i].map(x=>`<i class="gs-i${x}">${x}</i>`).join('')}</span><span>${p}</span><span>${truth[i]}</span>
        <span class="${p===truth[i]?'gs-hit':'gs-miss'}" role="img" aria-label="${p===truth[i]?tr('命中','Hit'):tr('未命中','Miss')}">${icon(p===truth[i]?'check':'close')}</span></div>`).join('')}
      </div>
      <div class="gs-score" aria-live="polite"><small>${editing?'Hit@1':tr('预期 Hit@1','Expected Hit@1')}</small><strong>${(hits/truth.length).toFixed(4)}</strong><span>${hits} / ${truth.length} ${tr('命中','hits')}</span></div>
    </div>`;
  }
  function paint(code){
    const {esc}=ui;
    return code.trimEnd().split('\n').map((line,i)=>{
      const parts=line.split(/("[^"]*"|'[^']*'|#[^\n]*|\b(?:class|import|return|from|def|for|in|raise|if|else|not|and|True|None|python3?|openrse|git|source|cd)\b|--[a-z-]+|^[ ]*[a-z_]+:)/g);
      const body=parts.map((p,j)=>{
        const safe=esc(p);
        if(j%2===0)return safe;
        return p[0]==='#'?'<i>'+safe+'</i>':/^["']/.test(p)?'<em>'+safe+'</em>':'<b>'+safe+'</b>';
      }).join('');
      const marked=/^(predictions =|myrec =|class MyAdapter:|  adapter: myrec|  metric: hit_at_1)/.test(line);
      return `<span class="gs-loc${marked?' gs-picked':''}"><span aria-hidden="true">${i+1}</span><span>${body}</span></span>`;
    }).join('');
  }
  function draw(focus){
    const {tr,icon,two,config,copy}=ui, list=stages(), cfg=config();
    const [title,help,snippets]=list[step], [name,code]=snippets[file];
    const shell=name==='Bash'||name==='PowerShell'||(builtIn&&step===3);
    const tabs=snippets.map(([n],i)=>`<button data-gs-file="${i}" aria-pressed="${file===i}">${n}</button>`).join('');
    const action=!builtIn?`<a href="${files.starter}" class="pill hot" id="gs-download" download="openrse-starter.zip" aria-label="${tr('下载示例','Download example ZIP')}">${icon('download')}${tr('下载示例','Download ZIP')}</a>`:
      `<button class="pill hot" id="gs-yaml">${icon('download')}${tr('下载 YAML','Download YAML')}</button>`;
    root.innerHTML=`<div class="gs-head">
      <div class="gs-paths" role="group" aria-label="${tr('接入方式','Setup options')}">
        <button data-gs-path="0" aria-pressed="${!builtIn}">${icon('code')}${tr('自定义任务','Custom task')}</button>
        <button data-gs-path="1" aria-pressed="${builtIn}">${icon('sliders')}${tr('内置任务','Built-in task')}${builtIn?'<span>'+cfg.name+'</span>':''}</button>
      </div>${action}</div>
      <div class="gs-panel">
        <div class="gs-aside">
          <div class="gs-index" role="group" aria-label="${tr('接入步骤','Setup steps')}">
            ${list.map(([label],i)=>`<button data-gs-step="${i}" aria-pressed="${step===i}"><span>${two(i+1)}</span>${label}${icon('chev')}</button>`).join('')}
          </div>
          ${builtIn?`<button id="gs-edit" class="plain">${icon('sliders')}${tr('返回配置器','Back to configurator')}${icon('right')}</button>`:
          `<div class="gs-resource">${icon('check')}${tr('示例仅需 CPU，无需 API 密钥','CPU only · No API key required')}</div>`}
        </div>
        <div class="gs-detail">
          <h3>${title}</h3>
          <p>${help}</p>
          ${step===0?`<div class="gs-toggle" role="group" aria-label="${tr('选择终端','Choose a shell')}">
            <button data-gs-os="0" aria-pressed="${!windows}">macOS / Linux</button><button data-gs-os="1" aria-pressed="${windows}">Windows</button></div>`:''}
          ${!builtIn&&step===2?example(true):''}
          <div class="gs-terminal">
            <div class="gs-toolbar">${icon(shell?'terminal':'file')}
              ${snippets.length>1?`<div class="gs-files">${tabs}</div>`:`<span>${name}</span>`}
              <button class="plain" id="gs-copy">${icon('copy')}${tr('复制','Copy')}</button>
            </div>
            <pre id="gs-code" tabindex="0" aria-label="${name}">${paint(code)}</pre>
          </div>
          ${!builtIn&&step===3?example(false):''}
          <div class="gs-foot">
            ${builtIn&&step===3?`<a href="https://github.com/openrse/OpenRSE#readme" target="_blank" rel="noopener noreferrer">${tr('查看环境与费用说明','Environment setup and costs')}${icon('external')}</a>`:
              !builtIn&&step===3?`<span>${tr('预期停止原因','Expected stop reason')} · <code>baseline_only</code></span>`:
              !builtIn&&step===2?`<button class="plain" id="gs-save">${icon('download')}${tr('下载','Download')} recommend.py</button>`:'<span></span>'}
            <button id="gs-next" class="plain">${step===3?icon('restart')+tr('从头查看','Start over'):tr('下一步','Next step')+icon('right')}</button>
          </div>
        </div>
      </div>`;
    if(builtIn){
      q('#gs-yaml').onclick=()=>document.getElementById('download').click();
      q('#gs-edit').onclick=()=>ui.reveal(document.getElementById('playground'));
    }
    q('#gs-copy').onclick=()=>copy(code);
    if(q('#gs-save'))q('#gs-save').onclick=()=>{
      const a=document.createElement('a');
      a.download='recommend.py';a.href=URL.createObjectURL(new Blob([code],{type:'text/x-python;charset=utf-8'}));
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
    if(focus)q(focus)?.focus({preventScroll:true});
  }
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if(d.gsPath){builtIn=!!+d.gsPath;step=0;file=0}
    else if(d.gsStep){step=+d.gsStep;file=0}
    else if(d.gsFile)file=+d.gsFile;
    else if(d.gsOs)windows=!!+d.gsOs;
    else if(d.rule!=null && !builtIn && step===2)recent=!!+d.rule;
    else if(button.id==='gs-next'){step=(step+1)%4;file=0}
    else return;
    const attr=button.getAttributeNames().find(n=>n.startsWith('data-'));
    draw(attr?'['+attr+'="'+button.getAttribute(attr)+'"]':'#gs-next');
    if(button.id==='gs-next' && q('.gs-detail').getBoundingClientRect().top<65)ui.reveal(q('.gs-detail'));
  };
  function openGuide(useTemplate){
    builtIn=useTemplate;
    step=builtIn?1:0;
    file=0;
    draw('[data-gs-step="'+step+'"]');
    ui.reveal(document.getElementById('guide'));
  }
  document.getElementById('to-guide').onclick=()=>openGuide(true);
  document.getElementById('to-custom-guide').onclick=()=>openGuide(false);
  window.RSEGuide={
    render(ctx){ui=ctx;draw()},
    sync(){if(ui&&builtIn)draw()}
  };
})();
