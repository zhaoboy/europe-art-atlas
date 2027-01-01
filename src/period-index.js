import { chapterSpans } from './timeline.js';
// The same crop appears as a full-page plate or a small mobile illustration.
const plates={
  greece:[571,'萨莫色雷斯的胜利女神','50% 32%'],
  rome:[614,'普里马波尔塔的奥古斯都','50% 18%'],
  byzantium:[750,'狄奥多拉与宫廷女眷','46% 28%'],
  romanesque:[814,'塔乌尔圣克莱门特后殿壁画','50% 26%'],
  gothic:[906,'巴黎圣礼拜堂上堂','50% 35%'],
  italy:[16,'维纳斯的诞生','50% 22%'],
  north:[152,'阿尔诺芬尼夫妇像','50% 30%'],
  romantic:[1011,'自由引导人民','53% 35%'],
  impression:[1115,'星月夜','51% 38%'],
  avant:[1406,'泉 · 斯蒂格利茨摄','50% 40%'],
  postwar:[1502,'被摧毁的城市','50% 32%'],
  contemporary:[1607,'天气计划','50% 56%'],
  modern:[1201,'呐喊','50% 46%'],
  baroque:[301,'圣马太蒙召','38% 45%']
};

export function openPeriodIndex(panel,chapters,current){
  panel(`<div class="period-plate"></div>
    <div class="period-directory">
      <div class="period-head"><h2 id="period-heading">全部时期</h2><small>${chapters.length} 篇 · 年代总览</small></div>
      <p class="span-key">各篇共用同一时间尺度，横线重叠处为同期。</p>
      <nav aria-labelledby="period-heading"></nav>
    </div>`,'period-index');
  const host=document.getElementById('panel');
  host.setAttribute('aria-labelledby','period-heading');
  const stage=host.querySelector('.period-plate');
  const list=host.querySelector('.period-directory nav');
  const spans=chapterSpans(chapters);
  const links=chapters.map((chapter,i)=>{
    const [id,,position]=plates[chapter.id]||[chapter.home];
    const link=document.createElement('a');
    link.href='?chapter='+chapter.id;
    if(chapter===current)link.setAttribute('aria-current','page');
    link.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><use href="src/periods.svg#${chapter.id}"/></svg>
      <img alt="" loading="lazy" src="assets/works/${id}.jpg" style="object-position:${position||'center'}">
      <strong>${chapter.heading}</strong><small>${chapter.years}</small>
      <span class="chapter-span" aria-hidden="true" style="--from:${spans[i].left}%;--duration:${spans[i].width}%"></span>`;
    return link;
  });
  list.replaceChildren(...links);

  // A slow cover must never replace the chapter the reader moved on to.
  let requested;
  async function preview(link){
    if(requested===link)return;
    requested=link;
    const chapter=chapters[links.indexOf(link)];
    const caption=plates[chapter.id]?.[1];
    const figure=document.createElement('figure');
    const img=link.querySelector('img').cloneNode();
    img.loading='eager';
    figure.innerHTML=`<figcaption>
      <small>${chapter.region}</small>
      <h3>${chapter.heading}</h3>
      <p>${chapter.question}</p>
      ${caption?`<span>《${caption}》局部</span>`:''}
    </figcaption>`;
    figure.prepend(img);
    if(stage.firstChild){
      await img.decode().catch(()=>{});
      if(requested!==link||!stage.isConnected)return;
    }
    const previous=stage.lastElementChild;
    if(previous&&matchMedia('(prefers-reduced-motion:no-preference)').matches){
      stage.replaceChildren(previous,figure);
      figure.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'})
        .onfinish=()=>previous.remove();
    }else stage.replaceChildren(figure);
  }
  const selected=links[chapters.indexOf(current)];
  for(const link of links){
    link.onpointerenter=e=>{if(e.pointerType==='mouse')preview(link)};
    link.onfocus=()=>preview(link);
  }
  list.onpointerleave=()=>preview(list.contains(document.activeElement)?document.activeElement:selected);
  list.onkeydown=event=>{
    if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();
    const i=links.indexOf(event.target);
    const target={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:links.length-1};
    links[target[event.key]]?.focus();
  };
  selected.focus({preventScroll:true});
  selected.scrollIntoView({block:'nearest'});
}
