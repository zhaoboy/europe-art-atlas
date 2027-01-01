import {overlapArea} from './label-layout.js';

// Each alternative is a geographic anchor, never a screen-space offset.
// Regions describe cultural geography across a chapter, without political borders.
// Entries contain angle, minimum zoom, then one or more [latitude, longitude] pairs.
const seas={
  爱琴海:[-12,5,[38.5,25.5],[39.75,25.3],[39.35,25.1],[37.15,25.85]],
  爱奥尼亚海:[-17,4,[37.2,18.8],[36.5,18.4],[35.88,18.45],[38.4,18.8]],
  亚得里亚海:[34,5.4,[42.2,16.7],[43.55,14.3],[41.4,18.1]],
  第勒尼安海:[-12,4,[39.9,12.3],[40.5,11.6],[39.3,13.4]],
  利古里亚海:[-12,6.6,[43.45,8.7],[43.55,9.2]],
  地中海:[-6,3,[38,6.5],[37.8,5.3],[34.2,19],[34,28]],
  黑海:[-7,3,[43.4,34],[43,31.8]],
  北海:[-12,3,[55,3],[54,2],[53.4,2.7]],
  波罗的海:[-25,4,[56.2,18.6],[55.45,16.4]],
  英吉利海峡:[-15,5.8,[49.7,-3],[50.1,-1.4]],
  比斯开湾:[-15,4,[45.9,-5.4],[45.5,-4.1]],
  大西洋:[-18,3,[44,-13],[48,-13],[39,-12]]
};
const regions={
  马其顿:[0,5.5,[40.95,22.45],[40.65,21.6]],
  色雷斯:[0,4,[41.8,25.7],[41.6,26.6],[42.45,26.95]],
  小亚细亚:[0,4,[39.2,31.6],[38.4,30.5]],
  伯罗奔尼撒:[0,7.6,[37.45,22.1]],
  阿提卡:[0,8.3,[38.14,23.74]],
  西西里:[0,6.6,[37.56,14.2]],
  高卢:[0,4,[46.6,2.4],[47.5,3.2]],
  不列颠:[0,4,[52.7,-1.7]],
  伊比利亚:[0,4,[40.2,-3.5],[39.3,-4.6]],
  达尔马提亚:[23,6.8,[43.85,16.15]],
  英格兰:[0,4,[52.8,-1.6],[52.2,-1.1]],
  尼德兰:[0,6,[51.6,4.8],[52.1,5.45]],
  巴伐利亚:[0,5,[48.7,11.75],[48.25,12.3]],
  萨克森:[0,5.6,[51.05,13.2]],
  勃艮第:[0,5.5,[47.05,4.5],[47.65,4.1]],
  诺曼底:[0,6,[49.05,.2]],
  卡斯蒂利亚:[0,5,[41.7,-4.1],[40.2,-3.4]],
  加泰罗尼亚:[0,6.5,[41.85,1.45]],
  托斯卡纳:[0,6.5,[43.25,11.25],[43,11.1]],
  翁布里亚:[0,7.4,[42.9,12.52]],
  伦巴第:[0,6,[45.6,9.75],[45.32,10]]
};
const chapters={
  greece:['爱琴海 爱奥尼亚海 亚得里亚海 第勒尼安海','色雷斯 马其顿 小亚细亚 伯罗奔尼撒 阿提卡 西西里'],
  rome:['地中海 黑海 比斯开湾 亚得里亚海 第勒尼安海 爱琴海 北海','高卢 伊比利亚 不列颠 小亚细亚 达尔马提亚 西西里'],
  byzantium:['黑海 地中海 爱琴海 亚得里亚海 爱奥尼亚海 北海','小亚细亚 色雷斯 马其顿 西西里 英格兰'],
  romanesque:['比斯开湾 地中海 北海 英吉利海峡 利古里亚海','英格兰 勃艮第 卡斯蒂利亚 伦巴第 诺曼底 加泰罗尼亚 托斯卡纳'],
  gothic:['北海 比斯开湾 地中海 英吉利海峡 亚得里亚海','英格兰 勃艮第 卡斯蒂利亚 伦巴第 托斯卡纳 翁布里亚'],
  italy:['亚得里亚海 第勒尼安海 利古里亚海 爱奥尼亚海','伦巴第 托斯卡纳 翁布里亚 达尔马提亚'],
  north:['北海 波罗的海 英吉利海峡 比斯开湾','尼德兰 英格兰 巴伐利亚 萨克森 勃艮第'],
  romantic:['北海 英吉利海峡 第勒尼安海','英格兰 尼德兰 诺曼底 托斯卡纳'],
  impression:['英吉利海峡 北海 比斯开湾','诺曼底 尼德兰 勃艮第'],
  avant:['英吉利海峡 比斯开湾 地中海','英格兰 诺曼底 勃艮第'],
  postwar:['北海 英吉利海峡','英格兰 尼德兰 萨克森 伦巴第'],
  contemporary:['北海 比斯开湾 英吉利海峡','英格兰 尼德兰 诺曼底 伦巴第'],
  modern:['北海 波罗的海 英吉利海峡','萨克森 巴伐利亚 尼德兰 勃艮第'],
  baroque:['北海 地中海 比斯开湾 大西洋 亚得里亚海 第勒尼安海','英格兰 伊比利亚 尼德兰 萨克森 托斯卡纳 西西里']
};

export function chapterNotes(id){
  return chapters[id].flatMap((names,i)=>names.split(' ').map(name=>{
    const [angle,minZoom,...anchors]=(i?regions:seas)[name];
    return {name,kind:i?'region':'sea',angle,minZoom,anchors};
  }));
}

export function placeNotes(notes,project,{x:width,y:height},zoom,obstacles){
  const result=[];
  if(height<160)return result;
  const limit=Math.min(7,Math.max(2,Math.round(width*height/100000)));
  const occupied=obstacles.slice();
  // Interleave the two kinds so a broad sea never exhausts the budget.
  const groups=['sea','region'].map(kind=>notes.filter(note=>note.kind===kind));
  for(let i=0;i<Math.max(...groups.map(group=>group.length));i++){
    for(const group of groups){
      const note=group[i];
      if(!note||zoom<note.minZoom)continue;
      const radians=Math.abs(note.angle)*Math.PI/180;
      const cos=Math.cos(radians),sin=Math.sin(radians);
      const w=note.width*cos+note.height*sin,h=note.width*sin+note.height*cos;
      for(const anchor of note.anchors){
        const {x,y}=project(anchor);
        if(Math.min(x,width-x)<w/2+10||Math.min(y,height-y)<h/2+10)continue;
        const box={x,y,width:w,height:h};
        if(occupied.some(o=>overlapArea(o,box,width<600?4:7)))continue;
        result.push({note,anchor});
        occupied.push({...box,width:w+48,height:h+32});
        if(result.length===limit)return result;
        break;
      }
    }
  }
  return result;
}

export function createNotes(map,pane,id){
  const notes=chapterNotes(id);
  for(const note of notes){
    const el=document.createElement('span');
    el.className='atlas-note leaflet-zoom-hide '+note.kind;
    el.textContent=note.name;
    el.setAttribute('aria-hidden','true');
    el.style.setProperty('--tilt',note.angle+'deg');
    pane.append(el);
    note.el=el;
  }
  return obstacles=>{
    for(const note of notes){
      note.width=note.el.offsetWidth;
      note.height=note.el.offsetHeight;
    }
    const visible=placeNotes(notes,p=>map.latLngToContainerPoint(p),map.getSize(),map.getZoom(),obstacles);
    for(const note of notes){
      const match=visible.find(item=>item.note===note);
      if(match){
        const {x,y}=map.latLngToLayerPoint(match.anchor);
        note.el.style.left=x+'px';
        note.el.style.top=y+'px';
      }
      note.el.classList.toggle('shown',!!match);
    }
  };
}
