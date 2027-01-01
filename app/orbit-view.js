// Draws the 3D mascot and gives it life. Used by the editor (orbit.js) and by orbit-live.js on the home screen and in the side menu.
const FRONT={yaw:-.32,pitch:.15};
// What can move: the whole mascot, its look (x, y), eyelids, smile; `joy` puts on the happy face
const STILL={yaw:0,pitch:0,roll:0,x:0,y:0,lids:1,smile:1,lift:0,squash:1,joy:0};

// The light comes from the left, from above and a little from the front. What it can't reach is kept in a picture, `shade`
const KEY=unit([-.52,-.78,.62]),KEY_X=unit(cross([0,1,0],KEY)),KEY_Y=cross(KEY,KEY_X);
// Where a corner of a thing gets on the screen: turned, squashed, lifted, and the same for its shadow
const PLACE=`
uniform vec4 turn;
uniform vec4 view;
uniform vec4 body;
uniform mat3 lamp;
vec3 rot(vec3 v){
 float z=turn.x*v.z-turn.y*v.x;
 return vec3(turn.x*v.x+turn.y*v.z,turn.z*v.y+turn.w*z,turn.z*z-turn.w*v.y);
}
vec3 stand(vec3 p){
 vec3 r=rot(p);
 r.xy*=vec2(2.-body.w,body.w);
 r.y+=68.*(1.-body.w)-body.z;
 r.xy=vec2(r.x*body.x-r.y*body.y,r.x*body.y+r.y*body.x);
 return r;
}
vec3 inLight(vec3 r){r.y+=10.;return lamp*r/vec3(150.,150.,300.);}
`;
// Soft shadows: sharp where the thing touches, wider further away. And the warm light of the lantern
const shadePart=(few,many)=>`
uniform highp sampler2D dark;
uniform vec4 glow;
float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lit(vec3 s,float bias){
 float a=noise(gl_FragCoord.xy)*6.283,block=0.,n=0.,here=.5-.5*s.z-bias;
 vec2 at=s.xy*.5+.5;
 for(int i=0;i<${few};i++){
  float r=sqrt((float(i)+.5)/${few}.)*.022,t=a+float(i)*2.4,d=texture(dark,at+r*vec2(cos(t),sin(t))).r;
  if(d<here){block+=d;n++;}
 }
 if(n<.5)return 1.;
 float size=clamp((here+bias-block/n)*.34,.0022,.022),sum=0.;
 for(int i=0;i<${many};i++){float r=sqrt((float(i)+.5)/${many}.)*size,t=a+float(i)*2.4;sum+=step(here,texture(dark,at+r*vec2(cos(t),sin(t))).r);}
 return sum/${many}.;
}
vec3 warmth(vec3 r,vec3 n,float fall){vec3 w=glow.xyz-r;float d=length(w);return vec3(1.,.5,.16)*glow.w*max(0.,.33+.67*dot(n,w/max(d,.01)))/(1.+d*d*fall);}
`;
const BODY_CORNER=`
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec4 paint;
layout(location=3) in vec3 pressed; // by the hat, by the thing in the paw, by the decoration
uniform vec4 face;
uniform vec3 fur;
uniform vec4 blush;
out vec3 N,C,R,S;
out float K,A;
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
 R=stand(q);S=inLight(R);
 gl_Position=vec4(R.x*view.x,-(R.y+10.)*view.y,-R.z/200.,1.);
 N=rot(n);C=paint.rgb;A=pressed.x*pressed.y*pressed.z;
 if(K>.5&&K<2.5){
  float cheek=blush.w*exp(-(pow(abs(p.x)-blush.x,2.)+1.5*pow(p.y-blush.y,2.))/blush.z)*smoothstep(0.,14.,p.z);
  C=mix(fur,vec3(1.,.5,.62)*(.6+.4*max(fur.r,max(fur.g,fur.b))),cheek)*paint.r*255./${SHADE}.;
  if(A==0.)gl_Position=vec4(2.,2.,2.,1.); // a hair under a thing
 }
}`;
const BODY_COLOUR=`
in vec3 N,C,R,S;
in float K,A;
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
 c*=mix(vec3(.5,.45,.6),vec3(1.),mix(1.,lit(S,.012),smoothstep(-.05,.3,light)));
 c*=mix(C*.55+vec3(.1,.06,.16),vec3(1.),A);
 if(glow.w>0.)c+=C*warmth(R,n,.0016)*A;
 outColor=vec4(c,1.);
}`;
const WEAR_CORNER=`
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec4 info;
uniform vec3 colours[12];
out vec3 P,N,C,R,S;
out float A,E;
flat out int M;
void main(){
 R=stand(p);S=inLight(R);
 gl_Position=vec4(R.x*view.x,-(R.y+10.)*view.y,-R.z/200.,1.);
 P=p;N=n;C=colours[int(info.r*255.+.5)];M=int(info.g*255.+.5);A=info.b;E=info.a;
}`;
// M is the material, the numbers are in scripts/mascot-wear/models.js
const WEAR_COLOUR=`
in vec3 P,N,C,R,S;
in float A,E;
flat in int M;
out vec4 outColor;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){
 vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.3+ns(p*4.3+7.)*.15;}
float grain(vec3 p){ // the small relief of each material
 if(M==0||M==12)return fbm(p*1.5)+.5*ns(vec3(p.x*3.,p.y*.9,p.z*3.));
 if(M==1)return fbm(p*2.6);
 if(M==2)return 1.2*fbm(p*.17)+.35*fbm(p*.8);
 if(M==4)return .5*ns(p*.5);
 if(M==5)return .6*fbm(p*.5)+.35*ns(p*4.);
 if(M==7)return .5*ns(vec3(p.x*3.,p.y*.22,p.z*3.))+.25*ns(vec3(p.x*7.,p.y*.5,p.z*7.));
 if(M==11)return .8*abs(ns(p*1.9)-.5)+.5*ns(p*.9);
 return 0.;
}
// What shiny things reflect: a big window, a strip on the right, a warm floor
vec3 room(vec3 d,float r){
 vec3 c=mix(vec3(.5,.38,.4),vec3(.5,.55,.82),smoothstep(-.6-r*.4,.6+r*.4,-d.y));
 c*=.62+.38*smoothstep(-1.,.6,d.z);
 vec3 k=normalize(vec3(-.5,-.62,.6)),x=normalize(cross(vec3(0,1,0),k)),y=cross(k,x);
 float q=dot(d,k);
 if(q>0.){vec2 w=abs(vec2(dot(d,x),dot(d,y))/q);float e=.03+r*.9;c+=vec3(4.6,4.4,4.1)*smoothstep(.4+e,.4-e*.6,w.x)*smoothstep(.52+e,.52-e*.6,w.y)/(1.+r*3.2);}
 float s=smoothstep(.16+r*.5,.02,abs(d.x-.86))*smoothstep(-.75,-.1,d.z)*smoothstep(.85,.3,abs(d.y+.1));
 return c+vec3(1.25,1.45,2.1)*s/(1.+r*2.);
}
void main(){
 vec3 n0=normalize(N),n1=n0,p=P;
 float amp=M==0?.34:M==1?.26:M==2?.4:M==4?.1:M==5?.2:M==7?.22:M==11?.38:0.;
 if(amp>0.&&FINE){float e=M==2?.35:.16,h=grain(p);vec3 b=(vec3(grain(p+vec3(e,0,0)),grain(p+vec3(0,e,0)),grain(p+vec3(0,0,e)))-h)/e;n1=normalize(n0-amp*(b-dot(b,n0)*n0));}
 vec3 n=rot(n1),v=vec3(0,0,1),L=normalize(vec3(-.52,-.78,.62));
 if(n.z<0.&&M!=9)n=normalize(vec3(n.xy,.02));
 float nl=dot(n,L),nv=clamp(n.z,.001,1.),sh=mix(1.,lit(S,.006),step(-.1,dot(rot(n0),L))),f5=pow(1.-nv,5.),ao=A;
 vec3 c=C;
 float rough=.9,coat=0.,sheen=0.,metal=0.,soft=0.,wrap=0.;
 if(M==0){rough=.95;sheen=.34;wrap=.25;c*=.86+.28*fbm(p*2.3);}                                // felt
 else if(M==1){rough=.95;sheen=.42;wrap=.3;c*=(.88+.22*fbm(p*3.))*mix(.66,1.06,smoothstep(.25,.95,ao));} // wool
 else if(M==2){rough=.52;wrap=.28;soft=.22;coat=.16;c*=.95+.1*fbm(p*.3);}                       // wax, cream
 else if(M==3){rough=.16;coat=1.;wrap=.2;soft=.16;}                                            // lacquer
 else if(M==4){rough=.2;metal=1.;}
 else if(M==5){rough=1.;sheen=.95;c*=.62+.3*fbm(p*.5);}                                        // velvet
 else if(M==6){rough=.07;coat=1.;wrap=.1;}                                                     // porcelain
 else if(M==7){rough=.5;coat=.3;float w=ns(vec3(p.x*2.2,p.y*.16,p.z*2.2)+4.);c*=.66+.5*w+.14*ns(vec3(p.x*9.,p.y*.5,p.z*9.));} // wood
 else if(M==11){rough=.45;coat=.3;}                                                            // leather
 else if(M==12){rough=.9;wrap=.4;c*=.52+.72*E;}                                                // fluff
 else if(M==13){rough=.06;coat=1.;soft=.75;wrap=.5;}                                           // pearl
 else if(M==14){rough=.35;sheen=.5;coat=.25;}                                                  // satin
 float key=max(0.,(nl+wrap)/(1.+wrap));key*=mix(1.,sh,smoothstep(-.1,.25,nl));
 vec3 sky=mix(vec3(.5,.38,.36),vec3(.64,.65,.8),.5-.5*n.y);
 vec3 open=mix(ao*(c*.5+.5)+ao*ao*(.5-c*.5),vec3(1.),pow(ao,1.6)); // light that bounced off the same colour
 vec3 day=vec3(1.,.95,.87)*2.35*key*mix(.55,1.,ao)+sky*.78*open;
 day+=vec3(.45,.55,1.)*.55*pow(max(0.,dot(n,normalize(vec3(.9,-.2,.15)))),1.5)*ao;
 day+=c*soft*(.55*pow(1.-nv,1.5)+.35*max(0.,-nl)+.25)*mix(.5,1.,sh);
 vec3 col=c*day*(1.-metal)*(M==3||M==13?.86:.74);
 vec3 r=reflect(-v,n);
 float nh=max(0.,dot(n,normalize(L+v))),a2=max(.0016,rough*rough*rough*rough),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),shade=clamp(ao*1.5-.15,0.,1.);
 if(metal>0.){vec3 f=mix(c,vec3(1.),f5);col=f*room(r,rough)*1.12*mix(.28,1.,shade)*mix(.72,1.,sh)+f*min(D,7.)*.22*sh*max(nl,0.)+c*.06;}
 else{
  col+=min(D,9.)*.045*sh*max(nl,0.)*(coat>0.||rough<.6?1.:.25);
  if(coat>0.)col+=coat*(.04+.72*f5)*room(r,rough*.8)*mix(.2,1.,shade)*mix(.6,1.,sh);
 }
 col+=sheen*mix(c,vec3(1.),M==5?.07:.28)*pow(1.-nv,2.4)*(.35+.65*max(0.,nl*.5+.5))*ao*mix(.6,1.,sh);
 float alpha=1.;
 if(M==10){ // a cut stone: flat facets, light returned from inside
  vec3 cell=normalize(floor(n1*3.4+.5)+.001),m=normalize(mix(n,rot(cell),.75)),t=refract(-v,m,.6);
  vec3 inside=room(reflect(t,normalize(vec3(-m.xy*.8,1.))),.05);
  col=c*(.1+.75*inside*(.35+.65*ao))+(.06+.8*f5)*room(reflect(-v,m),.02)*mix(.5,1.,sh);
 }
 if(M==8)col=mix(vec3(.95,.25,.04),vec3(1.9,1.,.3),pow(nv,1.3))*mix(.8,1.15,smoothstep(.1,.8,ao)); // a flame
 if(M==9){ // glass
  if(n.z<0.)n=-n;
  float f=.045+.8*pow(1.-abs(n.z),4.);
  alpha=clamp(f*.7,0.,.8);col=room(reflect(-v,n),.02)*f*1.5+c*.02;
  outColor=vec4(min(pow(col,vec3(1./2.2))*.55,vec3(1.)),alpha);return;
 }
 if(glow.w>0.&&M!=8)col+=c*1.3*warmth(R,n,.004)*ao;
 outColor=vec4(pow(clamp(col*(2.42*col+.05)/(col*(2.3*col+.62)+.12),0.,1.),vec3(1./2.2)),1.);
}`;

const EMPTY={vertices:new ArrayBuffer(0),indices:new ArrayBuffer(0),eyeY:0,arm:0};
// `room` is how much wider the canvas is than the picture of the mascot, so that it can hop inside
function mascotView(canvas,room=1){
 const g=canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!g)return null;
 function program(corner,colour){
  const made=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,PLACE+corner],[g.FRAGMENT_SHADER,colour]]){
   const shader=g.createShader(type);
   g.shaderSource(shader,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+source);g.compileShader(shader);g.attachShader(made,shader);
  }
  g.linkProgram(made);
  if(!g.getProgramParameter(made,g.LINK_STATUS))throw Error(g.getProgramInfoLog(made));
  const at={};
  for(let i=0;i<g.getProgramParameter(made,g.ACTIVE_UNIFORMS);i++){const {name}=g.getActiveUniform(made,i);at[name.replace('[0]','')]=g.getUniformLocation(made,name)}
  return {made,at};
 }
 const shadow=program(`layout(location=0) in vec3 p;void main(){vec3 s=inLight(stand(p));gl_Position=vec4(s.xy,-s.z,1.);}`,`void main(){}`);
 // The living mascot is small and moves all the time: it does without what nobody can see at that size
 const small=room>1,shadows=small?shadePart(5,7):shadePart(8,16);
 const onBody=program(BODY_CORNER,shadows+BODY_COLOUR),onWear=program(WEAR_CORNER,PLACE.slice(0,PLACE.indexOf('vec3 stand'))+shadows+`const bool FINE=${!small};`+WEAR_COLOUR);
 g.enable(g.DEPTH_TEST);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 const SIZE=1024,shade=g.createTexture(),frame=g.createFramebuffer();
 g.bindTexture(g.TEXTURE_2D,shade);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,SIZE,SIZE);
 for(const [key,value] of [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,key,value);
 g.bindFramebuffer(g.FRAMEBUFFER,frame);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,shade,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);
 const layer=()=>{
  const made={set:g.createVertexArray(),vertices:g.createBuffer(),indices:g.createBuffer(),size:0,from:null};
  g.bindVertexArray(made.set);
  g.bindBuffer(g.ARRAY_BUFFER,made.vertices);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,made.indices);
  for(const i of [0,1,2])g.enableVertexAttribArray(i);
  g.vertexAttribPointer(0,3,g.FLOAT,false,STRIDE,0);
  g.vertexAttribPointer(1,3,g.SHORT,true,STRIDE,12);
  g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,STRIDE,20);
  return made;
 };
 // The body; its face and paw, the same with the happy face; what it wears: a hat, a thing in the paw, a decoration
 const skin=layer(),faces=[layer(),layer()],things=[layer(),layer(),layer()];
 // How the things press the fur: three bytes for a corner of the body
 const pressed=g.createBuffer();let pressedBy=[];
 g.bindVertexArray(skin.set);g.bindBuffer(g.ARRAY_BUFFER,pressed);g.enableVertexAttribArray(3);g.vertexAttribPointer(3,3,g.UNSIGNED_BYTE,true,4,0);
 function fill(layer,data){
  if(layer.from===data)return;
  layer.from=data;layer.size=data?data.indices.byteLength/4:0;
  if(!data)return;
  g.bindVertexArray(layer.set);
  g.bindBuffer(g.ARRAY_BUFFER,layer.vertices);g.bufferData(g.ARRAY_BUFFER,data.vertices,g.STATIC_DRAW);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER,data.indices,g.STATIC_DRAW);
 }
 const linear=hex=>[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2);
 let eyeY=0,tint=[1,1,1],lamp=null,blush=[1,1,1,0];
 const draw=(layer,from,size)=>{if(size){g.bindVertexArray(layer.set);g.drawElements(g.TRIANGLES,size,g.UNSIGNED_INT,from*4)}};
 return {
  // `worn` is what `outfit` gives for the hat, the thing in the paw and the decoration, or null
  dress([body,face,happy],worn,color){
   fill(skin,body);fill(faces[0],face);fill(faces[1],happy);
   worn.forEach((data,i)=>{fill(things[i],data);if(data&&!data.linear)data.linear=new Float32Array(data.colours.flatMap(linear))});
   const by=[body,...worn];
   if(by.some((data,i)=>data!==pressedBy[i])){
    pressedBy=by;
    const all=new Uint8Array(body.vertices.byteLength/STRIDE*4).fill(255);
    worn.forEach((data,i)=>{if(!data)return;const fur=new Uint8Array(data.fur);for(let k=0;k<fur.length;k++)all[4*k+i]=fur[k]});
    g.bindBuffer(g.ARRAY_BUFFER,pressed);g.bufferData(g.ARRAY_BUFFER,all,g.STATIC_DRAW);
   }
   eyeY=face.eyeY;tint=palettes[color][0].slice(1).match(/../g).map(x=>parseInt(x,16)/255);
   lamp=worn.find(data=>data?.light)?.light;blush=worn.find(data=>data?.blush)?.blush||[1,1,1,0];
  },
  // One thing without the mascot, for the pictures of the editor
  dressAlone(thing){
   this.dress([EMPTY,EMPTY,EMPTY],[thing,null,null],0);if(lamp)lamp=null;
  },
  draw(pose){
   const {sin,cos,min}=Math,w=canvas.width,h=canvas.height,s=min(w,h)/252/room,{yaw,pitch,roll}=pose;
   if(!s||!skin.from)return;
   const turn=[cos(yaw),sin(yaw),cos(pitch),sin(pitch)],body=[cos(roll),sin(roll),pose.lift,pose.squash],face=faces[pose.joy?1:0],smooth=Math.max(0,skin.size-HAIRS*3);
   const use=({made,at})=>{
    g.useProgram(made);
    g.uniform4fv(at.turn,turn);g.uniform4fv(at.body,body);g.uniform4f(at.view,2*s/w,2*s/h,eyeY,0);
    g.uniformMatrix3fv(at.lamp,false,[0,1,2].flatMap(i=>[KEY_X[i],KEY_Y[i],KEY[i]]));
    if(!at.glow)return;
    if(lamp){
     const [x,y,z]=lamp,q=turn[0]*z-turn[1]*x;
     g.uniform4f(at.glow,turn[0]*x+turn[1]*z,turn[2]*y+turn[3]*q-pose.lift,turn[2]*q-turn[3]*y,1.9);
    }else g.uniform4f(at.glow,0,0,0,0);
   };
   g.bindFramebuffer(g.FRAMEBUFFER,frame);g.viewport(0,0,SIZE,SIZE);g.clear(g.DEPTH_BUFFER_BIT);
   use(shadow);
   draw(skin,0,smooth);draw(face,0,face.from.arm);
   for(const thing of things)draw(thing,0,thing.from?.solid);
   g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   use(onBody);
   g.uniform4f(onBody.at.face,pose.x,pose.y,pose.lids,pose.smile);g.uniform3fv(onBody.at.fur,tint);g.uniform4fv(onBody.at.blush,blush);
   draw(skin,0,skin.size);
   g.vertexAttrib3f(3,1,1,1);draw(face,0,face.size);
   use(onWear);
   for(const thing of things)if(thing.from){g.uniform3fv(onWear.at.colours,thing.from.linear);draw(thing,0,thing.from.solid+thing.from.hair)}
   g.enable(g.BLEND);g.depthMask(false);
   for(const thing of things)if(thing.from?.glass){g.uniform3fv(onWear.at.colours,thing.from.linear);draw(thing,thing.from.solid+thing.from.hair,thing.from.glass)}
   g.disable(g.BLEND);g.depthMask(true);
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
