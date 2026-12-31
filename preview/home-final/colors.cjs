const fs=require('fs'),{chromium}=require('playwright');
const original=fs.readFileSync('preview/claudy-context.html','utf8');
const screen=original.split('<section>')[1].split('</section>')[0];
const names=['Е · Шалфей','Ж · Ирис','З · Абрикос'];
const css=`
body{background:#e8e8ec;color:#292938}
main{gap:24px;padding:24px 0}
section{color:#242b24}
figure:nth-child(2) section{
background:radial-gradient(ellipse 96% 37% at 75% 0%,#d1cefb,transparent),linear-gradient(#deeafa,#f8f8ff 43%);
color:#242541;--accent:#403d81;--sub:#5e607c;--folder:#dcdffe;--line:#dedff0;--panel:#ebedf9;--bar:#fff;--planet:#8786ce;--glow:#c4deff;--dot:#729be2;--send:#b6b5ff}
figure:nth-child(3) section{
background:radial-gradient(ellipse 100% 34% at 23% 0%,#ffd1bc,transparent),linear-gradient(#ffebcc,#fffbf5 43%);
color:#392720;--accent:#733828;--sub:#76594c;--folder:#ffddc3;--line:#efded1;--panel:#f6ece1;--bar:#fffefa;--planet:#cf8b64;--glow:#ffd498;--dot:#ed885b;--send:#ffb085}
figure+figure .folder,figure+figure .composer b{color:inherit}
figure+figure .voice svg{color:var(--glow)}
figure+figure .composer b{background:var(--send)}
figure+figure .sky>circle:last-of-type{fill:var(--dot)}
figure:nth-child(3) .sky>circle:first-of-type{fill:#df9c50}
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
fs.writeFileSync('preview/claudy-colors.html',html);
(async()=>{
const browser=await chromium.launch({channel:'msedge'});
try{
const p=await browser.newPage({viewport:{width:1270,height:950},deviceScaleFactor:1});
p.setDefaultTimeout(2500);
p.on('pageerror',e=>console.log(e.message.slice(0,120)));
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/claudy-colors.html').href);
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:'preview/home-final/colors.png',fullPage:true});
for(const width of [1270,900,390,320]){
await p.setViewportSize({width,height:950});
for(let i=0;i<3;i++){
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
