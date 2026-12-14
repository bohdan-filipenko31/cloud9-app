/* Cloud 9: reads a photo of a paper page into blocks of text for a note. Loaded only when something is scanned.
     Reader.find(src, w, h)      the sheet's four corners in a camera frame, or null
     Reader.flatten(src, w, h, quad)  the sheet cut out, straightened, evenly lit: a grey canvas
     Reader.read(canvas)         {title, blocks:[{k:'h2'|'h3'|'p'|'li'|'pic', s, src}], marks:[{x,y,w,h,pic}]}
   The engine is Tesseract (tesseract.js, Apache-2.0), everything runs on the phone. It reads a line from left to right and
   cannot read formulas with several storeys, and worse, it is often sure of itself there: 3/4 comes out as "3". So every line
   is also checked by its shape, and what can't be trusted goes into the note as a piece of the photo. */
'use strict';
window.Reader = (()=>{
  const BASE=new URL('.', document.currentScript.src).href;
  const canvas=(w,h)=>{ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; };
  const median=a=>{ if(!a.length) return 0; const b=[...a].sort((x,y)=>x-y); return b[b.length>>1]; };

  /* ---------- the sheet in the frame ---------- */
  let tiny=null;
  function find(src, w, h){
    const k=180/Math.max(w,h), W=Math.round(w*k), H=Math.round(h*k);
    tiny ||= canvas(1,1); tiny.width=W; tiny.height=H;
    const g=tiny.getContext('2d', {willReadFrequently:true}); g.drawImage(src,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data, n=W*H, raw=new Uint8Array(n), v=new Uint8Array(n);
    for(let i=0;i<n;i++) raw[i]=Math.min(d[i*4],d[i*4+1],d[i*4+2]); // paper is bright in every channel, wood and skin are not
    // the brightest of the neighbours: the letters melt into the paper
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){ let m=0; for(let b=-1;b<2;b++) for(let a=-1;a<2;a++){ const X=x+a,Y=y+b; if(X>=0&&Y>=0&&X<W&&Y<H) m=Math.max(m,raw[Y*W+X]); } v[y*W+x]=m; }
    const hist=new Float64Array(256); for(const z of v) hist[z]++;
    let sum=0; for(let i=0;i<256;i++) sum+=i*hist[i];
    let best=0, thr=128, gap=0; for(let i=0,c=0,s=0;i<255;i++){ c+=hist[i]; s+=i*hist[i]; if(!c||c===n) continue; const a=s/c, b=(sum-s)/(n-c), q=c*(n-c)*(a-b)*(a-b); if(q>best){ best=q; thr=i; gap=b-a; } }
    if(gap<38) return null;
    const seen=new Uint8Array(n), st=new Int32Array(n); let top=null;
    for(let s0=0;s0<n;s0++){ if(seen[s0]||v[s0]<=thr) continue;
      let sp=0, area=0, a=1e9,b=-1e9,c=1e9,e=-1e9, A,B,C,E; st[sp++]=s0; seen[s0]=1;
      while(sp){ const p=st[--sp], x=p%W, y=(p/W)|0; area++;
        if(x+y<a){a=x+y;A=[x,y];} if(x+y>b){b=x+y;B=[x+1,y+1];} if(x-y<c){c=x-y;C=[x,y+1];} if(x-y>e){e=x-y;E=[x+1,y];}
        if(x && !seen[p-1] && v[p-1]>thr){seen[p-1]=1;st[sp++]=p-1;} if(x<W-1 && !seen[p+1] && v[p+1]>thr){seen[p+1]=1;st[sp++]=p+1;}
        if(y && !seen[p-W] && v[p-W]>thr){seen[p-W]=1;st[sp++]=p-W;} if(y<H-1 && !seen[p+W] && v[p+W]>thr){seen[p+W]=1;st[sp++]=p+W;} }
      if(!top||area>top.area) top={area, q:[A,E,B,C]}; }
    if(!top || top.area<n*.14 || top.area>n*.95) return null;
    const q=top.q; let ar=0; for(let i=0;i<4;i++){ const [x,y]=q[i],[X,Y]=q[(i+1)%4]; ar+=x*Y-X*y; } ar=Math.abs(ar)/2;
    const side=i=>Math.hypot(q[i][0]-q[(i+1)%4][0], q[i][1]-q[(i+1)%4][1]), sd=[0,1,2,3].map(side);
    if(top.area/ar<.8 || top.area/ar>1.22 || Math.min(...sd)<24 || Math.max(sd[0],sd[2])/Math.min(sd[0],sd[2])>1.8 || Math.max(sd[1],sd[3])/Math.min(sd[1],sd[3])>1.8) return null;
    return q.map(([x,y])=>[x/k, y/k]);
  }

  /* the eight numbers of the projection that takes the rectangle w×h onto the quad */
  function project(w, h, q){
    const M=[], R=[], P=[[0,0],[w,0],[w,h],[0,h]];
    P.forEach(([x,y],i)=>{ const [X,Y]=q[i]; M.push([x,y,1,0,0,0,-x*X,-y*X],[0,0,0,x,y,1,-x*Y,-y*Y]); R.push(X,Y); });
    for(let i=0;i<8;i++){ let p=i; for(let r=i+1;r<8;r++) if(Math.abs(M[r][i])>Math.abs(M[p][i])) p=r; [M[i],M[p]]=[M[p],M[i]]; [R[i],R[p]]=[R[p],R[i]];
      for(let r=0;r<8;r++){ if(r===i) continue; const f=M[r][i]/M[i][i]; for(let c=i;c<8;c++) M[r][c]-=f*M[i][c]; R[r]-=f*R[i]; } }
    return R.map((v,i)=>v/M[i][i]);
  }

  function flatten(src, w, h, quad){
    const k0=Math.min(1, 2800/Math.max(w,h)), sc=canvas(w*k0,h*k0), g0=sc.getContext('2d', {willReadFrequently:true}); g0.drawImage(src,0,0,sc.width,sc.height);
    const SW=sc.width, SH=sc.height, sd=g0.getImageData(0,0,SW,SH).data;
    let q=(quad||[[0,0],[w,0],[w,h],[0,h]]).map(([x,y])=>[x*k0,y*k0]);
    if(quad){ const cx=q.reduce((a,p)=>a+p[0],0)/4, cy=q.reduce((a,p)=>a+p[1],0)/4; q=q.map(([x,y])=>[x+(cx-x)*.022, y+(cy-y)*.022]); } // a little inside, so that the desk does not show
    const L=(a,b)=>Math.hypot(q[a][0]-q[b][0], q[a][1]-q[b][1]);
    let W=Math.max(L(0,1),L(3,2)), H=Math.max(L(0,3),L(1,2)); const f=Math.min(1.6, 2100/Math.max(W,H)); W=Math.round(W*f); H=Math.round(H*f);
    const [a,b,c,d,e,o,m,n]=project(W,H,q), G=new Float32Array(W*H);
    for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++){
      const z=m*x+n*y+1, X=Math.max(0,Math.min(SW-1.01,(a*x+b*y+c)/z)), Y=Math.max(0,Math.min(SH-1.01,(d*x+e*y+o)/z)), x0=X|0, y0=Y|0, u=X-x0, v=Y-y0, p=(y0*SW+x0)*4;
      const l=j=>sd[j]*.3+sd[j+1]*.59+sd[j+2]*.11;
      G[i]=(l(p)*(1-u)+l(p+4)*u)*(1-v)+(l(p+SW*4)*(1-u)+l(p+SW*4+4)*u)*v; }
    /* light: the paper's own brightness in every patch, smoothed; the photo is divided by it and shadows go away */
    const B=Math.max(16,Math.round(Math.max(W,H)/60)), bw=Math.ceil(W/B), bh=Math.ceil(H/B); let bg=new Float32Array(bw*bh);
    for(let y=0;y<bh;y++) for(let x=0;x<bw;x++){ const a=[]; for(let Y=y*B;Y<Math.min(H,y*B+B);Y+=3) for(let X=x*B;X<Math.min(W,x*B+B);X+=3) a.push(G[Y*W+X]); a.sort((p,q)=>p-q); bg[y*bw+x]=a[Math.floor(a.length*.8)]||255; }
    const pass=fn=>{ const r=new Float32Array(bw*bh); for(let y=0;y<bh;y++) for(let x=0;x<bw;x++){ const a=[]; for(let j=-1;j<2;j++) for(let i=-1;i<2;i++){ const X=x+i,Y=y+j; if(X>=0&&Y>=0&&X<bw&&Y<bh) a.push(bg[Y*bw+X]); } r[y*bw+x]=fn(a); } bg=r; };
    pass(a=>Math.max(...a)); pass(a=>a.reduce((p,q)=>p+q)/a.length); pass(a=>a.reduce((p,q)=>p+q)/a.length);
    const out=canvas(W,H), g=out.getContext('2d', {willReadFrequently:true}), im=g.createImageData(W,H);
    for(let y=0,i=0;y<H;y++){ const fy=Math.max(0,Math.min(bh-1.001,y/B-.5)), y0=fy|0, v=fy-y0, y1=Math.min(bh-1,y0+1);
      for(let x=0;x<W;x++,i++){ const fx=Math.max(0,Math.min(bw-1.001,x/B-.5)), x0=fx|0, u=fx-x0, x1=Math.min(bw-1,x0+1);
        const l=(bg[y0*bw+x0]*(1-u)+bg[y0*bw+x1]*u)*(1-v)+(bg[y1*bw+x0]*(1-u)+bg[y1*bw+x1]*u)*v;
        // a cross of five points against the camera's grain
        const s=(G[i]*2+G[x?i-1:i]+G[x<W-1?i+1:i]+G[y?i-W:i]+G[y<H-1?i+W:i])/6, r=Math.max(0,Math.min(255,(s/Math.max(l,12)-.3)/.56*255));
        const p=i*4; im.data[p]=im.data[p+1]=im.data[p+2]=r; im.data[p+3]=255; } }
    if(quad){ // the sheet's own edge is left in places as a dark line: it is wiped from the rim inwards
      const mx=Math.round(W*.035), my=Math.round(H*.035), sx=Math.round(W*.013), sy=Math.round(H*.013), st=[], dark=i=>im.data[i*4]<205, wipe=i=>{ im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255; st.push(i); };
      const rim=(x,y,a,b)=>x<a||y<b||x>=W-a||y>=H-b;
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(x===sx && y>=sy && y<H-sy) x=W-sx; if(dark(y*W+x)) wipe(y*W+x); }
      while(st.length){ const i=st.pop(), x=i%W, y=(i/W)|0; for(let b=-2;b<3;b++) for(let a=-2;a<3;a++){ const X=x+a, Y=y+b; if(X>=0&&Y>=0&&X<W&&Y<H&&rim(X,Y,mx,my)&&dark(Y*W+X)) wipe(Y*W+X); } }
    }
    g.putImageData(im,0,0); return out;
  }

  /* ---------- the engine ---------- */
  let worker=null;
  function ready(onLoad){
    return worker ||= (async()=>{
      if(!window.Tesseract) await new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=BASE+'tesseract.min.js'; s.onload=ok; s.onerror=()=>{ s.remove(); no(new Error('engine')); }; document.head.append(s); });
      // .traineddata files are gzipped inside; they carry no .gz name because Android unpacks and renames such files in an APK
      let fail; const broke=new Promise((_,no)=>fail=no);
      return Promise.race([broke, Tesseract.createWorker(['rus','ukr','eng'], 1, {workerPath:BASE+'worker.min.js', corePath:BASE+'tesseract-core-simd-lstm.wasm.js', langPath:BASE.replace(/\/$/,''),
        workerBlobURL:false, cacheMethod:'none', gzip:false, logger:m=>onLoad?.(m), errorHandler:e=>fail(new Error(String(e)))})]);
    })().catch(e=>{ worker=null; throw e; });
  }
  function close(){ const w=worker; worker=null; w?.then(x=>x.terminate(), ()=>{}); }

  /* ---------- from what was recognised to blocks of a note ---------- */
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹', SUB='₀₁₂₃₄₅₆₇₈₉';
  const TALL=/[\p{Lu}\dбdfhkltіїйёiј]/u, HANG=/[рруфщцдgjpqyj,;()\[\]{}|/Q]/i; // letters taller than the rest, and those that go below the line
  const OPS=/[=+<>≤≥×÷±√∫∑≈≠]/, CALM=/^[\p{L}\d\s+\-−–—=.,:;()*/·×÷%<>№!?⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]+$/u;

  function measure(line){
    const sy=line.words.flatMap(w=>w.symbols.map(s=>({c:s.text, conf:s.confidence, x0:s.bbox.x0, x1:s.bbox.x1, y0:s.bbox.y0, y1:s.bbox.y1, h:s.bbox.y1-s.bbox.y0, w})));
    const flat=sy.filter(s=>/[\p{L}\d]/u.test(s.c) && !HANG.test(s.c));
    return {sy, base:median(flat.map(s=>s.y1)), x:median(flat.map(s=>TALL.test(s.c) ? s.h/1.42 : s.h))};
  }
  function look(l, mh){
    const {sy, base}=l; let bad=false;
    const x=Math.max(l.x, mh*.8), words=l.words.map(w=>({...w, t:w.text}));
    // a lone sign before the text is a bullet: the engine takes it for a letter or ® and is not sure
    const f=words[0]; let li=false;
    if(words.length>1 && [...f.t].length<3 && f.bbox.x1-f.bbox.x0<x*1.3 && (/^[•●▪◦■□○®©*«»°·\-–—]$/.test(f.t) || f.confidence<80 && !/\d/.test(f.t)) && words[1].bbox.x0-f.bbox.x1>x*.3){ li=true; words.shift(); }
    const body=words.map(w=>w.t).join(' '), math=OPS.test(body);
    for(const w of words){ let t='', prev=null;
      for(const s of sy.filter(s=>s.w.bbox===w.bbox)){
        let c=s.c; if(/[-–—]/.test(c) && s.x1-s.x0<s.h*1.5 && s.x1-s.x0<x*.5) c='·'; // a multiplication dot is taken for a dash or a full stop
        if(c==='.' && s.y1<base-x*.25) c='·';
        const digit=/\d/.test(c);
        const up=s.y1<base-x*.42 && s.h>x*.35, after=prev && /[\p{L}\d)]/u.test(prev.c);
        if(digit ? s.h>x*2.05 || (s.y1>base+x*.62 && s.h>x*1.25) : /\p{L}/u.test(c) && s.h>x*2.2 && s.y1>base+x*.5) bad=true; // a fraction squeezed into one sign
        else if(digit && up && after) c=SUP[c];                                            // x²
        else if(digit && s.h<x*1.16 && s.y1>base+x*.2 && after) c=SUB[c];                  // a₁
        else if(up && after && (c==='?' || (math && !/[-−–—=+.·:*]/.test(c)))) bad=true;   // something small up there, not read
        t+=c; prev=s; }
      w.t=t||w.t; }
    const tx=words.map(w=>w.t).join(' ').trim();
    const n=words.reduce((a,w)=>a+w.t.length,0), conf=n ? words.reduce((a,w)=>a+w.confidence*w.t.length,0)/n : 0;
    const real=words.some(w=>/^\p{L}{4,}[.,:;!?]?$/u.test(w.t) && w.confidence>=75);
    if(conf<68 || (math && !real && (conf<80 || words.some(w=>w.confidence<62)))) bad=true;
    if(math && (!CALM.test(tx) || words.some(w=>/[\d=+]/.test(w.t) && w.confidence<58) || /[=+]\s*[=+]|^[=+]|[=+]$/.test(tx.replace(/^\d+[.)]\s*/,'')))) bad=true;
    // "2. 3 × 4" is printed with a space the engine loses
    const m=tx.match(/^(\d{1,2})\.(\d)/); let s=tx;
    if(m && sy.length>m[1].length+1){ const dot=sy[m[1].length], nx=sy[m[1].length+1]; if(dot?.c==='.' && nx && nx.x0-dot.x1>x*.45) s=tx.replace(/^(\d{1,2})\./,'$1. '); }
    s=s.replace(/(\d)\s+[хx]\s+(?=\d)/gi,'$1 × ').replace(/(^|[^\d\s])\s+([,;:!?])/g,'$1$2');
    return {...l, li, bad, s, conf, real, first:words[0]?.bbox, box:{...l.bbox}};
  }

  async function read(page){
    const w=await ready(), {data}=await w.recognize(page, {}, {blocks:true, text:false});
    const W=page.width, H=page.height, raw=(data.blocks||[]).flatMap((b,bi)=>b.paragraphs.flatMap(p=>p.lines.map(l=>({words:l.words.filter(w=>w.text.trim()), bbox:l.bbox, conf:l.confidence, bi})))).filter(l=>l.words.length).map(l=>({...l, ...measure(l)}));
    const sure=raw.filter(l=>l.conf>=75 && l.x);
    // nothing to lean on: handwriting, a drawing, a page upside down
    if(!sure.length){ const ink=inkBox(page); return {title:'', blocks:ink ? [{k:'pic', src:crop(page, ink, H/50)}] : [], marks:[], lost:true}; }
    const mh=median(sure.flatMap(l=>Array(Math.min(60,l.sy.length)).fill(l.x)));
    const all=raw.map(l=>look(l, mh)), tiny=l=>l.box.y1-l.box.y0<mh*.6 && l.box.x1-l.box.x0<mh*2;
    let pics=all.filter(l=>l.bad && !tiny(l)).map(l=>({...l.box})), text=all.filter(l=>!l.bad && !tiny(l));
    const edge=b=>b.x0<W*.012||b.y0<H*.008||b.x1>W*.988||b.y1>H*.992;
    text=text.filter(l=>/[\p{L}\d]/u.test(l.s) && !(l.s.length<3 && edge(l.box))); // the sheet's own edge looks like a "|"
    pics=pics.concat(missed(page, all, mh)).filter(b=>!edge(b) || (b.x1-b.x0>W*.3 && b.y1-b.y0>mh*2));
    /* pieces of one formula come apart into several lines: what touches is put together, the short bits around it too */
    const near=(a,b,v,h)=>a.y0<b.y1+v && b.y0<a.y1+v && a.x0<b.x1+h && b.x0<a.x1+h, join=(a,b)=>({x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)});
    for(let again=true; again;){ again=false;
      outer: for(let i=0;i<pics.length;i++){ for(let j=i+1;j<pics.length;j++) if(near(pics[i],pics[j],mh*.55,mh*3) || (Math.min(pics[i].y1-pics[i].y0, pics[j].y1-pics[j].y0)<mh*1.3 && near(pics[i],pics[j],mh*1.05,0))){ pics[i]=join(pics[i],pics[j]); pics.splice(j,1); again=true; break outer; }
        const t=text.findIndex(l=>near(l.box,pics[i],l.real?-mh*.5:mh*.5,l.real?-mh:mh*3) && (!l.real || l.box.y1-l.box.y0<(pics[i].y1-pics[i].y0)*1.2)); if(t>=0){ pics[i]=join(pics[i],text[t].box); text.splice(t,1); again=true; break; } } }
    pics=pics.filter(b=>b.x1-b.x0>mh*1.2 || b.y1-b.y0>mh*1.8);

    /* lines into paragraphs: a line that stopped only because the paper ended goes on in the next one */
    const right=Math.max(0,...text.map(l=>l.box.x1)), steps=[]; for(let i=1;i<text.length;i++){ const d=text[i].base-text[i-1].base; if(d>0) steps.push(d); }
    const step=steps.sort((a,b)=>a-b)[Math.floor(steps.length*.2)]||mh*3.2, out=[]; let cur=null, last=null;
    const between=(a,b)=>pics.some(p=>(p.y0+p.y1)/2>a.base && (p.y0+p.y1)/2<b.base);
    for(const l of text){
      const big=l.x/mh, head=!l.li && big>=1.14 && l.s.length<70 && l.real && !/[.,;]$/.test(l.s), wraps=last && last.bi===l.bi && l.first && last.box.x1+(l.first.x1-l.first.x0)+mh*.4>right-mh*1.2;
      const goes=cur && !l.li && cur.head===head && l.base-last.base<=step*1.28 && l.base>last.base && !/^\d{1,2}[.)]\s/.test(l.s) && !between(last,l) && (head ? Math.abs(big-last.x/mh)<.12 : wraps && last.s.length>=22);
      if(goes){ cur.s = /\p{Ll}[-‐]$/u.test(cur.s) && /^\p{Ll}/u.test(l.s) ? cur.s.slice(0,-1)+l.s : cur.s+' '+l.s; }
      else { cur={k:l.li?'li':head?(big>=1.5?'h2':'h3'):'p', s:l.s, y:l.box.y0, head}; out.push(cur); }
      last=l; }
    for(const p of pics.sort((a,b)=>a.y0-b.y0)){ const at=out.findIndex(b=>b.y>(p.y0+p.y1)/2), b={k:'pic', src:crop(page,p,mh), y:p.y0}; at<0 ? out.push(b) : out.splice(at,0,b); }
    let title=''; const f=out[0]; if(f && f.k!=='pic' && f.k!=='li' && (f.head || (f.s.length<=48 && out.length>1 && !/^\d{1,2}[.)]\s|[.,;]$/.test(f.s)))){ title=f.s; out.shift(); }
    return {title, blocks:out.map(({k,s,src})=>({k,s,src})), lost:false,
      marks:[...text.map(l=>({...l.box})), ...pics.map(p=>({...p, pic:true}))].sort((a,b)=>a.y0-b.y0).map(b=>({x:b.x0/W,y:b.y0/H,w:(b.x1-b.x0)/W,h:(b.y1-b.y0)/H,pic:!!b.pic}))};
  }

  /* ink that no line laid claim to: roots, fraction bars, a drawing, a line the engine left out */
  function missed(page, lines, mh){
    const C=Math.max(6,Math.round(mh*.5)), W=page.width, H=page.height, cw=Math.ceil(W/C), ch=Math.ceil(H/C), d=page.getContext('2d').getImageData(0,0,W,H).data, n=new Uint16Array(cw*ch);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(d[(y*W+x)*4]<110) n[((y/C)|0)*cw+((x/C)|0)]++;
    const on=new Uint8Array(cw*ch); for(let i=0;i<n.length;i++) on[i]=n[i]>C*C*.06;
    for(const {box:b} of lines) for(let y=Math.max(0,Math.floor((b.y0-mh*.35)/C));y<=Math.min(ch-1,(b.y1+mh*.35)/C);y++) for(let x=Math.max(0,Math.floor((b.x0-mh*.35)/C));x<=Math.min(cw-1,(b.x1+mh*.35)/C);x++) on[y*cw+x]=0;
    const out=[];
    for(let i=0;i<on.length;i++){ if(!on[i]) continue; let k=0; const st=[i], b={x0:1e9,y0:1e9,x1:0,y1:0}; on[i]=0;
      while(st.length){ const p=st.pop(), x=p%cw, y=(p/cw)|0; k++; b.x0=Math.min(b.x0,x); b.y0=Math.min(b.y0,y); b.x1=Math.max(b.x1,x+1); b.y1=Math.max(b.y1,y+1);
        for(let j=-2;j<3;j++) for(let a=-2;a<3;a++){ const X=x+a,Y=y+j; if(X>=0&&Y>=0&&X<cw&&Y<ch&&on[Y*cw+X]){ on[Y*cw+X]=0; st.push(Y*cw+X); } } }
      if(k>=5) out.push({x0:b.x0*C,y0:b.y0*C,x1:Math.min(W,b.x1*C),y1:Math.min(H,b.y1*C)}); }
    return out;
  }
  function inkBox(page){
    const W=page.width,H=page.height,d=page.getContext('2d').getImageData(0,0,W,H).data, b={x0:W,y0:H,x1:0,y1:0}; let n=0;
    for(let y=(H*.015)|0;y<H*.985;y+=2) for(let x=(W*.015)|0;x<W*.985;x+=2) if(d[(y*W+x)*4]<110){ n++; b.x0=Math.min(b.x0,x); b.y0=Math.min(b.y0,y); b.x1=Math.max(b.x1,x); b.y1=Math.max(b.y1,y); }
    return n>W*H/4*.0008 ? b : null;
  }
  /* a piece of the page on white. A photo fills the note's width, so a short formula gets an empty field on the right:
     its letters then come out about as large as the note's own */
  function crop(page, b, mh){
    const p=mh*.8, x=Math.max(0,b.x0-p), y=Math.max(0,b.y0-p), w=Math.min(page.width,b.x1+p)-x, h=Math.min(page.height,b.y1+p)-y, full=Math.max(w, 340*mh/9.5), k=Math.min(1, 1000/full);
    const c=canvas(full*k,h*k), g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.imageSmoothingQuality='high'; g.drawImage(page,x,y,w,h,0,0,w*k,h*k);
    return c.toDataURL('image/jpeg', .82);
  }
  return {find, flatten, project, ready, read, close};
})();
