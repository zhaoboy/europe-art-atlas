import { chronologicalEditions } from './edition.js';
import { greekNames } from './greece.js';
import { media } from './catalog-index.js';
import { yearLabel, yearRange } from './dates.js';
import { northPeople } from './northern-people.js';
import { baroquePeople } from './baroque-people.js';
import { aliases, townNotes } from './additions.js';
import { people } from './people.js';
// A cover and a viewing cue for each city. Only use covers in the active selection.
const towns = {
  ...townNotes,
  佛罗伦萨:[41,'沿着穹顶的白色石肋向上看，再走进教堂，看看画家怎样让一面墙也有了拱顶。'],
  罗马:[24,'视线从签字厅的拱门穿过，又被西斯廷礼拜堂里伸出的手臂引向头顶。'],
  威尼斯:[30,'从祭坛前退后几步。隔着一座中殿，哪一抹颜色最先抓住你的眼睛？'],
  米兰:[20,'从幽暗的岩洞到明亮的食堂，达·芬奇让手势在沉默的人群中传递消息。'],
  锡耶纳:[5,'从祭坛的金色背景走向市政厅的街景，看看画家为谁讲故事。'],
  曼托瓦:[13,'先抬头找一扇画出来的天窗，再看庭院里仿佛要滑落的石块。'],
  帕多瓦:[1,'从礼拜堂走到广场，比较壁画里的人物和青铜战马怎样站稳脚跟。'],
  帕尔马:[37,'穹顶上的云层和圣母修长的身体，都在悄悄改变眼睛熟悉的尺度。'],
  阿雷佐:[12,'走到唱诗席中央，试着把两侧墙上的队列和建筑连在一起。'],
  维琴察:[54,'想象自己站在圆厅正中，转过四次身，门廊会框住怎样不同的风景？'],
  圣塞波尔克罗:[11,'从鸽子沿画面中轴往下看，再把视线移到树干，体会画里的安静。']
};

const makers = {
  乔托:['Giotto','从背向观众的人到宝座后探出的脸，乔托让人物在画里占据真实的空间。'],
  杜乔:['Duccio','绕着祭坛走一圈，想象一幅双面画如何面对不同的观众。'],
  '西莫内·马蒂尼':['Simone Martini','试着追随金色文字的方向，用眼睛听见一句问候。'],
  '利波·梅米':['Lippo Memmi','从中央的人物看到两侧的圣徒，读一幅由两位画家共同署名的祭坛画。'],
  '安布罗焦·洛伦泽蒂':['Ambrogio Lorenzetti','城市怎样被治理？画家把答案放在街上的行人和商铺里。'],
  马萨乔:['Masaccio','看看脚底投下的影子和头顶后退的拱券，人物和建筑怎样共用一束光？'],
  安杰利科修士:['Fra Angelico','沿着修院的楼梯上楼，想象画里的回廊接住了窗外的光。'],
  '保罗·乌切洛':['Paolo Uccello','越是混乱的战场，越值得低头寻找那些排得整齐的断矛。'],
  '皮耶罗·德拉·弗朗切斯卡':['Piero della Francesca','从单幅祭坛画到整座礼拜堂，寻找他安排人物时留下的几何线索。'],
  曼特尼亚:['Andrea Mantegna','一会儿仰望天花板，一会儿站在脚边。他总能替观众找到意想不到的位置。'],
  波提切利:['Sandro Botticelli','顺着卷发、披风和花瓣的曲线看，两幅画里吹过的风有什么不同？'],
  韦罗基奥:['Andrea del Verrocchio','从工坊里的合作绘画到广场上的骑马像，留意身体怎样向四周展开。'],
  '达·芬奇':['Leonardo da Vinci','从佛罗伦萨的工坊到米兰的食堂，试着只看手势，猜一猜画里发生了什么。'],
  米开朗基罗:['Michelangelo Buonarroti','在罗马与佛罗伦萨之间，沿着一条手臂的线条，从大理石走到西斯廷礼拜堂的天顶。'],
  拉斐尔:['Raffaello Sanzio','拱门、台阶与手势一起引路。试着在人群中找到他想让你先看见的人。'],
  '乔瓦尼·贝利尼':['Giovanni Bellini','站在祭坛前，分辨教堂里的光和画里的光从哪里交接。'],
  乔尔乔内:['Giorgione','把目光从人物移向远处的天空，等那道闪电亮起来。'],
  提香:['Tiziano Vecellio','从远处的祭坛走到近处的房间，红色在每幅画里把目光带向哪里？'],
  委罗内塞:['Paolo Veronese','沿着宴会的长桌走，留意主角旁边那些忙着自己事情的人。'],
  丁托列托:['Tintoretto','跟着俯冲的人物和斜放的餐桌，看画家怎样把你拉进现场。'],
  科雷焦:['Correggio','抬头找一找，建筑的穹顶在哪里变成了天空？'],
  帕尔米贾尼诺:['Parmigianino','比较手指、颈部和远处的柱子，看看被拉长的比例怎样彼此呼应。'],
  蓬托尔莫:['Pontormo','看看谁在承担身体的重量，又是谁几乎已经飘起来。'],
  卡拉瓦乔:['Caravaggio','从酒杯看到指尖，神话里的人物也留下了日常生活的痕迹。'],
  布鲁内莱斯基:['Filippo Brunelleschi','从一段柱廊到一座穹顶，试着用脚步丈量重复出现的距离。'],
  米开罗佐:['Michelozzo','在街边抬头仰望，看看宫殿外墙的石块如何逐层改变质感。'],
  阿尔伯蒂:['Leon Battista Alberti','看一看他怎样把古罗马的柱式和凯旋门带到城市街头。'],
  布拉曼特:['Donato Bramante','从小小的庭院到圣彼得大殿，想象一座建筑怎样围绕中心生长。'],
  '朱利奥·罗马诺':['Giulio Romano','在古典柱列之间找一找，哪里有一块石头故意偏离了位置？'],
  帕拉第奥:['Andrea Palladio','从乡间别墅到水边教堂，同一座古典神庙的正面可以有几种变化？'],
  吉贝尔蒂:['Lorenzo Ghiberti','贴近铜板看浮雕的厚度，再退后几步，看远处的建筑慢慢浮现。'],
  多纳泰罗:['Donatello','从守卫壁龛的青年到衰老的忏悔者，留意石头、青铜和木头怎样呈现皮肤。'],
  切利尼:['Benvenuto Cellini','朝广场的天空看，高举的手臂和头颅在逆光中留下了怎样的轮廓？'],
  詹博洛尼亚:['Giambologna','绕着雕像走一圈，试着找到一个能同时看清三张面孔的角度。']
};

const artistProfiles=Object.assign({},...chronologicalEditions.map(e=>e.artistProfiles));
const workshopNames=Object.assign({},greekNames,...chronologicalEditions.map(e=>e.namesByArtist));
export const artistName=name=>workshopNames[name]||makers[name]?.[0]||baroquePeople[name]?.name||northPeople[name]?.name||aliases[name]||'';

export function openProfile({name,items,town,city,italian,periods,works,artists,image,panel,journey,select,icon,openWork,historyEntries,enterHistory}){
  const bio=!city&&(people[name]||northPeople[name]||baroquePeople[name]);
  const profile=!city&&artistProfiles[name];
  const [identity,intro] = (city&&town?.slice(3))||(city ? towns : makers)[name]||[artistName(name),profile?.[1]||bio?.text||items[0].note];
  const cover=city?identity:profile?.[0]??({'米开朗基罗':22,'达·芬奇':21,'波提切利':16,'拉斐尔':24,'多纳泰罗':58,'布鲁内莱斯基':41})[name];
  const featured=items.find(w=>w.id===cover) || items.find(w=>w.detail) || items[0];
  const groups=city ? media : [...new Set(items.map(w=>w.city))];
  const value=w=>city?w.kind:w.city;
  const count=g=>items.filter(w=>value(w)===g).length;
  const countText=periods[0][1]<1300?(city?new Set(items.flatMap(artists)).size+' 组作者与工坊':groups.length+' 处地点'):city?new Set(items.flatMap(artists)).size+' 位艺术家':groups.length+' 座城市';
  const tabs=groups.filter(count);
  const coordinates=city&&city.map((v,i)=>Math.abs(v).toFixed(2)+'° '+(i?(v<0?'W':'E'):'N')).join('　');
  const label=city?'CITTÀ':'ARTISTA';
  panel(`
    <div class="folio">
      <button id="plate" aria-label="查看代表作">
        <img alt=""><span class="plate-label"></span>
      </button>
      <div class="folio-text">
        <small>${label}　/　${city?coordinates:[...new Set(items.map(w=>w.kind))].join(' · ')}</small>
        <h2 id="profile-title">${name}</h2>
        <em>${city?italian:identity}</em>
        ${bio?`<a class="life-link" href="${bio.source}" target="_blank" rel="noopener">${bio.dates} · 生平资料 ↗</a>`:''}
        <p>${intro}</p>
      </div>
    </div>
    <section class="index">
      <div class="index-head">
        <span>${periods[0][1]<1300?(city?'地点关联':'相关作品'):city?'城中作品':'创作足迹'}</span>　${countText}　·　${items.length} 件作品
      </div>
      <nav class="facets" aria-label="${city?'艺术门类':'创作城市'}">
        ${tabs.length>1?['全部',...tabs].map(g=>`<button data-group="${g}">${city?icon(g):''}${g} <b>${g==='全部'?items.length:count(g)}</b></button>`).join(''):''}
      </nav>
      <div class="stops"></div>
      <div class="departure"><button id="follow"></button></div>
    </section>`,city?'profile town':'profile maker');
  const host=document.getElementById('panel');
  host.setAttribute('aria-labelledby','profile-title');
  const plate=host.querySelector('#plate');
  const stops=host.querySelector('.stops');
  const follow=host.querySelector('#follow');
  let subset=items;
  function readWork(item){
    openWork([item],{
      sequence:subset.includes(item)?subset:[item],
      heading:name,
      returnLabel:city?'城市目录':'艺术家目录',
      onReturn:preview
    });
  }
  function preview(w){
    if(plate.dataset.work===String(w.id))return;
    plate.dataset.work=w.id;
    const focal={41:'72% 50%',22:'40% 50%',65:'50% 12%',16:'51% 40%',21:'50% 15%'};
    plate.querySelector('img').style.objectPosition=focal[w.id]||'50% 42%';
    plate.querySelector('img').src=image(w);
    plate.querySelector('img').alt=w.title;
    plate.querySelector('span').textContent=w.title+'　·　'+w.date+' ↗';
    plate.setAttribute('aria-label','查看'+w.title);
    plate.onclick=()=>readWork(w);
  }
  function render(group){
    subset=items.filter(w=>group==='全部'||value(w)===group);
    const lead=subset.includes(featured)?featured:subset[0];
    preview(lead);
    host.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group));
    let previous='';
    const rows=subset.map(w=>{
      const era=periods.find(([,a,b])=>a<=w.year&&w.year<=b);
      const heading=city?era[0]:w.city;
      const title=heading===previous?'':`<h3>${heading}<i>${city?yearRange(era[1],era[2]):''}</i></h3>`;
      previous=heading;
      return title+`<button data-work="${w.id}" class="entry">
       <time>${w.date}</time><img src="${image(w)}" alt="">
       <span><strong>${w.title}</strong><small>${city?w.artist:w.place} · ${w.kind}</small></span>
       <i>↗</i></button>`;
    }).join('');
    const solo=items.length===1;
    const w=subset[0];
    stops.innerHTML=`<div id="results">${rows}</div>`+(solo?`<section class="close-read"><h3>驻足细看</h3><p>${w.note}</p></section>`:'');
    if(solo){
      const related=works.filter(x=>x!==w&&(city?artists(x).some(a=>artists(w).includes(a)):x.city===w.city))
        .sort((a,b)=>Math.abs(a.year-w.year)-Math.abs(b.year-w.year)).slice(0,2);
      if(related.length)stops.insertAdjacentHTML('beforeend',`<div class="nearby"><h3>${city?'追随艺术家':'同城相遇'}</h3>${related.map(x=>`<button data-work="${x.id}">${x.title} · ${city?x.city:x.artist} ↗</button>`).join('')}</div>`);
    }
    if(city){
      const stories=document.createElement('section');
      stories.className='town-stories';
      stories.innerHTML='<h3>城市史话</h3>'+historyEntries.map(e=>
        `<button><time>${yearLabel(e.work.year,true)}</time> ${e.title} →</button>`).join('');
      stories.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>enterHistory(historyEntries[i].work));
      stops.prepend(stories);
    }
    stops.scrollTop=0;
    for(const button of stops.querySelectorAll('[data-work]')){
      const item=works.find(x=>x.id===+button.dataset.work);
      button.onclick=()=>readWork(item);
      button.onfocus=()=>preview(item);
      button.onpointermove=e=>{if(e.pointerType==='mouse')preview(item)};
    }
    follow.textContent=subset.length===1?'在地图上查看 ↗':'按年代出发　·　'+subset.length+' 件作品　→';
    follow.onclick=()=>subset.length===1?select(w):journey(name+(group==='全部'?'':' · '+group),subset);
  }
  host.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>render(b.dataset.group));
  render('全部');
}
