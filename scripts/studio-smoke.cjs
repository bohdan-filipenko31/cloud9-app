const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});try{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'ru'});p.setDefaultTimeout(2500);p.on('pageerror',e=>{throw e});const click=s=>p.locator(s).first().click(),shot=async name=>process.env.STUDIO_SHOTS?p.screenshot({path:'preview/chat/'+name+'.png'}):null;await p.route('**/studio.css', async route=>{await new Promise(r=>setTimeout(r,350));await route.continue()});
await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:5173/');await p.waitForTimeout(500);
const composer=p.locator('#chat');
const assertSize=require('node:assert/strict');
for(const width of [320,390,430]){
 await p.setViewportSize({width,height:844});
 const box=await composer.boundingBox();
 assertSize.equal(box.height,58);
 assertSize.equal(box.width,width-38);
 await p.fill('#chat textarea','строка один\nстрока два\nстрока три');
 assertSize.ok((await composer.boundingBox()).height>58);
 await p.fill('#chat textarea','');
 assertSize.deepEqual(await composer.boundingBox(),box);
}
await p.setViewportSize({width:390,height:844});
await click('[data-act=menu]');assertSize.equal(await p.locator('.drawer-nav-group').count(),2);assertSize.deepEqual(await p.locator('.drawer-navigation h3').allTextContents(),['Организация','Для себя']);await click('[data-act=new-chat]');await shot('mvp-chat');await click('[data-example]');await click('#chat [type=submit]');await shot('mvp-project');
const assert=require('node:assert/strict'),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloud9.v1')));
assert.equal((await state()).tasks.length,2);
await click('[data-check]');await p.reload();assert((await state()).tasks[0].done);await click('[data-act=menu]');await click('[data-chat]');await p.waitForSelector('.bubble');
await click('[data-act=menu]');await click('[data-dest=home]');await p.fill('#chat textarea','Заметка: Список\nКупить кофе');await p.press('#chat textarea','Enter');
const session=await p.context().newCDPSession(p);
async function swipe(x,dx){for(let i=0;i<6;i++)await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+i*dx,y:410}]});await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(200)}
await swipe(320,-50);await shot('mvp-library');await p.waitForSelector('#list');await swipe(60,50);await p.waitForSelector('#chat');await swipe(60,50);await p.waitForSelector('.drawer[open]');await shot('studio-sidebar');
await click('[data-dest=tasks]');assert.equal(await p.locator('#list .row').count(),2);
await click('[data-act=menu]');await click('[data-dest=projects]');assert.equal(await p.locator('#list .row').count(),1);
await click('[data-act=menu]');await click('[data-dest=focus]');await click('[data-minutes="30"]');await shot('studio-focus');
await p.fill('#minutes','40');await click('[data-act=run]');await p.waitForTimeout(1100);
await click('[data-act=menu]');await click('[data-dest=home]');await p.waitForSelector('.ongoing');await p.reload();await click('.ongoing');
assert.match(await p.locator('.dial strong').innerText(),/^39:/);
await click('[data-act=run]');await click('[data-act=reset]');assert.equal(await p.locator('.dial strong').innerText(),'40:00');
await click('[data-act=menu]');await click('.drawer summary');await click('[data-act=recorder]');await p.waitForSelector('#clips');
assert.equal(await p.locator('[data-act=record]').count(),0);
await click('[data-act=menu]');await click('[data-dest=notes]');
await p.fill('section input[type=search]','кофе');await click('#list .row');await click('[data-act=edit]');await p.fill('#edit textarea','Купить кофе и молоко');await click('#edit button');
await click('[data-act=pin]');assert((await state()).notes[0].pinned);
await click('[data-act=ask]');await p.fill('#wiki input','Москва');await click('#wiki button');await p.waitForTimeout(100);await p.locator('#wiki button:enabled').waitFor({timeout:16000});
if(await p.locator('#results article').count())await shot('mvp-wiki');console.log('Live results',await p.locator('#results article').count());
if(process.env.STUDIO_LIVE){
 const result=p.locator('#results article').first();
 const extract=await result.locator('p').innerText();
 const url=await result.locator('a').getAttribute('href');
 await result.locator('button').click();
 const saved=(await state()).notes[0].text;
 assert(saved.includes(extract) && saved.includes(url));
}else{
await click('[data-act=close]');
await p.context().route('https://ru.wikipedia.org/**',r=>r.fulfill({json:{query:{pages:{1:{pageid:1,title:'Пример',extract:'Тестовый текст'}}}}}));
await click('[data-act=ask]');await p.fill('#wiki input','Пример');await click('#wiki button');await click('#results button');assert((await state()).notes[0].text.includes('Тестовый текст'));
}
await click('[data-act=back]');
await click('[data-act=menu]');await click('[data-act=new-chat]');
await p.fill('#chat textarea','Задача: Тест');await p.press('#chat textarea','Enter');
await p.locator('section .row').last().click();await click('[data-act=trash]');await click('[data-act=confirmTrash]');
assert.equal((await state()).tasks.length,2);
await p.evaluate(()=>{let s=JSON.parse(localStorage.getItem('cloud9.v1'));s.notes[0].html='<p><b>Список</b></p>';localStorage.setItem('cloud9.v1',JSON.stringify(s))});
await p.reload();await click('[data-act=menu]');await click('[data-act=bin]');await click('[data-restore]');
assert.equal((await state()).tasks.length,3);
await click('i.notes');await click('[data-act=edit]');await p.waitForSelector('#view .note-ed b');
assert.equal(await p.locator('#dock').isVisible(),false);
await p.fill('#view .note-title','Новый заголовок');await click('#topbar [data-a=back]');
await p.waitForSelector('[data-act=ask]');
assert((await state()).notes[0].html.includes('<b>Список</b>'));
assert((await state()).notes[0].text.startsWith('Новый заголовок'));
await p.goto(new URL('?classic',p.url()).href);
await p.waitForSelector('#chat');assert.equal(await p.locator('#phone').isVisible(),false);
console.log('PASS');
}finally{await b.close()}})()
