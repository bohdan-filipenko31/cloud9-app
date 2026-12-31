const fs=require('node:fs'),{chromium}=require('playwright');
const dir='preview/menu-review';
fs.mkdirSync(dir,{recursive:true});
const src=fs.readFileSync('app/studio.js','utf8');
const demo=`
const topics=['Интервью с клиентом','Маршрут по Праге','Идеи для лендинга','План на январь'];
S.studioChat=topics.map((text,i)=>({text,chatId:'test'+i}));
S.notes=Array.from({length:18},(_,i)=>({id:'n'+i,text:'Встреча '+i,pinned:i<3}));
S.tasks=Array.from({length:7},(_,i)=>({id:'t'+i,title:'Задача '+i}));
S.projects=Array.from({length:4},(_,i)=>({id:'p'+i,title:'Проект '+i}));
`;
const css=`
.drawer.alt[open]{color:#252b24;background:#fbfaf5;width:338px;padding:24px 23px 20px;display:flex;flex-direction:column;border-radius:0 24px 24px 0}
.alt .brandline,.alt .entry,.alt .topic,.alt .heading,.alt .foot{display:flex;align-items:center}
.alt .brandline{height:52px;gap:12px;margin:0 0 24px}
.alt .brandline b{font:400 27px "Source Serif 4",Georgia;letter-spacing:-1px;flex:1}
.alt .brandline img{width:44px}
.alt .entry{height:48px;gap:16px;padding:0 10px;font-size:16px;font-weight:450}
.alt .entry svg,.alt .foot svg{width:20px;height:20px;stroke-width:1.55}
.alt .entry small{margin-left:auto;font-size:14px;color:#777c72;font-variant-numeric:tabular-nums}
.alt .selected{background:#e5efda;border-radius:12px;font-weight:600;color:#30462d}
.alt .heading{font:400 23px "Source Serif 4",Georgia;letter-spacing:-.7px;justify-content:space-between;margin:22px 0 10px;padding:16px 6px 0;border-top:1px solid #dfdfd5}
.alt .heading span{font:500 14px "Golos Text";display:flex;align-items:center;gap:5px;letter-spacing:0}
.alt .heading svg{width:17px}
.alt .topic{font-size:15px;gap:13px;height:43px;padding:0 9px}
.alt .topic svg{color:#798074;width:17px;height:17px}
.alt .foot{gap:16px;font-size:14px;color:#5f685a;padding:0 10px;height:44px}
.alt .footer{margin-top:auto;border-top:1px solid #deded5;padding-top:10px}
.drawer.rail[open]{background:#faf9f2;width:348px;padding:0;border-radius:0 24px 24px 0;display:grid;grid-template-columns:87px 1fr}
.rail .strip{background:#28372f;color:#f9f8ee;padding:29px 6px 21px;display:flex;flex-direction:column;align-items:center;gap:8px}
.rail .strip img{width:56px;height:56px;margin:0 0 17px}
.rail .shortcut{display:grid;justify-items:center;align-content:center;gap:7px;width:100%;height:69px;font-size:11.5px;font-weight:450}
.rail .shortcut.on{border-radius:16px;background:#d6eeb1;color:#23372b;font-weight:550}
.rail .shortcut:last-child{margin-top:auto}
.rail .panel{padding:33px 17px 24px;display:flex;flex-direction:column;min-width:0}
.rail .cap{display:flex;align-items:center;gap:13px}
.rail .cap b{font:400 30px "Source Serif 4",Georgia;letter-spacing:-.9px;flex:1}
.rail .cap svg{width:20px}
.rail .compose{display:flex;align-items:center;justify-content:center;gap:8px;background:#e4defb;border-radius:14px;height:46px;font-size:15px;font-weight:550;margin:24px 0 5px}
.rail .label{font-weight:500;color:#71796e;font-size:13px;margin:28px 0 5px}
.rail .thread{padding:15px 0;border-bottom:1px solid #e6e5db;font-size:15px;font-weight:550}
.rail .thread small{display:block;color:#73796e;font-size:13px;margin:4px 0 0;font-weight:400}
.rail .storage{margin-top:auto;display:flex;align-items:center;gap:9px;color:#677064;font-size:14px}
.rail .storage svg{width:18px}
`;
const variants=`
 const style=document.createElement('style');style.textContent=${JSON.stringify(css)};root.append(style);
 icons.storage='M6 17a4 4 0 0 1-1-8 7 7 0 0 1 13-1 5 5 0 0 1 0 10M12 21V10m-4 4 4-4 4 4';
 const sections=[['home','Главная'],['notes','Заметки',18],['check','To-Do',7],['folder','Проекты',4],['focus','Фокус'],['pin','Избранное',3]];
 const chats=conversations();
 const block=(key,label,count)=>'<div class="entry '+(key==='home'?'selected':'')+'">'+icon(key)+label+(count?'<small>'+count+'</small>':'')+'</div>';
 if(mode===1){
 sheet.className='drawer alt';
 sheet.innerHTML='<div class="brandline">'+cloud+'<b>Cloud 9</b>'+icon('search')+icon('close')+'</div><div>'+sections.map(a=>block(...a)).join('')+'</div><div class="heading">Чаты<span>'+icon('plus')+' Новый чат</span></div><div>'+chats.map(c=>'<div class="topic">'+icon('chat')+c.title+'</div>').join('')+'</div><div class="footer"><div class="foot">'+icon('bin')+'Корзина</div><div class="foot">'+icon('storage')+'Резервные копии</div></div>';
 }
 if(mode===2){
 const sub=['Три приоритета на неделю','Обсудить с Богданом','Сохранить список мест','Вопросы к созвону'];
 sheet.className='drawer rail';
 sheet.innerHTML='<div class="strip">'+cloud+[...sections,['bin','Корзина']].map(([key,label])=>'<div class="shortcut '+(key==='home'?'on':'')+'">'+icon(key)+label+'</div>').join('')+'</div><div class="panel"><div class="cap"><b>Чаты</b>'+icon('search')+icon('close')+'</div><div class="compose">'+icon('plus')+'Новый чат</div>'+chats.map((c,i)=>(i===0?'<div class="label">Сегодня</div>':i===2?'<div class="label">На этой неделе</div>':'')+'<div class="thread">'+c.title+'<small>'+sub[i]+'</small></div>').join('')+'<div class="storage">'+icon('storage')+'Резервные копии</div></div>';
 }
`;
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
for(let i=0;i<3;i++){
 const page=await browser.newPage({viewport:{width:390,height:870},deviceScaleFactor:2,reducedMotion:'reduce'});
 page.on('pageerror',console.error);
 await page.route('**/studio.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('function ready(){','function ready(){'+demo).replace('sheet.showModal();tick();','const mode='+i+';'+variants+'sheet.showModal();tick();')}));
 await page.goto('http://127.0.0.1:5219/');
 await page.getByRole('button',{name:'Меню'}).click({timeout:4000});
 await page.locator('dialog').evaluate(el=>el.querySelector('button')?.blur());
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:dir+'/'+i+'.png'});
 await page.close()
}
const board=await browser.newPage({viewport:{width:1320,height:1010},deviceScaleFactor:2});
await board.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/menu-review/index.html').href);
await board.screenshot({path:dir+'/Cloud9-menu.png',fullPage:true});
await board.screenshot({path:dir+'/thumb.png',scale:'css',fullPage:true});
}finally{await browser.close()}
})()
