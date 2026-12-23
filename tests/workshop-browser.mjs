import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({channel:'chrome'});
try{
 for(const mobile of [false,true]){
 const w=mobile?390:1200,h=mobile?844:800,p=await b.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile});
 await p.goto(process.env.PARK_URL||'http://localhost:5173');await p.click('#start-btn');await p.click('#new-form button');
 const s=Math.min(w/1250,h/850),x=w*.5-7*28*s,y=h*(mobile?.32:-.08)+19*14*s;
 if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
 await p.click('#design-track');await p.locator('#stations button').nth(2).click();await p.locator('#hill').focus();await p.keyboard.press('End');
 await p.screenshot({path:'output/workshop-'+(mobile?'phone':'desktop')+'.png'});await p.click('#apply-design');await p.click('#ride-cab');await p.waitForTimeout(500);await p.screenshot({path:'output/cab-'+(mobile?'phone':'desktop')+'.png'});await p.click('#cab-play');assert.equal(await p.textContent('#cab-play'),'Start train');await p.click('#cab-exit');await p.click('#save-btn');await p.reload();await p.click('#continue-btn');
 const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('rrc.web.park.v1')).designs[318]);assert.equal(d.height[2],55);await p.close();
 }
 console.log('Both workshop flows passed.');
}finally{await b.close();}
