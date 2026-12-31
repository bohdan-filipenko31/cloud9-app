const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const board=await b.newPage({viewport:{width:1140,height:485},deviceScaleFactor:2});
await board.goto(require('node:url').pathToFileURL(process.cwd()+'/preview/orbits-ru.html').href);
await board.screenshot({path:'preview/chat/Cloud9-Orbit-RU.png',fullPage:true});
await board.screenshot({path:'preview/chat/orbit-ru-thumb.png',scale:'css',fullPage:true});await board.close();
}finally{await b.close()}})()
