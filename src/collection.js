import { cities, routes } from './guide.js';
import { events } from './history.js';

export function prepareCollection(works,{cities:points=cities,routes:paths=routes,events:stops=events,home=16}={}){
  const index=new Map();
  for(const w of works){
    if(!Number.isInteger(w?.id)||index.has(w.id)||!points[w.city]){
      throw Error('作品编号或城市有误（'+(w?.id??'未知')+'）');
    }
    index.set(w.id,w);
  }
  const byId=id=>index.get(Number(id));
  const required=(id,section)=>{
    const work=byId(id);
    if(!work)throw Error(section+'缺少作品编号 '+id);
    return work;
  };
  const tours=paths.map(tour=>{
    const items=tour.ids.map(id=>required(id,'专题《'+tour.title+'》'));
    return {...tour,items,singleCity:new Set(items.map(w=>w.city)).size===1};
  });
  for(const [id] of stops)required(id,'城市史话');
  required(home,'首页');
  return {works:works.slice().sort((a,b)=>a.year-b.year),byId,tours};
}

// A browser can still hold the previous edition when a new tour is published.
export async function loadCollection(request=fetch,edition,path='atlas/works.json'){
  const read=async path=>{
    const response=await request(path,{cache:'no-store'});
    if(!response.ok)throw Error('作品目录加载失败（HTTP '+response.status+'）');
    return prepareCollection(await response.json(),edition);
  };
  try{
    return await read(path);
  }catch{
    return read(path+'?retry='+Date.now());
  }
}
