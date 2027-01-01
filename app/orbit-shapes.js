// The mascot's body and face: 3D geometry and the small pictures on the buttons. What it wears is in orbit-wear.js.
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
const ink='#262538';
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
// The face, and the arm when there is something in the paw. What the mascot wears is in orbit-wear.js
function buildParts({shape:s,face,item}){
 const {sin,cos,PI,min,max,abs}=Math,T=2*PI,f=field(s),points=[],indices=[];
 let kind=0,arm=0;
 const surface=(x,y)=>{let l=0,h=90;for(let i=0;i<10;i++){const z=(l+h)/2;if(f(x,y,z)>0)h=z;else l=z}return l};
 function mesh(c,fn,m=40,n=16){
  const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),k=kind;
  weave(fn,...detail(m,n),(p,q)=>points.push([...p,...q,...rgb,k])-1,indices);
 }
 function ball(c,x,y,z,a,b=a,d=a){
  mesh(c,(u,v)=>{const t=T*u,l=(v-.5)*PI;return [x+a*sin(t)*cos(l),y+b*sin(l),z+d*cos(t)*cos(l)]},32,22);
 }
 function tube(c,r,fn,count=64){
  mesh(c,(u,v)=>{
   const p=fn(u),d=unit(sub(fn(min(1,u+.001)),fn(max(0,u-.001)))),a=unit(cross(d,abs(d[2])>.94?[0,1,0]:[0,0,1])),b=cross(d,a);
   return p.map((x,i)=>x+r*(a[i]*cos(T*v)+b[i]*sin(T*v)));
  },count,14);
 }
 if(item){ // an arm in the same fur, closed round the thing
  const {paw:[x,y,z],shoulder}=bodyOf(s),from=sub(shoulder,[x-2,y,z]),long=Math.hypot(...from),d=unit(from),up=unit(cross(d,[0,1,0])),side=cross(d,up);
  const fur=`#${SHADE.toString(16)}0000`,hairs=[];
  let seed=97;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  kind=1;
  // The paw is a ball that narrows into the arm
  const skin=(u,v)=>{
   const t=v*1.4-.4,w=t<0?PI/2*(1+t/.4):PI/2,r=t<0?11*sin(w):11-1.2*min(1,t*3),k=t<0?-11*cos(w):long*t;
   return [0,1,2].map(i=>[x-2,y,z][i]+d[i]*k+r*(up[i]*cos(T*u)+side[i]*sin(T*u)));
  };
  mesh(fur,skin,40,28);
  arm=indices.length;
  for(let i=0;i<5200;i++){
   const u=rand(),v=rand()**.8*.8,p=skin(u,v),q=unit(cross(sub(skin(u+.01,v),p),sub(skin(u,v+.01),p))),o=sub(p,[x-2,y,z]),way=q[0]*o[0]+q[1]*o[1]+q[2]*o[2]<0?-1:1,n=q.map(a=>a*way);
   const L=(3.5+rand()*4.5),tip=p.map((a,j)=>a+n[j]*L+(j===1?2.2:0)+rand()*4-2),w=unit(cross(n,[rand()-.5,rand()-.5,rand()-.5])),light=Math.round((.76+rand()*.36)*SHADE);
   hairs.push([p.map((a,j)=>a-w[j]*.8),p.map((a,j)=>a+w[j]*.8),tip].map((a,j)=>points.push([...a,...n,light,0,0,j===2?2:1])-1));
  }
  indices.push(...hairs.flat());
 }
 const eyeY=s===2||s===10?5:-6,Z=surface(22,eyeY)+6,Y=eyeY,M=surface(0,Y+14)+7;
 for(const x of [-22,22]){
  if(face===1||face===4||face===2&&x>0){
   kind=4;tube(ink,2.4,t=>[x+16*t-8,Y+(face===4?5:-5)*sin(t*PI),Z+2]);
  }else{
   kind=3;ball('#1c162e',x,Y,Z,8.5,11,6);ball('#fffefe',x-2.7,Y-4,Z+5.4,2.35);ball('#afa7df',x+3,Y+4,Z+5.2,1.1);
  }
  kind=4;
  if(face===3||face===5)tube(ink,1.55,t=>[x-7+14*t,Y-16-3*sin(PI*t)+(face===5?3*t:0),Z+1]);
 }
 kind=5;
 if(face===3)ball(ink,0,Y+22,M,5,7,3);
 else if(face===1){ball(ink,0,Y+17,M,11,8,4);ball('#ffafa5',0,Y+21,M+3,7,3,2)}
 else tube(ink,2.1,t=>[(t-.5)*(face===4?10:19),Y+12+sin(PI*t)*(face===4?2:5)-(face===2||face===5?4*t:0),M]);
 const packed=vertices(points.length);
 for(const p of points)packed.add(...p);
 return {vertices:packed.buffer,indices:new Uint32Array(indices).buffer,eyeY,arm};
}

// The arm and the things need the code of orbit-wear.js. On a page it is already there
const wardrobe=()=>{if(!self.outfit)importScripts('orbit-wear.js')};
const jobs={
 body:({shape})=>buildBody(shape),
 parts({profile}){wardrobe();return buildParts(profile)},
 solid:({shape,color,small,worn={}})=>asPicture(solid(shape,color,small,worn)),
 wear(job){wardrobe();return outfit(job)},
};
async function asPicture({canvas,box}){
 const blob=await(canvas.convertToBlob?canvas.convertToBlob():new Promise(done=>canvas.toBlob(done)));
 return {blob,box};
}
if(typeof document==='undefined'){
 onmessage=async({data})=>{
  let result;
  // A job that fails is still answered, or everything after it would wait forever
  try{result=await jobs[data.type](data)}catch(e){console.warn(e);return postMessage({failed:true})}
  postMessage(result,['vertices','indices','fur'].map(key=>result?.[key]).filter(Boolean));
 };
}
