import test from 'node:test';
import assert from 'node:assert/strict';
import {createPark,step,serialize,deserialize} from '../src/sim.js';
test('operating history rolls seven days and reconciles against last report',()=>{
 const p=createPark();for(let i=0;i<1800*9;i++)step(p);
 assert.deepEqual(p.ledger.map(r=>r.day),[3,4,5,6,7,8,9]);
 assert.equal(p.ledger.at(-1).income,p.report.income);
 assert.deepEqual(deserialize(serialize(p)).ledger,p.ledger);
 p.ledger[0].day=4;assert.throws(()=>deserialize(serialize(p)),/daily ledger/);
});
