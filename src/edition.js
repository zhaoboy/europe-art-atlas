import * as romanticData from './romantic.js';
import * as impressionData from './impression.js';
import * as avantData from './avant.js';
import * as postwarData from './postwar.js';
import * as contemporaryData from './contemporary.js';
import * as modernData from './modern.js';
import * as gothicData from './gothic.js';
import * as romanesqueData from './romanesque.js';
import * as byzantiumData from './byzantium.js';
import * as romeData from './rome.js';
import * as ancient from './greece.js';
import { yearRange } from './dates.js';
import { loadCollection } from './collection.js';
import { cities, names } from './places.js';
import { periods, routes } from './guide.js';
import { events, chapters } from './history.js';
import * as northern from './north.js';
import * as baroqueData from './baroque.js';

function edition(id, data, options){
  const entries=Object.entries(data.places||{});
  const {periods,chapters,events,routes}=data;
  return {
    id,periods,chapters,events,routes,places:data.places,
    artistProfiles:data.artistProfiles,pairs:data.pairs||[],namesByArtist:data.namesByArtist||{},
    years:yearRange(periods[0][1],periods.at(-1)[2]),
    cities:data.cities||Object.fromEntries(entries.map(([key,p])=>[key,p.slice(0,2)])),
    names:data.names||Object.fromEntries(entries.map(([key,p])=>[key,p[2]])),
    path:'atlas/'+id+'.json',land:'atlas/north.geojson',
    modes:['全部','建筑','雕塑','绘画'],...options
  };
}

export const italy=edition('italy',{cities,names,periods,routes,events,chapters},{
  path:'atlas/works.json',land:'atlas/italy.geojson',first:1,home:16,
  heading:'意大利文艺复兴',region:'ITALIA',short:'意大利',bounds:[[37,5],[49,19]],
  labels:['礼拜堂','工坊','教廷','别墅'],question:'谁为艺术出钱，<wbr>作品给谁看？'
});
export const north=edition('north',northern,{
  first:151,home:152,heading:'北方文艺复兴',region:'NORD',short:'北方',bounds:[[40,-10],[60,23]],
  modes:['全部','绘画','版画','素描'],labels:['祭坛','商路','纸张','四季'],question:'图像怎样走出工坊？'
});
export const baroque=edition('baroque',baroqueData,{
  land:'atlas/europe.geojson',first:301,home:301,heading:'欧洲巴洛克',region:'BAROCCO',short:'巴洛克',bounds:[[33,-13],[59,26]],
  labels:['烛火','剧场','宫廷','广场'],question:'谁在安排观众的位置？'
});

export const greece=edition('greece',ancient,{
  first:501,home:501,heading:'古希腊艺术',region:'HELLAS',short:'古希腊',bounds:[[29,5],[50,38]],
  land:'atlas/europe.geojson',modes:['全部','陶绘','雕塑','建筑','绘画'],
  labels:['陶瓶','献礼','城邦','王国'],question:'一个人怎样走进古希腊的公共生活？'
});

export const rome=edition('rome',romeData,{
  first:601,home:608,heading:'古罗马艺术',region:'ROMA',short:'古罗马',bounds:[[29,-12],[60,36]],
  land:'atlas/europe.geojson',labels:['道路','看台','边界','宫廷'],question:'罗马的权力如何走出罗马？'
});

export const byzantium=edition('byzantium',byzantiumData,{
  first:701,home:701,heading:'早期基督教与拜占庭艺术',region:'BYZANTIUM',short:'拜占庭',menu:'基督教与拜占庭',bounds:[[24,-14],[59,40]],
  land:'atlas/europe.geojson',labels:['墓室','圣像','书页','海路'],question:'从墓室到穹顶，谁在看谁？'
});

export const romanesque=edition('romanesque',romanesqueData,{
  first:801,home:836,heading:'罗曼式艺术',region:'ROMANESQUE',short:'罗曼式',modes:['全部','建筑','雕塑','绘画','工艺'],bounds:[[34,-14],[60,19]],
  land:'atlas/europe.geojson',labels:['圣物','朝圣','门廊','书页'],question:'从朝圣路到门槛，谁在给旅人指路？'
});

export const gothic=edition('gothic',gothicData,{
  first:901,home:901,heading:'哥特式艺术',region:'GOTHIC',short:'哥特式',modes:['全部','建筑','雕塑','绘画','工艺'],bounds:[[35,-12],[56,21]],
  land:'atlas/europe.geojson',labels:['门廊','彩窗','城邦','宫廷'],question:'石墙怎样为光让路？'
});

export const romantic=edition('romantic',romanticData,{
  first:1001,home:1001,heading:'洛可可到浪漫主义',region:'ROMANTICISM',short:'浪漫主义',bounds:[[36,-10],[59,21]],
  land:'atlas/europe.geojson',modes:['全部','绘画','版画'],labels:['花园','誓言','山海','蒸汽'],question:'画家怎样把观众带到历史现场？'
});
export const impression=edition('impression',impressionData,{
  first:1101,home:1101,heading:'现实主义到后印象派',menu:'现实主义与印象派',region:'IMPRESSION',short:'印象派',bounds:[[37,-11],[57,22]],
  land:'atlas/europe.geojson',modes:['全部','绘画'],labels:['劳动','沙龙','街道','色彩'],question:'普通人的一天怎样走上大画布？'
});
export const modern=edition('modern',modernData,{
  first:1201,home:1201,heading:'欧洲早期现代艺术',menu:'早期现代艺术',region:'MODERNISM',short:'现代艺术',bounds:[[39,-9],[65,46]],
  land:'atlas/europe.geojson',modes:['全部','绘画','雕塑','建筑','设计','摄影','版画'],labels:['曲线','速度','战争','空间'],question:'从画布到街道，艺术怎样改变日常生活？'
});

export const avant=edition('avant',avantData,{
  first:1401,home:1402,heading:'欧洲先锋艺术',region:'AVANT-GARDE',short:'先锋艺术',bounds:[[37,-10],[64,43]],
  land:'atlas/europe.geojson',modes:['全部','绘画','现成品','雕塑','装置','摄影'],
  labels:['视点','现成品','梦境','战争'],question:'毕加索和杜尚怎样改变了看画的方式？'
});
export const postwar=edition('postwar',postwarData,{
  first:1501,home:1502,heading:'战后艺术与观念转向',menu:'战后艺术',region:'POSTWAR',short:'战后艺术',bounds:[[38,-10],[64,30]],
  land:'atlas/europe.geojson',modes:['全部','绘画','雕塑','建筑','拼贴','观念艺术','摄影','公共艺术'],
  labels:['重建','消费','行动','街区'],question:'从广告纸到一棵树，什么可以成为作品？'
});
export const contemporary=edition('contemporary',contemporaryData,{
  first:1601,home:1607,heading:'当代艺术与公共空间',menu:'当代艺术',region:'CONTEMPORARY',short:'当代艺术',bounds:[[33,-26],[67,22]],
  land:'atlas/europe.geojson',modes:['全部','建筑','雕塑','装置','公共艺术','街头艺术','绘画','拼贴'],
  labels:['物件','地标','装置','现场'],question:'当人走进作品，会发生什么？'
});

// Stable ID ranges keep shared work links independent of the current chapter.
const editions=[italy,north,baroque,greece,rome,byzantium,romanesque,gothic,romantic,impression,modern,avant,postwar,contemporary];
export const chronologicalEditions=[...editions].sort((a,b)=>a.periods[0][1]-b.periods[0][1]);
// The original Impressionism block ends at 1200. Preserve modern links from 1201.
const workRanges=[...editions.map(edition=>({first:edition.first,edition})),{first:1301,edition:impression}]
  .sort((a,b)=>a.first-b.first);
export const editionForWork=id=>workRanges.findLast(range=>Number(id)>=range.first)?.edition;
export function chooseEdition(params){
  return editions.find(e=>e.routes.some(t=>t.slug===params.get('tour')))||
    editions.find(e=>e.id===params.get('chapter'))||editionForWork(params.get('work'))||greece;
}
export const northernEdition=params=>chooseEdition(params)===north;

export async function loadEdition(active){
  const read=e=>loadCollection(fetch,e,e.path);
  const local=await read(active);
  const cache=new Map([[active,local]]);
  local.counterpart=async id=>{
    const target=editionForWork(id);
    if(!cache.has(target))cache.set(target,await read(target));
    return cache.get(target).byId(id);
  };
  return local;
}
