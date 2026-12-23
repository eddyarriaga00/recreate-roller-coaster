import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:390,height:740},isMobile:true,hasTouch:true});await p.goto(process.env.PARK_URL||'http://localhost:5173');await p.click('#start-btn');await p.click('#new-form button');await p.evaluate(()=>advanceTime(60000*8+500));await p.click('#finance-btn');assert.equal(await p.locator('#ledger tbody tr').count(),7);
 const rect=await p.locator('#panel').boundingBox();assert(rect.x>=0&&rect.x+rect.width<=391&&rect.y>=0&&rect.y+rect.height<=741);
 await p.locator('#ledger tr').last().scrollIntoViewIfNeeded();assert(await p.locator('#ledger tr').last().isVisible());await p.screenshot({path:'output/mobile-ledger.png'});await p.keyboard.press('Escape');assert.equal(await p.locator('#panel').evaluate(e=>e.open),false);
 console.log('Seven day ledger stays inside phone viewport and scrolls.');
}finally{await b.close();}
