// Additive pools of light are prerendered once rather than blurred every frame.
let lamp;
function glow(c,x,y,r,stretch=1){
 if(!lamp){lamp=document.createElement('canvas');lamp.width=lamp.height=96;const a=lamp.getContext('2d'),g=a.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'rgba(255,224,151,.82)');g.addColorStop(.12,'rgba(255,193,102,.45)');g.addColorStop(.4,'rgba(249,164,90,.15)');g.addColorStop(1,'rgba(255,167,89,0)');a.fillStyle=g;a.fillRect(0,0,96,96);}
 c.drawImage(lamp,x-r,y-r*stretch,r*2,r*2*stretch);
}
function bulb(c,x,y,s){c.fillStyle='#ffdf92';c.beginPath();c.arc(x,y,Math.max(.55,1.35*s),0,Math.PI*2);c.fill();}
export function twilight(r,objects,t){
 const c=r.ctx,s=r.scale();c.save();
 const grade=c.createLinearGradient(0,0,r.w,r.h);grade.addColorStop(0,'rgba(42,55,95,.49)');grade.addColorStop(.55,'rgba(62,49,85,.41)');grade.addColorStop(1,'rgba(73,55,74,.43)');c.fillStyle=grade;c.fillRect(0,0,r.w,r.h);
 c.globalCompositeOperation='screen';
 for(const o of objects){
 let p=r.project(o.x,o.y);
 if(o.type==='lamp'){p=r.project(o.x+.32,o.y-.28);glow(c,p.x,p.y,16*s,.4);glow(c,p.x,p.y-18*s,13*s);bulb(c,p.x,p.y-18*s,s);}
 if(o.type==='carousel'){glow(c,p.x,p.y-23*s,35*s,.68);for(let i=0;i<=12;i++){let a=i*Math.PI/12;bulb(c,p.x+Math.cos(a)*28*s,p.y+(-27+Math.sin(a)*11)*s,s);}}
 if(o.type==='wheel'){glow(c,p.x,p.y-55*s,18*s);for(let i=0;i<40;i++){const a=i*Math.PI/20+t*.15;bulb(c,p.x+Math.cos(a)*43*s,p.y+(-55+Math.sin(a)*43)*s,s);}}
 if(o.type==='gate'||o.type==='coaster'){glow(c,p.x,p.y-8*s,24*s,.6);}
 }
 c.restore();
}
