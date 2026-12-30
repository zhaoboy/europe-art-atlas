import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {north,northernEdition} from '../src/edition.js';
import {northPeople,crossings} from '../src/northern-people.js';
import {prepareCollection,loadCollection} from '../src/collection.js';
import {artists} from '../src/guide.js';
import {chronology,nearbyStory} from '../src/history.js';
import {connections} from '../src/connections.js';
import {artistName} from '../src/profiles.js';
import {indexWorks,matching} from '../src/catalog-index.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const collection=prepareCollection(JSON.parse(read('atlas/north.json')),north);
const {works,tours,byId}=collection;
const italy=prepareCollection(JSON.parse(read('atlas/works.json')));
const isNorth=query=>northernEdition(new URLSearchParams(query));

test('新旧作品与专题均能独立定位，南北并看的两端都存在',()=>{
  for(const [edition,expected] of [[italy,false],[collection,true]]){
    for(const t of edition.tours)assert.equal(isNorth('tour='+t.slug),expected,t.slug);
    for(const w of edition.works)assert.equal(isNorth('work='+w.id),expected,w.id);
  }
  for(const [a,b,title,tip] of crossings)assert(italy.byId(a)&&byId(b)&&title&&tip);
  assert.equal(isNorth('tour=portraits&work=73'),false);
});

test('北方篇图版、摘要、署名与图源逐件对应',()=>{
  const media=JSON.parse(read('atlas/north-sources.json'));
  assert.equal(works.length,80);
  assert.equal(media.length,works.length);
  assert.equal(new Set(media.map(r=>r.sha256)).size,works.length);
  for(const w of works){
    const row=media.find(r=>r.id===w.id);
    assert(w.credit&&w.context&&w.note&&w.detail&&w.place,w.title);
    assert(['CC0','Public domain'].includes(w.license));
    for(const url of [w.photo,w.source,row.download,row.reference])assert.equal(new URL(url).protocol,'https:');
    assert.equal(createHash('sha256').update(read('assets/works/'+w.id+'.jpg')).digest('hex'),row.sha256);
  }
});

test('史话涵盖所有城市，分期连续，关系和搜索均在当前篇章内',()=>{
  const history=chronology(works,north.periods,north.events);
  assert.equal(history.length,30);
  assert.deepEqual(new Set(history.map(e=>e.work.city)),new Set(Object.keys(north.cities)));
  assert.deepEqual(new Set(history.map(e=>e.era)),new Set([0,1,2,3]));
  for(const [i,e] of history.entries()){
    assert(!i||history[i-1].work.year<=e.work.year);
    assert(e.title&&e.connection&&e.text&&e.source&&e.url.startsWith('https:'));
  }
  for(const w of works){
    assert.equal(nearbyStory(history,w).work.city,w.city);
    assert.equal(north.periods.filter(([,a,b])=>w.year>=a&&w.year<=b).length,1);
    for(const name of artists(w))assert(northPeople[name]?.text&&artistName(name),name);
    const {related,records}=connections(w,works,tours);
    assert(related.every(r=>r.item));
    if(w.patron)assert.equal(records[0].name,w.patron.name);
  }
  const records=indexWorks(works,(k,n)=>k==='city'?north.names[n]:artistName(n),north.periods);
  assert.equal(matching(records,'约赫林克',{}).length,5);
  assert.equal(matching(records,'Dürer',{kind:'版画'}).length,7);
});

test('专题各站、终章与下一站齐全，过期目录会自动重取',async()=>{
  for(const t of tours){
    assert(t.items.length>1&&t.ids.includes(t.cover)&&tours.some(next=>next.slug===t.story.next));
    for(const id of t.ids)assert(t.cues[id]&&t.story.passages[id]);
    for(const [id,hint] of t.story.pair)assert(t.ids.includes(id)&&hint);
  }
  let calls=0;
  const result=await loadCollection(async()=>({ok:true,json:async()=>++calls===1?works.filter(w=>w.id!==169):works}),north,'atlas/north.json');
  assert.equal(calls,2);
  assert.equal(result.byId(169).city,'鲁汶');
});
