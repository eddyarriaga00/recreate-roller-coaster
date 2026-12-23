import test from 'node:test';
import assert from 'node:assert/strict';
import {createPark,rides,serialize,deserialize,step,build,restoreStroke} from '../src/sim.js';
import {operations,setFare,chooseRide} from '../src/operations.js';
test('high fares deter visitors and discounts change destination choices',()=>{
 const p=createPark(),rs=rides(p);for(const r of rs)setFare(p,r.x,r.y,30);
 assert.equal(chooseRide(p,rs,.99),null);const r=rs[0];setFare(p,r.x,r.y,1);assert.equal(chooseRide(p,rs,.4),r);assert.equal(setFare(p,r.x,r.y,31),false);
});
test('recorded ticket sales reconcile with park revenue, survive saves and demolition undo',()=>{
 const p=createPark();for(let i=0;i<2100;i++)step(p);const revenue=Object.values(p.operations).reduce((v,r)=>v+r.revenue,0);assert.equal(revenue+(p.nextId-1)*8,p.earned);
 const r=rides(p)[0];setFare(p,r.x,r.y,14);const before=operations(p,r.x,r.y);const a=build(p,r.x,r.y,'demolish').action;assert.equal(operations(p,r.x,r.y),null);restoreStroke(p,[a]);assert.deepEqual(operations(p,r.x,r.y),before);assert.deepEqual(deserialize(serialize(p)).operations,p.operations);
});
