import { editionForWork } from './edition.js';

// A catalogue and its reader share one dialog. The source stays mounted, so
// its filters, bookmarks, keyboard handlers and scroll positions survive.
export function createViewer({image,description,enableSwipe,commit}){
  const host=document.getElementById('panel');
  const body=document.getElementById('body');
  const viewer=document.getElementById('viewer');
  let source=null;
  let pending=null;

  function clear(){
    viewer.hidden=true;
    viewer.replaceChildren();
    body.hidden=false;
    host.className='';
    host.removeAttribute('aria-label');
    source=null;
  }

  function back(){
    const {mode,label,focus,top,onReturn}=source;
    clear();
    host.className=mode;
    if(label)host.setAttribute('aria-labelledby',label);
    host.scrollTop=top;
    focus?.focus({preventScroll:true});
    onReturn?.(pending);
  }

  host.addEventListener('cancel',event=>{
    if(source){
      event.preventDefault();
      back();
    }
  });
  host.addEventListener('close',()=>{
    if(host.open)return;
    if(!viewer.hidden)clear();
    const last=pending;
    pending=null;
    if(last)commit(last);
  });

  function open(works,{sequence=works,heading='',returnLabel,onReturn,resolve=w=>w,onTurn}={}){
    const pair=works.length===2;
    // Keep each caption independent in a comparison. Carry the reader's
    // choice across page turns, but start a new viewing session expanded.
    const expanded=works.map(()=>true);
    let index=sequence.indexOf(works[0]);
    if(returnLabel){
      source={mode:host.className,label:host.getAttribute('aria-labelledby'),
        focus:document.activeElement,top:host.scrollTop,onReturn};
    }else{
      body.replaceChildren();
    }
    body.hidden=true;
    host.className='large';
    host.removeAttribute('aria-labelledby');
    host.setAttribute('aria-label',pair?'对照欣赏':'作品大图');
    host.scrollTop=0;
    viewer.hidden=false;
    const multiple=!pair&&sequence.length>1;
    viewer.innerHTML=`
      ${source||multiple?`<div class="viewer-bar">
        ${source?`<button class="viewer-back">← 返回${returnLabel}</button>`:''}
        <nav class="viewer-nav" aria-label="大图翻页">
          ${multiple?'<button aria-label="上一件作品">‹</button>':''}
          <span><i></i><b></b></span>
          ${multiple?'<button aria-label="下一件作品">›</button>':''}
        </nav>
      </div>`:''}
      <div class="viewer-plates" aria-live="polite"></div>`;
    const plates=viewer.querySelector('.viewer-plates');
    const nav=viewer.querySelector('.viewer-nav');
    const [previous,next]=viewer.querySelectorAll('.viewer-nav button');
    function turn(delta){
      if(!sequence[index+delta])return;
      index+=delta;
      onTurn?.(sequence[index]);
      show();
    }
    function show(){
      const selected=pair?works:[sequence[index]];
      if(source)pending=selected[0];
      if(nav){
        nav.querySelector('i').textContent=heading;
        nav.querySelector('b').textContent=(index+1)+' / '+sequence.length;
      }
      if(multiple){
        previous.disabled=index===0;
        next.disabled=index===sequence.length-1;
        previous.title=previous.disabled?'已是第一件':'上一件 · '+resolve(sequence[index-1]).title;
        next.title=next.disabled?'已是最后一件':'下一件 · '+resolve(sequence[index+1]).title;
      }
      plates.innerHTML=selected.map(resolve).map((w,i)=>{
        const period=editionForWork(w.id).periods.find(([,first,last])=>w.year>=first&&w.year<=last);
        return `<figure>
          <div class="viewer-image"><img src="${image(w)}" alt="${w.title}" draggable="false"></div>
          <figcaption>
            <div class="viewer-label">
              <div>
                <small>${w.kind}${period?'　/　'+period[0]:''}</small>
                <strong>${w.title}</strong>
                <span>${w.artist} · ${w.date} · ${w.city}</span>
              </div>
              <button class="viewer-toggle" aria-expanded="${expanded[i]}" aria-controls="viewer-notes-${i}">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 2 4v14q6 0 10 2 4-2 10-2V4c-4 0-7 0-10 2v14"/></svg>
                <span>${expanded[i]?'收起说明':'作品说明'}</span>
              </button>
            </div>
            <div class="viewer-notes" id="viewer-notes-${i}" ${expanded[i]?'':'hidden'}>
              ${description(w)}
            </div>
          </figcaption>
        </figure>`;
      }).join('');
      plates.querySelectorAll('.viewer-toggle').forEach((button,i)=>{
        const notes=document.getElementById(button.getAttribute('aria-controls'));
        button.onclick=()=>{
          expanded[i]=!expanded[i];
          notes.hidden=!expanded[i];
          button.setAttribute('aria-expanded',String(expanded[i]));
          button.querySelector('span').textContent=expanded[i]?'收起说明':'作品说明';
        };
      });
      for(const img of plates.querySelectorAll('img')){
        img.onclick=zoom;
        if(multiple)enableSwipe(img,turn);
      }
    }
    if(source)viewer.querySelector('.viewer-back').onclick=back;
    if(multiple){
      previous.onclick=()=>turn(-1);
      next.onclick=()=>turn(1);
    }
    show();
    if(!host.open)host.showModal();
    if(source)viewer.querySelector('.viewer-back').focus({preventScroll:true});
  }
  return {open,discard(){pending=null}};
}

// Double the fitted image about the point the reader clicked.
function zoom(event){
  const img=event.currentTarget;
  const frame=img.parentElement;
  const x=event.offsetX,y=event.offsetY;
  if(img.classList.toggle('magnified')){
    frame.scrollTo(2*x-frame.clientWidth/2,2*y-frame.clientHeight/2);
  }else frame.scrollTo(0,0);
}
