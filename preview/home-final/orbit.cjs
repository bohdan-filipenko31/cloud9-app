const fs=require('fs'),read=f=>fs.readFileSync('preview/'+f,'utf8');
const fonts=read('claudy-iris.html').split('<style>')[1].split('*{box-sizing')[0];
fs.writeFileSync('preview/mascot-orbit.html',read('home-final/orbit-src.html').replace('FONTS_HERE',()=>fonts).replace('<script>',()=>'<script>'+read('home-final/orbit-render.js')+'\n'))
