const fs=require('fs'),{chromium}=require('playwright');
const dir='preview/home-final/';
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('app/'+name).toString('base64');
const fonts=fs.readFileSync('app/index.html','utf8').split('\n').filter(l=>l.startsWith('@font-face')&&/fonts\/(golos|sourceserif)-(latin|cyrillic)\.woff2/.test(l)).join('\n').replace(/url\((fonts\/[^)]+)\)/g,(_,n)=>'url('+data(n,'font/woff2')+')');
const svg=data('icons/orbit.svg','image/svg+xml');
const source=fs.readFileSync('app/studio.js','utf8');
const icons=Object.fromEntries(Array.from(source.match(/const icons=\{([^}]+)/)[1].matchAll(/(\w+):'([^']+)'/g),m=>[m[1],m[2]]));
icons.arrow='M4 12h16M14 6l6 6-6 6';icons.go='M6 18L18 6M6 6h12v12';
const i=k=>'<svg class="icon" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const scene=`<svg class="sky" viewBox="0 0 390 136">
<path d="M-25 76 C60 174 96 10 119 58 S39 117 113 99 S252 10 282 60 S301 136 418 31" fill="none" stroke="currentColor" stroke-dasharray="3.5 5" stroke-linecap="round"/>
<g class="stars" fill="currentColor"><path d="M65 27q1 10 10 10-9 1-10 10-1-9-10-10 9 0 10-10M325 92q1 8 8 8-7 1-8 8-1-7-8-8 7 0 8-8"/><circle cx="98" cy="116" r="1.7"/><circle cx="302" cy="22" r="2"/><circle cx="27" cy="63" r="1.5"/><circle cx="261" cy="112" r="2"/></g>
<circle fill="#aa96e5" cx="326" cy="80" r="4"/><circle fill="#a5cb76" cx="36" cy="99" r="5"/>
<g class="space"><ellipse transform="rotate(-16 196 70)" cx="196" cy="70" rx="152" ry="33" stroke="#ada2e3" opacity=".55" fill="none"/><circle cx="335" cy="26" r="3" fill="#e1d5ff"/><circle fill="#f3edfe" cx="101" cy="15" r="1.6"/><circle fill="#e1d5ff" cx="19" cy="27" r="1"/><circle fill="#c7ed98" cx="67" cy="119" r="2.7"/></g>
</svg>`;
const screen=`<header>${i('menu')}<span>Cloud 9</span>${i('search')}</header>
<div class="hero" data-phrase="greeting">${scene}<img width="121" height="121" src="${svg}"></div>
<div class="response" aria-live="polite"><h1>Доброе утро, Илья</h1>
<div class="info">Четверг, 14 мая · Осталось 3 дела</div></div>
<button type="button" class="voice" data-phrase="note" title="Диктовать" aria-label="Диктовать">${i('wave')}<span>Диктовать</span></button>
<div class="folder"><div class="tab">${i('folder')} Новый сайт</div>
<div class="card" data-phrase="project">
<div class="line"><button class="mark" data-task="0" aria-label="Макеты"></button><strong>Подготовить макеты</strong>${i('go')}</div>
<div class="meta">Сегодня в 11:30</div>
<div class="line actions"><div class="focus" data-phrase="focus">${i('focus')}Фокус · 25 мин</div><span class="undo" hidden>✓ Выполнено</span><div class="progress"><div>3 из 5 задач</div><div class="scale"><u></u><u></u><u></u><u></u><u></u></div></div></div>
</div></div>
<div class="line heading"><h2>Дальше сегодня</h2><span>Все дела ${i('arrow')}</span></div>
<div class="task" data-phrase="meet"><button class="mark" data-task="1" aria-label="Созвон"></button>Созвон с Богданом<time>14:00</time></div>
<div class="task"><button class="mark" data-task="2" aria-label="Смета"></button>Отправить смету<time>17:00</time></div>
<div class="recent">${i('chat')}<div><small>Продолжить чат</small>Идеи для лендинга</div>${i('arrow')}</div>
<form class="composer"><input aria-label="Запрос" placeholder="Спросить Клауди…"><button aria-label="Отправить"><b>${i('send')}</b></button></form>`;
const html=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cloud 9 · Главная</title><style>${fonts}
*{box-sizing:border-box}
body{margin:0;background:#e6e7e0;color:#242b24;font:15px 'Golos Text',sans-serif}
main{display:flex;justify-content:center;gap:36px;padding:31px 0 40px}
figure{margin:0}
figcaption{font-size:17px;font-weight:500;display:flex;gap:10px;justify-content:center;align-items:center;margin-bottom:20px}
figcaption:before{content:'';width:14px;height:14px;border:1px solid #474f4733;border-radius:99px;background:#fbfaf4}
figure+figure figcaption:before{background:#29283e}
section{position:relative;display:flex;flex-direction:column;overflow:hidden;padding:0 22px 18px;width:390px;height:860px;background:linear-gradient(#e0eed9,#faf9f2 42%);border-radius:34px;box-shadow:0 18px 32px #26293214,0 1px 2px #2029210a;--sub:#616b5e;--accent:#253a30;--on:#fffef6;--folder:#dcebcf;--line:#e4e6dc;--panel:#efeee5;--bar:#fffefa;--planet:#8b9e7c}
section.night{background:radial-gradient(ellipse 96% 42% at 70% 0%,#514a72 0%,#302e49 51%,#1d1e2b 100%);color:#faf8ff;--sub:#c0bfd3;--accent:#dcd4ff;--on:#242336;--folder:#d9d3ff;--line:#393946;--panel:#2a2b3c;--bar:#303140;--planet:#a398da}
header,.line,.voice,.focus,.tab,.task,.recent,.composer,.heading span{display:flex;align-items:center;gap:9px}
header,.line{justify-content:space-between}
header{height:61px;padding-top:8px;font:400 23px 'Source Serif 4';letter-spacing:-.7px}
.icon{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
.hero{height:126px;display:grid;place-items:center;position:relative}
.sky{position:absolute;width:390px;top:-3px;color:var(--planet)}
.hero img{position:relative;transform:rotate(9deg)}
.space,.night .sky>path,.night .sky>circle{display:none}
.night .space{display:block}
h1,h2,strong{margin:0;font:400 32px/1.18 'Source Serif 4',Georgia;letter-spacing:-1px}
h1{text-align:center;margin:3px 0 7px}
.info{text-align:center;color:var(--sub);font-size:14px}
.voice,.focus{background:var(--accent);color:var(--on);border-radius:30px;font-weight:500;justify-content:center}
.voice{align-self:center;margin:19px 0 24px;padding:0 20px;height:44px}
.voice svg{color:#cbf09e}
.night .voice{background:#343349;color:#faf8ff;border:1px solid #55536b}
.night .voice svg{color:#d8d0ff}
.folder{color:#23372b}
.night .folder{color:#25243a}
.tab,.card{background:var(--folder)}
.tab{width:158px;position:relative;border-radius:19px 20px 0 0;height:35px;padding:6px 0 0 19px;font-size:13px;font-weight:500}
.tab:after{content:'';width:29px;height:100%;position:absolute;right:-12px;background:inherit;transform:skewX(33deg);top:0;border-radius:0 9px 0 0}
.tab svg,.heading svg,.focus svg{width:17px;height:17px}
.card{border-radius:0 22px 22px 22px;padding:13px 19px 17px}
strong{font-size:25px;letter-spacing:-.8px}
.meta{margin-top:5px;font-size:14px;opacity:.8}
.actions{margin-top:17px}
.focus{font-size:14px;height:40px;padding:0 16px}
.night .focus{background:#27263b;color:#fffefa}
.progress{font-size:12px;text-align:right}
.scale{display:flex;gap:3px;margin-top:6px}
.scale u{width:17px;height:4px;border-radius:5px;background:currentColor;opacity:.2}
.scale u:nth-child(-n+3){opacity:.82}
.heading{margin:24px 0 6px}
h2{font-size:23px;letter-spacing:-.6px}
.heading span,time,small,.composer span{color:var(--sub)}
.heading span{font-size:13px;gap:5px}
.task{height:50px;gap:12px}
.task+.task{border-top:1px solid var(--line)}
.task em{border-radius:100%;border:1.5px solid var(--sub);opacity:.68;width:18px;height:18px}
time{margin-left:auto;font-size:14px;font-variant-numeric:tabular-nums}
.recent{margin-top:14px;border-radius:17px;background:var(--panel);gap:14px;padding:13px 17px}
.recent div,.composer span{flex:1}
small{display:block;font-size:12px;margin-bottom:3px}
.recent svg:last-child{width:18px}
.composer{margin:auto -4px 0;padding:7px 7px 7px 16px;background:var(--bar);box-shadow:0 4px 20px #11111b0a,inset 0 0 0 1px #797d791e;border-radius:30px;gap:15px}
.composer b{width:42px;height:42px;display:grid;place-items:center;color:#1d3024;background:#c5eb94;border-radius:50%}
@media(max-width:850px){main{justify-content:start;scroll-snap-type:x mandatory;overflow:auto;gap:18px;padding:14px}figure{scroll-snap-align:center}section{zoom:min(1,calc((100vw - 28px)/390px))}figcaption{margin-bottom:10px}}
button,input{font:inherit;color:inherit;background:transparent;border:0;padding:0}
form input{min-width:0;flex:1;padding-left:13px;outline:none}
input::placeholder{color:var(--sub)}
.response{height:81px}
.info{line-height:1.35;text-wrap:balance;padding:0 6px}
.voice{margin-top:7px}
h1{font-size:29px}
[data-phrase],button{cursor:pointer}
nav{text-align:center;padding:20px 10px 0}
nav button{padding:10px 16px;border-radius:22px;background:#fffefa;margin:3px;font-size:14px}
nav button:first-child{background:#263b32;color:#fff}
nav p{margin:9px 0 0;color:#586254;font-size:13px}
#theme{display:none}
main{padding-top:18px}
@media(max-width:850px){#theme{display:inline-block}body:not(.dark) figure+figure,body.dark figure:first-child{display:none}main{justify-content:center}section{zoom:1;width:min(390px,calc(100vw - 24px));padding-inline:16px}nav button{font-size:13px;padding:8px 11px}nav{padding-top:8px}h1{font-size:clamp(23px,7vw,29px)}strong{font-size:clamp(20px,6vw,25px)}}
[hidden]{display:none!important}.mark{width:20px;height:20px;flex:none;border-radius:50%;border:1.5px solid currentColor;position:relative;opacity:.72}.mark:after{content:'';position:absolute;inset:-9px}.mark[aria-pressed=true]:before{content:'✓';font-size:14px;display:block}.task:has(.mark[aria-pressed=true]),.mark[aria-pressed=true]+strong{text-decoration:line-through;opacity:.55}.mark+strong{flex:1;font-size:clamp(18px,5.6vw,23px)}.undo{line-height:40px}.scale.four u:nth-child(4){opacity:.82}
nav select{border:1px solid #919d89;border-radius:16px;background:transparent;color:inherit;font:inherit;padding:7px 10px}
nav .demo button{background:transparent;text-decoration:underline;text-underline-offset:4px;padding:8px;color:#434f3c}
nav .demo{margin-top:5px;font-size:14px}
.response h1{font-size:clamp(20px,5.8vw,25px)}
.response .info{font-size:13px}
@media(max-width:370px){.response h1{font-size:20px}.card{padding-inline:13px}.line{gap:6px}}
section.iris{
background:radial-gradient(ellipse 96% 37% at 75% 0%,#d1cefb,transparent),linear-gradient(#deeafa,#f8f8ff 43%);
color:#242541;--accent:#403d81;--sub:#5e607c;--folder:#dcdffe;--line:#dedff0;--panel:#ebedf9;--bar:#fff;--planet:#8786ce;--glow:#c4deff;--dot:#729be2;--send:#b6b5ff}
.iris .folder,.iris .composer b{color:inherit}
.iris .voice svg{color:var(--glow)}
.iris .composer b{background:var(--send)}
.iris .sky>circle:last-of-type{fill:var(--dot)}
body{background:#e8e8ee;color:#242541}figcaption:before{background:#c9caff}nav button:first-child{background:#403d81}nav button{background:#fff}nav p,nav .demo button{color:#50516a}nav select{border-color:#9192ae}.compact .voice{width:44px;padding:0}.compact .voice span{display:none}.compact .voice svg{width:24px;height:24px}
.switch{display:flex;width:fit-content;margin:14px auto 0;background:#d9d9e5;padding:3px;border-radius:26px}.switch button{padding:9px 16px;border-radius:22px;display:flex;align-items:center;gap:6px;font-size:14px}.switch button[aria-pressed=true]{background:white;box-shadow:0 2px 6px #22213214}
</style><div class="switch" role="group" aria-label="Вид кнопки"><button aria-pressed="true">${i('wave')} Диктовать</button><button aria-pressed="false">Только иконка</button></div><nav><button data-phrase="greeting">Другая фраза</button><button data-phrase="plan">Что на сегодня?</button><button data-phrase="meet">Когда созвон?</button><button data-phrase="focus">Есть 25 минут</button><button data-phrase="project">Как там проект?</button><button id="theme">Сменить тему</button><div class="demo"><select id="period" aria-label="Время суток"><option value="">Время устройства</option><option value="morning">Утро</option><option value="day">День</option><option value="evening">Вечер</option><option value="night">Ночь</option></select> <button data-phrase="returning">После перерыва</button> <button id="reset">Сбросить</button></div><p>Демо · Нажми на кружок слева от задачи или задай вопрос Клауди. Изменения не сохраняются.</p></nav><main><figure><figcaption>Светлая · Ирис</figcaption><section class="iris">${screen}</section></figure><figure><figcaption>Тёмная тема</figcaption><section class="night">${screen}</section></figure></main><script>const lines={
 greeting:[
 ['С чего начнём, Илья?','На сегодня три дела. Первое — макеты.'],
 ['Что на уме?','Можно просто надиктовать планы.'],
 ['Продолжим, Илья?','Вчера остановились на новом сайте.'],
 ['Есть минутка?','Давай выберем одно дело на сейчас.'],
 ['Какие планы?','Я рядом, если нужно что-то записать.'],
 ['Илья, как дела?','В плане ещё три задачи. Начнём с одной?']
 ],
 plan:[
 ['Сначала макеты','В 14:00 — созвон, в 17:00 — смета.'],
 ['Сегодня три дела','Ближайшее — макеты в 11:30.'],
 ['Вот план на день','Макеты, встреча с Богданом и смета.']
 ],
 focus:[
 ['Отключим шум?','Предлагаю 25 минут на макеты.'],
 ['Одно дело за раз','Начнём с первого экрана сайта?'],
 ['Есть 25 минут?','Можно успеть набросать первый экран.']
 ],
 meet:[
 ['Созвон в 14:00','До встречи можно подготовить макеты.'],
 ['Встреча с Богданом','Сегодня в 14:00. Что хочешь обсудить?'],
 ['После обеда — созвон','Богдан ждёт тебя в 14:00.']
 ],
 project:[
 ['Уже больше половины','В проекте «Новый сайт» готово 3 из 5 задач.'],
 ['Осталось два шага','Следующий — подготовить макеты.'],
 ['Продолжим с макетов?','К проекту есть заметка «Идеи для лендинга».']
 ],
 note:[
 ['Что запишем?','Начни с пары слов, детали можно добавить позже.'],
 ['Давай сохраним мысль','Это идея для сайта или отдельная заметка?'],
 ['Я слушаю, Илья','Можешь продиктовать или написать.']
 ],
 general:[
 ['С чего начнём?','В демо я знаю про планы, проект и созвон.'],
 ['Давай уточним','Тебя интересует расписание или новый сайт?'],
 ['Чем помочь?','Спроси о задачах или выбери пример выше.']
 ]
};
const pools={},titles=[...document.querySelectorAll('h1')];
let previous='';
const tasks=['Макеты','Созвон','Смета'],times=['11:30','14:00','17:00'];
const done=new Set();
const period=document.querySelector('#period');
const parts=['morning','day','evening','night'];
function now(){
 const h=new Date().getHours();
 return period.value||parts[h<5?3:h<12?0:h<18?1:h<23?2:3];
}
const base={...lines};
function sync(){
 const left=tasks.map((v,i)=>i).filter(i=>!done.has(i));
 const n=left.length;
 const next=n?tasks[left[0]]+' · '+times[left[0]]:'На сегодня всё.';
 const count=['Все дела на сегодня готовы','Осталось одно дело','Осталось два дела','В плане три дела'][n];
 const hint=n?count+'. '+next:'Всё готово. Можно отдыхать.';
 const progress=done.has(0)?4:3;
 for(const el of document.querySelectorAll('section')){
   el.querySelector('.progress div').textContent=progress+' из 5 задач';
   el.querySelector('.scale').classList.toggle('four',progress===4);
   el.querySelector('.meta').textContent=done.has(0)?'Готово · Сегодня':'Сегодня в 11:30';
   el.querySelector('.focus').hidden=done.has(0);
   el.querySelector('.undo').hidden=!done.has(0);
   el.querySelectorAll('[data-task]').forEach(b=>b.setAttribute('aria-pressed',String(done.has(Number(b.dataset.task)))));
 }
 const finished=[['На сегодня всё!','Три дела из трёх. Можно отдохнуть.'],['День закрыт','Все три дела готовы. До завтра, Илья!'],['Всё по плану','Сегодня больше ничего не запланировано.']];
 const after=[['С возвращением!',hint],['Продолжим, Илья?',hint],['Вот где остановились',hint]];
 Object.assign(lines,{
 morning:[['Доброе утро, Илья',hint],['С чего начнём утро?',hint],['Утро за тобой',hint]],
 day:[['Добрый день, Илья',hint],['Как идёт день?',hint],['Что дальше, Илья?',hint]],
 evening:[['Добрый вечер, Илья',hint],['Подведём итоги?',hint],['Что перенесём на завтра?',hint]],
 night:[['Ещё не спишь, Илья?','Запишем мысль, чтобы не держать её в голове?'],['Пора выдохнуть','Дела можно оставить до утра.'],['Тихой ночи, Илья','Если пришла идея, я её запишу.']],
 complete:finished,returning:after,
 marked:[['Готово, Илья',hint],['Минус одно дело',hint],['Отметил',hint]],
 plan:n?[[count,next],['План на сегодня',next],['Вот что осталось',next]]:finished,
 meet:done.has(1)?[['Созвон завершён','Встреча в 14:00 отмечена как выполненная.'],['Обсудили всё?','Можно записать итоги созвона в 14:00.']]:[['Созвон в 14:00','Встреча с Богданом.'],['Встреча с Богданом','В плане на сегодня — 14:00.'],['Сегодня в 14:00','Созвон с Богданом.']],
 project:done.has(0)?[['Макеты готовы','В проекте «Новый сайт» готово 4 из 5 задач.'],['Остался один шаг','В проекте уже выполнено 4 из 5 задач.']]:base.project,
 focus:!n?finished:done.has(0)?[['На чём сосредоточимся?',next],['Есть 25 минут?',next]]:base.focus
 });
 for(const key of Object.keys(pools))delete pools[key];
}
let lastActivity=Date.now();
function welcome(){change(done.size===3?'complete':now())}
period.onchange=welcome;
document.querySelectorAll('[data-task]').forEach(b=>b.onclick=e=>{
 e.stopPropagation();
 const k=Number(b.dataset.task),undo=done.has(k);
 if(undo)done.delete(k);else done.add(k);
 sync();change(undo?'plan':done.size===3?'complete':'marked');
});
document.querySelector('#reset').onclick=()=>{done.clear();period.value='';sync();welcome()};
for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,()=>lastActivity=Date.now());
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&Date.now()-lastActivity>=15*60*1000){
 lastActivity=Date.now();change(done.size===3?'complete':'returning');
 }
});
sync();
function change(kind){
 if(kind==='greeting')kind=done.size===3?'complete':now();
 if(kind==='returning'&&done.size===3)kind='complete';
 const phrases=lines[kind];
 if(!pools[kind]?.length){
  const pool=pools[kind]=phrases.slice();
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
  }
 }
 const pool=pools[kind];
 if(pool.at(-1)[0]===previous)pool.unshift(pool.pop());
 const [title,sub]=pool.pop();previous=title;
 titles.forEach(t=>{
  t.textContent=title;t.nextElementSibling.textContent=sub;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   t.parentElement.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
 });
}
function ask(s){
 const q=s.toLowerCase().replaceAll('ё','е');
 change(/созвон|встреч|богдан/.test(q)?'meet':/фокус|минут|сосредоточ/.test(q)?'focus':/проект|сайт|макет/.test(q)?'project':/запи|замет|иде[яю]/.test(q)?'note':/план|сегодня|дела|распис|задач|дальше/.test(q)?'plan':/привет|добро|здрав/.test(q)?'greeting':'general');
}
document.querySelectorAll('[data-phrase]').forEach(b=>b.onclick=()=>change(b.dataset.phrase));
document.querySelectorAll('form').forEach(f=>f.onsubmit=e=>{
 e.preventDefault();const input=f.querySelector('input');if(!input.value.trim())return;
 ask(input.value);input.value='';input.blur();window.scrollTo(0,0);
});
document.querySelector('#theme').onclick=()=>document.body.classList.toggle('dark');
const modes=document.querySelectorAll('.switch button');
modes.forEach((button,index)=>button.onclick=()=>{
document.body.classList.toggle('compact',index===1);
modes.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
});
change('greeting');</script></html>`;
fs.writeFileSync('preview/claudy-dictate.html',html);
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
const p=await b.newPage({viewport:{width:896,height:1100},deviceScaleFactor:2,reducedMotion:'reduce'});
p.on('pageerror',console.error);
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/claudy-dictate.html').href);
await p.evaluate(()=>document.fonts.ready);
for(const width of [896,360]){
 await p.setViewportSize({width,height:1100});
 if((await p.locator('.voice').allTextContents()).some(t=>t.trim()!=='Диктовать'))throw Error('voice');
console.log(await p.locator('.iris .voice').evaluate(b=>getComputedStyle(b).backgroundColor));
let prev='';
 for(let i=0;i<30;i++){
 await p.locator('nav button').nth(Math.floor(i/6)).click();
 const results=await p.locator('h1').allTextContents();
 if(prev===results[0]||results[0]!==results[1])throw Error(results);
 prev=results[0];
 }
 await p.locator('input').first().fill('Когда созвон?');await p.locator('input').first().press('Enter');
 if(!(await p.locator('.response').first().innerText()).includes('14:00'))throw Error('meet');
 for(const period of ['morning','day','evening','night']){
 await p.selectOption('#period',period);
 console.log(period,await p.locator('h1').first().textContent());
}
await p.selectOption('#period','morning');
for(const n of [1,2,0])await p.locator('[data-task="'+n+'"]').first().click();
if(await p.locator('.mark[aria-pressed=true]').count()!==6)throw Error('progress');
await p.locator('#reset').click();await p.selectOption('#period','day');
await p.locator('[data-phrase=returning]').click();
if(width===896)await p.screenshot({path:dir+'dictate.png',fullPage:true});
 else await p.locator('#theme').click();
await p.locator('.switch button').last().click();
if(await p.locator('.voice span:visible').count()||(await p.locator('.voice:visible').first().boundingBox()).width!==44)throw Error('icon');
if(width===896)await p.screenshot({path:dir+'dictate-icon.png',fullPage:true});
await p.locator('.voice:visible').first().click();
await p.locator('.switch button').first().click();
if(!await p.locator('.voice span:visible').count())throw Error('label');
 console.log(width,await p.locator('.response:visible').first().innerText());
}
}finally{await b.close()}})()
