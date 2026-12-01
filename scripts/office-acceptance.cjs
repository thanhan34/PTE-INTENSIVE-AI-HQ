// Run against a local production server. Install playwright-core outside the repo
// or supply it through NODE_PATH. BROWSER_EXE selects the installed browser.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:3198';
const out = path.resolve(__dirname, '../docs/evidence/phase-2');
async function main() {
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking']});
 try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 const errors=[],external=[],metrics={browser:browser.version(),views:{}};
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
 await page.route(/^https?:/,r=>{if(r.request().url().startsWith(base+'/'))return r.continue();external.push(r.request().url());return r.abort()});
 const t=Date.now();await page.goto(base+'/office');const c=page.locator('.office-stage canvas');await page.waitForFunction(()=>Number(document.querySelector('canvas')?.dataset.frames)>0);metrics.navigationToFrameObservedMs=Date.now()-t;
 async function settled(){await page.waitForTimeout(200);await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.moving==='false')}
 async function sample(){return c.evaluate(c=>{const gl=c.getContext('webgl2'),ex=gl.getExtension('WEBGL_debug_renderer_info');return {frames:+c.dataset.frames,calls:+c.dataset.calls,triangles:+c.dataset.triangles,eye:c.dataset.eye,width:c.width,height:c.height,renderer:ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'unavailable'}})}
 for(const [id,file] of [['','01-headquarters'],['ceo','02-ceo-office'],['marketing','03-marketing-studio'],['conference','04-conference-room'],['data','05-ai-data-center']]){
  if(id)await page.locator(`[data-room="${id}"]`).click();await settled();await page.locator('.office-frame').screenshot({path:path.join(out,file+'.png')});metrics.views[file]=await sample();console.log(file,metrics.views[file]);
 }
 await page.getByRole('button',{name:'Đặt lại camera'}).click();await settled();const before=await sample();await page.waitForTimeout(1800);metrics.idleFramesIn1800Ms=(await sample()).frames-before.frames;
 const b=await c.boundingBox(),x=b.x+b.width*.49,y=b.y+b.height*.48;let eye=(await sample()).eye;
 for(const mode of ['left','wheel','right']){await page.mouse.move(x,y);if(mode==='wheel')await page.mouse.wheel(0,-160);else{await page.mouse.down({button:mode});await page.mouse.move(x+65,y+10,{steps:5});await page.mouse.up({button:mode})}await page.waitForTimeout(600);const next=(await sample()).eye;assert.notEqual(next,eye,mode);eye=next}
 await page.locator('[data-room="marketing"]').click();await page.locator('[data-seat="PTE003"]').click();await settled();assert.equal(await page.locator('[data-seat="PTE003"]').getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Ban ngày'}).click();await page.getByRole('combobox').selectOption('low');await settled();metrics.lowQuality=await sample();assert.ok(metrics.lowQuality.width<before.width);await page.getByRole('button',{name:'Toàn màn hình'}).click();assert.equal(await page.evaluate(()=>!!document.fullscreenElement),true);await page.evaluate(()=>document.exitFullscreen());
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('[data-room="executive"]').click();await settled();
 for(const route of ['','employees','departments','tasks','meetings','knowledge','approvals','models','budget','audit','settings'])assert.equal((await page.goto(base+'/'+route)).status(),200);
 await page.goto(base+'/employees');await page.locator('input').fill('PTE003');await page.locator('.employee').click();assert.equal(await page.locator('dialog h2').innerText(),'Lê Bảo Ngọc');await page.locator('dialog button').click();assert.equal((await page.request.post(base+'/api/operations')).status(),403);
 Object.assign(metrics,{errors,external});fs.writeFileSync(path.join(out,'measurements.json'),JSON.stringify(metrics,null,2));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('Acceptance passed');
 } finally {await browser.close()}
}main().catch(e=>{console.error(e);process.exitCode=1});