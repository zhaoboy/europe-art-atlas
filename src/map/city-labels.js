import {plateScale} from './plates.js';
import {chooseLabelPlacement,overlapArea} from './label-layout.js';

// Keep every marker at its city. Prioritise the selected place, then the
// larger collections. Labels that do not fit reappear on zoom or focus.
export function arrangeCities(map,layer,atlas){
  const {x:width,y:height}=map.getSize();
  const frame=atlas.getBoundingClientRect();
  const obstacles=[];
  for(const control of atlas.querySelectorAll('.caption small,.caption h1,#tour-cue,#summary,.attr,#zoom,#history-bar,#compass,#scope.travel,#view-mode')){
    const r=control.getBoundingClientRect();
    if(r.width)obstacles.push({x:r.left-frame.left+r.width/2,y:r.top-frame.top+r.height/2,width:r.width,height:r.height});
  }
  const points=layer.getLayers().map(marker=>{
    const {x,y}=map.latLngToContainerPoint(marker.getLatLng());
    const pin=marker.getElement().querySelector('.city');
    const label=pin.querySelector('span');
    const active=pin.classList.contains('selected');
    const size=active?20:9;
    const dot={x,y,width:size,height:size};
    obstacles.push(dot);
    return {pin,label,dot,active,width:label.offsetWidth,height:label.offsetHeight};
  }).sort((a,b)=>b.active-a.active||b.pin.dataset.size-a.pin.dataset.size);
  const placed=[];
  const scale=plateScale(width,height,map.getZoom()-map.getMinZoom());
  for(const point of points){
    const {dot,pin,label,active}=point;
    const result=chooseLabelPlacement({
      cx:dot.x,cy:dot.y,width:point.width,height:point.height,bounds:{width,height},
      obstacles:obstacles.filter(o=>o!==dot),gap:active?13:7,verticalGap:active?13:7,shifts:[0]
    });
    const visible=active||result.free;
    pin.classList.toggle('quiet',!visible);
    label.style.transform=`translate(calc(-50% + ${result.dx}px),calc(-50% + ${result.dy}px))`;
    point.visible=visible;
    if(visible)obstacles.push(result.box);
    // Reserve the current artwork before placing secondary names.
    if(active)arrangePlates([point],obstacles,width,height,placed,scale);
  }
  arrangePlates(points.filter(p=>!p.active),obstacles,width,height,placed,scale);
  // Route lines have priority over background lettering only.
  for(const path of atlas.querySelectorAll('.leg .line')){
    const r=path.getBoundingClientRect();
    obstacles.push({x:r.left-frame.left+r.width/2,y:r.top-frame.top+r.height/2,width:r.width,height:r.height});
  }
  return obstacles;
}

// Use the space left after placing the names. A leader must also have
// a clear path to its own dot, especially on the crowded Aegean coast.
function arrangePlates(points,obstacles,width,height,placed,scale){
  points.sort((a,b)=>(b.pin.dataset.priority||0)-(a.pin.dataset.priority||0));
  for(const {pin,dot,visible,active} of points){
    const radius=active?scale.active:scale.secondary;
    const plate=pin.nextElementSibling;
    if(!plate)continue;
    plate.hidden=true;
    if(!visible||radius<17||placed.length>=scale.limit||
       dot.x<0||dot.x>width||dot.y<0||dot.y>height)continue;
    let best;
    const steps=active?48:24;
    const distances=active?[1.8,2.3,3,3.8,4.6]:[1.95,2.65,3.35];
    for(const factor of distances)for(let i=0;i<steps;i++){
      const distance=radius*factor;
      const angle=i*2*Math.PI/steps;
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const along=(distance,size)=>({
        x:dot.x+dx*distance,y:dot.y+dy*distance,width:size,height:size
      });
      const box=along(distance,radius*2+10);
      const margin=radius+10;
      if(box.x<margin||box.x>width-margin||box.y<margin||box.y>height-margin)continue;
      if(obstacles.some(o=>overlapArea(o,box)))continue;
      const line=[];
      for(let d=active?12:8;d<distance-radius;d+=5)line.push(along(d,5));
      if(line.some(part=>obstacles.some(o=>o!==dot&&overlapArea(part,o,0))))continue;
      const spacing=Math.min(...placed.map(o=>Math.hypot(o.x-box.x,o.y-box.y)));
      if(spacing<radius*3.2)continue;
      const score=-1.25*distance+Math.min(spacing,5*radius)+Math.min(box.x,width-box.x,box.y,height-box.y,2*radius);
      if(!best||score>best.score)best={score,box,line,angle,distance};
    }
    if(!best){
      // A tighter frame can fit between nearby towns without covering a dot.
      if(active&&Math.round(radius*.73)>scale.secondary)arrangePlates([{pin,dot,visible,active}],obstacles,width,height,placed,
        {...scale,active:Math.round(radius*.73)});
      continue;
    }
    const {box,line,angle}=best;
    placed.push(box);
    obstacles.push(box,...line);
    plate.style.cssText=`left:${box.x-dot.x}px;top:${box.y-dot.y}px;--radius:${radius}px;--angle:${angle}rad;--distance:${best.distance}px`;
    const img=plate.firstElementChild;
    if(!img.src)img.src=img.dataset.src;
    plate.hidden=false;
  }
}
