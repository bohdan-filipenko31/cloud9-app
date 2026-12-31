const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const palettes=[
['Лаванда','#b3a5f2','#eee9ff'],['Мята','#6bd6b1','#dbfff2'],['Небо','#7eb4fe','#dcefff'],['Персик','#ff996f','#ffead9'],['Мёд','#fcc948','#fff6bd'],['Роза','#f391b4','#ffe2ec'],['Лайм','#acda55','#f2ffc4'],['Лёд','#57d2de','#e0ffff'],['Облако','#c6d1de','#fff'],['Ирис','#8170d4','#dfd8ff'],['Ягода','#ea6b78','#ffdad2'],['Карамель','#c4936d','#fff1d4']];
const ink='#262538',gold='#ffd362',milk='#fffcf1',mint='#bde989',pink='#ff969d',blue='#92dfff',violet='#ac94fc';
const path=(d,f='none',w=3)=>`<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
const dot=(x,y,r,f=milk,w=2.7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${w}"/>`;
const ellipse=(x,y,a,b,f,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke-width="${w}"/>`;
const pair=s=>s+'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
const star=(x,y,r,c)=>`<g transform="translate(${x} ${y}) scale(${r/15})">${path('M0-15 Q2-2 13 0 Q2 2 0 15 Q-2 2-13 0 Q-2-2 0-15Z',c)}</g>`;
const bodies=[
 ['Шар','M100 39a67 67 0 1 1 0 134a67 67 0 1 1 0-134Z',39],
 ['Куб','M37 43H163V169H37Z',43],
 ['Треуг. призма','M100 36L180 166H20Z',36],
 ['Ромб','M100 35L181 106L100 177L19 106Z',35],
 ['Эллипсоид','M100 52a82 54 0 1 1 0 108a82 54 0 1 1 0-108Z',52],
 ['Пятиугольник','M100 36L174 90L146 176H54L26 90Z',36],
 ['Шестиугольник','M61 39H139L178 106L139 173H61L22 106Z',39],
 ['Трапеция','M54 49H146L182 163H18Z',49],
 ['Блок','M21 57H179V155H21Z',57],
 ['Капсула','M65 58H135A48 48 0 0 1 135 154H65A48 48 0 0 1 65 58Z',58],
 ['Полусфера','M20 143A80 80 0 0 1 180 143Z',63],
 ['Восьмиугольник','M72 39H128L167 78V134L128 173H72L33 134V78Z',39]];
const metal='url(#goldwork)', pearl='url(#pearl)', glass='url(#glass)', enamel='url(#enamel)';
const orb=(x,y,r)=>dot(x,y,r,pearl,0)+dot(x-r*.25,y-r*.4,r*.19,'#fff',0);
const trim=(d,col,w)=>'<path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" fill="none"/>';
const gradient=(id,colors,radial=false)=>{
 const tag=radial?'radialGradient':'linearGradient';
 return '<'+tag+' id="'+id+'" '+(radial?'cx=".32" cy=".2" r=".82"':'x1="0" x2="1" y1="0" y2=".06"')+'>'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</'+tag+'>';
};
const finishes=gradient('goldwork',['#aa602f','#f3ab43','#fff2ad','#f4bb5a','#ffe799','#c27d35','#995128','#ffcf69'])+
 gradient('pearl',['#fffde8','#ffe296','#ffc655','#ba6625','#824129'],true)+
 gradient('glass',['#efffff','#8be7fa','#5686d8','#5645aa','#99e7ff'],true)+
 gradient('enamel',['#221f54','#7369ae','#51447c','#342656','#221c36'])+
 gradient('obsidian',['#595572','#322e4d','#1b1638','#0f0b22','#393052'],true)+
 '<radialGradient id="cheek"><stop stop-color="#ff8598" stop-opacity=".54"/><stop offset="1" stop-color="#fe95ab" stop-opacity="0"/></radialGradient>'+
 palettes.map(([_,a,b],k)=>gradient('hand'+k,[b,a,a,'#7164a0'],true)).join('');
function eye(x){
 return ellipse(x,101.2,7.5,10.6,'#ffffff70',0)+ellipse(x,100,7.4,10.4,'url(#obsidian)',0)+dot(x-2.2,95.7,2.45,'#fff',0)+dot(x+2,103,1,'#968dca',0);
}
const satin=gradient('roseSilk',['#ffd6c4','#ff9f9e','#ec657e','#a63867'],true)+
 gradient('violetSilk',['#f1e4ff','#c6a9ff','#9071da','#58418c'],true)+
 gradient('iceSilk',['#fafefd','#a9f6fc','#74b1eb','#5367ab'],true)+
 gradient('mintSilk',['#f7ffde','#c5f487','#9ad45c','#588659'],true)+
 gradient('ivory',['#fff','#fffbeb','#f6dfc9','#ad8c96'],true);
// Cached 3D accessory views.
const modelCache=new Map();
function localTexture(canvas){
 const bytes=atob(canvas.toDataURL().split(',')[1]);
 const buffer=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);
 return URL.createObjectURL(new Blob([buffer],{type:'image/png'}));
}
const butter='#c5d0da',cream='#fafaf6',berry='#3d4149',sea='#2c998a',denim='#22252b',iris='#434750',pinkfelt='#ffafa5',cocoa='#26252a',bluefelt='#aacedc',leaf='#8cbb78';
// Orthographic 3D accessory renderer. Depth is shared across the parts of each model.
function model(group,id,mat,handColor,turn=angle){
 const cacheKey=[group,id,turn,handColor].join('/');
 if(modelCache.has(cacheKey))return modelCache.get(cacheKey);
 const bounds=group===2?[-100,-75,200,164]:group===3?[-55,-97,110,178]:group===4?[-114,-76,228,180]:[-24,-24,48,48];
 const [ox,oy,w,h]=bounds,scale=4;
 const cvs=document.createElement('canvas'),W=cvs.width=w*scale,H=cvs.height=h*scale;
 const ctx=cvs.getContext('2d'),img=ctx.createImageData(W,H),data=img.data;
 const depth=new Float32Array(W*H).fill(-500),paint=new Uint32Array(W*H);
 const {sin,cos,sqrt,PI,abs,max,min}=Math,T=2*PI;
 const yaw=turn*(group===4 ? .42:.82),tilt=group===4 ? .1:group===3&&id===6 ? .39:.24;
 const cs=cos(yaw),sn=sin(yaw),ct=cos(tilt),st=sin(tilt);
 function project(x,y,z){
  const u=z*cs-x*sn;
  return [(x*cs+z*sn-ox)*scale,(y*ct+u*st-oy)*scale,(u*ct-y*st)*scale];
 }
 function tri(p,q,r,color){
  const [x,y,z]=p,dx=q[0]-x,dy=q[1]-y,ex=r[0]-x,ey=r[1]-y,det=dx*ey-dy*ex;
  if(abs(det)<.00001)return;
  const xmax=min(W-1,Math.ceil(max(x,q[0],r[0]))),ymax=min(H-1,Math.ceil(max(y,q[1],r[1])));
  const xmin=max(0,Math.floor(min(x,q[0],r[0]))),ymin=max(0,Math.floor(min(y,q[1],r[1])));
  for(let j=ymin;j<=ymax;j++)for(let i=xmin;i<=xmax;i++){
   const a=((i-x)*ey-(j-y)*ex)/det,b=((j-y)*dx-(i-x)*dy)/det;
   if(a<-.00001||b<-.00001||a+b>1.00001)continue;
   const d=z+a*(q[2]-z)+b*(r[2]-z),k=j*W+i;
   if(d>depth[k]){depth[k]=d;paint[k]=color}
  }
 }
 function mesh(color,fn,m=64,n=28){
  const rgb=parseInt(color.slice(1),16);
  let prev;
  for(let j=0;j<=n;j++){
   const row=[];
   for(let i=0;i<=m;i++){
    const p=project(...fn(i/m,j/n));row.push(p);
    if(i&&j){tri(prev[i-1],prev[i],p,rgb);tri(prev[i-1],p,row[i-1],rgb)}
   }
   prev=row;
  }
 }
 function ball(c,x,y,z,a,b=a,d=a){
  mesh(c,(u,v)=>{const t=T*u,l=(v-.5)*PI;return [x+a*sin(t)*cos(l),y+b*sin(l),z+d*cos(t)*cos(l)]},56,32)
 }
 function lathe(c,profile){
  mesh(c,(u,v)=>{const [r,y,x=0]=profile[Math.round(v*(profile.length-1))];return [x+r*sin(T*u),y,r*cos(T*u)]},80,profile.length-1)
 }
 function ring(c,x,y,z,r,q,vertical=false){
  mesh(c,(u,v)=>{const a=r+q*cos(T*v),b=q*sin(T*v);return [x+a*sin(T*u),y+(vertical?a*cos(T*u):b),z+(vertical?b:a*cos(T*u))]},80,24)
 }
 // A swept sphere leaves a rounded edge even on thin handles and cords.
 function tube(c,r,fn,count=130){
  const col=parseInt(c.slice(1),16);
  for(let j=0;j<=count;j++){
   const t=j/count,[x,y,z]=project(...fn(t)),R=scale*(typeof r==='function'?r(t):r);
   for(let v=max(0,Math.ceil(y-R));v<=min(H-1,y+R);v++){
    const rr=R*R-(v-y)**2;
    for(let u=max(0,Math.ceil(x-R));u<=min(W-1,x+R);u++){
     const d=z+sqrt(rr-(x-u)**2),k=v*W+u;
     if(d>depth[k]){depth[k]=d;paint[k]=col}
    }
   }
  }
 }
 function line(c,r,a,b){tube(c,r,t=>a.map((v,k)=>v+(b[k]-v)*t))}
 function burst(c,x,y,z,r){
  mesh(c,(u,v)=>{
   const j=Math.floor(u*10),k=u*10-j;
   const tip=a=>{const t=a*PI/5,R=r*(a%2 ? .52:1);return [R*sin(t),-R*cos(t)]};
   const a=tip(j),b=tip(j+1),f=sin(PI*v);
   return [x+f*(a[0]*(1-k)+b[0]*k),y+f*(a[1]*(1-k)+b[1]*k),z+.36*r*cos(PI*v)]
  },60,26);
 }
 function bow(x,y,z){
  for(const a of [-1,1])mesh(berry,(u,v)=>[x+a*(3+26*v),y+(6+12*v)*sin(T*u)*sin(PI*v)**.36,z+10*cos(T*u)*sin(PI*v)**.45],32,20);
  ball(pinkfelt,x,y,z+4,8,11,8)
 }
 function stick(bottom,top){
  line(denim,4,[0,bottom,0],[0,top,0]);tube(butter,1.1,t=>[4*sin(14*PI*t),top+(bottom-top)*t,4*cos(14*PI*t)],240);
  ball(butter,0,bottom,0,5)
 }
 if(group===2)switch(id){
 case 1:
  mesh(butter,(u,v)=>{const t=T*u,r=30+7*v,tip=(.5+.5*cos(t*6))**2;return [r*sin(t),2-v*(20+21*tip),r*cos(t)]},120,12);
  for(let j=0;j<6;j++)ball(cream,37*sin(j*T/6),-41,37*cos(j*T/6),5);
  ring(berry,0,0,0,31,6);ring(butter,0,-6,0,32,2);
  ball(sea,0,-16,33,8,9,5);break;
 case 2:
  lathe(denim,[[0,3],[32,3],[25,-10],[17,-27,1],[12,-39,5],[6,-45,15],[0,-40,29]]);
  ball(iris,0,1,0,48,7,43);ring(sea,0,-7,0,27,2);ring(butter,0,1,0,47,1);
  burst(butter,-3,-23,20,10);ball(cream,10,-16,20,2.2);ball(butter,-16,-11,19,1.8);ball(cream,29,-39,1,7);break;
 case 3:ball(berry,1,-12,0,44,17,36);ring(pinkfelt,0,1,0,34,4);
  ball(berry,0,-31,0,5,7,5);burst(butter,28,-10,28,8);break;
 case 4:
  mesh(sea,(u,v)=>[38*sin(T*u)*sin(v*PI/2),-43*cos(v*PI/2),37*cos(T*u)*sin(v*PI/2)],48,22);
  for(let j=0;j<18;j++){const a=T*j/18;tube('#70c2b9',1.45,t=>[38*cos(a)*sin(1.48*t),-43*cos(1.48*t),37*sin(a)*sin(1.48*t)],39)}
  ring(sea,0,-1,0,36,8);ring(cream,0,1,0,43,1.65);ball(cream,0,-46,0,13);burst(butter,22,-7,38,9);break;
 case 5:
  tube(denim,6,t=>[68*cos(PI*t),48-56*sin(PI*t),0],120);
  for(const x of [-1,1]){ball(cream,62*x,48,0,14,24,24);ball(bluefelt,72*x,48,0,12,22,22);ball(butter,76*x,48,19,6)}break;
 case 6:for(let j=0;j<6;j++)ball(cream,25+14*sin(j*T/6),14*cos(j*T/6),6,9,10,7);
  ball(butter,25,0,12,11);break;
 case 7:mesh(denim,(u,v)=>[38*sin(T*u)*sin(v*PI/2),-30*cos(v*PI/2),35*cos(T*u)*sin(v*PI/2)],48,20);ring(denim,0,-1,0,36,3);ball(sea,-6,0,31,42,5,23);burst(butter,-6,-16,31,9);break;
 case 8:bow(12,0,8);break;
 }
 if(group===3)switch(id){
 case 1:stick(58,-33);lathe(sea,[[0,-82],[17,-57],[18,-52],[6,-31],[0,-30]]);
  ring(butter,0,-31,0,7,3);burst(cream,0,-53,18,10);break;
 case 2:stick(48,-45);burst(butter,0,-49,0,28);
  for(const a of [-1,1])tube(a<0?cream:sea,2.4,t=>[a*13*sin(t*2.7),-32+27*t,3*cos(T*t)]);break;
 case 3:lathe(butter,[[0,38],[10,37],[10,-43],[0,-44]]);lathe(cream,[[10,-43],[2,-64],[0,-66]]);
  ball(denim,0,-63,0,3,5,3);ring(sea,0,27,0,9,3);ball(pinkfelt,0,36,0,10,9,10);break;
 case 4:stick(30,-18);lathe(butter,[[0,-12],[16,-12],[21,-50],[0,-50]]);lathe(berry,[[0,-49],[25,-49],[6,-68],[0,-68]]);
  for(let j=0;j<4;j++){let a=.78+j*PI/2;line(denim,2,[16*sin(a),-12,16*cos(a)],[21*sin(a),-50,21*cos(a)])}
  ring(denim,0,-13,0,16,3);ball(butter,0,-68,0,5);burst(cream,0,-30,19,9);break;
 case 5:stick(48,-65);mesh(berry,(u,v)=>[42*u,-45+(1-u)*(v-.5)*35,6*sin(u*T)+2*v],32,12);burst(cream,12,-45,9,8);break;
 case 6:
  tube(sea,4.6,t=>[18+17*sin(t*PI),-12-13*cos(t*PI),0]);
  lathe(sea,[[0,13],[15,13],[19,10],[21,6],[24,-30],[20,-30],[18,-14],[0,-14]]);
  ring(butter,0,-30,0,22,2.2);ball('#532d36',0,-27,0,20,1.3,20);
  burst(cream,1,-9,22,10);
  for(const x of [-7,6])tube(cream,t=>1.9-t,t=>[x+2.6*sin(T*t),-38-t*15,-2]);break;
 case 7:stick(26,-15);line(butter,5,[-18,-14,0],[18,-14,0]);
  mesh(bluefelt,(u,v)=>[11*sin(u*T)*min(1,v*3),-75+58*v,6*cos(u*T)*min(1,v*3)]);
  line(cream,1.4,[0,-63,4],[0,-18,6]);ball(iris,0,26,0,7);break;
 case 8:stick(33,-25);
  for(const a of [-1,1])mesh(berry,(u,v)=>[a*(12*v+15*cos(T*u)*sin(v*PI)**.65),-12-v*41-6*sin(v*PI),14*sin(T*u)*sin(v*PI)**.7],40,30);
  break;
 }
 if(group===4)switch(id){
 case 1:for(const x of [-22,22])ring(berry,x,0,0,17,2.7,true);line(cocoa,2,[-5,0,0],[5,0,0]);break;
 case 2:
  tube(berry,10,t=>[60*sin((t-.5)*PI),35+10*sin(t*PI),38*sin(t*PI)]);
  tube(cream,1.7,t=>[60*sin((t-.5)*PI),40+10*sin(t*PI),46*sin(t*PI)]);
  line(berry,10,[36,43,20],[56,73,28]);ball(butter,35,43,42,6);break;
 case 3:bow(0,43,0);break;
 case 4:for(const a of [-1,1])for(let n=0;n<3;n++)line(cream,t=>10*sin(t*PI)**.55+3,[42*a,29,0],[(99-6*n)*a,-28+n*26,6*n]);break;
 case 5:mesh(berry,(u,v)=>[(u-.5)*(100+90*v),4+72*v+4*sin(5*PI*u),12*sin(5*PI*u)*v],48,20);break;
 case 6:for(const x of [-37,37])ball(pinkfelt,x,14,0,10,5,4);break;
 case 7:tube(butter,t=>1.5+1.4*sin(PI*t),t=>[81*sin((t-.5)*PI),18+15*sin(PI*t)-18*t,44*sin(PI*t)],180);ball(sea,40,17,39,7);ring(butter,40,17,39,8,1.35,true);break;
 case 9:tube(butter,1.55,t=>[81*sin((t-.5)*PI),18-15*sin(PI*t)-18*t,-44*sin(PI*t)],200);break;
 case 8:burst(butter,-77,-29,0,17);burst(cream,76,11,0,12);burst(bluefelt,-63,58,0,9);break;
 }
 if(group===5)ball(handColor,0,0,0,13,11,12);
 // Smooth normals from the depth buffer; integrate a broad key, fill and warm floor.
 const golden=parseInt(butter.slice(1),16);
 for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){
  const k=y*W+x,z=depth[k];if(z===-500)continue;
  const metal=paint[k]===golden;
  let dx=0,dy=0,total=0;
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
   const off=i+j*W;
   const d=depth[k+off]-z;
   if(abs(d)>8)continue;
   const w=1/(1+.24*(i*i+j*j));
   dx-=i*d*w;dy-=j*d*w;total+=w*(i*i+j*j)*.5;
  }
  const inv=1/sqrt(dx*dx+dy*dy+total*total+.000001);
  const a=dx*inv,b=dy*inv,f=total*inv;
  let shadow=0,ao=0;
  for(let r=1;r<6;r++){
   const j=3*r;
   for(const off of [j,-j,W*j,-W*j]){
    const diff=depth[k+off]-z;
    if(diff>j*.75)ao+=min(1,(diff/j-.75)*.42)*.024;
   }
   for(let p=-2;p<=2;p++){
    const diff=depth[k-W*j-Math.round((.67+p*.245)*j)]-z-j*.78;
    if(diff>0)shadow+=min(.035,diff*.008);
   }
  }
  const key=max(0,(-.49*a-.78*b+.43*f+.26)/1.26);
  const rim=(1-f)**3;
  const soft=max(0,-.32*a-.46*b+.828*f);
  const glint=max(0,.84*a-.27*b+.47*f);
  const spec=.29*soft**13+.44*soft**74+.34*glint**32;
  const band=metal ? .14*cos(11*b+3*f)+.08*sin(7*a):0;
  for(let q=0;q<3;q++){
   const tint=(paint[k]>>(16-8*q))&255;
   const base=tint*(.41+.65*key+band)+q*7+max(0,b)*[27,10,26][q];
   const lit=base+(255-base)*(.08+.17*rim)+spec*(metal?212:128)+max(0,-b)*12;
   data[4*k+q]=lit*(1-ao)*(1-.51*shadow);
  }
  data[4*k+3]=255;
 }
 ctx.putImageData(img,0,0);
 if(group===5){let seed=group*17+id*233;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 ctx.resetTransform();
 ctx.lineCap='round';
 const fine=(group===4&&[1,6].includes(id))||group===3;
 const alpha=(x,y)=>(x<0||y<0||x>=W||y>=H)?0:data[(y*W+x)*4+3]/255;
 const dirs=[[1,0],[.707,.707],[0,1],[-.707,.707],[-1,0],[-.707,-.707],[0,-1],[.707,-.707]];
 const samples=[[],[],[]];
 for(let k=0;k<W*H*.60;k++){
  const x=random()*W|0,y=random()*H|0;
  if(alpha(x,y)<.78)continue;
  const r=fine?6:11;
  let a=0,b=0,open=0;
  for(const [dx,dy] of dirs){
   const f=1-alpha(Math.round(x+dx*r),Math.round(y+dy*r));
   a+=dx*f;b+=dy*f;open+=f;
  }
  samples[open>2?0:open?1:2].push([x,y,a,b]);
 }
 for(const layer of samples)for(const [x,y,a,b] of layer){
  const k=(y*W+x)*4;
  const curl=.44*Math.cos(x*.105-y*.06)+.32*Math.sin(y*.17+x*.07);
  const tilt=Math.atan2(.72+b,(x-W/2)*.003+a)+curl+(random()-.5)*1.24;
  const long=group===2&&id===4&&y/scale+oy < -31;
  const len=scale*(long?7.4:group===5?4.7:fine?2.45:4.25)*(.35+random()*.97)*(1+Math.min(.4,Math.hypot(a,b)*.18));
  const dx=Math.cos(tilt)*len,dy=Math.sin(tilt)*len;
  const shade=(random()-.48)*79+curl*18-3*Math.min(b,1);
  ctx.strokeStyle='rgba('+Math.round(data[k]+shade)+','+Math.round(data[k+1]+shade)+','+Math.round(data[k+2]+shade)+',.6)';
  ctx.lineWidth=.68+random()*.7;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.52*dx+curl*dy*.38,y+.52*dy-curl*dx*.38,x+dx,y+dy);ctx.stroke();
 }
}

 const result='<image x="'+ox+'" y="'+oy+'" width="'+w+'" height="'+h+'" href="'+localTexture(cvs)+'"/>';
 if(modelCache.size>74)modelCache.delete(modelCache.keys().next().value);
 modelCache.set(cacheKey,result);return result;
}
const hats=['Без шапки','Корона','Колпак','Берет','Помпон','Наушники','Ромашка','Кепка','Бант'].map(x=>[x]);
const items=['Без предмета','Посох','Палочка','Карандаш','Фонарь','Флажок','Кружка','Меч','Сердце'].map(x=>[x]);
const extras=['Без декора','Очки','Шарф','Бабочка','Крылья','Плащ','Румянец','Орбита','Звёзды'].map(x=>[x]);
function accessory(group,id,mat){
 const hatsView=['','-55 -62 110 86','-57 -56 114 80','-55 -54 110 78','-55 -62 110 83','-90 -17 180 98','-8 -33 70 66','-63 -56 118 80','-29 -38 86 72'];
 const itemsView=['','-74 -88 148 164','-66 -86 132 151','-68 -72 136 127','-61 -80 122 131','-44 -76 119 140','-39 -65 95 92','-64 -82 128 131','-60 -69 120 124'];
 const decorView=['','-58 -35 116 70','-82 10 164 93','-39 17 78 58','-110 -50 220 119','-106 -14 212 120','-55 -13 110 57','-94 -20 188 98','-101 -58 202 142'];
 return '<svg class="item" viewBox="'+[,,hatsView,itemsView,decorView][group][id]+'"><g transform="rotate('+(group===3&&id!==6?17:-6)+')">'+model(group,id,mat)+'</g></svg>';
}
// Coat fibres are brushed along the projected surface normal, from the silhouette towards the face.
function coat(ctx,img,n,normals,fur,small,s){
 let seed=7081+s;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const scale=n/200, pixels=img.data;
 const layers=Array.from({length:18},()=>[]);
 for(let z=0;z<(small?9000:130000);z++){
  const i=Math.floor(rand()*n),j=Math.floor(rand()*n),idx=j*n+i;
  if(!pixels[idx*4+3])continue;
  const front=normals[idx*3+2];
  layers[Math.min(17,Math.floor(Math.max(0,front)*18))].push(idx);
 }
 ctx.lineCap='round';
 for(const layer of layers)for(const idx of layer){
  const u=idx% n,v=Math.floor(idx/n),x=u/scale-100,y=v/scale-100;
  const a=normals[idx*3],b=normals[idx*3+1],f=normals[idx*3+2],rnd=rand()-.5;
  const curl=.44*Math.sin(x*.17+y*.085)+.27*Math.cos(y*.25-x*.093)+.1*Math.sin(x*.54+y*.7);
  const polish=.5+.5*Math.sin(.126*x+.06*y+curl);
  const tilt=Math.atan2(.48+b*1.35+.004*y,a*1.4+.22*Math.sin(y*.08)+.005*x)+curl*.77+rnd*(fur ? .62:2.4);
  const tufty=Math.exp(-((x+12)**2/850+(y+57)**2/145));
  const len=scale*(fur?(4+8.8*(1-f)+3.3*polish+7*tufty)*(.51+rand()*.84):(.45+rand()*1.23));
  const dx=Math.cos(tilt)*len,dy=Math.sin(tilt)*len,bend=(rand()-.5)*.49+curl*.47;
  const k=idx*4;
  const light=(fur?22:14)*(1-f)+rnd*20+(rand()-.43)*(fur?63:70)+polish*11-6;
  ctx.lineWidth=small ? .78:scale*(fur ? .21+rand()*.27:.24+rand()*.19);
  ctx.strokeStyle='rgba('+Math.round(pixels[k]+light)+','+Math.round(pixels[k+1]+light)+','+Math.round(pixels[k+2]+light)+','+(fur ? .51:.44)+')';
  ctx.beginPath();ctx.moveTo(u,v);
  if(fur)ctx.quadraticCurveTo(u+dx*.44+dy*bend,v+dy*.44-dx*bend,u+dx,v+dy);
  else ctx.lineTo(u+dx,v+dy);
  ctx.stroke();
 }
}
// Orthographic ray marcher for the rounded solids. Cache rendered surfaces, animate the face separately.
const surfaces=new Map();
const depth=[67,51,33,34,53,38,40,36,39,48,42,38];
let angle=-.41;
function field(s){
 if(s===0)return (x,y,z)=>Math.sqrt(x*x+y*y+z*z)-67;
 if(s===4)return (x,y,z)=>Math.sqrt(.42*x*x+y*y+z*z)-54;
 if(s===9)return (x,y,z)=>Math.sqrt(Math.max(0,Math.abs(x)-35)**2+y*y+z*z)-48;
 if(s===10)return (x,y,z)=>{
  const a=Math.sqrt(x*x+(y-37)**2+z*z)-71,b=y-28;
  return Math.sqrt(Math.max(0,a)**2+Math.max(0,b)**2)+Math.min(0,Math.max(a,b))-9;
 };
 const vertices={
  1:[[-58,-58],[58,-58],[58,58],[-58,58]],
  2:[[0,-78],[84,59],[-84,59]],
  3:[[0,-73],[80,0],[0,73],[-80,0]],
  5:[[0,-72],[73,-18],[45,65],[-45,65],[-73,-18]],
  6:[[-39,-64],[39,-64],[77,0],[39,64],[-39,64],[-77,0]],
  7:[[-46,-55],[46,-55],[83,55],[-83,55]],
  8:[[-76,-45],[76,-45],[76,45],[-76,45]],
  11:[[-28,-64],[28,-64],[65,-28],[65,28],[28,64],[-28,64],[-65,28],[-65,-28]]
 }[s];
 const planes=vertices.map(([x,y],j)=>{
  const [u,v]=vertices[(j+1)%vertices.length],len=Math.hypot(u-x,v-y);
  return [(v-y)/len,(x-u)/len,(y*u-x*v)/len];
 });
 const radius=s===1?20:13;
 return (x,y,z)=>{
  let edge=-200;
  for(let k=0;k<planes.length;k++){
   const p=planes[k],v=x*p[0]+y*p[1]+p[2];
   const rounding=Math.max(0,1-Math.abs(edge-v)/14);
   edge=Math.max(edge,v)+3.5*rounding*rounding;
  }
  const a=edge+radius,b=Math.abs(z)-depth[s]+radius+.00165*(x*x+y*y);
  return Math.sqrt(Math.max(0,a)**2+Math.max(0,b)**2)+Math.min(0,Math.max(a,b))-radius;
 };
}
function solid(s,c,small,hat,item,material){

 const yaw=small?-.41:angle;
 const k=[s,c,yaw,small,material===2,!!(hat&&hat!==6),!!item].join('/');
 if(surfaces.has(k))return surfaces.get(k);
 const canvas=document.createElement('canvas'),n=small?144:520;
 canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(n,n);

 const normals=new Float32Array(n*n*3);
 const rgb=palettes[c][1].slice(1).match(/../g).map(x=>parseInt(x,16));
 const dist=field(s),cos=Math.cos(yaw),sin=Math.sin(yaw);
 const pitch=s===10 ? .075:.21,cp=Math.cos(pitch),sp=Math.sin(pitch);
 function sdf(x,y,z){
  const zz=z*cp+y*sp;
  return dist(x*cos-zz*sin,y*cp-z*sp,x*sin+zz*cos);
 }
 const top=bodies[s][2]+([2,3,5].includes(s)?12:1)-106;
 const cx=depth[s]*sin*.22;
 const cap=hat&&hat!==6;
 const gauss=(a,b)=>Math.exp(-a*a-b*b);
 const warm=[1,.94,.88],cool=[.57,.63,.94],bounce=[.98,.49,.62];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)*200/n-100,y=(j+.5)*200/n-100;
  let z=104,d;
  for(let m=0;m<54;m++){
   d=sdf(x,y,z);if(d<.055||z< -98)break;
   z-=d*.94;
  }
  if(d>.055||z< -98)continue;
  const eps=1.15;
  let a=sdf(x+eps,y,z)-sdf(x-eps,y,z),b=sdf(x,y+eps,z)-sdf(x,y-eps,z),f=sdf(x,y,z+eps)-sdf(x,y,z-eps);
  const size=Math.sqrt(a*a+b*b+f*f)||1;
  a/=size;b/=size;f/=size;
  // Large softbox, cool kicker, low warm bounce and occlusion at the attachment points.
  const key=Math.max(0,(-.51*a-.74*b+.44*f+.26)/1.26);
  const soft=Math.max(0,-.31*a-.45*b+.837*f);
  const bevel=Math.max(0,-.23*a-.695*b+.681*f);
  const kick=Math.max(0,.886*a-.25*b+.385*f);
  const fresnel=Math.pow(1-Math.max(0,f),2.6);
  const sky=Math.max(0,-b),ground=Math.max(0,b);
  const spot=gauss((x+44)/57,(y+35)/64);
  const capY=y-top+.095*(x-cx);
  const ao=cap ? .46*gauss((x-cx-1)/31,(capY-5)/6)+.24*gauss((x-cx-7)/39,(capY-9)/15):0;
  const hand=item ? .34*gauss((x-([2,5,7].includes(s)?50:65))/15,(y-25)/14):0;
  const eyeY=y-(s===2?12:s===10?5:0);
  const face=Math.abs(x-Math.round(sin*depth[s]*.76));
  const lids=gauss((face-22)/8,(eyeY-2)/11);
  const scarf=material===2 ? .37*gauss(x/53,(y-53+.003*x*x)/9):0;
  const occlusion=(1-ao-hand)*(1-.3*lids)*(1-scarf);
  const grain=(((i*73856093 ^ j*19349663)*16807 >>> 8)&255)/255-.5;
  const idx=4*(j*n+i);
  normals[idx*.75]=a;normals[idx*.75+1]=b;normals[idx*.75+2]=f;
  const sheen=.27*soft**15+.18*soft**70+.11*bevel**38;
  const reflected=.21*kick**24+.36*fresnel;
  for(let q=0;q<3;q++){
   const tone=rgb[q]/255;
   const shade=.32+.63*key+.10*sky+.12*spot-.0007*y;
   const diffuse=tone*shade+cool[q]*(.12+.09*a)+.14*ground*bounce[q];
   const lit=diffuse+(1-diffuse)*(.19*spot+.19*sky)+sheen*warm[q]*.09+reflected*cool[q]+.15*ground**8*bounce[q];
   const value=lit*occlusion;
   image.data[idx+q]=255*(value>.89 ? .89+.11*(1-Math.exp(-9*(value-.89))):value)+grain*2;
  }
  image.data[idx+3]=255;
 }
 ctx.putImageData(image,0,0);

 coat(ctx,image,n,normals,true,small,s);
 const src=localTexture(canvas);
 if(surfaces.size>=34){const old=surfaces.keys().next().value;URL.revokeObjectURL(surfaces.get(old));surfaces.delete(old)}
 surfaces.set(k,src);
 return src;
}
function sculpture(s,c,mini,h,i,mat){
 const y=[183,184,184,184,170,186,184,178,170,165,155,183][s];
 return '<ellipse cx="113" cy="'+(y+2)+'" rx="82" ry="13" fill="url(#shadow)" stroke="none"/><ellipse cx="106" cy="'+y+'" rx="46" ry="6" fill="url(#shadow)" stroke="none"/><image x="0" y="6" width="200" height="200" href="'+solid(s,c,mini,h,i,mat)+'"/>';
}
const moods=['Улыбка','Восторг','Подмигивание','Удивление','Соня','Хитринка'];
function expression(id){
 const arc=pair(trim('M71 101Q78 88 85 101',ink,4.2));
 const wink=trim('M115 101Q121 94 130 99',ink,4);
 const rest=pair(trim('M70 98Q78 107 86 98',ink,4));
 const brows=pair(trim('M71 84Q77 79 84 83',ink,2.7));
 const laugh=path('M89 109Q100 112 111 109Q111 125 100 125Q89 125 89 109Z',ink,1)+path('M93 120Q100 115 107 120Q100 128 93 120Z','#fa879e',0);
 const smile=trim('M91 111Q100 123 109 111',ink,3.8);
 const eyes=[eye(78)+eye(122),arc,eye(78)+wink,brows+eye(78)+eye(122),rest,eye(78)+eye(122)+trim('M70 85Q78 78 85 84M115 87L130 85',ink,3.2)];
 const mouth=[smile,laugh,trim('M92 112Q103 121 110 108',ink,3.8),ellipse(100,116,6,7,ink,0),trim('M95 113Q100 117 105 113',ink,3.3),trim('M93 112Q107 120 114 106',ink,3.8)];
 return '<g class="eyes">'+eyes[id]+'</g><g class="happy">'+arc+'</g><g class="smile">'+mouth[id]+'</g><g class="talk">'+ellipse(100,115,6,6,ink,0)+'</g>';
}
function thread(x,y,t){
 return '<g transform="translate('+x+' '+y+') rotate('+t+')" stroke-linecap="round">'+
 '<path d="M-9 0H9" stroke="#812e4b" stroke-opacity=".38" stroke-width="5"/><path d="M-9 0H9" stroke="#ffd584" stroke-width="3"/><path d="M-9 -1H9" stroke="#fff2c2" stroke-width="1"/></g>';
}
function signature(s,yaw,mat,hat){
 const side=yaw>0?-1:1;
 if(mat===0){
 const y=[47,46,74,60,55,60,48,53,60,61,72,48][s];
 return '<g transform="translate('+(100-side*(s===2||s===10?22:34))+' '+y+') rotate(-14)"><g class="charm">'+
 trim('M-3 0 Q12-18 25-8 Q35 0 46-9','#fff6d8',1.45)+
 star(-3,1,11,glass)+dot(13,-11,3.8,cream,0)+star(27,-5,7,milk)+dot(46,-9,3,sea,0)+'</g></g>';
 }
 const x=100+side*([0,2,4,10].includes(s)?41:52);
 return '<g transform="translate('+x+' '+([2,10].includes(s)?112:93)+') rotate(14) scale(.83 1)" class="charm">'+
 '<path d="M0-17L5-6 17-5 8 4 11 16 0 10 -11 16 -8 4 -17-5 -5-6Z" fill="#ffda83" stroke="#ac6447" stroke-width="1.8"/><path d="M0-13L4-4 13-4 6 3 8 12 0 8 -8 12 -6 3 -13-4 -4-4Z" stroke="#fff7d5" stroke-dasharray="2 2" stroke-width="1.1"/>'+
 thread(0,0,45)+thread(0,0,-45)+'</g>';
}
function buttonEye(x){
 return '<g transform="translate('+x+' 100)"><ellipse rx="8.7" ry="10" cy="1" fill="#7d3c42" opacity=".48" stroke="none"/><ellipse rx="8.3" ry="9.4" fill="url(#obsidian)" stroke="#332339" stroke-width="1"/><ellipse rx="5" ry="6" fill="none" stroke="#635267" stroke-width="1"/>'+dot(-1.9,-1.7,1.3,ink,0)+dot(1.9,1.7,1.3,ink,0)+trim('M-2-2L2 2','#ffddbf',1.5)+dot(-3,-5,1.2,milk,0)+'</g>';
}
const sets=[bodies,palettes,hats,items,extras],keys=['shape','color','hat','item','extra'];
function avatar(o,mini=false){
 const mat=0;
 const {shape:s,color:c,hat:h,item:i,extra:e}=o;
 const [,base,light]=palettes[c], [,body,y]=bodies[s];
 const yaw=mini?-.41:angle;
 const faceX=Math.round(Math.sin(yaw)*depth[s]*.76);
 const faceY=s===2?18:s===10?11:6;
 const fill='url(#tint'+c+')';
 const behind=e===4||e===5;
 const compact=[2,3,5,10].includes(s);
 const gearY=y+(compact?8:-4);
 const decoration=e?'<g class="gear" transform="translate('+(100)+' '+(e===1?100:s===10&&e!==6?86:e===7?116:100)+')">'+model(4,e,mat,null,yaw)+'</g>':'';
 const handX=([2,5,7].includes(s)?163:177)+faceX*.38;
 return `<svg class="pet" aria-hidden="true" viewBox="${mini?'-18 -20 248 234':'-25 -14 260 219'}" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <g class="float">${behind?decoration:e===7?'<g transform="translate(100 116)">'+model(4,9,0,null,yaw)+'</g>':''}${sculpture(s,c,mini,h,i,e)}${mini||h||e===8?'':signature(s,yaw,mat,h)}
 <g transform="translate(${faceX} ${faceY})">
 ${pair(ellipse(70,113,13,6,'url(#cheek)',0)+dot(67,110,1.3,'#ffffffbf',0)+dot(71,112,1,'#ffffffb0',0))}
 ${expression(o.face??0)}
 ${e===1?decoration:''}</g>
 ${!behind&&e!==1?decoration:''}
 ${h?'<g class="gear" transform="translate('+(100+faceX*.29)+' '+gearY+') rotate(-6)">'+model(2,h,mat,null,yaw)+'</g>':''}
 ${i?'<g class="prop" transform="translate('+handX+' 116) rotate('+(i===6?0:9)+')">'+model(3,i,mat,null,yaw)+'<g transform="translate(-9 6)">'+model(5,1,mat,base,yaw)+'</g></g>':''}</g></svg>`;
}
$('#defs').innerHTML=satin+finishes+'<radialGradient id="shadow"><stop stop-color="#24144b" stop-opacity=".29"/><stop offset="1" stop-color="#29214b" stop-opacity="0"/></radialGradient>'+palettes.map(([,a,b],k)=>'<linearGradient id="tint'+k+'" x2=".28" y2="1"><stop stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient>').join('');
