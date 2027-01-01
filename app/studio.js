// Studio uses the existing Cloud 9 records. Rich notes stay in the original editor.
(()=>{
const w=(key,...args)=>wordIn(S.lang,key,...args);
const phone=document.querySelector('#phone');
const host=document.createElement('div');
// Keep the composer out of layout until its Shadow DOM styles are applied.
host.style.cssText='position:fixed;inset:0;background:'+(isDark()?'#101010':'#ffffff')+';z-index:2147483646';
document.body.append(host);
phone.inert=true;
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<link rel="stylesheet" href="studio.css"><div class="studio-stage"><section></section><dialog></dialog><button class="drawer-shade" aria-label="${w('closeMenu')}" hidden></button></div><div role="status"></div>`;
const $=q=>root.querySelector(q), page=$('section'), sheet=$('dialog'), stage=$('.studio-stage'), shade=$('.drawer-shade');
const icons={
 magic:'M5 19 16 8m-3 3 3 3M5 3v6M2 6h6M18 14v6m-3-3h6M18 2v5m-2.5-2.5h5',
 blocks:'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4ZM12 3.5v17M3.5 14.5H12M12 9h8.5',
 cards:'M5.7 3.5h12.6a2.2 2.2 0 0 1 2.2 2.2v3.1a2.2 2.2 0 0 1-2.2 2.2h-12.6a2.2 2.2 0 0 1-2.2-2.2v-3.1a2.2 2.2 0 0 1 2.2-2.2ZM5.7 13.5h12.6a2.2 2.2 0 0 1 2.2 2.2v2.6a2.2 2.2 0 0 1-2.2 2.2h-12.6a2.2 2.2 0 0 1-2.2-2.2v-2.6a2.2 2.2 0 0 1 2.2-2.2Z',
 lines:'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',page:'M7.5 3.5H14l4.5 4.5v10.500a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM13.5 3.8V8.5h4.700M9 13h6M9 16.5h3.500',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3Z',
 wave:'M3 10v4M7 6v12M12 2v20M17 7v10M21 10v4',
 bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
 chat:'M4 4h16v13H9l-5 4Z M8 9h8 M8 13h5',notes:'M5 3h14v13l-5 5H5Z M14 21v-5h5 M9 8h6 M9 12h3',
 plus:'M4 12h16 M12 4v16',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18L18 6',
 folder:'M2 5h8l2 3h10v12H2Z M3 11h18',check:'M4 4h16v16H4Z M8 12l3 3 6-7',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 send:'M12 21V3M5 10l7-7 7 7',menu:'M3 8h18M3 15h12',edit:'M4 16L17 3l4 4-13 13-5 1Z M14 6l4 4',tick:'M5 12l4 4L19 6',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',screen:'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM12 16v4M8 20h8',moon:'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',right:'M9 5l7 7-7 7',
 more:'M5 12h.01M12 12h.01M19 12h.01',share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',tack:'M9 3h6l-1 7 4 4H6l4-4ZM12 14v7',untack:'M9 3h6l-1 7 4 4H6l4-4ZM12 14v7M4 4l16 16',
 phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM12 8v6M9 11h6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',save:'M12 3v12M8 11l4 4 4-4M4 20h16',load:'M12 15V3M8 7l4-4 4 4M4 20h16'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(a,label,k,cls='')=>`<button data-act="${a}" class="${cls}" aria-label="${label}">${icon(k)}</button>`;
const cloud=(assistant=S.assistant)=>`<span class="cloud" style="--assistant-bg:${ASSISTANT_COLORS[assistant.color]}" aria-hidden="true"><img src="${orbitAvatar(assistant)}" alt="" width="52" height="52"></span>`;
// The mascot is changed only in the settings, here it is just a picture
const mascot=()=>`<div class="mascot">${cloud()}</div>`;
function orbitAvatar(assistant) {
  return assistant.orbit?.portrait || ASSISTANT_CHARACTERS[assistant.character];
}

// The colours of the fur, in the order of `palettes` in orbit-shapes.js. The send button wears the colour of the mascot.
const FUR=['#b3a5f2','#6bd6b1','#7eb4fe','#ff996f','#fcc948','#f391b4','#acda55','#57d2de','#c6d1de','#8170d4','#ea6b78','#c4936d'];

// The mascot turned to the right, for the side menu. It can always be drawn again from the profile,
// so it is kept apart from the records and never gets into backups.
const SIDE_KEY='cloud9.mascot-side';
const ART=2; // bump it when the mascot or its things look different: saved pictures are drawn anew then
const lookOf=profile=>JSON.stringify(['shape','color','face','hat','item','extra'].map(k=>profile?.[k]));
// The portrait comes back old with an old backup, its length tells that
const sideOf=({profile,portrait})=>[lookOf(profile),ART,portrait?.length].join();
let side,sideFrame;
try{side=JSON.parse(localStorage.getItem(SIDE_KEY))}catch{}
function keepSide(orbit,data){
 if(!validOrbitPortrait(data.side)||!/^#[0-9a-f]{6}$/i.test(data.tint))return;
 side={of:sideOf(orbit),src:data.side,tint:data.tint};
 try{localStorage.setItem(SIDE_KEY,JSON.stringify(side))}catch{} // no room: it is drawn again next time
}
const sideReady=()=>!S.assistant.orbit||side?.of===sideOf(S.assistant.orbit)&&validOrbitPortrait(side.src);
function drawSide(){
 if(sideReady()||sideFrame||orbitDialog?.open)return;
 const profile=S.assistant.orbit.profile,frame=sideFrame=document.createElement('iframe');
 frame.src='orbit.html';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
 frame.style.cssText='position:fixed;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
 const stop=()=>{clearTimeout(limit);window.removeEventListener('message',receive);frame.remove();sideFrame=null};
 const limit=setTimeout(stop,20000);
 function receive({origin,source,data}){
  if(origin!==location.origin||source!==frame.contentWindow)return;
  if(data?.type==='orbit-ready')source.postMessage({type:'orbit-turn',profile},location.origin);
  if(data?.type==='orbit-side'){stop();renew(profile,data)}
 }
 window.addEventListener('message',receive);
 document.body.append(frame);
}
// The portrait is drawn together with the side picture
function renew(profile,data){
 const orbit=S.assistant.orbit;
 if(lookOf(orbit?.profile)!==lookOf(profile)||!validOrbitPortrait(data.side))return; // changed in the meantime, or not all of it could be drawn
 if(validOrbitPortrait(data.portrait)&&data.portrait!==orbit.portrait){
  const previous=S.assistant;
  S.assistant={...previous,orbit:{...orbit,portrait:data.portrait}};
  if(save(true))root.querySelectorAll('.cloud img,.bookmark-mascot img,.todo-model img').forEach(img=>{if(img.src===orbit.portrait)img.src=data.portrait});
  else S.assistant=previous;
 }
 keepSide(S.assistant.orbit,data);
}
setTimeout(drawSide,2500);

// The living mascot. One canvas, drawn by a worker, lies over the picture of the mascot: on the home screen and in
// an empty chat, and in the side menu while it is open. Where a phone can't do that, the picture stays.
const ALIVE_ROOM=1.25; // the canvas is wider than the picture, so that the mascot can hop; the same number is in orbit-live.js
let alive=null,lostTimes=0,aliveOff=matchMedia('(prefers-reduced-motion: reduce)').matches||!HTMLCanvasElement.prototype.transferControlToOffscreen;
function wakeMascot(){
 const canvas=document.createElement('canvas'),worker=new Worker('orbit-live.js');
 canvas.className='alive';canvas.setAttribute('aria-hidden','true');
 const own=alive={canvas,worker,look:'',spot:null,where:'',drawn:false};
 worker.onmessage=({data})=>{
  if(own!==alive)return;
  if(data==='may')worker.postMessage({type:'seen',seen:mascotSeen()});
  else if(data==='drawn'){own.drawn=true;own.spot?.classList.add('living')}
  else sleepMascot(data==='lost'&&lostTimes++<3);
 };
 worker.onerror=()=>sleepMascot(false);
 const offscreen=canvas.transferControlToOffscreen();
 worker.postMessage({type:'canvas',canvas:offscreen},[offscreen]);
}
function sleepMascot(again){ // no 3D here, or the phone has taken it away for a while
 alive?.spot?.classList.remove('living');
 alive?.worker.terminate();alive?.canvas.remove();
 alive=null;aliveOff=!again;
}
const mascotSeen=()=>!document.hidden&&!orbitDialog&&alive.spot?.isConnected&&(!sheet.open||sheet.contains(alive.spot));
function placeMascot(){
 if(aliveOff||!S.assistant.orbit||locked)return;
 const inMenu=sheet.open&&sheet.querySelector('.talker.speaking .talker-face');
 const spot=inMenu||page.querySelector('.mascot .cloud,.bookmark-mascot,.todo-model'),picture=spot?.querySelector('img');
 if(!picture)return;
 if(!alive)wakeMascot();
 const size=Math.round(Math.min(picture.offsetWidth,picture.offsetHeight)*ALIVE_ROOM);
 if(!size)return;
 const lookingLeft=spot.matches('.todo-model,.bookmark-mascot');
 const look=lookOf(S.assistant.orbit.profile),where=[inMenu?'menu':lookingLeft?'left':'page',size,look].join();
 if(alive.spot===spot&&alive.where===where)return;
 const {canvas,worker}=alive,same=alive.where===where&&alive.drawn&&!inMenu;
 alive.spot?.classList.remove('living');
 canvas.style.cssText=`width:${size}px;height:${size}px;left:${picture.offsetLeft+(picture.offsetWidth-size)/2}px;top:${picture.offsetTop+(picture.offsetHeight-size)/2}px`;
 spot.append(canvas);
 alive.spot=spot;alive.where=where;
 if(same){spot.classList.add('living');return} // the screen was drawn anew, the mascot goes on
 alive.drawn=false;
 if(alive.look!==look){alive.look=look;worker.postMessage({type:'dress',profile:S.assistant.orbit.profile})}
 worker.postMessage({type:'place',size:size*Math.min(3,Math.ceil(devicePixelRatio)),
  ...inMenu?{turned:.52,turns:[-.5,.1],scene:Math.random()<.5?'joy':'grin'}:
  lookingLeft?{turned:-.32,turns:[-.35,.25],scene:'grin'}:{turned:-.32,turns:[-.12,.6],scene:'explore',explores:true}});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!alive)placeMascot()});

// The mascot editor is a page of its own in a frame. Settings prepare it in advance, so it opens at once.
let orbitDialog,nextOrbit;
function makeOrbit(firstRun){
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe');
 dialog.setAttribute('aria-label',w('editorTitle'));
 dialog.style.cssText='box-sizing:border-box;width:min(100%,430px);height:min(100dvh,920px);max-width:none;max-height:none;padding:0;border:0;border-radius:20px;overflow:hidden;background:'+(firstRun?'#1d193a':'none');
 frame.title=w('editorTitle');
 frame.style.cssText='display:block;width:100%;height:100%;border:0;color-scheme:light'; // the same as in the frame, or it is not see-through
 frame.src='orbit.html';
 // The frame takes the whole screen and keeps clear of the notch and the home bar itself; the phone may report them late
 const edges=document.createElement('i');
 edges.style.cssText='position:absolute;visibility:hidden;padding:var(--sat,0px) 0 var(--sab,0px)';
 dialog.append(frame,edges);document.body.append(dialog);
 const insets=()=>{const {paddingTop,paddingBottom}=getComputedStyle(edges);return {top:parseFloat(paddingTop)||0,bottom:parseFloat(paddingBottom)||0}};
 const watch=new ResizeObserver(()=>{if(ready&&dialog.open)post('orbit-insets',insets())});
 watch.observe(edges,{box:'border-box'});
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const post=(type,data)=>frame.contentWindow.postMessage({type,...data},location.origin);
 let ready=false,sent='',leaving=false;
 function dress(){
  const {orbit,name}=S.assistant,look=JSON.stringify([orbit?.profile,name,S.lang]);
  if(look===sent)return;
  sent=look;
  post('orbit-profile',{profile:orbit?.profile,portrait:orbit?.portrait,name:firstRun?'':name,firstRun,lang:S.lang});
 }
 const fade=(from,to,duration)=>dialog.animate({opacity:[from,to]},{duration,fill:'forwards',pseudoElement:'::backdrop'});
 // Where the small mascot is, seen from the frame: in the settings, or on the home screen after the first run
 const smallMascot=()=>(sheet.open?sheet:page).querySelector('.settings-row .cloud img,.orbit-art .cloud img');
 function spot(){
  const small=smallMascot();
  if(!small)return null;
  const box=small.getBoundingClientRect(),own=frame.getBoundingClientRect();
  return {x:box.left+box.width/2-own.left,y:box.top+box.height/2-own.top,size:Math.min(box.width,box.height)};
 }
 function enter(){
  dress();post('orbit-insets',insets());post('orbit-enter',{spot:firstRun?null:spot()});
  if(!firstRun&&!calm)smallMascot()?.animate({opacity:0},{duration:60,fill:'forwards'}); // it has flown into the editor
 }
 function open(){
  orbitDialog=dialog;
  dialog.showModal();
  if(!calm)fade(0,1,620);
  if(ready)enter();
 }
 function leave(){
  if(leaving)return;
  leaving=true;
  if(calm)return dialog.close();
  post('orbit-leave',{spot:spot()});
  fade(1,0,340);
  smallMascot()?.animate({opacity:0},{fill:'forwards'}); // saving draws a new one
  const end=()=>dialog.close();
  setTimeout(()=>smallMascot()?.getAnimations().forEach(x=>x.cancel()),290); // it is back in its place
  dialog.animate({opacity:[1,0]},{duration:90,delay:300,fill:'forwards'}).finished.then(end,end);
 }
 function keep(data){
  if(leaving||typeof data.profile?.name!=='string'||!data.profile.name.trim()||!validOrbitPortrait(data.portrait))return;
  const previous=S.assistant;
  S.assistant={
   ...assistantState({...previous,name:data.profile.name,character:'orbit'},S.lang),
   setupComplete:true,
   orbit:{profile:data.profile,portrait:data.portrait},
  };
  if(!save(true)){S.assistant=previous;post('orbit-save-failed');return}
  keepSide(data,data);
  if(firstRun)navigate('home');else draw();
  const row=sheet.open&&sheet.querySelector('[data-act=assistant-settings]');
  if(row){row.querySelector('small').textContent=S.assistant.name;row.querySelector('.cloud').outerHTML=cloud()}
  leave();
 }
 function receive({origin,source,data}){
  if(origin!==location.origin||source!==frame.contentWindow)return;
  if(data?.type==='orbit-ready'){ready=true;if(dialog.open)enter();else dress()}
  else if(!dialog.open)return;
  else if(data?.type==='orbit-cancel'&&!firstRun)leave();
  else if(data?.type==='orbit-save')keep(data);
 }
 function remove(){
  window.removeEventListener('message',receive);watch.disconnect();
  dialog.remove();
  if(orbitDialog===dialog)orbitDialog=null;
 }
 window.addEventListener('message',receive);
 dialog.addEventListener('cancel',event=>{event.preventDefault();if(!firstRun)leave()});
 dialog.addEventListener('close',()=>{remove();prepareOrbit()});
 return {open,leave,remove};
}
// While the settings are open, the editor waits behind them
let orbitTimer;
function prepareOrbit(){
 clearTimeout(orbitTimer);
 const near=sheet.open&&sheet.querySelector('[data-act=assistant-settings]');
 if(near){if(!nextOrbit&&!orbitDialog)orbitTimer=setTimeout(()=>{nextOrbit=makeOrbit(false)},300)}
 else if(nextOrbit){nextOrbit.remove();nextOrbit=null}
}
let closeOrbit;
function showOrbitEditor(firstRun=false){
 if(orbitDialog)return;
 clearTimeout(orbitTimer);
 const editor=!firstRun&&nextOrbit||makeOrbit(firstRun);
 nextOrbit=null;closeOrbit=editor.leave;
 editor.open();
}

const groups={projects:'folder',tasks:'check',notes:'notes'};
const groupName=kind=>kind==='tasks'?w('tasksTab'):t(kind);
let tab='home',activeChat=null,group='',query='',current=new URLSearchParams(location.search).get('note'),draft='',timer,recognizer;
if(current)tab='library';
const records=()=>Object.keys(groups).flatMap(kind=>S[kind].filter(x=>kind!=='notes'||noteHas(x)).map(x=>({kind,x})));
const find=id=>records().find(r=>r.x.id===id);
// A note with nothing but a picture is named after it
const noteName=x=>noteText(x).trim()||!NOTE_PHOTO.test(x.html||'')?noteTitle(x):x.html.includes('class="draw"')?t('tDraw'):w('photo');
const title=r=>r.kind==='notes'?noteName(r.x):tr(r.x.title);
const body=r=>r.kind==='notes'?noteSplit(r.x)[1]:tr(r.x.notes);
const children=id=>S.tasks.filter(t=>t.projectId===id);
const norm=s=>String(s).toLowerCase().replaceAll('ё','е');
const stamp=x=>x.updated?new Date(x.updated).toLocaleDateString(locale(),{day:'numeric',month:'short'}):'';
function message(s,label,action,ms=3600){
 const el=$('[role=status]');el.textContent=s;
 if(label&&action){
   const button=document.createElement('button');
   button.textContent=label;button.onclick=()=>{el.textContent='';action()};
   el.append(button);
 }
 clearTimeout(timer);timer=setTimeout(()=>el.textContent='',ms);
}
let unsavedStudio=false;
function commit(){
 unsavedStudio=true;
 if(!save(true)){message(w('saveFailed'));return false}
 unsavedStudio=false;return true;
}
// When a task is due: its day as a date, and how it is said
const due=x=>['today','evening'].includes(x.when)?dayISO(0):isDate(x.when)?x.when:'9999';
function whenText(x){
 const day=due(x);
 return x.when==='evening'?w('tonight'):day==='9999'?w('noDate'):day===dayISO(0)?t('today'):day===dayISO(1)?t('tomorrow'):
 parseISO(day).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit',year:'numeric'});
}
function taskLine(x){
 return `<div class="line"><input type="checkbox" aria-label="${t('remDone')}" data-check="${esc(x.id)}" ${x.done?'checked':''}><button data-open="${esc(x.id)}">${esc(tr(x.title))}${x.when?`<small>${whenText(x)}</small>`:''}</button></div>`;
}
function row(r){
 const {kind,x}=r;
 return `<button class="row" data-open="${esc(x.id)}"><i class="${kind}">${icon(groups[kind])}</i><span>${esc(title(r))}<small>${esc(kind==='tasks'&&x.done?t('remDone'):body(r)||groupName(kind))}</small></span><small>${stamp(x)}</small></button>`;
}
// The day planner uses the same tasks as chat, projects and the dashboard.
let todoDate=null,todoDraft='',todoAll=false;
const selectedDay=()=>todoDate||TODAY();
function taskDay(x){
 if(isDate(x.when))return x.when;
 return x.done&&x.doneAt?iso(new Date(x.doneAt)):TODAY();
}
const nextDate=(day,by=1)=>dayISO(diffDays(day)+by);
const clockTime=minutes=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
const dayLabel=day=>parseISO(day).toLocaleDateString(locale(),{day:'numeric',month:'long',...(day.slice(0,4)!==TODAY().slice(0,4)?{year:'numeric'}:{})});
const todoOrder=(a,b)=>(a.start??1440)-(b.start??1440);
const onDay=day=>S.tasks.filter(x=>taskDay(x)===day).sort(todoOrder);
const movable=x=>!x.done&&x.priority!==2;
function dayHeading(day){
 const delta=diffDays(day);
 return (Math.abs(delta)<=1?t(delta===0?'today':delta>0?'tomorrow':'yesterday')+' · ':'')+dayLabel(day);
}
function todoRow(x){
 const steps=x.checklist||[],name=esc(tr(x.title));
 const meta=[x.start!=null?clockTime(x.start):x.when==='evening'?t('evening'):!x.when?w('noDate'):'',
  x.duration?x.duration+' '+w('minShort'):'',steps.length?w('steps')+' '+steps.filter(s=>s.done).length+'/'+steps.length:'',
  x.priority===2?w('important'):''].filter(Boolean).join(' · ');
 return `<div class="todo-row${x.done?' finished':''}" data-item="${esc(x.id)}" data-priority="${x.priority??1}">
 <button data-todo="check" class="todo-check" aria-pressed="${!!x.done}" aria-label="${t(x.done?'reopen':'remDone')} · ${name}">${x.done?icon('tick'):''}</button>
 <button class="todo-title" data-todo="edit">${name}${meta?'<small>'+esc(meta)+'</small>':''}</button>
 <button data-todo="actions" aria-label="${w('todoMenu')} · ${name}">${icon('more')}</button></div>`;
}
function planner(){
 const day=selectedDay(),items=onDay(day),open=items.filter(x=>!x.done),closed=items.filter(x=>x.done);
 const pick=open.slice().sort((a,b)=>(b.priority??1)-(a.priority??1))[0];
 const hint=pick?w('todoStart')+' «'+tr(pick.title)+'»?':w(closed.length?'everythingDone':'todoFree');
 const caption=esc(S.assistant.name);
 return `<header>${btn('menu',t('menu'),'menu')}<h1>${w('tasksTab')}</h1>
 <button data-todo="options" aria-label="${w('todoMenu')}">${icon('more')}</button></header>
 <main><div class="todo-date">
 <button data-todo="prev" aria-label="${w('prevDay')}">${icon('back')}</button>
 <button data-todo="calendar">${dayHeading(day)} ${icon('down')}</button>
 <button data-todo="next" aria-label="${w('nextDay')}">${icon('right')}</button></div>
 <div class="peek"><div class="todo-say">
 <strong>${caption} <small>· ${w('nOf',closed.length,items.length)}</small></strong>
 <p aria-live="polite">${esc(hint)}</p>
 ${pick?`<button data-todo="edit" data-item="${esc(pick.id)}">${w('todoOpen')} ${icon('right')}</button>`:closed.length?'':`<button data-todo="new">${w('todoAdd')} ${icon('plus')}</button>`}</div>
 <button class="peek-pet" data-todo="peek" aria-label="${caption} · ${w('hideSeek')}">
 <span class="todo-model"><img src="${orbitAvatar(S.assistant)}" draggable="false" alt=""></span><i></i><i></i><i></i></button></div>
 <div class="todo-label"><h3>${w('leftN',open.length)}</h3>
 ${open.some(movable)?`<button data-todo="lighten">${icon('magic')} ${w('todoLighten')}</button>`:''}</div>
 <div id="list">${open.map(todoRow).join('')}
 ${closed.length?`<details><summary>${t('doneList')} · ${closed.length}</summary>${closed.map(todoRow).join('')}</details>`:''}</div></main>
 <form id="quick-todo"><input name="title" maxlength="240" aria-label="${t('newTask')}" placeholder="${w('todoAdd')}" value="${esc(todoDraft)}" enterkeyhint="done">
 <button type="submit" aria-label="${t('save')}">${icon('plus')}</button></form>`;
}
function playPeek(){
 const pet=$('.peek-pet'),say=$('.todo-say');
 if(!pet||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const width=page.clientWidth;
 const pose=(offset,x,roll,side)=>({offset,transform:`translateX(${x}px) rotate(${roll}deg) scaleX(${side})`});
 const timing={duration:1850,easing:'ease-in-out'};
 const size=pet.offsetWidth;
 pet.getAnimations().forEach(a=>a.cancel());
 pet.animate([pose(0,-width,0,-1),pose(.25,-width+size*.7,15,-1),pose(.4,-width,18,-1),
  {...pose(.415,-width,0,-1),opacity:1},{...pose(.416,size,0,1),opacity:0},{...pose(.43,size,0,1),opacity:0},
  {...pose(.44,size,-15,1),opacity:1},pose(.7,-10,-20,1),pose(.85,5,-4,1),pose(1,0,0,1)],timing);
 say.animate([{opacity:0,translate:'12px 0',scale:.94},{opacity:1,translate:'0 0',scale:1}],{delay:820,duration:320,fill:'backwards',easing:'ease-out'});
}
function goDay(day){
 todoDate=day===TODAY()?null:day;
 todoAll=false;query='';
 draw();playPeek();
}
function todoDialog(title,html,save,submit){
 if(sheet.open)closeSheet();
 sheet.className='todo-dialog';
 sheet.innerHTML=`<header><h2>${esc(title)}</h2>${btn('close',w('close'),'close')}</header>`+
 (submit?`<form>${html}<button type="submit" class="green">${save}</button></form>`:html);
 if(submit)sheet.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  if(submit(new FormData(e.target))!==false)closeSheet();
 };
 sheet.showModal();
}
function taskOptions(x){
 const action=(key,label)=>`<button class="todo-option" data-todo="${key}" ${x?'data-item="'+esc(x.id)+'"':''}>${label}</button>`;
 if(x)return todoDialog(tr(x.title),
  action('edit',w('edit'))+action('detail',w('todoDetails'))+
  action('later',w('todoLater'))+action('remove',w('toBin')));
 todoDialog(w('tasksTab'),action('today',t('today'))+action('all',w('allTasks'))+
  action('theme',themeName(isDark()?'light':'dark'))+action('peek',w('hideSeek')));
}
// Only replace touched records. Undo must leave unrelated edits and projects alone.
function changeTodos(before,after,notice){
 const indexes=before.map(x=>S.tasks.indexOf(x));
 const insert=!before.length,remove=!after.length;
 const apply=()=>{
  if(insert)S.tasks.push(...after);
  else if(remove){S.tasks.splice(indexes[0],1);toTrash('task',before)}
  else indexes.forEach((at,i)=>S.tasks[at]=after[i]);
 };
 function undo(){
  if(insert)S.tasks=S.tasks.filter(x=>x.id!==after[0].id);
  else if(remove){outOfTrash(before);S.tasks.splice(indexes[0],0,before[0])}
  else indexes.forEach((at,i)=>S.tasks[at]=before[i]);
 }
 apply();
 if(!commit()){undo();return false}
 const scroll=$('main').scrollTop,expanded=$('details')?.open;
 draw();
 if(expanded&&$('details'))$('details').open=true;
 $('main').scrollTop=scroll;
 const saved=after.map(x=>x.updated);
 message(notice,t('undo'),()=>{
  if(after.some((x,i)=>!S.tasks.includes(x)||x.updated!==saved[i])||
     remove&&!S.trash.some(e=>e.item===before[0]))return message(w('recordGone'));
  indexes.forEach((_,i)=>{if(!remove)indexes[i]=S.tasks.indexOf(after[i])});
  undo();commit();draw();
 });
 return true;
}
function reschedule(x,when){
 const result={...x,when,updated:Date.now()};
 if(x.remind&&when&&when!==taskDay(x)){
  const alarm=new Date(x.remind);
  alarm.setDate(alarm.getDate()+diffDays(when)-diffDays(taskDay(x)));
  result.remind=+alarm;
 }
 return result;
}
function shiftTasks(tasks,when){
 if(!tasks.length)return;
 return changeTodos(tasks,tasks.map(x=>reschedule(x,when)),w('moveToDay')+' '+dayLabel(when)+' · '+tasks.length);
}
function lightenDay(){
 const target=nextDate(selectedDay()),options=onDay(selectedDay()).filter(movable);
 const choices=options.map(x=>`<label class="todo-step"><input type="checkbox" name="take" value="${esc(x.id)}" checked>${esc(tr(x.title))}</label>`).join('');
 todoDialog(w('todoLighten'),`<p>${w('moveToDay')} ${dayLabel(target)}?</p>${choices}`,w('moveTasks'),data=>{
  const ids=new Set(data.getAll('take'));
  return shiftTasks(options.filter(x=>ids.has(x.id)),target);
 });
}
function nextStart(){
 return Math.min(1380,Math.max(720,...onDay(selectedDay()).filter(i=>i.start!=null).map(i=>i.start+(i.duration||30))));
}
function editTodo(x){
 const fresh=!x,steps=x?.checklist||[],day=x?taskDay(x):selectedDay();
 const start=fresh?nextStart():x.start;
 const priority=x?.priority??1;
 const form=`<label>${w('titleField')}<input name="name" required maxlength="240" value="${esc(x?tr(x.title):'')}" autofocus></label>
 <div class="todo-fields">
 <label>${t('tb_date')}<input type="date" name="date" value="${fresh||x.when?day:''}"></label>
 <label>${w('startTime')}<input type="time" name="start" value="${start==null?'':clockTime(start)}"></label>
 <label>${w('taskLength')}<input type="number" min="1" max="720" name="duration" value="${fresh?30:x.duration||''}"></label>
 <label>${w('priority')}<select name="priority">${w('levels').split('/').map((name,i)=>`<option value="${i}" ${i===priority?'selected':''}>${name}</option>`).join('')}</select></label>
 </div>
 <h3>${w('steps')}</h3>
 ${steps.map((s,i)=>`<label class="todo-step"><input type="checkbox" name="step${i}" ${s.done?'checked':''}>${esc(tr(s.text))}</label>`).join('')}
 <input name="step" maxlength="160" placeholder="${w('addStep')}" aria-label="${w('addStep')}">`;
 todoDialog(fresh?t('newTask'):w('taskWord'),form,w('saveIt'),data=>{
  const name=data.get('name').trim();
  if(!name)return false;
  const when=data.get('date')||null;
  const [h,m]=data.get('start').split(':').map(Number);
  const checklist=steps.map((s,i)=>({...s,done:data.has('step'+i)}));
  if(data.get('step').trim())checklist.push({id:uid(),text:data.get('step').trim(),done:false});
  const item={...reschedule(x||task(''),when),title:name,when:x?.when==='evening'&&when===day?'evening':when,
   start:data.get('start')?h*60+m:null,duration:Number(data.get('duration'))||null,priority:Number(data.get('priority')),checklist,updated:Date.now()};
  if(changeTodos(x?[x]:[],[item],w('saved'))===false)return false;
  if(taskDay(item)!==selectedDay())goDay(taskDay(item));
 });
}
function quickTodo(form){
 const name=form.elements.title.value.trim();
 if(!name)return editTodo();
 const item={...task(''),title:name,when:selectedDay(),start:nextStart(),duration:30,priority:1};
 todoDraft='';
 if(changeTodos([],[item],w('saved'))===false){todoDraft=name;return}
 const row=[...root.querySelectorAll('.todo-row')].find(el=>el.dataset.item===item.id);
 row?.scrollIntoView({block:'nearest'});
}
function todoAction(action,id){
 const x=id&&S.tasks.find(item=>item.id===id);
 if(id&&!x)return;
 if(sheet.open)closeSheet();
 switch(action){
 case 'options':return taskOptions();
 case 'actions':return taskOptions(x);
 case 'edit':case 'new':return editTodo(x);
 case 'detail':current=x.id;parentView=null;return draw();
 case 'today':return goDay(TODAY());
 case 'prev':return goDay(nextDate(selectedDay(),-1));
 case 'next':return goDay(nextDate(selectedDay()));
 case 'calendar':return todoDialog(w('pickDay'),`<label>${t('tb_date')}<input type="date" required name="date" value="${selectedDay()}"></label>`,t('done'),data=>goDay(data.get('date')));
 case 'theme':return selectStudioTheme(isDark()?'light':'dark');
 case 'all':todoAll=true;return draw();
 case 'peek':return playPeek();
 case 'lighten':return lightenDay();
 case 'later':return shiftTasks([x],nextDate(taskDay(x)));
 case 'remove':return changeTodos([x],[],w('toBin'));
 case 'check':{
  const updated=Date.now(),done=!x.done;
  changeTodos([x],[{...x,done,doneAt:done?updated:null,updated}],done?t('completed'):t('reopen'));
  break;
 }
 }
}
// Keep the stored view keys when switching layouts.
const NOTE_VIEWS=['cards','blocks','lines'];
const viewName=v=>v==='cards'?w('viewFeed'):w(v==='lines'?'viewLines':'viewBlocks');
const notesView=()=>NOTE_VIEWS.includes(S.notesView)?S.notesView:'blocks';
const viewLabel=()=>t('noteView')+': '+viewName(notesView());
function openNotesView(){
 if(sheet.open)closeSheet();
 sheet.className='chat-menu view-menu';
 sheet.innerHTML=NOTE_VIEWS.map(v=>`<button type="button" data-notes-view="${v}" aria-pressed="${v===notesView()}">${icon(v)}<span>${viewName(v)}</span>${icon('tick')}</button>`).join('');
 sheet.showModal();
}
function setNotesView(v){
 closeSheet();
 if(v===notesView())return;
 const before=S.notesView;
 S.notesView=v;
 if(!commit()){S.notesView=before;return}
 const button=$('.view-button');
 button.setAttribute('aria-label',viewLabel());
 redrawNotes(true);
}
// Remember a record ID, never a copy of the note. This also handles edits, deletes and undo.
let bookmarkId=null,pinnedOnly=false;
const recentNotes=()=>S.notes.filter(noteHas).sort((a,b)=>(b.updated||0)-(a.updated||0));
function bookmark(notes=recentNotes()){
 const x=notes.find(n=>n.id===bookmarkId)||notes[0];
 const hint=w(!x?'firstThought':x===notes[0]?'continueNote':'rememberNote');
 const excerpt=x&&noteSnip(x);
 const action=notes.length>1?w('nextNote'):x?w('openNote'):w('createNote');
 return `<button type="button" class="bookmark-mascot" data-act="next-note" aria-label="${esc(S.assistant.name)} · ${action}">
 <img src="${orbitAvatar(S.assistant)}" alt="" draggable="false"></button>
 <button type="button" class="bookmark-page" data-act="read-note" data-id="${x?esc(x.id):''}">
 <span>${hint}</span><b aria-live="polite">${x?esc(noteName(x)):w('createNote')}</b>
 ${excerpt?'<em>'+esc(excerpt)+'</em>':''}</button>`;
}
function nextBookmark(){
 const notes=recentNotes();
 if(notes.length<2)return readNote(notes[0]);
 const i=notes.findIndex(n=>n.id===bookmarkId);
 bookmarkId=notes[((i<0?0:i)+1)%notes.length].id;
 const focused=root.activeElement===$('.bookmark-mascot');
 $('.bookmark').innerHTML=bookmark(notes);
 placeMascot();
 if(focused)$('.bookmark-mascot').focus({preventScroll:true});
}
function readNote(x){
 const fresh=!x;
 if(!x){
  pinnedOnly=false;query='';
  x={id:'n'+uid(),spaceId:curSp(),updated:Date.now(),text:'',html:''};
  S.notes.push(x);
 }
 bookmarkId=x.id;
 formatNote(x,fresh);
}
function notebook(){
 return `<header>${btn('menu',t('menu'),'menu')}<h1>${t('notes')}</h1>
 <button type="button" class="view-button" data-act="notes-view" aria-haspopup="dialog" aria-label="${viewLabel()}">${icon('more')}</button></header>
 <main><div class="bookmark" ${query||pinnedOnly?'hidden':''}>${bookmark()}</div>
 <div class="note-tools"><label class="search">${icon('search')}<input type="search" aria-label="${w('noteSearch')}" placeholder="${w('noteSearch')}" value="${esc(query)}"></label>
 <button type="button" data-act="filter-pins" aria-pressed="${pinnedOnly}" aria-label="${w('pinsOnly')}">${icon('tack')}</button></div>
 <div id="list">${list()}</div></main>
 <button type="button" class="note-new" data-act="write-note">${icon('edit')}${t('newNote')}</button>`;
}
function refreshList(){
 pulled=null;
 const ribbon=$('.bookmark');
 if(ribbon){
  ribbon.hidden=!!query||pinnedOnly;
  $('main').scrollTop=0;
 }
 $('#list').innerHTML=list();
 packNotes();
}
// Every view has the same markup. An emoji at the start of the title becomes the icon, the first photo becomes the cover.
const NOTE_EMOJI=/^(?:\p{RI}{2}|(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\p{EMod}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{EMod}?)*)/u;
const NOTE_PHOTO=/<img[^>]*?\ssrc="(data:image\/(?:png|jpe?g|webp|gif);base64,[\w+/=]+)"/i;
function noteDay(x){
 if(!x.updated)return '';
 const day=new Date(x.updated).toDateString(),yesterday=new Date();
 yesterday.setDate(yesterday.getDate()-1);
 return day===new Date().toDateString()?t('today'):day===yesterday.toDateString()?t('yesterday'):stamp(x);
}
// The blocks view shows what is in the note itself: checklists, lists, tables, quotes and text, about eight lines of it.
// The cards view tells how much of the checklist is done and what is left.
// Only text leaves the note's HTML, and the photos are cut out before parsing because they are heavy.
const noteLines=new WeakMap();
function noteBody(x){
 const source=x.html??plainToHtml(noteSplit(x)[1]),name=noteTitle(x),known=noteLines.get(x);
 if(known?.source===source&&known.name===name)return known;
 const doc=new DOMParser().parseFromString(source.replace(/\ssrc="data:[^"]*"/gi,''),'text/html');
 const ticks=[...doc.querySelectorAll('ul.chk > li')],text=el=>esc(el.textContent.replace(/\s+/g,' ').trim());
 let room=8,out='',first=!noteSplit(x)[0].trim();
 const more=n=>n>0?`<small>${w('moreN',n)}</small>`:'';
 const paragraph=(el,cls)=>{
  const words=text(el);if(!words)return;
  // A note without a title is named by its first line, which must not be said twice
  if(first){first=false;if(words===esc(name.replace(/\s+/g,' ')))return}
  const lines=Math.min(room,5,Math.ceil(words.length/20));
  room-=lines;out+=`<p class="${cls}" style="-webkit-line-clamp:${lines}">${words}</p>`;
 };
 (function walk(parent){
  for(const el of parent.childNodes){
   if(room<1)return;
   const tag=el.nodeName;
   if(tag==='UL'||tag==='OL'){
    const items=[...el.children].filter(li=>li.textContent.trim()),shown=items.slice(0,room);
    room-=shown.length;
    if(!shown.length)continue;
    out+=el.classList.contains('chk')?`<div>${shown.map(li=>`<button type="button" class="note-check" data-tick="${ticks.indexOf(li)}" data-note="${esc(x.id)}" aria-pressed="${li.classList.contains('done')}"><i>${icon('tick')}</i><span>${text(li)}</span></button>`).join('')}${more(items.length-shown.length)}</div>`:
    `<${tag.toLowerCase()}>${shown.map(li=>`<li>${text(li)}</li>`).join('')}</${tag.toLowerCase()}>${more(items.length-shown.length)}`;
   }else if(tag==='TABLE'){
    const rows=[...el.rows].filter(r=>!r.classList.contains('tot')&&r.textContent.trim()),shown=rows.slice(0,Math.min(4,room));
    room-=shown.length;
    if(shown.length)out+=`<div class="note-table">${shown.map(r=>`<div>${[...r.cells].slice(0,2).map(c=>`<span>${text(c)}</span>`).join('')}</div>`).join('')}</div>${more(rows.length-shown.length)}`;
   }else if(tag==='DIV'&&el.querySelector('p,ul,ol,table,blockquote,h2,h3,div'))walk(el);
   else if(tag!=='FIGURE'&&tag!=='#comment')paragraph(el,tag==='BLOCKQUOTE'?'quote':/^H\d$/.test(tag)?'heading':'');
  }
 })(doc.body);
 const left=ticks.filter(li=>!li.classList.contains('done')&&text(li));
 const info={source,name,out,total:ticks.length,done:ticks.filter(li=>li.classList.contains('done')).length,left:left.slice(0,6).map(text).join(', ')};
 noteLines.set(x,info);
 return info;
}
// Ticks a checklist line without opening the note. Its date stays, so the card does not jump away from under the finger.
function tickNote(button){
 const x=find(button.dataset.note)?.x;if(!x)return;
 const doc=new DOMParser().parseFromString(x.html,'text/html'),li=doc.querySelectorAll('ul.chk > li')[button.dataset.tick];
 if(!li)return;
 const before=x.html,done=li.classList.toggle('done');
 if(!li.className)li.removeAttribute('class');
 x.html=doc.body.innerHTML;
 if(!commit()){x.html=before;return}
 button.setAttribute('aria-pressed',String(done));
 const note=button.closest('.note'),info=noteBody(x),ring=note.querySelector('.note-ring');
 if(ring)ring.outerHTML=noteRing(info);
 note.querySelector('.note-text').innerHTML=noteLine(x,info);
}
const noteRing=({done,total})=>`<span class="note-ring" style="--done:${done/total*100}%"><i>${done}/${total}</i></span>`;
const noteLine=(x,{total,left})=>total?left?w('leftN',left):w('allReady'):esc(noteSnip(x));
// The paper colour picked for the note, with an ink that can be read on it
function dressNote(note,x){
 const paper=paperOf(x);
 note.classList.toggle('has-paper',!!paper.css);
 note.style.setProperty('--note-paper',paper.css||'var(--surface)');
 note.style.setProperty('--note-ink',paper.own?darkInk(paper.bg)?'#151515':'#f9f9f9':'inherit');
}
function noteCard({x}){
 const full=noteName(x),emoji=full.match(NOTE_EMOJI)?.[0]||'',name=full.slice(emoji.length).trim()||full;
 const photo=x.html?.match(NOTE_PHOTO)?.[1],photos=photo?x.html.match(/<img\b/gi).length:0,info=noteBody(x),line=noteLine(x,info);
 const sign=emoji&&name!==full?`<span class="note-emoji" aria-hidden="true">${emoji}</span>`:`<span class="note-glyph">${icon(info.total?'check':'page')}</span>`;
 const when=notesView()==='cards'&&x.updated?new Date(x.updated).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'}):noteDay(x);
 const shell=document.createElement('div');
 shell.className='note'+(photo?' has-cover':info.total?' has-ticks':'');
 // Default colours are stable across reordering; user-selected paper takes priority.
 const tones=[261,220,18,42,284];
 shell.style.setProperty('--tone',photo?218:info.total?165:tones[String(x.id).slice(-1).charCodeAt(0)%tones.length]);
 dressNote(shell,x);
 shell.innerHTML=`<div class="note-face"><button type="button" class="note-open" data-open="${esc(x.id)}" aria-label="${esc(name)}"></button>${
 photo?`<span class="note-photo${photos>1?' many':''}"><img class="note-cover" src="${photo}" alt="" decoding="async" draggable="false">${photos>1?`<i>${photos}</i>`:''}</span>`:`<span class="note-thumb">${info.total?noteRing(info):sign}</span>`}<div class="note-in"><div class="note-head">${sign}<b>${esc(name)}</b>
 <button type="button" class="note-pin" data-pin-note="${esc(x.id)}" aria-label="${t('pin')} «${esc(name)}»" aria-pressed="${!!x.pinned}">${icon('tack')}</button></div>${info.out?`<div class="note-body">${info.out}</div>`:''}<span class="note-text">${line}</span><time>${when}</time></div></div>`;
 return shell.outerHTML;
}
function noteGroups(matches){
 const sections=new Map(),mode=notesView();
 const split=mode==='blocks'&&matches.some(r=>r.x.pinned);
 for(const r of matches){
  const label=mode==='cards'?(noteDay(r.x)||w('noDate')):split?(r.x.pinned?w('groupPinned'):w('groupOther')):
    pinnedOnly?w('groupPinned'):query?w('matches'):w('allNotes');
  if(!sections.has(label))sections.set(label,[]);
  sections.get(label).push(r);
 }
 return [...sections].map(([label,rows])=>`<h2 class="note-group">${label}<small>${rows.length}</small></h2>${rows.map(noteCard).join('')}`).join('');
}
// The grid has rows of 1 px, so each note takes exactly its height and the next one goes under the shorter column.
function packNotes(){
 const notes=[...root.querySelectorAll('.note,.note-group')],gap=notesView()==='lines'?8:10;
 const heights=notes.map(n=>n.offsetHeight);
 notes.forEach((n,i)=>n.style.gridRowEnd='span '+(heights[i]+gap));
}
let notesWidth=0;
const notesResize=new ResizeObserver(([e])=>{if(e.contentRect.width!==notesWidth){notesWidth=e.contentRect.width;packNotes()}});
document.fonts?.addEventListener('loadingdone',packNotes);
// Key transitions by ID: changing the view can reorder the notes.
function redrawNotes(resize=false){
 const each=f=>root.querySelectorAll('.note').forEach(n=>f(n,n.querySelector('.note-open').dataset.open)),from=new Map();
 each((n,id)=>from.set(id,n.getBoundingClientRect()));
 pulled=null;
 $('#list').innerHTML=list();
 if(!resize&&$('.bookmark')){
  $('.bookmark').innerHTML=bookmark();
  placeMascot();
 }
 packNotes();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 each((n,id)=>{
  const a=from.get(id),b=n.getBoundingClientRect(),timing={duration:380,easing:'cubic-bezier(.2,.85,.25,1)',id:'view'};
  if(!a)return n.animate([{opacity:0},{opacity:1}],timing);
  if(Math.min(a.top,b.top)>innerHeight+100||Math.max(a.bottom,b.bottom)<-100)return;
  if(resize||a.top!==b.top||a.left!==b.left){
   const start={transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`};
   if(resize)Object.assign(start,{width:a.width+'px',height:a.height+'px'});
   n.animate([start,{transform:'none',width:b.width+'px',height:b.height+'px'}],timing);
  }
 });
}
// Cards and lines are pulled aside: to the right to pin the note, to the left for its colour and the bin.
const NOTE_PULL=276;
let pulled=null;
function pullNote(note,x,settle=true){
 const face=note.querySelector('.note-face');
 if(x&&!note.querySelector('.note-actions')){
  const n=find(note.querySelector('.note-open').dataset.open).x,paper=paperOf(n);
  note.insertAdjacentHTML('afterbegin',`<div class="note-tack" aria-hidden="true">${icon(n.pinned?'untack':'tack')}${t(n.pinned?'unpin':'pin')}</div><div class="note-actions" role="group" aria-label="${w('colourAndBin')}">${
  PAPERS.map(k=>`<button type="button" data-note-paper="${k}" aria-label="${esc(t('bg_'+k))}" aria-pressed="${!paper.own&&paper.bg===k}"><i style="background:${k?`var(--p-${k})`:'var(--soft)'}"></i></button>`).join('')}<button type="button" data-note-bin aria-label="${w('toBin')}">${icon('bin')}</button></div>`);
  face.getBoundingClientRect(); // so that the first move is animated too
 }
 note.classList.toggle('pulling',!settle);
 note.classList.toggle('to-right',x>0);
 face.style.transform=x?`translateX(${x}px)`:'';
 if(!settle)return;
 pulled=x?note:pulled===note?null:pulled;
 if(!x)setTimeout(()=>{if(pulled!==note&&!note.classList.contains('pulling'))note.querySelectorAll('.note-tack,.note-actions').forEach(el=>el.remove())},350);
}
function dragNote(gesture,dx){
 const x=gesture.from+dx,soft=(over)=>over*.25;
 gesture.at=x>96?96+soft(x-96):x<-NOTE_PULL?-NOTE_PULL+soft(x+NOTE_PULL):x;
 pullNote(gesture.note,gesture.at,false);
}
function dropNote({note,from,at},cancelled){
 if(cancelled)return pullNote(note,from);
 if(!from&&at>70){pullNote(note,0);return pinNote(find(note.querySelector('.note-open').dataset.open).x)}
 pullNote(note,at<(from?50-NOTE_PULL:-60)?-NOTE_PULL:0);
}
function pinNote(x){
 x.pinned=!x.pinned;
 if(!commit()){x.pinned=!x.pinned;return}
 redrawNotes();message(w(x.pinned?'notePinned':'noteUnpinned'));
}
function paperNote(button){
 const note=button.closest('.note'),x=find(note.querySelector('.note-open').dataset.open).x,before=x.bg;
 x.bg=button.dataset.notePaper;
 if(!commit()){x.bg=before;return}
 dressNote(note,x);
 note.querySelectorAll('[data-note-paper]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
}
function binNote(x){
 const at=S.notes.indexOf(x);
 const restore=()=>{outOfTrash([x]);S.notes.splice(at,0,x)};
 S.notes.splice(at,1);toTrash('note',[x]);
 if(!commit())return restore();
 redrawNotes();
 message(w('noteBinned'),t('undo'),()=>{restore();commit();if(group==='notes'&&!current&&$('#list'))redrawNotes()},6000);
}
function list(){
 if(group==='notes'){
  const search=norm(query.trim());
  const matches=recentNotes().filter(x=>(!pinnedOnly||x.pinned)&&(!search||norm(noteName(x)+' '+noteText(x)).includes(search))).map(x=>({x}));
  return matches.length?`<div class="notes-grid" data-view="${notesView()}">${noteGroups(matches)}</div>`:
   `<p class="notes-empty">${query?t('nothingFound'):pinnedOnly?w('noPins'):w('emptyNotes')}</p>`;
 }
 const matches=records().filter(r=>(!group||r.kind===group)&&norm(title(r)+' '+body(r)).includes(norm(query.trim()))).sort((a,b)=>(b.x.updated||0)-(a.x.updated||0));
 return (!query&&!group?`<h2>${w('recent')}</h2>`:'')+
 (matches.map(row).join('')||`<p>${query?t('nothingFound'):w('emptyAdd')}</p>`);
}
const chatHistory=()=>Array.isArray(S.studioChat)?S.studioChat.filter(m=>m&&typeof m.text==='string'):[];
const chatKey=m=>m.chatId||'legacy';
function conversations(){
 const chats=new Map();
 for(const m of chatHistory()){
  const id=chatKey(m);
  const title=m.text.replace(KIND_PREFIX,'').trim().split('\n')[0];
  const c=chats.get(id)||{id,title:id==='legacy'?w('oldChats'):title||w('chatWord')};
  chats.delete(id);chats.set(id,c);
 }
 return [...chats.values()].reverse().map(c=>({...c,...chatInfo(c.id)})).sort((a,b)=>!!b.pinned-!!a.pinned);
}
// What the user has set for a chat: {pinned, projectId}. The messages themselves stay in S.studioChat.
const chatInfo=id=>S.studioChats&&Object.hasOwn(S.studioChats,id)?S.studioChats[id]:{};
function setChat(id,change){S.studioChats={...S.studioChats,[id]:{...chatInfo(id),...change}};return commit()}
const chatRow=c=>`<button data-chat="${esc(c.id)}" aria-current="${tab==='chat'&&activeChat===c.id?'page':'false'}">${icon(c.pinned?'tack':'chat')}<span>${esc(c.title)}</span></button>`;
function composer(){return `<form id="chat">${btn('new',t('create'),'plus')}<textarea rows="1" placeholder="${w(tab==='chat'?'messagePh':'taskOrNote')}" aria-label="${w('message')}">${esc(draft)}</textarea>${btn('voice',w('dictation'),'mic')}<button type="submit" class="green" aria-label="${w('send')}">${icon('send')}</button></form>`}
let greetingIndex=0, homeMessage='' /* a key of WORDS */, awayAt=0;
function greeting(){
 const hour=new Date().getHours();
 const hello=w('hello')[hour<5?0:hour<12?1:hour<18?2:3];
 return homeMessage?w(homeMessage):[hello,...w('helloMore')][greetingIndex%5];
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){awayAt=Date.now();stopDictation();return}
 if(awayAt&&Date.now()-awayAt>=900000){
  homeMessage='welcomeBack';
  if($('.dashboard'))draw();
 }
});
function home(){
 const tasks=S.tasks.filter(x=>!x.done).sort((a,b)=>due(a).localeCompare(due(b)));
 const [first,...rest]=tasks;
 const project=first&&S.projects.find(p=>p.id===first.projectId);
 const set=project?children(project.id):S.tasks;
 const done=set.filter(x=>x.done).length;
 const last=chatHistory().at(-1),recent=last&&conversations().find(c=>c.id===chatKey(last)); // pinned chats come first in the list, so not [0]
 const date=new Date().toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'});
 const folder=project?esc(tr(project.title)):w(first?'nextUp':'myDay');
 const caption=first?whenText(first):w(S.tasks.length?'allTasksDone':'addOrDictate');
 return `<header>${btn('menu',t('menu'),'menu')}<h2>${esc(S.assistant.name)}</h2>${btn('search',t('find'),'search')}</header>
 <main class="dashboard">
 <div class="orbit-art"><svg class="sky" viewBox="0 0 390 136">
<path d="M-25 76 C60 174 96 10 119 58 S39 117 113 99 S252 10 282 60 S301 136 418 31" fill="none" stroke="currentColor" stroke-dasharray="3.5 5" stroke-linecap="round"/>
<g class="stars" fill="currentColor"><path d="M65 27q1 10 10 10-9 1-10 10-1-9-10-10 9 0 10-10M325 92q1 8 8 8-7 1-8 8-1-7-8-8 7 0 8-8"/><circle cx="98" cy="116" r="1.7"/><circle cx="302" cy="22" r="2"/><circle cx="27" cy="63" r="1.5"/><circle cx="261" cy="112" r="2"/></g>
<circle fill="#aa96e5" cx="326" cy="80" r="4"/><circle fill="#a5cb76" cx="36" cy="99" r="5"/>
<g class="space"><ellipse transform="rotate(-16 196 70)" cx="196" cy="70" rx="152" ry="33" stroke="#ada2e3" opacity=".55" fill="none"/><circle cx="335" cy="26" r="3" fill="#e1d5ff"/><circle fill="#f3edfe" cx="101" cy="15" r="1.6"/><circle fill="#e1d5ff" cx="19" cy="27" r="1"/><circle fill="#c7ed98" cx="67" cy="119" r="2.7"/></g>
</svg>${mascot()}</div>
 <h1>${esc(greeting())}</h1>
 <p class="home-date">${date} · ${tasks.length?w('tasksLeft',tasks.length):w('inTouch',esc(S.assistant.name))}</p>
 <button class="dictate" data-act="voice">${icon('wave')}${w('dictate')}</button>
 <div class="next-card">
 <button class="folder-tab" ${project?'data-open="'+esc(project.id)+'"':'data-dest="tasks"'}>${icon('folder')}<span>${folder}</span></button>
 <div class="next-body">
 ${first?taskLine(first):`<button class="first-task" data-kind="tasks">${icon('plus')}${t(S.tasks.length?'newTask':'addTask')}</button>`}
 <small>${caption}</small>
 ${set.length?`<div class="home-progress"><progress max="${set.length}" value="${done}" aria-label="${t('remDone')}"></progress>${w('nOf',done,set.length)}</div>`:''}
 </div></div>
 <div class="home-heading"><h2>${w(rest.length?'further':'quick')}</h2><button data-dest="tasks" data-all>${w('allTasks')} ${icon('right')}</button></div>
 ${rest.length?rest.slice(0,2).map(taskLine).join(''):`<div class="shortcuts"><button data-dest="projects">${icon('folder')}${t('projects')}</button><button data-dest="notes">${icon('notes')}${t('notes')}</button></div>`}
 <button class="last-chat" ${recent?'data-chat="'+esc(recent.id)+'"':'data-act="new-chat"'}>${icon('chat')}<span><small>${recent?w('continueChat'):esc(S.assistant.name)}</small>${recent?esc(recent.title):w('startChat')}</span>${icon('right')}</button>
 </main>`;
}
function chat(){
 const history=chatHistory().filter(m=>chatKey(m)===activeChat);
 const title=conversations().find(c=>c.id===activeChat)?.title;
 const more=btn('chat-menu',w('chatActions'),'more','chat-more');
 const header=!title?btn('menu',t('menu'),'menu')+'<span></span>'+more:chatFind!==null?`<label class="search">${icon('search')}<input id="chat-find" type="text" enterkeyhint="search" autocomplete="off" placeholder="${w('findInChat')}" aria-label="${w('findInChat')}" value="${esc(chatFind)}"><small aria-live="polite"></small></label>${btn('find-prev',w('prevHit'),'up')}${btn('find-next',w('nextHit'),'down')}${btn('find-close',w('closeFind'),'close')}`:
 `${btn('menu',t('menu'),'menu')}<h2 class="chat-title">${esc(title)}</h2>${more}`;
 return `<header class="${title&&chatFind!==null?'chat-find':''}">${header}</header><main>${history.length?history.map(m=>{
 const r=find(m.id);
 return `<div class="bubble">${esc(m.text)}</div><div class="reply">${cloud()}${w(unsavedStudio?'unsaved':r?'saved':'recordGone')}</div>${r?row(r)+(r.kind==='projects'?children(r.x.id).map(taskLine).join(''):''):''}`;
 }).join(''):`<div class="welcome">${mascot()}<h1>${esc(t('assistantWelcome')(S.assistant.name))}</h1><p>${t('assistantHelp')}</p><button data-example="${w('exProject')}">${icon('folder')}${w('newProjectTasks')}</button><button data-example="${w('exTask')}">${icon('check')}${t('addTask')}</button></div>`}</main>`;
}
function projectChats(id){
 const chats=conversations().filter(c=>c.projectId===id);
 return chats.length?`<h2>${w('chats')}</h2><div class="chat-history">${chats.map(chatRow).join('')}</div>`:'';
}
// A new chat has nothing to send, search or delete yet, but it can already be pinned or put in a project: that shows with its first message.
const chatStarted=()=>chatHistory().some(m=>chatKey(m)===activeChat);
function openChatMenu(){
 const empty=chatStarted()?'':' disabled';
 const {pinned,projectId}=chatInfo(activeChat);
 if(sheet.open)closeSheet();
 const item=(act,key,label,cls='',off='')=>`<button type="button" data-act="${act}" class="${cls}"${off}>${icon(key)}<span>${label}</span></button>`;
 sheet.className='chat-menu';
 sheet.innerHTML=item('chat-share','share',t('share'),'',empty)+item('chat-pin',pinned?'untack':'tack',w(pinned?'unpinChat':'pinChat'))+
 item('chat-project','folder',w(P(projectId)?'changeProject':'addToProject'))+item('chat-find','search',w('findInChat'),'',empty)+
 item('chat-shortcut','phone',w('toHome'),'',empty)+'<hr>'+item('chat-delete','bin',t('delete'),'danger',empty);
 sheet.showModal();
}
async function shareChat(){
 const text=chatHistory().filter(m=>chatKey(m)===activeChat).map(m=>m.text).join('\n\n');
 const title=conversations().find(c=>c.id===activeChat).title;
 try{
  if(window.Capacitor?.isNativePlatform?.())return await window.Capacitor.Plugins.ShareNote.share({title,text});
  if(navigator.share)return await navigator.share({text});
  await copyText(text);message(w('chatCopied'));
 }catch(e){if(e?.name!=='AbortError')message(w('chatShareFail'))}
}
function pickChatProject(){
 const at=P(chatInfo(activeChat).projectId)?.id;
 modal(`<h2>${w('chatProject')}</h2><div class="chat-projects">${S.projects.map(p=>`<button type="button" data-chat-project="${esc(p.id)}" aria-pressed="${p.id===at}">${icon('folder')}<span>${esc(tr(p.title))}</span>${p.id===at?icon('tick'):''}</button>`).join('')}</div>
 ${at?`<button type="button" class="chat-unproject" data-chat-project="">${w('offProject')}</button>`:''}
 <form id="chat-project"><input required maxlength="120" placeholder="${t('newProject')}" aria-label="${w('newProjectName')}" autocomplete="off"><button class="green">${w('createAdd')}</button></form>`);
}
function putChatInProject(id){
 closeSheet();
 activeChat||=uid();
 if(setChat(activeChat,{projectId:id||null}))message(id?w('chatInProject',tr(P(id).title)):w('chatOffProject'));
}
async function addChatShortcut(){
 const plugin=window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins.ChatShortcut;
 if(!plugin)return message(w('shortcutOnly'),null,null,5000);
 try{await plugin.add({id:activeChat,title:conversations().find(c=>c.id===activeChat).title})}
 catch{message(w('shortcutDenied'))}
}
// Only the conversation goes. The notes, tasks and projects made in it stay.
function deleteChat(){
 const id=activeChat,was=chatHistory(),info=S.studioChats;
 S.studioChat=was.filter(m=>chatKey(m)!==id);
 S.studioChats={...info};delete S.studioChats[id];
 const saved=commit();
 activeChat=null;navigate('chat');
 if(saved)message(w('chatDeleted'),t('undo'),()=>{
  S.studioChat=[...was,...chatHistory().filter(m=>!was.some(w=>w.id===m.id))];
  S.studioChats={...S.studioChats,...(info?.[id]&&{[id]:info[id]})};
  commit();activeChat=id;navigate('chat');
 },6000);
}
// Find in chat: the messages only, the cards under them repeat the same words. The matches are marked in the page that is already drawn, so the caret stays in the field.
let chatFind=null,findAt=0;
function markFound(){
 const main=$('main');
 main.querySelectorAll('mark').forEach(m=>m.replaceWith(m.textContent));
 main.normalize();
 const q=chatFind.trim();
 if(q){
  const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[её]/gi,'[её]'),'gi');
  const texts=[],walk=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
  while(walk.nextNode())if(walk.currentNode.parentElement.closest('.bubble'))texts.push(walk.currentNode);
  for(const node of texts)for(const m of [...node.data.matchAll(re)].reverse()){
   const hit=node.splitText(m.index);hit.splitText(m[0].length);
   const mark=document.createElement('mark');hit.replaceWith(mark);mark.append(hit);
  }
 }
 findAt=main.querySelectorAll('mark').length-1; // the latest message is the closest one
 showFound(0);
}
function showFound(step){
 const marks=[...page.querySelectorAll('main mark')],n=marks.length;
 if(n)findAt=(findAt+step+n)%n;
 marks.forEach((m,i)=>m.classList.toggle('on',i===findAt));
 marks[findAt]?.scrollIntoView({block:'center'});
 $('.chat-find small').textContent=chatFind.trim()?(n?w('nOf',findAt+1,n):w('noHits')):'';
 root.querySelectorAll('[data-act=find-prev],[data-act=find-next]').forEach(b=>b.disabled=n<2);
}
function closeFind(){chatFind=null;draw()}
// A chat opened from its shortcut on the phone's home screen: cloud9://chat/<id>
function openChatLink(url){
 const id=/^cloud9:\/\/chat\/([\w-]+)$/.exec(url||'')?.[1];
 if(!id||locked||!S.assistant.setupComplete)return;
 window.finishStudioNote?.();
 if(window.finishStudioNote)return; // the open note could not be saved, so it stays
 orbitDialog?.close();
 const found=conversations().some(c=>c.id===id);
 activeChat=found?id:null;navigate('chat');
 if(!found)message(w('chatGone'));
}
function detail(r){
 const {kind,x}=r;
 const photos=kind==='notes'?[...(x.html||'').matchAll(new RegExp(NOTE_PHOTO,'gi'))].map(m=>`<img class="note-shot" src="${m[1]}" alt="${w('noteImage')}" decoding="async">`).join(''):'';
 return `<header>${btn('back',t('back'),'back')}<span>${groupName(kind)}</span>${btn('edit',w('edit'),'edit')}</header>
 <main><h1>${esc(title(r))}</h1><small>${stamp(x)}</small>${photos}<article>${esc(body(r))}</article>
 ${kind==='projects'?children(x.id).map(taskLine).join('')+`<button data-act="add">+ ${t('addTask')}</button>`+projectChats(x.id):''}
 ${kind==='tasks'?taskLine(x):''}
 ${kind!=='projects'?`<button data-act="trash">${w('toBin')}</button>`:''}
 ${kind==='notes'?`<button data-act="format">${w('format')}</button>`:''}</main>
 <button class="ask" data-act="ask">${cloud()}<span>${esc(t('assistantAsk')(S.assistant.name))}</span>${icon('search')}</button>`;
}
function fitDraft(){
 const el=$('#chat textarea');
 if(!el)return;
 el.style.height='auto';
 if(el.value)el.style.height=el.scrollHeight+'px';
}
function syncStudioTheme(){
 const mode=isDark()?'dark':'light';
 host.dataset.theme=mode;
 const fur=FUR[S.assistant.orbit?.profile?.color];
 if(fur)host.style.setProperty('--mascot',fur);else host.style.removeProperty('--mascot');
 host.classList.toggle('has-mascot',!!fur);
 document.documentElement.dataset.theme=mode;
 document.getElementById('favicon').href=iconSrc();
 if(!window.finishStudioNote){
  const color=mode==='dark'?'#101010':'#ffffff';
  if(document.getElementById('themeColor').content!==color)barColour(color,mode==='dark');
 }
 const selected=S.theme||'system',picker=$('.theme-switch');
 if(!picker)return;
 picker.style.setProperty('--at',STUDIO_THEMES.findIndex(([m])=>m===selected));
 $('.theme-value').textContent=themeName(selected);
 picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studioTheme===selected)));
}
const STUDIO_THEMES=[['light','sun'],['dark','moon'],['system','screen']];
const themeName=mode=>t(mode==='system'?'studioSystem':mode);
function selectStudioTheme(mode){
 if(!STUDIO_THEMES.some(([m])=>m===mode)||S.theme===mode)return;
 const previous=S.theme;
 S.theme=mode;
 if(!save(true)){S.theme=previous;message(t('fullToast'));return}
 syncStudioTheme();
}
function studioThemePicker(){
 return `<div class="settings-row"><span class="settings-text">${t('theme')}<small class="theme-value"></small></span>
 <div class="theme-switch" role="group" aria-label="${t('theme')}">${STUDIO_THEMES.map(([mode,key])=>`<button type="button" data-studio-theme="${mode}" aria-label="${themeName(mode)}">${icon(key)}</button>`).join('')}</div></div>`;
}
// The language of the app, on a screen of its own inside the settings. Each language is named in itself.
function openStudioLanguage(){
 if(sheet.open)closeSheet();
 sheet.className='studio-settings studio-language';
 sheet.innerHTML=`<header>${btn('studio-settings',t('back'),'back')}<h2 tabindex="-1" autofocus>${t('language')}</h2><i class="spacer"></i></header>
 <main class="settings-content"><div class="settings-card" role="group" aria-label="${t('language')}">
 ${LANGS.map(([code,name])=>`<button type="button" class="settings-row" data-language="${code}" lang="${code}" aria-pressed="${code===S.lang}"><span class="settings-text">${name}</span>${icon('tick')}</button>`).join('')}
 </div></main>`;
 sheet.showModal();
}
function selectLanguage(code){
 if(!LANG_CODES.includes(code)||code===S.lang)return;
 const previous=S.lang;
 S.lang=code;
 if(!save(true)){S.lang=previous;message(t('fullToast'));return}
 document.documentElement.lang=code;
 shade.setAttribute('aria-label',w('closeMenu'));
 draw(); // the screen under the settings
 sheet.querySelector('h2').textContent=t('language');
 sheet.querySelector('[role=group]').setAttribute('aria-label',t('language'));
 sheet.querySelector('header button').setAttribute('aria-label',t('back'));
 sheet.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===code)));
}
// Everything about the user's data on a screen of its own inside the settings: copies, the bin and the old recordings.
function openStudioData(){
 if(sheet.open)closeSheet();
 const row=(act,key,label,hint,side='')=>`<button type="button" class="settings-row" data-act="${act}">${icon(key)}<span class="settings-text">${label}<small>${hint}</small></span>${side}</button>`;
 sheet.className='studio-settings studio-data';
 sheet.innerHTML=`<header>${btn('studio-settings',t('back'),'back')}<h2 tabindex="-1" autofocus>${t('data')}</h2><i class="spacer"></i></header>
 <main class="settings-content"><div class="settings-card settings-data">
 ${row('backup','save',t('buSave'),t('buSaveHint'))}
 ${row('import','load',t('buLoad'),t('buLoadHint'))}
 ${asideText()?row('aside','save',w('asideGet'),w('asideGetHint')):''}
 ${row('bin','bin',w('bin'),t('trashHint'),(S.trash.length?`<small>${S.trash.length}</small>`:'')+icon('right'))}
 ${row('recorder','wave',w('recordings'),w('recordingsHint'),icon('right'))}
 </div></main>`;
 sheet.showModal();
}
function openStudioSettings(){
 if(sheet.open)closeSheet();
 sheet.className='studio-settings';
 sheet.innerHTML=`<header>${btn('close',t('back'),'back')}<h2 tabindex="-1" autofocus>${t('settings')}</h2><i class="spacer"></i></header>
 <main class="settings-content"><div class="settings-card">
 ${studioThemePicker()}
 <button type="button" class="settings-row" data-act="studio-language"><span class="settings-text">${t('language')}<small>${LANGS.find(([code])=>code===S.lang)[1]}</small></span>${icon('right')}</button>
 <button type="button" class="settings-row" data-act="assistant-settings"><span class="settings-text">${t('assistantSettings')}<small>${esc(S.assistant.name)}</small></span>${cloud()}${icon('right')}</button>
 <button type="button" class="settings-row" data-act="studio-data"><span class="settings-text">${t('data')}<small>${w('dataHint')}</small></span>${icon('right')}</button>
 </div></main>`;
 syncStudioTheme();
 sheet.showModal();
 prepareOrbit();
}
function draw(){
 if(recognizer)stopDictation();
 page.classList.toggle('home-screen',tab==='home'&&!current&&!locked&&S.assistant.setupComplete);
 syncStudioTheme();
 if(locked){
 orbitDialog?.close();
 page.innerHTML=`<main><h1>${w('recovery')}</h1><p>${w('recoveryText')}</p><button data-act="aside">${w('asideRaw')}</button><button data-act="reload">${w('retry')}</button></main>`;
 return;
 }
 if(!S.assistant.setupComplete){showOrbitEditor(true);return}
 const r=current&&find(current);
 if(!r)current=null;
 releaseAudio();
 const finding=!r&&tab==='chat'&&chatFind!==null&&conversations().some(c=>c.id===activeChat);
 const showingNotes=!r&&group==='notes',showingTodo=!r&&group==='tasks'&&!todoAll;
 page.classList.toggle('todo-screen',showingTodo);
 page.classList.toggle('notebook',showingNotes);
 page.innerHTML=showingTodo?planner():showingNotes?notebook():(r?detail(r):tab==='home'?home():tab==='chat'?chat():tab==='recorder'?recorderView():`<header>${btn('menu',t('menu'),'menu')}<h2>${todoAll?w('allTasks'):group?groupName(group):t('find')}</h2>${todoAll?btn('day',t('today'),'back'):btn('new',t('create'),'plus','dark')}</header><main><label class="search">${icon('search')}<input type="search" placeholder="${w('searchPh')}" value="${esc(query)}"></label><div id="list">${list()}</div></main>`)+
 (tab==='recorder'||finding?'':composer());
 if(tab==='recorder')loadClips();
 page.querySelectorAll('button:not([type])').forEach(b=>b.type='button');
 notesResize.disconnect();notesWidth=0;
 if(showingNotes){packNotes();notesResize.observe($('#list'))}
 fitDraft();
 if(tab==='chat'&&!r)$('main').scrollTop=$('main').scrollHeight;
 if(finding)markFound();
 if(alive)placeMascot();
 else if(!aliveOff)setTimeout(placeMascot,900);
}

function task(text,projectId=null){
 const day=dayInText(text,S.lang);
 if(day)text=day.text;
 return {id:'t'+uid(),title:text||w('taskWord'),when:day?dayISO(day.offset):null,projectId,notes:'',tags:[],checklist:[],headingId:null,deadline:null,done:false,doneAt:null,remind:null,updated:Date.now(),spaceId:curSp()};
}
function create(text){
 const {kind,raw,and}=kindOfText(text,S.lang);
 const base={updated:Date.now(),spaceId:curSp()};
 let x;
 if(kind==='projects'){
 const parts=raw.replace(/^([«"„“][^»"“”]+[»"“”])\s+(?=\p{L})/u,'$1. ').split(/[:.](?:\s+|$)|[;\n]/).filter(Boolean);
 const name=(parts.shift()||'').replace(/^[«"„“]|[»"“”]$/g,'').trim();
 if(!name)return message(w('nameProject'));
 x={...base,id:'p'+uid(),title:name,notes:'',areaId:null};
 S.projects.push(x);
 parts.flatMap(p=>p.split(new RegExp(`,\\s+(?:(?:${and})\\s+)?`,'i'))).filter(p=>p.trim()).forEach(p=>S.tasks.push(task(p.trim(),x.id)));
 }else if(kind==='tasks'){
 if(!raw.trim())return message(w('writeTask'));
 x=task(raw);S.tasks.push(x);
 }else{
 if(!raw.trim())return message(w('writeNote'));
 x={...base,id:'n'+uid(),text:raw,html:plainToHtml(raw.split('\n').slice(1).join('\n'))};S.notes.push(x);
 }
 if(tab==='home'&&!current){tab='chat';activeChat=null}
 homeMessage='';greetingIndex++;
 const chatId=tab==='chat'?(activeChat||=uid()):uid();
 S.studioChat=[...chatHistory(),{text,id:x.id,chatId}];
 if(commit()){draft='';if(tab!=='chat'||current)message(w('saved'));}draw();
}
function modal(html){
 if(sheet.open)closeSheet();
 sheet.className='';
 sheet.innerHTML=`<header>${cloud()}<strong>${esc(S.assistant.name)}</strong>${btn('close',w('close'),'close')}</header>`+html;
 sheet.showModal();
}
// Older Studio records included the title in html. The rich editor keeps it separately.
function plainNote(x){
 return !x.html||x.html===plainToHtml(noteText(x))||x.html===plainToHtml(noteSplit(x)[1]);
}
function formatNote(x,fresh=false){
 if(plainNote(x))x.html=plainToHtml(noteSplit(x)[1]);
 phone.inert=false;
 phone.classList.add('studio-editor');
 host.style.display='none';
 S.tab='home';S.hstack=[{v:'hub'}];
 window.finishStudioNote=()=>{
   document.activeElement?.blur();
   const empty=fresh&&!noteHas(x)?S.notes.indexOf(x):-1;
   if(empty>=0)S.notes.splice(empty,1);
   const previousStack=S.hstack;
   S.hstack=[{v:'hub'}];
   if(!commit()){
    S.hstack=previousStack;
    if(empty>=0)S.notes.splice(empty,0,x);
    document.querySelector('#topbar span').textContent=w('saveFailedShort');
    return;
   }
   delete window.finishStudioNote;
   phone.classList.remove('studio-editor');
   phone.inert=true;
   document.querySelector('#view').replaceChildren();
   host.style.display='';
   draw();
 };
 openNote(x.id);
}
// Opened from the data screen, and "back" returns there.
function showTrash(){
 if(sheet.open)closeSheet();
 sheet.className='studio-settings studio-trash';
 sheet.innerHTML=`<header>${btn('studio-data',t('back'),'back')}<h2 tabindex="-1" autofocus>${w('bin')}</h2><i class="spacer"></i></header>
 <main class="settings-content"><p>${t('trashHint')}</p>${S.trash.map(({kind,item},i)=>`<button type="button" class="row" data-restore="${i}"><span>${esc(kind==='note'?noteTitle(item):tr(item.title))}</span>${t('restore')}</button>`).join('')||`<p>${w('binEmpty')}</p>`}</main>`;
 sheet.showModal();
}
function edit(kind,r,parent){
 const note=kind==='notes',x=r?.x;
 if(note&&x&&!plainNote(x))return formatNote(x);
 modal(`<form id="edit"><h2>${({notes:t('notePh'),projects:t('project'),tasks:w('taskWord')})[kind]}</h2>
 <input required placeholder="${w('titleField')}" value="${x?esc(title(r)):''}">
 <textarea rows="5" placeholder="${t('taskNote')}">${x?esc(body(r)):''}</textarea>
 ${kind==='tasks'?`<label>${t('tb_date')} <input type="date" value="${esc(x?.when==='today'||x?.when==='evening'?TODAY():x?.when||'')}"></label>`:''}
 <button class="green">${w('saveIt')}</button></form>`);
 const form=$('#edit');form.querySelector('input').focus();
 form.onsubmit=e=>{
 e.preventDefault();
 const name=form.querySelector('input').value.trim(),desc=form.querySelector('textarea').value;
 if(!name)return;
 const item=x||(kind==='tasks'?task(name,parent):{id:kind[0]+uid(),areaId:null,spaceId:curSp()});
 if(note){item.text=name+(desc?'\n'+desc:'');item.html=plainToHtml(desc)}
 else{item.title=name;item.notes=desc}
 if(kind==='tasks')item.when=form.querySelector('[type=date]').value||null;
 item.updated=Date.now();
 if(!x)S[kind].push(item);
 if(!parent){current=item.id;group='';query=''}
 commit();closeSheet();draw();
 };
}
function ask(r){
 modal(`<p>${w('wikiIntro')}</p>
 <form id="wiki"><input required maxlength="180" placeholder="${w('wikiPh')}"><button class="green">${w('wikiFind')}</button></form><div id="results"></div>`);
 const form=$('#wiki'),out=$('#results');
 form.querySelector('input').focus();
 form.onsubmit=async e=>{
 e.preventDefault();
 const q=form.querySelector('input').value.trim();if(!q)return;
 form.querySelector('button').disabled=true;out.textContent=w('searching');
 try{
 const wiki=`https://${S.lang}.wikipedia.org/`;
 const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:q,gsrlimit:3,prop:'extracts',exintro:1,explaintext:1,exchars:450,exlimit:3});
 const res=await fetch(wiki+'w/api.php?'+params,{signal:AbortSignal.timeout(14000)});
 if(!res.ok)throw Error();
 const data=await res.json();if(data.error)throw Error();
 const hits=Object.values(data.query?.pages||{}).filter(v=>v.extract&&Number.isInteger(v.pageid)).sort((a,b)=>a.index-b.index);
 out.textContent=hits.length?'':w('wikiNone');
 for(const v of hits){
 const url=wiki+'?curid='+v.pageid;
 const card=document.createElement('article');
 card.innerHTML=`<strong>${esc(v.title)}</strong><p>${esc(v.extract)}</p><a target="_blank" rel="noopener noreferrer" href="${url}">${w('wikiSource')}</a><button class="green">${w('wikiAdd')}</button>`;
 card.querySelector('button').onclick=()=>{
 const x=r.x,extra='\n\n'+v.title+'\n'+v.extract+'\n'+url;
 if(r.kind==='notes'){x.html=plainNote(x)?plainToHtml(noteSplit(x)[1]+extra):x.html+plainToHtml(extra);x.text=noteText(x)+extra}
 else x.notes=body(r)+extra;
 x.updated=Date.now();commit();closeSheet();draw();
 };
 out.append(card);
 }
 }catch{out.textContent=w('wikiFail')}
 finally{form.querySelector('button').disabled=false}
 };
}
let meter;
function clearMeter(){
 if(meter){
  cancelAnimationFrame(meter.frame);
  meter.stream?.getTracks().forEach(track=>track.stop());
  meter.ctx?.close().catch(()=>{});
  meter=null;
 }
 const button=$('.dictate');
 if(button){
  button.innerHTML=icon('wave')+w('dictate');
  button.removeAttribute('aria-label');
 }
 $('#chat [data-act=voice]')?.classList.remove('listening');
}
function stopDictation(){
 const rec=recognizer;
 recognizer=null;
 clearMeter();
 rec?.abort();
}
async function showWave(rec){
 const button=$('.dictate');
 if(!button)return;
 button.setAttribute('aria-label',w('stopDictation'));
 button.innerHTML='<svg class="soundwave" viewBox="0 0 148 30"><path d="M2 15H146"/></svg><i></i>';
 const line=button.querySelector('path');
 const state=meter={};
 let volume=0,previous=performance.now(),phase=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function paint(time){
  if(meter!==state)return;
  const dt=Math.min(60,time-previous);
  previous=time;
  let level=rec.speaking ? .52 : 0;
  if(state.samples){
   state.analyser.getFloatTimeDomainData(state.samples);
   let sum=0;
   for(const sample of state.samples)sum+=sample*sample;
   level=Math.min(1,Math.sqrt(Math.max(0,Math.sqrt(sum/state.samples.length)-.003)*8));
  }
  volume+=(level-volume)*(1-Math.exp(-dt/(level>volume?50:165)));
  if(!reduced)phase+=dt*(.0018+.006*volume);
  let d='';
  for(let i=0;i<=72;i++){
   const u=i/72;
   const y=15+(1.1+12*volume)*Math.sin(Math.PI*u)**1.4*Math.sin(6*Math.PI*u-phase);
   d+=(i?'L':'M')+(2+i*2)+' '+y.toFixed(2);
  }
  line.setAttribute('d',d);
  state.frame=requestAnimationFrame(paint);
 }
 state.frame=requestAnimationFrame(paint);
 try{
  state.ctx=new AudioContext();
  await state.ctx.resume();
  if(meter!==state)return;
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(meter!==state){stream.getTracks().forEach(t=>t.stop());return}
  state.stream=stream;
  state.analyser=state.ctx.createAnalyser();
  state.ctx.createMediaStreamSource(stream).connect(state.analyser);
  state.samples=new Float32Array(state.analyser.fftSize);
 }catch{
  // Speech events still drive the wave if Web Audio is unavailable.
  state.stream?.getTracks().forEach(t=>t.stop());
 }
}
window.addEventListener('pagehide',stopDictation);
function voice(){
 if(recognizer){recognizer.stop();clearMeter();return}
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API)return message(w('useKeyboardMic'));
 const rec=new API();rec.lang=locale();
 rec.onspeechstart=()=>rec.speaking=true;
 rec.onspeechend=()=>rec.speaking=false;
 rec.onresult=e=>{
  if(rec!==recognizer)return;
  draft=(draft+' '+e.results[0][0].transcript).trim();
  $('#chat textarea').value=draft;fitDraft();
 };
 rec.onerror=e=>{
  if(rec===recognizer&&e.error!=='aborted')message(w('dictationFail'));
 };
 rec.onend=()=>{if(rec===recognizer){recognizer=null;clearMeter()}};
 try{
  rec.start();recognizer=rec;
  $('#chat [data-act=voice]')?.classList.add('listening');
  showWave(rec);
 }catch{message(w('micFail'))}
}
function navigate(to,all=false){
 pinnedOnly=false;
 todoAll=to==='tasks'&&all;
 if(to==='tasks')todoDate=null;
 if(sheet.open)closeSheet();
 if(to==='home'&&tab!=='home'){homeMessage='';greetingIndex++}
 chatFind=null;parentView=null;tab=groups[to]?'library':to;current=null;query='';group=groups[to]?to:'';if(to!=='chat')activeChat=null;draw()
 if(to==='tasks')playPeek();
}
let parentView=null;
function back(){
 if(orbitDialog)return S.assistant.setupComplete?closeOrbit():window.Capacitor?.Plugins?.App?.exitApp();
 if(sheet.open)return sheet.classList.contains('drawer')?settleDrawer(0):sheet.classList.contains('studio-trash')?openStudioData():sheet.matches('.studio-data,.studio-language')?openStudioSettings():closeSheet();
 if(current){current=parentView;parentView=null}
 else if(chatFind!==null)chatFind=null;
 else if(query)query='';
 else if(pinnedOnly)pinnedOnly=false;
 else if(todoAll)return goDay(selectedDay());
 else if(tab!=='home')return navigate('home')
 else return window.Capacitor?.Plugins?.App?.exitApp();
 draw();
}
window.cloudBack=back;
root.addEventListener('input',e=>{
 if(e.target.closest('#quick-todo')){todoDraft=e.target.value;return}
 if(e.target.id==='chat-find'){chatFind=e.target.value;return markFound()}
 if(e.target.type==='search'){query=e.target.value;refreshList()}
 if(e.target.closest('#chat')){draft=e.target.value;fitDraft()}
});
root.addEventListener('change',e=>{
 if(e.target.dataset.check){
 const x=find(e.target.dataset.check).x;
 x.done=e.target.checked;x.doneAt=x.done?Date.now():null;x.updated=Date.now();
 if(x.done===true)homeMessage=S.tasks.some(task=>!task.done)?'doneNext':'everythingDone';
 else homeMessage='';
 commit();draw();
 }
});
root.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('#chat')&&e.target.matches('textarea')&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#chat').requestSubmit()}
 if(e.key==='Enter'&&e.target.id==='chat-find'){e.preventDefault();showFound(-1)}
 if(e.key==='Escape'&&(!sheet.open||sheet.classList.contains('drawer'))){e.preventDefault();back()}
 e.stopPropagation();
});
root.addEventListener('submit',e=>{
 if(e.target.id==='quick-todo'){e.preventDefault();return quickTodo(e.target)}
 if(e.target.id==='chat-project'){
  e.preventDefault();
  const name=e.target.querySelector('input').value.trim();if(!name)return;
  const p={id:'p'+uid(),title:name,notes:'',areaId:null,updated:Date.now(),spaceId:curSp()};
  S.projects.push(p);return putChatInProject(p.id);
 }
 if(e.target.id!=='chat')return;
 e.preventDefault();
 const text=draft.trim();if(!text)return;
 const wanted=searchInText(text,S.lang);
 if(wanted){navigate('library');query=wanted;draft='';draw()}
 else create(text);
});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,r=current&&find(current);
 if(d.todo)return todoAction(d.todo,b.closest('[data-item]')?.dataset.item);
 if(recognizer&&d.act!=='voice')stopDictation();
 if(d.studioTheme)return selectStudioTheme(d.studioTheme);
 if(d.language)return selectLanguage(d.language);
 if(d.example){draft=d.example;$('#chat textarea').value=draft;fitDraft();$('#chat textarea').focus()}
 if(d.open&&pulled?.contains(b))return pullNote(pulled,0);
 if(d.open){
  if(b.classList.contains('note-open'))bookmarkId=d.open;
  parentView=current;current=d.open;draw()
 }
 if(d.dest)return navigate(d.dest,d.all!==undefined);
 if(d.chat){activeChat=d.chat;draft='';return navigate('chat');}
 if(d.chatProject!==undefined)return putChatInProject(d.chatProject);
 if(d.notesView)return setNotesView(d.notesView);
 if(d.pinNote)return pinNote(find(d.pinNote).x);
 if(d.tick)return tickNote(b);
 if(d.notePaper!==undefined)return paperNote(b);
 if(d.noteBin!==undefined)return binNote(find(b.closest('.note').querySelector('.note-open').dataset.open).x);
 if(d.kind){closeSheet();edit(d.kind)}
 switch(d.act){
 case 'day':goDay(TODAY());break;
 case 'studio-settings':openStudioSettings();break;
 case 'studio-data':openStudioData();break;
 case 'studio-language':openStudioLanguage();break;
 case 'assistant-settings':showOrbitEditor();break;
 case 'menu':
 sidebar();
 break;
 case 'format':formatNote(r.x);break;
 case 'bin':showTrash();break;
 case 'backup':closeSheet();saveBackup();break;
 case 'aside':saveAside();break;
 case 'reload':location.reload();break;
 case 'import':closeSheet();pickBackup();break;
 case 'close':if(sheet.classList.contains('drawer'))settleDrawer(0);else closeSheet();break;
 case 'new':if(group)edit(group);else modal(Object.entries(groups).map(([k,i])=>`<button data-kind="${k}">${icon(i)}${groupName(k)}</button>`).join(''));break;
 case 'new-chat':activeChat=null;draft='';navigate('chat');break;
 case 'chat':case 'home':case 'recorder':navigate(d.act);break;
 case 'notes-view':openNotesView();break;
 case 'next-note':nextBookmark();break;
 case 'read-note':readNote(S.notes.find(x=>x.id===d.id));break;
 case 'write-note':readNote();break;
 case 'filter-pins':
  pinnedOnly=!pinnedOnly;
  b.setAttribute('aria-pressed',String(pinnedOnly));
  refreshList();break;
 case 'chat-menu':openChatMenu();break;
 case 'chat-share':closeSheet();shareChat();break;
 case 'chat-pin':{
  const pinned=!chatInfo(activeChat).pinned;closeSheet();
  activeChat||=uid();
  if(setChat(activeChat,{pinned}))message(w(pinned?chatStarted()?'chatPinned':'chatPinnedLater':'chatUnpinned'));
  break;
 }
 case 'chat-project':pickChatProject();break;
 case 'chat-find':closeSheet();chatFind='';draw();$('#chat-find').focus();break;
 case 'chat-shortcut':closeSheet();addChatShortcut();break;
 case 'chat-delete':closeSheet();deleteChat();break;
 case 'find-prev':showFound(-1);break;
 case 'find-next':showFound(1);break;
 case 'find-close':closeFind();break;
 case 'search':navigate('library');$('input[type=search]').focus();break;
 case 'back':back();break;
 case 'voice':
 if(recognizer)voice();else if(window.SpeechRecognition||window.webkitSpeechRecognition)modal(`<p>${w('dictationWarn')}</p><button class="green" data-act="listen">${w('startDictation')}</button>`);
 else voice();break;
 case 'listen':closeSheet();voice();break;
 case 'trash':
 modal(`<p>${w('binAsk')}</p><button class="green" data-act="confirmTrash">${w('toBin')}</button>`);break;
 case 'confirmTrash':
 toTrash(r.kind==='notes'?'note':'task',[r.x]);
 S[r.kind]=S[r.kind].filter(x=>x.id!==current);
 commit();closeSheet();back();break;
 case 'add':edit('tasks',null,current);break;
 case 'edit':edit(r.kind,r);break;
 case 'ask':ask(r);break;
 }
 if(d.restore!==undefined){
 const entry=S.trash[Number(d.restore)];
 if(entry){restoreTrash(entry);closeSheet();navigate('library');message(w('recordRestored'))}
 }
});
// The menu follows the horizontal gesture. The page becomes a smaller moving card.
let drawerProgress=0,drawerFrame=0,drag=null,suppressDrawerClick=false;
const drawerOpen=()=>sheet.open&&sheet.classList.contains('drawer');
function paintDrawer(value){
 drawerProgress=Math.max(0,Math.min(1,value));
 const progress=drawerProgress;
 stage.style.setProperty('--drawer-x',sheet.offsetWidth*progress+'px');
 stage.style.setProperty('--drawer-scale',1-.1*progress);
 stage.style.setProperty('--drawer-radius',24*progress+'px');
 stage.style.setProperty('--drawer-offset',(-.18*sheet.offsetWidth*(1-progress))+'px');
 const talking=sheet.querySelector('.talker:not(.speaking)');
 if(progress>.9&&talking){talking.classList.add('speaking');placeMascot()}
}
// What the mascot says when the menu opens: about the records, the time of day, or just so
let lastPhrases=[];
function phrase(){
 const now=new Date(),hour=now.getHours(),day=now.getDay(),today=dayISO(0);
 const say=w('phrases');
 const open=S.tasks.filter(x=>!x.done),notes=S.notes.filter(noteHas).length;
 const urgent=open.filter(x=>['today','evening'].includes(x.when)||isDate(x.when)&&x.when<=today).length;
 const finished=S.tasks.filter(x=>x.done&&x.doneAt>=new Date().setHours(0,0,0,0)).length;
 const records=[
  ...!S.tasks.length?say.noTasks:!open.length?say.allDone:open.length===1?say.one:say.some(open.length),
  ...urgent>1?[say.today(urgent)]:[],
  ...finished?say.finished(finished):[],
  notes?say.notes(notes):say.noNotes,
 ];
 const moment=[
  ...hour<5||hour>22?say.night:hour<12?say.morning:hour<18?say.day:say.evening,
  ...day===1?[say.monday]:day===5?[say.friday]:day%6===0?[say.weekend]:[],
 ];
 const any=say.any;
 const roll=Math.random();
 const pool=(roll<.4?records:roll<.6?moment:any).filter(x=>!lastPhrases.includes(x));
 const words=pool.length?pool:any.filter(x=>!lastPhrases.includes(x));
 const said=words[Math.floor(Math.random()*words.length)];
 lastPhrases=[said,...lastPhrases].slice(0,6);
 return said;
}
function talker(){
 const {assistant}=S,ready=assistant.orbit&&sideReady();
 if(!sideReady())setTimeout(drawSide,1200);
 return `<header class="talker" style="--fur:${ready?side.tint:ASSISTANT_COLORS[assistant.color]}"><span class="talker-face"><img class="${ready?'':'mirrored'}" src="${ready?side.src:orbitAvatar(assistant)}" alt="" draggable="false"></span>
 <div class="say"><span class="say-shape" aria-hidden="true"><b></b><b></b><b></b></span><h2>${esc(assistant.name)}</h2><p>${phrase().split(' ').map((word,i)=>`<span style="--i:${i}">${word}</span>`).join(' ')}</p></div></header>`;
}
function closeSheet(){
 cancelAnimationFrame(drawerFrame);
 if(drawerOpen()){
  page.inert=false;shade.hidden=true;stage.classList.remove('drawer-active');
  drawerProgress=0;
 }
 if(sheet.open)sheet.close();
}
function settleDrawer(target){
 cancelAnimationFrame(drawerFrame);
 if(!drawerOpen())return;
 const initial=drawerProgress,start=performance.now();
 const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(100,350*Math.abs(target-initial));
 function tickFrame(now){
  const t=duration?Math.min(1,(now-start)/duration):1;
  paintDrawer(initial+(target-initial)*(1-(1-t)**3));
  if(t<1)drawerFrame=requestAnimationFrame(tickFrame);
  else if(target===0){closeSheet();page.querySelector('[data-act=menu]')?.focus({preventScroll:true})}
  else {page.inert=true;shade.hidden=false;(sheet.querySelector('[aria-current=page]')||sheet.querySelector('.drawer-nav-item')).focus({preventScroll:true})}
 }
 drawerFrame=requestAnimationFrame(tickFrame);
}
stage.addEventListener('pointerdown',e=>{
 suppressDrawerClick=false;
 if(pulled&&!pulled.contains(e.target))pullNote(pulled,0);
 if(e.target.closest('.note-actions'))return;
 if(!e.isPrimary||e.button!==0||orbitDialog?.open||current||(sheet.open&&!drawerOpen())||e.target.closest('input:not([data-check]),textarea,audio'))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,initial:drawerProgress,moving:false,menu:drawerOpen()};
 const edge=e.clientX-stage.getBoundingClientRect().left<=32;
 if(!edge&&!drag.menu)drag.todo=e.target.closest('.todo-row');
 const note=!edge&&!drag.menu&&notesView()!=='blocks'&&e.target.closest('.note-face')?.parentElement;
 if(note)Object.assign(drag,{note,from:note===pulled?-NOTE_PULL:0});
});
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moving){
  if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
  if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.3)return;
  drag.moving=true;
  cancelAnimationFrame(drawerFrame);
  stage.setPointerCapture(e.pointerId);
  if(!drag.menu&&!drag.note&&!drag.todo&&dx>0&&(tab==='chat'||tab==='home'||group==='notes'||group==='tasks')){sidebar(true);drag.menu=true}
 }
 if(drag.todo){
  drag.todo.style.translate=dx+'px 0';
  drag.todo.style.background=dx>0?'#62cfa844':'#f3a57055';
  return;
 }
 if(drag.note)return dragNote(drag,dx);
 if(drag.menu)paintDrawer(drag.initial+dx/sheet.offsetWidth);
});
function endSwipe(e){
 if(!drag||drag.id!==e.pointerId)return;
 const gesture=drag;drag=null;
 if(!gesture.moving)return;
 suppressDrawerClick=true;
 if(gesture.note)return dropNote(gesture,e.type==='pointercancel');
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 if(gesture.todo){
  gesture.todo.style.translate=gesture.todo.style.background='';
  if(e.type==='pointerup'&&Math.abs(dx)>62)todoAction(dx>0?'check':'later',gesture.todo.dataset.item);
  return;
 }
 if(gesture.menu){
  const flick=e.type!=='pointercancel'&&Math.abs(dx)>18&&Math.abs(dx)/Math.max(1,e.timeStamp-gesture.time)>.45;
  settleDrawer(flick?Number(dx>0):Number(drawerProgress>.5));
 }else if(e.type!=='pointercancel'&&Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5)){
  if(dx>0)navigate('home');
  else if(tab==='chat'||tab==='home')navigate('notes');
 }
}
stage.addEventListener('pointerup',endSwipe);
stage.addEventListener('pointercancel',endSwipe);
stage.addEventListener('click',e=>{
 if(suppressDrawerClick&&e.isTrusted){suppressDrawerClick=false;e.preventDefault();e.stopPropagation()}
},true);
shade.onclick=()=>settleDrawer(0);
window.addEventListener('resize',()=>{if(drawerOpen())paintDrawer(drawerProgress);if(alive)placeMascot()});
function sidebar(interactive=false){
 if(drawerOpen()){if(!interactive)settleDrawer(1);return}
  const all=records();
 const navItem=id=>{
  const [label,key]=id==='home'?[w('homeTab'),'home']:[groupName(id),groups[id]];
  const count=groups[id]?all.filter(r=>r.kind===id).length:null;
  return `<button class="drawer-nav-item" data-dest="${id}" aria-current="${(group||tab)===id?'page':'false'}">${icon(key)}<span>${label}</span>${count!==null?`<small>${count}</small>`:''}</button>`;
 };
 sheet.className='drawer';
 sheet.innerHTML=`<div class="drawer-scroll">${talker()}
 <nav class="drawer-navigation" aria-label="${w('sections')}">
 ${navItem('home')}
 <section><div class="drawer-nav-group">${['notes','tasks','projects'].map(navItem).join('')}</div></section>
 </nav>
 <hr><h3 class="chat-section-title">${w('chats')}</h3><button data-act="new-chat" class="new-chat">${icon('plus')}${w('newChat')}</button><div class="chat-history">${conversations().map(chatRow).join('')}</div></div>
 <footer class="drawer-footer"><button type="button" data-act="studio-settings">${IC.gear}<span>${t('settings')}</span></button></footer>`;
 sheet.show();stage.classList.add('drawer-active');paintDrawer(0);
 // A wrapped phrase leaves empty room at the end of its lines, so the bubble is fitted to the longest one
 const words=sheet.querySelector('.say p'),left=words.getBoundingClientRect().left;
 words.style.width=Math.ceil(Math.max(...[...words.children].map(x=>x.getBoundingClientRect().right))-left)+1+'px';
 if(!interactive)settleDrawer(1);
}
sheet.addEventListener('close',()=>{prepareOrbit();if(alive)placeMascot()});
sheet.addEventListener('click',e=>{
 if(e.target!==sheet||drawerOpen())return;
 const box=sheet.getBoundingClientRect();
 if(e.clientX>box.right||e.clientX<box.left||e.clientY<box.top||e.clientY>box.bottom)closeSheet();
});
try{localStorage.removeItem('cloud9.focus')}catch{} // left by the focus timer, which is gone
const timeLabel=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
let clipUrls=[],database;
function recorderView(){
 return `<header>${btn('menu',t('menu'),'menu')}<h2>${w('recordingsTitle')}</h2><i class="spacer"></i></header>
 <main class="recorder"><h2>${w('myRecordings')}</h2><div id="clips"></div></main>`;
}
function releaseAudio(){
 for(const url of clipUrls)URL.revokeObjectURL(url);
 clipUrls=[];
}
async function clips(method,value){
 if(!database)database=new Promise((resolve,reject)=>{
  const req=indexedDB.open('cloud9.recorder',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('audio',{keyPath:'id'});
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
 const db=await database;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('audio',['getAll','count'].includes(method)?'readonly':'readwrite');
  const req=tx.objectStore('audio')[method](value);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error);
 });
}
async function loadClips(){
 const list=$('#clips');if(!list)return;
 try{
  const items=await clips('getAll');
  if(!list.isConnected)return;
  releaseAudio();list.replaceChildren();
  if(!items.length)list.textContent=w('firstRecording');
  for(const item of items.reverse()){
   const url=URL.createObjectURL(item.blob);clipUrls.push(url);
   const card=document.createElement('div');
   card.className='clip';
   card.innerHTML=`<div><b>${new Date(item.id).toLocaleString(locale(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</b><a href="${url}" download="Cloud9-${item.id}.${item.blob.type.includes('mp4')?'m4a':item.blob.type.includes('ogg')?'ogg':'webm'}">${w('download')}</a>${btn('removeClip',w('deleteRecording'),'bin')}</div><audio controls preload="metadata" src="${url}"></audio>`;
   if(item.seconds)card.querySelector('b').append(' · '+timeLabel(item.seconds));
   card.querySelector('button').onclick=async()=>{
    if(!confirm(w('deleteRecordingAsk')))return;
    try{await clips('delete',item.id);loadClips()}catch{message(w('deleteRecordingFail'))}
   };
   list.append(card);
  }
 }catch{list.textContent=w('recordingsFail')}
}
const styles=$('link');
function ready(){
 document.querySelector('#studio-fallback').remove();
 window.refreshStudio=draw;
 window.studioMessage=message;
 host.removeAttribute('style');
 document.documentElement.lang=S.lang;
 barColour(isDark()?'#101010':'#ffffff',isDark());
 if(!S.assistant.setupComplete&&!locked)save(true);
 draw();
 document.fonts.ready.then(fitDraft);
 const app=window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins.App;
 if(app){
  app.addListener('appUrlOpen',e=>openChatLink(e.url));
  app.getLaunchUrl().then(e=>openChatLink(e?.url)).catch(()=>{});
 }
}
styles.onerror=()=>{
 page.innerHTML=`<p>${w('styleFail')}</p><button data-act="reload">${w('retry')}</button>`;
};
if(styles.sheet)ready();
else styles.onload=ready;
window.addEventListener('resize',fitDraft);
})();
