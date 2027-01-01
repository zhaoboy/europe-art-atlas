// The footer stays fixed. Divide only the remaining space between map and card.
export function setupWorkPanel(handle,resizeAtlas){
  const main=handle.closest('main');
  const footer=main.querySelector('footer');
  const card=main.querySelector('#card');
  const stops=['map','browse','read'];
  const names=['地图探索','默认浏览','深度阅读'];
  let index=1,drag=null;
  function snap(next){
    index=Math.max(0,Math.min(2,next));
    main.dataset.panel=stops[index];
    main.style.removeProperty('--drag-height');
    handle.setAttribute('aria-label',names[index]+'，上下拖动调整作品面板，点击切换至'+names[(index+1)%3]);
    if(index===0)card.scrollTop=0;
  }
  snap(index);
  handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    handle.setPointerCapture(e.pointerId);
    const space=main.clientHeight-footer.offsetHeight;
    const heights=[Math.min(space*.75,space-148),space*.45,Math.max(space*.15,96)];
    drag={id:e.pointerId,y:e.clientY,heights,height:heights[index]};
  };
  handle.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const {heights,y}=drag;
    if(!drag.moved&&Math.abs(e.clientY-y)<5)return;
    drag.moved=true;
    drag.height=Math.min(heights[0],Math.max(heights[2],heights[index]+e.clientY-y));
    main.style.setProperty('--drag-height',drag.height+'px');
  };
  handle.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    const {moved,heights,height}=drag;
    drag=null;
    if(!moved)return snap((index+1)%3);
    snap(heights.reduce((best,h,i)=>Math.abs(h-height)<Math.abs(heights[best]-height)?i:best,index));
    // The final pointer position can already match the stop, with no further resize.
    resizeAtlas();
  };
  handle.onlostpointercapture=handle.onpointercancel=e=>{
    if(drag?.id===e.pointerId){drag=null;snap(index);resizeAtlas()}
  };
  handle.onclick=e=>{if(!e.detail)snap((index+1)%3)};
  handle.onkeydown=e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      snap(index+(e.key==='ArrowUp'?1:-1));
    }
  };
}
