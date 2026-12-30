// Store BCE dates as negative numbers for sorting. There is no year zero.
export function yearLabel(year, compact=false){
  return year<0?(compact?'前':'公元前')+Math.abs(year):String(year);
}
export function yearRange(start,end,compact=false){
  const first=yearLabel(start,compact);
  const last=start<0&&end<0?Math.abs(end):(start<0?'公元':'')+yearLabel(end,compact);
  return first+(compact?'–':' — ')+last;
}
