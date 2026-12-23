import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1100,height:800}});await p.goto(process.env.PARK_URL||'http://localhost:5173');await p.click('#start-btn');await p.click('#new-form button');await p.click('#pause');
 const pixel=()=>p.locator('#park').evaluate(c=>Array.from(c.getContext('2d').getImageData(20,250,1,1).data));
 const day=await pixel();await p.click('#menu-btn');await p.click('#menu-settings');await p.check('#dusk-setting');await p.click('#close-panel');await p.waitForTimeout(150);assert.notDeepEqual(await pixel(),day);
 await p.screenshot({path:'output/twilight.png'});await p.reload();await p.click('[data-dialog="settings"]');assert(await p.isChecked('#dusk-setting'));
 console.log('Dusk changes the renderer and survives reload.');
}finally{await b.close();}
