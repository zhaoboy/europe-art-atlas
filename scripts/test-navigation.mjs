import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chronologicalEditions,greece} from '../src/edition.js';
import {stageBand,chapterSpans,previewPosition} from '../src/timeline.js';
import {mapPlate,plateScale} from '../src/map/plates.js';

const load=edition=>JSON.parse(readFileSync(new URL('../'+edition.path,import.meta.url)));

test('十四篇共用无公元零年的时间尺度，保留时代交叠',()=>{
  const spans=chapterSpans(chronologicalEditions);
  assert.equal(spans[0].left,0);
  assert.equal(spans[1].width,100*626/2825);
  assert.ok(spans[0].width>spans[1].left);
  assert.equal(spans.at(-1).left+spans.at(-1).width,100);
});

test('每件作品的高亮带覆盖当前刻度，不越过相邻阶段',()=>{
  for(const edition of chronologicalEditions){
    const works=load(edition).sort((a,b)=>a.year-b.year);
    works.forEach((w,i)=>{
      const {stage,left,right}=stageBand(edition.periods,works,i);
      const [,a,b]=edition.periods[stage];
      works.forEach(({year},j)=>{
        const x=100*j/(works.length-1);
        assert.equal(x>=left&&x<=100-right,year>=a&&year<=b);
      });
      assert.deepEqual(stageBand(edition.periods,[w],0),{stage,left:0,right:0});
    });
  }
});

test('手机首尾预览不越界，指针保持对准当前作品',()=>{
  const rect={left:100,width:185};
  for(const i of [0,25,49]){
    const {left,offset}=previewPosition(i,50,rect,254,320);
    assert.ok(left+rect.left>=135&&left+rect.left<=185);
    assert.ok(Math.abs(left+offset-(5+i/49*175))<1e-8);
  }
});

test('代表作遵循城市和筛选范围，选中作品优先于代表作',()=>{
  for(const edition of chronologicalEditions){
    const works=load(edition);
    for(const w of works){
      const items=works.filter(x=>x.city===w.city);
      assert.equal(mapPlate(edition,w.city,items,w).work,w);
      assert.equal(mapPlate(edition,w.city,[w],{}).work,w);
    }
  }
  const items=load(greece).filter(w=>w.city==='德尔斐');
  assert.equal(mapPlate(greece,'德尔斐',items,{}).work.id,527);
});

test('放大后允许更多图版，次要图版始终小于当前图版',()=>{
  for(const [width,height] of [[390,310],[896,575],[1440,840]]){
    const overview=plateScale(width,height,0);
    const detail=plateScale(width,height,3);
    assert.ok(detail.secondary<detail.active&&detail.secondary>overview.secondary);
    assert.ok(detail.limit>overview.limit);
  }
});
