// Draws the 3D mascot and gives it life. Used by the editor (orbit.js) and by orbit-live.js on the home screen and in the side menu.
const FRONT={yaw:-.32,pitch:.15};
// What can move: the whole mascot, its look (x, y), eyelids, smile; `joy` puts on the happy face
const STILL={yaw:0,pitch:0,roll:0,x:0,y:0,lids:1,smile:1,lift:0,squash:1,joy:0};

// `room` is how much wider the canvas is than the picture of the mascot, so that it can hop inside
function mascotView(canvas,room=1){
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!g)return null;
 const program=g.createProgram();
 for(const [type,source] of [[g.VERTEX_SHADER,`
 layout(location=0) in vec3 p;
 layout(location=1) in vec3 n;
 layout(location=2) in vec4 paint;
 uniform vec4 turn;
 uniform vec4 view;
 uniform vec4 face;
 uniform vec4 body;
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
 if(K>2.5){
  bool mouth=K>4.5;
  if(mouth){float top=view.z+12.;q.x*=1.+(face.w-1.)*.7;q.y=top+(q.y-top)*face.w;}
  else if(K<3.5)q.y=view.z+(q.y-view.z)*face.z;
  vec2 look=face.xy*(mouth?.5:1.);
  q.z-=(look.x*(2.*q.x+look.x)+look.y*(2.*(q.y-view.z)+look.y))/260.; // the face slides over a round body
  q.xy+=look;
 }
 vec3 r=rot(q);
 r.xy*=vec2(2.-body.w,body.w);
 r.y+=68.*(1.-body.w)-body.z;
 r.xy=vec2(r.x*body.x-r.y*body.y,r.x*body.y+r.y*body.x);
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
 const at=Object.fromEntries(['turn','view','face','body','fur'].map(name=>[name,g.getUniformLocation(program,name)]));
 // The body, its face and clothes, the same with the happy face
 const layers=[0,1,2].map(()=>{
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
 let eyeY=0,tint=[1,1,1];
 return {
  dress([skin,parts,happy],color){
   [skin,parts,happy].forEach((data,i)=>fill(layers[i],data));
   eyeY=parts.eyeY;tint=palettes[color][1].slice(1).match(/../g).map(x=>parseInt(x,16)/255);
  },
  draw(pose){
   const {sin,cos,min}=Math,w=canvas.width,h=canvas.height,s=min(w,h)/252/room,{yaw,pitch,roll}=pose;
   if(!s||!layers[0].size)return;
   g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   g.uniform4f(at.turn,cos(yaw),sin(yaw),cos(pitch),sin(pitch));
   g.uniform4f(at.view,2*s/w,2*s/h,eyeY,0);
   g.uniform4f(at.face,pose.x,pose.y,pose.lids,pose.smile);
   g.uniform4f(at.body,cos(roll),sin(roll),pose.lift,pose.squash);
   g.uniform3fv(at.fur,tint);
   for(const layer of [layers[0],layers[pose.joy?2:1]]){g.bindVertexArray(layer.set);g.drawElements(g.TRIANGLES,layer.size,g.UNSIGNED_INT,0)}
  },
 };
}

// Small scenes with pauses between them: nothing is drawn while the mascot is still.
// `show` draws a pose, `may` says whether anyone is looking, `turns` is how far it turns left and right.
function mascotLife({show,may,turns=[-.14,.3]}){
 const {sin,PI,random}=Math,pose={...STILL};
 let moves=[],frame=0,timer=0,face=0,last='',range=turns,curious=false;
 const soft=t=>t<.5?4*t**3:1-(2-2*t)**3/2,spring=t=>1+2.2*(t-1)**3+1.2*(t-1)**2,arc=t=>sin(PI*t);
 // `arc` goes to the value and back
 function move(start,time,to,ease=soft){
  const now=performance.now();
  for(const key in to)moves.push({key,to:to[key],start:now+start,time,ease});
  if(!frame)frame=requestAnimationFrame(step);
 }
 function step(){
  const now=performance.now();
  let moved=false;
  moves=moves.filter(m=>{
   if(now<m.start)return true;
   moved=true;
   m.from??=pose[m.key];
   const t=m.time?Math.min(1,(now-m.start)/m.time):1;
   pose[m.key]=m.from+(m.to-m.from)*m.ease(t);
   return t<1;
  });
  frame=moves.length?requestAnimationFrame(step):0;
  if(moved)show(pose);
 }
 const blink=at=>{move(at,150,{lids:.08},arc);move(at+155,0,{lids:1},()=>1)};
 const home=(at,time=420)=>move(at,time,{yaw:0,pitch:0,roll:0,x:0,y:0,smile:1,lift:0,squash:1});
 const hop=(at,height,time)=>{
  move(at,110,{squash:.95});move(at+110,time,{lift:height},arc);move(at+110,140,{squash:1.03});
  move(at+110+time-60,120,{squash:.96});move(at+170+time,200,{squash:1},spring);move(at+115+time,0,{lift:0},()=>1);
 };
 const scenes={
  // Looks one way, then the other
  around(){
   const first=random()<.5?-1:1,to=side=>({x:side*6.5,y:random()*5-3,yaw:side<0?range[0]:range[1]});
   blink(0);move(40,380,to(first));
   const middle=1000+random()*500;
   blink(middle);move(middle+40,520,to(-first));
   blink(middle+1400);home(middle+1420);
   return middle+1900;
  },
  // Looks at everything there is: the eyes go first, the head follows
  explore(){
   const sides=[{x:-10,y:0,yaw:range[0]*1.6},{x:10,y:0,yaw:range[1]},{x:1,y:-10,pitch:-.17},{x:1,y:9,pitch:.2}];
   for(let i=3;i>0;i--){const k=Math.floor(random()*(i+1));[sides[i],sides[k]]=[sides[k],sides[i]]}
   let at=0;
   sides.forEach(({x,y,yaw=0,pitch=0},i)=>{
    if(i%2===0)blink(at);
    move(at+40,240,{x,y});move(at+130,480,{yaw,pitch});
    at+=1050+random()*550;
   });
   blink(at);home(at+40,460);
   return at+500;
  },
  glance(){
   const side=random()<.5?-1:1;
   move(0,260,{x:side*7,y:-1});move(900,260,{x:-side*5,y:1});home(1700,320);
   return 2050;
  },
  grin(){
   move(0,320,{smile:1.55,pitch:-.05,squash:.975},spring);blink(520);
   move(700,260,{roll:.05});move(960,300,{roll:-.04});home(1450);
   return 1900;
  },
  // Shuts its eyes and opens them happy
  joy(){
   if(face!==1){move(0,90,{lids:.08});move(95,0,{joy:1},()=>1)}
   move(80,240,{smile:1.25},spring);
   hop(120,13,330);hop(700,7,260);
   move(150,260,{roll:-.07});move(420,300,{roll:.07});move(760,300,{roll:-.04});home(1700,300);
   if(face!==1){move(1750,0,{joy:0},()=>1);move(1760,120,{lids:1})}
   return 2050;
  },
  wonder(){
   blink(0);move(40,420,{roll:.11,y:-6,x:4,yaw:range[1]*.4,smile:.75});blink(1150);home(1600,460);
   return 2150;
  },
  blinks(){blink(0);if(random()<.5)blink(230);return 420},
  // The sleepy one nods off and wakes up with a start
  doze(){
   move(0,1500,{pitch:.17,squash:.97,y:3});move(1750,180,{pitch:-.07,squash:1.03,lift:4},spring);home(2050,500);
   return 2600;
  },
 };
 function play(name){
  clearTimeout(timer);last=name;
  timer=setTimeout(next,scenes[name]()+700+random()*1700);
 }
 function next(){
  if(!may()){timer=setTimeout(next,900);return}
  const names=face===4?['doze','doze','grin']:['around','around','glance','grin','joy','wonder','blinks','blinks'];
  if(curious&&face!==4)names.push('explore','explore','explore','explore');
  const fresh=names.filter(name=>name!==last||face===4);
  play(fresh[Math.floor(random()*fresh.length)]);
 }
 function calmDown(){moves=[];cancelAnimationFrame(frame);frame=0;clearTimeout(timer);Object.assign(pose,STILL)}
 return {
  pose,
  start(look,{wait=900,to=turns,explores=false}={}){calmDown();face=look.face;range=to;curious=explores;timer=setTimeout(next,wait)},
  // Quietly returns to the still pose
  rest(){clearTimeout(timer);moves=[];pose.joy=0;move(0,160,STILL)},
  stop:calmDown,
  play(name){if(face===4&&name!=='grin')name='grin';moves=[];Object.assign(pose,{joy:0,lids:1});play(name)},
 };
}
