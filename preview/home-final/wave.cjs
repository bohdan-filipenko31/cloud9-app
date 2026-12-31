const fs=require('fs'),{chromium}=require('playwright');
const css=`
.voice{flex:none}
.voice .meter,.voice .stop{display:none}
body .voice.active{width:205px;padding:0 7px 0 16px;justify-content:space-between}
.voice.active>svg,.voice.active>span{display:none}
.voice.active .meter{display:flex;align-items:center;gap:3px;height:30px;color:var(--glow,#dad2ff)}
.voice.active .meter svg{width:148px;height:30px;overflow:visible}
.voice.active .stop{display:grid;place-items:center;width:30px;height:30px;background:var(--glow,#dad2ff);border-radius:50%}
.stop:after{content:'';width:10px;height:10px;background:#302d59;border-radius:2px}
section{position:relative}
.micstatus{height:0;position:relative;top:-21px;text-align:center;color:var(--sub);font-size:12px}

`;
const js=`
const voices=[...document.querySelectorAll('.voice')];
const statuses=document.querySelectorAll('.micstatus');
const demo=document.querySelector('#waveDemo');
const meters=voices.map(v=>v.querySelector('.meter path'));
let session=null;
function display(label,active){
 statuses.forEach(el=>el.textContent=label);
 voices.forEach(v=>{
 v.classList.toggle('active',active);
 v.title=active?'Остановить':'Диктовать';
 v.setAttribute('aria-label',v.title);
 });
}
function stopWave(message=''){
 const current=session;session=null;
 if(current){
 cancelAnimationFrame(current.frame);
 current.stream?.getTracks().forEach(t=>t.stop());
 current.ctx?.close().catch(()=>{});
 }
 display(message,false);
 demo.textContent='Демо волн';
}
async function startWave(simulated){
 if(session){stopWave();return}
 const s=session={};
 let amplitude=0,phase=0,previous=performance.now();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 meters.forEach(path=>path.setAttribute('d','M2 15H146'));
 display(simulated?'Демо · без микрофона':'Ожидаю доступ к микрофону…',true);
 try{
 if(!simulated){
 s.ctx=new AudioContext();
 const ready=s.ctx.resume();
 ready.catch(()=>{});
 const stream=await navigator.mediaDevices.getUserMedia({audio:true});
 if(s!==session){stream.getTracks().forEach(t=>t.stop());return}
 s.stream=stream;
 stream.getAudioTracks()[0].onended=()=>{if(session===s)stopWave('Микрофон отключён')};
 await ready;
 if(s!==session)return;
 s.analyser=s.ctx.createAnalyser();
 s.analyser.fftSize=2048;
 s.ctx.createMediaStreamSource(stream).connect(s.analyser);
 s.samples=new Float32Array(s.analyser.fftSize);
 display('Слушаю · нажми, чтобы остановить',true);
 }else demo.textContent='Остановить демо';
 let last=-100;
 function draw(t){
 if(s!==session)return;
 if(t-last>=(reduced?70:15)){
 last=t;
 let value;
 if(simulated)value=Math.abs(Math.sin(t*.005)*Math.cos(t*.015))**.65;
 else{
 s.analyser.getFloatTimeDomainData(s.samples);
 let sum=0;for(const x of s.samples)sum+=x*x;
 const rms=Math.sqrt(sum/s.samples.length);
 value=Math.min(1,Math.sqrt(Math.max(0,rms-.003)*8));
 }
 const dt=Math.max(0,Math.min(60,t-previous));
 previous=t;
 amplitude+=(value-amplitude)*(1-Math.exp(-dt/(value>amplitude?50:165)));
 if(!reduced)phase+=dt*(.0018+.006*amplitude);
 let d='';
 for(let i=0;i<=72;i++){
 const u=i/72;
 const envelope=Math.sin(Math.PI*u)**1.4;
 const y=15+(1.1+12*amplitude)*envelope*Math.sin(6*Math.PI*u-phase);
 d+=(i?'L':'M')+(2+i*2)+' '+y.toFixed(2);
 }
 meters.forEach(path=>path.setAttribute('d',d));
 }
 s.frame=requestAnimationFrame(draw);
 }
 draw(performance.now());
 }catch(e){if(s===session)stopWave(e.name==='NotAllowedError'?'Нет доступа к микрофону · попробуй «Демо волн»':'Микрофон недоступен · попробуй «Демо волн»')}
}
voices.forEach(v=>v.onclick=()=>startWave(false));
demo.onclick=()=>startWave(true);
window.addEventListener('pagehide',()=>stopWave());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWave()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stopWave()});
`;
const html=fs.readFileSync('preview/claudy-dictate.html','utf8')
.replace('</style>',css+'</style>').replaceAll('class="voice" data-phrase="note"','class="voice"')
.replaceAll('Диктовать</span></button>','Диктовать</span><b class="meter" aria-hidden="true"><svg viewBox="0 0 148 30"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M2 15H146"/></svg></b><b class="stop"></b></button><div class="micstatus" role="status"></div>')
.replace('<button id="reset">','<button id="waveDemo">Демо волн</button><button id="reset">')
.replace('</script>',js+'</script>');
fs.writeFileSync('preview/claudy-wave.html',html);
(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
const p=await b.newPage({viewport:{width:896,height:1100}});
p.setDefaultTimeout(3000);
p.on('pageerror',e=>console.log(e.message.slice(0,100)));
await p.goto('http://127.0.0.1:5219/preview/claudy-wave');
const voice=p.locator('.voice:visible').first();
await p.locator('#waveDemo').click();
await p.waitForTimeout(1400);
await p.screenshot({path:'preview/home-final/wave.png',fullPage:true});
await voice.click();
for(const width of [896,360]){
await p.setViewportSize({width,height:1100});
if(width===360){await p.locator('.switch button').last().click();await p.locator('#theme').click()}
await voice.click();
await p.waitForFunction(()=>document.querySelector('.micstatus').textContent.includes('Слушаю'));
if((await p.locator('.meter svg:visible').first().boundingBox()).width!==148)throw Error('width');
await p.evaluate(()=>window.track=session.stream.getTracks()[0]);
await p.waitForFunction(()=>Math.min(...document.querySelector('.meter path').getAttribute('d').split(/[ML]/).slice(1).map(pair=>Number(pair.split(' ')[1])))<12);
if(width===896)await voice.click();
else await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
console.log(width,await p.evaluate(()=>track.readyState),await voice.getAttribute('aria-label'));
}
await p.evaluate(()=>navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError')});
await voice.click();console.log(await p.locator('.micstatus:visible').first().textContent({timeout:500}).catch(()=>p.locator('.micstatus').first().textContent()));
}finally{await b.close()}
})();
