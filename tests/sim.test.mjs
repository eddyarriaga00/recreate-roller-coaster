import test from 'node:test';
import assert from 'node:assert/strict';
import {createPark,build,restoreStroke,route,step,serialize,deserialize,rides,tile} from '../src/sim.js';
test('guests follow connected paths and generate real ride revenue',()=>{const s=createPark();assert.equal(rides(s).filter(r=>r.connected).length,3);for(let i=0;i<1800;i++)step(s);assert.ok(s.visits>0);assert.ok(s.earned>0);assert.ok(s.guests.length>0);});
test('same starting state and tick sequence remains deterministic',()=>{const a=createPark(),b=createPark();for(let i=0;i<2400;i++){step(a);step(b);}assert.equal(serialize(a),serialize(b));});
test('stroke undo/redo restores tiles and exact construction cost',()=>{const s=createPark(),start=s.cash;const stroke=[build(s,4,4,'path').action,build(s,5,4,'path').action];assert.equal(s.cash,start-24);assert.ok(restoreStroke(s,stroke));assert.equal(s.cash,start);assert.equal(tile(s,4,4),'grass');assert.ok(restoreStroke(s,stroke,true));assert.equal(s.cash,start-24);assert.equal(tile(s,4,4),'path');});
test('redo cannot cause debt and rejects conflicting terrain atomically',()=>{const s=createPark(),a=build(s,4,4,'carousel').action;assert.ok(restoreStroke(s,[a]));s.cash=0;assert.equal(restoreStroke(s,[a],true),false);assert.equal(tile(s,4,4),'grass');});
test('demolition loops never create money; protected water and entrance reject edits',()=>{const s=createPark(),cash=s.cash;for(let i=0;i<5;i++){build(s,4,4,'path');build(s,4,4,'demolish');}assert.equal(s.cash,cash-60);assert.ok(build(s,0,12,'demolish').error);assert.ok(build(s,17,17,'path').error);});
test('unreachable rides do not attract guests or pay revenue',()=>{const s=createPark();s.tiles=s.tiles.map(t=>t==='path'?'grass':t);s.tiles[12*24]='path';assert.equal(route(s,[0,12],[10,12]),null);for(let i=0;i<600;i++)step(s);assert.equal(s.earned,0);assert.equal(s.guests.length,0);});
test('closing prevents new arrivals; removing a path does not crash guests',()=>{const s=createPark();for(let i=0;i<180;i++)step(s);const id=s.nextId;s.open=false;build(s,2,12,'demolish');for(let i=0;i<200;i++)step(s);assert.equal(s.nextId,id);});
test('save roundtrip continues deterministically, malformed/versioned data rejects',()=>{const s=createPark();for(let i=0;i<1000;i++)step(s);const copy=deserialize(serialize(s));for(let i=0;i<300;i++){step(s);step(copy);}assert.equal(serialize(s),serialize(copy));assert.throws(()=>deserialize('{'));assert.throws(()=>deserialize('{"save_version":2}'));const bad=createPark();bad.tiles.pop();assert.throws(()=>deserialize(serialize(bad)));const badGuest=createPark();badGuest.guests=[{x:0,y:0}];assert.throws(()=>deserialize(serialize(badGuest)));});
test('a timber-only park charges $12 per visit and survives reloading',()=>{
 const s=createPark();s.tiles=s.tiles.map(t=>['wheel','carousel'].includes(t)?'grass':t);
 for(let i=0;i<1800;i++)step(s);
 assert.ok(s.visits>0);assert.equal(s.earned,8*(s.nextId-1)+12*s.visits);
 assert.deepEqual(deserialize(serialize(s)),s);
});
