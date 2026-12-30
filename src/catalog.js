import { yearRange } from './dates.js';
import { periods as italianPeriods } from './guide.js';
import { artistName } from './profiles.js';
import { axes, indexWorks, matching, groupBy, normalize, paginate } from './catalog-index.js';

const savedKey='arte.bookmarks.v1';
const pageSize=8;
const keys=Object.keys(axes);
const entryState=(view='era')=>({view,page:1,offset:0,lookup:'',query:'',filters:{}});
const covers={era:[4,16,22,37],kind:[41,65,15]};
const shortPeriod=new Map(italianPeriods.map(([name],i)=>[name,['前夜','早期','盛期','晚期'][i]||name]));
const escapeText=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

function readBookmarks(){
  try{return new Set(JSON.parse(localStorage.getItem(savedKey)||'[]'))}
  catch{return new Set()}
}

export function createCatalog({works,periods=italianPeriods,names,image,icon,panel,openWork,compareWith}){
  const alias=(key,value)=>key==='city'?names[value]||'':key==='artist'?artistName(value):'';
  const records=indexWorks(works,alias,periods);
  const byId=new Map(records.map(record=>[record.work.id,record]));
  const saved=readBookmarks();
  const fullIndexes=new Map();
  let state=entryState(), origin=entryState(), layout='tiles';

  return function openCatalog(current,compare=false){
    // Comparing is a separate visit. Never lose the reader's position in the catalogue.
    let view=compare?{...entryState('works'),filters:{kind:current.kind}}:state;
    let parent=compare?entryState('kind'):origin;
    const collection=compare?records.filter(r=>r.work!==current):records;
    const indexes=compare?new Map():fullIndexes;
    function groups(key){
      if(!indexes.has(key))indexes.set(key,groupBy(collection,key));
      return indexes.get(key);
    }
    const label=compare?'选择对照作品':'作品目录';
    panel(`<section class="collection" tabindex="-1">
      <div class="catalog-head">
        <div><small>COLLEZIONE</small><h2 id="catalog-title">${label}</h2></div>
        <span>${compare?'与《'+current.title+'》对照':works.length+' 件作品'}</span>
        <label class="catalog-search">${icon('search')}
          <input type="search" id="search" autocomplete="off" aria-label="搜索作品、艺术家、委托人、城市或年代"
            placeholder="搜索作品、艺术家、委托人、城市或年代"><kbd>/</kbd>
        </label>
      </div>
      <div class="catalog-rail">
        <small>INDICE　·　分类索引</small>
        <nav aria-label="作品分类">
          ${keys.map(key=>`<button data-view="${key}">${icon(key==='kind'?'全部':key)}
            ${axes[key]}<i>${groups(key).length}</i></button>`).join('')}
          <button data-view="saved">${icon('bookmark')}书签<i></i></button>
        </nav>
        <button class="locate" data-action="locate" ${compare?'disabled':''}>
          <small>${compare?'对照原作':'当前作品　↗'}</small>
          <img src="${image(current)}" alt="">
          <strong>${current.title}</strong><span>${current.artist}</span>
        </button>
      </div>
      <section class="catalog-page" aria-label="浏览目录"></section>
      <div class="catalog-status" role="status"></div>
    </section>`,'catalog-dialog');
    const host=document.getElementById('panel');
    host.setAttribute('aria-labelledby','catalog-title');
    const root=host.querySelector('.collection');
    const q=selector=>root.querySelector(selector);
    const page=q('.catalog-page');
    const search=q('#search');
    const savedItems=()=>collection.filter(r=>saved.has(r.work.id));
    let pagination,visibleGroups=[],results=[],menu=null;

    function remember(){
      if(!compare){state=view;origin=parent}
    }
    function switchView(next){
      view=next;
      remember();
      draw();
    }
    function enterResults(filters={},query=''){
      if(axes[view.view])parent=view;
      switchView({...entryState('works'),filters,query});
    }
    function refresh(){
      view.page=1;
      view.offset=0;
      draw();
    }
    function announce(message){q('.catalog-status').textContent=message}
    function updateRail(){
      q('[data-view="saved"] i').textContent=savedItems().length;
      root.querySelectorAll('[data-view]').forEach(b=>{
        b.setAttribute('aria-pressed',b.dataset.view===(view.view==='works'?parent.view:view.view));
      });
    }

    // The first two indexes open like illustrated chapters. Artist and city indexes
    // use shorter entries so a long name list can be scanned at a glance.
    function chapter(group,i){
      const {name,items}=group;
      const era=view.view==='era';
      const index=era?periods.findIndex(p=>p[0]===name):['建筑','雕塑','绘画','版画','素描','陶绘','工艺'].indexOf(name);
      const date=periods[index];
      const caption=era&&date?yearRange(date[1],date[2]):groupBy(items,'artist').length+(periods[0][1]<1300?' 组作者与工坊':' 位艺术家');
      const cover=(items.find(r=>r.work.id===covers[view.view][index])||items[0]).work;
      const links=groupBy(items,era?'kind':'era');
      const number=pagination.from+i+1;
      return `<div class="chapter">
        <button class="chapter-cover" data-group="${i}" aria-label="${name}，${items.length} 件作品">
          <img src="${image(cover)}" alt="" data-cover="${cover.id}">
          <i>${['I','II','III','IV'][number-1]||number}</i>
          <span><small>${caption}</small><strong>${name}</strong><em>${items.length} 件</em></span>
          <b aria-hidden="true">→</b>
        </button>
        <div class="chapter-paths${era?'':' chronology'}">
          ${links.map(link=>{
            const sample=link.items.find(r=>r.work.detail)||link.items[0];
            return `<button data-group="${i}" data-sub="${escapeText(link.name)}" data-sample="${sample.work.id}"
              aria-label="查看${name} · ${link.name}，${link.items.length} 件">${shortPeriod.get(link.name)||link.name} <i>${link.items.length}</i></button>`;
          }).join('')}
        </div>
      </div>`;
    }
    // Leaf through a chapter from its subheadings without opening a new page.
    function bindPreviews(){
      for(const button of page.querySelectorAll('[data-sample]')){
        const frame=button.closest('.chapter').querySelector('.chapter-cover');
        const photo=frame.querySelector('img');
        const original=byId.get(+photo.dataset.cover).work;
        const sample=byId.get(+button.dataset.sample).work;
        function preview(){
          photo.src=image(sample);
          photo.dataset.cover=sample.id;
          const caption=document.createElement('small');
          caption.className='sample-title';
          caption.textContent=sample.artist+' · '+sample.title;
          frame.querySelector('.sample-title')?.remove();
          frame.append(caption);
        }
        function restore(){
          photo.src=image(original);
          photo.dataset.cover=original.id;
          frame.querySelector('.sample-title')?.remove();
        }
        button.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
        button.onpointerleave=restore;
        button.onfocus=()=>{if(button.matches(':focus-visible'))preview()};
        button.onblur=restore;
      }
    }
    function indexEntry({name,items},i){
      const cover=(items.find(x=>x.work.detail)||items[0]).work;
      return `<button class="index-entry" data-group="${i}">
        <img loading="lazy" src="${image(cover)}" alt="">
        <span><strong>${name}</strong><small>${alias(view.view,name)}</small></span><i>${items.length} 件</i>
      </button>`;
    }
    function indexPage(){
      const key=view.view;
      const long=key==='artist'||key==='city';
      const placeholder='查找'+axes[key];
      page.innerHTML=`<div class="catalog-bar">
        <h3>${axes[key]}索引</h3>
        ${long?`<input type="search" id="lookup" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off">`:''}
        <button class="catalog-all" data-action="all">全部作品　→</button>
      </div>
      <div class="catalog-scroll"></div><div class="catalog-foot"></div>`;
      function show(){
        const needle=normalize(view.lookup).trim();
        const list=groups(key).filter(g=>normalize(g.name+' '+alias(key,g.name)).includes(needle));
        pagination=paginate(list,view.page,long?10:4);
        visibleGroups=pagination.items;
        q('.catalog-scroll').innerHTML=list.length?
          `<div class="${long?'name-index':'chapters'}">${visibleGroups.map(long?indexEntry:chapter).join('')}</div>`:
          '<div class="catalog-empty">没有匹配的条目<button data-action="reset">清空检索</button></div>';
        if(!long)bindPreviews();
        finish(list.length,axes[key]);
      }
      if(long){
        const input=q('#lookup');
        input.value=view.lookup;
        input.oninput=()=>{view.lookup=input.value;view.offset=0;view.page=1;show()};
      }
      show();
    }

    function tile({work:w}){
      const marked=saved.has(w.id);
      return `<div class="catalog-work">
        <button class="open-work" data-id="${w.id}" ${w===current?'aria-current="true"':''}>
          <span class="catalog-print"><img loading="lazy" src="${image(w)}" alt=""></span>
          <span class="work-label"><strong>${w.title}</strong><small>${w.artist}</small></span>
          <span class="work-date"><span class="work-kind">${w.kind} · </span>${w.date}　·　${w.city}</span>
          ${w===current?'<span class="reading-now">当前</span>':''}
        </button>
        <button data-save="${w.id}" aria-pressed="${marked}" aria-label="《${w.title}》书签"
          title="${marked?'移除书签':'加入书签'}">${icon('bookmark')}</button>
      </div>`;
    }
    function resultsPage(){
      const bookmarks=view.view==='saved';
      const list=matching(bookmarks?savedItems():collection,view.query,view.filters);
      results=list;
      pagination=paginate(list,view.page,pageSize);
      const active=!!(view.query||Object.keys(view.filters).length);
      page.innerHTML=`<div class="catalog-bar">
        ${bookmarks?'<h3>我的书签</h3>':`<button data-action="back">← ${axes[parent.view]}索引</button>`}
        <span class="found">${list.length} 件</span>
        ${active?'<button data-action="reset">清空筛选</button>':''}
        <nav aria-label="显示方式">
          <button data-layout="tiles" aria-pressed="${layout==='tiles'}" aria-label="图版" title="图版">${icon('全部')}</button>
          <button data-layout="rows" aria-pressed="${layout==='rows'}" aria-label="清单" title="清单">${icon('rows')}</button>
        </nav>
      </div>
      <div class="refine">
        ${keys.map(key=>`<button data-filter="${key}" aria-expanded="false"
          aria-label="筛选${axes[key]}，${view.filters[key]||'全部'}" class="${view.filters[key]?'filtered':''}">
          <span>${view.filters[key]||'全部'+axes[key]}</span>⌄</button>`).join('')}
      </div>
      <div class="catalog-scroll">
        ${list.length?`<div id="results" class="${layout}">${pagination.items.map(tile).join('')}</div>`:
          `<div class="catalog-empty">${icon('bookmark')}
             ${active?'没有符合这些条件的作品':'暂无书签，点作品右上角的书签即可留存。'}
             ${view.query&&(bookmarks||Object.keys(view.filters).length)?'<button data-action="global">在全部作品中查找 →</button>':''}
             <button data-action="${active?'reset':'all'}">${active?'清空筛选':'浏览全部作品'} →</button>
           </div>`}
      </div><div class="catalog-foot"></div>`;
      finish(list.length,'作品');
    }

    function finish(total,label){
      const {from,items,pages,number}=pagination;
      view.page=number;
      const foot=q('.catalog-foot');
      foot.hidden=pages<=1;
      foot.innerHTML=foot.hidden?'':`
        <span>${from+1} – ${from+items.length}　/　${total}</span>
        <nav aria-label="目录翻页">
          <button data-page="-1" aria-label="上一页" ${number===1?'disabled':''}>←</button>
          <input aria-label="输入页码，按回车跳转" title="输入页码，按回车跳转" inputmode="numeric" value="${number}" size="${String(pages).length}">
          <span>/　${pages}</span>
          <button data-page="1" aria-label="下一页" ${number===pages?'disabled':''}>→</button>
        </nav>`;
      const scroll=q('.catalog-scroll');
      scroll.scrollTop=view.offset;
      scroll.onscroll=()=>{if(scroll.isConnected)view.offset=scroll.scrollTop};
      announce(`${label}共 ${total} 条，第 ${number} 页，共 ${pages} 页`);
    }
    function draw(){
      closeFilter();
      updateRail();
      if(search.value!==view.query)search.value=view.query;
      search.placeholder=view.view==='saved'?'在书签中搜索':Object.keys(view.filters).length?
        '在筛选结果中搜索':'搜索作品、艺术家、委托人、城市或年代';
      if(axes[view.view])indexPage();
      else resultsPage();
      if(!root.contains(document.activeElement))root.focus({preventScroll:true});
    }
    function turn(number){
      view.page=number;
      view.offset=0;
      draw();
    }
    function closeFilter(restore=false){
      if(!menu)return;
      const button=q('[aria-expanded="true"]');
      button.setAttribute('aria-expanded','false');
      menu.remove();
      menu=null;
      if(restore)button.focus();
    }
    function openFilter(button){
      const expanded=button.getAttribute('aria-expanded')==='true';
      closeFilter();
      if(expanded)return;
      const key=button.dataset.filter;
      // Count alternatives with the other filters still active.
      const pool=matching(view.view==='saved'?savedItems():collection,view.query,view.filters,key);
      const options=groupBy(pool,key);
      button.setAttribute('aria-expanded','true');
      menu=document.createElement('div');
      menu.className='filter-menu';
      menu.innerHTML=`${options.length>10?`<input type="search" placeholder="查找${axes[key]}" aria-label="查找${axes[key]}">`:''}
        <div class="options"></div>`;
      q('.refine').append(menu);
      menu.style.left=Math.max(0,Math.min(button.offsetLeft,menu.parentNode.clientWidth-menu.offsetWidth))+'px';
      function fill(needle=''){
        const subset=options.filter(g=>normalize(g.name+' '+alias(key,g.name)).includes(normalize(needle).trim()));
        const row=(name,count)=>`<button data-option="${escapeText(name)}" aria-pressed="${(view.filters[key]||'')===name}">
          ${name||'全部'+axes[key]}<i>${count}</i></button>`;
        const optionsBox=q('.options');
        optionsBox.innerHTML=row('',pool.length);
        if(!subset.length)optionsBox.insertAdjacentHTML('beforeend','<p>没有匹配的条目</p>');
        let more=0;
        function append(){
          const entries=subset.slice(more,more+30);
          more+=entries.length;
          optionsBox.insertAdjacentHTML('beforeend',entries.map(g=>row(g.name,g.items.length)).join(''));
          if(more<subset.length){
            const extra=document.createElement('button');
            extra.textContent='显示更多 ↓';
            extra.onclick=()=>{extra.remove();append()};
            optionsBox.append(extra);
          }
        }
        append();
      }
      fill();
      const input=menu.querySelector('input');
      if(input)input.oninput=()=>fill(input.value);
      (input||menu.querySelector('button')).focus({preventScroll:true});
    }
    function bookmark(button){
      const id=Number(button.dataset.save);
      if(saved.has(id))saved.delete(id);else saved.add(id);
      let persisted=true;
      try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{persisted=false}
      if(view.view==='saved')draw();
      else{
        button.setAttribute('aria-pressed',saved.has(id));
        button.title=saved.has(id)?'移除书签':'加入书签';
        updateRail();
      }
      announce((saved.has(id)?'已加入书签':'已移除书签')+(persisted?'':'，仅本次浏览有效'));
    }

    function markCurrent(work){
      current=work;
      const locate=q('.locate');
      locate.querySelector('img').src=image(work);
      locate.querySelector('strong').textContent=work.title;
      locate.querySelector('span').textContent=work.artist;
      const old=q('.open-work[aria-current]');
      old?.removeAttribute('aria-current');
      old?.querySelector('.reading-now')?.remove();
      const button=q('.open-work[data-id="'+work.id+'"]');
      if(button){
        button.setAttribute('aria-current','true');
        button.insertAdjacentHTML('beforeend','<span class="reading-now">当前</span>');
      }
    }
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const data=button.dataset;
      if(data.view)return switchView(entryState(data.view));
      if(data.group!==undefined){
        const filters={[view.view]:visibleGroups[data.group].name};
        if(data.sub)filters[view.view==='era'?'kind':'era']=data.sub;
        return enterResults(filters);
      }
      if(data.filter)return openFilter(button);
      if(data.option!==undefined){
        const key=q('[aria-expanded="true"]').dataset.filter;
        if(data.option)view.filters[key]=data.option;
        else delete view.filters[key];
        refresh();
        q('[data-filter="'+key+'"]').focus({preventScroll:true});
        return;
      }
      if(data.layout){layout=data.layout;draw();q('[data-layout="'+layout+'"]').focus();return}
      if(data.page)return turn(view.page+Number(data.page));
      if(data.save)return bookmark(button);
      if(data.id){
        const item=byId.get(+data.id).work;
        if(compare)return compareWith(item);
        return openWork([item],{
          sequence:results.map(r=>r.work),
          heading:view.view==='saved'?'我的书签':Object.values(view.filters).join(' · ')||(view.query?'搜索结果':'全部作品'),
          returnLabel:'作品目录',
          onReturn:markCurrent
        });
      }
      if(data.action==='back')return switchView(parent);
      if(data.action==='reset')return switchView(entryState(view.view));
      if(data.action==='all')return enterResults();
      if(data.action==='global')return enterResults({},view.query);
      if(data.action==='locate'){
        parent=entryState('era');
        const era=byId.get(current.id).era;
        const items=matching(collection,'',{era});
        const index=items.findIndex(r=>r.work===current);
        switchView({...entryState('works'),filters:{era},page:1+Math.floor(index/pageSize)});
        const target=q('[aria-current="true"]');
        target.scrollIntoView({block:'nearest'});
        target.focus({preventScroll:true});
      }
    };
    search.oninput=()=>{
      if(axes[view.view])enterResults({},search.value);
      else{view.query=search.value;refresh()}
    };
    root.onpointerdown=e=>{if(menu&&!e.target.closest('.refine'))closeFilter()};
    root.onfocusin=e=>{if(menu&&!e.target.closest('.refine'))closeFilter()};
    root.onkeydown=e=>{
      if(e.isComposing)return;
      if(menu&&e.key==='Escape'){e.preventDefault();closeFilter(true);return}
      if(e.target.matches('.catalog-foot input')&&e.key==='Enter'){
        e.preventDefault();
        turn(Number(e.target.value)||view.page);
        return;
      }
      if(e.key==='Enter'&&e.target.matches('.filter-menu input')){
        e.preventDefault();
        const match=q('.options button:nth-child(2)');
        if(match)match.click();
        return;
      }
      if(e.target.matches('input')||menu||e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.key==='/'){e.preventDefault();search.focus()}
      const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(delta&&view.page+delta>=1&&view.page+delta<=pagination.pages){
        e.preventDefault();turn(view.page+delta);
      }
    };
    draw();
  };
}
