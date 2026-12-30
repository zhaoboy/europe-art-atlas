import { greekPairs } from './greece.js';
import { baroquePeople, baroquePairs } from './baroque-people.js';
import { editionForWork, chronologicalEditions } from './edition.js';
import { northPeople, crossings } from './northern-people.js';
import {artists} from './guide.js';
import {people,ties} from './people.js';
import {patrons} from './patrons.js';

// Curatorial comparisons are kept separate from documented historical ties.
const comparisons=[...crossings,...baroquePairs,...greekPairs,...chronologicalEditions.flatMap(e=>e.pairs)];
const readings=[
  ['同一地点 · 米兰恩宠圣母院','从教堂外的砖墙走进食堂，想象墙上餐桌与修士的距离。',130,20],
  ['纪念与武力','比较凯旋、纪念和骑马的形象，谁仍在行动，谁已成为纪念碑？',10,59,63,117],
  ['从塔楼到肖像','把公爵宫的窗口和双联肖像背后的风景放在一起，想象谁在俯望领地。',111,73,74],
  ['同城的两面墙','同样面对市政厅里的人，守护城市的圣母和治理城市的寓言各把什么放在中央？',72,5],
  ['威尼斯的两层城市','一边是真实广场里的队列，另一边是画家为宴会搭起的建筑。沿柱列找出人群的边界。',108,33,34],
  ['三王来拜','同一场朝拜，谁最先来到孩子面前？比较队伍的长度和中央留出的空隙。',18,88,93],
  ['画里的孩子','从一只托住身体的手开始，看看孩子的重量分别落到了哪里。',89,94,97,87,38],
  ['向上看','辨认石拱、藤架和云层各自遮住了哪一道建筑边界。',13,82,105,37],
  ['魔术般的进深','在平墙、浅龛和戏台上，各找出一条把人引往深处的边。',6,126,129],
  ['门与边框','退到广场一侧，寻找正面上最先能认出的形状。走近才看清的雕刻在哪里？',123,117,122,118,127],
  ['未完成的外衣','分辨石材与砖墙交接的地方。今天我们能看到哪几层施工留下的痕迹？',125,116,114],
  ['广场上的水','从海神的脚下读起。水池怎样把观众和站在高处的人像隔开？',143,144],
  ['月份与宴席','比较费拉拉宫廷的壁画与宴乐题材画。画中哪些人有闲暇，谁在劳作？',76,102,103,104],
  ['书房与书架','把圣杰罗姆身边的物件与公共藏书空间对读，想象身体离书页的距离。',83,53,24],
  ['四个时刻','留意肩膀转向哪里，身体怎样贴住弧形石棺。哪一处让你想起一天中的某个时刻？',67,68,141,142],
  ['对面的人','比较头像转动的幅度与手的姿势，找出肖像里最有距离感的人。',85,86,99,100,138],
  ['转角与临街','跟着窗台从一端走到另一端。街道的宽窄怎样改变立面的节奏？',46,47,113,119,124,128],
  ['广场与走廊','比较拱下的阴影，看看路人可以从哪一跨进入建筑。',42,44,121,52],
  ['两代画家的同一面墙','在布兰卡契礼拜堂的场景里，哪些姿态或衣服颜色把时间分开的故事接在一起？',7,8,98],
  ['基督复活与末日','试着把画面从中间分开。地面与天空中的人物，谁先意识到眼前的变化？',75,82,23],
  ['相似的题材','天使离圣母有多远？沿着柱子、金色文字或花园的矮墙量一量。',4,9,84],
  ['整座房间','比较墙面与窗户的关系。画家在哪里要绕开真实的光源？',1,12,71],
  ['启示与天光','找出画里最亮的区域。地上的人是否朝那个方向看？',81,91,101],
  ['站进壁龛','看脚尖、衣摆与石框之间的关系，哪一尊像是下一刻就要走出来？',57,147,148],
  ['仪式与权力','看清谁在中心、谁站得高，谁需要观众从下方向上看。',92,120,146],
  ['平行的街面','试着把教堂和宫殿还原到同一座广场。两座建筑怎样各自突出入口？',112,113],
  ['一杯酒的分量','把举杯的手放在一起看。大理石与油彩各自怎样处理摇晃的身体？',40,137],
  ['从岩石到树梢','先找画里的人，再找让你愿意停留的风景。天空占了多大的位置？',29,106,107]
];

export function connections(work,works,tours){
  const names=artists(work);
  const commissions=work.patron?works.filter(w=>w.patron).map(w=>({work:w.id,...w.patron})):patrons;
  const records=commissions.filter(p=>p.work===work.id);
  const relations=ties.filter(t=>names.includes(t.from)||names.includes(t.to));
  const routes=tours.filter(t=>t.ids.includes(work.id));
  const groups=readings.filter(([, ,...ids])=>ids.includes(work.id));
  const links=new Map();
  function add(id,label){
    if(id===work.id)return;
    if(!links.has(id))links.set(id,new Set());
    links.get(id).add(label);
  }
  for(const [label,,...ids] of groups)for(const id of ids)add(id,label);
  for(const record of records)for(const p of commissions)if(record.name===p.name)add(p.work,p.name);
  for(const tour of routes)for(const id of tour.ids)add(id,tour.title);
  const ordered=works.slice().sort((a,b)=>Math.abs(a.year-work.year)-Math.abs(b.year-work.year));
  for(const other of ordered){
    const common=artists(other).find(name=>names.includes(name));
    if(common)add(other.id,common);
  }
  for(const other of ordered)if(other.city===work.city)add(other.id,'同城 · '+work.city);
  const related=[...links].map(([id,labels])=>({item:works.find(x=>x.id===id),labels:[...labels]}));
  return {names,records,relations,routes,groups,related};
}

export function openConnections({work,works,tours,counterpart,panel,profile,select,compare,enter,image,link}){
  const {names,records,relations,routes,groups,related}=connections(work,works,tours);
  panel(`<small>RELAZIONI　/　${work.city} · ${work.date}</small>
    <h2 id="relations-title">${work.title}</h2>
    <div class="relations-layout">
      <section>
        <h3>艺术家与工坊</h3>
        ${names.map(name=>{
          const bio=people[name]||northPeople[name]||baroquePeople[name];
          return `<button data-person="${name}">${name} ↗</button>
            ${bio?`<p>${bio.text}</p>${link(bio.source,bio.dates)}`:''}`;
        }).join('')}
        ${relations.map(t=>{
          const other=names.includes(t.from)?t.to:t.from;
          return `<article><b>${t.relation}</b> <button data-person="${other}">${other} ↗</button>
            <p>${t.note}</p>${link(t.source,'人物资料')}</article>`;
        }).join('')}
        ${records.length?'<h3>委托与流传</h3>':''}
        ${records.map(r=>`<article><b>${r.relation}</b> ${r.name}<p>${r.note}</p>${link(r.source,r.certainty)}</article>`).join('')}
      </section>
      <section>
        ${comparisons.filter(([a,b])=>a===work.id||b===work.id).map(([a,b,title,tip])=>
          `<h3>${b>=301?'跨篇对读':'南北对读'} · ${title}</h3><p>${tip}</p><button data-cross="${a===work.id?b:a}">与${editionForWork(a===work.id?b:a).short}篇并看 ↗</button>`).join('')}
        ${routes.length?`<h3>所在专题</h3>${routes.map(t=>`<button data-tour="${t.slug}">${t.title} →</button>`).join('')}`:''}
        <h3>关联作品</h3>
        ${groups.map(([label,note])=>`<p><b>${label}</b>　${note}</p>`).join('')}
        <div class="rel-list">${related.map(({item,labels})=>`<div>
          <button data-go="${item.id}"><img loading="lazy" src="${image(item)}" alt="">
          <span>${item.title}<small>${item.date} · ${labels.join(' / ')}</small></span></button>
          <button data-compare="${item.id}" aria-label="对照${item.title}">并看 ↗</button>
        </div>`).join('')}</div>
      </section>
    </div>`,'relations');
  const host=document.getElementById('panel');
  host.setAttribute('aria-labelledby','relations-title');
  for(const b of host.querySelectorAll('[data-cross]'))b.onclick=async()=>{
    b.disabled=true;
    try{
      const other=await counterpart(+b.dataset.cross);
      if(!other)throw Error();
      if(b.isConnected&&host.open)compare([work,other]);
    }catch{b.textContent='对照作品未加载，点此重试'}
    finally{b.disabled=false}
  };
  for(const b of host.querySelectorAll('[data-person]'))b.onclick=()=>{
    const name=b.dataset.person;
    profile(name,works.filter(x=>artists(x).includes(name)));
  };
  for(const b of host.querySelectorAll('[data-tour]'))b.onclick=()=>enter(tours.find(t=>t.slug===b.dataset.tour),work);
  for(const b of host.querySelectorAll('[data-go]'))b.onclick=()=>select(works.find(x=>x.id===+b.dataset.go));
  for(const b of host.querySelectorAll('[data-compare]'))b.onclick=()=>compare([work,works.find(x=>x.id===+b.dataset.compare)]);
}
