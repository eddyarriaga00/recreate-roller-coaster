// Repeated end-to-end editing and rendering under different viewport sizes.
// Supply MINUTES to change the wall-clock budget; no accelerated sim clock.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'}),end=Date.now()+Number(process.env.MINUTES||38)*60000;
let run=0;
try{
do{
 const w=[390,960,1366,430,1280][run%5],h=[844,700,768,932,800][run%5];
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
 await p.goto(process.env.PARK_URL||'http://localhost:5173');await p.click('#start-btn');await p.click('#new-form button');
 const scale=Math.min(w/1250,h/850),x=w*.5-196*scale,y=h*(w<600?.32:-.08)+266*scale;
 if(w<600)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await p.click('#design-track');
 const section=run%8,height=8+run*13%48,radius=55+run*17%46;
 await p.locator('#stations button').nth(section).click();
 for(const [id,val] of [['hill',height],['reach',radius]])await p.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},val);
 await p.click('#apply-design');await p.click('#ride-cab');await p.waitForTimeout(1200);
 const sample=()=>p.locator('#cab').evaluate(c=>c.toDataURL());
 const a=await sample();await p.waitForTimeout(500);assert.notEqual(await sample(),a,'train must move');
 await p.click('#cab-play');await p.waitForTimeout(150);const frozen=await sample();await p.waitForTimeout(200);assert.equal(await sample(),frozen,'paused train should not move');
 await p.click('#cab-exit');await p.click('#save-btn');await p.reload();await p.click('#continue-btn');
 const design=await p.evaluate(()=>JSON.parse(localStorage.getItem('rrc.web.park.v1')).designs[318]);
 assert.equal(design.height[section],height);assert.equal(design.reach[section],radius);assert.deepEqual(errors,[]);
 console.log(new Date().toISOString(),'PASS',++run,w+'x'+h,'section',section,'height',height,'radius',radius);
 }finally{await p.close();}
}while(Date.now()<end);
}finally{await b.close();}
