// Draws the pictures of the things for the buttons of the editor: app/wear/<group>-<number>.webp and pictures.json
//   node scripts/mascot-wear/pictures.mjs   and open http://localhost:5174/ in Chrome
// http://localhost:5174/?look shows nothing by itself: call look([{hat:1,item:2,extra:3,shape:1,color:6}, …]) in the console
// to see looks side by side, or look([{hat:3,alone:true}]) for a single thing.
import http from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {extname} from 'node:path';

const here=new URL('./',import.meta.url),app=new URL('../../app/',here),types={'.js':'text/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.json':'application/json'};
http.createServer(async(req,res)=>{
 const {pathname}=new URL(req.url,'http://x');
 try{
  if(req.method==='PUT'){
   if(!/^\/wear\/((hat|item|extra)-\d(-flat|-front)?\.webp|pictures\.json)$/.test(pathname))throw Error('not allowed');
   const parts=[];for await(const part of req)parts.push(part);
   await writeFile(new URL('.'+pathname,app),Buffer.concat(parts));
   return res.end('ok');
  }
  const file=pathname==='/'?new URL('pictures.html',here):/^\/(wear\/[\w-]+\.(bin|webp|json)|orbit-[a-z]+\.js)$/.test(pathname)?new URL('.'+pathname,app):null;
  if(!file)throw Error('no such file');
  const found=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(file.pathname)]||'application/octet-stream','Cache-Control':'no-store'}).end(found);
 }catch(e){res.writeHead(404).end(String(e.message))}
}).listen(5174,'127.0.0.1',()=>console.log('http://localhost:5174/'));
