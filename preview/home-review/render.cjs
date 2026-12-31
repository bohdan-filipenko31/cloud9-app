const fs=require('node:fs'),{chromium}=require('playwright');
const dir='preview/home-review';
fs.mkdirSync(dir,{recursive:true});
const src=fs.readFileSync('app/studio.js','utf8');
const demo=`
const labels=['Собрать референсы','Подготовить макеты','Созвон с Богданом','Отправить смету'];
const at=new Date(2026,4,14,10).getTime();
S.notes=['Идеи для лендинга','План встречи','Книги на лето','Маршрут по Праге','Интервью','Референсы'].map((title,i)=>({id:'n'+i,text:title+'\\n'+(i?'':'Палитра, типографика, анимация'),updated:at-i*86400000,pinned:i===0}));
S.tasks=labels.map((title,i)=>({id:'t'+i,title,done:i===0,notes:['09:00','11:30','14:00','17:00'][i],updated:at-[7,0,1,6][i]*10000-5}));
S.projects=['Новый сайт','Летняя поездка'].map((title,i)=>({id:'p'+i,title,notes:i?'':'3 из 5 задач выполнены',updated:at-i*86400000-2,pinned:i===0}));
`;
const css="section{background:#faf9f3;padding-inline:22px}\nheader{margin-inline:-9px}\nmain{padding-top:16px}\n.flex,.event,.saved,.heading,.week,.pill,.foot,.quick{display:flex;align-items:center}\n.heading,.week,.foot{justify-content:space-between}\n.heading h2{margin:0;font-size:25px}\n.heading small{font-size:14px}\n.week{margin:24px 0 30px}\n.week div{width:42px;text-align:center;border-radius:22px;padding:10px 0 8px;font-size:17px}\n.week div small{font-size:12px;margin-bottom:6px}\n.week .selected{background:#25392f;color:white}\n.week .selected small{color:#d8f6ac}\n.week div:after{content:'';display:block;width:4px;height:4px;margin:6px auto 0;border-radius:100%}\n.week div:nth-child(2):after,.week div:nth-child(5):after{background:#8aa177}\n.week div.selected:after{background:#c5eb94}\n.date{font:400 37px/1.1 'Source Serif 4',Georgia;letter-spacing:-1.3px}\n.date small{font:400 14px 'Golos Text';letter-spacing:0;margin-bottom:6px}\n.pill{background:#e8e4f7;border-radius:30px;font-size:14px;gap:7px;padding:10px 14px}\n.pill svg,.saved svg{width:19px;height:19px}\n.event{height:63px;gap:13px;font-size:15px;position:relative}\n.event time{width:43px;font-size:14px;font-variant-numeric:tabular-nums;color:#5a645c}\n.event i{width:19px;height:19px;flex:none;border:1.5px solid #9fa79d;border-radius:50%;background:transparent}\n.event:not(.last) i:after{content:'';height:35px;border-left:1px solid #d5d9cd;position:absolute;top:46px}\n.event.done i{background:#dce7cd;border:0}\n.event.done span{color:#82897e;text-decoration:line-through}\n.event.next i{border:5px solid #b2d881;background:#273a29;box-shadow:0 0 0 4px #ebf2df}\n.event.next{font-weight:600}\n.events{margin:7px 0 16px}\n.progress{display:flex;gap:4px}\n.progress b{height:5px;width:19px;border-radius:6px;background:#dfe2d7}\n.progress b:first-child{background:#739659}\n.saved{gap:14px;padding:14px 0;font-size:15px;border-bottom:1px solid #e6e5dc}\n.saved span{flex:1}\n.saved small{font-size:13px}\n.saved i{height:36px;width:36px;border-radius:11px}\n.saved i.paper{background:#edece1}\n.saved:last-child{border:0}\n.quick{gap:8px;justify-content:center;margin-top:12px}\n.quick span{display:flex;gap:6px;align-items:center;font-size:13px;background:#efeee7;padding:9px 13px;border-radius:24px}\n.quick svg{width:16px;height:16px}\n#chat{margin:0 -4px 4px;box-shadow:0 4px 24px #3833210c,0 0 0 1px #34332c0a}\n.orbit{background:linear-gradient(180deg,#e1def9 0%,#ece9f8 21%,#faf9f3 44%);overflow:hidden}\n.orbit main{padding-top:0}\n.sky{height:145px;position:relative;display:grid;place-items:center}\n.sky .cloud{width:144px;z-index:1;transform:rotate(8deg)}\n.sky svg{width:390px;height:170px;position:absolute;stroke:none;fill:#9d8bd6}\n.intro{text-align:center}\n.intro h1{font-size:31px;letter-spacing:-1px;margin:8px 0}\n.intro p{font-size:15px;line-height:1.45;margin:6px 0 24px}\n.feature{background:#263b32;color:#fffef6;border-radius:24px;padding:19px 21px 18px;position:relative;overflow:hidden}\n.feature small{color:#d7e5d9;display:flex;align-items:center;gap:8px}\n.feature small svg{width:17px;height:17px}\n.feature h2{font-size:26px;margin:13px 0 3px}\n.feature .sub{color:#ced9cd;font-size:14px}\n.feature .foot{margin-top:22px}\n.feature .go{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:550;color:#243b2b;background:#cbeea1;padding:10px 15px;border-radius:25px}\n.feature .go svg{height:17px;width:17px}\n.feature .open{position:absolute;top:18px;right:18px;transform:rotate(45deg);width:19px}\n.orbit .heading{margin:28px 0 5px}\n.orbit .saved{padding:16px 0}\n.orbit .saved small{margin-top:2px}\n.orbit .saved i{border:1.5px solid #9ba496;border-radius:50%;width:19px;height:19px}\n.orbit .saved time{font-size:14px;color:#686e64}\n.orbit .quick{margin-top:19px}\n.orbit .quick span{background:none;color:#444d42;font-weight:500;gap:7px}\n.orbit .quick span+span{border-left:1px solid #dfded7;border-radius:0}\n";
const variants=`
 const style=document.createElement('style');style.textContent=${JSON.stringify(css)};root.append(style);
 const quick='<div class="quick"><span>'+icon('check')+' To-Do</span><span>'+icon('folder')+' Проекты</span><span>'+icon('notes')+' Заметки</span></div>';
 if(mode===1){
 $('main').innerHTML='<div class="heading"><div class="date"><small>Сегодня, четверг</small>14 мая</div><div class="pill">'+icon('focus')+'Фокус</div></div>'+
 '<div class="week">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((d,i)=>'<div class="'+(i===3?'selected':'')+'"><small>'+d+'</small>'+(11+i)+'</div>').join('')+'</div>'+
 '<div class="heading"><h2>План на день</h2><div class="flex" style="gap:10px"><small>1 из 4</small><div class="progress"><b></b><b></b><b></b><b></b></div></div></div>'+
 '<div class="events">'+S.tasks.map((t,i)=>'<div class="event '+['done','next','','last'][i]+'"><time>'+t.notes+'</time><i>'+(i?'':'✓')+'</i><span>'+t.title+'</span></div>').join('')+'</div>'+
 '<div class="heading" style="border-top:1px solid #dfded7;padding-top:20px;margin-bottom:4px"><h2>Закреплено</h2>'+icon('pin')+'</div>'+
 '<div class="saved"><i class="projects">'+icon('folder')+'</i><span>Новый сайт</span><small>3 из 5</small></div><div class="saved"><i class="paper">'+icon('notes')+'</i><span>Идеи для лендинга</span><small>14 мая</small></div>';
 }
 if(mode===2){
 page.classList.add('orbit');
 $('main').innerHTML='<div class="sky"><svg viewBox="0 0 390 170"><g transform="rotate(-13 195 85)" fill="none" stroke="#b6abd8" stroke-width="1"><ellipse cx="195" cy="85" rx="162" ry="38"/><ellipse cx="195" cy="85" rx="218" ry="57" opacity=".45"/></g><circle cx="60" cy="136" r="5" fill="#b9dd84"/><circle cx="330" cy="35" r="4"/><circle cx="122" cy="26" r="2"/><circle cx="300" cy="112" r="2"/><path d="M75 41q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10M312 76q0 7 6 7-6 0-6 7 0-7-6-7 6 0 6-7"/></svg>'+cloud+'</div>'+
 '<div class="intro"><h1>Доброе утро, Илья</h1><p>До созвона с Богданом есть время<br>поработать над макетами.</p></div>'+
 '<div class="feature"><small>'+icon('folder')+'Новый сайт</small>'+icon('send').replace("<svg ","<svg class=open ")+'<h2>Подготовить макеты</h2><div class="sub">Сегодня в 11:30</div><div class="foot"><div class="go">'+icon('focus')+'Фокус · 25 мин</div><small>К проекту →</small></div></div>'+
 '<div class="heading"><h2>Дальше сегодня</h2><small>Все дела →</small></div>'+
 '<div class="saved"><i></i><span>Созвон с Богданом</span><time>14:00</time></div><div class="saved"><i></i><span>Отправить смету</span><time>17:00</time></div>'+quick;
 $('#chat textarea').placeholder='Спросить Клауди…'
 }
`;
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
for(let i=0;i<3;i++){
 const page=await browser.newPage({viewport:{width:390,height:870},deviceScaleFactor:2,reducedMotion:'reduce'});
 page.on('pageerror',console.error);
 await page.route('**/studio.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('function ready(){','function ready(){'+demo).replace('document.fonts.ready.then(fitDraft);','{const mode='+i+';'+(i?variants:'')+'}document.fonts.ready.then(fitDraft);')}));
 await page.goto('http://127.0.0.1:5219/');
 await page.locator('.home-grid,.week,.sky').first().waitFor({timeout:3000});
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:dir+'/'+i+'.png'});
 await page.close()
}
const board=await browser.newPage({viewport:{width:1320,height:1010},deviceScaleFactor:2});
await board.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/home-review/index.html').href);
await board.screenshot({path:dir+'/Cloud9-home.png',fullPage:true});
await board.screenshot({path:dir+'/thumb.png',scale:'css',fullPage:true});
}finally{await browser.close()}
})()
