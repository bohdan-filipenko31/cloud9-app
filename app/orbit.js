// The mascot editor. It lives in a frame: studio.js opens it, tells it where the small mascot is, and gets the result back.
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang='en';
const w=(key,...args)=>wordIn(lang,key,...args);
// names: what the choices of a tab are called, a list in lang.js
const tabs=[['shape','obShapes'],['color','obColours'],['face','obFaces'],['hat','obHats'],['item','obItems'],['extra','obExtras']]
 .map(([key,names])=>({key,names,size:WORDS[names][0].length}));
const icons={
 shuffle:'M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-4-4 4 4-4 4',
 edit:'M5 15L17 3l4 4L9 19l-5 1z M14 6l4 4',
 back:'M20 12H4M11 5l-7 7 7 7',
 front:'M3 10a9 9 0 1 1 2 8M3 4v6h6M10 11v2m4-2v2',
 shape:'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10',
 color:'M12 3C0 3 0 21 11 21Q14 21 13 18T16 15C24 15 23 3 12 3ZM7 11h.5M10 7h.5M15 7h.5M18 10h.5',
 face:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9v1M16 9v1M8 14q4 5 8 0',
 hat:'M5 15Q4 4 12 4T19 15M3 15h18v5H3zM12 4V2',
 item:'M4 20l10-10M16 2q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6M5 3v5M2.5 5.5h5M19 16v5M16.5 18.5h5',
 extra:'M2 12a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M13 12a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M11 12h2M2 12l2-7M22 12l-2-7',
};
const icon=k=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`;
const a={shape:1,color:0,face:0,hat:2,item:2,extra:7,name:''};
let tab=tabs[2];

/* ---- Work in the background: one job at a time, the most needed first ---- */
const HERO=0,SEEN=1,LATER=2;
const canDrawApart=(()=>{try{return !!new OffscreenCanvas(1,1).getContext('2d')}catch{return false}})();
let worker,queue=[],current;
try{
 worker=new Worker('orbit-shapes.js');
 worker.onmessage=({data})=>data?.failed?runHere(current):finish(data);
 worker.onerror=()=>{worker=null;if(current)runHere(current)};
}catch{}
function ask(job,level){
 return new Promise(done=>{Object.assign(job,{level,done});queue.push(job);next()});
}
function next(){
 if(current||!queue.length)return;
 current=queue.reduce((best,job)=>job.level<best.level?job:best);
 queue=queue.filter(job=>job!==current);
 const {level,done,...data}=current;
 if(worker&&(canDrawApart||data.type!=='solid'))worker.postMessage(data);
 else runHere(current);
}
function runHere(job){setTimeout(async()=>{let made=null;try{made=await jobs[job.type](job)}catch(e){console.warn(e)}finish(made)})} // a pause between jobs keeps taps working
function finish(result){
 const {done}=current;current=null;
 done(result);next();
}

/* ---- Small pictures ---- */
const pictures=new Map();
function picture(job,level){
 const key=JSON.stringify(job);
 let entry=pictures.get(key);
 if(!entry){
  entry={job,html:''};
  entry.ready=ask(job,level).then(({blob,box:[x,y,w,h]})=>entry.html=`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${URL.createObjectURL(blob)}"/>`);
  pictures.set(key,entry);
 }else if(level<job.level||level<entry.job.level)entry.job.level=level;
 return entry;
}
// Bodies of a colour that is no longer chosen are not worth drawing ahead
function forgetOldColours(){
 queue=queue.filter(job=>{
  const keep=job.type!=='solid'||job.color===a.color;
  if(!keep)for(const [key,entry] of pictures)if(entry.job===job)pictures.delete(key);
  return keep;
 });
}
const draw=(d,w,fill='none')=>`<path d="${d}" stroke-width="${w}" fill="${fill}"/>`;
const round=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="none"/>`;
const pair=s=>s+`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const eye=x=>round(x,101.2,7.5,10.6,'#ffffff70')+round(x,100,7.4,10.4,'url(#obsidian)')+round(x-2.2,95.7,2.45,2.45,'#fff')+round(x+2,103,1,1,'#968dca');
const eyes=eye(78)+eye(122),smile=draw('M91 111Q100 123 109 111',3.8);
const faces=[
 eyes+smile,
 pair(draw('M71 101Q78 88 85 101',4.2))+draw('M89 109Q100 112 111 109Q111 125 100 125Q89 125 89 109Z',1,ink)+draw('M93 120Q100 115 107 120Q100 128 93 120Z',0,'#fa879e'),
 eye(78)+draw('M115 101Q121 94 130 99',4)+draw('M92 112Q103 121 110 108',3.8),
 pair(draw('M71 84Q77 79 84 83',2.7))+eyes+round(100,116,6,7,ink),
 pair(draw('M70 98Q78 107 86 98',4))+draw('M95 113Q100 117 105 113',3.3),
 eyes+draw('M70 85Q78 78 85 84M115 87L130 85',3.2)+draw('M93 112Q107 120 114 106',3.8),
];
const sideways=Math.sin(TURN);
function portraitOf({shape:s,face},body,{behind='',onFace='',over='',mini=true}={}){
 const floor=[183,184,184,184,170,186,184,178,170,165,155,183][s];
 return `<svg class="pet" aria-hidden="true" viewBox="${mini?'-18 -20 248 234':'-25 -14 260 219'}" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none">${behind}
 ${round(113,floor+2,82,13,'url(#shadow)')}${round(106,floor,46,6,'url(#shadow)')}${body}
 <g transform="translate(${Math.round(sideways*depth[s]*.76)} ${s===2?18:s===10?11:6})">
 ${pair(round(70,113,13,6,'url(#cheek)')+round(67,110,1.3,1.3,'#ffffffbf')+round(71,112,1,1,'#ffffffb0'))}${faces[face]}${onFace}</g>${over}</svg>`;
}
// Without WebGL 2 the big mascot is a drawing too: the pictures of the buttons lie on it, pictures.json knows where
let places;
async function flatMascot(o){
 const {shape:s,color,hat,item,extra}=o;
 places??=await(await fetch('wear/pictures.json')).json();
 const put=(name,x,y,wide=1)=>{
  if(!places[name])return '';
  const [left,top,width,height,file=name]=places[name];
  return `<image x="${left*wide+x}" y="${top+y}" width="${width*wide}" height="${height}" preserveAspectRatio="none" href="wear/${file}.webp"/>`;
 };
 const body=await picture({type:'solid',shape:s,color,worn:{cap:!!hat&&hat!==6,item:!!item,scarf:extra===2}},HERO).ready;
 const far=bodyOf(s),ball=bodyOf(0),girth=b=>b.reach(Math.PI/2,b.neck);
 // The scarf and the cape go round the body: they are as wide as it is. What goes round it lies behind it, and its front over it
 const around=extra===2||extra===5,wide=around?girth(far)/girth(ball):1,low=around?far.neck-ball.neck:far.eyeY-ball.eyeY;
 // The glasses, the bow tie and the blush go with the drawn face, which looks a little less to the side than the pictures
 const x=100+([1,3,6].includes(extra)?sideways*(depth[s]-depth[0])*.76+(extra===6?3:8):0),y=100+low,name='extra-'+extra;
 const whole=put(name,x,y,wide),front=put(name+'-front',x,y,wide),behind=extra===4||!!front;
 const over=(behind?front:whole)+put('hat-'+hat,100,100+far.top-ball.top)+put('item-'+item,100+far.paw[0]-ball.paw[0],100);
 return portraitOf(o,body,{behind:behind&&extra!==1?whole:'',over,mini:false});
}

/* ---- The row of choices ---- */
const WORN=['hat','item','extra'];
// A choice is a picture that is drawn now, or one that lies ready in wear/
function thumb(key,i,level){
 if(WORN.includes(key))return {ready:true,html:()=>`<img src="wear/${key}-${i}.webp" alt="" width="76" height="70">`};
 const look={...a,[key]:i},entry=picture({type:'solid',shape:look.shape,color:a.color,small:true},level);
 return {ready:entry.html,entry,html:()=>portraitOf(look,entry.html)};
}
function drawStrip(){
 const {key,names}=tab,strip=$('.strip');
 all('.row button').forEach((el,i)=>el.setAttribute('aria-pressed',String(tabs[i]===tab)));
 $('.bar strong').textContent=w('obHeadings')[tabs.indexOf(tab)];
 strip.innerHTML=w(names).map((label,i)=>`<button aria-pressed="${i===a[key]}"><div class="thumb">${key==='color'?`<i style="background:${palettes[i][0]}"></i>`:!i&&WORN.includes(key)?'⊘':''}</div><span>${label}</span></button>`).join('');
 [...strip.children].forEach((cell,i)=>{
  cell.onclick=()=>choose(i,cell);
  if(key==='color'||!i&&WORN.includes(key))return;
  const {ready,entry,html}=thumb(key,i,SEEN),box=cell.firstChild;
  if(ready)box.innerHTML=html();
  else entry.ready.then(()=>{if(cell.isConnected){box.innerHTML=html();box.classList.add('came')}});
 });
 showLabel();showChosen();
}
const showLabel=()=>{$('.bar small').textContent=w(tab.names)[a[tab.key]]};
const showChosen=()=>{roller.stop();$('.strip').scrollLeft=Math.max(0,a[tab.key]*101-102)};
function choose(i,cell){
 if(a[tab.key]===i)return;
 a[tab.key]=i;
 for(const other of $('.strip').children)other.setAttribute('aria-pressed',String(other===cell));
 cell.scrollIntoView({block:'nearest',inline:'nearest',behavior:calm?'auto':'smooth'});
 forgetOldColours();showLabel();dress();
}
// A finger rolls the row by itself; a mouse pulls it the same way. Let go, it rolls on and stops exactly at a choice
const roller=(strip=>{
 const STEP=101,settled=()=>{roll=0;strip.classList.remove('rolling')};
 let roll=0,hand=null,pulled=false;
 function stop(){cancelAnimationFrame(roll);settled()}
 function rollOn(speed){
  const from=strip.scrollLeft,end=strip.scrollWidth-strip.clientWidth;
  const to=Math.max(0,Math.min(end,Math.round((from+speed*320)/STEP)*STEP)),start=performance.now();
  const step=now=>{
   const left=calm?0:Math.exp(-Math.max(0,now-start)/200);
   if(Math.abs(to-from)*left<.5){strip.scrollLeft=to;return settled()}
   strip.scrollLeft=to-(to-from)*left;roll=requestAnimationFrame(step);
  };
  strip.classList.add('rolling');roll=requestAnimationFrame(step);
 }
 strip.onpointerdown=e=>{
  pulled=false;
  if(e.pointerType!=='mouse'||e.button)return;
  pulled=!!roll; // a press on a rolling row only stops it
  cancelAnimationFrame(roll);roll=0;
  hand={id:e.pointerId,x:e.clientX,from:strip.scrollLeft,last:e.clientX,time:e.timeStamp,speed:0};
 };
 addEventListener('pointermove',e=>{ // on the page: a quick pull leaves the row at once
  if(hand?.id!==e.pointerId||!strip.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-hand.x)<5)return;
  if(!strip.hasPointerCapture(e.pointerId)){strip.setPointerCapture(e.pointerId);strip.classList.add('rolling');pulled=true}
  strip.scrollLeft=hand.from-(e.clientX-hand.x);
  const passed=e.timeStamp-hand.time;
  if(passed>0)hand.speed=.7*(hand.last-e.clientX)/passed+.3*hand.speed;
  hand.last=e.clientX;hand.time=e.timeStamp;
 });
 addEventListener('pointerup',letGo);addEventListener('pointercancel',letGo);
 function letGo(e){
  if(hand?.id!==e.pointerId)return;
  const speed=e.timeStamp-hand.time<80?hand.speed:0;hand=null;
  if(pulled){rollOn(speed);setTimeout(()=>{pulled=false})}
 }
 strip.addEventListener('click',e=>{if(pulled){e.stopPropagation();pulled=false}},true); // the end of a pull is not a choice
 strip.ondragstart=e=>e.preventDefault(); // or the mouse would carry the picture away
 strip.onwheel=e=>{
  if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
  e.preventDefault();stop();strip.scrollLeft+=e.deltaY;
 };
 return {stop};
})($('.strip'));
// The other rows are drawn while the person looks at this one
function prepareRows(){
 for(const {key,size} of tabs)for(let i=0;i<size;i++){
  if(key==='shape'||key==='face')thumb(key,i,LATER);
  else if(i&&WORN.includes(key))new Image().src=`wear/${key}-${i}.webp`;
 }
}

/* ---- The mascot itself ---- */
const canvas=$('.hero'),mascot=$('.mascot');
const figure=viewer()||flatFigure();
const shapes=new Map(); // the latest bodies, about 3 MB each
function body(shape){
 let found=shapes.get(shape)||ask({type:'body',shape},HERO);
 shapes.delete(shape);shapes.set(shape,found);
 if(shapes.size>5)shapes.delete(shapes.keys().next().value);
 return found;
}
// The things on the latest bodies: trying one on again is instant
const clothes=new Map();
function thing(shape,group,id){
 if(!id)return null;
 const key=[shape,group,id].join();
 let found=clothes.get(key);
 if(!found){found=ask({type:'wear',shape,group,id},HERO);found.then(made=>{if(!made)clothes.delete(key)})} // its file may come later
 clothes.delete(key);clothes.set(key,found);
 if(clothes.size>12)clothes.delete(clothes.keys().next().value);
 return found;
}
let dressing=Promise.resolve(),turnNo=0,shown=false;
function dress(){
 const no=++turnNo,look={...a};
 saveButton.textContent=w('obDone');
 return dressing=figure.prepare(look).then(ready=>{
  if(no!==turnNo)return;
  figure.show(ready,look);
  if(shown&&!calm)mascot.firstElementChild.animate({scale:[.95,1.025,1]},{duration:340,easing:'cubic-bezier(.3,.7,.4,1)'});
  shown=true;$('.still').hidden=true;
 });
}
async function dressed(){let seen;do{seen=dressing;await seen}while(seen!==dressing)}

function flatFigure(){
 const sheet=document.createElement('div');
 sheet.className='flat';canvas.replaceWith(sheet);
 $('.front').hidden=$('.hint').hidden=true;
 return {
  prepare:flatMascot,
  show:html=>{sheet.innerHTML=html},
  async portrait(turned,size){
   const svg=sheet.querySelector('svg').cloneNode(true);
   svg.prepend($('#defs').cloneNode(true));
   for(const image of svg.querySelectorAll('image')){
    const blob=await(await fetch(image.getAttribute('href'))).blob();
    image.setAttribute('href',await new Promise((done,fail)=>{
     const reader=new FileReader();
     reader.onload=()=>done(reader.result);reader.onerror=fail;reader.readAsDataURL(blob);
    }));
   }
   const image=new Image();
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
   await image.decode();
   const out=Object.assign(document.createElement('canvas'),{width:size,height:size}),context=out.getContext('2d');
   if(turned>0){context.translate(size,0);context.scale(-1,1)} // the drawing only faces left
   context.drawImage(image,0,0,size,size);
   return out.toDataURL('image/png');
  },
 };
}

function viewer(){
 const view=mascotView(canvas);
 if(!view)return null;
 const {PI,min,max,abs}=Math;
 let {yaw,pitch}=FRONT,toYaw=yaw,toPitch=pitch,drag=null,frame=0,last=0,mood=a.face,lacks=false;
 const life=mascotLife({show:()=>render(),may:()=>!document.hidden&&!drag&&!frame&&canvas.clientWidth&&!document.body.matches('.waiting,.leaving')});
 function render(){view.draw({...life.pose,yaw:yaw+life.pose.yaw,pitch:pitch+life.pose.pitch})}
 new ResizeObserver(()=>{
  const d=min(2,devicePixelRatio*1.5),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
  if(!w||!h||w===canvas.width&&h===canvas.height)return;
  canvas.width=w;canvas.height=h;render();
 }).observe(canvas);
 // The mascot catches up with the finger smoothly
 function glide(now){
  const k=calm?1:1-Math.exp(-min(50,now-last)/45);
  last=now;yaw+=(toYaw-yaw)*k;pitch+=(toPitch-pitch)*k;
  if(abs(toYaw-yaw)+abs(toPitch-pitch)<.001){yaw=toYaw;pitch=toPitch;frame=0}
  else frame=requestAnimationFrame(glide);
  render();
 }
 function move(dx,dy){
  toYaw+=dx;toPitch=max(-PI/2,min(PI/2,toPitch+dy));
  $('.hint').classList.add('gone');
  if(!frame){last=performance.now()-16;frame=requestAnimationFrame(glide)}
 }
 function faceUs(){
  const turns=Math.round(yaw/(2*PI))*2*PI; // the short way round
  yaw-=turns;toYaw=yaw;
  move(-toYaw,-toPitch);
 }
 canvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag=e;life.rest();
 };
 canvas.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return;
  const k=PI/min(canvas.clientWidth,canvas.clientHeight)*1.45;
  move((e.clientX-drag.clientX)*k,(e.clientY-drag.clientY)*k);drag=e;
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.pointerId===e.pointerId){drag=null;if(!calm)life.start(a,{wait:1500})}};
 $('.front').onclick=faceUs;
 canvas.onkeydown=e=>{
  const step={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];
  if(!step&&e.key!=='Home')return;
  e.preventDefault();
  if(step)move(...step);else faceUs();
 };
 return {
  prepare:look=>Promise.all([Promise.all([body(look.shape),...[look,{...look,face:1}].map(profile=>ask({type:'parts',profile},HERO))]),Promise.all(WORN.map(group=>thing(look.shape,group,look[group])))]),
  show([ready,worn],look){
   lacks=WORN.some((group,i)=>look[group]&&!worn[i]);
   view.dress(ready,worn,look.color);render();
   if(calm)return;
   life.start(look,{wait:1100});
   if(shown&&look.face!==mood)life.play(look.face===1?'joy':'grin'); // shows off the new face
   mood=look.face;
  },
  lacks:()=>lacks,
  portrait(turned,size){
   const saved=[canvas.width,canvas.height];
   canvas.width=canvas.height=size;
   view.draw({...STILL,yaw:turned,pitch:FRONT.pitch});
   const image=canvas.toDataURL('image/png');
   [canvas.width,canvas.height]=saved;
   render();
   return image;
  },
  // The mascot goes back to the pose of its small picture before flying to it
  settle(){document.body.classList.add('leaving');life.rest();toYaw=yaw-=Math.round((yaw-FRONT.yaw)/(2*PI))*2*PI;move(FRONT.yaw-toYaw,FRONT.pitch-toPitch)},
 };
}

/* ---- Coming and going ---- */
// The small mascot of the settings grows into the big one, and shrinks back at the end
function flight(spot){
 if(!spot)return 'translateY(18px) scale(.9)';
 const box=mascot.getBoundingClientRect(),size=Math.min(box.width,box.height)||1;
 return `translate(${spot.x-box.left-box.width/2}px,${spot.y-box.top-box.height/2}px) scale(${spot.size/size})`;
}
// The sky spreads in a soft circle from the small mascot over the settings, and the stars fly from the big one to their places
function spread(spot){
 const back=$('.back'),sky=$('.sky'),box=mascot.getBoundingClientRect();
 const x=box.left+box.width/2,y=box.top+box.height/2,easing='cubic-bezier(.16,.8,.3,1)';
 back.animate({opacity:[0,1]},{duration:REACH?450:900,easing:'ease-out'});
 if(REACH){
  back.style.setProperty('--from',`${spot?.x??x}px ${spot?.y??y}px`);
  back.classList.add('reaching');
  const done=()=>back.classList.remove('reaching');
  back.animate({'--reach':['0px','1250px']},{duration:1400,easing:'cubic-bezier(.45,0,.4,1)'}).finished.then(done,done);
 }
 const stars=all('.stars i').map(el=>({el,own:el.getBoundingClientRect()}));
 for(const {el,own} of stars){
  const dx=x-own.left-own.width/2,dy=y-own.top-own.height/2;
  el.animate({transform:[`translate(${dx*.75}px,${dy*.75}px) scale(.3)`,'none'],opacity:[0,+el.style.opacity]},{duration:1350,delay:200+Math.hypot(dx,dy)*.45,easing,fill:'backwards'});
 }
 ['::before','::after'].forEach((pseudoElement,i)=>sky.animate({opacity:[0,i?.5:1],scale:[.45,1]},{duration:1300,delay:250,easing,fill:'backwards',pseudoElement}));
}
// Older phones can't move the edge of the circle: there the sky only fades in
const REACH=(()=>{try{CSS.registerProperty({name:'--reach',syntax:'<length>',inherits:false,initialValue:'0px'});return true}catch{return false}})();
const quiet=()=>all('header,.front,.hint,.rename');
function enter(spot){
 showChosen();
 if(!calm){
  const easing='cubic-bezier(.32,.72,0,1)';
  spread(spot);
  mascot.animate({transform:[flight(spot),'none']},{duration:560,easing});
  $('.sheet').animate({transform:['translateY(100%)','none']},{duration:520,easing,fill:'backwards',delay:40});
  for(const el of quiet())el.animate({opacity:[0,getComputedStyle(el).opacity]},{duration:320,delay:180,easing:'ease-out',fill:'backwards'});
 }
 document.body.classList.remove('waiting');
 setTimeout(prepareRows,600);
}
function leave(spot){
 if(calm)return;
 const options={duration:300,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'};
 figure.settle?.();
 $('.back').animate({opacity:0},{duration:340,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
 mascot.animate({transform:['none',flight(spot)]},options);
 $('.sheet').animate({transform:['none','translateY(100%)']},options);
 for(const el of [$('.sky'),...quiet()])el.animate({opacity:0},{...options,duration:140});
}

/* ---- Controls ---- */
const nameInput=$('.rename input'),saveButton=$('.save');
let pending=false;
$('.stars').innerHTML=Array.from({length:42},(_,i)=>`<i style="left:${(i*37+7)%99}%;top:${(i*i*11+27*i+4)%95}%;font-size:${i%6?10:17}px;opacity:${i%4*.19+.35}">${i%6?'·':'✦'}</i>`).join('');
for(const el of all('[data-icon]'))el.insertAdjacentHTML('beforeend',icon(el.dataset.icon));
$('.row').innerHTML=tabs.map(({key})=>`<button><b>${icon(key)}</b><span></span></button>`).join('');
all('.row button').forEach((el,i)=>el.onclick=()=>{if(tab!==tabs[i]){tab=tabs[i];drawStrip()}});
$('.random').onclick=()=>{
 for(const {key,size} of tabs)a[key]=Math.floor(Math.random()*size);
 forgetOldColours();dress();drawStrip();
};
nameInput.oninput=()=>{a.name=nameInput.value;saveButton.disabled=!a.name.trim();saveButton.textContent=w('obDone')};
const send=(type,payload={})=>parent.postMessage({type,...payload},location.origin);
// The mascot looking to the right, for the side menu, and the colour of its fur
// Without the side picture the app draws both again later: something the mascot wears could not be loaded now
const pictured=async()=>({portrait:await figure.portrait(-.32,256),side:figure.lacks?.()?null:await figure.portrait(.52,360),tint:palettes[a.color][0]});
function wear(profile){
 for(const {key,size} of tabs)if(profile?.[key]>=0&&profile[key]<size&&Number.isInteger(profile[key]))a[key]=profile[key];
}
saveButton.onclick=async()=>{
 if(pending||!a.name.trim())return;
 pending=saveButton.disabled=true;
 const profile={...a,name:a.name.trim()};
 try{
  await dressed();
  send('orbit-save',{profile,...await pictured()});
 }catch{saveFailed()}
};
function saveFailed(){
 pending=saveButton.disabled=false;
 saveButton.textContent=w('retry');
}
$('.exit').onclick=()=>send('orbit-cancel');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.exit').hidden)send('orbit-cancel')});
// Everything that is written on the page, except the choices: drawStrip writes those
function speak(){
 document.documentElement.lang=lang;
 const say=(q,key)=>$(q).setAttribute('aria-label',w(key));
 say('.exit','obBack');say('.random','obRandom');canvas.setAttribute('aria-label',w('obTurnAria'));say('.front','obFront');say('.rename input','obName');
 $('.front').title=w('obFront');$('.hint').textContent=w('obTurn');nameInput.placeholder=w('obNamePh');
 saveButton.textContent=w('obDone');
 all('.row button span').forEach((el,i)=>el.textContent=w('obTabs')[i]);
}
const answers={
 async 'orbit-turn'({profile}){
  wear(profile);await dress();
  send('orbit-side',await pictured());
 },
 'orbit-profile'({profile,portrait,name,firstRun,lang:code}){
  lang=code;speak();
  wear(profile);
  nameInput.value=a.name=name||w('obDefault');
  $('.exit').hidden=firstRun;
  $('.orbit-heading').textContent=firstRun?w('editorFirst'):'';
  if(portrait&&!shown){$('.still').src=portrait;$('.still').hidden=false}
  dress();drawStrip();
 },
 'orbit-insets'({top,bottom}){
  document.body.style.setProperty('--top',top+'px');
  document.body.style.setProperty('--bottom',bottom+'px');
 },
 'orbit-enter':({spot})=>enter(spot),
 'orbit-leave':({spot})=>leave(spot),
 'orbit-save-failed':saveFailed,
};
addEventListener('message',({origin,source,data})=>{
 if(origin===location.origin&&source===parent)answers[data?.type]?.(data);
});
send('orbit-ready');
