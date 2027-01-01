// Checks app/lang.js: every word is there in every language, and studio.js, orbit.js and index.html ask only for words that exist.
// node scripts/check-lang.mjs
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../app/'+name,import.meta.url),'utf8');
const {WORDS,MORE_WORDS,LANG_CODES,kindOfText,dayInText}=runInNewContext(read('lang.js')+';({WORDS,MORE_WORDS,LANG_CODES,kindOfText,dayInText})');
const page=read('index.html'),studio=read('studio.js'),orbit=read('orbit.js'),problems=[];
const same=(key,a,b)=>{
 if(typeof a!==typeof b||Array.isArray(a)!==Array.isArray(b)||a==null||b==='')return problems.push(key+': not the same kind of word');
 if(Array.isArray(a)&&a.length!==b.length&&!key.startsWith('phrases'))problems.push(key+': not the same number of words');
 if(typeof a==='object'&&!Array.isArray(a))for(const k of new Set([...Object.keys(a),...Object.keys(b)]))same(key+'.'+k,a[k],b[k]);
};
for(const [key,words] of Object.entries(WORDS)){
 if(words.length!==LANG_CODES.length){problems.push(`${key}: ${words.length} languages`);continue}
 words.forEach((word,i)=>{same(`${key} ${LANG_CODES[i]}`,words[0],word);if(i>1&&/[а-яё]/i.test(JSON.stringify(word)))problems.push(`${key} ${LANG_CODES[i]}: Cyrillic`)});
}
// The tables of index.html, and the keys the code asks t() for
const tables=page.slice(page.indexOf('const I18N = {'),page.indexOf('const tr = v =>'));
const I18N=runInNewContext(`const APP_VERSION='';const S={lang:'ru'};${read('lang.js')};${tables};I18N`);
const asked=new Set([...(page+studio).matchAll(/\bt\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'([A-Za-z]\w*)'/g)].map(x=>x[1])).filter(key=>key in I18N.ru));
for(const key of Object.keys(I18N.ru))if(/^(?:bg_|p_|tb_|tb[A-Z]|re[mt]|as(?:ide|sist.*(?:Default|Welcome|Ask|Help|Settings)$))/.test(key))asked.add(key);
for(const code of LANG_CODES)for(const key of asked)if(!(key in I18N[code]))problems.push(`${key}: not in ${code}`);
for(const code in MORE_WORDS)for(const key in MORE_WORDS[code])if(!(key in I18N.ru))problems.push(`${key}: only in ${code}`);
const used=new Set([...(studio+orbit).matchAll(/\bw\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)].flatMap(m=>[...m[1].matchAll(/'(\w+)'/g)].map(x=>x[1])));
for(const key of used)if(!(key in WORDS)&&!['chat','lines'].includes(key))problems.push(`${key}: studio.js or orbit.js asks for it, lang.js has no such word`);
for(const key in WORDS)if(!new RegExp(`'${key}'`).test(studio+orbit))problems.push(`${key}: nobody asks for it`);
// The examples in an empty chat have to work in their own language
LANG_CODES.forEach((code,i)=>{
 const task=kindOfText(WORDS.exTask[i],code),project=kindOfText(WORDS.exProject[i],code),day=dayInText(task.raw,code);
 if(task.kind!=='tasks'||project.kind!=='projects'||day?.offset!==1)problems.push('exTask, exProject: not understood in '+code);
 else console.log(code,'·',day.text,'·',project.raw);
});
console.log(problems.length?problems.join('\n'):`${Object.keys(WORDS).length} + ${asked.size} words in ${LANG_CODES.length} languages, all in place`);
process.exitCode=problems.length?1:0;
