// Makes the models that the mascot wears: app/wear/<group>-<number>.bin
//   node scripts/mascot-wear/bake.mjs            all of them
//   node scripts/mascot-wear/bake.mjs hat-3 …    only these
// Every thing is described in models.js with distance fields. Here it turns into triangles, gets its soft shade,
// loses the triangles nobody would miss, and is packed for `unpack` in app/orbit-wear.js.
// The pictures for the buttons are made afterwards, see README.md.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {deflateRawSync} from 'node:zlib';
import {spawn} from 'node:child_process';
import {availableParallelism} from 'node:os';
import {fileURLToPath} from 'node:url';

const here=new URL('./',import.meta.url),app=new URL('../../app/',here),out=new URL('wear/',app);
const read=(name,from=here)=>readFileSync(new URL(name,from),'utf8');
const shapes=read('orbit-shapes.js',app).split("if(typeof document==='undefined'){")[0];
const kit=new Function(shapes+read('orbit-wear.js',app)+read('solids.js')+read('models.js')+'\nreturn {MODELS,FITS,GROUPS,GLASS,bodyOf,sculpt,unpack,fitted,len,unit,sub,cross};')();
const {MODELS,FITS,GROUPS,GLASS,bodyOf,sculpt,unpack,fitted,len}=kit,{abs,min,max,hypot,round,sqrt,floor}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;

const asked=process.argv.slice(2),names=GROUPS.flatMap(group=>MODELS[group].flatMap((m,id)=>m?[`${group}-${id}`]:[]));
mkdirSync(out,{recursive:true});
if(asked.length===1)bake(asked[0]);
else{ // several at a time, each in a process of its own
 const queue=asked.length?asked:names;
 await Promise.all(Array.from({length:min(6,max(1,availableParallelism()-2))},async()=>{
  while(queue.length)await new Promise(done=>spawn(process.execPath,[fileURLToPath(import.meta.url),queue.shift()],{stdio:'inherit'}).on('exit',code=>{if(code)process.exitCode=1;done()}));
 }));
}

function bake(name){
 const started=Date.now(),[group,id]=name.split('-'),body=bodyOf(0),fits=FITS[group][id](body),model=MODELS[group][id](body,fits);
 const J=new Float64Array(9);
 // Where a thing stands while it is made: on the ball
 const parts=model.parts.map((p,i)=>{
  const fit=p.fit||['main'],[first]=fit.map(f=>{if(!fits[f])throw Error(`${name}: no place ${f}`);return fits[f]});
  const o=first.C||first.S?null:first.place(0,0,0,J);
  let m;try{m=sculpt(p.f,p.h||.8,p.middle||[0,0,0])}catch(e){throw Error(`${name}, part ${i}: ${e.message}`)}
  if(!m.P.length)throw Error(`${name}, part ${i} is empty`);
  const open=borders(m.I);if(open)console.log(`${name}, part ${i}: a hole, ${open} open edges; make its distance smaller or its grid finer`);
  return {...p,...m,fit,first,o};
 });
 const world=[];
 for(const p of parts){
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let i=0;i<p.P.length;i++){const a=i%3;lo[a]=min(lo[a],p.P[i]);hi[a]=max(hi[a],p.P[i])}
  if(p.casts===false||p.mat===GLASS||p.flat)continue;
  const c=lo.map((v,i)=>(v+hi[i])/2),R=hypot(...hi.map((v,i)=>v-c[i]));
  for(const f of p.fit){
   if(!p.o){world.push({f:p.f,c,R});continue}
   const [x,y,z]=fits[f].place(0,0,0,J),s=J[0];
   world.push({f:(a,b,d)=>p.f((a-x)*s,b-y,d-z),c:[x+s*c[0],y+c[1],z+c[2]],R});
  }
 }
 const nearest=(x,y,z,limit)=>{let d=min(limit,body.f(x,y,z)-4);for(const p of world)if(len(x-p.c[0],y-p.c[1],z-p.c[2])-p.R<d)d=min(d,p.f(x,y,z));return d};
 const STEPS=[1.6,4,9,18],WEIGHT=[.34,.3,.24,.2];
 const baked=parts.map((p,index)=>{
  const n=p.P.length/3,slots=new Uint8Array(n);
  for(let i=0;i<n;i++)slots[i]=typeof p.slot==='function'?p.slot(p.P[3*i],p.P[3*i+1],p.P[3*i+2]):p.slot;
  const m=simplify(p.P,p.Q,p.I,slots,p.error||.07,p.edge||(p.o?1e9:6)),count=m.P.length/3,ao=new Uint8Array(count);
  const [X,Y,Z]=p.o||[0,0,0],side=p.o?(p.first.place(0,0,0,J),J[0]):1,around=p.flat?(x,y,z,l)=>min(l,p.f(x,y,z)):nearest;
  for(let i=0;i<count;i++){
   const x=side*m.P[3*i]+X,y=m.P[3*i+1]+Y,z=m.P[3*i+2]+Z,a=side*m.N[3*i],b=m.N[3*i+1],c=m.N[3*i+2];let o=0;
   for(let k=0;k<4;k++){const s=STEPS[k];o+=WEIGHT[k]*clamp(1-around(x+a*s,y+b*s,z+c*s,s)/s,0,1.15)}
   ao[i]=round(clamp((1-o)*(p.shade?p.shade(m.P[3*i],m.P[3*i+1],m.P[3*i+2]):1),.06,1)*63);
  }
  if(!p.o&&!p.flat)unbend(m,p.first,`${name}, part ${index}`);
  return {...m,slots:m.slots,ao,about:{fit:p.fit.length===1&&p.fit[0]==='main'?undefined:p.fit,mat:p.mat,hair:p.hair},before:n};
 });
 const file=pack(baked,{colours:model.colours,light:model.light,blush:model.blush});
 writeFileSync(new URL(name+'.bin',out),file);
 const back=unpack(file.buffer.slice(file.byteOffset,file.byteOffset+file.length));
 back.parts.forEach((p,i)=>{const q=baked[i];if(p.n!==q.P.length/3||p.I.length!==q.I.length)throw Error(name+' is packed wrong');
  // The same triangles in any order: their sides add up to the same, and so does a sum that knows where they are
  const sums=(P,I)=>{let sides=0,places=0;for(let t=0;t<I.length;t+=3){const x=[0,1,2].map(j=>P[3*I[t]+j]+P[3*I[t+1]+j]+P[3*I[t+2]+j]);places+=Math.sin(x[0])+Math.sin(x[1]*1.3)+Math.sin(x[2]*.7);for(let j=0;j<3;j++){const u=3*I[t+j],v=3*I[t+(j+1)%3];sides+=hypot(P[u]-P[v],P[u+1]-P[v+1],P[u+2]-P[v+2])}}return [sides,places]};
  const [A,B]=sums(p.P,p.I),[C,D]=sums(q.P,q.I);
  if(abs(A-C)>C*.01||abs(B-D)>sqrt(p.I.length)*.1+1)throw Error(`${name}, part ${i} is packed wrong: ${A} ${C} ${B} ${D}`);
 });
 const made=fitted(back,fits);
 console.log(`${name.padEnd(8)} ${String(round(file.length/1024)).padStart(4)} KB  corners ${baked.reduce((s,b)=>s+b.before,0)} → ${baked.reduce((s,b)=>s+b.P.length/3,0)}  drawn ${made.vertices.byteLength/24}  ${((Date.now()-started)/1000).toFixed(1)} s`);
}

// Edges with a triangle on one side only
function borders(I){
 const seen=new Map();
 for(let t=0;t<I.length;t+=3)for(let j=0;j<3;j++){const a=I[t+j],b=I[t+(j+1)%3],k=a<b?a*4194304+b:b*4194304+a;seen.set(k,(seen.get(k)||0)+1)}
 let open=0;for(const n of seen.values())if(n===1)open++;return open;
}

// From the place on the ball back to the coordinates along the line or the cloth
function unbend(m,fit,name){
 const J=new Float64Array(9),n=m.P.length/3;let worst=0,lost=0,last=null;const row=fit.C?5:fit.m+1;
 const nodes=fit.C?fit.C.map((c,i)=>[c,[i/(fit.C.length-1)*fit.span,0,0]]):fit.S.map((c,i)=>[c,[i%(fit.m+1)/fit.m*fit.width,floor(i/(fit.m+1))/fit.n*fit.height,0]]);
 const solve=(p,start)=>{
  let q=[...start],best=null,left=1e9,pace=1;
  for(let k=0;k<40&&left>.004;k++){
   const at=fit.place(...q,J),d=[p[0]-at[0],p[1]-at[1],p[2]-at[2]],e=hypot(...d);
   if(e<left){left=e;best=[...q]}else pace*=.6;
   const [a,b,c,f,g,h,i,j,l]=J,D=a*(g*l-h*j)-b*(f*l-h*i)+c*(f*j-g*i);
   if(abs(D)<1e-9)break;
   const s=[0,0,0];
   // Cramer's rule for J^T q = d
   const det=(x,y,z,u,v,w,r,t,o)=>x*(v*o-w*t)-y*(u*o-w*r)+z*(u*t-v*r);
   s[0]=det(d[0],f,i,d[1],g,j,d[2],h,l)/D;s[1]=det(a,d[0],i,b,d[1],j,c,d[2],l)/D;s[2]=det(a,f,d[0],b,g,d[1],c,h,d[2])/D;
   const big=max(...s.map(abs));const t=pace*min(1,12/(big||1));
   q=q.map((v,x)=>v+s[x]*t);
  }
  return {q:best,left};
 };
 for(let i=0;i<n;i++){
  const p=[m.P[3*i],m.P[3*i+1],m.P[3*i+2]];
  let close=0,far=1e9;for(let k=0;k<nodes.length;k++){const c=nodes[k][0],d=(c[0]-p[0])**2+(c[1]-p[1])**2+(c[2]-p[2])**2;if(d<far){far=d;close=k}}
  // Other solutions lie on the far side of the body: they fit here, but not on another body
  const room=sqrt(far)*1.5+1.5,fine=t=>t.left<.02&&(fit.C?hypot(t.q[1],t.q[2]):abs(t.q[2]))<room;
  let r=last?solve(p,last):null;
  if(!r||!fine(r))for(const k of [0,1,-1,2,-2,3,-3,row,-row,row+1,-row-1]){const start=nodes[close+k];if(!start)continue;const t=solve(p,start[1]);if(fine(t)){r=t;break}if(!r||!fine(r)&&t.left<r.left)r=t}
  if(!fine(r))lost++;
  last=r.q;
  worst=max(worst,r.left);
  const q=r.q;fit.place(...q,J);
  const a=m.N[3*i],b=m.N[3*i+1],c=m.N[3*i+2],t=[0,3,6].map(k=>J[k]*a+J[k+1]*b+J[k+2]*c),l=hypot(...t)||1;
  for(let k=0;k<3;k++){m.P[3*i+k]=q[k];m.N[3*i+k]=t[k]/l}
 }
 if(lost)console.log(`${name}: ${lost} corners have no good place, off by ${worst.toFixed(2)}`);
}

// Takes away corners that change neither the shape nor the light on it
// `edge`: what is bent to the body later needs corners on the way
function simplify(P,N,I,slots,limit,edge){
 const n=P.length/3,f=I.length/3,Q=new Float64Array(n*10),W=new Float64Array(n),T=Int32Array.from(I),dead=new Uint8Array(n),gone=new Uint8Array(f),faces=Array.from({length:n},()=>[]);
 const normal=(a,b,c)=>{const ux=P[3*b]-P[3*a],uy=P[3*b+1]-P[3*a+1],uz=P[3*b+2]-P[3*a+2],vx=P[3*c]-P[3*a],vy=P[3*c+1]-P[3*a+1],vz=P[3*c+2]-P[3*a+2];return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]};
 for(let t=0;t<f;t++){
  const v=[T[3*t],T[3*t+1],T[3*t+2]],[a,b,c]=normal(...v),l=hypot(a,b,c);for(const k of v)faces[k].push(t);if(!l)continue;
  const x=a/l,y=b/l,z=c/l,d=-(x*P[3*v[0]]+y*P[3*v[0]+1]+z*P[3*v[0]+2]),q=[x*x,x*y,x*z,x*d,y*y,y*z,y*d,z*z,z*d,d*d];
  for(const k of v){W[k]+=l;for(let j=0;j<10;j++)Q[10*k+j]+=q[j]*l}
 }
 const SHADE=.25**2,LIMIT=limit**2;
 const cost=(a,b)=>{ // a goes into b
  const x=P[3*b],y=P[3*b+1],z=P[3*b+2],q=j=>Q[10*a+j]+Q[10*b+j];
  const e=max(0,q(0)*x*x+2*q(1)*x*y+2*q(2)*x*z+2*q(3)*x+q(4)*y*y+2*q(5)*y*z+2*q(6)*y+q(7)*z*z+2*q(8)*z+q(9))/(W[a]+W[b]||1);
  const long=hypot(x-P[3*a],y-P[3*a+1],z-P[3*a+2]),turn=(N[3*a]-N[3*b])**2+(N[3*a+1]-N[3*b+1])**2+(N[3*a+2]-N[3*b+2])**2;
  return long>edge?Infinity:e+SHADE*turn*min(4,long)+long*long*2e-6;
 };
 // A heap of possible steps
 let heap=[],stamp=new Int32Array(n);
 const less=(a,b)=>a.c<b.c,push=x=>{let i=heap.length;heap.push(x);while(i){const p=i-1>>1;if(!less(x,heap[p]))break;heap[i]=heap[p];i=p}heap[i]=x};
 const pop=()=>{const r=heap[0],x=heap.pop();if(heap.length){let i=0;for(;;){let k=2*i+1;if(k>=heap.length)break;if(k+1<heap.length&&less(heap[k+1],heap[k]))k++;if(!less(heap[k],x))break;heap[i]=heap[k];i=k}heap[i]=x}return r};
 const around=a=>{const s=new Set();for(const t of faces[a])if(!gone[t])for(let j=0;j<3;j++)if(T[3*t+j]!==a)s.add(T[3*t+j]);return s};
 const offer=a=>{let best=null;for(const b of around(a)){if(slots[a]!==slots[b])continue;const c=cost(a,b);if(c<LIMIT&&(!best||c<best.c))best={a,b,c}}if(best){best.s=stamp[a];push(best)}};
 const border=new Uint8Array(n);for(let a=0;a<n;a++)for(const b of around(a))if(slots[a]!==slots[b])border[a]=1;
 for(let a=0;a<n;a++)if(!border[a])offer(a);
 while(heap.length){
  const {a,b,s}=pop();
  if(dead[a]||stamp[a]!==s)continue;
  if(dead[b]){stamp[a]++;offer(a);continue}
  const A=around(a),B=around(b);let shared=0;for(const v of A)if(B.has(v))shared++;
  let fine=A.has(b)&&shared===2;
  if(fine)for(const t of faces[a]){
   if(gone[t])continue;
   const v=[T[3*t],T[3*t+1],T[3*t+2]];if(v.includes(b))continue;
   const o=normal(...v),w=normal(...v.map(k=>k===a?b:k)),l=hypot(...o)*hypot(...w),d=o[0]*w[0]+o[1]*w[1]+o[2]*w[2];
   if(d<.3*l||!(hypot(...w)>1e-7)){fine=false;break}
   const k=v.map(k=>k===a?b:k),m=[0,1,2].map(j=>N[3*k[0]+j]+N[3*k[1]+j]+N[3*k[2]+j]);
   if((w[0]*m[0]+w[1]*m[1]+w[2]*m[2])*(o[0]*m[0]+o[1]*m[1]+o[2]*m[2])<0){fine=false;break}
  }
  if(!fine)continue; // it is offered again when something changes nearby
  dead[a]=1;
  for(const t of faces[a]){
   if(gone[t])continue;
   if(T[3*t]===b||T[3*t+1]===b||T[3*t+2]===b){gone[t]=1;continue}
   for(let j=0;j<3;j++)if(T[3*t+j]===a)T[3*t+j]=b;faces[b].push(t);
  }
  faces[b]=faces[b].filter(t=>!gone[t]);faces[a]=null;
  for(let j=0;j<10;j++)Q[10*b+j]+=Q[10*a+j];W[b]+=W[a];
  for(const v of [b,...around(b)])if(!border[v]){stamp[v]++;offer(v)}
 }
 const number=new Int32Array(n).fill(-1),out={P:[],N:[],I:[],slots:[]};
 for(let t=0;t<f;t++){if(gone[t])continue;for(let j=0;j<3;j++){const v=T[3*t+j];if(number[v]<0){number[v]=out.slots.length;out.slots.push(slots[v]);for(let k=0;k<3;k++){out.P.push(P[3*v+k]);out.N.push(N[3*v+k])}}out.I.push(number[v])}}
 return out;
}

/* ---- Packing ---- */
function pack(parts,about){
 const streams=[],heads=[];
 const zig=v=>v<0?-2*v-1:2*v,wide=list=>[Uint8Array.from(list,v=>zig(v)&255),Uint8Array.from(list,v=>zig(v)>>8&255)];
 for(const {P,N,I,slots,ao,about:head} of parts){
  const n=slots.length,f=I.length/3;if(n>65535)throw Error('too many corners in one part: '+n);
  const lo=[0,1,2].map(a=>{let m=1e9;for(let i=a;i<P.length;i+=3)m=min(m,P[i]);return m}),size=max(...[0,1,2].map(a=>{let m=-1e9;for(let i=a;i<P.length;i+=3)m=max(m,P[i]);return m-lo[a]}));
  const step=max(.004,size/32000),Q=Int32Array.from(P,(v,i)=>round((v-lo[i%3])/step));
  const O=new Int16Array(2*n);
  for(let i=0;i<n;i++){
   const s=abs(N[3*i])+abs(N[3*i+1])+abs(N[3*i+2])||1;let x=N[3*i]/s,y=N[3*i+1]/s;
   if(N[3*i+2]<0){const w=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(w))*(y<0?-1:1)}
   O[2*i]=round(x*511);O[2*i+1]=round(y*511);
  }
  const edge=new Map(),key=(a,b)=>a<b?a*65536+b:b*65536+a;
  for(let t=0;t<f;t++)for(let j=0;j<3;j++){const k=key(I[3*t+j],I[3*t+(j+1)%3]);if(!edge.has(k))edge.set(k,[]);edge.get(k).push(t)}
  const number=new Int32Array(n).fill(-1),order=[],turns=[],olds=[],X=[[],[],[]],U=[[],[]],shade=[],told=[],seen=new Uint8Array(f),open=new Map(),stack=[];let rank=0,next=0;
  // The same steps as in `unpack`; numbers here are the old ones
  const corner=(v,a=-1,b,c)=>{
   const before=order[order.length-1];number[v]=order.length;order.push(v);
   for(let j=0;j<3;j++)X[j].push(Q[3*v+j]-(a<0?before===undefined?0:Q[3*before+j]:Q[3*a+j]+Q[3*b+j]-Q[3*c+j])<<16>>16); // 16 bits are enough: it goes round where a scarf closes
   for(let j=0;j<2;j++)U[j].push(O[2*v+j]-(a<0?0:O[2*a+j]+O[2*b+j]>>1));
   shade.push(ao[v]-(a<0?0:ao[a]+ao[b]>>1)&63);told.push(slots[v]);
  };
  const known=v=>{const r=order.length-1-number[v];olds.push(r-rank<<16>>16);rank=r};
  const add=(a,b,c)=>{for(const [p,q,r] of [[a,b,c],[b,c,a],[c,a,b]]){const k=key(p,q);if(open.has(k))open.delete(k);else{open.set(k,r);stack.push(p,q)}}};
  let left=f;
  while(left){
   if(!stack.length){
    while(seen[next])next++;
    const v=[I[3*next],I[3*next+1],I[3*next+2]];seen[next]=1;left--;
    for(const k of v)if(number[k]<0){turns.push(1);corner(k)}else{turns.push(2);known(k)}
    add(...v);continue;
   }
   const q=stack.pop(),p=stack.pop(),k=key(p,q);
   if(!open.has(k))continue;
   const t=edge.get(k).find(t=>!seen[t]);
   if(t===undefined){turns.push(0);open.delete(k);continue}
   seen[t]=1;left--;
   const v=[I[3*t],I[3*t+1],I[3*t+2]].find(x=>x!==p&&x!==q);
   if(number[v]<0){turns.push(1);corner(v,p,q,open.get(k))}else{turns.push(2);known(v)}
   add(q,p,v);
  }
  if(order.length!==n)throw Error('a corner is lost');
  heads.push({...head,n,f,lo:lo.map(v=>+v.toFixed(4)),step,turns:turns.length,olds:olds.length});
  streams.push(Uint8Array.from(turns),...wide(X[0]),...wide(X[1]),...wide(X[2]),...wide(U[0]),...wide(U[1]),Uint8Array.from(shade),Uint8Array.from(told),...wide(olds));
 }
 const head=Buffer.from(JSON.stringify({...about,parts:heads})),plain=Buffer.concat([head,...streams]),packed=deflateRawSync(plain,{level:9}),sizes=Buffer.alloc(8);
 sizes.writeUInt32LE(plain.length,0);sizes.writeUInt32LE(head.length,4);
 return Buffer.concat([sizes,packed]);
}
