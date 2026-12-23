import test from 'node:test';
import assert from 'node:assert/strict';
import {createPark,serialize,deserialize,restoreStroke,build} from '../src/sim.js';
import {defaults,trackPoint} from '../src/track.js';
test('track dimensions change the rendered circuit and remain continuous across the station',()=>{
 const d=defaults(),old=trackPoint(d,0);d.height[0]=55;d.reach[0]=55;
 assert(trackPoint(d,0).x<old.x);assert(trackPoint(d,0).y<old.y);
 for(const k of ["x","y","base"])assert(Math.abs(trackPoint(d,0)[k]-trackPoint(d,2*Math.PI)[k])<1e-9);
});
test('custom track survives save, demolition, undo, and redo',()=>{
 const s=createPark(),id=13*24+6,d=defaults();d.height[2]=50;s.designs={[id]:d};
 const copy=deserialize(serialize(s));assert.deepEqual(copy.designs[id],d);
 const a=build(copy,6,13,'demolish').action;assert(!copy.designs[id]);
 assert(restoreStroke(copy,[a]));assert.deepEqual(copy.designs[id],d);
 assert(restoreStroke(copy,[a],true));assert(!copy.designs[id]);
});
test('malformed design data cannot enter the renderer',()=>{
 const s=createPark();for(const designs of [[],{'0':defaults()},{318:{height:[],reach:[]}},null]){
 s.designs=designs;assert.throws(()=>deserialize(serialize(s)),/coaster design/);}
});
test('older parks without custom layouts still load',()=>{
 const legacy=createPark();delete legacy.designs;delete legacy.ledger;delete legacy.operations;
 assert.deepEqual(deserialize(serialize(legacy)),legacy);
});
