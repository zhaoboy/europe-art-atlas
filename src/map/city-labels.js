import {chooseLabelPlacement} from './label-layout.js';

// Keep every marker at its city. Prioritise the selected place, then the
// larger collections. Labels that do not fit reappear on zoom or focus.
export function arrangeCities(map,layer,atlas){
  const {x:width,y:height}=map.getSize();
  const frame=atlas.getBoundingClientRect();
  const obstacles=[];
  for(const control of atlas.querySelectorAll('.caption h1,#summary,#zoom,#history-bar,#compass,#scope.travel,#view-mode')){
    const r=control.getBoundingClientRect();
    if(r.width)obstacles.push({x:r.left-frame.left+r.width/2,y:r.top-frame.top+r.height/2,width:r.width,height:r.height});
  }
  const points=layer.getLayers().map(marker=>{
    const {x,y}=map.latLngToContainerPoint(marker.getLatLng());
    const pin=marker.getElement().querySelector('.city');
    const label=pin.querySelector('span');
    const active=pin.classList.contains('selected');
    const size=active?13:9;
    const dot={x,y,width:size,height:size};
    obstacles.push(dot);
    return {pin,label,dot,active,width:label.offsetWidth,height:label.offsetHeight};
  }).sort((a,b)=>b.active-a.active||b.pin.dataset.size-a.pin.dataset.size);
  for(const point of points){
    const {dot,pin,label,active}=point;
    const result=chooseLabelPlacement({
      cx:dot.x,cy:dot.y,width:point.width,height:point.height,bounds:{width,height},
      obstacles:obstacles.filter(o=>o!==dot),gap:active?10:7,verticalGap:active?10:7,shifts:[0]
    });
    const visible=active||result.free;
    pin.classList.toggle('quiet',!visible);
    label.style.transform=`translate(calc(-50% + ${result.dx}px),calc(-50% + ${result.dy}px))`;
    if(visible)obstacles.push(result.box);
  }
}
