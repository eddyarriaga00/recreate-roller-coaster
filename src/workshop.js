import {defaults,trackPoint} from './track.js';
const ns='http://www.w3.org/2000/svg';
export function workshop(panel,existing,commit){
 const draft=structuredClone(existing||defaults());let selected=0;
 panel('Timber workshop.',`<p>Shape the eight sections of your circuit. Select a number, then change its height or pull the turn inward.</p>
 <svg id="blueprint" viewBox="0 0 330 126" role="img" aria-label="Side elevation of your custom coaster"></svg>
 <div id="stations" role="group" aria-label="Track section"></div>
 <label>Hill height <output id="hill-value"></output><input id="hill" type="range" min="8" max="55"></label>
 <label>Turn radius <output id="reach-value"></output><input id="reach" type="range" min="55" max="100"></label>
 <button id="apply-design" class="primary">Install this layout</button>`,'ENGINEERING DEPARTMENT');
 const el=id=>document.getElementById(id),svg=el('blueprint'),buttons=el('stations');
 const node=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);svg.append(e);return e;};
 function draw(){
  svg.replaceChildren();
  const path=[];for(let i=0;i<=120;i++){const p=trackPoint(draft,i*Math.PI/60),x=165+p.x*2.5,y=101+p.y*1.45;path.push((i?'L':'M')+x+' '+y);if(i%4===0)node('path',{d:'M'+x+' '+y+'V'+(101+p.base*1.45),stroke:'#90a8a1','stroke-width':1});}
  node('path',{d:path.join(' '),stroke:'#f3bc72',fill:'none','stroke-width':3});const p=trackPoint(draft,selected*Math.PI/4);node('circle',{cx:165+p.x*2.5,cy:101+p.y*1.45,r:5,fill:'#fff4c6'});
  for(const [id,k] of [['hill','height'],['reach','reach']]){el(id).value=draft[k][selected];el(id+'-value').textContent=el(id).value+(id==='reach'?'%':' units');}
  [...buttons.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 }
 for(let i=0;i<8;i++){const b=document.createElement('button');b.textContent=i+1;b.onclick=()=>{selected=i;draw();};buttons.append(b);}
 for(const [id,k] of [['hill','height'],['reach','reach']])el(id).oninput=e=>{draft[k][selected]=Number(e.target.value);draw();};
 el('apply-design').onclick=()=>commit(draft);draw();
}
