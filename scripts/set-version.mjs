// Sets the app version everywhere it is written down:  npm run set-version -- 0.3.0
//   package.json, package-lock.json, app/index.html (APP_VERSION),
//   app/sw.js (cache VERSION, so phones download the update) and the
//   local-build fallback in android/app/build.gradle.
// Then commit and push a tag vX.Y.Z to release (see docs/RELEASING.md).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) {
  console.error('Usage: npm run set-version -- X.Y.Z   (for example 0.3.0)');
  process.exit(1);
}
const root = fileURLToPath(new URL('../', import.meta.url));

function edit(file, re, to){
  const path = root + file, s = readFileSync(path, 'utf8');
  if (!re.test(s)) { console.error(`✗ ${file}: version not found — update it by hand`); process.exitCode = 1; return; }
  writeFileSync(path, s.replace(re, to));
  console.log(`✓ ${file}`);
}

edit('package.json', /("version":\s*")[^"]+(")/, `$1${v}$2`);
// lock file: the root package's version appears twice at the top
edit('package-lock.json', /^(\{\s*"name":\s*"[^"]+",\s*"version":\s*")[^"]+("[\s\S]*?"packages":\s*\{\s*"":\s*\{\s*"name":\s*"[^"]+",\s*"version":\s*")[^"]+(")/, `$1${v}$2${v}$3`);
edit('app/index.html', /(const APP_VERSION=')[^']+(')/, `$1${v}$2`);
edit('app/sw.js', /(const VERSION = ')[^']+(')/, `$1cloud9-${v}$2`);
edit('android/app/build.gradle', /(versionName\(System\.getenv\("VERSION_NAME"\) \?: ")[^"]+(")/, `$1${v}$2`);
edit('android/app/build.gradle', /(\/\/ CI passes these; local builds fall back to 1 \/ )\S+/, `$1${v}`);
