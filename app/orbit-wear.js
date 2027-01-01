// What the mascot wears. The models lie ready in wear/, made by scripts/mascot-wear; here they are unpacked and fitted to the body.
// y points down, as on the screen. Goes with orbit-shapes.js.

/* ---- The body a thing is put on ---- */
function bodyOf(s){
 const {sin,cos,PI,min}=Math,f=field(s),eyeY=s===2||s===10?5:-6;
 const ray=(far,inside)=>{let l=0,h=far;for(let i=0;i<16;i++){const r=(l+h)/2;if(inside(r))l=r;else h=r}return l};
 // How far the fur is at the height y: to the side `a` (0 is the front), and in front of the point x
 const reach=(a,y,gap=0)=>ray(150,r=>f(r*sin(a),y,r*cos(a))<=gap),front=(x,y,gap=0)=>ray(120,z=>f(x,y,z)<=gap);
 let top=-90,bottom=20;
 while(f(0,top,0)>0)top+=.5;
 while(f(0,bottom,0)<0&&bottom<90)bottom+=.5;
 // Where a hat of the radius R comes to rest
 const seat=R=>{let y=top;while(y<eyeY-26&&(reach(PI/2,y)+reach(-PI/2,y)+reach(0,y)+reach(PI,y))/4<R)y+=.5;return y};
 const A=1.16,r=reach(A,13);
 return {s,f,eyeY,reach,front,top,bottom,seat,neck:min(eyeY+43,bottom-4),
  paw:[(r+10)*sin(A),14,(r+10)*cos(A)],shoulder:[(r-6)*sin(A),11,(r-6)*cos(A)]};
}

/* ---- Fits: how the coordinates of a model become a place on the body ---- */
// place(a,b,c,J) gives the point and fills J with what a step along a, b and c does
const spot=(x,y,z,side=1)=>({place(a,b,c,J){J.fill(0);J[0]=side;J[4]=J[8]=1;return [x+side*a,y+b,z+c]}});
// Along a line: a goes along it (the whole line is `span` long in the model), b away from the body, c along `up`.
// A line that goes up and down too has no `up`: c is then what is across both the line and the way out of the body
function along(line,{span=300,n=160,closed=false,up=[0,1,0],away=[0,0,0],calm=0}={}){
 const at=i=>closed?(i+n)%n:i;let C=Array.from({length:n+1},(_,i)=>line(i/n));
 for(let k=0;k<calm;k++)C=C.map((p,i)=>i&&i<n?p.map((v,j)=>(C[i-1][j]+2*v+C[i+1][j])/4):p);
 const slope=(list,i)=>{const p=list[closed?at(i+1):Math.min(n,i+1)],q=list[closed?at(i-1):Math.max(0,i-1)],k=n/(closed?2:Math.min(n,i+1)-Math.max(0,i-1));return p.map((v,j)=>(v-q[j])*k)};
 const D=C.map((_,i)=>slope(C,i)),U=D.map((d,i)=>up||unit(cross(d,sub(C[i],away)))),A=D.map((d,i)=>{const a=unit(cross(d,U[i])),o=sub(C[i],away);return a[0]*o[0]+a[1]*o[1]+a[2]*o[2]<0?a.map(v=>-v):a}),E=A.map((_,i)=>slope(A,i)),G=U.map((_,i)=>slope(U,i));
 return {C,span,place(a,b,c,J){
  let t=a/span;if(closed)t-=Math.floor(t);
  const s=Math.max(0,Math.min(1,t)),i=Math.min(n-1,Math.floor(s*n)),k=s*n-i,beyond=t-s,P=[0,0,0];
  for(let j=0;j<3;j++){
   const d=D[i][j]+(D[i+1][j]-D[i][j])*k,v=A[i][j]+(A[i+1][j]-A[i][j])*k,u=U[i][j]+(U[i+1][j]-U[i][j])*k,e=beyond?0:E[i][j]+(E[i+1][j]-E[i][j])*k,g=beyond?0:G[i][j]+(G[i+1][j]-G[i][j])*k;
   P[j]=C[i][j]+(C[i+1][j]-C[i][j])*k+d*beyond+b*v+c*u;
   J[j]=(d+b*e+c*g)/span;J[3+j]=v;J[6+j]=u;
  }
  return P;
 }};
}
// On a cloth: a goes round it, b down it, c away from it
function upon(cloth,{width,height,m=96,n=48}){
 const S=[],w=m+1,size=w*(n+1);
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)S.push(cloth(i/m,j/n));
 const step=(i,j,di,dj)=>{const p=Math.min(m,i+di),q=Math.max(0,i-di),r=Math.min(n,j+dj),s=Math.max(0,j-dj),k=di?m/(p-q):n/(r-s);return sub(S[r*w+p],S[s*w+q]).map(v=>v*k)};
 const U=new Array(size),V=new Array(size),N=new Array(size);
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  const k=j*w+i;U[k]=step(i,j,1,0);V[k]=step(i,j,0,1);
  const q=unit(cross(U[k],V[k])),p=S[k];N[k]=q[0]*p[0]+q[2]*p[2]<0?q.map(v=>-v):q;
 }
 return {S,width,height,m,n,place(a,b,c,J){
  const x=a/width*m,y=b/height*n,i=Math.max(0,Math.min(m-1,Math.floor(x))),j=Math.max(0,Math.min(n-1,Math.floor(y))),s=x-i,t=y-j,k=j*w+i,P=[0,0,0];
  const mid=(L,q)=>(L[k][q]*(1-s)+L[k+1][q]*s)*(1-t)+(L[k+w][q]*(1-s)+L[k+w+1][q]*s)*t;
  for(let q=0;q<3;q++){const o=mid(N,q);P[q]=mid(S,q)+c*o;J[q]=mid(U,q)/width;J[3+q]=mid(V,q)/height;J[6+q]=o}
  return P;
 }};
}
const blend=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25};

// The places every thing needs, in the order of the choices of the editor
const inPaw=b=>({main:spot(b.paw[0]+1,b.paw[1],b.paw[2]+3)});
const both=(x,y,z)=>({left:spot(-x,y,z,-1),right:spot(x,y,z)});
const onFace=(b,x,y,gap)=>spot(x,y,b.front(Math.abs(x),y)+gap);
const through=points=>t=>{const k=t*(points.length-1),i=Math.min(points.length-2,Math.floor(k));return points[i].map((v,j)=>v+(points[i+1][j]-v)*(k-i))};
const {sin,cos,PI,abs,min,max}=Math,TAU=2*PI;
const FITS={
 hat:[,
  b=>({main:spot(0,b.seat(33)+1,0)}),
  b=>({main:spot(0,min(b.seat(36)-6.5,b.top+12),0)}),
  b=>({main:spot(0,min(b.seat(37)-5,b.top+12),0)}),
  b=>{ // the knitted hat is pulled over the head
   const hem=max(b.top+19,b.eyeY-25),x=b.reach(PI/2,hem,4),z=b.reach(0,hem,4)*1.02,tall=hem-b.top+34,C=cos(.07),S=sin(.07);
   const skin=(p,q,r)=>{
    const y=q-hem,k=Math.hypot(p/x,y/tall,r/z),g=Math.hypot(p/x/x,y/tall/tall,r/z/z);
    return blend(b.f(p,q,r)-4,g<1e-6?-tall:k*(k-1)/g,18);
   };
   const head=(u,v)=>{
    const a=TAU*(u-.5),e=PI/2-v*(PI/2+.12),X=sin(a)*cos(e),Y=-sin(e),Z=cos(a)*cos(e);
    let l=0,h=170;for(let i=0;i<15;i++){const r=(l+h)/2;if(skin(X*r,hem+12+Y*r,Z*r)>0)h=r;else l=r}
    const q=12+Y*l;return [C*X*l+S*q,hem+C*q-S*X*l,Z*l];
   };
   return {main:Object.assign(upon(head,{width:380,height:110}),{hem,bare:(p,q,r)=>{const X=C*p-S*(q-hem),Y=hem+C*(q-hem)+S*p;return [skin(X,Y,r),X,Y,r]}}),top:spot(-S*(tall+6),b.top-34,0)};
  },
  b=>{ // the band of the headphones keeps clear of the corners
   const y=b.eyeY+1,x=b.reach(PI/2,y),tall=y-b.top+9,n=72;
   const far=Array.from({length:n+1},(_,i)=>{const a=PI*(i/n-.5),X=sin(a),Y=-cos(a);let l=0,h=170;for(let k=0;k<15;k++){const r=(l+h)/2;if(b.f(X*r,y+Y*r,0)>0)h=r;else l=r}return max(l+6,1/Math.hypot(X/(x+7),Y/tall))});
   const calm=i=>{let d=0,q=0;for(let k=-9;k<=9;k++){const g=10-abs(k);d+=g*far[max(0,min(n,i+k))];q+=g}return max(d/q,far[i])};
   const arc=Array.from({length:n+1},(_,i)=>{const a=PI*(i/n-.5),r=calm(i);return [r*sin(a),y-r*cos(a),0]});
   return {band:along(through(arc),{span:230,n,up:[0,0,1],away:[0,y,0]}),...both(x+2,y,0)};
  },
  b=>{const y=max(b.top+15,b.eyeY-31),x=min(31,b.reach(PI/2,y)*.56);return {main:onFace(b,x,y,3)}},
  b=>({main:spot(0,min(b.seat(41)-7,b.top+13),0)}),
  b=>{const y=max(b.top+11,b.eyeY-38),x=min(31,b.reach(PI/2,y)*.55);return {main:onFace(b,-x,y,6)}},
 ],
 item:[,inPaw,inPaw,inPaw,inPaw,inPaw,inPaw,inPaw,inPaw],
 extra:[,
  b=>{
   const y=b.eyeY-2,z=b.front(22,y)+13.5,rim=22.5+16.4;
   const arm=side=>{
    const from=Math.atan2(rim+2,z-4),line=[[side*rim,y-3,z-1]];
    for(let i=0;i<=8;i++){const a=from+i*.11,r=max(b.reach(a,y-3,8),i?0:Math.hypot(rim+2,z-4));line.push([side*r*sin(a),y-3+max(0,i-6)*3,r*cos(a)])}
    return along(through(line),{span:80,n:72});
   };
   return {main:spot(0,y,z),left:arm(-1),right:arm(1)};
  },
  b=>{
   const y=a=>b.neck-1+3.2*cos(a)+1.4*sin(3*a+1),out=a=>b.reach(a,y(a),4.4),A=.42,r=out(A)+3.2,K=[r*sin(A),y(A)+1,r*cos(A)];
   const tail=(side,length)=>{
    const end=min(b.neck-1+length,b.bottom+6);
    return along(t=>{const h=K[1]+(end-K[1])*t,x=K[0]+side*(3+6*t)+1.5*sin(t*4);return [x,h,max(b.front(x,min(h,b.bottom-6),7.4),K[2]-9)+1+(side<0?2.5:0)]},{span:length,n:40,up:[1,0,0],away:[0,0,-200],calm:12});
   };
   return {main:along(t=>[out(TAU*t)*sin(TAU*t),y(TAU*t),out(TAU*t)*cos(TAU*t)],{span:390,closed:true}),knot:spot(...K),long:tail(1,31),short:tail(-1,24)};
  },
  b=>{const y=b.neck-2;return {main:spot(0,y,b.front(0,y,6)+5)}},
  b=>{const y=-2;return both(min(52,b.reach(PI/2,y)*.62),y,-b.reach(PI,y)*.86-5)},
  b=>{ // the cape lies on the back, hangs straight down from the widest place, and its folds only go outwards
   const floor=min(61,b.bottom)-3,top=b.top*.45;
   const sheet=(u,v)=>{
    const side=2*u-1,a=side*(1.02+.3*v),start=top+7*side*side,y=start+(floor-start)*v,gap=10+1.5*min(1,(y-start)/14);
    let r=0;for(let h=start;h<y;h+=4)r=max(r,b.reach(PI-a,h,gap));
    r=max(r,b.reach(PI-a,y,gap))+7*v*v+4.5*v*(1-cos(5*TAU*u));
    return [r*sin(a),y,-r*cos(a)];
   };
   const edge=sheet(1,0),from=Math.atan2(edge[0],edge[2]),low=min(b.neck+2,b.bottom-10);
   const chain=along(t=>{const a=from*(2*t-1),k=1-abs(2*t-1)**2.2,y=edge[1]+(low-edge[1])*k;return [b.reach(a,y,7)*sin(a),y,b.reach(a,y,7)*cos(a)]},{span:230,up:null});
   return {main:upon(sheet,{width:170,height:95}),collar:along(t=>sheet(t,0),{span:150}),chain,clasp:spot(0,low,b.front(0,low,7)),...both(edge[0],edge[1],edge[2])};
  },
  b=>{const y=b.eyeY+13;return both(38,y,b.front(38,y)+4)},
  b=>{
   const R=max(88,min(104,b.reach(PI/2,10)+24)),D=b.reach(0,0)+36,track=t=>[R*sin(TAU*t),10+19*cos(TAU*t)-15*sin(TAU*t),D*cos(TAU*t)];
   return {main:along(track,{span:520,closed:true}),...Object.fromEntries([['first',.065],['second',.8],['third',.45]].map(([name,t])=>[name,spot(...track(t))]))};
  },
  b=>{
   const place=(side,y,z,gap)=>spot(side*max(64,min(98,b.reach(PI/2,y)+gap)),y,z);
   return {first:place(-1,-32,8,17),second:place(1,-50,0,15),third:place(-1,44,14,14),fourth:place(1,62,10,8)};
  },
 ],
};

/* ---- The files ---- */
// Undoes the deflate compression
function inflate(from,size){
 const out=new Uint8Array(size);let at=0,pos=0,hold=0,have=0;
 const bits=n=>{while(have<n){hold|=from[pos++]<<have;have+=8}const v=hold&(1<<n)-1;hold>>>=n;have-=n;return v};
 const codes=lengths=>{const count=new Uint16Array(16),next=new Uint16Array(16),list=new Uint16Array(lengths.length);for(const l of lengths)count[l]++;count[0]=0;for(let i=1;i<16;i++)next[i]=next[i-1]+count[i-1];lengths.forEach((l,i)=>{if(l)list[next[l]++]=i});return {count,list}};
 const read=({count,list})=>{let code=0,first=0,index=0;for(let l=1;l<16;l++){code|=bits(1);const n=count[l];if(code-n<first)return list[index+code-first];index+=n;first=first+n<<1;code<<=1}throw Error('a damaged model')};
 const LENGTH=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],FAR=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
 for(let last=0;!last;){
  last=bits(1);const type=bits(2);
  if(!type){hold=have=0;const n=from[pos]|from[pos+1]<<8;pos+=4;out.set(from.subarray(pos,pos+n),at);at+=n;pos+=n;continue}
  let letters,spans;
  if(type===1){letters=codes(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));spans=codes(Array(30).fill(5))}
  else{
   const n=bits(5)+257,m=bits(5)+1,k=bits(4)+4,small=Array(19).fill(0),all=[];
   for(let i=0;i<k;i++)small[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);
   const code=codes(small);
   while(all.length<n+m){const v=read(code);if(v<16)all.push(v);else{const [value,times]=v===16?[all[all.length-1],3+bits(2)]:v===17?[0,3+bits(3)]:[0,11+bits(7)];for(let i=0;i<times;i++)all.push(value)}}
   letters=codes(all.slice(0,n));spans=codes(all.slice(n));
  }
  for(;;){
   const v=read(letters);
   if(v<256){out[at++]=v;continue}
   if(v===256)break;
   const l=LENGTH[v-257]+bits(v<265||v===285?0:(v-261)>>2),d=read(spans),far=FAR[d]+bits(d<4?0:(d-2)>>1);
   for(let i=0;i<l;i++,at++)out[at]=out[at-far];
  }
 }
 return out;
}
// A model is a list of parts. Triangles are told one after another, each next to an earlier one, so most corners
// can be guessed and only a small correction is kept. `pack` in scripts/mascot-wear/bake.mjs does the opposite.
function unpack(file){
 const head=new DataView(file),plain=inflate(new Uint8Array(file,8),head.getUint32(0,true)),from=head.getUint32(4,true);
 const about=JSON.parse(new TextDecoder().decode(plain.subarray(0,from)));let at=from;
 const stream=n=>plain.subarray(at,at+=n),wide=n=>{const l=stream(n),h=stream(n);return i=>{const v=l[i]|h[i]<<8;return v>>1^-(v&1)}};
 for(const part of about.parts){
  const {n,f,lo,step}=part,turns=stream(part.turns),news=n*3,[X,Y,Z,U,V]=[0,0,0,0,0].map(()=>wide(n)),shade=stream(n),slots=stream(n),olds=wide(part.olds);
  const Q=new Int32Array(n*3),O=new Int16Array(n*2),I=new Uint16Array(f*3),ao=new Uint8Array(n);
  const edges=new Map(),stack=[],key=(a,b)=>a<b?a*65536+b:b*65536+a;
  let count=0,i=0,turn=0,old=0,rank=0;
  const corner=(a,b,c)=>{
   const k=count++,guess=j=>a<0?k?Q[3*k-3+j]:0:Q[3*a+j]+Q[3*b+j]-Q[3*c+j];
   Q[3*k]=guess(0)+X(k)&65535;Q[3*k+1]=guess(1)+Y(k)&65535;Q[3*k+2]=guess(2)+Z(k)&65535;
   const near=(L,w,j)=>a<0?0:w===1?L[a]+L[b]>>1:L[2*a+j]+L[2*b+j]>>1;
   O[2*k]=near(O,2,0)+U(k);O[2*k+1]=near(O,2,1)+V(k);ao[k]=near(ao,1)+shade[k]&63;
   return k;
  };
  const known=()=>{rank=rank+olds(old++)&65535;return count-1-rank};
  const add=(a,b,c)=>{I[i++]=a;I[i++]=b;I[i++]=c;for(const [p,q,r] of [[a,b,c],[b,c,a],[c,a,b]]){const e=key(p,q);if(edges.has(e))edges.delete(e);else{edges.set(e,r);stack.push(p,q)}}};
  while(i<f*3){
   if(!stack.length){const v=[0,0,0].map(()=>turns[turn++]===1?corner(-1):known());add(...v);continue}
   const q=stack.pop(),p=stack.pop(),e=key(p,q);
   if(!edges.has(e))continue;
   const what=turns[turn++];
   if(!what){edges.delete(e);continue}
   add(q,p,what===1?corner(p,q,edges.get(e)):known());
  }
  const P=new Float32Array(news),N=new Float32Array(news);
  for(let k=0;k<n;k++){
   for(let j=0;j<3;j++)P[3*k+j]=lo[j]+Q[3*k+j]*step;
   let x=O[2*k]/511,y=O[2*k+1]/511,z=1-abs(x)-abs(y);
   if(z<0){const w=x;x=(1-abs(y))*(x<0?-1:1);y=(1-abs(w))*(y<0?-1:1)}
   const m=Math.hypot(x,y,z);N[3*k]=x/m;N[3*k+1]=y/m;N[3*k+2]=z/m;ao[k]*=4;
  }
  Object.assign(part,{P,N,I,ao,slots:slots.slice()});
 }
 return about;
}

/* ---- From a model to what the picture is drawn of ---- */
const HAIR=12,GLASS=9;
// Everything is put in its place; fluff grows here, it is not kept in the files
function fitted(model,fits){
 const places=model.parts.flatMap(part=>(part.fit||['main']).map(name=>({part,fit:fits[name]})));
 const size=places.reduce((n,{part})=>n+part.n+(part.hair?part.hair.n*3:0),0);
 const buffer=new ArrayBuffer(size*24),F=new Float32Array(buffer),S=new Int16Array(buffer),B=new Uint8Array(buffer);
 const solid=[],hair=[],glass=[],J=new Float32Array(9);
 let at=0,seed=77;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const put=(x,y,z,a,b,c,slot,mat,ao,light)=>{
  const f=at*6,s=at*12+6,p=at*24+20;
  F[f]=x;F[f+1]=y;F[f+2]=z;S[s]=a*32767;S[s+1]=b*32767;S[s+2]=c*32767;B[p]=slot;B[p+1]=mat;B[p+2]=ao;B[p+3]=light;return at++;
 };
 for(const {part,fit} of places){
  const {P,N,I,ao,slots,mat,n}=part,base=at;
  for(let i=0;i<n;i++){
   const [x,y,z]=fit.place(P[3*i],P[3*i+1],P[3*i+2],J),a=N[3*i],b=N[3*i+1],c=N[3*i+2];
   let p=a*(J[4]*J[8]-J[5]*J[7])+b*(J[7]*J[2]-J[8]*J[1])+c*(J[1]*J[5]-J[2]*J[4]),q=a*(J[5]*J[6]-J[3]*J[8])+b*(J[8]*J[0]-J[6]*J[2])+c*(J[2]*J[3]-J[0]*J[5]),r=a*(J[3]*J[7]-J[4]*J[6])+b*(J[6]*J[1]-J[7]*J[0])+c*(J[0]*J[4]-J[1]*J[3]);
   const m=(Math.hypot(p,q,r)||1)*(J[0]*(J[4]*J[8]-J[5]*J[7])+J[1]*(J[5]*J[6]-J[3]*J[8])+J[2]*(J[3]*J[7]-J[4]*J[6])<0?-1:1);
   put(x,y,z,p/m,q/m,r/m,slots[i],mat,ao[i],128);
  }
  const into=mat===GLASS?glass:solid;
  for(let i=0;i<I.length;i++)into.push(base+I[i]);
  if(!part.hair)continue;
  const {n:count,l,w=.34,down=.15,mess=.5}=part.hair,areas=new Float64Array(I.length/3);
  let total=0;
  const p=i=>[F[i*6],F[i*6+1],F[i*6+2]];
  for(let t=0;t<areas.length;t++){const a=p(base+I[3*t]),c=cross(sub(p(base+I[3*t+1]),a),sub(p(base+I[3*t+2]),a));areas[t]=total+=Math.hypot(...c)}
  for(let k=0;k<count;k++){
   const goal=(k+rand())/count*total;let lo=0,hi=areas.length-1;while(lo<hi){const m=lo+hi>>1;if(areas[m]<goal)lo=m+1;else hi=m}
   let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
   const [a,b,c]=[0,1,2].map(j=>base+I[3*lo+j]),s=1-u-v,mixed=(L,i,o)=>L[a*i+o]*s+L[b*i+o]*u+L[c*i+o]*v;
   const x=mixed(F,6,0),y=mixed(F,6,1),z=mixed(F,6,2),N=[6,7,8].map(o=>mixed(S,12,o)/32767),j=()=>(rand()-.5)*mess*2;
   const L=l*(.45+rand()*.75),d=unit([N[0]+j(),N[1]+j()+down,N[2]+j()]),e=unit(cross(d,[rand()-.5,rand()-.5,rand()-.5])),light=90+rand()*80,dark=mixed(B,24,22),slot=B[a*24+20];
   hair.push(put(x-e[0]*w,y-e[1]*w,z-e[2]*w,...N,slot,HAIR,dark,light),put(x+e[0]*w,y+e[1]*w,z+e[2]*w,...N,slot,HAIR,dark,light),put(x+d[0]*L,y+d[1]*L,z+d[2]*L,...N,slot,HAIR,min(255,dark+64),min(255,light+70)));
  }
 }
 // The glow of the cheeks: where, how wide, how strong
 const blush=model.blush&&[...fits[model.blush[0]].place(0,0,0,J).slice(0,2),...model.blush.slice(1)];
 const light=model.light&&fits[model.light[0]].place(...model.light.slice(1),J);
 return {vertices:buffer,indices:new Uint32Array([...solid,...hair,...glass]).buffer,solid:solid.length,hair:hair.length,glass:glass.length,light,colours:model.colours,blush};
}
// What a thing does to the fur: a byte for every corner of the body, how light it is; 0 is a hair pressed down by the thing
function press(skin,{vertices,indices,solid,blush}){
 const F=new Float32Array(skin.vertices),S=new Int16Array(skin.vertices),n=F.length/6,roots=n-HAIRS*3,out=new Uint8Array(n).fill(255);
 const V=new Float32Array(vertices),I=new Uint32Array(indices),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],G=2.4,ROOM=15,deep=blush?.25:1;
 if(!solid)return out.buffer;
 for(let i=0;i<solid;i++)for(let a=0;a<3;a++){const v=V[I[i]*6+a];if(v<lo[a])lo[a]=v;if(v>hi[a])hi[a]=v}
 const size=lo.map((v,a)=>{lo[a]=v-ROOM;return Math.ceil((hi[a]-v+2*ROOM)/G)+1}),[A,B]=size,AB=A*B,near=new Uint8Array(AB*size[2]).fill(250);
 // Cells that the thing passes through, then how far the others are from them, in thirds of a cell
 for(let t=0;t<solid;t+=3){
  const [p,q,r]=[0,1,2].map(j=>I[t+j]*6),far=max(...[[p,q],[q,r],[r,p]].map(([a,b])=>Math.hypot(V[a]-V[b],V[a+1]-V[b+1],V[a+2]-V[b+2]))),m=Math.ceil(far/G*1.3);
  for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){
   const u=i/m,v=j/m,w=1-u-v;let k=0;
   for(let a=2;a>=0;a--)k=k*size[a]+Math.floor((V[p+a]*w+V[q+a]*u+V[r+a]*v-lo[a])/G);
   near[k]=0;
  }
 }
 const around=[];for(let z=-1;z<=0;z++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(z<0||y<0||!y&&x<0)around.push([x+y*A+z*AB,2+abs(x)+abs(y)+abs(z)]);
 for(const way of [1,-1])for(let i=AB+A+1,e=near.length-AB-A-1;i<e;i++){const k=way>0?i:near.length-1-i;let d=near[k];if(d)for(const [o,c] of around){const v=near[k+way*o]+c;if(v<d)d=v}near[k]=d}
 const distance=(x,y,z)=>{const i=Math.floor((x-lo[0])/G),j=Math.floor((y-lo[1])/G),k=Math.floor((z-lo[2])/G);return i<0||j<0||k<0||i>=A||j>=B||k>=size[2]?99:near[i+j*A+k*AB]*G/3};
 const dark=i=>{
  const x=F[i*6],y=F[i*6+1],z=F[i*6+2],d=distance(x,y,z);
  if(d===99)return 255;
  const e=distance(x+S[i*12+6]/32767*9,y+S[i*12+7]/32767*9,z+S[i*12+8]/32767*9);
  return max(1,255*(1-deep*(.5*max(0,1-d/9)+.38*max(0,1-e/12))));
 };
 for(let i=0;i<roots;i++)out[i]=dark(i);
 for(let i=roots;i<n;i+=3){
  const x=F[i*6],y=F[i*6+1],z=F[i*6+2],u=F[i*6+12]-x,v=F[i*6+13]-y,w=F[i*6+14]-z;
  if(distance(x,y,z)===99&&distance(x+u,y+v,z+w)===99)continue;
  if([0,.25,.5,.75,1].some(t=>!distance(x+u*t,y+v*t,z+w*t))){out[i]=out[i+1]=out[i+2]=0;continue}
  out[i]=out[i+1]=dark(i);out[i+2]=dark(i+2);
 }
 return out.buffer;
}
const GROUPS=['hat','item','extra'],models=new Map();
// One thing on one body; `null` when its file can't be had, the mascot goes without it then
async function outfit({shape,group,id}){
 const name=group+'-'+id;
 try{
  if(!models.has(name)){
   const answer=await fetch(`wear/${name}.bin`);
   if(!answer.ok)throw Error(answer.status);
   if(models.size>5)models.delete(models.keys().next().value);
   models.set(name,unpack(await answer.arrayBuffer()));
  }
  const thing=fitted(models.get(name),FITS[group][id](bodyOf(shape)));
  thing.fur=press(skinOf(shape),thing);
  return thing;
 }catch(e){console.warn('The mascot goes without',name,e);return null}
}
const skins=new Map();
function skinOf(shape){if(!skins.has(shape)){skins.clear();skins.set(shape,buildBody(shape))}return skins.get(shape)}
