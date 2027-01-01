import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chapterNotes,placeNotes} from '../src/map/annotations.js';
import {chronologicalEditions} from '../src/edition.js';

function inside(ring,[lat,lon]){
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [x,y]=ring[i],[u,v]=ring[j];
    if((y>lat)!==(v>lat)&&lon<x+(u-x)*(lat-y)/(v-y))hit=!hit;
  }
  return hit;
}

test('十四篇海名和地区名的备选锚点与各自底图的海陆一致',()=>{
  const maps=new Map();
  const invalid=[];
  for(const {id,land} of chronologicalEditions){
    if(!maps.has(land))maps.set(land,JSON.parse(readFileSync(new URL('../'+land,import.meta.url))).coordinates);
    const polygons=maps.get(land);
    const notes=chapterNotes(id);
    assert.deepEqual(new Set(notes.map(n=>n.kind)),new Set(['sea','region']));
    for(const {kind,name,anchors} of notes)for(const point of anchors){
      const onLand=polygons.some(([outer,...holes])=>inside(outer,point)&&!holes.some(h=>inside(h,point)));
      if(onLand!==(kind==='region'))invalid.push({id,name,point});
    }
  }
  assert.deepEqual(invalid,[]);
});

test('注记避开障碍和边缘，缩小时隐藏细节，阅读窄图不加注记',()=>{
  const note={kind:'sea',width:60,height:16,angle:30,minZoom:5,anchors:[[5,5],[80,80],[200,100]]};
  const bounds={x:390,y:320};
  const project=([x,y])=>({x,y});
  const obstacles=[{x:80,y:80,width:22,height:22}];
  assert.equal(placeNotes([note],project,bounds,4,obstacles).length,0);
  assert.equal(placeNotes([note],project,{x:390,y:100},6,obstacles).length,0);
  const result=placeNotes([note,{...note,kind:'region'}],project,bounds,6,obstacles);
  assert.deepEqual(result.map(r=>r.anchor),[[200,100]]);
  assert.equal(obstacles.length,1);
});
