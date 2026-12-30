/* Provisional metadata from the current manuscript. No venue, year or
   arXiv identifier has been supplied. Replace the byline and BibTeX together. */
(() => {
  'use strict';
  const files=window.RSEFiles;
  const title='OpenRSE: An Open Framework for Recommender Systems Engineer Agents';
  const byline='OpenRSE Authors', institution='OpenRSE Research Team';
  const bib=`@unpublished{openrse,
  title  = {{OpenRSE}: An Open Framework for Recommender Systems Engineer Agents},
  author = {{OpenRSE Authors}},
  note   = {Draft manuscript. Provisional byline.}
}`;
  const card=document.getElementById('paper-card'), dialog=document.getElementById('reader');
  const q=s=>document.getElementById(s);
  let ctx, page=0, zoom=false;
  function display(){
    const {tr,icon}=ctx;
    const names=[tr('摘要与研究流程','Abstract and research workflow'),tr('双循环与接口','Two loops and interfaces'),tr('两轮方法覆盖验证（早期手稿）','Two-round method coverage (earlier draft)')];
    const caption=names[page]||title;
    q('reader-count').textContent=(page+1)+' / '+files.pages.length;
    q('reader-sub').textContent=caption;
    q('reader-prev').disabled=page===0;
    q('reader-next').disabled=page===files.pages.length-1;
    const preview=q('reader-image');
    preview.src=files.pages[page];preview.alt=caption;
    q('reader-zoom').innerHTML=icon('zoom')+(zoom?tr('适应窗口','Fit'):tr('放大','Zoom'));
    q('reader-zoom').setAttribute('aria-label',zoom?tr('适应窗口','Fit to window'):tr('放大','Zoom in'));
    q('reader-zoom').setAttribute('aria-pressed',String(zoom));
    q('reader-sheet').classList.toggle('zoomed',zoom);
    q('reader-sheet').scrollTop=0;q('reader-sheet').scrollLeft=0;
  }
  function turn(delta){
    const next=page+delta;
    if(next>=0 && next<files.pages.length){page=next;display()}
  }
  function renderReader(){
    const {tr,icon}=ctx;
    dialog.innerHTML=`<div class="reader-top">
        <h3 id="reader-title">${tr('手稿节选','Manuscript excerpt')}<span id="reader-sub"></span></h3>
        <button id="reader-zoom" class="plain"></button>
        <a class="plain" href="${files.paper}" download="OpenRSE-excerpt.pdf" aria-label="${tr('下载节选 PDF','Download excerpt PDF')}">${icon('download')}PDF</a>
        <button id="reader-close" aria-label="${tr('关闭预览','Close preview')}">${icon('close')}</button>
      </div>
      <div id="reader-sheet" tabindex="0"><img id="reader-image" alt=""></div>
      <div class="reader-foot">
        <button id="reader-prev" class="plain" aria-label="${tr('上一页','Previous page')}">${icon('left')}${tr('上一页','Previous')}</button>
        <span id="reader-count" aria-live="polite"></span>
        <button id="reader-next" class="plain" aria-label="${tr('下一页','Next page')}">${tr('下一页','Next')}${icon('right')}</button>
      </div>`;
    q('reader-close').onclick=()=>dialog.close();
    q('reader-next').onclick=()=>turn(1);q('reader-prev').onclick=()=>turn(-1);
    q('reader-zoom').onclick=q('reader-image').onclick=()=>{zoom=!zoom;display()};
    display();
  }
  function open(){
    page=0;zoom=false;
    renderReader();
    dialog.showModal();
    q('reader-close').focus({preventScroll:true});
  }
  dialog.onkeydown=e=>{
    if(!zoom && ['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
    }
  };
  dialog.onclose=()=>dialog.replaceChildren();
  function render(ui){
    ctx=ui;
    const {tr,icon,esc,copy}=ui;
    const preview=tr('预览手稿节选','Preview manuscript excerpt');
    const intro=tr('论文介绍了如何用 OpenRSE 构建和扩展研究智能体，在相同条件下比较研究策略，并核查代码是否实现了预期改动。','The paper shows how to use OpenRSE to build and extend research agents, compare research strategies under the same conditions and verify that the code implements the intended changes.');
    card.innerHTML=`<button class="pub-cover" id="show-reader" aria-label="${preview}">
        <span class="pub-stack"><img loading="lazy" width="1152" height="1491" src="${files.pages[0]}" alt="${title}"></span>
        <span class="pub-eye">${icon('zoom')}${tr('英文节选 · '+files.pages.length+' 页','English excerpt · '+files.pages.length+' pages')}</span>
      </button>
      <div class="pub-article">
        <div class="pub-status">${tr('研究手稿','Research manuscript')}</div>
        <h3 lang="en">${title}</h3>
        <p class="pub-byline"><b>${byline}</b> <span>·</span> ${institution}</p>
        <p class="pub-intro">${intro}</p>
        <div class="pub-links">
          <button class="pill night" id="read-paper">${icon('file')}${preview}</button>
          <a class="pill" id="pdf-file" href="${files.paper}" download="OpenRSE-excerpt.pdf">${icon('download')}${tr('下载节选 PDF','Download excerpt PDF')}</a>
          <a class="plain" href="https://github.com/openrse/OpenRSE" target="_blank" rel="noopener noreferrer">${icon('github')}GitHub${icon('external')}</a>
        </div>
        <div class="pub-citation">
          <div class="pub-ref"><strong>BibTeX</strong><span>${tr('暂用引用','Provisional citation')}</span>
            <a href="data:application/x-bibtex;charset=utf-8,${encodeURIComponent(bib+'\n')}" download="openrse-draft.bib" id="save-bib" class="plain" aria-label="${tr('下载 BibTeX 引用','Download BibTeX citation')}">${icon('download')}.bib</a>
            <button id="copy-bib" class="plain">${icon('copy')}${tr('复制','Copy')}</button>
          </div>
          <pre id="pub-bib">${esc(bib)}</pre>
        </div>
        <p class="pub-note">${tr('署名和机构沿用当前手稿的暂定信息。正式引用请以定稿为准。','The authors and affiliation are provisional, as in the current manuscript. Please cite the final version when it is available.')}</p>
      </div>`;
    q('hero-paper').onclick=q('show-reader').onclick=q('read-paper').onclick=open;
    q('hero-paper').title=preview;
    q('copy-bib').onclick=()=>copy(bib);
    if(dialog.open)renderReader();
  }
  window.RSEPaper={render};
})();
