import { openPeriodIndex } from './period-index.js';
import { yearLabel, yearRange } from './dates.js';
import { openConnections } from './connections.js';
import { arrangeCities } from './map/city-labels.js';
import { chronology, nearbyStory, openHistory } from './history.js';
import { createViewer } from './viewer.js';
import { createCatalog } from './catalog.js';
import { renderStudy, studyWork } from './study-views.js';
import { openHall, openChapter, updateExhibition } from './exhibition.js?v=3';
import { itinerary, createJourneyLayer, renderStops } from './map-journey.js';
import { openProfile } from './profiles.js';
import { createTerrainLayer } from './map/terrain.js';
import { createWaterLayer } from './map/water.js';
import { origins, artists } from './guide.js';

import { loadEdition, chooseEdition, chronologicalEditions, italy } from './edition.js';

let edition=chooseEdition(new URLSearchParams(location.search));
document.body.dataset.chapter=edition.id;

const $ = id => document.getElementById(id);
const load = async file => {
  const response = await fetch(file);
  if (!response.ok) throw Error(file);
  return response.json();
};
function panel(html,mode=''){
  $('panel').removeAttribute('aria-labelledby');
  $('body').innerHTML=html;
  $('panel').className=mode;
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
}

function periodLink(chapter){
  const link=document.createElement('a');
  link.href='?chapter='+chapter.id;
  link.title=chapter.heading+' · '+chapter.years;
  if(chapter===edition) link.setAttribute('aria-current','page');
  const label=chapter.menu||chapter.heading.replace(/艺术$/, '');
  const dates=yearRange(chapter.periods[0][1],chapter.periods.at(-1)[2],true);
  link.innerHTML=`<svg aria-hidden="true" viewBox="0 0 48 48"><use href="src/periods.svg#${chapter.id}"/></svg>
    <span>${label}<small>${dates}</small></span>`;
  return link;
}

const rail=$('edition');
rail.replaceChildren(...chronologicalEditions.map(chapter=>periodLink(chapter)));
function updatePeriodArrows(){
  $('earlier').disabled=rail.scrollLeft<=1;
  $('later').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
}
function positionPeriods(){
  const width=rail.clientWidth;
  const count=Math.max(1,Math.min(rail.childElementCount,Math.floor(width/196)));
  rail.style.setProperty('--visible',count);
  const first=chronologicalEditions.indexOf(edition)-Math.floor((count-1)/2);
  rail.scrollTo({left:Math.max(0,first)*width/count,behavior:'instant'});
  updatePeriodArrows();
}
new ResizeObserver(positionPeriods).observe(rail);
rail.onscroll=updatePeriodArrows;
$('earlier').onclick=()=>rail.scrollBy({left:-rail.clientWidth});
$('later').onclick=()=>rail.scrollBy({left:rail.clientWidth});
$('period-nav').onkeydown=event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.stopPropagation();
  event.preventDefault();
  const forward=event.key==='ArrowRight';
  const link=event.target.closest('a');
  if(link){
    const next=forward?link.nextElementSibling:link.previousElementSibling;
    next?.focus();
  }else $(forward?'later':'earlier').click();
};
$('all-periods').onclick=()=>openPeriodIndex(panel,chronologicalEditions,edition);
// The header stays mounted. Each chapter owns its map, dialog and input handlers.
const mainTemplate=document.querySelector('main').cloneNode(true);
const dialogTemplate=$('panel').cloneNode(true);
const resources=new Map();
function cached(key){
  if(!resources.has(key)){
    const request=typeof key==='string'?load(key):loadEdition(key);
    resources.set(key,request.catch(error=>{resources.delete(key);throw error}));
  }
  return resources.get(key);
}
const image=w=>w.file||'assets/works/'+w.id+'.jpg';
let session;
let navigation=0;
async function navigate(url,push=false){
  const id=++navigation;
  const next=chooseEdition(url.searchParams);
  const main=document.querySelector('main');
  const currentParams=new URLSearchParams(location.search);
  if(push&&session&&next===edition&&url.searchParams.size===1&&url.searchParams.has('chapter')
    &&!currentParams.has('tour')&&!currentParams.has('view')&&chooseEdition(currentParams)===edition){
    main.removeAttribute('aria-busy');
    $('panel').close();
    positionPeriods();
    return;
  }
  main.setAttribute('aria-busy','true');
  let data;
  try{
    data=await Promise.all([next,next.land,'assets/terrain/index.json','data/europe-water.geojson'].map(cached));
    if(id!==navigation)return;
    if(session){
      const work=data[0].byId(url.searchParams.get('work'))||data[0].byId(next.home);
      const cover=new Image();
      cover.src=image(work);
      await Promise.race([cover.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,500))]);
    }
  }catch(error){
    if(id!==navigation)return;
    main.removeAttribute('aria-busy');
    panel('<h2>篇章加载失败</h2><p></p><button id="retry">重新加载</button>','load-error');
    $('body').querySelector('p').textContent=error.message;
    $('retry').onclick=()=>navigate(url,push);
    return;
  }
  if(id!==navigation)return;
  if($('panel').open){
    session?.discardViewer();
    $('panel').close();
  }
  function commit(){
    if(id!==navigation)return;
    if(push)history.pushState(null,'',url);
    if(session){
      session.destroy();
      main.replaceWith(mainTemplate.cloneNode(true));
      $('panel').replaceWith(dialogTemplate.cloneNode(true));
    }
    document.querySelector('main').removeAttribute('aria-busy');
    edition=next;
    document.body.dataset.chapter=next.id;
    rail.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active=rail.children[chronologicalEditions.indexOf(next)];
    active.setAttribute('aria-current','page');
    const box=active.getBoundingClientRect(),viewport=rail.getBoundingClientRect();
    if(box.left<viewport.left-1||box.right>viewport.right+1)positionPeriods();
    session=start(next,...data);
  }
  if(session&&document.startViewTransition&&matchMedia('(prefers-reduced-motion: no-preference)').matches){
    document.startViewTransition(commit);
  }else commit();
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="?chapter="],a[href^="?work="]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  navigate(new URL(link.href),true);
});
window.addEventListener('popstate',()=>navigate(new URL(location.href)));
navigate(new URL(location.href));

function start(edition,{works,byId,tours,counterpart},land,relief,water){
const {cities,names,periods,chapters,events,home,region,heading,modes}=edition;
const wide=edition!==italy;
const usePlaces=periods[0][1]<1300;
const following=chronologicalEditions[chronologicalEditions.indexOf(edition)+1];
$('map').setAttribute('aria-label',heading+'地图');
document.title='艺术的旅程 · '+heading;
document.querySelector('.caption h1').textContent=heading;
let exhibition=null, showMap=false;
let studyState={};

const map = L.map('map',{zoomControl:false, attributionControl:false,zoomSnap:0.1,
  minZoom:5.5,maxZoom:10, maxBounds:edition.bounds,maxBoundsViscosity:1});
L.geoJSON(land,{interactive:false,color:'var(--map-coast)',weight:.9,fillColor:'var(--map-land)',fillOpacity:1}).addTo(map);
createTerrainLayer(map,relief).addTo(map);
createWaterLayer(map,water).layer.addTo(map);
const chart = map.createPane('chart');
chart.style.zIndex=420;
chart.style.pointerEvents='none';
const grid={pane:'chart',color:'#594d34',opacity:.16,weight:.65,dashArray:'3 4',interactive:false};
for(let lon=wide?-14:0;lon<=42;lon+=2)L.polyline([[28,lon],[62,lon]],grid).addTo(map);
for(let lat=28;lat<=62;lat+=2)L.polyline([[lat,wide?-14:0],[lat,42]],grid).addTo(map);
for(const [point,label,tilt] of edition.seas??(wide?[[[52.6,2.6],'Noordzee',-12],[[50.35,0.25],'Channel',-18]]:[[[43.2,8.95],'Mar Ligure',-16],[[44.2,13.65],'Mare Adriatico',35],[[41.9,10.95],'Mar Tirreno',12]])){
  L.marker(point,{pane:'chart',interactive:false,keyboard:false,icon:L.divIcon({className:'sea',iconSize:[0,0],
    html:'<i style="transform:translate(-50%,-50%) rotate('+tilt+'deg)">'+label+'</i>'})}).addTo(map);
}
const paths={
  全部:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  建筑:'M2 9l10-6 10 6H2Zm2 3h16M6 12v7m6-7v7m6-7v7M3 21h18',
  绘画:'M3 4h18v16H3zM3 16l5-5 5 5 4-4 4 4M16 8a1.2 1.2 0 1 0 .01 0',
  工艺:'M5 4h14l3 6-10 11L2 10zM2 10h20M9 4l-2 6 5 11 5-11-2-6',
  陶绘:'M7 3h10M9 3v4q-9 3 0 13v1h6v-1q9-10 0-13V3M7 10h10M7 15h10M8 7Q1 4 6 13M16 7q7-3 2 6',
  版画:'M4 3h16v14H4zM4 21h16M8 13l8-6M12 14l5-4M7 9l4-3',
  素描:'M4 20l1-5L17 3l4 4-12 12zM14 6l4 4M12 21h9',
  雕塑:'M7 21v-3h10v3zM9 18l1-3q-5-1-4-6l2-2Q8 2 13 2q5 0 5 5l-2 5v2l3 2-2 2M9 7l4 1 2-3',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
  tour:'M6 8a3 3 0 1 0-.01 0M18 22a3 3 0 1 0-.01 0M9 5h8a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h8',
  catalog:'M3 4h4v16H3zM10 4h4v16h-4zM17 4l4 16',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  compare:'M9 4H2v16h7zm6 0h7v16h-7zM12 2v20',
  era:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  artist:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 1 1 16 0',
  city:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  bookmark:'M6 3h12v18l-6-4-6 4Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  rows:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  reset:'M12 2v4m0 12v4M2 12h4m12 0h4M12 5a7 7 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0'
};
const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
for(const key of ['tour','catalog'])if(!$(key).querySelector('svg'))$(key).insertAdjacentHTML('afterbegin',icon(key));
$('reset').innerHTML=icon('reset');
const pins = L.layerGroup().addTo(map);
const showJourney = createJourneyLayer(map,cities);
const entries=chronology(works,periods,events);
const timeline=entries.map(e=>e.work);
const enterHistory=w=>journey('城市史话',timeline,w);
const historyMenu=()=>openHistory(panel,entries,current,enterHistory,edition);
let historyStop=null, comparison=null;
let route = null;
let current = byId(new URLSearchParams(location.search).get('work')) || byId(home);
let kind='全部', period=-1, focus='', series=null, list=works;
const bounds=L.latLngBounds(Object.values(cities));
function fit(){
  const compact = map.getSize().x<600;
  const panorama=compact&&wide&&!route&&!historyStop;
  map.setMinZoom(4);
  const extent = historyStop ? L.latLngBounds(historyPlaces().map(city=>cities[city]))
    : route ? L.latLngBounds(route.stops.map(w=>cities[w.city])) : bounds;
  map.fitBounds(extent,{maxZoom:historyStop||route?8.3:10,paddingTopLeft:panorama?[52,60]:compact?[72,72]:[125,118],
    paddingBottomRight:panorama?[52,65]:compact?[89,historyStop?94:route?69:78]:[135,104],animate:false});
  if(!route&&!historyStop)map.setMinZoom(map.getZoom());
  else map.setMinZoom(Math.min(map.getZoom(),map.getBoundsZoom(bounds,false,[140,130])));
}
fit();
const atlasSize=new ResizeObserver(()=>{map.invalidateSize();fit()});
atlasSize.observe($('atlas'));
$('reset').onclick=fit;
$('plus').onclick=()=>map.zoomIn();
$('minus').onclick=()=>map.zoomOut();
function matches(w,k=kind,p=period){
  return (k==='全部'||w.kind===k) && (p<0||w.year>=periods[p][1]&&w.year<=periods[p][2]);
}
function filter(k,p){
  exhibition=null;series=null;focus='';kind=k;period=p;
  list=works.filter(w=>matches(w));
  if(!list.length){period=-1;list=works.filter(w=>matches(w))}
  select(list.includes(current)?current:list[0],true);
}
function journey(name,items,start=items[0],tour=null,mapView=false){
  exhibition=tour;
  studyState={};
  showMap=mapView;
  kind='全部';period=-1;series=items;list=items;focus=name;
  select(start,true);
}
const layoutCities=()=>arrangeCities(map,pins,$('atlas'));
map.on('moveend zoomend resize',layoutCities);
const atlas=$('atlas');
document.fonts.ready.then(()=>{if(atlas.isConnected)layoutCities()});
function historyPlaces(){
  return [...new Set(entries.filter(e=>e.era===historyStop.era||e.index===historyStop.index-1).map(e=>e.work.city))];
}
function draw(){
  pins.clearLayers();
  const places=historyStop?historyPlaces():[...new Set(list.map(w=>w.city))];
  showJourney(comparison||route);
  for(const city of places){
    const active=city===current.city;
    const items=list.filter(w=>w.city===city);

    const visits=route?.stops.flatMap((stop,i)=>stop.city===city?[i+1]:[]) || [];
    const label=historyStop?'':route?'<b class="visits">'+visits.join(' · ')+'</b>':'<b>'+items.length+'</b>';
    const html='<button data-size="'+items.length+'" class="city'+(active?' selected':'')+'"><i></i><span>'+city+label+'<small>'+names[city]+'</small></span></button>';
    const marker=L.marker(cities[city],{icon:L.divIcon({html,className:'pin',iconSize:[0,0]}),
      keyboard:false,zIndexOffset:active?500:0}).addTo(pins);
    const pin=marker.getElement().querySelector('button');
    pin.setAttribute('aria-label',city+' · '+items.length+' 件作品');
    if(historyStop&&!active){
      const target=entries.find(e=>e.index===historyStop.index-1&&e.work.city===city)||
        entries.find(e=>e.era===historyStop.era&&e.work.city===city);
      pin.title=yearLabel(target.work.year)+' · '+target.title;
      pin.onclick=()=>select(target.work);
    }else pin.onclick=()=>profile(city,historyStop?works.filter(w=>w.city===city):items);
  }
}
function link(url,label){return '<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a>'}
function attribution(w){
  const cc=w.license.match(/^CC (BY(?:-SA)?) ([\d.]+)/);
  const license=cc?link('https://creativecommons.org/licenses/'+cc[1].toLowerCase()+'/'+cc[2]+'/',w.license):w.license;
  return link(w.photo,'Wikimedia Commons')+' · '+w.credit+' · '+license+' · 缩略图';
}
const position = i => i / Math.max(1,list.length-1);
function renderYears(){
  const count=Math.min(list.length,Math.max(2,Math.min(7,Math.floor($('time').clientWidth/46))));
  $('ticks').innerHTML=Array.from({length:count},(_,tick)=>{
    const i=Math.round(tick*(list.length-1)/Math.max(count-1,1));
    return '<span style="left:'+100*position(i)+'%">'+yearLabel(list[i].year,true)+'</span>';
  }).join('');
}
const timeSize=new ResizeObserver(renderYears);
timeSize.observe($('time'));
const preview=document.createElement('div');
preview.id='preview';
preview.hidden=true;
preview.setAttribute('aria-hidden','true');
$('time').parentNode.append(preview);
$('time').addEventListener('pointermove',event=>{
  if(event.pointerType==='touch'||list.length<2)return;
  const rect=$('time').getBoundingClientRect();
  const ratio=Math.max(0,Math.min(1,(event.clientX-rect.left-5)/(rect.width-10)));
  const i=Math.round(ratio*(list.length-1));
  const item=studyWork(exhibition,list[i]);
  const key=(historyStop?'history:':'')+image(item);
  preview.hidden=false;
  if(preview.dataset.id!==key){
    preview.dataset.id=key;
    preview.innerHTML=`<img src="${image(item)}" alt=""><div><small>${item.date} · ${item.city}</small><strong>${historyStop?entries[i].title:item.title}</strong><br>${historyStop?item.title:item.artist}</div>`;
  }
  preview.style.left=Math.max(10,Math.min(rect.width-preview.offsetWidth/2+24,
    position(i)*(rect.width-10)+5))+'px';
});
$('time').onpointerleave=()=>preview.hidden=true;
function workDescription(w){
  return `<div class="reading">
    <p>${w.note}</p>${w.detail?`<p>${w.detail}</p>`:''}
  </div>
  <div class="location">
    ${w.context?'<label>地图关联</label>'+w.city+' · '+w.context+'<br>':''}
    ${origins[w.id]?'<label>原址或委托</label>'+origins[w.id]+'<br>':''}
    <label>现藏或原址</label>${w.place}
  </div>`;
}
function chapterLabel(delta,index){
  if(!exhibition?.story)return '';
  if(index+delta<0)return '回看序章';
  if(index+delta>=list.length)return '进入终章';
  return '';
}
function updateStep(button,delta,index){
  const back=delta<0;
  const label=back?'上一件':'下一件';
  const target=list[index+delta];
  const boundary=chapterLabel(delta,index);
  button.title=target?label+' · '+studyWork(exhibition,target).title:boundary||(back?'已是第一件':'已是最后一件');
  button.setAttribute('aria-label',boundary||label+'作品');
  button.disabled=!target&&!boundary;
  button.onclick=()=>move(delta);
}

// Keep the last visible plate until the latest request has decoded.
let plateRequest=0;
async function changePlate(art,plate,direction){
  const request=++plateRequest;
  const previous=art.querySelector('img:not(.outgoing)');
  const next=new Image();
  next.alt=plate.title;
  next.src=image(plate);
  if(previous.src===next.src)return;
  try{
    await next.decode();
  }catch{
    // A failed image still needs to expose the correct alternative text.
  }
  if(request!==plateRequest||!art.isConnected)return;
  if(!next.naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches){
    art.replaceChildren(next);
    return;
  }
  art.querySelector('.outgoing')?.remove();
  previous.getAnimations().forEach(animation=>animation.cancel());
  previous.classList.add('outgoing');
  previous.setAttribute('aria-hidden','true');
  art.append(next);
  const shift=direction*Math.min(22,art.clientWidth*.06);
  const timing={duration:230,easing:'cubic-bezier(.22,.7,.28,1)'};
  previous.animate([{opacity:1},{opacity:0,transform:`translateX(${-shift}px)`}],timing)
    .onfinish=()=>previous.remove();
  next.animate([{opacity:0,transform:`translateX(${shift}px)`},{opacity:1,transform:'none'}],timing);
}
function select(w,reset=false,keepViewer=false){
  preview.hidden=true;
  if(!keepViewer&&$('panel').open){
    // An explicit map action (e.g. starting a journey) takes precedence.
    viewer.discard();
    $('panel').close();
  }
  const previousIndex=list.indexOf(current);
  if(w!==current)studyState={};
  current=w;
  const index=list.indexOf(w);
  const previousPlaces=historyStop?historyPlaces().join():'';
  historyStop=list===timeline?entries[index]:null;
  comparison=historyStop&&index?itinerary([list[index-1],w],w):null;
  route=series&&!historyStop?itinerary(series,w):null;
  document.body.classList.toggle('historical',!!historyStop);
  if(historyStop&&previousPlaces!==historyPlaces().join())reset=true;
  const url=new URL(location.href);
  url.searchParams.set('work',w.id);
  if(period>=0)url.searchParams.set('era',period+1);
  else url.searchParams.delete('era');
  if(exhibition)url.searchParams.set('tour',exhibition.slug);
  else url.searchParams.delete('tour');
  if(historyStop)url.searchParams.set('view','history');
  else if(exhibition&&showMap)url.searchParams.set('view','map');
  else url.searchParams.delete('view');
  history.replaceState(null,'',url);
  if(reset)fit();
  else map.panInside(cities[w.city],{padding:route?[72,66]:[110,72],paddingBottomRight:route?[72,66]:[100,historyStop?94:78],animate:false});
  draw();
  $('kinds').innerHTML=modes.map(k=>'<button aria-pressed="'+(k===kind)+'">'+icon(k)+k+'</button>').join('');
  $('summary').textContent=focus || (period>=0?periods[period][3]:new Set(list.map(x=>x.city)).size+(usePlaces?' 处地点　·　':' 座城市　·　')+list.length+' 件作品');
  $('periods').innerHTML=[['全时期'],...periods].map(([name,a,b,description],i)=>
    '<button aria-pressed="'+(i===period+1)+'" title="'+(description||edition.years)+'" '+(!works.some(x=>matches(x,kind,i-1))?'disabled':'')+'>'+name+(a?'<small>'+yearRange(a,b,true)+'</small>':'')+'</button>').join('');
  const scope=$('scope');
  if(route)$('atlas').append(scope);
  else document.querySelector('footer').prepend(scope);
  scope.classList.toggle('travel',!!route);
  $('scope').innerHTML=focus&&!exhibition&&!historyStop?(route?'':focus)+' <button id="leave">退出 ×</button>':'';
  renderStops($('scope'),route,select);
  if(route){
    const {from,to}=route.lanes.find(leg=>leg.active);
    const direction=from+' → '+to;
    $('summary').textContent=exhibition?direction:focus+' · 第 '+(route.at+1)+' 站';
    if(!exhibition)$('summary').insertAdjacentHTML('beforeend','<div class="direction">'+direction+'</div>');
  }
  updateExhibition(exhibition,w,index,select,()=>filter('全部',-1),showMap,panel,chapter);
  renderHistory(w);
  if(!series){
    const summary=$('summary');
    summary.innerHTML=`<button id="city-index">${summary.textContent}　⌄</button>`;
    $('city-index').onclick=cityIndex;
  }
  layoutCities();
  if(focus&&!exhibition&&!historyStop)$('leave').onclick=()=>filter('全部',-1);
  if(exhibition)$('view-mode').insertAdjacentHTML('afterbegin',icon(showMap?'绘画':'map'));
  const study=showMap?null:exhibition;
  const fullStage=['perspective','dialogue'].includes(study?.view);
  const plate=studyWork(exhibition,w);
  if(exhibition&&!route)$('summary').textContent=w.city;
  $('year').textContent=yearLabel(w.year,true);
  $('year').setAttribute('aria-label',yearLabel(w.year)+'年，浏览跨篇时间线');
  $('time').max=list.length-1;
  $('time').value=index;
  $('time').disabled=list.length<2;
  $('time').setAttribute('aria-valuetext',w.date+' '+plate.title);
  $('time').style.setProperty('--progress',100*index/Math.max(1,list.length-1)+'%');
  $('marks').innerHTML=list.map((x,i)=>'<i class="'+(i<=index?'past':'')+'"></i>').join('');
  const start=Math.max(0,Math.min(index-3,list.length-7));
  $('strip').innerHTML=list.slice(start,start+7).map(x=>studyWork(exhibition,x)).map(x=>`<button data-id="${x.id}" title="${x.date} · ${x.title}" aria-current="${x.id===w.id}"><img src="${image(x)}" alt="${x.title}"></button>`).join('');
  renderYears();
  for(const [button,delta,label] of [[$('prev'),-1,'上一件'],[$('next'),1,'下一件']]){
    const boundary=chapterLabel(delta,index);
    button.disabled=!list[index+delta]&&!boundary;
    button.setAttribute('aria-label',boundary||label);
    button.title=boundary||label;
  }
  const localStory=!series&&nearbyStory(entries,w);
  const card=$('card');
  const reuse=!fullStage&&!reset&&previousIndex>=0&&list.length>1&&$('art-next')&&study?.view!=='triptych';
  if(reuse){
    changePlate($('art'),plate,Math.sign(index-previousIndex));
    card.querySelector('.copy').remove();
  }else{
    card.innerHTML=fullStage?'':`<div class="art-view">
      <button id="art" aria-label="查看完整大图"><img src="${image(plate)}" alt="${plate.title}"></button>
      ${list.length>1?'<button class="art-step" id="art-prev">‹</button><button class="art-step" id="art-next">›</button>':''}
    </div>`;
  }
  card.insertAdjacentHTML('beforeend',`
    <div class="copy">
      <div class="work-heading">
        <div class="meta">${w.kind}　/　${w.date}　/　<button id="city">${w.city} ↗</button><em>№　${String(index+1).padStart(2,"0")} / ${list.length}</em></div>
        <h2>${plate.title}</h2>
        <div id="artist">${artists(w).map(a=>'<button>'+a+' ↗</button>').join(' · ')}${w.artist.includes('及')?' 及'+w.artist.split('及')[1]:''}</div>
      </div>
      ${fullStage?`<button id="art" class="open-plate">${icon('expand')} 放大作品</button>`:''}
      ${study?.story?`<p class="passage">${study.story.passages[w.id]}</p>`:''}
      ${historyStop?`<section class="history-text">
        <small>城市史话　/　${index+1} · ${entries.length}</small>
        <h3>${historyStop.title}</h3><p>${historyStop.text}</p>
        <div>${link(historyStop.url,historyStop.source)}<button id="history-next">${entries[index+1]?'下一站 · '+list[index+1].city+' →':'回看四章 →'}</button></div>
        ${!entries[index+1]&&following?`<a class="continue-history" href="?chapter=${following.id}&view=history">下一篇 · ${following.heading} →</a>`:''}
      </section>`:''}
      <div class="study-notes"></div>
      ${workDescription(w)}
      ${localStory?`<button id="local-story"><time>${yearLabel(localStory.work.year)} · ${w.city}史话</time>${localStory.title} →</button>`:''}
      <div class="actions"><button id="compare">${icon("compare")}对照欣赏</button><button id="connections">作品关系 ↗</button>${link(w.source,'作品资料')}</div>
      <div class="credits">${attribution(plate)}</div>
    </div>`);
  if(localStory)$('local-story').onclick=()=>enterHistory(localStory.work);
  if(historyStop)$('history-next').onclick=entries[index+1]?()=>move(1):historyMenu;
  $('card').scrollTop=0;
  const art=$('art');
  art.onclick=()=>large([w]);
  if(!fullStage&&list.length>1){
    updateStep($('art-prev'),-1,index);
    updateStep($('art-next'),1,index);
    if(!reuse)enableSwipe(art,move);
    for(const neighbor of [list[index-1],list[index+1]]){
      if(neighbor)$('strip').querySelector(`[data-id="${neighbor.id}"] img`)?.decode().catch(()=>{});
    }
  }
  renderStudy(study,w,select,large,el=>enableSwipe(el,move),studyState);
  $('city').onclick=()=>profile(w.city,works.filter(x=>x.city===w.city));
  $('artist').onclick=e=>{
    if(!e.target.matches('button'))return;
    const artist=e.target.textContent.split(' ')[0];
    profile(artist,works.filter(x=>artists(x).includes(artist)));
  };
  $('connections').onclick=()=>openConnections({
    work:w,works,tours,counterpart,panel,profile,image,link,select:showOnAtlas,
    enter:(tour,item)=>journey(tour.title,tour.items,item,tour),
    compare:pair=>viewer.open(pair,{returnLabel:'作品关系'})
  });
  $('compare').onclick=()=>openCatalog(w,true);
}
function renderHistory(w){
  const bar=$('history-bar');
  const title=document.querySelector('.caption h1');
  const years=historyStop?yearRange(...periods[historyStop.era].slice(1,3)):edition.years;
  document.querySelector('.caption small').textContent=region+'　·　'+years;
  title.textContent=historyStop?chapters[historyStop.era][0]:heading;
  bar.hidden=!!series&&!historyStop;
  bar.replaceChildren();
  if(bar.hidden)return;
  if(!historyStop){
    const era=periods.findIndex(([,a,b])=>w.year>=a&&w.year<=b);
    bar.innerHTML=`<button class="history-open"><b>城市史话</b> ${chapters[era][1]}　→</button>`;
  }else{
    const previous=entries[historyStop.index-1]?.work;
    const place=comparison?previous.city+' · '+w.city:w.city;
    $('summary').textContent='第 '+(historyStop.era+1)+' 章　·　'+chapters[historyStop.era][1];
    bar.innerHTML=`<button class="history-open" title="打开城市史话目录"><b>${place}</b><span>${historyStop.connection}　⌄</span></button>
      <button id="history-exit">退出 ×</button>`;
    $('history-exit').onclick=()=>filter('全部',-1);
    $('periods').innerHTML='<button>四章目录</button>'+chapters.map(([name],i)=>
      `<button aria-pressed="${historyStop.era===i}"><span>${name}</span><em>${edition.labels[i]}</em><small>${yearRange(periods[i][1],periods[i][2],true)}</small></button>`).join('');
  }
  bar.firstElementChild.onclick=historyMenu;
}
function showOnAtlas(item){
  if(!byId(item.id)){
    navigate(new URL('?work='+item.id,location.href),true);
    return;
  }
  // A study may use a detail instead of the catalogue's complete photograph.
  if(list.includes(item)&&image(studyWork(exhibition,item))===image(item)){
    studyState={};
    select(item);
  }else{
    current=item;
    filter('全部',-1);
  }
}
const viewer=createViewer({
  image,enableSwipe,commit:showOnAtlas,
  description:w=>`${workDescription(w)}
    <div class="viewer-sources">${link(w.source,'作品资料')}<span>${attribution(w)}</span></div>`
});
function large(items){
  const tour=exhibition&&items.length===1;
  viewer.open(items,{
    sequence:tour?list:items,
    heading:tour?exhibition.title:'',
    resolve:w=>list.includes(w)?studyWork(exhibition,w):w,
    onTurn:w=>select(w,false,true)
  });
}
function cityIndex(){
  const groups=[...new Set(list.map(w=>w.city))].map(name=>({
    name,items:list.filter(w=>w.city===name)
  })).sort((a,b)=>b.items.length-a.items.length||a.name.localeCompare(b.name,'zh-CN'));
  panel(`<small>${region}　/　${groups.length} ${usePlaces?'处地点':'座城市'}</small><h2 id="cities-title">${usePlaces?'地图地点':'地图城市'}</h2>
    <div class="cities-list">${groups.map(({name,items})=>`<button>
      <img src="${image(items[0])}" alt=""><span>${name}<small>${names[name]}</small></span>
      <em>${items.length} 件　›</em></button>`).join('')}</div>`,'cities-panel');
  $('panel').setAttribute('aria-labelledby','cities-title');
  $('panel').querySelectorAll('.cities-list button').forEach((b,i)=>{
    b.onclick=()=>profile(groups[i].name,groups[i].items);
  });
}
function profile(name,items){
  openProfile({name,items,town:edition.places?.[name],city:cities[name],italian:names[name],periods,works,artists,image,panel,journey,icon,
    historyEntries:entries.filter(e=>e.work.city===name),enterHistory,
    select:showOnAtlas,openWork:viewer.open
  });
}
const openCatalog=createCatalog({
  works,names,periods,image,icon,panel,openWork:viewer.open,
  compareWith:item=>large([current,item])
});
$('strip').onclick=e=>{
  const b=e.target.closest('button');
  if(b)select(byId(b.dataset.id));
};
$('catalog').onclick=()=>openCatalog(current);
$('view-mode').onclick=()=>{
  showMap=!showMap;
  select(current,true);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $(showMap?'map':'exhibit-stage').animate([{opacity:.55},{opacity:1}],{duration:260});
  }
};
function chapter(ending){
  const next=tours.find(t=>t.slug===exhibition.story.next);
  openChapter(exhibition,ending,panel,next,tour=>startTour(tour,false));
}
$('tour').onclick=()=>openHall(tours,exhibition,panel,tour=>startTour(tour,tour===exhibition),edition.region);
function startTour(tour,resume){
  const start=resume?current:tour.items[0];
  journey(tour.title,tour.items,start,tour);
  if(tour.story&&!resume)chapter(false);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.querySelector('main').animate([{opacity:.35},{opacity:1}],{duration:420});
  }
}
$('panel').onclick=e=>{if(e.target===$('panel'))$('panel').close()};
$('kinds').onclick=e=>{const b=e.target.closest('button');if(b)filter(b.textContent,period)};
$('periods').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const i=[...$('periods').children].indexOf(button)-1;
  if(!historyStop)filter(kind,i);
  else if(i<0)historyMenu();
  else select(entries.find(e=>e.era===i).work,true);
};
$('home').onclick=()=>{current=byId(home);filter('全部',-1)};
$('time').oninput=e=>select(list[e.target.value]);
function enableSwipe(art,turn){
  let start;
  art.addEventListener('touchstart',e=>{
    start=!art.classList.contains("magnified")&&e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  art.addEventListener('touchcancel',()=>{start=null});
  art.addEventListener('touchend',e=>{
    if(!start||e.touches.length)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)<35||Math.abs(dx)<Math.abs(dy)*1.4)return;
    if(e.cancelable)e.preventDefault();
    turn(dx<0?1:-1);
  },{passive:false});
}
function move(delta){
  const target=list[list.indexOf(current)+delta];
  if(target)select(target);
  else if(exhibition?.story)chapter(delta>0);
}
$('prev').onclick=()=>move(-1);
$('next').onclick=()=>move(1);
function onKey(e){
  if($('panel').open){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const nav=$('viewer').querySelector('.viewer-nav:has(button)');
      if(nav){e.preventDefault();nav.querySelectorAll('button')[e.key==='ArrowRight'?1:0].click()}
    }
    return;
  }
  if(e.target.matches('input,select')||e.target.closest('#map'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
}
document.addEventListener('keydown',onKey);
$('year').onclick=()=>{
  panel(`<small>CHRONOLOGIA</small><h2 id="chronology-title">跨篇时间线</h2>
    <p>选择一个时期，进入该篇的作品地图。各篇年代有重叠，按作品的起始年分组。</p>
    ${chronologicalEditions.map(e=>`
      <section><h3>${e.heading}<small>${e.years}</small></h3>
        <div>${e.periods.map(([name,a,b],i)=>`
          <a href="?chapter=${e.id}&era=${i+1}" ${edition===e&&a<=current.year&&current.year<=b?'aria-current="true"':''}>
            <strong>${name}</strong><time>${yearRange(a,b,true)}</time>
          </a>`).join('')}</div>
      </section>`).join('')}`,'chronology');
  $('panel').setAttribute('aria-labelledby','chronology-title');
  $('panel').querySelector('.chronology [aria-current]')?.scrollIntoView({block:'nearest'});
};
const initialParams=new URLSearchParams(location.search);
const requestedEra=Number(initialParams.get('era'))-1;
const requested=initialParams.get('tour');
const initialTour=tours.find(t=>t.slug===requested);
if(initialTour)journey(initialTour.title,initialTour.items,initialTour.items.includes(current)?current:initialTour.items[0],initialTour,initialParams.get('view')==='map');
else if(initialParams.get('view')==='history')enterHistory(timeline.includes(current)?current:timeline[0]);
else if(Number.isInteger(requestedEra)&&periods[requestedEra]){
  if(!initialParams.has('work'))current=works.find(w=>matches(w,'全部',requestedEra))||current;
  filter('全部',requestedEra);
}else select(current,true);
if(initialTour?.story&&!showMap&&!initialParams.has('work'))chapter(false);
return {
  discardViewer:viewer.discard,
  destroy(){
    atlasSize.disconnect();
    timeSize.disconnect();
    document.removeEventListener('keydown',onKey);
    map.remove();
  }
};
}
