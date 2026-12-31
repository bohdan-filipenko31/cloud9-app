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
<div class="hero">${scene}<img width="121" height="121" src="${svg}"></div>
<h1>Доброе утро, Илья</h1>
<div class="info">Четверг, 14 мая · Осталось 3 дела</div>
<div class="voice">${i('wave')} Надиктовать планы</div>
<div class="folder"><div class="tab">${i('folder')} Новый сайт</div>
<div class="card">
<div class="line"><strong>Подготовить макеты</strong>${i('go')}</div>
<div class="meta">Сегодня в 11:30</div>
<div class="line actions"><div class="focus">${i('focus')}Фокус · 25 мин</div><div class="progress"><div>3 из 5 задач</div><div class="scale"><u></u><u></u><u></u><u></u><u></u></div></div></div>
</div></div>
<div class="line heading"><h2>Дальше сегодня</h2><span>Все дела ${i('arrow')}</span></div>
<div class="task"><em></em>Созвон с Богданом<time>14:00</time></div>
<div class="task"><em></em>Отправить смету<time>17:00</time></div>
<div class="recent">${i('chat')}<div><small>Продолжить чат</small>Идеи для лендинга</div>${i('arrow')}</div>
<div class="composer">${i('plus')}<span>Спросить Клауди…</span>${i('mic')}<b>${i('send')}</b></div>`;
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
</style><main><figure><figcaption>Светлая тема</figcaption><section>${screen}</section></figure><figure><figcaption>Тёмная тема</figcaption><section class="night">${screen}</section></figure></main></html>`;
fs.writeFileSync(dir+'index.html',html);
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
const p=await b.newPage({viewport:{width:896,height:972},deviceScaleFactor:2});
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/'+dir+'index.html').href);
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:dir+'Cloud9-Themes.png',fullPage:true});
await p.screenshot({path:dir+'check.png',scale:'css',fullPage:true});
for(const [idx,name] of ['light','dark'].entries())await p.locator('section').nth(idx).screenshot({path:dir+name+'.png'})
}finally{await b.close()}})()
