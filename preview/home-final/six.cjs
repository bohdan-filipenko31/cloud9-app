const fs=require('fs'),{chromium}=require('playwright');
const original=fs.readFileSync('preview/claudy-context.html','utf8');
const screen=original.split('<section>')[1].split('</section>')[0];
const names=['И · Лагуна','К · Пион','Л · Графит','Е · Шалфей','Ж · Ирис','З · Абрикос'];
const css=`
body{background:#e8e8ec;color:#292938}
main{gap:24px;padding:24px 0}
section{color:#242b24}
figure:nth-child(5) section{
background:radial-gradient(ellipse 96% 37% at 75% 0%,#d1cefb,transparent),linear-gradient(#deeafa,#f8f8ff 43%);
color:#242541;--accent:#403d81;--sub:#5e607c;--folder:#dcdffe;--line:#dedff0;--panel:#ebedf9;--bar:#fff;--planet:#8786ce;--glow:#c4deff;--dot:#729be2;--send:#b6b5ff}
figure:nth-child(6) section{
background:radial-gradient(ellipse 100% 34% at 23% 0%,#ffd1bc,transparent),linear-gradient(#ffebcc,#fffbf5 43%);
color:#392720;--accent:#733828;--sub:#76594c;--folder:#ffddc3;--line:#efded1;--panel:#f6ece1;--bar:#fffefa;--planet:#cf8b64;--glow:#ffd498;--dot:#ed885b;--send:#ffb085}
figure:not(:nth-child(4)) .folder,figure:not(:nth-child(4)) .composer b{color:inherit}
figure:not(:nth-child(4)) .voice svg{color:var(--glow)}
figure:not(:nth-child(4)) .composer b{background:var(--send)}
figure:not(:nth-child(4)) .sky>circle:last-of-type{fill:var(--dot)}
figure:nth-child(6) .sky>circle:first-of-type{fill:#df9c50}
figure:first-child section{
background:radial-gradient(ellipse 96% 35% at 15% 0%,#b1ebdf,transparent),linear-gradient(#d5f1fc,#f6fcfb 43%);
color:#12343d;--accent:#075363;--sub:#476975;--folder:#c6eee9;--line:#d5e8e7;--panel:#e5f2f4;--bar:#fff;--planet:#479ba2;--glow:#7ff1d6;--dot:#1eb7ac;--send:#71e0cb}
figure:nth-child(2) section{
background:radial-gradient(ellipse 100% 37% at 80% 0%,#edd5ee,transparent),linear-gradient(#ffcfd8,#fff9fa 43%);
color:#3f2030;--accent:#7d244b;--sub:#805569;--folder:#fad4df;--line:#efdae4;--panel:#f6eaf0;--bar:#fff;--planet:#c7779a;--glow:#ffbddb;--dot:#e4668e;--send:#ff9dbe}
figure:nth-child(3) section{
background:radial-gradient(ellipse 100% 35% at 20% 0%,#d1d5dd,transparent),linear-gradient(#e9ebef,#fcfcfc 43%);
color:#1e2025;--accent:#24252c;--sub:#595e69;--folder:#e2e4ea;--line:#dedfe3;--panel:#eef0f3;--bar:#fff;--planet:#888d9b;--glow:#dcfb69;--dot:#b5d633;--send:#d9f86b}
figure:nth-child(3) .sky>circle:first-of-type{fill:#626979}
@media(min-width:851px){main{display:grid;grid-template-columns:repeat(3,max-content);row-gap:36px}}
nav{flex-wrap:wrap}
@media(max-width:850px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,125px));padding-inline:6px}nav button,nav button:first-child{padding-inline:3px}}
figcaption:before{display:none}
figcaption{margin-bottom:14px}
nav{display:none}
@media(min-width:851px){section{zoom:min(1,calc((100vw - 96px)/1170px))}}
@media(max-width:850px){
nav{display:flex;justify-content:center;gap:4px;padding-top:14px}
nav button,nav button:first-child{background:transparent;color:inherit;margin:0;padding:10px;font-size:clamp(12px,3.55vw,15px)}
nav button[aria-pressed=true]{background:#fff;box-shadow:0 2px 6px #22213210}
figcaption{display:none}
body:not(.dark) main figure{display:none}
body:not(.dark) main figure.active{display:block}
main{padding:14px 0 28px}
}`;
const html=original.slice(0,original.indexOf('</style>')).replace('Cloud 9 · Главная','Cloud 9 · Светлые палитры')+css+
'</style><nav>'+names.map((name,i)=>'<button aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+
'</nav><main>'+names.map((name,i)=>'<figure class="'+(i?'':'active')+'"><figcaption>'+name+'</figcaption><section>'+screen+'</section></figure>').join('')+
'</main><div hidden><select id="period"></select><button id="reset"></button></div>'+
original.slice(original.indexOf('<script>')).replace(/document.querySelector\('#theme'\).onclick=.*;/,`
const choices=[...document.querySelectorAll('nav button')];
choices.forEach((b,i)=>b.onclick=()=>{
 choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
 document.querySelectorAll('figure').forEach((el,k)=>el.classList.toggle('active',i===k));
});`);
fs.writeFileSync('preview/claudy-six.html',html);
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try{
const p=await browser.newPage({viewport:{width:1270,height:950},deviceScaleFactor:1});
p.setDefaultTimeout(2500);
p.on('pageerror',e=>console.log(e.message.slice(0,120)));
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/claudy-six.html').href);
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:'preview/home-final/more-colors.png',clip:{x:0,y:0,width:1270,height:950}});
await p.screenshot({path:'preview/home-final/six.png',fullPage:true});
for(const width of [1270,900,390,320]){
await p.setViewportSize({width,height:950});
for(let i=0;i<6;i++){
if(width<851)await p.locator('nav button').nth(i).click();
await p.locator('figure').nth(i).locator('.hero').click();
if(new Set(await p.locator('h1').allTextContents()).size!==1)throw Error('sync');
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('width');
}
console.log(width,await p.locator('section:visible').count());
}
await p.locator('section:visible .mark').first().click();
console.log(await p.locator('.mark[aria-pressed=true]').count());
}finally{await browser.close()}})();
