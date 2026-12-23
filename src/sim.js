import {closeDay,validLedger} from './ledger.js';
import {validTrack} from './track.js';
export const SIZE = 24;
import {fares,chooseRide,admit,validOperations} from './operations.js';
export {fares};
export const TOOLS = {
  path: { name: 'Footpath', cost: 12, icon: '╱', hint: 'Connect your park. Guests follow paths.' },
  carousel: { name: 'Carousel', cost: 650, icon: '✦', hint: 'A little wonder. $5 per visit. Place next to a path.' },
  wheel: { name: 'Sky wheel', cost: 1400, icon: '◎', hint: 'Views worth the wait. $9 per visit. Place next to a path.' },
  tree: { name: 'Trees', cost: 25, icon: '♠', hint: 'Make room for a little green.' },
  coaster: {name:'Timber Run', cost:2100, icon:'∿', hint:'A racing timber coaster. $12 per rider. Build beside a path.'},
  demolish: { name: 'Remove', cost: 0, icon: '×', hint: 'Clear a tile. No demolition refunds.' },
};
export const key = (x,y) => `${x},${y}`;
export const inside = (x,y) => Number.isInteger(x) && Number.isInteger(y) && x>=0 && y>=0 && x<SIZE && y<SIZE;
export const neighbors = (x,y) => [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>inside(a,b));
export function createPark(name='Cloverfield Park') {
  const s = { save_version:1, name:name.trim().slice(0,40)||'Cloverfield Park', cash:12000, tick:0, open:true, seed:7351, tiles:Array(SIZE*SIZE).fill('grass'), guests:[], nextId:1, earned:0, spent:0, dailyIncome:0, dailyExpense:0, report:{income:0,expense:0}, visits:0 };
  for(let x=0;x<=17;x++) s.tiles[12*SIZE+x]='path';
  for(let y=6;y<=18;y++) s.tiles[y*SIZE+10]='path';
  for(let y=6;y<=12;y++) s.tiles[y*SIZE+17]='path';
  s.tiles[13*SIZE+6]='coaster'; s.tiles[9*SIZE+11]='carousel'; s.tiles[7*SIZE+18]='wheel';
  for(let y=15;y<20;y++) for(let x=15;x<20;x++) if((x-17)**2+(y-17)**2<8) s.tiles[y*SIZE+x]='water';
  for(let y=0;y<SIZE;y++) for(let x=0;x<SIZE;x++) if(s.tiles[y*SIZE+x]==='grass' && ((x*31+y*17)%19===0 || (x<3&&y%3===0))) s.tiles[y*SIZE+x]='tree';
  return s;
}
export const tile = (s,x,y) => inside(x,y)?s.tiles[y*SIZE+x]:null;
export function route(s,from,to) {
  if(tile(s,...from)!=='path'||tile(s,...to)!=='path') return null;
  const queue=[from], seen=new Map([[key(...from),null]]);
  for(let i=0;i<queue.length;i++) {
    const p=queue[i];
    if(p[0]===to[0]&&p[1]===to[1]) {
      const result=[]; let cur=key(...p);
      while(cur!==null) { result.push(cur.split(',').map(Number)); cur=seen.get(cur); }
      return result.reverse();
    }
    for(const n of neighbors(...p)) if(tile(s,...n)==='path'&&!seen.has(key(...n))) {seen.set(key(...n),key(...p));queue.push(n);}
  }
  return null;
}
export function build(s,x,y,tool) {
  if(!inside(x,y)||!TOOLS[tool]) return {error:'Choose a tile inside the park.'};
  if(x===0&&y===12) return {error:'Keep the entrance clear.'};
  const before=tile(s,x,y), after=tool==='demolish'?'grass':tool;
  if(before===after) return {};
  if(before==='water') return {error:'The lake is protected. Build around it.'};
  if(tool!=='demolish' && !['grass','tree'].includes(before)) return {error:'Remove the existing object first.'};
  const cost=TOOLS[tool].cost;
  if(s.cash<cost) return {error:'Not enough cash for this build.'};
  const ops=s.operations?.[y*SIZE+x];if(ops)delete s.operations[y*SIZE+x];const design=s.designs?.[y*SIZE+x];if(design)delete s.designs[y*SIZE+x];
  s.tiles[y*SIZE+x]=after;Object.defineProperty(s,"terrainRevision",{value:(s.terrainRevision||0)+1,configurable:true}); s.cash-=cost; s.spent+=cost;
  return {action:{x,y,before,after,cost,...(design?{design}:{}),...(ops?{ops}:{})}};
}
export function restoreStroke(s,stroke,redo=false) {
  const total=stroke.reduce((sum,a)=>sum+a.cost,0);
  if(redo&&s.cash<total) return false;
  const expected=new Map();
  for(const a of (redo?stroke:[...stroke].reverse())) {
    const k=key(a.x,a.y), current=expected.get(k)??tile(s,a.x,a.y);
    if(current!==(redo?a.before:a.after)) return false;
    expected.set(k,redo?a.after:a.before);
  }
  for(const [k,v] of expected) {const [x,y]=k.split(',').map(Number);s.tiles[y*SIZE+x]=v;}
  for(const a of (redo?stroke:[...stroke].reverse())){const id=a.y*SIZE+a.x;if(s.operations)delete s.operations[id];if(!redo&&a.ops)(s.operations??={})[id]=a.ops;if(s.designs)delete s.designs[id];if(!redo&&a.design)(s.designs??={})[id]=a.design;}
  Object.defineProperty(s,"terrainRevision",{value:(s.terrainRevision||0)+1,configurable:true});
  s.cash+=redo?-total:total; s.spent+=redo?total:-total;
  return true;
}
function random(s) {s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
export function rides(s) {
  const result=[];
  s.tiles.forEach((type,i)=> {if(Object.hasOwn(fares,type)) {const x=i%SIZE,y=Math.floor(i/SIZE);const entry=neighbors(x,y).find(p=>route(s,[0,12],p));result.push({x,y,type,entry,connected:!!entry});}});
  return result;
}
function income(s,amount) {s.cash+=amount;s.earned+=amount;s.dailyIncome+=amount;}
export function step(s) {
  s.tick++;
  if(s.open&&s.tick%90===0&&s.guests.length<160) {
    const available=rides(s).filter(r=>r.connected);
    const r=available.length&&chooseRide(s,available,random(s));
    if(r) {
      s.guests.push({id:s.nextId++,x:0,y:12,path:route(s,[0,12],r.entry),index:0,progress:0,target:[r.x,r.y],wait:0,leaving:false,color:Math.floor(random(s)*5)});
      income(s,8);
    }
  }
  for(const g of s.guests) {
    if(g.wait>0) {g.wait--;if(!g.wait) {g.leaving=true;g.path=route(s,[Math.round(g.x),Math.round(g.y)],[0,12]);g.index=0;g.progress=0;}continue;}
    if(!g.path) {g.leaving=true;continue;}
    const next=g.path[g.index+1];
    if(next) {
      if(tile(s,...next)!=='path') {g.path=null;continue;}
      g.progress+=1/24;
      const p=g.path[g.index];g.x=p[0]+(next[0]-p[0])*g.progress;g.y=p[1]+(next[1]-p[1])*g.progress;
      if(g.progress>=1) {g.index++;g.x=next[0];g.y=next[1];g.progress=0;}
    } else if(!g.leaving) {
      const type=tile(s,...g.target);
      if(Object.hasOwn(fares,type)) {income(s,admit(s,...g.target));s.visits++;g.wait=150;}
      else {g.leaving=true;g.path=route(s,[Math.round(g.x),Math.round(g.y)],[0,12]);g.index=0;}
    }
  }
  s.guests=s.guests.filter(g=>g.path&&!(g.leaving&&g.index>=g.path.length-1));
  if(s.tick%1800===0) {
    const cost=rides(s).length*24+20;
    s.cash-=cost;s.dailyExpense+=cost;
    closeDay(s);
  }
}
export function serialize(s) {return JSON.stringify(s);}
export function deserialize(raw) {
  const s=JSON.parse(raw);
  if(s?.save_version!==1||typeof s.name!=='string'||s.name.length>40||!Array.isArray(s.tiles)||s.tiles.length!==SIZE*SIZE||s.tiles.some(t=>!['grass','path','tree','water','wheel','carousel','coaster'].includes(t))||s.tiles[12*SIZE]!=='path'||typeof s.open!=='boolean') throw Error('This is not a supported park save.');
  if(!validLedger(s))throw Error('Invalid daily ledger.');
  if(!validOperations(s))throw Error('Invalid ride ledger.');
  if(s.designs!==undefined&&(!s.designs||typeof s.designs!=='object'||Array.isArray(s.designs)||Object.entries(s.designs).some(([id,d])=>!/^([0-9]|[1-9][0-9]+)$/.test(id)||s.tiles[id]!=='coaster'||!validTrack(d))))throw Error('Invalid coaster design.');
  for(const k of ['cash','tick','seed','nextId','earned','spent','dailyIncome','dailyExpense','visits']) if(!Number.isSafeInteger(s[k])||Math.abs(s[k])>1e12||(k!=='cash'&&s[k]<0)) throw Error('Invalid park values.');
  if(!s.report||!Number.isSafeInteger(s.report.income)||!Number.isSafeInteger(s.report.expense)||!Array.isArray(s.guests)||s.guests.length>160) throw Error('Invalid park data.');
  for(const g of s.guests) {
    if(!Number.isSafeInteger(g.id)||![g.x,g.y].every(n=>Number.isFinite(n)&&n>=0&&n<SIZE)||!Array.isArray(g.path)||g.path.length>SIZE*SIZE||g.path.some(p=>!Array.isArray(p)||p.length!==2||!inside(...p))||!Number.isInteger(g.index)||g.index<0||g.index>=g.path.length||!Number.isFinite(g.progress)||g.progress<0||g.progress>1.1||!Number.isInteger(g.wait)||g.wait<0||g.wait>150||typeof g.leaving!=='boolean'||!Array.isArray(g.target)||!inside(...g.target)||!Number.isInteger(g.color)||g.color<0||g.color>4) throw Error('Invalid guest data.');
  }
  return s;
}
