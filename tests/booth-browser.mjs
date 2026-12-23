import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:1200,height:800}});await p.goto(process.env.PARK_URL||'http://localhost:5173');await p.click('#start-btn');await p.click('#new-form button');await p.evaluate(()=>advanceTime(90000));
 const scale=800/850;await p.mouse.click(600-196*scale,-64+266*scale);await p.click('#ride-office');assert.match(await p.textContent('#panel-body'),/Recorded paid visits/);await p.focus('#ride-price');await p.keyboard.press('End');await p.click('#booth-form button');assert.match(await p.textContent('#inspector'),/Ticket: \$30/);await p.click('#save-btn');await p.reload();await p.click('#continue-btn');await p.mouse.click(600-196*scale,-64+266*scale);await p.click('#ride-office');assert.equal(await p.inputValue('#ride-price'),'30');
 console.log('Ticket booth, posted price and persistence passed.');
}finally{await b.close();}
