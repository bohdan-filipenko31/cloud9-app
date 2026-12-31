const fs=require('node:fs'),path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const src=fs.readFileSync(path.join(__dirname,'screens.js'),'utf8');
const dest=path.join(__dirname,'../Cloud9');
const {draw,names,captions}=new Function('Path2D',src+'\nreturn {draw,names,captions}')(Path2D);
const two=(v)=>String(v+1).padStart(2,'0');
function board(v,night){
 const all=v===-1,w=all?1356:940,h=1068,q=2;
 const a=createCanvas(w*q,h*q),ctx=a.getContext('2d');ctx.scale(q,q);
 ctx.fillStyle=all?(night?'#292A2F':'#E6E7EB'):['#E6E6E8','#E5E5F5','#E7E6DB'][v];ctx.fillRect(0,0,w,h);
 function txt(s,x,y,size,weight=500,sub=false,right=false){
 ctx.font=weight+' '+size+'px "Segoe UI"';ctx.fillStyle=night?(sub?'#BBBCC6':'#FFFFFF'):(sub?'#565960':'#191B20');ctx.textAlign=right?'right':'left';ctx.fillText(s,x,y)}
 txt('Cloud 9',48,53,24,700);txt('ДИЗАЙН-КОНЦЕПЦИИ     /     '+(all?(night?'ТЁМНАЯ ТЕМА':'СВЕТЛАЯ ТЕМА'):two(v)+'   ИЗ   03'),w-48,51,14,600,true,true);
 if(!all){txt(names[v],48,118,46,700);txt(captions[v],w-48,116,22,400,true,true)}
 for(let j=0;j<(all?3:2);j++){
 let variant=all?j:v,isDark=all?night:j===1,x=all?48+j*435:50+j*450,y=all?151:153;
 if(all){txt(two(j),x,117,18,500,true);txt(names[j],x+39,118,34,700)}
 ctx.save();ctx.translate(x,y);
 ctx.shadowColor='#080B2324';ctx.shadowBlur=42;ctx.shadowOffsetY=17;ctx.fillStyle='#11131B';ctx.beginPath();ctx.roundRect(-5,-5,400,854,41);ctx.fill();
 ctx.shadowColor='transparent';ctx.beginPath();ctx.roundRect(0,0,390,844,37);ctx.clip();draw(ctx,variant,isDark);ctx.restore();
 txt(all?captions[j]:isDark?'Тёмная тема':'Светлая тема',x,1037,17,500,true);
 }
 const file=all?(night?'Compare-Dark':'Compare-Light'):two(v)+'-'+names[v];
 fs.writeFileSync(path.join(dest,file+'.png'),a.toBuffer('image/png'));
 if(all){const b=createCanvas(w,h);b.getContext('2d').drawImage(a,0,0,w,h);fs.writeFileSync(path.join(__dirname,'check'+Number(night)+'.png'),b.toBuffer('image/png'))}
}
board(-1,false);board(-1,true);for(let i=0;i<3;i++)board(i,false);
const template=path.join(__dirname,'viewer.html');
if(fs.existsSync(template)){
const html=fs.readFileSync(template,'utf8').replace('/*SCREENS*/',()=>src);
fs.writeFileSync(path.join(dest,'Cloud9.html'),html);
fs.writeFileSync(path.join(__dirname,'../concepts.html'),html);
}