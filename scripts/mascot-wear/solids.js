// Solids as distance fields: a function (x,y,z) that says how far the point is from the surface, below zero inside.
// y points down, as on the screen. `bake.mjs` joins this file with orbit-shapes.js, orbit-wear.js and models.js of the same folder.
const {sqrt,floor,atan2,exp,pow,round}=Math,T=TAU;
const len=(x,y,z)=>sqrt(x*x+y*y+z*z),len2=(x,y)=>sqrt(x*x+y*y),clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* solids: (x,y,z) => distance. y looks down, as on the screen */
const ball=(X,Y,Z,r)=>(x,y,z)=>len(x-X,y-Y,z-Z)-r;
const egg=(X,Y,Z,a,b,c)=>(x,y,z)=>{x-=X;y-=Y;z-=Z;const k=len(x/a,y/b,z/c),q=len(x/a/a,y/b/b,z/c/c);return q<1e-6?-min(a,b,c):k*(k-1)/q};
const stick=(a,b,r,q=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2||1;
 return (x,y,z)=>{x-=a[0];y-=a[1];z-=a[2];const t=clamp((x*d[0]+y*d[1]+z*d[2])/l,0,1);return len(x-d[0]*t,y-d[1]*t,z-d[2]*t)-r-(q-r)*t}};
const ring=(X,Y,Z,R,r,flat=true)=>flat?(x,y,z)=>len2(len2(x-X,z-Z)-R,y-Y)-r:(x,y,z)=>len2(len2(x-X,y-Y)-R,z-Z)-r;
const pair2=(a,b,r)=>min(max(a+r,b+r),0)+len2(max(a+r,0),max(b+r,0))-r; // two limits met with a round edge
const box=(X,Y,Z,a,b,c,r)=>(x,y,z)=>{x=abs(x-X)-a+r;y=abs(y-Y)-b+r;z=abs(z-Z)-c+r;return min(max(x,y,z),0)+len(max(x,0),max(y,0),max(z,0))-r};
function poly(pts){ // distance to a polygon, negative inside
 const n=pts.length;
 return (x,y)=>{
  let d=1e9,s=1;
  for(let i=0,j=n-1;i<n;j=i++){
   const ax=pts[i][0],ay=pts[i][1],ex=pts[j][0]-ax,ey=pts[j][1]-ay,wx=x-ax,wy=y-ay;
   const t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1),bx=wx-ex*t,by=wy-ey*t;
   d=min(d,bx*bx+by*by);
   const a=y>=ay,b=y<pts[j][1],c=ex*wy>ey*wx;
   if(a&&b&&c||!a&&!b&&!c)s=-s;
  }
  return s*sqrt(d);
 };
}
const lathe=(pts,r=0)=>{const p=poly(pts.map(([a,b])=>[a===0?-20:a,b]));return (x,y,z)=>p(len2(x,z),y)-r};
const puff=(shape,w,h,r=0)=>{const k=min(1,h/w);return (x,y,z)=>{const q=max(0,shape(x,y)-r+w);return (len2(q,z*w/h)-w)*k}}; // a pillow of that outline
const plate=(shape,h,r)=>(x,y,z)=>pair2(shape(x,y),abs(z)-h,r);
const starOf=(R,inner=.52,n=5)=>Array.from({length:2*n},(_,i)=>{const a=i*PI/n,r=i%2?R*inner:R;return [r*sin(a),-r*cos(a)]});
const heartOf=R=>Array.from({length:44},(_,i)=>{const t=T*i/44;return [R*sin(t)**3,-R*(.8125*cos(t)-.3125*cos(2*t)-.125*cos(3*t)-.0625*cos(4*t))]});
/* putting together and moving */
const join=(...f)=>(x,y,z)=>{let d=1e9;for(const g of f)d=min(d,g(x,y,z));return d};
const melt=(k,...f)=>(x,y,z)=>{let d=f[0](x,y,z);for(let i=1;i<f.length;i++){const e=f[i](x,y,z),h=max(0,k-abs(d-e))/k;d=min(d,e)-h*h*k*.25}return d};
const cut=(f,g,k=.5)=>(x,y,z)=>{const d=f(x,y,z),e=-g(x,y,z),h=max(0,k-abs(d-e))/k;return max(d,e)+h*h*k*.25};
const at=(f,X,Y,Z)=>(x,y,z)=>f(x-X,y-Y,z-Z);
const rz=(f,a)=>{const c=cos(a),s=sin(a);return (x,y,z)=>f(c*x+s*y,c*y-s*x,z)};
const rx=(f,a)=>{const c=cos(a),s=sin(a);return (x,y,z)=>f(x,c*y+s*z,c*z-s*y)};
const ry=(f,a)=>{const c=cos(a),s=sin(a);return (x,y,z)=>f(c*x+s*z,y,c*z-s*x)};
const fold=(f,n,phase=0)=>(x,y,z)=>{const r=len2(x,z);let a=atan2(x,z)-phase;a-=T/n*round(a*n/T);return f(r*sin(a),y,r*cos(a))}; // n copies round the axis
const grow=(f,k)=>(x,y,z)=>f(x/k,y/k,z/k)*k;
const slope=(f,x,y,z,e=.3)=>{const g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],m=len(...g)||1;return [g[0]/m,g[1]/m,g[2]/m]};
// Puts a flat thing on the surface of `host`, found from `from` along `dir`
function pin(host,from,dir,f,turn=0,sink=0){
 let [x,y,z]=from;const d=unit(dir);
 for(let i=0;i<90;i++){const e=host(x,y,z);if(e<.02)break;x+=d[0]*e*.7;y+=d[1]*e*.7;z+=d[2]*e*.7}
 const n=slope(host,x,y,z,1.2),g=turn?rz(f,turn):f;
 let X=unit(cross([0,1,0],n)),Y=cross(n,X);
 x-=n[0]*sink;y-=n[1]*sink;z-=n[2]*sink;
 return (a,b,c)=>{a-=x;b-=y;c-=z;return g(a*X[0]+b*X[1]+c*X[2],a*Y[0]+b*Y[1]+c*Y[2],a*n[0]+b*n[1]+c*n[2])};
}
// A line in space; after a call `near` holds the place on it
const near={t:0,x:0,y:0,z:0};
function line(pts){
 const n=pts.length-1,P=pts.flat(),L=[0];
 for(let i=0;i<n;i++)L.push(L[i]+len(P[i*3+3]-P[i*3],P[i*3+4]-P[i*3+1],P[i*3+5]-P[i*3+2]));
 const f=(x,y,z)=>{
  let best=1e9;
  for(let i=0,k=0;i<n;i++,k+=3){
   const a=P[k],b=P[k+1],c=P[k+2],dx=P[k+3]-a,dy=P[k+4]-b,dz=P[k+5]-c;
   const t=clamp(((x-a)*dx+(y-b)*dy+(z-c)*dz)/(dx*dx+dy*dy+dz*dz+1e-9),0,1),X=a+dx*t,Y=b+dy*t,Z=c+dz*t;
   const d=(x-X)**2+(y-Y)**2+(z-Z)**2;
   if(d<best){best=d;near.t=(L[i]+(L[i+1]-L[i])*t)/L[n];near.x=X;near.y=Y;near.z=Z}
  }
  return sqrt(best);
 };
 f.length3=L[n];return f;
}
const curve=(fn,n)=>line(Array.from({length:n+1},(_,i)=>fn(i/n)));
const cord=(fn,n,r)=>{const l=curve(fn,n);return typeof r==='number'?(x,y,z)=>l(x,y,z)-r:(x,y,z)=>{const d=l(x,y,z);return d-r(near.t)}};
const bezier=(a,b,c,d)=>t=>{const s=1-t;return a.map((_,i)=>s*s*s*a[i]+3*s*s*t*b[i]+3*s*t*t*c[i]+t*t*t*d[i])};
// Short stitches along a line: fn(t) is the line, out(t) says which way they cross it (none: along it)
const stitches=(fn,n,l,r,across)=>join(...Array.from({length:n},(_,i)=>{
 const t=(i+.5)/n,p=fn(t),q=fn(t+.002),d=across?across(t):unit(sub(q,p));
 return stick(p.map((v,k)=>v-d[k]*l/2),p.map((v,k)=>v+d[k]*l/2),r)}));
// The height of a knitted fabric: u counts columns, v rows
const knit=(u,v)=>{u=abs(u-round(u));const a=.5+.5*cos(T*(v-u*1.1)),b=sin(T*u);return pow(a,.7)*b};
const noise=(()=>{const h=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296};
 return (x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  const l=(a,b)=>mix(h(i,a,b),h(i+1,a,b),x);return mix(mix(l(j,k),l(j+1,k),y),mix(l(j,k+1),l(j+1,k+1),y),z)*2-1}})();
const lumpy=(f,a=.7,s=.09)=>(x,y,z)=>{const d=f(x,y,z);return d>6?d*.9-1.2:(d+a*noise(x*s+9,y*s+5,z*s+2))*.9}; // made by hand

/* ---- Triangles ---- */
function sculpt(shape,h,[X,Y,Z]){ // the grid stands round the point X,Y,Z
 const f=(x,y,z)=>shape(x+X,y+Y,z+Z);
 const N=512,half=N/2,cells=new Map(),corner=new Map();
 const todo=[[0,0,0,N]];
 while(todo.length){
  const [i,j,k,s]=todo.pop(),c=s/2;
  const d=f((i+c-half)*h,(j+c-half)*h,(k+c-half)*h);
  if(d!==d)throw Error('no distance at '+[i,j,k,s]);
  if(abs(d)>s*h*1.05+.5)continue;
  if(cells.size>9e5)throw Error('too big');
  if(s===1){if(min(i,j,k)<2||max(i,j,k)>N-3)throw Error('cut by the grid');cells.set(i+j*N+k*N*N,-1);continue}
  for(let q=0;q<8;q++)todo.push([i+(q&1)*c,j+(q>>1&1)*c,k+(q>>2)*c,c]);
 }
 const value=(i,j,k)=>{const key=i+j*1024+k*1048576;let v=corner.get(key);if(v===undefined)corner.set(key,v=f((i-half)*h,(j-half)*h,(k-half)*h));return v};
 const P=[],Q=[],I=[],C=new Float64Array(8);
 for(const key of cells.keys()){
  const k=floor(key/N/N),j=floor(key/N)%N,i=key%N;let inside=0;
  for(let q=0;q<8;q++)if((C[q]=value(i+(q&1),j+(q>>1&1),k+(q>>2)))<0)inside++;
  if(!inside||inside===8)continue;
  // The surface goes on through a side: the cell behind it is needed too, even if it seemed to be too far away
  for(let a=0;a<3;a++)for(const side of [0,1]){
   let n=0;for(let q=0;q<8;q++)if((q>>a&1)===side&&C[q]<0)n++;
   const next=key+(side?1:-1)*[1,N,N*N][a];if(n&&n<4&&!cells.has(next))cells.set(next,-1);
  }
  let x=0,y=0,z=0,n=0;
  for(let a=0;a<8;a++)for(const bit of [1,2,4]){const b=a|bit;if(b===a||C[a]<0===C[b]<0)continue;
   const t=C[a]/(C[a]-C[b]);x+=(a&1)+(bit===1?t:0);y+=(a>>1&1)+(bit===2?t:0);z+=(a>>2)+(bit===4?t:0);n++}
  x=(i+x/n-half)*h;y=(j+y/n-half)*h;z=(k+z/n-half)*h;
  const ox=x,oy=y,oz=z,e=.3*h+.05;
  let g;
  for(let r=0;r<3;r++){
   g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)].map(v=>v/2/e);
   if(r===2)break;
   const m=g[0]**2+g[1]**2+g[2]**2;if(m<.01)break;
   const d=f(x,y,z)/m;x-=d*g[0];y-=d*g[1];z-=d*g[2];
  }
  if(abs(x-ox)>h||abs(y-oy)>h||abs(z-oz)>h){x=ox;y=oy;z=oz}
  cells.set(key,P.length/3);P.push(x+X,y+Y,z+Z);Q.push(...unit(g));
 }
 const S=[1,N,N*N],K=[1,1024,1048576];
 for(const [key,v] of cells){
  if(v<0)continue;
  const k=floor(key/N/N),j=floor(key/N)%N,i=key%N,ck=i+j*1024+k*1048576,a0=corner.get(ck)<0;
  for(let a=0;a<3;a++){
   if(corner.get(ck+K[a])<0===a0)continue;
   const b=S[(a+1)%3],c=S[(a+2)%3],p=cells.get(key-b),q=cells.get(key-c),r=cells.get(key-b-c);
   if(!(p>=0&&q>=0&&r>=0))continue;
   I.push(v,p,r,v,r,q);
  }
 }
 corner.clear();cells.clear();
 return {P,Q,I};
}
