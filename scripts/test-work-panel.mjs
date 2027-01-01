import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setupWorkPanel} from '../src/work-panel.js';

function panel(){
  const style=new Map();
  const card={scrollTop:80};
  const main={
    dataset:{},clientHeight:764,
    querySelector:selector=>selector==='footer'?{offsetHeight:78}:card,
    style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)}
  };
  const grip={closest:()=>main,setAttribute(){},setPointerCapture(){}};
  setupWorkPanel(grip,()=>{});
  const pointer=clientY=>({pointerId:1,button:0,isPrimary:true,clientY});
  return {grip,style,card,pointer,state:main.dataset};
}

test('作品面板拖动有上下限，松开吸附，取消恢复原档',()=>{
  const {grip,style,pointer,state}=panel();
  assert.equal(state.panel,'browse');
  grip.onpointerdown(pointer(400));
  grip.onpointermove(pointer(0));
  assert.equal(Math.round(parseFloat(style.get('--drag-height'))),103);
  grip.onpointerup(pointer(0));
  assert.equal(state.panel,'read');
  assert.equal(style.size,0);
  grip.onpointerdown(pointer(190));
  grip.onpointermove(pointer(830));
  assert.equal(style.get('--drag-height'),'514.5px');
  grip.onpointercancel(pointer(830));
  assert.equal(state.panel,'read');
  assert.equal(style.size,0);
});

test('轻触只切换一档，键盘可以往返，地图探索回到作品标题',()=>{
  const {grip,card,pointer,state}=panel();
  grip.onpointerdown(pointer(400));
  grip.onpointerup(pointer(400));
  grip.onclick({detail:1});
  assert.equal(state.panel,'read');
  grip.onclick({detail:0});
  assert.equal(state.panel,'map');
  assert.equal(card.scrollTop,0);
  grip.onkeydown({key:'ArrowUp',preventDefault(){}});
  assert.equal(state.panel,'browse');
  grip.onkeydown({key:'ArrowDown',preventDefault(){}});
  assert.equal(state.panel,'map');
});
