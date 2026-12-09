// Regenerates every Cloud 9 icon from mark.mjs:  npm run icons
// Needs macOS (sips) and Google Chrome (renders the SVGs to PNG).
// Writes: app/icons (iPhone / web), android/.../res/mipmap-* (Android), branding/icons (exports).
import {PAL, icon, legacySq, legacyRnd, fg, mono} from './mark.mjs';
import {writeAndroidVariants} from './android-variants.mjs';
import fs from 'fs'; import os from 'os'; import path from 'path'; import {execFileSync} from 'child_process';
import {fileURLToPath} from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cloud9-icons-'));
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = (p, s) => { fs.mkdirSync(path.dirname(p), {recursive:true}); fs.writeFileSync(p, s); };
let n = 0;
function png(svgText, master, targets){
  const f = path.join(TMP, `m${n++}.svg`), out = f.replace('.svg', '.png');
  fs.writeFileSync(f, svgText);
  execFileSync(CH, ['--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000',
    `--window-size=${master},${master}`, `--screenshot=${out}`, 'file://' + f], {stdio:'ignore'});
  for (const [dst, size] of targets){
    fs.mkdirSync(path.dirname(dst), {recursive:true});
    if (size === master) fs.copyFileSync(out, dst);
    else execFileSync('sips', ['-z', String(size), String(size), out, '--out', dst], {stdio:'ignore'});
  }
}
const A = p => path.join(ROOT, 'app/icons', p), R = (d, f) => path.join(ROOT, 'android/app/src/main/res', d, f), X = p => path.join(ROOT, 'branding/icons', p);

// --- web / iPhone ---
for (const k of Object.keys(PAL)) W(A(`cloud9-${k}.svg`), icon(PAL[k]));
W(A('cloud9-monochrome.svg'), mono());
png(icon(PAL.light), 1024, [[A('apple-touch-icon.png'),180],[A('icon-192.png'),192],[A('icon-512.png'),512]]);
png(icon(PAL.light, .8), 1024, [[A('icon-maskable-512.png'),512]]);

// --- Android ---
const D = [['mdpi',48,108],['hdpi',72,162],['xhdpi',96,216],['xxhdpi',144,324],['xxxhdpi',192,432]];
png(legacySq(PAL.light), 1024, D.map(([d,s]) => [R(`mipmap-${d}`,'ic_launcher.png'), s]));
png(legacyRnd(PAL.light), 1024, D.map(([d,s]) => [R(`mipmap-${d}`,'ic_launcher_round.png'), s]));
png(fg(PAL.light), 1536, D.map(([d,,s]) => [R(`mipmap-${d}`,'ic_launcher_foreground.png'), s]));
png(fg(PAL.dark), 1536, D.map(([d,,s]) => [R(`mipmap-night-${d}`,'ic_launcher_foreground.png'), s]));
png(mono(), 1536, D.map(([d,,s]) => [R(`mipmap-${d}`,'ic_launcher_monochrome.png'), s]));
writeAndroidVariants(ROOT); // icons you can pick in Settings (vector, no render needed)

// --- exports for avatars / stores ---
W(X('cloud9-icon-light.svg'), icon(PAL.light));
W(X('cloud9-icon-dark.svg'), icon(PAL.dark));
png(icon(PAL.light), 1024, [[X('cloud9-icon-light-1024.png'),1024]]);
png(icon(PAL.dark), 1024, [[X('cloud9-icon-dark-1024.png'),1024]]);
fs.rmSync(TMP, {recursive:true, force:true});
console.log(`done: ${n} renders`);
