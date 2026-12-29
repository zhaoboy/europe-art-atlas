import { createTerrainLayer } from './map/terrain.js';
import { createWaterLayer } from './map/water.js';
import { cities, periods, routes, origins, artists } from './guide.js';

const $ = id => document.getElementById(id);
const load = async file => {
  const response = await fetch(file);
  if (!response.ok) throw Error(file);
  return response.json();
};
const [works, land, relief, water] = await Promise.all([
  'atlas/works.json','atlas/italy.geojson','assets/terrain/index.json','data/europe-water.geojson'
].map(load)).catch(error => {
  $('card').textContent = '地图资料加载失败，请刷新页面。'+error.message;
  throw error;
});
works.sort((a,b)=>a.year-b.year);
const byId = id => works.find(w=>w.id===Number(id));
const image = w => 'assets/works/'+w.id+'.jpg';
const map = L.map('map',{zoomControl:false, attributionControl:false,zoomSnap:0.1,
  minZoom:5.5,maxZoom:10, maxBounds:[[37,5],[49,19]],maxBoundsViscosity:1});
L.geoJSON(land,{interactive:false,color:'#aea489',weight:1,fillColor:'#eae3cb',fillOpacity:1}).addTo(map);
createTerrainLayer(map,relief).addTo(map);
createWaterLayer(map,water).layer.addTo(map);
const pins = L.layerGroup().addTo(map);
let current = byId(new URLSearchParams(location.search).get('work')) || byId(16);
let kind='全部', period=-1, focus='', series=null, list=works;
const bounds=L.latLngBounds(Object.values(cities));
function fit(){
  const compact = map.getSize().x<670;
  map.setMinZoom(4);
  map.fitBounds(bounds,{paddingTopLeft:compact?[74,88]:[145,100],
    paddingBottomRight:compact?[89,34]:[135,56],animate:false});
  map.setMinZoom(map.getZoom());
}
fit();
new ResizeObserver(()=>{map.invalidateSize();fit()}).observe($('atlas'));
$('reset').onclick=fit;
$('plus').onclick=()=>map.zoomIn();
$('minus').onclick=()=>map.zoomOut();
const modes=['全部','建筑','雕塑','绘画'];
function matches(w,k=kind,p=period){
  return (k==='全部'||w.kind===k) && (p<0||w.year>=periods[p][1]&&w.year<=periods[p][2]);
}
function filter(k,p){
  series=null;focus='';kind=k;period=p;
  list=works.filter(w=>matches(w));
  if(!list.length){period=-1;list=works.filter(w=>matches(w))}
  select(list.includes(current)?current:list[0],true);
}
function journey(name,items,start=items[0]){
  kind='全部';period=-1;series=items;list=items;focus=name;
  select(start,true);
}
const directions={
  米兰:'w',维琴察:'n',帕多瓦:'s',威尼斯:'e',曼托瓦:'w',帕尔马:'sw',
  佛罗伦萨:'w',锡耶纳:'sw',阿雷佐:'se',圣塞波尔克罗:'e',罗马:'e'
};
function draw(){
  pins.clearLayers();
  const places=[...new Set(list.map(w=>w.city))];
  if(series && places.length>1){
    L.polyline(list.map(w=>cities[w.city]),{color:'#903b29',weight:2,dashArray:'4 7',interactive:false}).addTo(pins);
  }
  for(const city of places){
    const active=city===current.city;
    const items=list.filter(w=>w.city===city);
    const sample=active?current:items.find(w=>w.detail)||items[0];
    const html='<button class="city '+directions[city]+(active?' selected':'')+'"><i></i><span><img src="'+image(sample)+'" alt="">'+city+'<b>'+items.length+'</b></span></button>';
    const marker=L.marker(cities[city],{icon:L.divIcon({html,className:'pin',iconSize:[0,0]}),
      keyboard:false,zIndexOffset:active?500:0}).addTo(pins);
    marker.getElement().querySelector('button').onclick=()=>items.length===1?select(items[0]):gallery(city,items,true);
  }
}
function link(url,label){return '<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a>'}
function attribution(w){
  const cc=w.license.match(/^CC (BY(?:-SA)?) ([\d.]+)/);
  const license=cc?link('https://creativecommons.org/licenses/'+cc[1].toLowerCase()+'/'+cc[2]+'/',w.license):w.license;
  return link(w.photo,'Wikimedia Commons')+' · '+w.credit+' · '+license;
}
function select(w,reset=false){
  if($('panel').open)$('panel').close();
  current=w;
  const index=list.indexOf(w);
  const url=new URL(location.href);
  url.searchParams.set('work',w.id);
  history.replaceState(null,'',url);
  if(reset)fit();
  else map.panInside(cities[w.city],{padding:[110,72],animate:false});
  draw();
  $('kinds').innerHTML=modes.map(k=>'<button aria-pressed="'+(k===kind)+'">'+k+'</button>').join('');
  $('summary').textContent=focus || (period>=0?periods[period][3]:new Set(list.map(x=>x.city)).size+' 座城市　·　'+list.length+' 件作品');
  $('periods').innerHTML=[['全时期'],...periods].map(([name,a,b,description],i)=>
    '<button aria-pressed="'+(i===period+1)+'" title="'+(description||'1300–1600')+'" '+(!works.some(x=>matches(x,kind,i-1))?'disabled':'')+'>'+name+(a?'<small>'+a+'–'+b+'</small>':'')+'</button>').join('');
  $('scope').innerHTML=focus?focus+' <button id="leave">退出 ×</button>':'';
  if(focus)$('leave').onclick=()=>filter('全部',-1);
  $('year').textContent=w.year;
  $('time').max=list.length-1;
  $('time').value=index;
  $('time').disabled=list.length<2;
  $('time').setAttribute('aria-valuetext',w.date+' '+w.title);
  $('time').style.setProperty('--progress',100*index/Math.max(1,list.length-1)+'%');
  $('ticks').innerHTML=list.map((item,i)=>i===0||i===list.length-1||
    (i%Math.ceil(list.length/6)===0 && list.length-1-i>=list.length/9)?
    '<span style="left:'+100*i/Math.max(1,list.length-1)+'%">'+item.year+'</span>':'').join('');
  $('prev').disabled=!index;
  $('next').disabled=index===list.length-1;
  $('card').innerHTML=`
    <button id="art" aria-label="查看完整大图"><img src="${image(w)}" alt="${w.title}"><span>⤢</span></button>
    <div class="copy">
      <div class="meta">${w.kind}　/　${w.date}　/　<button id="city">${w.city} ↗</button><em>${index+1} / ${list.length}</em></div>
      <h2>${w.title}</h2>
      <div id="artist">${artists(w).map(a=>'<button>'+a+' ↗</button>').join(' · ')}${w.artist.includes('及')?' 及'+w.artist.split('及')[1]:''}</div>
      <p>${w.note}</p>${w.detail?'<p>'+w.detail+'</p>':''}
      <div class="location">${origins[w.id]?'原址或委托　'+origins[w.id]+'<br>':''}现藏或原址　${w.place}</div>
      <button id="compare">对照欣赏 ⇄</button>　${link(w.source,'作品资料')}
      <div class="credits">${attribution(w)}</div>
    </div>`;
  $('card').scrollTop=0;
  $('art').onclick=()=>large([w]);
  $('city').onclick=()=>gallery(w.city,works.filter(x=>x.city===w.city),true);
  $('artist').onclick=e=>{
    if(!e.target.matches('button'))return;
    const artist=e.target.textContent.split(' ')[0];
    gallery(artist,works.filter(x=>artists(x).includes(artist)),true);
  };
  $('compare').onclick=()=>gallery('选一件作品对照',works.filter(x=>x!==w),false,true);
}
function panel(html,mode=''){
  $('body').innerHTML=html;
  $('panel').className=mode;
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
}
function large(items){
  panel(items.map(w=>`<figure><img src="${image(w)}" alt="${w.title}"><figcaption>${w.title} · ${w.artist} · ${w.date} · ${w.city}<br>${attribution(w)}</figcaption></figure>`).join(''),'large');
  $('body').querySelectorAll('img').forEach(img=>img.onclick=()=>img.classList.toggle('magnified'));
}
function gallery(name,items,follow=false,compare=false){
  panel(`<small>COLLEZIONE　/　${items.length}</small><h2>${name}</h2>
    ${follow?'<button id="follow">按年代浏览这组作品 →</button>':'<input type="search" id="search" placeholder="搜索作品、艺术家、城市或年代" aria-label="搜索作品">'}
    <div id="results"></div>`);
  if(follow)$('follow').onclick=()=>journey(name,items);
  function show(query=''){
    const found=items.filter(x=>[x.title,x.artist,x.city,x.kind,x.date,x.place].join(' ').includes(query.trim()));
    $('results').innerHTML=found.map(x=>`<button data-id="${x.id}"><img loading="lazy" src="${image(x)}" alt=""><strong>${x.title}</strong><small>${x.artist} · ${x.date}<br>${x.city} · ${x.kind}</small></button>`).join('')||'没有找到匹配的作品';
  }
  show();
  if(!follow)$('search').oninput=e=>show(e.target.value);
  $('results').onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const item=byId(button.dataset.id);
    if(compare)large([current,item]);
    else if(list.includes(item))select(item);
    else if(!follow){current=item;filter('全部',-1)}
    else journey(name,items,item);
  };
}
$('catalog').onclick=()=>gallery('作品目录',works);
$('tour').onclick=()=>{
  panel('<small>ITINERARI</small><h2>专题旅程</h2>'+routes.map(([title,desc,ids],i)=>
    `<button class="route" data-index="${i}"><img src="${image(byId(ids[0]))}" alt=""><span><strong>${title}　·　${ids.length} 站</strong>${desc}</span></button>`).join(''));
  document.querySelectorAll('.route').forEach((button,i)=>button.onclick=()=>journey(routes[i][0],routes[i][2].map(byId)));
};
$('panel').onclick=e=>{if(e.target===$('panel'))$('panel').close()};
$('kinds').onclick=e=>{if(e.target.matches('button'))filter(e.target.textContent,period)};
$('periods').onclick=e=>{
  const button=e.target.closest('button');
  if(button)filter(kind,[...$('periods').children].indexOf(button)-1);
};
$('home').onclick=()=>{current=byId(16);filter('全部',-1)};
$('time').oninput=e=>select(list[e.target.value]);
function move(delta){
  const target=list[list.indexOf(current)+delta];
  if(target)select(target);
}
$('prev').onclick=()=>move(-1);
$('next').onclick=()=>move(1);
document.addEventListener('keydown',e=>{
  if($('panel').open||e.target.matches('input')||e.target.closest('#map'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
select(current,true);
