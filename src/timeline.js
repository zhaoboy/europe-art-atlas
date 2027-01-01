// Equal intervals represent works (or stops), including works with the same date.
export function stageAt(periods,year){
  return periods.findIndex(([,start,end])=>year>=start&&year<=end);
}

export function stageBand(periods,items,index){
  const stage=stageAt(periods,items[index].year);
  if(stage<0)return null;
  const [,start,end]=periods[stage];
  const inside=w=>w&&w.year>=start&&w.year<=end;
  let from=index,to=index;
  while(inside(items[from-1]))from--;
  while(inside(items[to+1]))to++;
  const step=100/Math.max(1,items.length-1);
  return {stage,left:Math.max(0,(from-.5)*step),right:Math.max(0,(items.length-1-to-.5)*step)};
}

// Map historical years to a single continuous axis without a year zero.
export function chapterSpans(chapters){
  const ordinal=year=>year<0?year:year-1;
  const spans=chapters.map(({periods})=>[ordinal(periods[0][1]),ordinal(periods.at(-1)[2])+1]);
  const first=Math.min(...spans.map(([a])=>a));
  const last=Math.max(...spans.map(([,b])=>b));
  return spans.map(([a,b])=>({left:100*(a-first)/(last-first),width:100*(b-a)/(last-first)}));
}

export function previewPosition(index,count,rect,width,viewport){
  const tick=5+index/Math.max(1,count-1)*(rect.width-10);
  const x=Math.max(width/2+8,Math.min(viewport-width/2-8,rect.left+tick));
  return {left:x-rect.left,offset:rect.left+tick-x};
}
