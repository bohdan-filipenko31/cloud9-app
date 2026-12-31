// Studio uses the existing Cloud 9 records. Rich notes stay in the original editor.
(()=>{
const phone=document.querySelector('#phone');
const host=document.createElement('div');
// Keep the composer out of layout until its Shadow DOM styles are applied.
host.style.cssText='position:fixed;inset:0;background:#f6f5ee;z-index:2147483646';
document.body.append(host);
phone.inert=true;
const root=host.attachShadow({mode:'open'});
root.innerHTML='<link rel="stylesheet" href="studio.css"><section></section><dialog></dialog><div role="status"></div>';
const $=q=>root.querySelector(q), page=$('section'), sheet=$('dialog');
const icons={
 chat:'M4 4h16v13H9l-5 4Z M8 9h8 M8 13h5',notes:'M5 3h14v13l-5 5H5Z M14 21v-5h5 M9 8h6 M9 12h3',
 plus:'M4 12h16 M12 4v16',back:'M15 5l-7 7 7 7',close:'M6 6l12 12M6 18L18 6',
 folder:'M2 5h8l2 3h10v12H2Z M3 11h18',check:'M4 4h16v16H4Z M8 12l3 3 6-7',
 pin:'M6 3h12v18l-6-4-6 4Z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 send:'M12 21V3M5 10l7-7 7 7',menu:'M3 8h18M3 15h12',edit:'M4 16L17 3l4 4-13 13-5 1Z M14 6l4 4'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const cloud='<img class="cloud" src="icons/orbit.svg" alt="" width="52" height="52">';
const btn=(a,label,k,cls='')=>`<button data-act="${a}" class="${cls}" aria-label="${label}">${icon(k)}</button>`;
const groups={projects:['Проекты','folder'],tasks:['To-Do','check'],notes:['Все заметки','notes'],pins:['Избранное','pin']};
let tab='chat',group='',query='',current=new URLSearchParams(location.search).get('note'),draft='',timer,recognizer;
if(current)tab='library';
const records=()=>Object.keys(groups).slice(0,3).flatMap(kind=>S[kind].filter(x=>kind!=='notes'||noteHas(x)).map(x=>({kind,x})));
const find=id=>records().find(r=>r.x.id===id);
const title=r=>r.kind==='notes'?noteTitle(r.x):tr(r.x.title);
const body=r=>r.kind==='notes'?noteSplit(r.x)[1]:tr(r.x.notes);
const children=id=>S.tasks.filter(t=>t.projectId===id);
const norm=s=>String(s).toLowerCase().replaceAll('ё','е');
const stamp=x=>x.updated?new Date(x.updated).toLocaleDateString('ru',{day:'numeric',month:'short'}):'';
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
 if(!save(true)){message('Не удалось сохранить. Проверьте свободное место.');return false}
 unsavedStudio=false;return true;
}
function taskLine(x){
 return `<div class="line"><input type="checkbox" aria-label="Выполнено" data-check="${esc(x.id)}" ${x.done?'checked':''}><button data-open="${esc(x.id)}">${esc(tr(x.title))}${x.when?`<small>${esc(x.when)}</small>`:''}</button></div>`;
}
function row(r){
 const {kind,x}=r;
 return `<button class="row" data-open="${esc(x.id)}"><i class="${kind}">${icon(groups[kind][1])}</i><span>${esc(title(r))}<small>${esc(kind==='tasks'&&x.done?'Выполнено':body(r)||groups[kind][0])}</small></span><small>${stamp(x)}</small></button>`;
}
function list(){
 const all=records(), matches=all.filter(r=>(!group||(group==='pins'?r.x.pinned:r.kind===group))&&norm(title(r)+' '+body(r)).includes(norm(query.trim()))).sort((a,b)=>(b.x.updated||0)-(a.x.updated||0));
 return (!query&&!group?`<div class="grid">${Object.entries(groups).map(([k,[name,i]])=>`<button class="${k}" data-group="${k}">${icon(i)}<small>${all.filter(r=>k==='pins'?r.x.pinned:r.kind===k).length}</small>${name}</button>`).join('')}</div><h2>Недавние</h2>`:'')+
 (matches.map(row).join('')||`<p>${query?'Ничего не найдено':'Здесь пока пусто. Нажмите «+», чтобы добавить запись.'}</p>`);
}
function chat(){
 const history=Array.isArray(S.studioChat)?S.studioChat.filter(m=>m&&find(m.id)):[];
 return `<header>${btn('menu','Меню','menu')}<h2>Cloud 9</h2>${btn('search','Поиск','search')}</header><main>${history.length?history.map(m=>{
 const r=find(m.id);
 return `<div class="bubble">${esc(m.text)}</div><div class="reply">${cloud}${unsavedStudio?'Есть несохранённые изменения':'Сохранено'}</div>${r?row(r)+(r.kind==='projects'?children(r.x.id).map(taskLine).join(''):''):''}`;
 }).join(''):`<div class="welcome">${cloud}<h1>Что запланируем?</h1><p>Я Клауди. Запишу задачи, заметки и проекты.</p><button data-example="Проект «Новый сайт». Завтра подготовить макеты, а в пятницу в 15:00 созвониться с командой">${icon('folder')}Создать проект с задачами</button><button data-example="Задача: купить кофе завтра">${icon('check')}Добавить задачу</button></div>`}</main>
 <form id="chat">${btn('new','Создать','plus')}<textarea rows="1" placeholder="Сообщение…" aria-label="Сообщение">${esc(draft)}</textarea>${btn('voice','Диктовка','mic')}<button type="submit" class="green" aria-label="Отправить">${icon('send')}</button></form>`;
}
function detail(r){
 const {kind,x}=r;
 return `<header>${btn('back','Назад','back')}<span>${groups[kind][0]}</span>${btn('pin','Избранное','pin',x.pinned?'green':'')}${btn('edit','Изменить','edit')}</header>
 <main><h1>${esc(title(r))}</h1><small>${stamp(x)}</small><article>${esc(body(r))}</article>
 ${kind==='projects'?children(x.id).map(taskLine).join('')+'<button data-act="add">+ Добавить задачу</button>':''}
 ${kind==='tasks'?taskLine(x):''}
 ${kind!=='projects'?'<button data-act="trash">В корзину</button>':''}
 ${kind==='notes'?'<button data-act="format">Форматирование</button>':''}</main>
 <button class="ask" data-act="ask">${cloud}Спросить Клауди ${icon('search')}</button>`;
}
function fitDraft(){
 const el=$('#chat textarea');
 if(!el)return;
 el.style.height='auto';
 if(el.value)el.style.height=el.scrollHeight+'px';
}
function draw(){
 if(locked){
 page.innerHTML='<main><h1>Восстановление данных</h1><p>Хранилище недоступно для записи. Сохраните исходные данные и освободите место.</p><button data-act="aside">Скачать исходные данные</button><button data-act="reload">Повторить</button></main>';
 return;
 }
 const r=current&&find(current);
 if(!r)current=null;
 page.innerHTML=(r?detail(r):tab==='chat'?chat():`<header>${group?btn('back','Назад','back'):''}<h1>${group?groups[group][0]:'Заметки'}</h1>${btn('new','Создать','plus','dark')}</header><main><label class="search">${icon('search')}<input type="search" placeholder="Поиск по названию и тексту" value="${esc(query)}"></label><div id="list">${list()}</div></main>`)+
 (r?'':`<nav><button data-act="chat" class="${tab==='chat'?'dark':''}">${icon('chat')}Чат</button><button data-act="library" class="${tab==='library'?'dark':''}">${icon('notes')}Заметки</button></nav>`);
 page.querySelectorAll('button:not([type])').forEach(b=>b.type='button');
 fitDraft();
 if($('#chat'))$('main').scrollTop=$('main').scrollHeight;
}

function task(text,projectId=null){
 const match=text.match(/(?:^|\s)(сегодня|завтра|послезавтра|(?:в |во )?(понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье))(?=\s|[.,!]|$)/i);
 let when=null;
 if(match){
 const offset=match[2]?(['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'].indexOf(norm(match[2]))-new Date().getDay()+7)%7:
 ['сегодня','завтра','послезавтра'].indexOf(norm(match[1]));
 when=dayISO(offset);
 text=text.replace(match[0],' ').trim();
 }
 return {id:'t'+uid(),title:text||'Задача',when,projectId,notes:'',tags:[],checklist:[],headingId:null,deadline:null,done:false,doneAt:null,remind:null,updated:Date.now(),spaceId:curSp()};
}
function create(text){
 const raw=text.replace(/^(?:(?:создай|добавь|запиши)\s+)?(?:новую |новый )?(проект|задач[ау]|заметк[ау]|to-do)(?=[\s:«"]|$)[:\s]*/i,'');
 const type=norm(text.slice(0,text.length-raw.length));
 const base={updated:Date.now(),spaceId:curSp()};
 let x;
 if(type.includes('проект')){
 const parts=raw.replace(/^([«"][^»"]+[»"])\s+(?=[а-яa-z])/i,'$1. ').split(/[:.](?:\s+|$)|[;\n]/).filter(Boolean);
 const name=(parts.shift()||'').replace(/^[«"]|[»"]$/g,'').trim();
 if(!name)return message('Укажите название проекта');
 x={...base,id:'p'+uid(),title:name,notes:'',areaId:null};
 S.projects.push(x);
 parts.flatMap(p=>p.split(/,\s+(?:а\s+)?/)).filter(p=>p.trim()).forEach(p=>S.tasks.push(task(p.trim(),x.id)));
 }else if(type.includes('задач')||type.includes('to-do')){
 if(!raw.trim())return message('Напишите задачу');
 x=task(raw);S.tasks.push(x);
 }else{
 if(!raw.trim())return message('Напишите текст заметки');
 x={...base,id:'n'+uid(),text:raw,html:plainToHtml(raw.split('\n').slice(1).join('\n'))};S.notes.push(x);
 }
 S.studioChat=[...(Array.isArray(S.studioChat)?S.studioChat:[]),{text,id:x.id}].slice(-60);
 if(commit())draft='';draw();
}
function modal(html){
 sheet.innerHTML=`<header>${cloud}<strong>Клауди</strong>${btn('close','Закрыть','close')}</header>`+html;
 sheet.showModal();
}
// Older Studio records included the title in html. The rich editor keeps it separately.
function plainNote(x){
 return !x.html||x.html===plainToHtml(noteText(x))||x.html===plainToHtml(noteSplit(x)[1]);
}
function formatNote(x){
 if(plainNote(x))x.html=plainToHtml(noteSplit(x)[1]);
 phone.inert=false;
 phone.classList.add('studio-editor');
 host.style.display='none';
 S.tab='home';S.hstack=[{v:'hub'}];
 window.finishStudioNote=()=>{
   document.activeElement?.blur();
   if(!commit()){document.querySelector('#topbar span').textContent='Не удалось сохранить';return}
   delete window.finishStudioNote;
   phone.classList.remove('studio-editor');
   phone.inert=true;
   document.querySelector('#view').replaceChildren();
   S.hstack=[{v:'hub'}];
   host.style.display='';
   barColour('#f6f5ee',false);
   draw();
 };
 openNote(x.id);
}
function showTrash(){
 modal('<h2>Корзина</h2><p>Записи хранятся 30 дней.</p>'+(
   S.trash.map(({kind,item},i)=>`<button class="row" data-restore="${i}"><span>${esc(kind==='note'?noteTitle(item):tr(item.title))}</span>Восстановить</button>`).join('')||'<p>Корзина пуста</p>'));
}
function edit(kind,r,parent){
 const note=kind==='notes',x=r?.x;
 if(note&&x&&!plainNote(x))return formatNote(x);
 modal(`<form id="edit"><h2>${({notes:'Заметка',projects:'Проект',tasks:'Задача'})[kind]}</h2>
 <input required placeholder="Название" value="${x?esc(title(r)):''}">
 <textarea rows="5" placeholder="Описание">${x?esc(body(r)):''}</textarea>
 ${kind==='tasks'?`<label>Дата <input type="date" value="${esc(x?.when==='today'||x?.when==='evening'?TODAY():x?.when||'')}"></label>`:''}
 <button class="green">Сохранить</button></form>`);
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
 commit();sheet.close();draw();
 };
}
function ask(r){
 modal(`<p>Поиск в Википедии. Отправляется только ваш запрос.</p>
 <form id="wiki"><input required maxlength="180" placeholder="Что найти?"><button class="green">Найти</button></form><div id="results"></div>`);
 const form=$('#wiki'),out=$('#results');
 form.querySelector('input').focus();
 form.onsubmit=async e=>{
 e.preventDefault();
 const q=form.querySelector('input').value.trim();if(!q)return;
 form.querySelector('button').disabled=true;out.textContent='Ищу…';
 try{
 const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:q,gsrlimit:3,prop:'extracts',exintro:1,explaintext:1,exchars:450,exlimit:3});
 const res=await fetch('https://ru.wikipedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(14000)});
 if(!res.ok)throw Error();
 const data=await res.json();if(data.error)throw Error();
 const hits=Object.values(data.query?.pages||{}).filter(v=>v.extract&&Number.isInteger(v.pageid)).sort((a,b)=>a.index-b.index);
 out.textContent=hits.length?'':'Ничего не найдено. Попробуйте другое слово.';
 for(const v of hits){
 const url='https://ru.wikipedia.org/?curid='+v.pageid;
 const card=document.createElement('article');
 card.innerHTML=`<strong>${esc(v.title)}</strong><p>${esc(v.extract)}</p><a target="_blank" rel="noopener noreferrer" href="${url}">Источник · Википедия</a><button class="green">Добавить в запись</button>`;
 card.querySelector('button').onclick=()=>{
 const x=r.x,extra='\n\n'+v.title+'\n'+v.extract+'\n'+url;
 if(r.kind==='notes'){x.html=plainNote(x)?plainToHtml(noteSplit(x)[1]+extra):x.html+plainToHtml(extra);x.text=noteText(x)+extra}
 else x.notes=body(r)+extra;
 x.updated=Date.now();commit();sheet.close();draw();
 };
 out.append(card);
 }
 }catch{out.textContent='Википедия недоступна. Проверьте подключение и повторите поиск.'}
 finally{form.querySelector('button').disabled=false}
 };
}
function voice(){
 if(recognizer){recognizer.stop();return}
 const API=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!API)return message('Используйте микрофон экранной клавиатуры');
 const rec=new API();rec.lang='ru-RU';
 rec.onresult=e=>{draft=(draft+' '+e.results[0][0].transcript).trim();draw()};
 rec.onerror=()=>message('Диктовка недоступна. Используйте микрофон клавиатуры.');
 rec.onend=()=>{recognizer=null;$('[data-act=voice]')?.classList.remove('listening')};
 try{rec.start();recognizer=rec;$('[data-act=voice]').classList.add('listening')}catch{message('Не удалось включить микрофон')}
}
function navigate(to){parentView=null;tab=to;current=null;query=group='';draw()}
let parentView=null;
function back(){
 if(sheet.open)return sheet.close();
 if(current){current=parentView;parentView=null}
 else if(group||query)group=query='';
 else if(tab==='library')tab='chat';
 else return window.Capacitor?.Plugins?.App?.exitApp();
 draw();
}
window.cloudBack=back;
root.addEventListener('input',e=>{
 if(e.target.type==='search'){query=e.target.value;$('#list').innerHTML=list()}
 if(e.target.closest('#chat')){draft=e.target.value;fitDraft()}
});
root.addEventListener('change',e=>{
 if(e.target.dataset.check){
 const x=find(e.target.dataset.check).x;
 x.done=e.target.checked;x.doneAt=x.done?Date.now():null;x.updated=Date.now();commit();draw();
 }
});
root.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('#chat')&&e.target.matches('textarea')&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#chat').requestSubmit()}
 if(e.key==='Escape'&&!sheet.open)back();
 e.stopPropagation();
});
root.addEventListener('submit',e=>{
 if(e.target.id!=='chat')return;
 e.preventDefault();
 const text=draft.trim();if(!text)return;
 if(/^найди\s+/i.test(text)){navigate('library');query=text.replace(/^найди\s+/i,'');draft='';draw()}
 else create(text);
});
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,r=current&&find(current);
 if(d.example){draft=d.example;$('#chat textarea').value=draft;fitDraft();$('#chat textarea').focus()}
 if(d.open){parentView=current;current=d.open;draw()}
 if(d.group){group=d.group;draw()}
 if(d.kind){sheet.close();edit(d.kind)}
 switch(d.act){
 case 'menu':
 modal('<p>Сообщения сохраняются как заметки. Начните с «Задача», «Проект» или «Найди».</p><button data-act="bin">Корзина</button><button data-act="backup">Сохранить резервную копию</button><button data-act="import">Восстановить из копии</button>'+(asideText()?'<button data-act="aside">Скачать непрочитанные данные</button>':''));
 break;
 case 'format':formatNote(r.x);break;
 case 'bin':showTrash();break;
 case 'backup':sheet.close();saveBackup();break;
 case 'aside':saveAside();break;
 case 'reload':location.reload();break;
 case 'import':sheet.close();pickBackup();break;
 case 'close':sheet.close();break;
 case 'new':modal(Object.entries(groups).slice(0,3).map(([k,[label,i]])=>`<button data-kind="${k}">${icon(i)}${label}</button>`).join(''));break;
 case 'chat':case 'library':navigate(d.act);break;
 case 'search':navigate('library');$('input[type=search]').focus();break;
 case 'back':back();break;
 case 'voice':
 if(recognizer)voice();else if(window.SpeechRecognition||window.webkitSpeechRecognition)modal('<p>Браузер может отправлять голос сервису распознавания речи. После диктовки проверьте текст перед отправкой.</p><button class="green" data-act="listen">Начать диктовку</button>');
 else voice();break;
 case 'listen':sheet.close();voice();break;
 case 'trash':
 modal('<p>Переместить запись в корзину? Её можно восстановить через меню чата в течение 30 дней.</p><button class="green" data-act="confirmTrash">В корзину</button>');break;
 case 'confirmTrash':
 toTrash(r.kind==='notes'?'note':'task',[r.x]);
 S[r.kind]=S[r.kind].filter(x=>x.id!==current);
 if(Array.isArray(S.studioChat))S.studioChat=S.studioChat.filter(m=>m.id!==current);
 commit();sheet.close();back();break;
 case 'pin':r.x.pinned=!r.x.pinned;commit();draw();break;
 case 'add':edit('tasks',null,current);break;
 case 'edit':edit(r.kind,r);break;
 case 'ask':ask(r);break;
 }
 if(d.restore!==undefined){
 const entry=S.trash[Number(d.restore)];
 if(entry){restoreTrash(entry);sheet.close();navigate('library');message('Запись восстановлена')}
 }
});
let start;
page.onpointerdown=e=>{
 start=null;
 if(current||!e.isPrimary||e.target.closest('input,textarea'))return;
 start=[e.clientX,e.clientY];if(e.pointerType==='mouse')e.target.setPointerCapture(e.pointerId);
};
page.onpointercancel=()=>start=null;
page.onpointerup=e=>{
 if(!start)return;
 const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
 if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5)&&((dx<0)===(tab==='chat'))){
 navigate(dx<0?'library':'chat');
 }
};
const styles=$('link');
function ready(){
 document.querySelector('#studio-fallback').remove();
 window.refreshStudio=draw;
 window.studioMessage=message;
 barColour('#f6f5ee',false);
 host.removeAttribute('style');
 draw();
 document.fonts.ready.then(fitDraft);
}
styles.onerror=()=>{
 page.innerHTML='<p>Не удалось загрузить оформление Cloud 9.</p><button data-act="reload">Повторить</button>';
};
if(styles.sheet)ready();
else styles.onload=ready;
window.addEventListener('resize',fitDraft);
})();
