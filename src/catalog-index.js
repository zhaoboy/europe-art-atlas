import { yearLabel } from './dates.js';
import { patrons } from './patrons.js';
import { periods, artists } from './guide.js';

export const axes={era:'时期',kind:'门类',artist:'艺术家',city:'城市'};
export const media=['建筑','雕塑','绘画','版画','素描','陶绘','工艺','设计','摄影','现成品','拼贴','观念艺术','装置','公共艺术','街头艺术'];
const order={era:periods.map(p=>p[0]),kind:media};
const collator=new Intl.Collator('zh-CN');
export const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[·・《》]/gu,'');

// One record per work, even when more than one artist is credited.
export function indexWorks(works,alias,stages=periods){
  return works.map(work=>{
    const {title,date,artist,kind,city,place,year}=work;
    const era=stages.find(([,a,b])=>a<=year&&year<=b)?.[0]||'未分期';
    const makers=[...new Set(artists(work))];
    const text=normalize([title,date,yearLabel(year),artist,kind,city,place,era,work.context,work.patron?.name,work.patron?.relation,alias('city',city),
      ...patrons.filter(p=>p.work===work.id).map(p=>p.name+' '+p.relation),
      ...makers.map(name=>alias('artist',name))].join(' '));
    return {work,era,kind,city,artist:makers,text};
  });
}

export function matching(records,query,filters,except){
  const words=normalize(query).trim().split(/\s+/).filter(Boolean);
  const tests=Object.entries(filters).filter(([key,value])=>key!==except&&value);
  return records.filter(record=>tests.every(([key,value])=>
    key==='artist'?record.artist.includes(value):record[key]===value
  )&&words.every(word=>record.text.includes(word)));
}

// Groups refer to the same records. Only the current page will need images.
export function groupBy(records,key){
  const groups=new Map();
  for(const record of records){
    const values=key==='artist'?record.artist:[record[key]];
    for(const name of values){
      if(!groups.has(name))groups.set(name,{name,items:[]});
      groups.get(name).items.push(record);
    }
  }
  const rank=name=>order[key]?.indexOf(name)??-1;
  return Array.from(groups.values()).sort((a,b)=>{
    if(order[key])return rank(a.name)-rank(b.name);
    return b.items.length-a.items.length||collator.compare(a.name,b.name);
  });
}

export function paginate(items,page,size){
  const pages=Math.max(1,Math.ceil(items.length/size));
  const number=Math.max(1,Math.min(pages,Math.trunc(page)||1));
  const from=(number-1)*size;
  return {number,pages,from,items:items.slice(from,from+size)};
}
