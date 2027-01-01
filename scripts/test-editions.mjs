import { indexWorks, matching, media } from '../src/catalog-index.js';
import { tourLabel } from '../src/study-views.js';
import { greekPairs } from '../src/greece.js';
import { yearLabel,yearRange } from '../src/dates.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { chronologicalEditions, romantic, impression, modern, avant, postwar, contemporary, baroque, greece, gothic, romanesque, byzantium, rome, chooseEdition, editionForWork } from '../src/edition.js';
import { prepareCollection } from '../src/collection.js';
import { artists } from '../src/guide.js';
import { artistName } from '../src/profiles.js';
import { connections } from '../src/connections.js';
import { chronology } from '../src/history.js';
import { baroquePairs } from '../src/baroque-people.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const load=path=>JSON.parse(read(path));
for(const [edition,count,stops,pairs] of [
  [greece,50,33,greekPairs],
  [rome,50,39,rome.pairs],
  [byzantium,30,25,byzantium.pairs],
  [romanesque,30,27,romanesque.pairs],
  [gothic,30,26,gothic.pairs],
  [baroque,80,34,baroquePairs],
  [romantic,15,15,romantic.pairs],
  [impression,105,53,impression.pairs],
  [modern,65,65,modern.pairs],
  [avant,44,44,avant.pairs],
  [postwar,55,55,postwar.pairs],
  [contemporary,54,54,contemporary.pairs]
]){
  const {works,tours,byId}=prepareCollection(load(edition.path),edition);
  test(edition.heading+'图版与篇章定位',()=>{
    const rows=load('atlas/'+edition.id+'-sources.json');
    assert.equal(works.length,count);
    assert.equal(new Set(rows.map(r=>r.sha256)).size,count);
    for(const w of works){
      assert.equal(editionForWork(w.id),edition);
      assert.equal(chooseEdition(new URLSearchParams({work:w.id})),edition);
      assert.equal(edition.periods.filter(([,a,b])=>w.year>=a&&w.year<=b).length,1);
      assert(w.note&&w.detail&&w.context&&w.source.startsWith('https:')&&w.place);
      const r=rows.find(row=>row.id===w.id);
      assert(r.credit===w.credit&&r.photo===w.photo);
      if(r.rightsStatus){
        assert.equal(r.rightsStatus,'未核实开放许可');
        assert.equal(w.license,r.rightsStatus);
        assert.deepEqual(r.offered,[]);
      }else assert(r.offered.includes(w.license));
      assert.equal(r.sha256,createHash('sha256').update(read('assets/works/'+w.id+'.jpg')).digest('hex'));
      for(const name of artists(w))assert(artistName(name),name);
      for(const {item} of connections(w,works,tours).related)assert(item);
    }
  });
  test(edition.heading+'城市史话与专题',()=>{
    const history=chronology(works,edition.periods,edition.events);
    assert.equal(history.length,stops);
    assert.deepEqual(new Set(history.map(e=>e.work.city)),new Set(Object.keys(edition.cities)));
    assert.equal(new Set(history.map(e=>e.era)).size,4);
    for(const [i,e] of history.entries()){
      assert(!i||e.work.year>=history[i-1].work.year,e.title);
      assert(e.url.startsWith('https:')&&e.text&&e.connection);
    }
    for(const t of tours){
      assert.equal(chooseEdition(new URLSearchParams({tour:t.slug})),edition);
      assert(t.items.length>1&&t.ids.includes(t.cover)&&tours.some(n=>n.slug===t.story.next));
      for(const id of t.ids)assert(t.cues[id]&&t.story.passages[id]);
      for(const [id,hint] of t.story.pair)assert(t.ids.includes(id)&&hint);
    }
    for(const [a,b,title,tip] of pairs){
      assert(load(editionForWork(a).path).some(w=>w.id===a)&&byId(b)&&title&&tip);
    }
  });
}

test('首页从古希腊最早的陶瓶开始，公元前按先后浏览',()=>{
  assert.equal(chooseEdition(new URLSearchParams()),greece);
  const {works}=prepareCollection(load(greece.path),greece);
  assert.equal(works[0].id,greece.home);
  assert.equal(yearLabel(works[0].year),'公元前760');
  assert.equal(yearLabel(-31,true),'前31');
  assert.equal(yearRange(-480,-324,true),'前480–324');
  assert(works.every((w,i)=>w.year<0&&w.date.includes('公元前')&&(!i||works[i-1].year<=w.year)));
});

test('十四篇时间线按起始年排列，允许年代重叠，各时期都能进入作品',()=>{
  assert.deepEqual(chronologicalEditions.map(e=>e.id),
    ['greece','rome','byzantium','romanesque','gothic','italy','north','baroque','romantic','impression','modern','avant','postwar','contemporary']);
  assert.equal(yearRange(-27,96,true),'前27–公元96');
  const ids=new Set(),slugs=new Set();
  for(const e of chronologicalEditions){
    const works=load(e.path);
    assert.equal(chooseEdition(new URLSearchParams({chapter:e.id})),e);
    for(const [name,a,b] of e.periods)assert(works.some(w=>a<=w.year&&w.year<=b),name);
    for(const w of works){
      assert(!ids.has(w.id)&&w.year!==0&&e.modes.includes(w.kind),w.title);
      ids.add(w.id);
    }
    for(const t of e.routes){
      assert(!slugs.has(t.slug),t.slug);
      slugs.add(t.slug);
    }
  }
  assert.equal(ids.size,838);
  assert.equal(slugs.size,134);
});

test('哥特式城邦专题终章通往意大利篇原作',()=>{
  const links=gothic.routes.find(t=>t.slug==='siena-threshold').story.continueTo;
  assert.deepEqual(links.map(([id])=>id),[3,5]);
  for(const [id,label] of links){
    const target=editionForWork(id);
    assert.equal(target.id,'italy');
    assert(label&&load(target.path).some(w=>w.id===id));
  }
});

test('每篇至少两条画面精读，逐件配有观察点、放大倍率与构图线',()=>{
  for(const edition of chronologicalEditions){
    const readings=edition.routes.filter(t=>t.view==='perspective');
    assert(readings.length>=2,edition.id);
    for(const tour of readings){
      assert(!tour.story.tip?.includes('更换右图'),tour.slug);
      for(const id of tour.ids){
        const plate=tour.studies[id];
        assert(plate?.name && plate.guide.startsWith('M'),id);
        assert(plate.points.length>=2,id);
        for(const [x,y,zoom,label,note] of plate.points){
          assert(x>0 && x<100 && y>0 && y<100 && zoom>1 && label && note,id);
        }
      }
    }
  }
});

test('印象派篇的作者封面、城市坐标与系列作品均可打开',()=>{
  const {works,byId,tours}=prepareCollection(load(impression.path),impression);
  for(const [name,[id,intro]] of Object.entries(impression.artistProfiles)){
    assert.equal(byId(id).artist,name);
    assert(intro);
  }
  const [[south,west],[north,east]]=impression.bounds;
  for(const [city,[lat,lon,,id]] of Object.entries(impression.places)){
    assert.equal(byId(id).city,city);
    assert(south<=lat&&lat<=north&&west<=lon&&lon<=east,city);
  }
  for(const [artist,count] of Object.entries({梵高:20,莫奈:21,雷诺阿:10,塞尚:10,修拉:8,马奈:10})){
    assert.equal(works.filter(w=>w.artist===artist).length,count,artist);
  }
  assert.deepEqual(works.filter(w=>w.title==='青蛙塘').map(w=>w.artist).sort(),['莫奈','雷诺阿'].sort());
  const river=tours.find(t=>t.slug==='renoir-river');
  assert.deepEqual(river.items.map(w=>tourLabel(river,w)),
    ['莫奈《青蛙塘》','雷诺阿《青蛙塘》','船上的午宴','两姐妹·在露台上']);
  assert.equal(works.at(-1).year,1919);
});

test('莫奈干草堆专题依次对读六幅吉维尼作品，作品直链保留所属篇章',()=>{
  const slug='monet-haystacks';
  assert.equal(chooseEdition(new URLSearchParams({tour:slug})),impression);
  const {tours}=prepareCollection(load(impression.path),impression);
  const tour=tours.find(t=>t.slug===slug);
  assert.deepEqual(tour.ids,[1301,1142,1302,1303,1304,1305]);
  assert.deepEqual(tour.story.pair.map(([id])=>id),[1301,1305]);
  for(const w of tour.items){
    assert.equal(w.artist,'莫奈');
    assert.equal(w.city,'吉维尼');
    assert.equal(chooseEdition(new URLSearchParams({work:w.id})),impression);
  }
  assert.equal(editionForWork(1201),modern);
});

test('早期现代艺术的六种媒介均可筛选，新作可从地图、史话和专题到达',()=>{
  const {works,tours,byId}=prepareCollection(load(modern.path),modern);
  const counts={绘画:23,雕塑:7,建筑:12,设计:10,摄影:8,版画:5};
  assert.deepEqual(modern.modes,['全部',...Object.keys(counts)]);
  for(const [kind,n] of Object.entries(counts))assert.equal(works.filter(w=>w.kind===kind).length,n,kind);
  const [[south,west],[north,east]]=modern.bounds;
  for(const [city,[lat,lon,,id]] of Object.entries(modern.places)){
    assert.equal(byId(id).city,city);
    assert(south<=lat&&lat<=north&&west<=lon&&lon<=east,city);
  }
  const featured=new Set(tours.flatMap(t=>t.ids));
  const history=new Set(modern.events.map(([id])=>id));
  for(const w of works.filter(w=>w.id>=1222)){
    assert(featured.has(w.id)&&history.has(w.id),w.title);
  }
});

test('先锋艺术篇支持中外文作者检索，毕加索与杜尚的作品可按门类查找',()=>{
  const records=indexWorks(load(avant.path),(key,name)=>key==='artist'?artistName(name):'',avant.periods);
  for(const [query,ids] of [['Picasso',[1402,1411,1412,1413,1415,1417,1419,1420,1421,1451,1452,1455,1466]],['Duchamp',[1404,1405,1406,1407,1446,1473]]]){
    assert.deepEqual(matching(records,query,{}).map(r=>r.work.id),ids);
  }
  assert.deepEqual(matching(records,'毕加索',{kind:'雕塑'}).map(r=>r.work.id),[1413]);
  assert.deepEqual(matching(records,'杜尚',{kind:'现成品'}).map(r=>r.work.id),[1405,1406,1407,1473]);
});

test('新增篇章的图版类型、城市封面、门类和专题覆盖全部选件',()=>{
  const hashes=new Set();
  for(const edition of [avant,postwar,contemporary]){
    const {works,byId,tours}=prepareCollection(load(edition.path),edition);
    const sources=new Map(load('atlas/'+edition.id+'-sources.json').map(row=>[row.id,row]));
    const covered=new Set(tours.flatMap(t=>t.ids));
    assert.deepEqual(new Set(edition.modes.slice(1)),new Set(works.map(w=>w.kind)));
    assert.deepEqual(new Set(edition.events.map(([id])=>id)),new Set(works.map(w=>w.id)));
    for(const [artist,[cover,intro]] of Object.entries(edition.artistProfiles)){
      assert(artists(byId(cover)).includes(artist)&&intro,artist);
    }
    const [[south,west],[north,east]]=edition.bounds;
    for(const [city,[lat,lon,,cover]] of Object.entries(edition.places)){
      assert.equal(byId(cover).city,city);
      assert(lat>=south&&lat<=north&&lon>=west&&lon<=east,city);
    }
    for(const w of works){
      assert(covered.has(w.id)&&media.includes(w.kind),w.title);
      assert.equal(w.diagram,undefined);
      assert.match(w.photo,/^https:\/\//);
      const row=sources.get(w.id);
      assert(!hashes.has(row.sha256),w.title);
      hashes.add(row.sha256);
      assert.match(row.download,/^https:\/\//);
      if(!w.photo.startsWith('https://commons.wikimedia.org/'))assert(w.photoLabel);
      if(w.id===1411)assert.match(row.download,/museoreinasofia\.es.*DE00050/);
    }
  }
});
