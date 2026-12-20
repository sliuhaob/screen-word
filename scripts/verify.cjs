'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const asar=require('@electron/asar'),root=path.resolve(__dirname,'..');
const version=require(path.join(root,'package.json')).version;
const resources=path.join(root,process.env.SCREEN_WORD_TEST_PAYLOAD || (process.argv.includes('--portable')?'.qa/portable-check':'dist/win-unpacked'),'resources');
const archive=path.join(resources,'app.asar');
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
assert.equal(hash(fs.readFileSync(path.join(resources,'native/CaptionOcr.exe'))),hash(fs.readFileSync(path.join(root,'native/CaptionOcr.exe'))));
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
let sourceFiles=0;
for(const file of files(path.join(root,'src'))){const relative=path.relative(path.join(root,'src'),file).replaceAll('\\','/');assert.equal(hash(asar.extractFile(archive,relative)),hash(fs.readFileSync(file)),relative);sourceFiles++;}
const metadata=JSON.parse(asar.extractFile(archive,'package.json').toString());assert.equal(metadata.version,version);assert.equal(metadata.name,'screen-word');
// Do not let development node_modules hide missing portable dependencies.
const runtimePackages = new Set();
function checkRuntimePackage(name) {
  if (runtimePackages.has(name)) return;
  const pkg = JSON.parse(asar.extractFile(archive, path.join('node_modules', name, 'package.json')).toString());
  runtimePackages.add(name);
  for (const dependency of Object.keys(pkg.dependencies || {})) {
    if (!Object.hasOwn(pkg.optionalDependencies || {}, dependency)) checkRuntimePackage(dependency);
  }
}
checkRuntimePackage('tesseract.js');
assert.ok(asar.listPackage(archive).some(file => file.replaceAll('\\', '/').startsWith('/node_modules/tesseract.js-core/') && file.endsWith('.wasm')));
assert.equal(hash(fs.readFileSync(path.join(resources,'dictionary/ecdict.sqlite'))),'dcc30ecc3c4b40762f215401aaa9db2fc565e9722935f2a921f423c991ee2003');
assert.equal(hash(fs.readFileSync(path.join(resources,'dictionary/verb-inflections.json'))),'5bc7679318280f0794568cfa1ad9f51dbd8fcdf280a1bb06dc093120fd1520ea');
for(const file of ['APPLICATION-LICENSE.txt','THIRD_PARTY_NOTICES.md','dictionary/ECDICT-LICENSE.txt','dictionary/ECDICT-CORRECTIONS-LICENSE.txt','dictionary/NOTICE.md'])assert.ok(fs.existsSync(path.join(resources,file)),file);
const core=JSON.parse(fs.readFileSync(path.join(root,'.qa/core.json'))),ui=JSON.parse(fs.readFileSync(path.join(root,'ui-test-result.json'))),startup=JSON.parse(fs.readFileSync(path.join(root,'startup-test-result.json'))),ocr=JSON.parse(fs.readFileSync(path.join(root,'.qa/ocr.json')));
assert.ok(core.passed&&ui.passed&&startup.passed&&ocr.passed);assert.ok(startup.contentProtectionDisabled&&startup.captureOverlayHidden&&startup.generationsClickable&&startup.representsWhole&&startup.startupPaused);
for(const r of [ui,startup,ocr])assert.equal(r.resources,resources);
const exe=path.join(root,`dist/screen-word-v${version}-windows-x64.exe`);assert.ok(fs.statSync(exe).size>100000000);
const sum=hash(fs.readFileSync(exe));fs.writeFileSync(path.join(root,'dist/SHA256SUMS'),`${sum}  ${path.basename(exe)}\n`);
const report={passed:true,version:`v${version}`,sourceFiles,coreChecks:core.passedCount,uiChecks:ui.checks,runtimePackages:[...runtimePackages].sort(),executableSha256:sum};
fs.writeFileSync(path.join(root,'.qa/verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
