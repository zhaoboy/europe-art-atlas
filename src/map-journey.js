import { yearLabel } from './dates.js';
// Consecutive works in one city share a stop. A later return is a new stop.
export function itinerary(items, current) {
  const stops = [];
  let at = 0;
  for (const work of items) {
    if (stops.at(-1)?.city !== work.city) stops.push(work);
    if (work === current) at = stops.length - 1;
  }
  if (stops.length < 2) return null;

  // Reuse a lane on repeated trips in the same direction. The stop list
  // retains every visit, including multiple returns to the same city.
  const lanes = new Map();
  const active = Math.max(1, at);
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i-1].city;
    const to = stops[i].city;
    const key = from + '→' + to;
    if (!lanes.has(key) || i === active) {
      lanes.set(key, {from, to, active:i === active, past:i < active});
    }
  }
  return {stops, at, lanes:[...lanes.values()].sort((a,b)=>Number(a.active)-Number(b.active))};
}

export function createJourneyLayer(map, cities) {
  const pane = map.createPane('journey');
  pane.style.zIndex = 425;
  pane.style.pointerEvents = 'none';
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('class','journey-lines leaflet-zoom-hide');
  pane.append(svg);
  let route;

  function draw() {
    if (!route) {
      svg.replaceChildren();
      return;
    }
    svg.innerHTML = route.lanes.map(({from,to,active,past})=>{
      const a = map.latLngToLayerPoint(cities[from]);
      const b = map.latLngToLayerPoint(cities[to]);
      const dx = b.x-a.x, dy = b.y-a.y;
      const length = Math.hypot(dx,dy);
      if (!length) return '';
      // In this local coordinate system the destination lies on the x-axis.
      // Reversing direction also reverses the normal, separating return trips.
      const bend = Math.min(85,length*.19);
      const path = `M0 0 Q${length/2} ${-2*bend} ${length} 0`;
      const size = Math.min(1,length/74);
      const angle = Math.atan2(dy,dx)*180/Math.PI;
      return `<g class="leg ${active?'active':past?'past':''}" data-from="${from}" data-to="${to}"
        transform="translate(${a.x} ${a.y}) rotate(${angle})">
        <path class="outline" d="${path}"/>
        <path class="line" d="${path}"/>
        <path class="arrow" transform="translate(${length/2} ${-bend}) scale(${size})"
          d="M11 0 L-9 -7 L-5 0 L-9 7 Z"/>
        ${active?'<circle r="3.7"><animateMotion dur="3s" repeatCount="indefinite" path="'+path+'"/></circle>':''}
      </g>`;
    }).join('');
  }
  map.on('zoomend viewreset moveend',draw);
  return next => { route = next; draw(); };
}

export function renderStops(host, route, select) {
  if (!route) return;
  const {at,stops} = route;
  const rail = document.createElement('nav');
  rail.setAttribute('aria-label','按作品顺序切换城市');
  rail.innerHTML = stops.map((w,i)=>`
    <button aria-current="${i===at?'step':'false'}" title="${w.date} · ${w.title}">
      <b>${i+1}</b><span>${w.city}<time>${yearLabel(w.year,true)}</time></span>
    </button>`).join('<i aria-hidden="true">→</i>');
  host.prepend(rail);
  const buttons = rail.querySelectorAll('button');
  buttons.forEach((b,i)=>b.onclick=()=>{
    select(stops[i]);
    host.querySelector('[aria-current="step"]')?.focus({preventScroll:true});
  });
  const current = buttons[at];
  rail.scrollLeft = current.offsetLeft + (current.offsetWidth-rail.clientWidth)/2;
}
