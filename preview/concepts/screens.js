// Drawing primitives use 390 x 844 logical points in the viewer and in the print exports.
const names=['Precision','Flow','Studio'];
const captions=['Расписание и списки','Фокус на ближайшем деле','Настраиваемые блоки'];
const initial=['Подготовить макеты','Созвон с командой','Забрать заказ','Проверить почту'];
const hours=['10:00','13:30','18:00','09:00'];
const notes=['Идеи для сайта','Поездка в горы'];
const projects=['Новый сайт','Путешествие'];
const state={tasks:initial.slice(),done:[false,false,false,true],order:[0,1,2],extra:[]};
let c,p,k,d,targets=[],tab='home',pageNo=0;
const tabs=['home','tasks','notes','projects','timer'];
const tau=Math.PI*2;
function hit(x,y,w,h,key){targets.push({x,y,w,h,key})}
function box(x,y,w,h,r,col,stroke,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r);
 if(col){c.fillStyle=col;c.fill()} if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function dot(x,y,r,col,edge,z=1){box(x-r,y-r,2*r,2*r,r,col,edge,z)}
function path(a,col,z=1.6,fill=false){
 const v=new Path2D(a);
 if(fill){c.fillStyle=col;c.fill(v)}else{c.strokeStyle=col;c.lineWidth=z;c.stroke(v)}
}
function line(x,y,x1,y1,col=p.line,z=1){path('M'+x+' '+y+' L'+x1+' '+y1,col,z)}
function label(s,x,y,size=15,weight=400,col=p.f,align='left',font='Segoe UI',max=0){
 c.font=weight+' '+size+'px "'+font+'", Arial, sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic';
 if(max && c.measureText(s).width>max){while(s.length&&c.measureText(s+'…').width>max)s=s.slice(0,-1);s+='…'}
 c.fillText(s,x,y)
}
function mono(s,x,y,size=11,col=p.sub,align='left'){label(s,x,y,size,400,col,align,'Consolas')}
function grad(x,y,x1,y1,...colors){const g=c.createLinearGradient(x,y,x1,y1);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function clip(x,y,w,h,r,fn){c.save();box(x,y,w,h,r);c.clip();fn();c.restore()}
const paths={
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
 tune:'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 home:'M3 10L12 3 21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z',
 tasks:'M21 11V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3H15M8 11L12 15 21 5',
 note:'M15 21H6Q4 21 4 19V5Q4 3 6 3H18Q20 3 20 5V16ZM15 21V16H20M8 8H16M8 12H13',
 folder:'M3 7V5Q3 4 5 4H10L12 7H20Q21 7 21 9V18Q21 20 19 20H5Q3 20 3 18ZM3 10H21',
 plus:'M12 4V20M4 12H20', arrow:'M6 12H19M13 6L19 12 13 18',
 next:'M9 6L15 12 9 18',link:'M9 15L15 9M12 6L14 4A4.3 4.3 0 0 1 20 10L17 13M12 18L10 20A4.3 4.3 0 0 1 4 14L7 11',
 play:'M8 5L19 12 8 19Z',tick:'M5 12L10 17 19 7',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 chart:'M5 20V12M12 20V4M19 20V8',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L15 14',
 flag:'M5 21V4C10 0 14 8 20 4V14C14 18 10 10 5 14', calendar:'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5M3 10H21M8 3V7M16 3V7',
 mountain:'M2 19L10 5L14 12L17 8L23 19ZM7 11L10 13L12 9',
 layers:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16'
};
function icon(name,x,y,size=20,col=p.f,w=1.75){c.save();c.translate(x-size/2,y-size/2);c.scale(size/24,size/24);path(paths[name],col,w);c.restore()}
function logo(v,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r/32,r/32);if(v!==2)c.translate(-16,-16);
 if(v===0){for(let i=0;i<3;i++)path('M'+(1+8*i)+' 27l9 -22h6l-9 22z',col,0,true)}
 if(v===1){for(let i=0;i<3;i++){c.beginPath();c.ellipse(10+i*6,16,5.6,11.6,.47,0,tau);c.lineWidth=2.3;c.strokeStyle=col;c.stroke()}}
 if(v===2){c.translate(-16,-16);box(0,0,32,32,9,'#C3E990');path('M9 10C10 1 23 2 23 12C23 18 19 24 13 27M23 13C28 14 27 20 22 20H10C2 20 2 10 9 10C14 10 14 16 18 16C21 16 23 14 23 11','#14261C',2.55)}
 c.restore()
}
function palette(v,night){
 const [bg,f,sub,line,surface,a,soft,inv]=[
 [['#FBFBFC','#18191E','#686C76','#E4E5E9','#FFFFFF','#C94026','#FBE8E2','#FFFFFF'],['#151619','#F4F4F5','#A4A6AF','#303136','#202126','#FF896E','#402822','#18191E']],
 [['#F3F4FC','#20203B','#696987','#E1E2F0','#FFFFFF','#5B4AD6','#EBE9FE','#FFFFFF'],['#10101E','#F3F3FF','#ABAAC8','#32324B','#1D1D33','#BAB0FF','#36325D','#191730']],
 [['#F3F1E9','#1F241F','#666B62','#D7D8CF','#FFFDF8','#336349','#DBE7D6','#FFFFFF'],['#161B18','#F6F5E9','#B0B5A9','#3A413B','#242B26','#C2ED91','#304835','#19241D']]
 ][v][Number(night)];
 return {bg,f,sub,line,surface,a,soft,inv}
}
function drawStatus(){
 label('9:41',30,28,15,700);
 for(let i=0;i<4;i++)box(287+i*4.5,27-i*2.7-4,3.2,4+i*2.7,.9,p.f);
 path('M310 19Q318 12 326 19M313 22Q318 17.5 323 22M316 25Q318 23 320 25',p.f,2.1);
 box(332,16,23,11,3,null,p.sub,1);box(334,18,18,7,1.6,p.f);box(356,19.5,1.5,4,1,p.sub)
}
function brand(x,y,col=p.f){logo(k,x,y,k===2?31:26,col);label('Cloud 9',x+20,y+6,18,700)}
function drawHeader(){
 brand(35,68,k===1?p.a:p.f);
 for(const [name,x] of [['search',311],['tune',357]]){
 if(k===1)dot(x,68,19,p.surface);
 icon(name,x,68,21);hit(x-21,47,42,42,name)}
}
function check(i,x,y){
 const on=state.done[i], r=k===0?8:10;
 box(x-r,y-r,r*2,r*2,k===0?4:r,on?p.a:null,on?p.a:p.sub,1.4);
 if(on)icon('tick',x,y,r*1.6,p.inv,2.6);
 hit(x-20,y-20,40,40,'check'+i);
}
function row(i,y,left=31,showTime=true){
 check(i,left,y);const on=state.done[i];
 label(state.tasks[i],left+23,y+5.5,16,500,on?p.sub:p.f,'left','Segoe UI',showTime?214:260);
 if(on)line(left+23,y,left+23+Math.min(210,c.measureText(state.tasks[i]).width),y,p.sub);
 if(showTime)label(hours[i],k===1?348:367,y+5,13,400,p.sub,'right',k===0?'Consolas':'Segoe UI');
 hit(left+21,y-20,341-left,40,'task'+i)
}
function nav(offset=0){
 const flow=k===1,studio=k===2;
 if(studio){
  const active='#C3E990',ink=d?'#E7ECE6':'#38463A';
  c.save();
  const scale=c.getTransform().a;
  c.shadowColor=d?'#00000085':'#22312029';
  c.shadowBlur=scale*18;c.shadowOffsetY=scale*6;
  box(19,747,282,63,21,d?'#555F59A0':'#FFFFFFA0');
  c.restore();
  box(19,747,282,63,21,d?'#1B251FCC':'#FAFCF77D',d?'#FFFFFF23':'#FFFFFFEB',1.1);
  const position=tabs.indexOf(tab)-offset/390;
  box(29+54*position,756,46,45,14,d?'#C3E99030':'#CFE5BB');
  for(const [j,x] of [52,106,160,214,268].entries()){
   const on=Math.round(position)===j;
   icon(['grid','tasks','note','folder','clock'][j],x,778,23,on?(d?active:'#224426'):ink,on?2.1:1.75);
   if(j===4&&typeof phase!=='undefined'&&phase==='running'&&!on)dot(x+11,766,3,p.a);hit(x-27,747,54,63,tabs[j])
  }
  dot(341,778,30,active);icon('plus',341,778,27,'#1B2B21');hit(311,748,60,60,'add');
  box(130,830,130,4.6,3,p.f);return
 }
 if(flow){box(19,747,278,64,32,p.surface);dot(339,779,32,p.a);icon('plus',339,779,29,p.inv);hit(307,747,64,64,'add')}
 else{line(0,742,390,742);const x=195;box(x-24,754,48,48,studio?24:13,p.f);icon('plus',x,778,26,p.bg);hit(168,751,54,54,'add')}
 const xs=flow?[58,124,191,257]:[43,119,271,347];
 xs.forEach((x,i)=>{
 const col=i?p.sub:k===2?p.f:p.a;
 if(flow&&!i)dot(x,779,24,p.soft);
 icon([studio?'grid':'home','tasks','note','folder'][i],x,flow?779:770,22,col,i?1.7:2);
 if(!flow)label(['Обзор','Задачи','Заметки','Проекты'][i],x,797,11,i?500:700,col,'center');
 hit(x-30,749,60,58,['home','tasks','notes','projects'][i])
 });box(130,830,130,4.6,3,p.f)
}
function heading(s,y,key,n){
 label(s,22,y,18,700);
 if(n)label(n,30+c.measureText(s).width,y,14,500,p.sub);
 icon('next',360,y-6,16,p.sub);hit(15,y-24,360,33,key)
}
function project(i,x,y,r=8){
 const col=i?(d?'#E9B57F':'#98551E'):p.a;
 box(x,y,31,31,r,i?(d?'#423226':'#FAECDD'):p.soft);icon(i?'mountain':'layers',x+15.5,y+15.5,18,col)
}
function recent(i){
 return state.extra.length && i===0 ? state.extra[0] : notes[i]
}
function noteKey(i){return state.extra.length && i===0 ? 'extra0' : 'note'+i}
function stamp(i){return i?'12 мая':state.extra.length?'Сейчас':'Вчера'}
function count(){return state.done.filter(Boolean).length}
function precision(){
 line(22,96,368,96);
 label('Сегодня',21,138,32,700);label('14 мая, ср',366,136,15,500,p.sub,'right');
 const days=['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
 days.forEach((s,i)=>{const x=44+i*50.3;
 if(i===2)box(x-21,156,42,57,10,p.f);
 mono(s,x,175,11,i===2?p.bg:p.sub,'center');label(String(12+i),x,199,16,600,i===2?p.bg:p.f,'center');
 if(i===0||i===3||i===4)dot(x,209,1.65,p.a)
 });
 hit(19,153,354,65,'week');
 label('План дня',22,252,19,700);
 for(let i=0;i<4;i++)box(246+i*17,243,14,5,1.5,i<count()?p.a:p.line);
 mono(count()+' / 4',367,251,13,p.sub,'right');hit(20,227,169,34,'tasks');hit(221,227,150,34,'stats');
 for(let i=0;i<4;i++){row(i,284+43*i);if(i<3)line(54,306+i*43,367,306+i*43)}
 line(22,445,368,445);
 heading('Заметки',479,'notes',String(2+state.extra.length));
 for(let i=0;i<2;i++){
 let y=510+i*42;icon('note',32,y,19,p.sub);
 label(recent(i),54,y+5,15,500,p.f,'left','Segoe UI',215);
 if(!i&&!state.extra.length)icon('link',177,y,16,p.a);
 mono(stamp(i),367,y+4,13,p.sub,'right');hit(20,y-20,350,40,noteKey(i))
 }
 line(22,584,368,584);heading('Проекты',618,'projects','2');
 for(let i=0;i<2;i++){let y=652+i*46;project(i,22,y-16);label(projects[i],65,y+5,15,500);
 box(234,y-2,82,4,2,p.line);box(234,y-2,i?33:57,4,2,i?p.sub:p.a);mono(i?'40%':'70%',367,y+4,13,p.sub,'right');hit(18,y-20,354,40,'project'+i)}
}
function flow(){
 label('Среда, 14 мая',21,131,30,700);
 const g=grad(19,153,372,300,...(d?['#332B6A','#474389','#6863C6']:['#E6E3FF','#D7D1FF','#AAA1FC']));
 clip(19,154,352,161,28,()=>{
 box(19,154,352,161,28,g);
 for(let i=0;i<42;i++){
 const y=250+i*2.7;
 path('M80 '+(y+90)+' C 225 '+(y+14)+' 226 '+(123+i*4.4)+' 405 '+(220+i*.7),d?'#EFEAFF42':'#FFFFFF8C',.85)
 }
 });
 const i=Math.max(0,state.done.indexOf(false));
 label(count()===4?'План выполнен':'Далее  ·  '+hours[i],40,187,14,600,d?'#D8D5FF':'#514497');
 label(count()===4?'Всё готово':state.tasks[i],39,226,22,700,p.f,'left','Segoe UI',263);
 box(39,251,146,43,22,d?'#F0EFFF':'#272644');const ink=d?'#242045':'#FFFFFF';
 icon(count()===4?'chart':'play',61,272,18,ink,2);label(count()===4?'Статистика':'Фокус  25 мин',78,277,14,600,ink);
 hit(30,242,164,68,count()===4?'stats':'focus'+i);hit(25,160,262,80,'task'+i);
 dot(328,193,23,d?'#514D94':'#C9C4FE','#FFFFFF55',4);c.beginPath();c.arc(328,193,23,-tau/4,-tau/4+count()*tau/4);c.strokeStyle=p.a;c.lineWidth=4;c.stroke();
 label(count()+'/4',328,198,13,700,p.f,'center');hit(293,158,70,72,'stats');
 heading('План дня',352,'tasks');
 box(19,368,352,137,24,p.surface);
 for(let j=0;j<3;j++){row(j,391+45*j,43);if(j<2)line(66,413+j*45,348,413+j*45)}
 heading('Заметки',540,'notes');
 notes.forEach((s,j)=>{
 const x=19+j*181;
 clip(x,556,171,89,20,()=>{
 box(x,556,171,89,20,j?(d?'#20393F':'#DBF1EE'):p.soft);
 for(let n=0;n<10;n++){c.beginPath();c.ellipse(x+152,655,27+n*4,15+n*2,j?-0.7:0.6,0,tau);c.strokeStyle=j?'#47A5976B':'#9585E682';c.lineWidth=1;c.stroke()}
 });
 label(recent(j),x+15,587,16,600,p.f,'left','Segoe UI',142);label(stamp(j),x+15,619,13,500,p.sub);hit(x,555,171,90,noteKey(j))
 });
 heading('Проекты',681,'projects');
 projects.forEach((s,j)=>{let x=21+164*j;project(j,x,696,11);label(s,x+41,717,15,600);hit(x,691,163,43,'project'+j)})
}
function flower(x,y,r,col,n){
 c.save();c.translate(x,y);
 for(let i=0;i<n;i++){c.rotate(tau/n);c.beginPath();c.ellipse(0,-r*.51,r*.19,r*.5,0,0,tau);c.fillStyle=col;c.fill()}
 c.restore()
}
function studio(){
 label('Среда',20,153,54,400,p.f,'left','Georgia');
 label('14 мая',365,151,23,400,p.f,'right','Georgia');
 let base=177;
 state.order.forEach(section=>{
 let y=base;
 if(section===0){
 box(19,y,352,190,17,p.surface);
 label('План дня',36,y+32,19,700);icon('arrow',344,y+25,20);
 hit(24,y+4,340,43,'tasks');
 for(let i=0;i<3;i++){row(i,y+70+i*43,45,false)}
 base+=201
 }
 if(section===1){
 box(19,y,171,151,17,d?'#343B2F':'#DCE7CE');
 label('Заметки',34,y+28,16,700);
 icon('arrow',165,y+22,18);
 hit(20,y,169,44,'notes');
 for(let j=0;j<2;j++){let t=y+65+j*52;label(recent(j),34,t,15,600,p.f,'left','Segoe UI',140);label(stamp(j),34,t+17,12,400,p.sub);
 if(!j)line(34,t+26,172,t+26,d?'#62695A':'#BDCCB1');hit(20,t-19,168,47,noteKey(j))}
 box(201,y,170,151,17,d?'#DDD8FF':'#DCD6FA');
 const ink='#242133';label('Активность',216,y+28,16,700,ink);icon('arrow',347,y+22,18,ink);
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){const a=[1,3,2,4,0,1,1,3,2,3,2,3,1,0,2,1,4,2,3,2,1,3,4,2,0,0,0,count()][j+i*7];box(217+j*20,y+44+i*15,15,11,3,['#BEB8DC','#AA9BEA','#8E7ED3','#6C5ABC','#392F6D'][a])}
 label(count()+' из 4 за сегодня',217,y+131,13,500,ink);hit(201,y,170,151,'stats');base+=162
 }
 if(section===2){
 label('Проекты',21,y+25,23,400,p.f,'left','Georgia');icon('arrow',356,y+18,20);hit(19,y,350,34,'projects');
 for(let i=0;i<2;i++){
 let x=19+i*182;
 clip(x,y+40,170,117,16,()=>{
 box(x,y+40,170,117,16,i?'#E7BF9E':'#C3E990');
 if(!i){flower(x+130,y+140,62,'#254636',12);dot(x+130,y+140,14,'#EBEDD9')}
 else{dot(x+130,y+106,19,'#FFF2D3');path('M'+(x+45)+' '+(y+165)+'l80 -53 80 38v40h-160z','#AE573B',0,true);path('M'+(x+71)+' '+(y+165)+'l93 -52 28 24v38z','#693B34',0,true)}
 });label(projects[i],x+14,y+68,16,700,'#20241F');label(i?'40%':'70%',x+14,y+137,18,500,'#20241F','left','Georgia');hit(x,y+40,170,117,'project'+i)
 }base+=169
 }
 })
}
function studioTab(){
 if(tab==='timer')return;
 const heading={tasks:'Задачи',notes:'Заметки',projects:'Проекты'}[tab];
 label(heading,20,154,49,400,p.f,'left','Georgia');
 const total=tab==='tasks'?4:tab==='notes'?2+state.extra.length:2;
 dot(344,137,19,p.soft);label(String(total),344,143,17,600,p.a,'center');
 if(tab==='tasks'){
  box(19,186,352,93,20,p.soft);
  label('Сегодня, 14 мая',37,219,18,600);label(count()+' из 4',350,219,16,600,p.a,'right');
  for(let j=0;j<4;j++)box(37+j*80,243,74,7,3,j<count()?p.a:p.line);
  hit(19,186,352,93,'stats');
  let y=302;
  for(const done of [false,true]){
   const ids=state.done.map((a,i)=>a===done?i:-1).filter(i=>i>=0);
   if(!ids.length)continue;
   label(done?'Готово':'В плане',22,y+21,18,600);
   y+=37;
   for(const i of ids){
    box(19,y,352,69,16,p.surface);
    check(i,45,y+34);
    label(initial[i],68,y+29,16,600,done?p.sub:p.f);
    label(hours[i]+'   ·   '+projects[i===2?1:0],68,y+51,13,400,p.sub);
    icon('next',345,y+35,17,p.sub);hit(67,y,304,69,'task'+i);y+=76
   }
   y+=10
  }
 }else if(tab==='notes'){
  const all=state.extra.concat(notes);
  all.slice(pageNo*4,pageNo*4+4).forEach((s,j)=>{
   const i=j+pageNo*4,key=i-state.extra.length,y=184+j*119;
   box(19,y,352,108,18,j%2?p.surface:p.soft);
   label(s,36,y+34,19,600,p.f,'left','Segoe UI',275);
   icon('arrow',344,y+27,19);
   label(key<0?'Быстрая запись':key?'В субботу встречаемся у станции.':'На главной показать три проекта.',36,y+60,15,400,p.sub);
   label(key<0?'Сейчас':key?'12 мая   ·   Путешествие':'Вчера   ·   Новый сайт',36,y+87,13,600,p.a);
   hit(19,y,352,108,key<0?'extra'+i:'note'+key)
  });
  if(pageNo){label('← Назад',24,695,16,600);hit(19,667,110,48,'prev')}
  if(total>4*(pageNo+1)){label('Дальше →',362,695,16,600,p.f,'right');hit(250,667,120,48,'next')}
 }else{
  projects.forEach((s,i)=>{
   const y=188+232*i,ink='#182721';
   clip(19,y,352,211,22,()=>{
    box(19,y,352,211,22,i?'#E7BF9E':'#C3E990');
    if(!i){flower(311,y+123,106,'#254636',12);dot(311,y+123,22,'#EBEDD9')}
    else{dot(298,y+82,36,'#FFF2D3');path('M110 '+(y+215)+'l162 -114 112 83v50H110Z','#AE573B',0,true);path('M165 '+(y+215)+'l211 -93v100Z','#693B34',0,true)}
   });
   label(s,38,y+48,29,400,ink,'left','Georgia');label(i?'Поездка в горы':'Идеи для сайта',39,y+78,15,500,ink);
   label(i?'40%':'70%',39,y+165,26,600,ink);box(39,y+180,117,5,2,'#192A2229');box(39,y+180,i?47:82,5,2,ink);
   icon('arrow',344,y+32,22,ink);hit(19,y,352,211,'project'+i)
  })
 }
}
function draw(ctx,v,night,offset=0){
 c=ctx;k=v;d=night;p=palette(v,night);targets=[];
 c.lineJoin='round';c.lineCap='round';
 box(0,0,390,844,0,p.bg);drawStatus();drawHeader();
 if(v===2){
  const current=tab,other=tabs[tabs.indexOf(tab)-Math.sign(offset)];
  const page=(name,x)=>{
   c.save();c.translate(x,0);tab=name;
   if(name==='home')studio();else studioTab();
   tab=current;c.restore()
  };
  page(current,offset);
  if(offset&&other)page(other,offset-Math.sign(offset)*390);
 }else [precision,flow][v]();
 nav(offset);
 return targets.slice()
}
