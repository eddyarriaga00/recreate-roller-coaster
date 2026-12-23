import {trackPoint} from './track.js';

// Project the very same plan and elevation used by the isometric renderer.
const tau=2*Math.PI;
function world(d,a){const p=trackPoint(d,a);return {x:p.x,y:p.base*2.8,z:p.base-p.y};}
export function onboard(canvas,d,motion=true){
 const c=canvas.getContext('2d'),dialog=canvas.closest('dialog');let frame=0,start=performance.now(),angle=0,running=motion,last=start;
 const play=document.getElementById('cab-play');
 function toggle(){running=!running;play.textContent=running?'Pause train':'Start train';}
 play.textContent=running?'Pause train':'Start train';play.onclick=toggle;
 function draw(now){
 if(!canvas.isConnected||!dialog.open)return;
 if(running)angle+=Math.min(.1,(now-last)/1000)*.55;last=now;
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
 c.setTransform(dpr,0,0,dpr,0,0);
 const eye=world(d,angle),ahead=world(d,angle+.09),dx=ahead.x-eye.x,dy=ahead.y-eye.y,len=Math.hypot(dx,dy),fx=dx/len,fy=dy/len,pitch=Math.atan2(ahead.z-eye.z,len)*.65;
 const focal=w*.65,cy=h*.51,cp=Math.cos(pitch),sp=Math.sin(pitch);
 function project(x,y,z){
 const vx=x-eye.x,vy=y-eye.y,vz=z-eye.z-3,forward=fx*vx+fy*vy,depth=forward*cp+vz*sp;
 if(depth<1)return null;
 return {x:w*.5+(-fy*vx+fx*vy)*focal/depth,y:cy-(vz*cp-forward*sp)*focal/depth,z:depth};
 }
 function line(a,b,col,width){if(!a||!b)return;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 const horizon=cy+Math.tan(pitch)*focal;
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#82bdc4');sky.addColorStop(1,'#fff0cb');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#a9bd82';c.fillRect(0,horizon,w,h-horizon);
 for(let i=0;i<100;i++){const a=i*2.39996,r=85+(i*37)%150,x=Math.cos(a)*r,y=Math.sin(a)*r,g=project(x,y,0),top=project(x,y,9+i%12);
 if(!g||!top||g.x< -30||g.x>w+30)continue;line(g,top,'#785d40',Math.max(1,170/g.z));c.fillStyle=['#5d855f','#719662','#829e69'][i%3];c.beginPath();c.ellipse(top.x,top.y,Math.max(1,focal*4/g.z),Math.max(1,focal*7/g.z),0,0,tau);c.fill();}
 function section(a){const p=world(d,a),q=world(d,a+.002),n=Math.hypot(q.x-p.x,q.y-p.y),rx=-(q.y-p.y)/n,ry=(q.x-p.x)/n;
 return [-1,1].map(s=>({top:project(p.x+s*rx*1.4,p.y+s*ry*1.4,p.z),base:project(p.x+s*rx*1.4,p.y+s*ry*1.4,0)}));}
 let far=section(angle+2.5);
 for(let i=99;i>=1;i--){const near=section(angle+i*.025),z=near[0].top?.z||200;
 for(let j=0;j<2;j++){if(i%4===0){line(near[j].base,near[j].top,'#977451',Math.min(12,focal*.35/z));line(near[j].base,far[j].top,'#ab8054',Math.min(9,focal*.23/z));}
 line(near[j].top,far[j].top,'#9e4834',Math.min(24,focal*.35/z));}
 if(i%2===0)line(near[0].top,near[1].top,'#d6aa75',Math.min(17,focal*.29/z));far=near;}
 c.fillStyle='#9d4433';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.94);c.quadraticCurveTo(w*.5,h*.68,w,h*.94);c.lineTo(w,h);c.fill();
 frame=requestAnimationFrame(draw);
 }
 dialog.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true});frame=requestAnimationFrame(draw);
}
