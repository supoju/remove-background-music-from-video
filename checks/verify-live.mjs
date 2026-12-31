import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const {SHIPSITE_URL:url,SHIPSITE_BROWSER:engine,SHIPSITE_FIXTURES}=process.env
const browser=await ({chromium,webkit}[engine]).launch()
const manifest=JSON.parse(fs.readFileSync(SHIPSITE_FIXTURES)),id=manifest.assignments.find(a=>a.tool==='dialogue').fixture
const file=path.join(process.cwd(),manifest.dir,manifest.fixtures[id].file)
const controls=[],downloads=[],consoleErrors=[],failedRequests=[],overflow=[],realInput=[]
function check(name,ok,detail){controls.push({name,ok,detail});assert(ok,name+': '+detail)}
try{
for(const mobile of engine==='chromium'?[false,true]:[false]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
 if(mobile)await p.addInitScript(()=>{delete Navigator.prototype.gpu})
 p.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))consoleErrors.push(m.text())})
 p.on('pageerror',e=>consoleErrors.push(e.message))
 p.on('requestfailed',r=>{if(r.url().startsWith(url))failedRequests.push(r.url())})
 p.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)failedRequests.push(r.url())})
 const width=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push(p.url())}
 await p.goto(url);await width()
 const start=Date.now(),click=name=>p.getByRole('button',{name,exact:true}).click(),v=p.locator('video').first()
 await p.setInputFiles('input[type=file]',file)
 await click('Remove background music')
 const exp=p.getByRole('button',{name:'Export MP4',exact:true})
 await p.locator('[data-tool-output=preview]').waitFor({timeout:480000})
 const seconds=(Date.now()-start)/1000,duration=await v.evaluate(x=>x.duration)
 check('separation',Math.abs(duration-52)<2,`${duration}s`)
 if(!mobile)realInput.push({tool:'dialogue',fixtures:[id],seconds,ok:true,finished:true,detail:`${duration}s preview`})
 await click('Removed audio');await click('Original');await click('Adjusted mix');await click('Play');await p.waitForTimeout(750)
 check('play',await v.evaluate(x=>!x.paused&&x.currentTime>0),'video advancing');await click('Pause');check('pause',await v.evaluate(x=>x.paused),'video paused')
 await p.locator('summary').filter({hasText:'Adjust mix'}).click()
 for(const r of await p.locator('input[type=range]:visible').all()){
 const old=await r.inputValue();await r.press(Number(old)>0?'ArrowLeft':'ArrowRight');check('adjust',old!==await r.inputValue(),old+' to '+await r.inputValue())
 }
 await click('Restore all');await click('Remove music');await p.locator('summary').filter({hasText:'Adjust mix'}).click();await exp.click()
 const link=p.locator('a[download]');await link.waitFor({timeout:120000});await width()
 if(!mobile)check('desktop fit',await link.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'download visible')
 const [d]=await Promise.all([p.waitForEvent('download'),link.click()]);const data=fs.readFileSync(await d.path())
 const type=data.toString('ascii',4,8),out=await link.evaluate(a=>new Promise((resolve,reject)=>{const m=document.createElement('video');m.onloadedmetadata=()=>resolve(m.duration);m.onerror=()=>reject('decode');m.src=a.href}))
 const ok=type==='ftyp'&&data.length>100000&&Math.abs(out-duration)<.5
 downloads.push({name:d.suggestedFilename(),ok,type,bytes:data.length});check('MP4 duration',ok,String(out))
 for(const route of ['pricing','terms','refund','refunds','cookies','privacy','contact']){await p.goto(new URL('/'+route+'/',url).href);await width()}
 await p.fill('input[name=email]','test@example.org');await p.fill('textarea','Automated QA: MP4 playback test. No response needed.')
 await p.locator('form[data-shipsite-contact] button').click();await p.waitForFunction(()=>document.querySelector('[data-shipsite-status]').textContent.length>0)
 check('contact',await p.locator('textarea').inputValue()==='',await p.locator('[data-shipsite-status]').innerText());await p.close()
}
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();console.log('VERIFY_LIVE '+JSON.stringify({controls,downloads,realInput,overflow,consoleErrors,failedRequests}));if(overflow.length||consoleErrors.length||failedRequests.length)process.exitCode=1}
