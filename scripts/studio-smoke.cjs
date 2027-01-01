const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});try{const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'ru'});p.setDefaultTimeout(2500);p.on('pageerror',e=>{throw e});const click=s=>p.locator(s).first().click(),shot=async name=>process.env.STUDIO_SHOTS?p.screenshot({path:'preview/chat/'+name+'.png'}):null;await p.route('**/studio.css', async route=>{await new Promise(r=>setTimeout(r,350));await route.continue()});
p.setDefaultNavigationTimeout(30000);
await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:5173/');await p.waitForTimeout(500);
const assertSize=require('node:assert/strict');
const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloud9.v1')));
const editor=p.frameLocator('iframe[title="Настройка маскота"]');
await editor.getByText('Настрой маскота').waitFor({timeout:10000});
await editor.locator('.rename input').fill('Нова');
await editor.getByText('Цвет',{exact:true}).first().click();
await editor.getByRole('button',{name:'Мята'}).click();
await editor.locator('.save').click();
await p.waitForSelector('.dashboard');await shot('home-empty');
await click('.first-task');await p.waitForSelector('#edit');await click('dialog [data-act=close]');
// Exercise the speech UI without sending audio to a recognition provider.
await p.evaluate(()=>{
 window.SpeechRecognition=class {
  start(){}
  stop(){this.onresult({results:[[{transcript:'Тест диктовки'}]]});this.onend()}
  abort(){this.onend()}
 };
 const capture=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=async opts=>{
  const stream=await capture(opts);window.testTrack=stream.getAudioTracks()[0];return stream;
 };
});
await click('.dictate');await click('[data-act=listen]');
await p.waitForFunction(()=>window.testTrack?.readyState==='live');
await p.locator('.soundwave path[d*="L4 "]').waitFor({state:'attached'});
assertSize.ok((await p.locator('.soundwave path').getAttribute('d')).length>30);
await click('.dictate');
assertSize.equal(await p.evaluate(()=>window.testTrack.readyState),'ended');
assertSize.equal(await p.locator('#chat textarea').inputValue(),'Тест диктовки');
await p.fill('#chat textarea','');
const assistant=(await stored()).assistant;
assertSize.equal(assistant.name,'Нова');
assertSize.equal(assistant.orbit.profile.color,1);
assertSize.match(assistant.orbit.portrait,/^data:image\/png/);
assertSize.match(await p.locator('.home-date').innerText(),/Нова/);
await p.reload();await p.waitForSelector('.dashboard');
assertSize.equal(await p.locator('iframe[title="Настройка маскота"]').count(),0);
assertSize.equal(await p.locator('.home-screen header h2').innerText(),'Нова');
assertSize.match(await p.locator('.home-date').innerText(),/Нова/);
await click('[data-act=menu]');assertSize.equal(await p.locator('[data-studio-theme]').count(),0);await click('[data-act=studio-settings]');await click('[data-studio-theme=dark]');
assertSize.equal((await stored()).theme,'dark');
assertSize.equal(await p.locator('[data-studio-theme=dark]').getAttribute('aria-pressed'),'true');
await p.reload();await p.waitForSelector('.dashboard');
assertSize.equal(await p.locator('.studio-stage>section').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(29, 30, 43)');
await click('[data-act=menu]');await click('[data-act=studio-settings]');await click('[data-studio-theme=system]');assertSize.equal((await stored()).theme,'system');await click('[data-studio-theme=light]');
assertSize.equal((await stored()).theme,'light');
await click('[data-act=close]');await p.locator('.studio-settings').waitFor({state:'hidden'});
assertSize.equal(await p.locator('.studio-stage>section').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(248, 248, 255)');
assertSize.equal(await p.locator('.dashboard [data-act=assistant-settings]').count(),0);
await click('[data-act=menu]');await click('[data-act=studio-settings]');await click('.studio-settings [data-act=assistant-settings]');
await editor.locator('.exit').waitFor({timeout:10000});
assertSize.equal(await editor.locator('.rename input').inputValue(),'Нова');
await editor.locator('.rename input').fill('Пикси');
await editor.locator('.exit').click();
await p.locator('dialog[open] iframe[title="Настройка маскота"]').waitFor({state:'detached'});
assertSize.equal((await stored()).assistant.name,'Нова');
await click('.studio-settings [data-act=close]');await p.locator('.studio-settings').waitFor({state:'hidden'});
const composer=p.locator('#chat');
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
await click('[data-act=menu]');assertSize.equal(await p.locator('.drawer-nav-group').count(),1);assertSize.equal(await p.locator('.drawer-navigation h3').count(),0);await click('.drawer [data-act=new-chat]');assertSize.equal(await p.locator('.chat-title').count(),0);assertSize.equal(await p.locator('[data-act=chat-menu]').count(),1);assertSize.match(await p.locator('.welcome h1').innerText(),/Нова/);await shot('mvp-chat');await click('[data-example]');await click('#chat [type=submit]');await shot('mvp-project');
const assert=require('node:assert/strict'),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cloud9.v1')));
assert.equal((await state()).tasks.length,2);
await click('[data-check]');await p.reload();await p.waitForSelector('.dashboard');await shot('home-project');assert((await state()).tasks[0].done);assert.equal(await p.locator('.home-screen header h2').innerText(),'Нова');await click('[data-act=menu]');await click('.drawer [data-chat]');await p.waitForSelector('.bubble');
await click('[data-act=chat-menu]');assert.deepEqual((await p.locator('.chat-menu button').allInnerTexts()).map(x=>x.trim()),['Поделиться','Закрепить чат','Добавить в проект','Найти в чате','Добавить на главный экран','Удалить']);
await click('[data-act=chat-pin]');assert(Object.values((await state()).studioChats)[0].pinned);
await click('[data-act=chat-menu]');await click('[data-act=chat-project]');await click('[data-chat-project]');assert.equal(Object.values((await state()).studioChats)[0].projectId,(await state()).projects[0].id);
await click('[data-act=chat-menu]');await click('[data-act=chat-find]');await p.fill('#chat-find','макеты');assert(await p.locator('main mark').count()>0);await click('[data-act=find-close]');assert.equal(await p.locator('main mark').count(),0);
await click('[data-act=chat-menu]');await click('[data-act=chat-delete]');assert.equal((await state()).studioChat.length,0);assert.equal((await state()).tasks.length,2);
await click('[role=status] button:visible');assert.equal((await state()).studioChat.length,1);await p.waitForSelector('.bubble');
await click('[data-act=menu]');await click('.drawer [data-dest=home]');await p.fill('#chat textarea','Заметка: Список\nКупить кофе');await p.press('#chat textarea','Enter');
const session=await p.context().newCDPSession(p);
async function swipe(x,dx){for(let i=0;i<6;i++)await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+i*dx,y:410}]});await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(200)}
await swipe(320,-50);await shot('mvp-library');await p.waitForSelector('#list');await swipe(10,55);await p.waitForSelector('.drawer[open]');await shot('studio-sidebar');
await click('.drawer [data-dest=tasks]');await p.waitForSelector('.todo-screen');
assert.match(await p.locator('.todo-say strong').innerText(),/Нова/);
await click('[data-todo=options]');await click('[data-todo=all]');
assert.equal(await p.locator('#list .row').count(),2);
await click('[data-act=day]');await click('[data-todo=next]');
await p.fill('#quick-todo input','Проверить To-Do');await p.press('#quick-todo input','Enter');
const added=(await state()).tasks.find(x=>x.title==='Проверить To-Do');
assert(added?.when);assert.equal(added.duration,30);
const testRow='.todo-row[data-item="'+added.id+'"]';
await click(testRow+' .todo-title');await p.fill('[name=start]','10:15');await p.fill('[name=step]','Подзадача');
await p.selectOption('[name=priority]','2');await click('.todo-dialog .green');
const changed=(await state()).tasks.find(x=>x.id===added.id);
assert.equal(changed.start,615);assert.equal(changed.priority,2);
assert.equal(changed.checklist[0].text,'Подзадача');
await click(testRow+' .todo-check');assert((await state()).tasks.find(x=>x.id===added.id).done);
await click('[role=status] button:visible');assert(!(await state()).tasks.find(x=>x.id===added.id).done);
await click(testRow+' [data-todo=actions]');await click('[data-todo=remove]');
assert.equal((await state()).tasks.length,2);
await click('[data-act=menu]');await click('.drawer [data-dest=projects]');assert.equal(await p.locator('#list .row').count(),1);
await click('[data-act=menu]');assert.equal(await p.locator('.drawer [data-act=bin],.drawer details').count(),0);await click('[data-act=studio-settings]');
await click('[data-act=studio-language]');assert.equal(await p.locator('[data-language]').count(),6);assert.equal(await p.locator('[data-language=ru]').getAttribute('aria-pressed'),'true');
await click('[data-language=de]');assert.equal(await p.locator('.studio-language h2').innerText(),'Sprache');assert.equal((await state()).lang,'de');assert.equal(await p.locator('section header h2').innerText(),'Projekte');
await click('[data-language=ru]');assert.equal(await p.locator('.studio-language h2').innerText(),'Язык');await click('.studio-language [data-act=studio-settings]');
await click('[data-act=studio-data]');await click('[data-act=recorder]');await p.waitForSelector('#clips');
assert.equal(await p.locator('[data-act=record]').count(),0);
await click('[data-act=menu]');await click('.drawer [data-dest=notes]');
assert.equal(await p.locator('header [data-act=new]').count(),0);assert.equal(await p.locator('.notes-grid').getAttribute('data-view'),'blocks');
assert.equal(await p.locator('.bookmark-page b').innerText(),'Список');
assert.equal(await p.locator('.bookmark-page em').innerText(),'Купить кофе');
await click('.bookmark-page');await p.waitForSelector('#view .note-ed');await click('#topbar [data-a=back]');
await click('[data-act=notes-view]');assert.deepEqual((await p.locator('.view-menu button').allInnerTexts()).map(x=>x.trim()),['Лента','Доска','Строка']);await click('[data-notes-view=lines]');
assert.equal((await state()).notesView,'lines');assert.equal(await p.locator('.notes-grid').getAttribute('data-view'),'lines');await shot('notes-lines');
async function pull(dx){const b=await p.locator('.note-face').first().boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;for(let i=0;i<6;i++)await session.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+i*dx,y}]});await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(500)}
await p.waitForTimeout(500);await pull(25);assert.equal((await state()).notes.filter(n=>n.pinned).length,1);await pull(25);assert.equal((await state()).notes.filter(n=>n.pinned).length,0);
await click('[data-act=notes-view]');await click('[data-notes-view=cards]');await p.waitForTimeout(500);
await pull(25);assert.equal((await state()).notes.filter(n=>n.pinned).length,1);assert.equal(await p.locator('.note-pin').first().getAttribute('aria-pressed'),'true');
await pull(25);assert.equal((await state()).notes.filter(n=>n.pinned).length,0);
await pull(-25);await click('[data-note-paper=green]');assert.equal((await state()).notes.filter(n=>n.bg==='green').length,1);await shot('notes-cards');
{const count=(await state()).notes.length;await click('[data-note-bin]');assert.equal((await state()).notes.length,count-1);await click('[role=status] button:visible');assert.equal((await state()).notes.length,count)}
await click('[data-act=notes-view]');await click('[data-notes-view=blocks]');
assert.equal(await p.locator('.note-body').first().innerText(),'Купить кофе');
await click('.note-pin');await click('[data-act=filter-pins]');
assert.match(await p.locator('.note-group').first().innerText(),/Закреплённые/);
await click('.note-pin');assert.equal(await p.locator('.note').count(),0);
await click('[data-act=filter-pins]');
await p.fill('section input[type=search]','кофе');await click('#list .note');await click('[data-act=edit]');await p.fill('#edit textarea','Купить кофе и молоко');await click('#edit button');
assert.equal(await p.locator('[data-act=pin],[data-act=focus]').count(),0);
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
await click('[data-act=menu]');await click('.drawer [data-act=new-chat]');
await p.fill('#chat textarea','Задача: Тест');await p.press('#chat textarea','Enter');
await p.locator('section .row').last().click();await click('[data-act=trash]');await click('[data-act=confirmTrash]');
assert.equal((await state()).tasks.length,2);
await p.evaluate(()=>{let s=JSON.parse(localStorage.getItem('cloud9.v1'));s.notes[0].html='<p><b>Список</b></p>';localStorage.setItem('cloud9.v1',JSON.stringify(s))});
await p.reload();await click('[data-act=menu]');await click('[data-act=studio-settings]');await click('[data-act=studio-data]');await click('[data-act=bin]');await click('[data-restore]');
assert.equal((await state()).tasks.length,3);
await click('i.notes');await click('[data-act=edit]');await p.waitForSelector('#view .note-ed b');
assert.equal(await p.locator('#dock').isVisible(),false);
await p.fill('#view .note-title','Новый заголовок');await click('#topbar [data-a=back]');
await p.waitForSelector('[data-act=ask]');
assert((await state()).notes[0].html.includes('<b>Список</b>'));
assert((await state()).notes[0].text.startsWith('Новый заголовок'));
await p.reload();await click('[data-act=menu]');await click('.drawer [data-dest=notes]');
const noteCount=(await state()).notes.length;
await click('.note-new');await click('#topbar [data-a=back]');
assert.equal((await state()).notes.length,noteCount);
await click('.note-new');await p.fill('#view .note-title','Новая запись');
await p.locator('#view .note-ed').fill('Отрывок из текста');await click('#topbar [data-a=back]');
assert.equal(await p.locator('.bookmark-page em').innerText(),'Отрывок из текста');
await click('.bookmark-mascot');assert.equal(await p.locator('.bookmark-page b').innerText(),'Новый заголовок');
await click('.bookmark-page');assert.equal(await p.locator('#view .note-title').inputValue(),'Новый заголовок');
await click('#topbar [data-a=back]');
// The card's open button must not intercept taps on a checklist item.
await p.evaluate(()=>{
 const state=JSON.parse(localStorage.getItem('cloud9.v1'));
 state.notes.at(-1).html='<ul class="chk"><li>Проверить список</li></ul>';
 localStorage.setItem('cloud9.v1',JSON.stringify(state));
});
await p.reload();await click('[data-act=menu]');await click('.drawer [data-dest=notes]');
await click('.note-check');
assert.equal(await p.locator('.note-check').first().getAttribute('aria-pressed'),'true');
assert.match((await state()).notes.at(-1).html,/class="done"/);
await p.goto(new URL('?classic',p.url()).href);
await p.waitForSelector('#chat');assert.equal(await p.locator('#phone').isVisible(),false);
console.log('PASS');
}finally{await b.close()}})()
