import { buildings } from './studies.js';

const src = work => 'assets/works/'+work.id+'.jpg';
const numbered = i => String(i+1).padStart(2,'0');

// The chapel photograph still accompanies the atlas entry. In this tour the
// first plate shows a specific scene from that cycle, with its own credit.
export function studyWork(tour, work) {
  const detail = tour?.view==='perspective' && tour.studies[work.id];
  if(!detail?.file)return work;
  return {...work, title:detail.title, file:detail.file, photo:detail.source,
    credit:work.artist, license:'Public domain'};
}

function heading(label, cue){
  return `<div class="study-heading"><small>${label}</small><h2>${cue}</h2></div>`;
}

// Keep a focal point centred where possible; clamp near each edge so that
// no portion of the zoomed viewport is uncovered.
function shift(point, scale){
  return Math.max(100-scale*100, Math.min(0,50-point*scale));
}

function perspective(stage,tour,work,open,swipe,state){
  const study=tour.studies[work.id];
  const plate=studyWork(tour,work);
  const url=plate.file||src(work);
  const cue=tour.cues[work.id];
  stage.innerHTML=heading((tour.theme)+'　/　'+study.name,cue)+`
    <button class="mark-switch" aria-pressed="true">隐藏标记</button>
    <div class="easel">
      <div class="art-frame">
        <div class="art-clip">
          <div class="plane">
            <img src="${url}" alt="${plate.title}" draggable="false">
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="${study.guide}" pathLength="1" vector-effect="non-scaling-stroke"/>
            </svg>
          </div>
          ${study.points.map(([x,y],i)=>`<button class="pinpoint" style="left:${x}%;top:${y}%"
            aria-label="观察${study.points[i][3]}">${i+1}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="inspection">
      <button class="whole" aria-pressed="true">全景</button>
      ${study.points.map(point=>`<button aria-pressed="false">${point[3]}</button>`).join('')}
      <button class="guides" aria-pressed="false" title="显示或隐藏构图示意线">
        <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 3h16v14H2zM2 3l16 14M2 17 18 3M2 10h16"/></svg>构图线
      </button>
    </div>`;

  const frame=stage.querySelector('.art-frame');
  const picture=frame.querySelector('img');
  const fit=()=>{
    if(picture.naturalWidth)frame.style.setProperty('--ratio',picture.naturalWidth/picture.naturalHeight);
  };
  picture.onload=fit;
  fit();
  const plane=frame.querySelector('.plane');
  const hotspots=frame.querySelectorAll('.pinpoint');
  const markerButton=stage.querySelector('.mark-switch');
  function renderMarkers(){
    const hidden=state.point>=0||state.hidePins;
    hotspots.forEach(b=>b.hidden=!!hidden);
    markerButton.hidden=state.point>=0;
    markerButton.setAttribute('aria-pressed',String(!state.hidePins));
    markerButton.textContent=state.hidePins?'显示标记':'隐藏标记';
  }
  markerButton.onclick=()=>{
    state.hidePins=!state.hidePins;
    renderMarkers();
  };
  renderMarkers();
  const bar=stage.querySelector('.inspection');
  const guides=bar.querySelector('.guides');
  const buttons=bar.querySelectorAll('button:not(.guides)');
  const notes=document.querySelector('.study-notes');
  notes.innerHTML=study.points.map(([x,y,,label,text],i)=>`
    <button class="note-point" aria-pressed="false">
      <span class="detail-crop" style="--x:${x}%;--y:${y}%"><img src="${url}" alt=""></span>
      <span><strong><i>${numbered(i)}</i> ${label}</strong>${text}</span>
    </button>`).join('');
  const details=notes.querySelectorAll('button');
  function showPoint(selected){
    state.point=selected;
    renderMarkers();
    const [x,y,scale]=study.points[selected]||[50,50,1];
    plane.style.transform=`translate(${shift(x,scale)}%,${shift(y,scale)}%) scale(${scale})`;
    frame.classList.toggle('enlarged',selected!==-1);
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',j===selected+1));
    details.forEach((button,j)=>button.setAttribute('aria-pressed',j===selected));
    stage.querySelector('h2').textContent=selected===-1?cue:study.points[selected][4].split('。')[0]+'。';
  }
  const inspect=i=>showPoint(i===state.point?-1:i);
  buttons.forEach((b,i)=>b.onclick=()=>inspect(i-1));
  details.forEach((b,i)=>b.onclick=()=>inspect(i));
  hotspots.forEach((b,i)=>b.onclick=()=>{
    inspect(i);
    buttons[i+1].focus({preventScroll:true});
  });
  guides.onclick=()=>{
    const enabled=frame.classList.toggle('show-guides');
    state.guides=enabled;
    guides.setAttribute('aria-pressed',enabled);
  };
  if(state.point>=0)showPoint(state.point);
  if(state.guides)guides.click();
  plane.onclick=()=>state.point>=0?inspect(-1):open([work]);
  swipe(plane);
}

function architecture(stage,tour,work,select,open,state){
  const current=buildings[work.id];
  const partners=tour.items.filter(item=>item!==work);
  const examples=partners.map(item=>buildings[item.id]);
  stage.innerHTML=heading('ARCHITETTURA　/　'+current.form,tour.cues[work.id])+`
    <div class="facades"></div>
    <nav class="pair-options" aria-label="选择对照建筑">
      <span>对照</span>${examples.map(item=>`<button>${item.name}</button>`).join('')}
    </nav>`;
  const wall=stage.querySelector('.facades');
  const options=stage.querySelectorAll('.pair-options button');
  const notes=document.querySelector('.study-notes');
  function compare(partner){
    state.partner=partner.id;
    const pair=[work,partner];
    const ref=buildings[partner.id];
    options.forEach((b,i)=>b.setAttribute('aria-pressed',partners[i]===partner));
    wall.innerHTML=pair.map((item,i)=>{
      const building=buildings[item.id];
      return `<button class="facade" aria-label="${i?'切换到':'放大'}${building.name}">
        <span class="stone-window"><img src="${src(item)}" style="object-position:${building.position}" alt="${item.title}">
          <span>${item.city} · ${item.date}</span></span>
        <strong>${building.name}${i?' ↗':''}</strong><small>${building.form}</small>
      </button>`;
    }).join('');
    wall.firstElementChild.onclick=()=>open([work]);
    wall.lastElementChild.onclick=()=>select(partner);
    notes.innerHTML=`<div class="pair-note"><strong>对照 · ${ref.name}</strong>
      <p>${ref.detail}</p><button>并看两张全图 ↗</button></div>`;
    notes.querySelector('button').onclick=()=>open(pair);
  }
  options.forEach((b,i)=>b.onclick=()=>compare(partners[i]));
  compare(partners.find(item=>item.id===(state.partner||current.pair))||partners[0]);
}

function triptych(stage,tour,work,select,open){
  // The three complete figures stay together. The facing page follows the cue.
  const crop=tour.details?.[work.id];
  if(crop){
    const [label,focus]=crop;
    const detail=document.getElementById('art');
    detail.classList.add('detail-plate');
    detail.style.setProperty('--focus',focus);
    detail.insertAdjacentHTML('beforeend',`<small>局部 · ${label}</small>`);
  }
  stage.innerHTML=heading('FIRENZE　/　佛罗伦萨',tour.cues[work.id])+`
    <div class="sculptures">${tour.items.map(item=>`<button aria-pressed="${item===work}">
      <img src="${src(item)}" alt="${item.title}">
      <strong>${item.artist}</strong><small>${item.date}</small>
    </button>`).join('')}</div>`;
  stage.querySelectorAll('button').forEach((b,i)=>{
    b.onclick=()=>tour.items[i]===work?open([work]):select(tour.items[i]);
  });
}

export function renderStudy(tour,work,select,open,swipe,state){
  const stage=document.getElementById('exhibit-stage');
  if(!tour){
    stage.replaceChildren();
    return;
  }
  if(tour.view==='perspective')perspective(stage,tour,work,open,swipe,state);
  else if(tour.view==='dialogue')dialogue(stage,tour,work,open,state);
  else if(tour.view==='architecture')architecture(stage,tour,work,select,open,state);
  else if(tour.view==='triptych')triptych(stage,tour,work,select,open);
  else {
    stage.innerHTML=heading(tour.theme,tour.cues[work.id])+
      `<button class="single-plate"><img src="${src(work)}" alt="${work.title}"></button>`;
    stage.querySelector('button').onclick=()=>open([work]);
  }
}

// Two artists may paint the same subject in the same place and year.
export function tourLabel(tour,work){
  const duplicate=tour.items.some(item=>item.title===work.title&&item.artist!==work.artist);
  return duplicate?work.artist+'《'+work.title+'》':work.title;
}

function dialogue(stage,tour,work,open,state){
  const others=tour.items.filter(item=>item!==work);
  const notes=document.querySelector('.study-notes');
  stage.innerHTML=heading(tour.theme+'　/　双图对读',tour.cues[work.id])+`
    <div class="conversation"></div>
    <nav class="companions" aria-label="更换右图">
      换右图 ${others.map(item=>`<button title="${tourLabel(tour,item)}"><img src="${src(item)}" alt="${tourLabel(tour,item)}"></button>`).join('')}
      <button class="both">并看大图 ↗</button>
    </nav>`;
  const buttons=stage.querySelectorAll('.companions button:not(.both)');
  const wall=stage.querySelector('.conversation');
  function choose(partner){
    state.partner=partner.id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',others[i]===partner));
    const pair=[work,partner];
    wall.innerHTML=pair.map(item=>`<button>
      <img src="${src(item)}" alt="">
      <strong>${tourLabel(tour,item)}</strong><span>${item.city} · ${item.date}</span>
    </button>`).join('');
    wall.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>open([pair[i]]));
    stage.querySelector('.both').onclick=()=>open(pair);
    notes.innerHTML=`<details><summary>对读提示 · ${tourLabel(tour,partner)}</summary>
      <strong>${tour.cues[partner.id]}</strong><p>${tour.story.passages[partner.id]}</p></details>`;
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(others[i]));
  const index=tour.items.indexOf(work);
  choose(others.find(w=>w.id===state.partner)||tour.items[index-1]||others[0]);
}
