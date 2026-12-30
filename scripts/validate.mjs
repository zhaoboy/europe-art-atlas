import { chapters, chronology, nearbyStory } from '../src/history.js';
import { readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { cities, periods, routes, origins, artists } from '../src/guide.js';

import { buildings } from '../src/studies.js';

const works=JSON.parse(readFileSync(new URL('../atlas/works.json',import.meta.url)));
const ids=new Set();
for(const w of works){
  assert(Number.isInteger(w.id)&&!ids.has(w.id), '重复或无效编号 '+w.id);
  ids.add(w.id);
  assert(cities[w.city],w.city);
  assert(['绘画','雕塑','建筑'].includes(w.kind),w.kind);
  assert.equal(w.year,Number(w.date.match(/\d{4}/)[0]));
  assert.equal(periods.filter(([,a,b])=>a<=w.year&&w.year<=b).length,1);
  for(const key of ['artist','title','place','note','license','credit'])assert(w[key]?.trim(),w.id+' '+key);
  for(const key of ['photo','source'])assert.equal(new URL(w[key]).protocol,'https:');
  assert(statSync(new URL('../assets/works/'+w.id+'.jpg',import.meta.url)).size>1000);
}
const slugs=new Set();
for(const {slug, view, ids:stops, cues, story, studies:plates, cover, title, theme, description} of routes){
  assert(slug&&!slugs.has(slug),slug);
  slugs.add(slug);
  assert(title&&theme&&description&&ids.has(cover),slug);
  assert(stops.every(id=>cues[id]?.trim()),slug);
  assert(stops.length>1);
  assert.equal(new Set(stops).size,stops.length,slug);
  assert(stops.includes(cover),slug);
  if(story){
    assert(story.minutes>0&&story.opening&&story.intro&&story.question&&story.prompt&&story.takeaway,slug);
    assert(stops.every(id=>story.passages[id]?.trim()),slug);
    assert(routes.some(t=>t.slug===story.next&&t.slug!==slug),slug);
    assert.equal(story.pair.length,2);
    assert.notEqual(story.pair[0][0],story.pair[1][0]);
    for(const [id,hint] of story.pair)assert(stops.includes(id)&&hint.trim(),slug);
  }
  if(view==='triptych')assert.equal(stops.length,3);
  for(const id of stops){
    assert(ids.has(id),id);
    if(view==='perspective'){
      const study=plates[id];
      assert(study?.guide&&study.name&&study.points.length===2,id);
      for(const [x,y,scale,label,text] of study.points){
        assert(x>0&&x<100&&y>0&&y<100&&scale>1&&label&&text,id);
      }
      if(study.file){
        assert(statSync(new URL('../'+study.file,import.meta.url)).size>1000);
        assert(study.title&&new URL(study.source).protocol==='https:');
      }
    }
    if(view==='architecture'){
      const ref=buildings[id];
      assert(ref?.name&&ref.detail&&ref.form&&ref.position,id);
      assert(stops.includes(ref.pair)&&ref.pair!==id,id);
    }
  }
}
for(const id of Object.keys(origins))assert(ids.has(+id),id);
const visited=new Set();
let route=routes[0];
while(route&&!visited.has(route.slug)){
  visited.add(route.slug);
  route=routes.find(t=>t.slug===route.story?.next);
}
assert.equal(visited.size,routes.length,'下一站应串联全部专题');
assert.equal(route,routes[0],'最后一站应回到首个专题');
console.log(works.length+' 件作品，'+new Set(works.flatMap(artists)).size+' 位艺术家，'+new Set(works.map(w=>w.city)).size+' 座城市，'+routes.length+' 条路线');

const history=chronology(works,periods);
assert.equal(chapters.length,periods.length);
assert.deepEqual(new Set(history.map(e=>e.work.city)),new Set(Object.keys(cities)));
assert.equal(new Set(history.map(e=>e.work.id)).size,history.length);
assert.equal(new Set(history.map(e=>e.era)).size,chapters.length);
for(const [i,e] of history.entries()){
  assert(!i||history[i-1].work.year<=e.work.year,e.title);
  assert(e.connection&&e.title&&e.text&&e.source&&chapters[e.era]);
  assert.equal(new URL(e.url).protocol,'https:');
}
console.log(chapters.length+' 章城市史话，'+history.length+' 站');

for(const w of works)assert.equal(nearbyStory(history,w).work.city,w.city);
