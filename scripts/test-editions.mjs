import { greekPairs } from '../src/greece.js';
import { yearLabel,yearRange } from '../src/dates.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { chronologicalEditions, baroque, greece, gothic, romanesque, byzantium, rome, chooseEdition, editionForWork } from '../src/edition.js';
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
  [baroque,80,34,baroquePairs]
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
      assert(r.offered.includes(w.license)&&r.credit===w.credit&&r.photo===w.photo);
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

test('八篇时间线按起始年排列，允许年代重叠，各时期都能进入作品',()=>{
  assert.deepEqual(chronologicalEditions.map(e=>e.id),
    ['greece','rome','byzantium','romanesque','gothic','italy','north','baroque']);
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
  assert.equal(ids.size,500);
  assert.equal(slugs.size,65);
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
