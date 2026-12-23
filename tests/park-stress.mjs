// Replayable management sessions. A failure reports the seed for exact reproduction.
import assert from 'node:assert/strict';
import {createPark,step,serialize,deserialize,build,restoreStroke,rides} from '../src/sim.js';
import {setFare} from '../src/operations.js';
import {defaults} from '../src/track.js';
const started=Date.now(),end=started+Number(process.env.MINUTES||1)*60000;let seed=0;
do{
 let n=++seed;const random=max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max);};
 let s=createPark(),past=[],future=[];
 try{
 for(let turn=0;turn<125;turn++){
 const choice=random(12),x=random(24),y=random(24);
 if(choice<5){const a=build(s,x,y,['path','wheel','carousel','coaster','demolish'][choice]).action;if(a){past.push([a]);future=[];}}
 else if(choice===5||choice===6){const redo=choice===6,from=redo?future:past,to=redo?past:future;if(from.length&&restoreStroke(s,from.at(-1),redo))to.push(from.pop());}
 else if(choice===7||choice===8){const rs=rides(s),r=rs[random(rs.length)];if(r){if(choice===7)setFare(s,r.x,r.y,1+random(30));else if(r.type==='coaster'){const d=defaults();d.height[random(8)]=8+random(48);(s.designs??={})[r.y*24+r.x]=d;}}}
 else if(choice===9)s.open=!s.open;
 for(let i=0;i<75;i++)step(s);
 if(turn%10===0){const copy=deserialize(serialize(s));for(let j=0;j<10;j++){step(s);step(copy);}assert.equal(serialize(s),serialize(copy));s=copy;}
 assert(s.guests.length<=160);assert(s.spent>=0);assert(s.cash<=12000+s.earned);
 }
 }catch(e){console.error('Failed seed',seed);throw e;}
 if(seed%100===0)console.log('Passed seeds',seed);
}while(Date.now()<end);
console.log('Verified',seed,'seeded management sessions.');
