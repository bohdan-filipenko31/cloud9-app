// What the mascot wears, in the order of the choices of the editor. Every thing has colours of its own.
// A model is a list of parts: a solid (solids.js), the slot of its colour, its material, and
//   h      the size of the grid the triangles are made on (smaller is finer)
//   fit    the place on the body, see FITS in app/orbit-wear.js; a part with two places is drawn twice, mirrored
//   hair   fluff: {n: how many, l: how long, w: how wide, down, mess}
//   error  how far the surface may move when needless triangles are taken away
//   flat   it is made flat, in the coordinates of the cloth it lies on; `middle` is the middle of the grid then
const MAIN=0,ACCENT=1,GOLD=2,CREAM=3,DARK=4,GEM=5,GLOW=6,WOOD=7,LENS=8,COCOA=9,SILVER=10,SOFT=11;
const FELT=0,WOOL=1,CLAY=2,VINYL=3,METAL=4,VELVET=5,GLAZE=6,TIMBER=7,LIGHT=8,JEWEL=10,LEATHER=11,JELLY=13,SATIN=14;
const PLAIN=['#8e1838','#27346e','#f0b94e','#fbf3e4','#2b1712','#d3163f','#ffb648','#8a5530','#ffffff','#4a2413','#dfe4ee','#e88c96'];
function thing(colours,move=f=>f){
 const parts=[];
 return {parts,colours:PLAIN.map((c,i)=>colours[i]||c),add(f,slot,mat,o={}){
  const g=o.fit||o.flat?f:move(f);
  if(typeof slot==='function'){const s=slot;slot=(x,y,z)=>{g(x,y,z);return s(near.t,x,y,z)}}
  parts.push({f:g,slot,mat,...o});
 }};
}
const star=(R,w,h,r=1,inner=.52)=>puff(poly(starOf(R-r,inner)),w,h,r);
const round5=n=>Array.from({length:n},(_,i)=>i);
const FUZZ={l:2,w:.14,mess:1.1},ERMINE={l:4.6,w:.3,down:.1,mess:.55};
// A cut stone in a setting with a row of beads; `put` is a point or a function that moves a solid to its place
function brooch(b,put,R,slot=GEM,o={}){
 if(Array.isArray(put)){const p=put;put=f=>at(f,...p)}
 b.add(put(ring(0,0,0,R*1.13,R*.25,false)),GOLD,METAL,{h:.42,...o});
 b.add(put(egg(0,0,0,R,R,R*.7)),slot,JEWEL,{h:.42,...o});
 const n=Math.round(R*2.9);b.add(put(join(...round5(n).map(i=>ball(R*1.54*sin(T*i/n),R*1.54*cos(T*i/n),-.3,R*.25)))),GOLD,METAL,{h:.36,...o});
}
// A star cut out of a stone, with a gold edge
function jewelStar(b,put,R,slot=GEM,o={}){
 const gem=poly(starOf(R*.95,.5)),rim=poly(starOf(R,.5));
 b.add(put((x,y,z)=>{const d=gem(x,y);return max(d,(abs(z)*.82+d*.72)*.9)}),slot,JEWEL,{h:.5,...o});
 b.add(put((x,y,z)=>len2(rim(x,y),z)-max(.7,R*.066)),GOLD,METAL,{h:.45,...o});
}
const foldZ=(f,n,phase=0)=>(x,y,z)=>{const r=len2(x,y);let a=atan2(x,-y)-phase;a-=T/n*round(a*n/T);return f(r*sin(a),-r*cos(a),z)}; // n copies like petals
// The outline of a leaf or a feather that grows up from the origin; the widest place is lower when p is smaller
const leafOf=(L,W,p=.8)=>{const e=t=>W*pow(max(0,sin(PI*pow(t,p))),.8),n=11;return [...round5(n).map(i=>[e(i/n),-L*i/n]),...round5(n).map(i=>[-e(1-i/n),-L*(1-i/n)])]};
// Ribbon: a loop that is narrow at the knot and full at the end, with folds running out of the knot, and a tail
const loopOf=(W,H,D,side)=>(x,y,z)=>{
 x*=side;const t=clamp(x/W,0,1),g=.34+.66*pow(sin(min(t*1.5,1)*PI/2),1.1),a=atan2(y,x+5);
 return ((len((x-W*.53)/(W*.53),y/(H*g),z/(D*(.45+.55*g)))-1)*D*.72+2.1*pow(.5+.5*cos(a*13),2)*smooth(.95,.2,t)*(z>0?1:.6))*.72;
};
const tailOf=(L,side,w=4.3)=>(x,y,z)=>{x*=side;const t=clamp(y/L,0,1),u=x-5-t*7,v=z+2.5-1.2*sin(t*5);return pair2(abs(u)-w-t*2.4,max(abs(v)-.9,y-L+abs(u)*.55,-y),.7)*.8};

const MODELS={hat:[,
function crown(){
 const b=thing({[MAIN]:'#a3122f',[GEM]:'#0d9a63',[ACCENT]:'#1f49c4'},f=>rz(rx(f,-.06),-.13)),N=8,R=33;
 const wall=(x,y,z)=>{
  const r=len2(x,z),a=atan2(x,z)*N,t=.5+.5*cos(a),e=pow(t,1.6),s=40*pow(t+.001,.6)*.5*sin(a)*N/R;
  return pair2(abs(r-R+y*.15)-1.5,max((-(12+25*e)-y)/sqrt(1+s*s),y-1),1.3)*.85;
 };
 b.add(wall,GOLD,METAL,{h:.55});
 const puffy=(x,y,z)=>{const a=atan2(x,z);return (len(x/32,(y+8)/27,z/32)-1)*26*.8+1.4*(1-abs(cos(a*4)))**3*smooth(4,20,len2(x,z))};
 b.add((x,y,z)=>max(puffy(x,y,z),y-3),MAIN,VELVET);
 b.add(ring(0,-10.5,0,35.6,1.3),GOLD,METAL,{h:.5});
 const roll=(x,y,z)=>len2((len2(x,z)-35)/5.6,(y+3)/6.6)*5.6-5.6;
 b.add(roll,CREAM,FELT,{h:1,hair:{n:11000,...ERMINE}});
 b.add(join(...round5(9).map(j=>{const a=T*(j+.5)/9;return pin((x,y,z)=>len2((len2(x,z)-38)/5.6,(y+3)/6.6)*5.6-5.6,[80*sin(a),-3+(j%2?1.5:-1.5),80*cos(a)],[-sin(a),0,-cos(a)],egg(0,0,2.6,1.5,2.9,1.6))})),DARK,FELT,{h:.45,casts:false});
 for(let j=0;j<N;j++){
  const a=T*j/N,q=f=>pin(wall,[70*sin(a),-20,70*cos(a)],[-sin(a),0,-cos(a)],f);
  b.add(ball(38.55*sin(a),-38.5,38.55*cos(a),3),CREAM,JELLY,{h:.5});
  b.add(q(ring(0,0,.8,j%2?3.1:4.5,.9,false)),GOLD,METAL,{h:.42});
  b.add(q(j%2?egg(0,0,.6,2.9,2.9,2.6):egg(0,0,.6,4.2,4.2,3.4)),j%2?ACCENT:GEM,JEWEL,{h:.42});
 }
 return b;
},
function wizard(){
 const b=thing({[MAIN]:'#1b2f86',[ACCENT]:'#6a2c9a'},f=>rz(rx(f,-.1),-.09));
 const way=curve(bezier([0,3,0],[0,-34,0],[1,-66,0],[33,-46,8]),26),fat=t=>mix(28,2.2,pow(t,.82)),W=55;
 const cone=(x,y,z)=>{const d=way(x,y,z),t=near.t,a=atan2(y-near.y,x-near.x);return (d-fat(t)+1.3*pow(.5+.5*sin(t*30-a*.9),3)*smooth(.3,.55,t)*smooth(1,.85,t))*.82};
 const wave=(x,z)=>{const r=len2(x,z),a=atan2(x,z),k=r/W;return (2.2*sin(2*a+.7)+1.5*sin(3*a+2))*k*k*1.7+2.5*k*k-1};
 const brim=(x,y,z)=>pair2(len2(x,z)-W,abs(y-wave(x,z))-1.2,1.2)*.86,whole=melt(5,cone,brim),shape=(x,y,z)=>max(whole(x,y,z),y-6);
 b.add(shape,MAIN,VELVET,{h:.85});
 b.add((x,y,z)=>{const r=len2(x,z);return pair2(abs(r-28.6-(y+6)*.55)-1.3,abs(y+6)-4.4,1.3)},ACCENT,SATIN,{h:.55});
 for(const Y of [-10.8,-1.3])b.add((x,y,z)=>len2(len2(x,z)-30.2-(y+6)*.55,y-Y)-.85,GOLD,METAL,{h:.45});
 b.add((x,y,z)=>len2(len2(x,z)-W,y-wave(x,z))-1.5,GOLD,METAL,{h:.5});
 b.add(at(plate((x,y)=>abs(max(abs(x)-6.2,abs(y)-5.4))-1,1.1,.7),0,-6.5,32.6),GOLD,METAL,{h:.42});
 const on=(a,Y,f,turn=0)=>pin(shape,[60*sin(a),Y,60*cos(a)],[-sin(a),0,-cos(a)],f,turn);
 for(const [a,Y,R,t] of [[0,-27,8,.1],[1,-21,4.6,-.3],[-1.1,-23,5.2,.4],[2.6,-24,8,0],[.55,-42,3.8,.5],[-2.2,-24,5,.2]])b.add(on(a,Y,star(R,2.6,1.5,.3,.42),t),GOLD,METAL,{h:.42});
 b.add(join(...round5(22).map(i=>on(i*2.4,-14-(i*7.7)%30,ball(0,0,0,.85)))),GOLD,METAL,{h:.4,casts:false});
 b.add(stick([33,-46,8],[35,-37,9],.55),GOLD,METAL,{h:.4});
 b.add(at(star(6,2.4,2.4,.4,.5),35.5,-31,9.3),GOLD,METAL,{h:.4});
 return b;
},
function beret(){ // magenta velvet, a pearl brooch and a white feather
 const b=thing({[MAIN]:'#a80f63',[ACCENT]:'#5d0a3f',[GEM]:'#f7f3ff'},f=>rz(rx(f,-.1),.13));
 const body=(x,y,z)=>{
  const u=x-5,w=y+12-5*smooth(0,52,u)+2.5*smooth(0,-48,u),r=len2(u,z),a=atan2(u,z);
  return (egg(0,0,0,50,12.5,48)(u,w,z)+1.1*pow(.5+.5*cos(a*13+1.5*sin(a*2)),2)*smooth(-3,5,w)*smooth(28,38,r)*smooth(52,42,r))*.66;
 };
 b.add(body,MAIN,VELVET,{h:.85});
 b.add((x,y,z)=>pair2(abs(len2(x,z)-35)-1.8,abs(y+1.2)-4,1.6),ACCENT,SATIN,{h:.6});
 for(const y of [-5,2.6])b.add(ring(0,y,0,36.4,.85),GOLD,METAL,{h:.45});
 b.add(cord(bezier([4,-22,0],[4,-27,0],[5,-30,1],[9,-32,2]),14,t=>1.9-.6*t),MAIN,VELVET,{h:.5});
 b.add(ring(4.2,-24.6,0,2.4,.7),GOLD,METAL,{h:.4});
 const put=f=>at(rx(ry(f,-.5),.1),-22,-6,38),way=curve(bezier([0,0,-1],[-10,-8,0],[-15,-25,-1],[-1,-39,-5]),26);
 b.add(put((x,y,z)=>{ // the feather
  const d=way(x,y,z);if(d>12)return d-7.5;
  const t=near.t,v=z-near.z,u=len2(x-near.x,y-near.y),w=7.6*pow(max(.001,sin(PI*pow(t*.96+.02,.62))),.75);
  return pair2(u-w,abs(v+u*u*.045)-.75-.22*cos(t*64-u*1.1),.7)*.6;
 }),CREAM,SATIN,{h:.5});
 b.add(put((x,y,z)=>way(x,y,z-.95)-.55),GOLD,METAL,{h:.4});
 brooch(b,f=>put(at(f,0,0,1.5)),4.8);
 return b;
},
function beanie(body,{main}){ // thick cables, a folded hem and a fur pompom
 const b=thing({[MAIN]:'#0e6470',[CREAM]:'#fff6e8'}),{hem,bare}=main; // `bare` is how far a point is from the smooth cap, and where it is without the tilt
 const far=body.reach(PI/2,hem),cols=40,rows=5.2;
 const cap=(x0,y0,z0)=>{
  const [e,x,y,z]=bare(x0,y0,z0);if(e>9)return e-7;
  const d=e+3.4*smooth(hem-13,hem-7,y),r=len2(x,z),a=atan2(x,z)/T*cols,fade=smooth(4,20,r),v=(-(y-hem)+(far-r)*.9)/rows;
  const c=a/4,m=abs(c-round(c)),cable=m<.25?1.9*pow(abs(cos(PI*(v*.34+(m/.25)*.9*(c>round(c)?1:-1)))),.8)*cos(PI*m/.5):.35;
  return max((d-(cable+.75*knit(a,v))*fade)*.5,y-hem);
 };
 const cuff=(x0,y0,z0)=>{
  const [,x,y,z]=bare(x0,y0,z0),d=abs(body.f(x,y,z)-7.5)-2.4,a=atan2(x,z)/T*64;
  return (pair2(d,abs(y-hem+1)-7.5,2.2)-1.1*pow(abs(cos(PI*a)),.7))*.55;
 };
 b.add(cap,MAIN,WOOL,{error:.115,h:.75,hair:{n:7000,...FUZZ}});
 b.add(cuff,MAIN,WOOL,{error:.115,h:.72,hair:{n:4000,...FUZZ}});
 b.add(ball(0,-7,0,8),CREAM,FELT,{h:1,fit:['top'],hair:{n:12000,l:14,w:.3,down:.1,mess:.3}});
 const label=f=>pin(cuff,[26,hem-1,130],[0,0,-1],f);
 b.add(label(box(0,0,0,6.4,4.6,1,.9)),WOOD,LEATHER,{h:.5});
 b.add(label(at(star(2.9,1.2,.9,.2),0,0,1.1)),GOLD,METAL,{h:.35});
 return b;
},
function headphones(body,{band}){ // white leather, gold and turquoise cushions
 const b=thing({[MAIN]:'#f6ecdc',[ACCENT]:'#0c8f8d',[GEM]:'#11b8b4'}),arc=line(band.C),low=band.C[0][1];
 // From the middle of the band: outwards and to the side
 const strip=f=>(x,y,z)=>{const d=arc(x,y,z);if(d>18)return d-10;const t=near.t,q=unit([near.x,near.y-low,0]);return max(f((x-near.x)*q[0]+(y-near.y)*q[1],z,t),y-low)};
 b.add(strip((r,c)=>pair2(abs(r)-1.7,abs(c)-6.6,1.6)),MAIN,LEATHER,{h:.65,fit:['band']});
 b.add(strip((r,c)=>len2(r,abs(c)-6.9)-1.15),GOLD,METAL,{h:.5,fit:['band']});
 b.add(strip((r,c,t)=>{const e=abs(t-.5)*2;return (pair2(abs(r+3)-2.6*pow(max(0,1-e**4),.5)+.5*pow(.5+.5*cos(t*T*13),3),abs(c)-5.6,2.2)+max(0,e-.62)*30)*.7}),ACCENT,VELVET,{h:.65,fit:['band']});
 const ear={fit:['left','right']},turned=f=>(x,y,z)=>f(-z,y,x),round_=(x,y,z)=>len2(y,z); // the ear looks to the side
 b.add((x,y,z)=>(len2((round_(x,y,z)-12.5)/6.3,(x+1)/5.6)*5.6-5.6+.35*pow(.5+.5*cos(atan2(y,z)*26),4))*.8,ACCENT,VELVET,{h:.65,...ear});
 const shell=(x,y,z)=>{const r=round_(x,y,z);return max(egg(3,0,0,11,17.5,17.5)(x,y,z),3-x,r-17.2)};
 b.add(shell,MAIN,GLAZE,{h:.65,...ear});
 b.add((x,y,z)=>len2(round_(x,y,z)-17.3,x-4.2)-1.5,GOLD,METAL,{h:.5,...ear});
 b.add((x,y,z)=>len2(round_(x,y,z)-11.6,x-11.6)-.75,GOLD,METAL,{h:.42,...ear});
 jewelStar(b,f=>turned(at(f,0,0,13.6)),8.2,GEM,ear);
 b.add(join(...round5(10).map(i=>ball(12.1,11.6*cos(T*(i+.5)/10),11.6*sin(T*(i+.5)/10),1.15))),CREAM,JELLY,{h:.4,...ear});
 b.add(join(...[-1,1].map(s=>cord(bezier([5,-24,s*6.4],[9,-22,s*9],[9,-14,s*15],[6,-4,s*17.6]),18,1.15))),GOLD,METAL,{h:.45,...ear});
 return b;
},
function daisy(){ // petals of pearl, a golden heart and emerald leaves
 const b=thing({[MAIN]:'#fffaf0',[GEM]:'#0c9c62'},f=>grow(rz(ry(f,-.12),.2),1.12)),petal=poly(leafOf(18.5,4.5,1.5).map(([x,y])=>[x*(1+.25*smooth(9,17,-y)),y]));
 const petals=(n,phase,lift,k)=>foldZ((x,y,z)=>{const r=-y,v=z-lift+r*r*.011+x*x*.05;return (puff(petal,3.4,1.5,.3)(x/k,y/k,v/k)*k+.22*pow(.5+.5*cos(x*2.6),3)*smooth(3,8,r)*(v>0?1:0))*.75},n,phase);
 b.add(petals(11,0,1.2,1),MAIN,JELLY,{h:.5});
 b.add(petals(11,PI/11,2.6,.84),MAIN,JELLY,{h:.5});
 b.add(egg(0,0,3.2,6.2,6.2,3.4),GOLD,METAL,{h:.5});
 b.add(join(...round5(38).map(i=>{const r=6*sqrt((i+.5)/38),a=i*2.39996;return ball(r*sin(a),r*cos(a),3.2+3.4*sqrt(max(0,1-(r/6.25)**2)),.82)})),GOLD,METAL,{h:.34});
 const leaf=poly(leafOf(17,5.6,.85));
 for(const [a,X,Y,l] of [[2.1,8,6,1],[2.75,1,10,.86]]){
  const put=f=>at(rz(grow(f,l),a),X,Y,-1.5),bend=(y)=>-.012*y*y;
  b.add(put((x,y,z)=>(puff(leaf,4,1.5,.3)(x,y,z-bend(y)-abs(x)*.3)+.3*pow(.5+.5*cos((y+abs(x)*.9)*1.6),4))*.75),GEM,GLAZE,{h:.5});
  b.add(put(cord(t=>[0,-16*t,bend(16*t)+1.35],12,.5)),GOLD,METAL,{h:.36});
 }
 for(const [a,r,R] of [[.5,13,1.1],[2.9,11,.9],[4.4,14,1]])b.add(ball(r*sin(a),-r*cos(a),2.4-r*r*.011,R),LENS,JELLY,{h:.3,casts:false});
 return b;
},
function cap(){ // amber velvet with golden piping and a pearl cloud
 const b=thing({[MAIN]:'#f08a12',[ACCENT]:'#8c3d08'},f=>grow(rz(rx(f,-.07),-.08),1.13)),R=37.5,H=33;
 const dome=(x,y,z)=>{const u=egg(0,0,0,R,H,R)(x,min(y,0),z);return u},shell=(x,y,z)=>max(dome(x,y,z),y-2);
 b.add((x,y,z)=>{const a=atan2(x,z)*3;return shell(x,y,z)+.8*pow(abs(cos(a+PI/2)),24)*smooth(4,14,len2(x,z))},MAIN,VELVET,{h:.8});
 b.add(join(...round5(6).map(i=>{const a=PI/3*(i+.5)+PI/6;return cord(t=>{const e=PI/2*t;return [sin(a)*R*cos(e)*1.005,-H*sin(e)*1.005,cos(a)*R*cos(e)*1.005]},22,.62)})),GOLD,METAL,{h:.45});
 b.add(at(egg(0,0,0,3.6,2.4,3.6),0,-H-.6,0),GOLD,METAL,{h:.45});
 b.add((x,y,z)=>pair2(abs(len2(x,z)-R+.2)-1.5,abs(y)-2.6,1.3),ACCENT,SATIN,{h:.55});
 const drop=(x,z)=>.0085*x*x-.0016*(z-20)**2-.5,edge=(x,z)=>(len2(x/34,(z-27)/40)-1)*34;
 const peak=(x,y,z)=>max(pair2(edge(x,z),abs(y-drop(x,z))-1.6,1.4)*.85,R-3-len2(x,z));
 b.add(peak,(t,x,y,z)=>y>drop(x,z)+.5?ACCENT:MAIN,VELVET,{h:.7});
 b.add((x,y,z)=>max(len2(edge(x,z),y-drop(x,z))-1.25,R-2-len2(x,z)),GOLD,METAL,{h:.5});
 b.add(join(...[7,13].map(k=>(x,y,z)=>max(len2(edge(x,z)+k,y-drop(x,z)+1.3)-.38,R-1-len2(x,z)))),GOLD,METAL,{h:.38,casts:false});
 // The cloud of the app
 const puffs=[[-7.5,2.4,4.6],[-1.6,-2.2,6.3],[5.2,-.4,5.2],[9.6,3,3.8],[0,3,4.4],[4,3.2,3.8]],flat=(x,y)=>max(min(...puffs.map(([a,c,r])=>len2(x-a,y-c)-r)),y-6.6);
 const put=f=>pin(shell,[0,-14,80],[0,0,-1],grow(f,.98));
 b.add(put(melt(1.2,...puffs.map(([a,c,r])=>(x,y,z)=>max(egg(a,c,.6,r,r,r*.55)(x,y,z),y-6.6)))),CREAM,JELLY,{h:.45});
 b.add(put((x,y,z)=>len2(flat(x,y)-.5,z-.4)-.85),GOLD,METAL,{h:.42});
 return b;
},
function hairbow(){ // rose satin in two layers and a pearl
 const b=thing({[MAIN]:'#ee5f93',[ACCENT]:'#f9a9c4',[GEM]:'#fff6f2'},f=>rz(ry(f,.1),-.34));
 for(const s of [-1,1]){
  b.add(at(tailOf(21,s,4.8),0,0,-1.5),MAIN,SATIN,{h:.65});
  b.add(at(rz(loopOf(31,14.5,7,s),s*-.2),0,-1,-2.5),MAIN,SATIN,{h:.65});
  b.add(at(rz(loopOf(23,10.5,7,s),s*.1),0,1,3),ACCENT,SATIN,{h:.6});
 }
 b.add((x,y,z)=>(pair2(abs(x)-5,len2(y/1.1,z-1)-7.4,1.6)+.7*pow(.5+.5*cos(x*2.2),2))*.8,MAIN,SATIN,{h:.55});
 b.add(ball(0,0,9.8,4.6),GEM,JELLY,{h:.45});
 b.add(ring(0,0,8.6,4.9,1,false),GOLD,METAL,{h:.4});
 b.add(join(...round5(14).map(i=>ball(6.7*sin(T*i/14),6.7*cos(T*i/14),8,.85))),GOLD,METAL,{h:.34});
 return b;
},
],item:[,
function staff(){ // dark wood, golden branches and an amethyst
 const b=thing({[WOOD]:'#5b3420',[GEM]:'#8a35d6'},inHand(.13,.06)),C=-52;
 b.add((x,y,z)=>{const a=atan2(x,z),u=x-.9*sin(y*.11),v=z-.7*cos(y*.13);return (max(len2(u,v)-2.7-.35*sin(a*3+y*.24)-.4*smooth(10,36,y),-37-y,y-38))*.85},WOOD,TIMBER,{h:.5});
 b.add(lathe([[0,33],[3.9,33],[4,37],[2.6,41],[0,42]],.5),GOLD,METAL,{h:.45});
 for(const y of [-11,13,-30])b.add(ring(y===-30?.1:.9*sin(y*.11),y,.7*cos(y*.13),3.1,1),GOLD,METAL,{h:.42});
 b.add(cord(t=>[3.5*sin(3*T*t)+.9*sin((-12-17*t)*.11),-12-17*t,3.5*cos(3*T*t)+.7*cos((-12-17*t)*.13)],70,.6),GOLD,METAL,{h:.4});
 b.add(lathe([[0,-31],[3.4,-32],[5.6,-36],[4.4,-39],[0,-39.5]],.6),GOLD,METAL,{h:.45});
 // The crystal: six sides and two points
 b.add(at((x,y,z)=>{const r=len2(x,z);let a=atan2(x,z);a-=PI/3*round(a/(PI/3));const q=r*cos(a);return max(q-6.4,q*.86+(y<0?-y*.44-6.9:y*.5-6.8))},0,C,0),GEM,JEWEL,{h:.5});
 b.add(join(...round5(4).map(i=>{const a=PI/4+i*PI/2,s=sin(a),c=cos(a),w=i%2?1:.9;return cord(bezier([s*3.6,-37,c*3.6],[s*15*w,-42,c*15*w],[s*13*w,-60,c*13*w],[s*3.4,-69+i,c*3.4]),24,t=>1.5-.75*t)})),GOLD,METAL,{h:.45});
 b.add(join(...round5(4).map(i=>{const a=PI/4+i*PI/2;return ball(sin(a)*3.2,-70+i,cos(a)*3.2,1.5)})),CREAM,JELLY,{h:.38});
 return b;
},
function wand(){
 const b=thing({[GEM]:'#12b5c9'},inHand(.16,.12)),Y=-44;
 b.add(lathe([[0,-29],[2,-29],[2.3,5],[2.8,40],[0,40]],.5),DARK,TIMBER,{h:.5});
 b.add(lathe([[0,46],[2.4,45],[3.6,41],[2.6,38],[4,36],[4,34],[0,34]],.4),GOLD,METAL,{h:.45});
 b.add(cord(t=>[3.4*sin(5*T*t),-28+36*t,3.4*cos(5*T*t)],110,.75),GOLD,METAL,{h:.42});
 const gem=poly(starOf(19.5,.5)),rim=poly(starOf(20.5,.5));
 b.add(at((x,y,z)=>{const d=gem(x,y);return max(d,(abs(z)*.82+d*.72)*.9)},0,Y,0),GEM,JEWEL,{h:.55});
 b.add(at((x,y,z)=>len2(rim(x,y),z)-1.35,0,Y,0),GOLD,METAL,{h:.48});
 b.add(lathe([[0,-31],[3,-31],[5,-28],[3,-25],[0,-25]],.5),GOLD,METAL,{h:.45});
 for(const s of [-1,1])b.add(cord(bezier([0,-27,0],[s*12,-22,2],[s*16,-34,1],[s*10,-37,0]),20,t=>1.2-.5*t),GOLD,METAL,{h:.42});
 return b;
},
function pencil(){ // amber lacquer, golden bands and a jewel for the lead
 const b=thing({[MAIN]:'#f5a50c',[SOFT]:'#f58aa8',[WOOD]:'#f0cf9c',[GEM]:'#3b2b86'},inHand(.3,.1));
 const hex=R=>(x,y,z)=>{const r=len2(x,z);let a=atan2(x,z);a-=PI/3*round(a/(PI/3));return r*cos(a)-R},tip=(x,y,z)=>(len2(x,z)-(y+57)*.34)*.945;
 const edge=(f,g)=>(x,y,z)=>pair2(f(x,y,z),g(x,y,z),.5);
 b.add((x,y,z)=>max(edge(hex(6.9),(x,y,z)=>y-27)(x,y,z),tip(x,y,z)+.35),MAIN,GLAZE,{h:.5});
 b.add((x,y,z)=>max(hex(6.5)(x,y,z),tip(x,y,z),y+20,-51-y),WOOD,TIMBER,{h:.5});
 b.add((x,y,z)=>max(tip(x,y,z)-.15,y+49.5,-56-y),GEM,JEWEL,{h:.36});
 b.add((x,y,z)=>len2(len2(x,z)-(7.3)*.34,y+49.6)-.55,GOLD,METAL,{h:.36});
 for(const y of [-22,-18.6])b.add((x,Y,z)=>len2(hex(6.95)(x,Y,z),Y-y)-.75,GOLD,METAL,{h:.42});
 b.add((x,y,z)=>pair2(len2(x,z)-7.9-.45*cos(y*2.1),abs(y-30.5)-4.4,.8)*.85,GOLD,METAL,{h:.45});
 b.add(at((x,y,z)=>(len2(max(0,len2(x,z)-3.6),max(0,y,-4-y))-3.7),0,36,0),SOFT,JELLY,{h:.5});
 for(const [a,y,r] of [[0,-12,3.4],[PI/3,-3,2.6],[-PI/3,-4,2.6],[0,18,2.8],[2*PI/3,-11,3],[PI,4,3.2]])b.add(pin(hex(6.9),[40*sin(a),y,40*cos(a)],[-sin(a),0,-cos(a)],star(r,1.2,.7,.2,.45)),GOLD,METAL,{h:.34,casts:false});
 return b;
},
function lantern(){ // brass, glass and a flame
 const b=thing({},inHand(.03,-.05)),C=39;
 b.light=['main',2,C,5];
 b.add(stick([0,7,0],[0,C-24,0],.7),GOLD,METAL,{h:.5});
 b.add(ring(0,1,0,6.6,1.05,false),GOLD,METAL,{h:.45});
 b.add(lathe([[0,C-25],[2,C-25],[2.6,C-22.5],[1.6,C-21],[5,C-19.5],[6,C-16.5],[15.5,C-12.5],[15.5,C-11],[0,C-11]],.5),GOLD,METAL,{h:.5});
 b.add(lathe([[0,C+12],[15.5,C+12],[15.5,C+14],[13,C+15.5],[14,C+18],[0,C+18]],.5),GOLD,METAL,{h:.5});
 b.add(fold(stick([0,C-11.5,13.6],[0,C+12,13.6],.95),6,PI/6),GOLD,METAL,{h:.45});
 b.add(fold((x,y,z)=>min(...[-.55,.55].map(a=>rz(box(0,0,0,.45,9.5,.45,.3),a)(x,y-C,z-11.9))),6),GOLD,METAL,{h:.4,casts:false});
 b.add((x,y,z)=>{const a=atan2(x,z),s=a-PI/3*round(a/(PI/3));return pair2(len2(x,z)*cos(s)-11.5,abs(y-C)-11.8,.3)},LENS,GLASS,{h:.9});
 b.add(lathe([[0,C+3],[3.4,C+3],[3.8,C+12],[0,C+12]],.5),CREAM,CLAY,{h:.55});
 b.add((x,y,z)=>{const t=clamp((y-(C-9))/11,0,1);return (len2(x-.8*sin(y*.5),z)-4.6*pow(t,.8)*sqrt(max(0,1-pow(t,5)))*1.25+max(0,abs(y-C+3.5)-5.5))*.55},GLOW,LIGHT,{h:.45});
 return b;
},
function flag(){ // a ruby banner with a golden edge and a star
 const b=thing({[MAIN]:'#b80f2c',[WOOD]:'#6a3b22',[GEM]:'#1f49c4'},inHand(.08,.05));
 b.add(stick([0,34,0],[0,-62,0],2.1,1.7),WOOD,TIMBER,{h:.5});
 b.add(lathe([[0,31],[3.1,31],[3.2,35],[1.8,38.5],[0,39]],.4),GOLD,METAL,{h:.42});
 for(const y of [-11,11])b.add(ring(0,y,0,2.5,.9),GOLD,METAL,{h:.4});
 b.add(lathe([[0,-61],[3,-61],[3.6,-63],[2,-65],[0,-65.5]],.4),GOLD,METAL,{h:.42});
 b.add(at(egg(0,0,0,3.7,4.6,3.7),0,-69,0),GEM,JEWEL,{h:.42});
 b.add(at(fold(cord(bezier([0,4.6,1.6],[0,3.6,5],[0,-3,5],[0,-5.6,.6]),14,.55),4),0,-69,0),GOLD,METAL,{h:.38});
 b.add(ball(0,-75.4,0,1.3),GOLD,METAL,{h:.36});
 const wave=(x,y)=>(3.6*sin(x*.21+y*.045+.5)+1.1*sin(x*.43-y*.09))*smooth(1,13,x),wavy=f=>(x,y,z)=>f(x,y+.05*x*x*.25-.1*x,z-wave(x,y))*.8;
 const cloth=poly([[1.4,-58],[35,-58],[27.5,-45],[35,-32],[1.4,-32]]);
 b.add(wavy((x,y,z)=>pair2(cloth(x,y),abs(z)-.8,.7)),MAIN,VELVET,{h:.55});
 b.add(wavy((x,y,z)=>len2(cloth(x,y)-.1,z)-1.15),GOLD,METAL,{h:.45});
 b.add(wavy((x,y,z)=>len2(cloth(x,y)+3,abs(z)-.9)-.4),GOLD,METAL,{h:.38,casts:false});
 for(const s of [-1,1])b.add(wavy(at(star(6.6,2.6,1.2,.3,.45),14.5,-45,s*1)),GOLD,METAL,{h:.4});
 b.add(join(...[-55,-45,-35].map(y=>ring(.4,y,0,2.7,.7))),GOLD,METAL,{h:.38});
 // A cord with two tassels
 b.add(cord(bezier([0,-61,2.4],[-5,-55,4],[-6,-48,3],[-5,-43,3]),16,.6),GOLD,METAL,{h:.38});
 b.add(at(lathe([[0,-2],[1.6,-1.6],[2,1],[1.3,2],[2.6,9],[0,9]],.3),-5,-41,3),GOLD,SATIN,{h:.4});
 return b;
},
function mug(){ // cobalt porcelain with gold, cocoa and cinnamon
 const b=thing({[MAIN]:'#173f9e'},f=>inHand(.06,-.36)(at(grow(f,.93),18.5,0,0))),Y=-9,R=16.5,H=17,drink=Y-H+5;
 const outer=lathe([[0,Y-H],[R,Y-H],[R-.6,Y-5],[R-4,Y+H-5],[9,Y+H-2],[9,Y+H],[0,Y+H]],.6);
 const shell=(x,y,z)=>{const d=outer(x,y,z),e=max(outer(x,max(y,Y-H+6),z)+1.2,y-(Y+H-4)),h=max(0,1.6-abs(d+e))/1.6;return (max(d,-e)+h*h*.4)*.9};
 const handle=cord(t=>{const a=-PI/2+(t-.5)*3.5;return [-R+2+11.4*sin(a),Y+2+11.5*sin((t-.5)*3.1),0]},22,1.6);
 const inside=(x,y,z)=>len2(x,z)<R-.9&&outer(x,y,z)<-.35;
 b.add(melt(1.6,shell,(x,y,z)=>max(handle(x,y,z),-(outer(x,y,z)+.7))),(t,x,y,z)=>MAIN,GLAZE,{h:.68});
 b.add((x,y,z)=>{const d=outer(x,max(y,Y-H+6),z)+1.45;return max(abs(d)-.35,Y-H+.4-y,y-Y)},CREAM,GLAZE,{h:.55});
 b.add((x,y,z)=>max(outer(x,y,z)+.9,drink+.25*sin(len2(x,z)*.5)-y,y-drink-4),COCOA,GLAZE,{h:.8});
 b.add((x,y,z)=>len2(len2(x,z)-R+.1,y-Y+H+.1)-1.05,GOLD,METAL,{h:.45});
 b.add((x,y,z)=>len2(outer(x,y,z),y-Y-H+4.6)-.75,GOLD,METAL,{h:.42});
 for(let i=0;i<7;i++){const a=(i-3)*.42;b.add(pin(outer,[60*sin(a),Y-2+2.2*cos(i*PI),60*cos(a)],[-sin(a),0,-cos(a)],star(i%2?2.1:3.3,1.4,.8,.2,.4)),GOLD,METAL,{h:.36,casts:false})}
 const foam=(x,y,z)=>{const r=len2(x,z),h=(drink-y)/9,a=atan2(x,z);return (pair2(r-10.5*(1-h*h*.75)-1.1*cos(a*5+h*8+r*.2),max(y-drink-2,drink-9-y),3))*.6};
 b.add(foam,CREAM,CLAY,{h:.65});
 b.add(at(rz(rx(join(stick([-1.2,-16,0],[-1.2,10,0],1.7),stick([1.2,-16,0],[1.2,10,0],1.7)),-.3),.45),5,drink-6,-2),WOOD,TIMBER,{h:.5});
 b.add(join(...round5(7).map(i=>{const a=i*2.4,r=2+i*1.1;return ball(r*sin(a),drink-9+r*r*.07,r*cos(a),.7)})),WOOD,TIMBER,{h:.35,casts:false});
 return b;
},
function sword(){ // silver, gold and emeralds
 const b=thing({[MAIN]:'#0d6b43',[GEM]:'#0fa968'},f=>inHand(.2,.08)(grow(f,1.14))),blade=poly([[-6.3,-11],[6.3,-11],[5.6,-52],[3.4,-61],[0,-67],[-3.4,-61],[-5.6,-52]]);
 b.add((x,y,z)=>{const d=blade(x,y);return max(d,abs(z)*.9+d*.42-.15+.75*smooth(2.1,.8,abs(x))*smooth(-50,-45,y))*.85},SILVER,METAL,{h:.48});
 b.add(join(...[-1,1].map(s=>at(puff(poly(leafOf(21,1.1,.9)),1,.7,.1),0,-16,s*1.9))),GOLD,METAL,{h:.36,casts:false});
 b.add(stick([0,-9,0],[0,13,0],2.7),MAIN,LEATHER,{h:.45});
 b.add(cord(t=>[2.9*sin(7*T*t),-8+20*t,2.9*cos(7*T*t)],130,.5),GOLD,METAL,{h:.38});
 b.add(melt(1.5,...[-1,1].map(s=>cord(bezier([0,-10.5,0],[s*7,-9.5,0],[s*13,-9,0],[s*17,-15.5,0]),20,t=>2.5-.9*t))),GOLD,METAL,{h:.45});
 b.add(join(...[-1,1].map(s=>ball(s*17.2,-16,0,2.5))),GOLD,METAL,{h:.42});
 for(const s of [-1,1])b.add(at(ring(0,0,0,4.7,1,false),0,-10.5,s*2.1),GOLD,METAL,{h:.4});
 b.add(at(egg(0,0,0,4.3,4.3,5),0,-10.5,0),GEM,JEWEL,{h:.42});
 b.add(lathe([[0,12],[3.2,12],[3.6,14],[0,15]],.4),GOLD,METAL,{h:.42});
 b.add(ball(0,18,0,4),GEM,JEWEL,{h:.42});
 b.add(at(fold(cord(bezier([0,-4,1.4],[0,-3,4.8],[0,2.6,4.8],[0,4.8,.4]),12,.6),4,PI/4),0,18,0),GOLD,METAL,{h:.38});
 return b;
},
function heart(){ // a ruby in a golden frame, with pearls and a little crown
 const b=thing({[GEM]:'#d80f35',[MAIN]:'#a3122f'},f=>inHand(.1,.02)(at(f,1,-17,3))),R=18,shape=poly(heartOf(R)),rim=poly(heartOf(R*1.07));
 b.add((x,y,z)=>{const d=shape(x,y);const a=atan2(x,-y+2)*9/PI,e=abs(a-round(a))*smooth(1,9,len2(x,y-2)),k=smooth(0,-7,d);return max(d,(abs(z)*.85+d*.8+e*3.2*k)*.7,abs(z)-8.4+e*1.5)},GEM,JEWEL,{h:.45});
 b.add((x,y,z)=>len2(rim(x,y),z)-1.7,GOLD,METAL,{h:.45});
 b.add((x,y,z)=>len2(rim(x,y)+2.4,abs(z)-1.9)-.5,GOLD,METAL,{h:.38});
 const outline=heartOf(R*1.07),row=line([...outline,outline[0]].map(([x,y])=>[x,y,0])),L=row.length3;let next=0,walked=0;const pearls=[];
 for(let i=0;i<outline.length;i++){const p=outline[i],q=outline[(i+1)%outline.length],l=len2(q[0]-p[0],q[1]-p[1]);while(next<walked+l&&pearls.length<26){const t=(next-walked)/l;pearls.push([mix(p[0],q[0],t),mix(p[1],q[1],t)]);next+=L/26}walked+=l}
 b.add(join(...pearls.map(([x,y])=>ball(x,y,1.5,1.25))),CREAM,JELLY,{h:.38});
 const top=f=>at(f,0,-15.5,0),wall=(x,y,z)=>{const r=len2(x,z),t=.5+.5*cos(atan2(x,z)*5);return pair2(abs(r-5.6+y*.12)-.6,max((-(3+6*pow(t,1.6))-y)*.55,y-.5),.5)*.85};
 b.add(top(wall),GOLD,METAL,{h:.36});
 b.add(top(join(ring(0,0,0,5.7,.95),ring(0,-2.6,0,5.9,.45))),GOLD,METAL,{h:.36});
 b.add(top(egg(0,-1.4,0,4.9,5.4,4.9)),MAIN,VELVET,{h:.42});
 b.add(top(fold(ball(0,-9.8,6.8,1.15),5)),CREAM,JELLY,{h:.34});
 return b;
},
],extra:[,
function glasses(body,{left}){
 const b=thing({}),E=16.4,x=22.5;
 for(const s of [-1,1]){
  const put=f=>at(ry(f,s*.1),s*x,0,0);
  b.add(put((x,y,z)=>len2(len2(x,y)-E,z)-1.15),GOLD,METAL,{h:.55});
  b.add(put(egg(0,0,0,E,E,1.9)),LENS,GLASS,{h:.7});
  b.add(put((x,y,z)=>max(len2(len2(x,y)-E,z)-1.9,y+2)),DARK,GLAZE,{h:.5});
  b.add(ball(s*(x+E+.8),-3,0,1.5),GOLD,METAL,{h:.4});
  b.add(at(egg(0,0,0,1.5,2.6,1),s*7,5,-3),LENS,GLASS,{h:.5});
 }
 b.add(cord(t=>[mix(-5.2,5.2,t),-3-3.4*sin(PI*t),.6],12,1),GOLD,METAL,{h:.5});
 const arm=line(left.C);b.add((x,y,z)=>arm(x,y,z)-.9,GOLD,METAL,{h:.6,fit:['left','right']});
 return b;
},
function scarf(body,{main,knot,long,short}){
 const b=thing({[MAIN]:'#0f6b45',[GEM]:'#f08a1d'}),wool={...FUZZ,w:.15},loop=line(main.C),L=loop.length3;
 b.add((x,y,z)=>{
  const d=loop(x,y,z);if(d>18)return d-12;
  const t=near.t,r=len2(x,z)-len2(near.x,near.z),a=atan2(y-near.y,r),q=(len2(r/3.6,(y-near.y)/9)-1)*3.6;
  return (q-.55*knit(a/T*20,t*round(L/4))-1.5*pow(.5+.5*sin(a*3+5*sin(t*T*2)+t*T*3),2))*.45;
 },MAIN,WOOL,{error:.115,h:.72,hair:{n:8000,...wool}});
 for(const [name,fit] of [['long',long],['short',short]]){
  const c=line(fit.C),l=c.length3,end=fit.C[fit.C.length-1],start=fit.C[0];
  b.add((x,y,z)=>{
   const q=c(x,y,z);if(q>16)return q-11;
   const t=near.t,u=x-near.x,v=z-near.z;
   return (pair2(abs(u)-8.6*(1+.12*t),max(abs(v)-1.7,y-end[1],start[1]-y),1.7)-.6*knit(u/3,t*round(l/4)))*.45;
  },t=>t>.62&&t<.7||t>.77&&t<.85?CREAM:MAIN,WOOL,{error:.115,h:.6,fit:[name],hair:{n:2200,...wool}});
  b.add(join(...round5(11).map(i=>{const u=(i/10-.5)*15.2;return cord(t=>[end[0]+u*(1+.12*t)+.8*sin(i*3+t*3),end[1]-1+8*t,end[2]+.8*sin(i*5+t*2)],6,.7)})),MAIN,WOOL,{error:.115,h:.45,fit:[name],hair:{n:700,...wool}});
 }
 b.add((x,y,z)=>((len(x/10,y/9.5,z/6.5)-1)*6.5-1.3*pow(.5+.5*sin(x*.8+y*.25),2))*.6,MAIN,WOOL,{error:.115,h:.6,fit:['knot'],hair:{n:1600,...wool}});
 brooch(b,[-1,-1.5,8],3.9,GEM,{fit:['knot']});
 return b;
},
function bowtie(){
 const b=thing({[MAIN]:'#16308c',[GEM]:'#e9eefc'},f=>rx(f,-.05)),W=26,H=12,D=6.5;
 for(const s of [-1,1]){b.add(tailOf(24,s),MAIN,VELVET,{h:.7});b.add(loopOf(W,H,D,s),MAIN,VELVET,{h:.7})}
 b.add((x,y,z)=>(pair2(abs(x)-4.6,len2(y/1.1,z-1)-6.6,1.4)+.7*pow(.5+.5*cos(x*2.4),2))*.8,MAIN,VELVET,{h:.55});
 brooch(b,[0,0,8.2],3.9);
 return b;
},
function wings(){ // ivory feathers on golden quills
 const b=thing({[MAIN]:'#fff6e6',[ACCENT]:'#f6dfc0',[GEM]:'#39a6e8'}),o={fit:['left','right']};
 // A feather grows from the root at the angle a (0 is up) and is bent a little
 const plume=(L,W,a,X,Y,Z)=>{
  const leaf=poly(leafOf(L,W,1.25)),g=puff(leaf,2.4,1.15,.25),bow=y=>-.0026*y*y;
  const put=f=>at(rz(f,a),X,Y,Z);
  return {vane:put((x,y,z)=>{if(y>6||y<-L-6||abs(x)>W+9)return len(max(0,abs(x)-W),max(0,y,-L-y),max(0,abs(z)-4))+.5;const u=x-bow(y);return (g(u,y,z+.016*u*u)-.15*cos((y+abs(u)*1.1)*1.9)*smooth(0,1.5,abs(u))*smooth(-.4,-2,leaf(u,y)))*.75}),quill:put(join(...[-1.1,1.1].map(z=>cord(t=>[bow(L*.9*t),-L*.9*t,z],12,t=>.8-.4*t))))};
 };
 const rows=[ // how many, lengths, widths, angles, where they start along the bone, depth
  [9,t=>62-27*t**1.3,6.6,t=>.34+1.75*t,-2.6],
  [8,t=>41-16*t,6.2,t=>.3+1.7*t,0],
  [7,t=>25-8*t,5.4,t=>.28+1.6*t,2.6],
 ],bone=bezier([-2,10,0],[-4,-6,0],[2,-16,0],[13,-23,0]);
 rows.forEach(([n,L,W,A,Z],k)=>{
  const list=round5(n).map(i=>{const t=i/(n-1),[x,y]=bone(.95-.9*t);return plume(L(t),W,A(t),x,y,Z-i*.16)});
  b.add(join(...list.map(f=>f.vane)),k===0?ACCENT:MAIN,SATIN,{h:.62,...o});
  if(k<2)b.add(join(...list.map(f=>f.quill)),GOLD,METAL,{h:.42,casts:false,...o});
 });
 b.add(at(cord(bone,24,t=>4.4-1.9*t),0,0,3),MAIN,FELT,{h:.8,hair:{n:3600,l:4.4,w:.3,down:.1,mess:.5},...o});
 b.add(at(cord(bone,24,1.1),-1.6,-2.4,5.6),GOLD,METAL,{h:.42,...o});
 brooch(b,[-1.5,1.5,7.4],3.4,GEM,o);
 return b;
},
function cape(body,{main,collar,chain}){ // royal purple, ermine and gold
 const b=thing({[MAIN]:'#4d1a8f',[ACCENT]:'#c48bea',[GEM]:'#b03be0'}),{width:W,height:H}=main,flat={flat:true,middle:[W/2,H/2,0],edge:3};
 const side=(x,y)=>pair2(abs(x-W/2)-W/2,abs(y-H/2)-H/2,5);
 b.add((x,y,z)=>pair2(side(x,y),abs(z)-1.1,1),(t,x,y,z)=>z<-.2?ACCENT:MAIN,VELVET,{h:.9,...flat});
 b.add((x,y,z)=>max(len2(side(x,y),z)-1.9,2-y),GOLD,METAL,{h:.6,...flat});
 b.add((x,y,z)=>max(len2(side(x,y)+5.4,z-1.1)-.65,3-y),GOLD,METAL,{h:.48,...flat});
 const on=(f,x,y)=>at(f,x,y,1.7);
 b.add(join(...round5(11).map(i=>on(star(4.1,1.8,1,.2,.45),W/2+(i-5)*14.3,H-14))),GOLD,METAL,{h:.45,...flat,casts:false});
 b.add(join(...round5(10).map(i=>on(ball(0,0,0,1.15),W/2+(i-4.5)*14.3,H-14))),CREAM,JELLY,{h:.42,...flat,casts:false});
 b.add(join(...round5(22).map(i=>{const r=3+(i*7)%3;return on(ball(0,0,0,.75),W/2+((i*37)%120-60),16+(i*23)%50)})),GOLD,METAL,{h:.4,...flat,casts:false});
 // A crown in the middle of the back
 const crest=poly([[-13,8],[-16,-8],[-7.5,-1],[0,-13],[7.5,-1],[16,-8],[13,8]]);
 b.add(on(puff(crest,3,1.7,.5),W/2,44),GOLD,METAL,{h:.48,...flat});
 b.add(join(...[[-16,-9.5],[0,-14.5],[16,-9.5]].map(([x,y])=>on(ball(x,y,.6,1.9),W/2,44))),CREAM,JELLY,{h:.42,...flat});
 b.add(join(...[-7.5,0,7.5].map(x=>on(egg(x,3.6,1.6,2.1,2.1,1.5),W/2,44))),GEM,JEWEL,{h:.4,...flat});
 const neck=line(collar.C),l=neck.length3;
 b.add((x,y,z)=>neck(x,y+1,z)-6.2,CREAM,FELT,{h:1,fit:['collar'],hair:{n:12000,...ERMINE}});
 b.add(join(...round5(13).map(i=>{const k=(i+.5)/13*(collar.C.length-1),p=collar.C[round(k)],r=len2(p[0],p[2]);return egg(p[0]*(1+6.6/r),p[1]-1+(i%2?2.4:-2.4),p[2]*(1+6.6/r),1.5,2.9,1.5)})),DARK,FELT,{h:.45,fit:['collar'],casts:false});
 // The chain: every second link is turned
 const C=chain.C,N=C.length-1,far=[0];for(let i=0;i<N;i++)far.push(far[i]+len(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1],C[i+1][2]-C[i][2]));
 const count=round(far[N]/4.1),links=round5(count).map(i=>{
  const s=(i+.5)/count*far[N];let k=0;while(far[k+1]<s)k++;
  const t=(s-far[k])/(far[k+1]-far[k]),p=C[k].map((v,j)=>mix(v,C[k+1][j],t)),d=unit(sub(C[k+1],C[k])),n=unit(cross(d,[0,1,0])),u=cross(n,d),[e,g]=i%2?[n,u]:[u,n];
  return (x,y,z)=>{x-=p[0];y-=p[1];z-=p[2];if(x*x+y*y+z*z>90)return len(x,y,z)-4;const a=max(0,abs(x*d[0]+y*d[1]+z*d[2])-1.1);return len2(len2(a,x*e[0]+y*e[1]+z*e[2])-1.9,x*g[0]+y*g[1]+z*g[2])-.72};
 });
 b.add(join(...links),GOLD,METAL,{h:.42,fit:['chain']});
 brooch(b,[0,0,1.5],5.4,GEM,{fit:['clasp']});
 b.add(at(egg(0,0,0,2.1,3.1,1.9),0,12.4,1.4),GEM,JEWEL,{h:.38,fit:['clasp']});
 b.add(at(ring(0,0,0,1.5,.5,false),0,8.9,1.2),GOLD,METAL,{h:.34,fit:['clasp']});
 brooch(b,[2,2,2],4.2,GEM,{fit:['left','right']});
 return b;
},
function blush(){ // a rosy glow in the fur and three small stones on each cheek
 const b=thing({[GEM]:'#ff4f8d'}),o={fit:['left','right']};
 b.blush=['right',150,.95];
 const heart=poly(heartOf(3.5)),rim=poly(heartOf(3.9));
 for(const [x,y,k,t] of [[-6.4,1.2,.8,-.3],[.2,-1.4,1,0],[6.6,1.6,.8,.3]]){
  const put=f=>at(rz(grow(f,k),t),x,y,-.016*x*x);
  b.add(put((x,y,z)=>{const d=heart(x,y);return max(d,(abs(z)*.8+d*.9)*.8,abs(z)-1.7)}),GEM,JEWEL,{h:.32,...o});
  b.add(put((x,y,z)=>len2(rim(x,y),z)-.55),GOLD,METAL,{h:.32,...o});
 }
 return b;
},
function orbit(body,{main}){ // golden tracks with planets of precious stones
 const b=thing({[MAIN]:'#1d4fd0',[GEM]:'#0fa968',[ACCENT]:'#e0662a'}),way=line(main.C),o={fit:['main']};
 const track=(out,r)=>(x,y,z)=>{const d=way(x,y,z);if(d>20)return d-13;const q=unit([near.x,0,near.z]);return len2((x-near.x)*q[0]+(z-near.z)*q[2]-out,d*0+len(x-near.x,y-near.y,z-near.z)>0?sqrt(max(0,d*d-((x-near.x)*q[0]+(z-near.z)*q[2])**2)):0)-r};
 b.add(track(0,1.25),GOLD,METAL,{h:.6,...o});
 b.add(track(4.6,.7),GOLD,METAL,{h:.5,...o});
 const C=main.C,N=C.length-1;
 b.add(join(...round5(40).map(i=>{const p=C[round(i/40*N)],r=len2(p[0],p[2]),k=1+2.3/r;return ball(p[0]*k,p[1],p[2]*k,i%5?1:1.75)})),CREAM,JELLY,{h:.52,...o});
 const planet=(fit,R,slot,mat)=>b.add(ball(0,0,0,R),slot,mat,{h:.5,fit:[fit]});
 planet('first',9,MAIN,JEWEL);
 const tilt=f=>rz(rx(f,.42),-.35);
 for(const [r,w] of [[13.2,1],[15.9,.65]])b.add(tilt(ring(0,0,0,r,w)),GOLD,METAL,{h:.45,fit:['first']});
 planet('second',6.6,GEM,JEWEL);
 b.add(rz(join(ring(0,0,0,6.9,.8),rx(ring(0,0,0,6.9,.6),PI/2)),.4),GOLD,METAL,{h:.4,fit:['second']});
 planet('third',5.4,ACCENT,JEWEL);
 b.add(rz(ring(0,0,0,5.7,.8),-.5),GOLD,METAL,{h:.4,fit:['third']});
 b.add(ball(8.6,-5.4,2,2.1),CREAM,JELLY,{h:.4,fit:['third']});
 return b;
},
function stars(){ // four stars, each of its own stone
 const b=thing({[MAIN]:'#ffbf2e',[ACCENT]:'#2356d8',[GEM]:'#dd1740',[SOFT]:'#0fae74'});
 const one=(fit,R,slot,turn,dust)=>{
  const o={fit:[fit]};jewelStar(b,f=>rz(ry(f,turn*.6),turn),R,slot,o);
  b.add(join(...dust.map(([x,y,r])=>ball(x,y,0,r))),CREAM,JELLY,{h:.4,...o});
  b.add(join(...dust.map(([x,y,r])=>ball(-x*.72,y*.5-R*.9,2,r*.7))),GOLD,METAL,{h:.34,...o});
 };
 one('first',16,MAIN,-.2,[[-13,12,1.9],[12,13,1.3]]);
 one('second',13.5,ACCENT,.24,[[12,9,1.7],[-10,12,1.2]]);
 one('third',12,GEM,.18,[[-11,8,1.5],[9,10,1.1]]);
 one('fourth',9.5,SOFT,-.22,[[9,7,1.4],[-8,8,1]]);
 return b;
},
]};
function inHand(tilt,lean){return f=>rz(rx(f,lean),tilt)}
