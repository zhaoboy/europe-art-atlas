import { readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { cities, periods, routes, origins, artists } from '../src/guide.js';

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
for(const [, , stops] of routes){
  assert(stops.length>1);
  for(const id of stops)assert(ids.has(id),id);
}
for(const id of Object.keys(origins))assert(ids.has(+id),id);
console.log(works.length+' 件作品，'+new Set(works.flatMap(artists)).size+' 位艺术家，'+new Set(works.map(w=>w.city)).size+' 座城市，'+routes.length+' 条路线');
