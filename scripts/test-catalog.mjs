import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { indexWorks, matching, groupBy, paginate } from '../src/catalog-index.js';
import { artistName } from '../src/profiles.js';
import { artists, periods } from '../src/guide.js';

const works=JSON.parse(readFileSync(new URL('../atlas/works.json',import.meta.url)));
const records=indexWorks(works,(key,name)=>key==='artist'?artistName(name):'');

test('每件作品只属于一个时期、门类和城市，合作作品进入各自的艺术家索引',()=>{
  for(const key of ['era','kind','city']){
    const grouped=groupBy(records,key).flatMap(g=>g.items);
    assert.equal(grouped.length,works.length);
    assert.equal(new Set(grouped).size,works.length);
  }
  const makers=groupBy(records,'artist');
  for(const record of records){
    for(const name of artists(record.work)){
      assert(makers.find(g=>g.name===name).items.includes(record));
      assert.equal(matching([record],'',{artist:name}).length,1);
    }
  }
});

test('多词搜索支持中文、原名、阶段、场馆和年份，不重复计算作品',()=>{
  const sample=records.find(r=>r.work.title==='维纳斯的诞生');
  const query='《维纳斯的诞生》 BOTTICELLI 佛罗伦萨 1485';
  assert.deepEqual(matching(records,query,{}),[sample]);
  assert(matching(records,sample.work.place+' '+sample.era,{}).includes(sample));
  assert.deepEqual(matching(records,'不存在的展品',{}),[]);
});

test('更换其中一个筛选项时，其他条件继续生效',()=>{
  const filters={era:periods[2][0],kind:'绘画',city:'罗马'};
  const selected=matching(records,'',filters);
  assert(selected.length>0);
  const alternatives=matching(records,'',filters,'kind');
  assert(alternatives.length>selected.length);
  assert(alternatives.every(r=>r.era===filters.era&&r.city===filters.city));
  assert.deepEqual(alternatives.filter(r=>r.kind==='绘画'),selected);
});

test('大目录只取当前页，超出范围时回到最近的有效页',()=>{
  const examples=Array.from({length:10003},(_,i)=>i+1);
  const last=paginate(examples,9999,8);
  assert.equal(last.pages,1251);
  assert.equal(last.number,1251);
  assert.deepEqual(last.items,[10001,10002,10003]);
  assert.equal(paginate(examples,0,8).number,1);
  assert.deepEqual(paginate([],3,8).items,[]);
  assert.deepEqual(Array.from({length:last.pages},(_,i)=>paginate(examples,i+1,8).items).flat(),examples);
});
