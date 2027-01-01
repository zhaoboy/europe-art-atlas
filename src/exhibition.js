import { studyWork, tourLabel } from './study-views.js?v=2';

const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad=n=>String(n).padStart(2,'0');
const byId=id=>document.getElementById(id);

let hallVisited=false;
export function openHall(tours, active, panel, enter, region='ITALIA'){
  const host=byId('panel');
  panel(`
    <div class="hall-heading">
      <small>ITINERARI　·　${region}</small>
      <h2 id="hall-title">专题旅程</h2>
    </div>
    <div class="collection-tools" hidden>
      <input type="search" aria-label="搜索专题" placeholder="搜作品、艺术家或细节">
      <select aria-label="按主题筛选"><option value="">全部主题</option></select>
    </div>
    <div class="portals"></div>
    <nav class="pages" aria-label="专题翻页" hidden></nav>
    <div class="doors" aria-hidden="true">${['left','right'].map(side=>`
       <div class="leaf ${side}"><div></div><div></div><i></i></div>`).join('')}</div>
    `,hallVisited?'hall returning':'hall');
  hallVisited=true;
  host.setAttribute('aria-labelledby','hall-title');
  const size=3;
  let page=Math.floor(Math.max(0,tours.indexOf(active))/size);
  const tools=host.querySelector('.collection-tools');
  const input=tools.querySelector('input');
  const theme=tools.querySelector('select');
  const portals=host.querySelector('.portals');
  const pager=host.querySelector('.pages');
  tools.hidden=tours.length<=size;
  for(const value of new Set(tours.map(t=>t.theme)))theme.add(new Option(value,value));
  const inscription=t=>t.view==='perspective'?'精读 · '+t.theme:t.theme;
  const indexes=tours.map(t=>[t.title,t.description,inscription(t),...t.items.flatMap(w=>[
    w.title,studyWork(t,w).title,w.artist,w.city,t.details?.[w.id]?.[0],t.cues[w.id],t.story?.passages[w.id],
    ...(t.studies?.[w.id]?.points||[]).flatMap(p=>p.slice(3))
  ])].join(' ').toLowerCase());
  function makeRoom(visible){
    const room=document.createElement('div');
    room.className='hall-page';
    room.innerHTML=visible.map(t=>`<button class="route" aria-pressed="${active===t}">
      <span class="arch">
        <img data-src="assets/works/${t.cover}.jpg" alt="">
        <span class="inscription">${inscription(t)}</span>
        <i>${t.roman}</i>
      </span>
      <strong>${t.title}</strong>
      <span class="synopsis">${t.description}</span>
      <span class="admit"><span>${active===t?'继续旅程':'进入专题'}</span>
        <span>${t.items.length} 件作品</span>${t.story?`<span>约 ${t.story.minutes} 分钟</span>`:''}</span>
    </button>`).join('');
    room.querySelectorAll('.route').forEach((button,i)=>{
      button.onclick=()=>choose(button,visible[i]);
    });
    return room;
  }

  // Keep every page in the same grid cell for a stable height, but only
  // request covers for the current page and its immediate neighbors.
  function prepare(room){
    if(!room)return;
    return Promise.all([...room.querySelectorAll('img')].map(img=>{
      if(!img.hasAttribute('src'))img.src=img.dataset.src;
      return img.decode().catch(()=>{});
    }));
  }
  function display(index){
    page=index;
    [...portals.children].forEach((room,i)=>{
      room.inert=i!==index;
      room.dataset.position=i===index?'current':i<index?'before':'after';
    });
    [...pager.children].forEach((button,i)=>{
      button.setAttribute('aria-current',i===index?'page':'false');
    });
    prepare(portals.children[index-1]);
    prepare(portals.children[index+1]);
  }
  let request=0;
  async function turn(index){
    const token=++request;
    if(page===index)return;
    await prepare(portals.children[index]);
    if(token!==request||!host.open||!portals.isConnected||pager.inert)return;
    display(index);
  }
  function render(){
    request++;
    const query=input.value.trim().toLowerCase();
    const matches=tours.filter((t,i)=>(!theme.value||theme.value===t.theme)&&indexes[i].includes(query));
    const pages=Math.ceil(matches.length/size);
    page=Math.max(0,Math.min(page,pages-1));
    pager.hidden=pages<=1;
    portals.replaceChildren();
    pager.replaceChildren();
    if(!pages){
      portals.innerHTML='<p>没有匹配的专题，请更换关键词或主题。</p>';
      return;
    }
    for(let i=0;i<pages;i++){
      const visible=matches.slice(i*size,(i+1)*size);
      portals.append(makeRoom(visible));
      const button=document.createElement('button');
      button.setAttribute('aria-label',`第 ${i+1} 页，共 ${pages} 页`);
      button.title=visible.map(t=>t.title).join(' · ');
      button.onclick=()=>turn(i);
      pager.append(button);
    }
    prepare(portals.children[page]);
    display(page);
  }
  pager.onkeydown=event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const target=event.key==='ArrowLeft'?event.target.previousElementSibling:event.target.nextElementSibling;
    target?.focus();
    target?.click();
  };
  input.oninput=theme.onchange=()=>{page=0;render()};
  render();
  async function choose(button,tour){
      if(host.classList.contains('entering'))return;
      tools.inert=pager.inert=true;
      button.classList.add('chosen');
      host.classList.add('entering');
      if(motion()){
        const transition=host.querySelector('.portals').animate(
          [{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.06)'}],
          {duration:320,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
        await transition.finished.catch(()=>{});
      }
      if(!host.open||!button.isConnected)return;
      enter(tour);
  }
}

export function updateExhibition(tour,work,index,select,exit,showMap,panel,chapter){
  const body=document.body;
  const banner=byId('exhibit-title');
  const steps=byId('exhibit-steps');
  body.classList.toggle('exhibiting',!!tour);
  const studying=!!tour&&!showMap;
  body.classList.toggle('studying',studying);
  body.dataset.study=studying?tour.view||'single':'';
  const switcher=byId('view-mode');
  switcher.hidden=!tour;
  switcher.textContent=showMap?'返回展览':'查看地图';
  if(!tour){
    banner.replaceChildren();
    steps.replaceChildren();
    return;
  }
  const {items,title,roman,singleCity}=tour;
  const cue=tour.cues[work.id];
  const plates=items.map(item=>studyWork(tour,item));
  if(banner.dataset.slug!==tour.slug||!banner.childElementCount){
    banner.dataset.slug=tour.slug;
    banner.innerHTML=`
      <div class="tour-heading">
        <button id="return-atlas">← 返回全图</button>
        <strong>${title}</strong>
      </div>
      <nav aria-label="切换专题作品">
        <button id="piece-prev" aria-label="上一件作品">‹</button>
        <button id="piece-index" aria-label="打开专题作品列表"></button>
        <button id="piece-next" aria-label="下一件作品">›</button>
      </nav>
      <i></i>`;
  }
  byId('return-atlas').onclick=exit;
  const prev=byId('piece-prev'),nextPiece=byId('piece-next');
  const opening=tour.story&&index===0;
  const ending=tour.story&&index===items.length-1;
  prev.disabled=!opening&&index===0;
  nextPiece.disabled=!ending&&index===items.length-1;
  prev.onclick=()=>opening?chapter(false):select(items[index-1]);
  nextPiece.onclick=()=>ending?chapter(true):select(items[index+1]);
  prev.title=opening?'回看序章':index?'上一件 · '+tourLabel(tour,plates[index-1]):'已是第一件';
  nextPiece.title=ending?'进入终章':nextPiece.disabled?'已是最后一件':'下一件 · '+tourLabel(tour,plates[index+1]);
  prev.setAttribute('aria-label',opening?'回看序章':'上一件作品');
  nextPiece.setAttribute('aria-label',ending?'进入终章':'下一件作品');
  const progress=byId('piece-index');
  progress.textContent=pad(index+1)+' / '+pad(items.length)+' ⌄';
  progress.title='查看本专题全部作品';
  banner.querySelector('i').style.width=100*(index+1)/items.length+'%';
  progress.onclick=()=>{
    panel(`<small>专题旅程　${roman}　·　${items.length} 件作品</small><h2 id="piece-heading">${title}</h2>
      ${plates.map((item,i)=>`<button class="choice" aria-current="${item.id===work.id?'step':'false'}">
        <em>${pad(i+1)}</em><img src="${item.file||'assets/works/'+item.id+'.jpg'}" alt="">
        <span><strong>${item.title}</strong><small>${item.artist} · ${item.city} · ${item.date}</small></span>
        <b>${item===work?'当前':'→'}</b></button>`).join('')}`,'piece-list');
    const host=byId('panel');
    host.setAttribute('aria-labelledby','piece-heading');
    host.querySelectorAll('.choice').forEach((b,i)=>b.onclick=()=>select(items[i]));
    host.querySelector('[aria-current=step]').scrollIntoView({block:'nearest'});
  };
  byId('tour-cue').textContent=cue;
  const previous=items[index-1], next=items[index+1];
  const label=w=>singleCity&&w.artist!==work.artist?w.artist:tourLabel(tour,studyWork(tour,w));
  steps.innerHTML=`<button id="back-work">${previous?'←　'+label(previous):opening?'←　回看序章':'←　专题展厅'}</button>
    <span>${work.city}　·　${work.date}</span>
    <button id="forward-work">${next?label(next)+'　→':ending?'终章 · 对照欣赏　→':'返回展厅　→'}</button>`;
  byId('back-work').onclick=()=>previous||opening?prev.click():byId('tour').click();
  byId('forward-work').onclick=()=>next||ending?nextPiece.click():byId('tour').click();
}

// Bookends sit outside the numbered works so links and map stops stay stable.
export function openChapter(tour,ending,panel,nextTour,enter){
  const {story,items}=tour;
  const first=studyWork(tour,items[0]);
  const pair=story.pair.map(([id,hint])=>({...items.find(w=>w.id===id),hint}));
  const content=ending?`
    <small>终章　/　${tour.title}</small>
    <h2 id="chapter-title">${story.question}</h2>
    <p>${story.prompt}</p>
    <div class="chapter-pair">${pair.map(w=>`
      <figure>
        <img src="assets/works/${w.id}.jpg" alt="${w.artist}《${w.title}》">
        <figcaption>${w.artist}《${w.title}》　·　${w.city}　${w.date}</figcaption>
        <p hidden>${w.hint}</p>
      </figure>`).join('')}</div>
    <button class="chapter-hint" aria-expanded="false">展开看画提示 ＋</button>
    <p class="takeaway" hidden>${story.takeaway}</p>
    ${story.continueTo?`<nav class="continuations" aria-label="跨篇延伸阅读">${story.continueTo.map(([id,label])=>
      `<a href="?work=${id}">${label} →</a>`).join('')}</nav>`:''}
    <div class="chapter-actions">
      <button data-replay>从头再看</button>
      <button class="chapter-go">下一站 · ${nextTour.title} →</button>
    </div>`:`
    <img class="chapter-cover" src="${first.file||'assets/works/'+first.id+'.jpg'}" alt="${first.title}">
    <div class="chapter-copy">
      <small>序章　/　${tour.title}　·　${items.length} 件作品　约 ${story.minutes} 分钟</small>
      <h2 id="chapter-title">${story.opening}</h2>
      <p>${story.intro}</p>
      <p class="chapter-tip">${story.tip||'先看全景，点画面上的数字看细节，再打开「构图线」验证你的观察。'}</p>
      <button class="chapter-go">从《${first.title}》出发 →</button>
    </div>`;
  panel(content,ending?'chapter ending':'chapter opening');
  const host=byId('panel');
  host.setAttribute('aria-labelledby','chapter-title');
  host.querySelector('.chapter-go').onclick=()=>ending?enter(nextTour):host.close();
  if(!ending)return;
  host.querySelector('[data-replay]').onclick=()=>enter(tour);
  const hint=host.querySelector('.chapter-hint');
  hint.onclick=()=>{
    const expand=hint.getAttribute('aria-expanded')==='false';
    hint.setAttribute('aria-expanded',expand);
    hint.textContent=expand?'收起看画提示 −':'展开看画提示 ＋';
    host.querySelectorAll('figure p,.takeaway').forEach(el=>el.hidden=!expand);
    if(expand)host.querySelector('.chapter-pair').scrollIntoView({block:'nearest'});
  };
}
