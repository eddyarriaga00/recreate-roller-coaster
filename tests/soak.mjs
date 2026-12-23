import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
try{
 const p=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.PARK_URL||'http://localhost:5173');
 await p.click('#start-btn');await p.click('#new-form button');
 const start=Date.now(),end=start+Number(process.env.MINUTES||40)*60000;
 let tick=0;
 do{
 await p.waitForTimeout(Math.min(60000,Math.max(1,end-Date.now())));
 const s=await p.evaluate(()=>JSON.parse(render_game_to_text()));assert(s.tick>tick);assert.equal(s.mode,'play');assert.equal(errors.length,0,errors.join('; '));tick=s.tick;
 console.log(JSON.stringify({minutes:(Date.now()-start)/60000,tick,guests:s.guestCount,visits:s.visits,cash:s.cash}));
 }while(Date.now()<end);
 await p.click('#save-btn');await p.reload();await p.click('#continue-btn');assert((await p.evaluate(()=>JSON.parse(render_game_to_text()).tick))>=tick);
 console.log('Soak and final save/reload passed.');
}finally{await browser.close();}
