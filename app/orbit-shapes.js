// The mascot's shapes: 3D geometry and the small pictures on the buttons.
// orbit.js asks for them from a worker, so the screen never waits; the same file also runs on the page where a worker can't draw.
// The names of the colours and shapes are in lang.js, in the same order
const palettes=[['#b3a5f2','#eee9ff'],['#6bd6b1','#dbfff2'],['#7eb4fe','#dcefff'],['#ff996f','#ffead9'],['#fcc948','#fff6bd'],['#f391b4','#ffe2ec'],['#acda55','#f2ffc4'],['#57d2de','#e0ffff'],['#c6d1de','#fff'],['#8170d4','#dfd8ff'],['#ea6b78','#ffdad2'],['#c4936d','#fff1d4']];
const bodies=[
 ['M100 39a67 67 0 1 1 0 134a67 67 0 1 1 0-134Z',39],
 ['M37 43H163V169H37Z',43],
 ['M100 36L180 166H20Z',36],
 ['M100 35L181 106L100 177L19 106Z',35],
 ['M100 52a82 54 0 1 1 0 108a82 54 0 1 1 0-108Z',52],
 ['M100 36L174 90L146 176H54L26 90Z',36],
 ['M61 39H139L178 106L139 173H61L22 106Z',39],
 ['M54 49H146L182 163H18Z',49],
 ['M21 57H179V155H21Z',57],
 ['M65 58H135A48 48 0 0 1 135 154H65A48 48 0 0 1 65 58Z',58],
 ['M20 143A80 80 0 0 1 180 143Z',63],
 ['M72 39H128L167 78V134L128 173H72L33 134V78Z',39]];
const ink='#262538',butter='#c5d0da',cream='#fafaf6',berry='#3d4149',sea='#2c998a',denim='#22252b',iris='#434750',pinkfelt='#ffafa5',cocoa='#26252a',bluefelt='#aacedc';
const depth=[67,51,33,34,53,38,40,36,39,48,42,38];
const TURN=-.41; // how far the drawn pictures are turned to the left
function blank(width,height){
 if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(width,height);
 return Object.assign(document.createElement('canvas'),{width,height});
}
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
// Simple solids on top of `mesh` and `tube`, which belong to whoever draws: the picture or the 3D model
function solids(mesh,tube,ballDetail){
 const {sin,cos,PI}=Math,T=2*PI;
 function ball(c,x,y,z,a,b=a,d=a){
  mesh(c,(u,v)=>{const t=T*u,l=(v-.5)*PI;return [x+a*sin(t)*cos(l),y+b*sin(l),z+d*cos(t)*cos(l)]},...ballDetail)
 }
 function lathe(c,profile){
  mesh(c,(u,v)=>{const [r,y,x=0]=profile[Math.round(v*(profile.length-1))];return [x+r*sin(T*u),y,r*cos(T*u)]},80,profile.length-1)
 }
 function ring(c,x,y,z,r,q,vertical=false){
  mesh(c,(u,v)=>{const a=r+q*cos(T*v),b=q*sin(T*v);return [x+a*sin(T*u),y+(vertical?a*cos(T*u):b),z+(vertical?b:a*cos(T*u))]},80,24)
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
 return {mesh,tube,ball,lathe,ring,line,burst,bow,stick};
}
// Hats (2), things in the paw (3), decorations (4) and the paw itself (5)
function prop(group,id,handColor,{mesh,tube,ball,lathe,ring,line,burst,bow,stick}){
 const {sin,cos,PI,min}=Math,T=2*PI;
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
}
function model(group,id,handColor){
 const [ox,oy,w,h]=group===2?[-100,-75,200,164]:group===3?[-55,-97,110,178]:group===4?[-114,-76,228,180]:[-24,-24,48,48];
 const scale=4,W=w*scale,H=h*scale;
 const canvas=blank(W,H),ctx=canvas.getContext('2d'),img=ctx.createImageData(W,H),data=img.data;
 const depth=new Float32Array(W*H).fill(-500),paint=new Uint32Array(W*H);
 const {sin,cos,sqrt,PI,abs,max,min}=Math,T=2*PI;
 const yaw=TURN*(group===4 ? .42:.82),tilt=group===4 ? .1:group===3&&id===6 ? .39:.24;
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
 prop(group,id,handColor,solids(mesh,tube,[56,32]));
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
 if(group===5)handFur(ctx,data,W,H,scale,id);
 return {canvas,box:[ox,oy,w,h]};
}
function handFur(ctx,data,W,H,scale,id){
 let seed=5*17+id*233;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 ctx.lineCap='round';
 const alpha=(x,y)=>(x<0||y<0||x>=W||y>=H)?0:data[(y*W+x)*4+3]/255;
 const dirs=[[1,0],[.707,.707],[0,1],[-.707,.707],[-1,0],[-.707,-.707],[0,-1],[.707,-.707]];
 const samples=[[],[],[]];
 for(let k=0;k<W*H*.60;k++){
  const x=random()*W|0,y=random()*H|0;
  if(alpha(x,y)<.78)continue;
  let a=0,b=0,open=0;
  for(const [dx,dy] of dirs){
   const f=1-alpha(Math.round(x+dx*11),Math.round(y+dy*11));
   a+=dx*f;b+=dy*f;open+=f;
  }
  samples[open>2?0:open?1:2].push([x,y,a,b]);
 }
 for(const layer of samples)for(const [x,y,a,b] of layer){
  const k=(y*W+x)*4;
  const curl=.44*Math.cos(x*.105-y*.06)+.32*Math.sin(y*.17+x*.07);
  const tilt=Math.atan2(.72+b,(x-W/2)*.003+a)+curl+(random()-.5)*1.24;
  const len=scale*4.7*(.35+random()*.97)*(1+Math.min(.4,Math.hypot(a,b)*.18));
  const dx=Math.cos(tilt)*len,dy=Math.sin(tilt)*len;
  const shade=(random()-.48)*79+curl*18-3*Math.min(b,1);
  ctx.strokeStyle='rgba('+Math.round(data[k]+shade)+','+Math.round(data[k+1]+shade)+','+Math.round(data[k+2]+shade)+',.6)';
  ctx.lineWidth=.68+random()*.7;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.52*dx+curl*dy*.38,y+.52*dy-curl*dx*.38,x+dx,y+dy);ctx.stroke();
 }
}
// Coat fibres are brushed along the projected surface normal, from the silhouette towards the face.
function coat(ctx,img,n,normals,small,s){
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
  const tilt=Math.atan2(.48+b*1.35+.004*y,a*1.4+.22*Math.sin(y*.08)+.005*x)+curl*.77+rnd*.62;
  const tufty=Math.exp(-((x+12)**2/850+(y+57)**2/145));
  const len=scale*(4+8.8*(1-f)+3.3*polish+7*tufty)*(.51+rand()*.84);
  const dx=Math.cos(tilt)*len,dy=Math.sin(tilt)*len,bend=(rand()-.5)*.49+curl*.47;
  const k=idx*4;
  const light=22*(1-f)+rnd*20+(rand()-.43)*63+polish*11-6;
  ctx.lineWidth=small ? .78:scale*(.21+rand()*.27);
  ctx.strokeStyle='rgba('+Math.round(pixels[k]+light)+','+Math.round(pixels[k+1]+light)+','+Math.round(pixels[k+2]+light)+',.51)';
  ctx.beginPath();ctx.moveTo(u,v);
  ctx.quadraticCurveTo(u+dx*.44+dy*bend,v+dy*.44-dx*bend,u+dx,v+dy);
  ctx.stroke();
 }
}
// Ray marcher for the body: the small one is for the buttons, the big one for phones without WebGL 2.
// `worn` says which shadows fall on it: {cap, item, scarf}.
function solid(s,c,small,worn){
 const n=small?144:520,canvas=blank(n,n);
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(n,n);
 const normals=new Float32Array(n*n*3);
 const rgb=palettes[c][0].slice(1).match(/../g).map(x=>parseInt(x,16));
 const dist=field(s),cos=Math.cos(TURN),sin=Math.sin(TURN);
 const pitch=s===10 ? .075:.21,cp=Math.cos(pitch),sp=Math.sin(pitch);
 function sdf(x,y,z){
  const zz=z*cp+y*sp;
  return dist(x*cos-zz*sin,y*cp-z*sp,x*sin+zz*cos);
 }
 const top=bodies[s][1]+([2,3,5].includes(s)?12:1)-106;
 const cx=depth[s]*sin*.22;
 const {cap,item,scarf:scarfed}=worn;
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
  const scarf=scarfed ? .37*gauss(x/53,(y-53+.003*x*x)/9):0;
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
 coat(ctx,image,n,normals,small,s);
 return {canvas,box:[0,6,200,200]};
}

/* ---- 3D geometry ---- */
// One vertex is 24 bytes: position (3 floats), normal (3 shorts and a spare one), colour and kind (4 bytes).
// Kinds: 0 smooth, 1 fur at the root, 2 fur at the tip, 3 an open eye, 4 a closed eye or a brow, 5 the mouth. Fur keeps only its brightness,
// the colour itself is given when drawing, so another colour needs no new body.
const STRIDE=24,KIND=50,SHADE=200;
function vertices(count){
 const buffer=new ArrayBuffer(count*STRIDE),place=new Float32Array(buffer),normal=new Int16Array(buffer),paint=new Uint8Array(buffer);
 let at=0;
 return {buffer,add(x,y,z,a,b,c,red,green,blue,kind){
  const f=at*6,s=at*12+6,p=at*24+20;
  place[f]=x;place[f+1]=y;place[f+2]=z;
  normal[s]=Math.round(a*32767);normal[s+1]=Math.round(b*32767);normal[s+2]=Math.round(c*32767);
  paint[p]=red;paint[p+1]=green;paint[p+2]=blue;paint[p+3]=kind*KIND;
  return at++;
 }};
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const unit=a=>{const m=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/m,a[1]/m,a[2]/m]};
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
// A surface fn(u,v) as a grid of triangles
function weave(fn,m,n,add,indices){
 const grid=[];
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++)grid.push(fn(i/m,j/n));
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
  const k=i*(n+1)+j;
  const normal=unit(cross(sub(grid[i<m?k+n+1:k],grid[i?k-n-1:k]),sub(grid[j<n?k+1:k],grid[j?k-1:k])));
  const l=add(grid[k],normal);
  if(i&&j)indices.push(l,l-1,l-n-2,l,l-n-2,l-n-1);
 }
}
const detail=(m,n)=>[Math.ceil(m*.75),n<12?n:Math.ceil(n*.75)];
const HAIRS=49000;
function buildBody(s){
 const {sin,cos,PI,abs}=Math,T=2*PI,f=field(s),[m,n]=detail(144,90);
 const out=vertices((m+1)*(n+1)+HAIRS*3),indices=[];
 function sample(u,v){
  const b=(v-.5)*PI,x=sin(T*u)*cos(b),y=sin(b),z=cos(T*u)*cos(b);
  let l=0,h=120;
  for(let i=0;i<12;i++){const r=(l+h)/2;if(f(r*x,r*y,r*z)>0)h=r;else l=r}
  return [x*l,y*l,z*l];
 }
 weave(sample,m,n,(p,q)=>out.add(p[0],p[1],p[2],q[0],q[1],q[2],SHADE,0,0,1),indices);
 let seed=341;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<HAIRS;i++){
  const [x,y,z]=sample(rand(),.5+Math.asin(rand()*2-1)/PI);
  const q=unit([f(x+.6,y,z)-f(x-.6,y,z),f(x,y+.6,z)-f(x,y-.6,z),f(x,y,z+.6)-f(x,y,z-.6)]),[a,b,c]=q;
  const curl=sin(x*.14+y*.08+z*.06)+cos(y*.21-x*.09),len=(4+rand()*7)*(z>15&&abs(x)<42&&abs(y)<26?.48:1);
  const tx=x+a*len+curl*1.6+rand()*4-2,ty=y+b*len+3+rand()*4-2,tz=z+c*len+rand()*4-2;
  const w=unit(cross(q,[rand()-.5,rand()-.5,rand()-.5])),shade=Math.round((.76+rand()*.36)*SHADE);
  const k=out.add(x-w[0]*.86,y-w[1]*.86,z-w[2]*.86,a,b,c,shade,0,0,1);
  out.add(x+w[0]*.86,y+w[1]*.86,z+w[2]*.86,a,b,c,shade,0,0,1);
  out.add(tx,ty,tz,a,b,c,shade,0,0,2);
  indices.push(k,k+1,k+2);
 }
 return {vertices:out.buffer,indices:new Uint32Array(indices).buffer};
}
// The face and everything the mascot wears
function buildParts({shape:s,color,face,hat,item,extra}){
 const {sin,cos,PI,min,max,abs}=Math,T=2*PI,tint=palettes[color][0],f=field(s);
 const points=[],indices=[];
 let origin=[0,0,0],roll=0,kind=0;
 const surface=(x,y)=>{let l=0,h=90;for(let i=0;i<10;i++){const z=(l+h)/2;if(f(x,y,z)>0)h=z;else l=z}return l};
 function mesh(c,fn,m=40,n=16){
  const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),C=cos(roll),S=sin(roll),[ox,oy,oz]=origin,k=kind;
  const placed=(u,v)=>{const [x,y,z]=fn(u,v);return [ox+C*x-S*y,oy+C*y+S*x,oz+z]};
  weave(placed,...detail(m,n),(p,q)=>points.push([...p,...q,...rgb,k])-1,indices);
 }
 function tube(c,r,fn,count=64){
 const R=t=>typeof r==='function'?r(t):r;
 mesh(c,(u,v)=>{
 const p=fn(u),d=unit(sub(fn(min(1,u+.001)),fn(max(0,u-.001)))),a=unit(cross(d,abs(d[2])>.94?[0,1,0]:[0,0,1])),b=cross(d,a);
 return p.map((x,i)=>x+R(u)*(a[i]*cos(T*v)+b[i]*sin(T*v)))
 },count,14);
 }
 // The cape lies on the fur of the back, hangs straight down from the widest place, and its folds only go outwards
 function cape(){
  const reach=(a,y,gap)=>{let l=0,h=140;for(let i=0;i<12;i++){const r=(l+h)/2;if(f(r*sin(a),y,-r*cos(a))>gap)h=r;else l=r}return l};
  let floor=30;while(floor<61&&f(0,floor,0)<0)floor++;
  const top=(bodies[s][1]-106)*.45;
  const cloth=(u,v)=>{
   const side=2*u-1,a=side*(1.02+.3*v),start=top+7*side*side,y=start+(floor-3-start)*v;
   const gap=11+1.5*min(1,(y-start)/14); // the collar sits a little deeper in the fur
   let r=reach(a,y,gap);
   for(let above=start;above<y;above+=4)r=max(r,reach(a,above,gap));
   r+=7*v*v+4.5*v*(1-cos(5*T*u));
   return [r*sin(a),y,-r*cos(a)];
  };
  mesh(berry,cloth,96,28);
  tube(berry,4,t=>cloth(t,0),60);
  for(const u of [0,1])ball(berry,...cloth(u,0),4);
 }
 const tools=solids(mesh,tube,[32,22]),{ball,line,ring}=tools,wear=(group,id)=>prop(group,id,tint,tools);
 const eyeY=s===2||s===10?5:-6;
 const Z=surface(22,eyeY)+6,Y=eyeY,M=surface(0,Y+14)+7;
 for(let x of [-22,22]){
 if(face===1||face===4||face===2&&x>0){
 kind=4; tube(ink,2.4,t=>[x+16*t-8,Y+(face===4?5:-5)*sin(t*PI),Z+2]);
 }else{
 kind=3;ball('#1c162e',x,Y,Z,8.5,11,6);ball('#fffefe',x-2.7,Y-4,Z+5.4,2.35);ball('#afa7df',x+3,Y+4,Z+5.2,1.1);
 }
 kind=4;
 if(face===3||face===5)tube(ink,1.55,t=>[x-7+14*t,Y-16-3*sin(PI*t)+(face===5?3*t:0),Z+1])
 }
 kind=5;
 if(face===3)ball(ink,0,Y+22,M,5,7,3);
 else if(face===1){ball(ink,0,Y+17,M,11,8,4);ball(pinkfelt,0,Y+21,M+3,7,3,2)}
 else tube(ink,2.1,t=>[(t-.5)*(face===4?10:19),Y+12+sin(PI*t)*(face===4?2:5)-(face===2||face===5?4*t:0),M]);
 kind=0;
 if(hat){
 origin=[0,bodies[s][1]-106+([2,3,5].includes(s)?13:-3),0];roll=hat===5?0:-.12;
 if(hat===6||hat===8)origin=[0,Y-24,surface(22,Y-24)+6];
 wear(2,hat);
 }
 if(item){origin=[80,13,28];roll=item===6?0:.15;wear(3,item);origin=[73,14,30];wear(5,1);ball(tint,-13,1,-6,16,10,12)}
 roll=0;origin=[0,0,0];
 if(extra===7||extra===2){
 const orbit=extra===7,R=orbit?101:76,D=depth[s]+(orbit?37:11);
 const track=t=>[R*sin(t*T),orbit?10+19*cos(t*T)-15*sin(t*T):37+4*cos(t*T),D*cos(t*T)];
 tube(orbit?butter:berry,orbit?2:10,track,180);
 if(orbit){const p=track(.07);ball(sea,...p,7);ring(butter,...p,8,1.35,true)}
 else{tube(cream,1.6,t=>track(t).map((v,i)=>i===1?v+10:v),150);line(berry,10,track(.08),[53,73,D]);ball(butter,37,42,D,6)}
 }else if(extra===5)cape();
 else if(extra){
 origin=({1:[0,Y,Z+9],3:[0,Y+1,surface(0,Y+44)+9],4:[0,0,-depth[s]*.62],6:[0,Y,surface(37,Y+14)+6]})[extra]||[0,0,0];wear(4,extra)
 }
 const packed=vertices(points.length);
 for(const p of points)packed.add(...p);
 return {vertices:packed.buffer,indices:new Uint32Array(indices).buffer,eyeY};
}

const jobs={
 body:({shape})=>buildBody(shape),
 parts:({profile})=>buildParts(profile),
 solid:({shape,color,small,worn={}})=>asPicture(solid(shape,color,small,worn)),
 model:({group,id,tint})=>asPicture(model(group,id,tint)),
};
async function asPicture({canvas,box}){
 const blob=await(canvas.convertToBlob?canvas.convertToBlob():new Promise(done=>canvas.toBlob(done)));
 return {blob,box};
}
if(typeof document==='undefined')onmessage=async({data})=>{
 const result=await jobs[data.type](data);
 postMessage(result,[result.vertices,result.indices].filter(Boolean));
};
