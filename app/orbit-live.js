// The living mascot of the home screen and the side menu. Runs in a worker and draws on a canvas that studio.js moves around.
importScripts('orbit-shapes.js','orbit-wear.js','orbit-view.js');
const ROOM=1.25; // the same number is in studio.js
let canvas,view,life,look,yaw=FRONT.yaw,asked=false,allowed=false,ready=null,changes=0,placing=null;
function show(pose){view.draw({...pose,yaw:yaw+pose.yaw,pitch:FRONT.pitch+pose.pitch})}
// The page knows whether the mascot is seen: it is asked before every scene
function may(){
 if(allowed){allowed=false;return true}
 if(!asked){asked=true;postMessage('may')}
 return false;
}
const answers={
 canvas(data){
  canvas=data.canvas;
  view=mascotView(canvas,ROOM);
  if(!view)return postMessage('none');
  canvas.addEventListener('webglcontextlost',()=>postMessage('lost'));
  life=mascotLife({show,may});
 },
 dress({profile}){
  look=profile;
  const own=++changes;
  ready=(async()=>{
   const body=[skinOf(look.shape),buildParts(look),buildParts({...look,face:1})],worn=[];
   for(const group of GROUPS)worn.push(look[group]?await outfit({shape:look.shape,group,id:look[group]}):null);
   if(own===changes)view.dress(body,worn,look.color);
  })();
 },
 async place({turned,size,turns,scene,explores}){
  const own=placing={};
  await ready;
  if(own!==placing)return;
  life.stop();yaw=turned;
  if(canvas.width!==size)canvas.width=canvas.height=size;
  show(STILL);
  // It is seen once the frame has reached the screen
  requestAnimationFrame(()=>requestAnimationFrame(()=>postMessage('drawn')));
  life.start(look,{to:turns,wait:scene?0:1200,explores});
  if(scene)life.play(scene);
 },
 seen({seen}){asked=false;allowed=seen},
};
onmessage=({data})=>{if(view!==null)answers[data.type](data)};
