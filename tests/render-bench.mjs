import {chromium} from 'playwright';
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1280,height:800}});await p.goto(process.env.PARK_URL||'http://localhost:5173');
console.log(await p.evaluate(async()=>{
 const {ParkRenderer}=await import('./src/render.js'),{createPark}=await import('./src/sim.js');
 const cv=document.createElement('canvas'),view=new ParkRenderer(cv),s=createPark();view.home=false;view.draw(s);
 const times=[];
 for(let batch=0;batch<15;batch++){const t=performance.now();for(let i=0;i<20;i++){s.tick++;view.draw(s);}cv.getContext('2d').getImageData(400,400,1,1);times.push((performance.now()-t)/20);}
 return {medianMillisecondsPerDraw:times.sort((a,b)=>a-b)[7],worstBatch:times[14]};
}));}finally{await b.close();}
