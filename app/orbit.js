// The mascot editor. It lives in a frame: studio.js opens it, tells it where the small mascot is, and gets the result back.
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const named=names=>names.map(name=>[name]);
const tabs=[
 {key:'shape',title:'Форма',heading:'Форма',options:bodies},
 {key:'color',title:'Цвет',heading:'Цвет',options:palettes},
 {key:'face',title:'Лицо',heading:'Выражение лица',options:named(['Улыбка','Восторг','Подмигивание','Удивление','Соня','Хитринка'])},
 {key:'hat',title:'Шапки',heading:'Головной убор',options:named(['Без шапки','Корона','Колпак','Берет','Помпон','Наушники','Ромашка','Кепка','Бант'])},
 {key:'item',title:'В лапу',heading:'В лапу',options:named(['Без предмета','Посох','Палочка','Карандаш','Фонарь','Флажок','Кружка','Меч','Сердце'])},
 {key:'extra',title:'Декор',heading:'Декор',options:named(['Без декора','Очки','Шарф','Бабочка','Крылья','Плащ','Румянец','Орбита','Звёзды'])},
];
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
const a={shape:1,color:0,face:0,hat:2,item:2,extra:7,name:'Клауди'};
let tab=tabs[2];

/* ---- Work in the background: one job at a time, the most needed first ---- */
const HERO=0,SEEN=1,LATER=2;
const canDrawApart=(()=>{try{return !!new OffscreenCanvas(1,1).getContext('2d')}catch{return false}})();
let worker,queue=[],current;
try{
 worker=new Worker('orbit-shapes.js');
 worker.onmessage=({data})=>finish(data);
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
 if(worker&&(canDrawApart||data.type==='body'||data.type==='parts'))worker.postMessage(data);
 else runHere(current);
}
function runHere(job){setTimeout(async()=>finish(await jobs[job.type](job)))} // a pause between jobs keeps taps working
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
// Without WebGL 2 the big mascot is a drawing too
async function flatMascot(o){
 const {shape:s,color,hat,item,extra}=o,faceX=Math.round(sideways*depth[s]*.76);
 const wear=(group,id,tint)=>picture({type:'model',group,id,...tint&&{tint}},HERO).ready;
 const at=(x,y,html,turned=0)=>`<g transform="translate(${x} ${y}) rotate(${turned})">${html}</g>`;
 const body=await picture({type:'solid',shape:s,color,worn:{cap:!!hat&&hat!==6,item:!!item,scarf:extra===2}},HERO).ready;
 const decor=extra?at(100,extra===1?100:s===10&&extra!==6?86:extra===7?116:100,await wear(4,extra)):'';
 const behind=extra===4||extra===5?decor:extra===7?at(100,116,await wear(4,9)):'';
 let over=extra===1||extra===4||extra===5?'':decor;
 if(hat)over+=at(100+faceX*.29,bodies[s][2]+([2,3,5,10].includes(s)?8:-4),await wear(2,hat),-6);
 if(item)over+=at(([2,5,7].includes(s)?163:177)+faceX*.38,116,await wear(3,item)+at(-9,6,await wear(5,1,palettes[color][1])),item===6?0:9);
 return portraitOf(o,body,{behind,over,onFace:extra===1?decor:'',mini:false});
}

/* ---- The row of choices ---- */
const views={
 hat:['','-55 -62 110 86','-57 -56 114 80','-55 -54 110 78','-55 -62 110 83','-90 -17 180 98','-8 -33 70 66','-63 -56 118 80','-29 -38 86 72'],
 item:['','-74 -88 148 164','-66 -86 132 151','-68 -72 136 127','-61 -80 122 131','-44 -76 119 140','-39 -65 95 92','-64 -82 128 131','-60 -69 120 124'],
 extra:['','-58 -35 116 70','-82 10 164 93','-39 17 78 58','-110 -50 220 119','-106 -14 212 120','-55 -13 110 57','-94 -20 188 98','-101 -58 202 142'],
};
function thumb(key,i,level){
 if(key==='shape'||key==='face'){
  const look={...a,[key]:i},entry=picture({type:'solid',shape:look.shape,color:a.color,small:true},level);
  return {entry,html:()=>portraitOf(look,entry.html)};
 }
 const group={hat:2,item:3,extra:4}[key],entry=picture({type:'model',group,id:i},level);
 return {entry,html:()=>`<svg class="item" viewBox="${views[key][i]}"><g transform="rotate(${group===3&&i!==6?17:-6})">${entry.html}</g></svg>`};
}
function drawStrip(){
 const {key,heading,options}=tab,strip=$('.strip');
 all('.row button').forEach((el,i)=>el.setAttribute('aria-pressed',String(tabs[i]===tab)));
 $('.bar strong').textContent=heading;
 strip.innerHTML=options.map(([label,tone],i)=>`<button aria-pressed="${i===a[key]}"><div class="thumb">${key==='color'?`<i style="background:${tone}"></i>`:!i&&views[key]?'⊘':''}</div><span>${label}</span></button>`).join('');
 [...strip.children].forEach((cell,i)=>{
  cell.onclick=()=>choose(i,cell);
  if(key==='color'||!i&&views[key])return;
  const {entry,html}=thumb(key,i,SEEN),box=cell.firstChild;
  if(entry.html)box.innerHTML=html();
  else entry.ready.then(()=>{if(cell.isConnected){box.innerHTML=html();box.classList.add('came')}});
 });
 showLabel();showChosen();
}
const showLabel=()=>{$('.bar small').textContent=tab.options[a[tab.key]][0]};
const showChosen=()=>{$('.strip').scrollLeft=Math.max(0,a[tab.key]*101-102)};
function choose(i,cell){
 if(a[tab.key]===i)return;
 a[tab.key]=i;
 for(const other of $('.strip').children)other.setAttribute('aria-pressed',String(other===cell));
 cell.scrollIntoView({block:'nearest',inline:'nearest',behavior:calm?'auto':'smooth'});
 forgetOldColours();showLabel();dress();
}
// The other rows are drawn while the person looks at this one
function prepareRows(){
 for(const {key,options} of tabs)if(key!=='color')options.forEach((_,i)=>{if(i||!views[key])thumb(key,i,LATER)});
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
let dressing=Promise.resolve(),turnNo=0,shown=false;
function dress(){
 const no=++turnNo,look={...a};
 saveButton.textContent='Готово';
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
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!g)return null;
 const {sin,cos,PI,min,max,abs}=Math;
 const FRONT={yaw:-.32,pitch:.15};
 let {yaw,pitch}=FRONT,toYaw=yaw,toPitch=pitch,blink=1,drag=null,eyeY=0,tint=[1,1,1],frame=0,last=0;
 const program=g.createProgram();
 for(const [type,source] of [[g.VERTEX_SHADER,`
 layout(location=0) in vec3 p;
 layout(location=1) in vec3 n;
 layout(location=2) in vec4 paint;
 uniform vec4 turn;
 uniform vec4 view;
 uniform vec3 fur;
 out vec3 N,C;
 out float K;
 vec3 rot(vec3 v){
 float z=turn.x*v.z-turn.y*v.x;
 return vec3(turn.x*v.x+turn.y*v.z,turn.z*v.y+turn.w*z,turn.z*z-turn.w*v.y);
 }
 void main(){
 K=paint.a*255./${KIND}.;
 vec3 q=p;
 if(K>2.5)q.y=view.z+(q.y-view.z)*view.w;
 vec3 r=rot(q);
 gl_Position=vec4(r.x*view.x,-(r.y+10.)*view.y,-r.z/200.,1.);
 N=rot(n);C=K>.5&&K<2.5?fur*paint.r*255./${SHADE}.:paint.rgb;
 }`],[g.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 N,C;
 in float K;
 out vec4 outColor;
 void main(){
 vec3 n=normalize(N+vec3(0.,0.,.00001));
 bool fur=K>.5&&K<2.5;
 if(!fur&&n.z<0.)n=-n;
 float light=dot(n,normalize(vec3(-.6,-.85,.65)));
 float rim=pow(1.-abs(n.z),2.);
 float spec=pow(max(0.,dot(n,normalize(vec3(-.34,-.53,.81)))),32.);
 vec3 c=C*(vec3(.55,.51,.64)+.59*light+.16)+vec3(.28,.29,.45)*rim;
 if(fur)c=C*(vec3(.57,.53,.69)+.39*light+.35*(K-1.))+.18*rim;
 else c+=.55*spec+.21*pow(max(0.,dot(n,vec3(.83,-.25,.49))),8.);
 outColor=vec4(c,1.);
 }`]]){
  const shader=g.createShader(type);
  g.shaderSource(shader,'#version 300 es\n'+source);g.compileShader(shader);g.attachShader(program,shader);
 }
 g.linkProgram(program);
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
 g.useProgram(program);g.enable(g.DEPTH_TEST);
 const at=Object.fromEntries(['turn','view','fur'].map(name=>[name,g.getUniformLocation(program,name)]));
 // [body, face and clothes]
 const layers=[0,1].map(()=>{
  const layer={set:g.createVertexArray(),vertices:g.createBuffer(),indices:g.createBuffer(),size:0,from:null};
  g.bindVertexArray(layer.set);
  g.bindBuffer(g.ARRAY_BUFFER,layer.vertices);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,layer.indices);
  for(const i of [0,1,2])g.enableVertexAttribArray(i);
  g.vertexAttribPointer(0,3,g.FLOAT,false,STRIDE,0);
  g.vertexAttribPointer(1,3,g.SHORT,true,STRIDE,12);
  g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,STRIDE,20);
  return layer;
 });
 function fill(layer,data){
  if(layer.from===data)return;
  layer.from=data;layer.size=data.indices.byteLength/4;
  g.bindVertexArray(layer.set);
  g.bindBuffer(g.ARRAY_BUFFER,layer.vertices);g.bufferData(g.ARRAY_BUFFER,data.vertices,g.STATIC_DRAW);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER,data.indices,g.STATIC_DRAW);
 }
 function render(){
  const w=canvas.width,h=canvas.height,s=min(w,h)/252;
  if(!s)return;
  g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform4f(at.turn,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
  g.uniform4f(at.view,2*s/w,2*s/h,eyeY,blink);
  g.uniform3fv(at.fur,tint);
  for(const layer of layers)if(layer.size){g.bindVertexArray(layer.set);g.drawElements(g.TRIANGLES,layer.size,g.UNSIGNED_INT,0)}
 }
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
  canvas.setPointerCapture(e.pointerId);drag=e;
 };
 canvas.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return;
  const k=PI/min(canvas.clientWidth,canvas.clientHeight)*1.45;
  move((e.clientX-drag.clientX)*k,(e.clientY-drag.clientY)*k);drag=e;
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(drag?.pointerId===e.pointerId)drag=null};
 $('.front').onclick=faceUs;
 canvas.onkeydown=e=>{
  const step={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];
  if(!step&&e.key!=='Home')return;
  e.preventDefault();
  if(step)move(...step);else faceUs();
 };
 (function wink(){
  setTimeout(()=>{
   if(!document.hidden&&!drag&&canvas.clientWidth){blink=.09;render();setTimeout(()=>{blink=1;render()},125)}
   wink();
  },3100+Math.random()*4700);
 })();
 return {
  prepare:look=>Promise.all([body(look.shape),ask({type:'parts',profile:look},HERO)]),
  show([skin,parts],look){
   fill(layers[0],skin);fill(layers[1],parts);
   eyeY=parts.eyeY;tint=palettes[look.color][1].slice(1).match(/../g).map(x=>parseInt(x,16)/255);
   render();
  },
  portrait(turned,size){
   const saved=[canvas.width,canvas.height,yaw,pitch,blink];
   canvas.width=canvas.height=size;
   ({pitch}=FRONT);yaw=turned;blink=1;
   render();
   const image=canvas.toDataURL('image/png');
   [canvas.width,canvas.height,yaw,pitch,blink]=saved;
   render();
   return image;
  },
  // The mascot goes back to the pose of its small picture before flying to it
  settle(){toYaw=yaw-=Math.round((yaw-FRONT.yaw)/(2*PI))*2*PI;move(FRONT.yaw-toYaw,FRONT.pitch-toPitch)},
 };
}

/* ---- Coming and going ---- */
// The small mascot of the settings grows into the big one, and shrinks back at the end
function flight(spot){
 if(!spot)return 'translateY(18px) scale(.9)';
 const box=mascot.getBoundingClientRect(),size=Math.min(box.width,box.height)||1;
 return `translate(${spot.x-box.left-box.width/2}px,${spot.y-box.top-box.height/2}px) scale(${spot.size/size})`;
}
const quiet=()=>all('header,.sky,.front,.hint,.rename');
function enter(spot){
 showChosen();
 if(!calm){
  const easing='cubic-bezier(.32,.72,0,1)';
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
 mascot.animate({transform:['none',flight(spot)]},options);
 $('.sheet').animate({transform:['none','translateY(100%)']},options);
 for(const el of quiet())el.animate({opacity:0},{...options,duration:140});
}

/* ---- Controls ---- */
const nameInput=$('.rename input'),saveButton=$('.save');
let pending=false;
$('.stars').innerHTML=Array.from({length:42},(_,i)=>`<i style="left:${(i*37+7)%99}%;top:${(i*i*11+27*i+4)%95}%;font-size:${i%6?10:17}px;opacity:${i%4*.19+.35}">${i%6?'·':'✦'}</i>`).join('');
for(const el of all('[data-icon]'))el.insertAdjacentHTML('beforeend',icon(el.dataset.icon));
$('.row').innerHTML=tabs.map(({key,title})=>`<button><b>${icon(key)}</b>${title}</button>`).join('');
all('.row button').forEach((el,i)=>el.onclick=()=>{if(tab!==tabs[i]){tab=tabs[i];drawStrip()}});
$('.strip').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('.strip').scrollLeft+=e.deltaY}};
$('.random').onclick=()=>{
 for(const {key,options} of tabs)a[key]=Math.floor(Math.random()*options.length);
 forgetOldColours();dress();drawStrip();
};
nameInput.oninput=()=>{a.name=nameInput.value;saveButton.disabled=!a.name.trim();saveButton.textContent='Готово'};
const send=(type,payload={})=>parent.postMessage({type,...payload},location.origin);
// The mascot looking to the right, for the side menu, and the colour of its fur
const sideView=async()=>({side:await figure.portrait(.52,360),tint:palettes[a.color][1]});
function wear(profile){
 for(const {key,options} of tabs)if(Number.isInteger(profile?.[key])&&options[profile[key]])a[key]=profile[key];
}
saveButton.onclick=async()=>{
 if(pending||!a.name.trim())return;
 pending=saveButton.disabled=true;
 const profile={...a,name:a.name.trim()};
 try{
  await dressed();
  send('orbit-save',{profile,portrait:await figure.portrait(-.32,256),...await sideView()});
 }catch{saveFailed()}
};
function saveFailed(){
 pending=saveButton.disabled=false;
 saveButton.textContent='Повторить';
}
$('.exit').onclick=()=>send('orbit-cancel');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.exit').hidden)send('orbit-cancel')});
const answers={
 async 'orbit-turn'({profile}){
  wear(profile);await dress();
  send('orbit-side',await sideView());
 },
 'orbit-profile'({profile,portrait,name,firstRun}){
  wear(profile);
  nameInput.value=a.name=name||'Клауди';
  $('.exit').hidden=firstRun;
  $('.orbit-heading').textContent=firstRun?'Настрой маскота':'';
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
