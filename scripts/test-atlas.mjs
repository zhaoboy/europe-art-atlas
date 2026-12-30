import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { routes,artists,cities } from '../src/guide.js';
import { people,ties } from '../src/people.js';
import { connections } from '../src/connections.js';
import { events } from '../src/history.js';
import { patrons } from '../src/patrons.js';
import { artistName } from '../src/profiles.js';
import { names } from '../src/places.js';
import { indexWorks, matching } from '../src/catalog-index.js';
import { studies } from '../src/studies.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const load=name=>JSON.parse(read('atlas/'+name+'.json'));
const works=load('works');
const byId=new Map(works.map(w=>[w.id,w]));
const makers=new Set(works.flatMap(artists));

test('每份图版与原始记录、署名和文件摘要一致',()=>{
  const rows=['original-photos','paintings-sources','object-photos'].flatMap(load);
  assert.deepEqual(new Set(rows.map(r=>r.id)),new Set([...byId.keys(),'lamentation']));
  const seen=new Set();
  for(const r of rows){
    const work=r.id==='lamentation'?{photo:studies[1].source,credit:byId.get(1).artist,license:'Public domain'}:byId.get(r.id);
    for(const key of ['photo','credit','license'])assert.equal(r[key],work[key],r.id+' '+key);
    if(r.offered)assert(r.offered.includes(work.license));
    const bytes=read('assets/works/'+r.id+'.jpg');
    assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256,r.id);
    assert(!seen.has(r.sha256),'重复图像 '+r.id);
    seen.add(r.sha256);
  }
});

test('署名、城市、人物关系均可查，作品关联双向可达',()=>{
  for(const name of makers){
    assert(artistName(name),name);
    const p=people[name];
    assert(p?.text&&p.dates&&new URL(p.source).protocol==='https:',name);
  }
  for(const t of ties){
    assert(makers.has(t.from)&&makers.has(t.to)&&t.from!==t.to&&t.note&&t.relation);
    assert.equal(new URL(t.source).protocol,'https:');
  }
  const graph=new Map();
  for(const w of works){
    assert(names[w.city]&&cities[w.city]);
    const near=connections(w,works,routes).related;
    assert(near.length,w.id);
    graph.set(w.id,near.map(({item})=>item.id));
  }
  for(const [id,others] of graph)for(const other of others){
    assert.notEqual(id,other);
    assert(graph.get(other).includes(id));
  }
});

test('委托资料有角色、依据、限定及来源，每站都有关联，目录能检索',()=>{
  const records=indexWorks(works,()=> '');
  for(const p of patrons){
    assert(p.name&&p.note&&p.relation&&p.certainty&&byId.has(p.work));
    assert.equal(new URL(p.source).protocol,'https:');
    assert(matching(records,p.name,{}).some(r=>r.work.id===p.work));
  }
  for(const [id] of events)assert(patrons.some(p=>p.work===id),id);
  assert(patrons.some(p=>p.work===16&&p.certainty==='推定'));
});

import { loadCollection } from '../src/collection.js';

test('旧版 70 件目录与新版专题混用时自动重取，肖像专题恢复',async()=>{
  const paths=[];
  const result=await loadCollection(async (path,options)=>{
    assert.equal(options.cache,'no-store');
    paths.push(path);
    return Response.json(paths.length===1?works.filter(w=>w.id<=70):works);
  });
  assert.equal(new Set(paths).size,2);
  assert.deepEqual(result.tours.find(t=>t.slug==='portraits').items.map(w=>w.id),[73,85,86]);
});

test('两次缺失同一作品时说明专题与编号，不读取空对象的 city',async()=>{
  let attempts=0;
  await assert.rejects(loadCollection(async()=>{
    attempts++;
    return Response.json(works.filter(w=>w.id!==73));
  }),/侧脸转过来之后.*73/);
  assert.equal(attempts,2);
});
