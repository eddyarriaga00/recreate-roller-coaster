import {defaults,trackPoint} from './track.js';
const stockTrack=defaults();
// Draw in local illustration units; cached sprites remain sharp on Retina screens.
const tau=Math.PI*2;
function ink(c,x,y,r,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill();}
function line(c,x,y,a,b,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
const atlas=new Map();
function sprite(id,w,h,make){
  if(!atlas.has(id)){const cv=document.createElement('canvas');cv.width=w*3;cv.height=h*3;const c=cv.getContext('2d');c.scale(3,3);c.translate(w/2,h-12);make(c);atlas.set(id,cv);}
  return atlas.get(id);
}
export function grove(r,x,y,v){
 const p=r.project(x,y),s=r.scale(),w=72,h=76,k=(x*13+y*7)%12;
 const img=sprite('oak'+k,w,h,c=>{
 const rand=rng(713+k*113),pine=k%4===1;
 ink(c,7,2,18,6,'#294d4038');line(c,-1,0,0,-30,'#624932',4);line(c,-1,-10,-9,-28,'#795b42',2);
 if(pine){for(let j=0;j<4;j++){const b=-10-j*8,a=16-j*3;c.beginPath();c.moveTo(0,b-21);c.lineTo(a,b);c.quadraticCurveTo(0,b+6,-a,b);c.closePath();c.fillStyle=['#34594b','#477358','#598566','#789773'][j];c.fill();}return;}
 const colors=k%4===2?['#ac6d40','#d88e48','#edb65d','#f1c679']:['#426851','#658851','#89a65e','#a9bb76'];
 for(let i=0;i<30;i++){const a=i*2.4,rr=Math.sqrt(i/30),xx=Math.cos(a)*14*rr,yy=-33+Math.sin(a)*13*rr;ink(c,xx,yy,8+rand()*4,9+rand()*3,colors[Math.min(3,Math.max(0,Math.floor(1.3-(xx+yy+33)/13)))]);}
 for(let i=0;i<34;i++){let a=rand()*tau,rr=Math.sqrt(rand());ink(c,Math.cos(a)*15*rr-2,-36+Math.sin(a)*14*rr,1.6,.9,'#f4e2a84a');}
 });r.ctx.drawImage(img,p.x-w*s/2,p.y-(h-12)*s,w*s,h*s);
}
export function meadow(r,x,y,type){
 const p=r.project(x,y),s=r.scale(),k=(x*13+y*31)%9,w=58,h=30;
 const img=sprite(type+k,w,h,c=>{
 c.translate(0,-3);const rand=rng(31+k*37);c.beginPath();c.moveTo(-28,0);c.lineTo(0,-14);c.lineTo(28,0);c.lineTo(0,14);c.closePath();c.clip();
 if(type==='path'){c.fillStyle='#debd90';c.fillRect(-29,-15,58,30);for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){let xx=i*10+(j%2)*5,yy=j*4;c.fillStyle=['#e4c99f','#e7d0a9','#dcc198','#ecd5ae'][Math.floor(rand()*4)];c.fillRect(xx,yy,9.5,3.6);}return;}
 if(type==='water'){const g=c.createLinearGradient(-20,-10,19,11);g.addColorStop(0,'#64afaa');g.addColorStop(1,'#51999d');c.fillStyle=g;c.fillRect(-28,-14,56,28);for(let i=0;i<8;i++){let xx=rand()*52-26,yy=rand()*24-12;line(c,xx,yy,xx+rand()*7+2,yy-.3,'#b7e5d28c',.8);}return;}
 c.fillStyle=['#a6bc79','#aabe7c','#a3ba77'][k%3];c.fillRect(-29,-15,58,30);for(let i=0;i<55;i++){const xx=rand()*56-28,yy=rand()*28-14;line(c,xx,yy,xx+1,yy-1.6, i%2?'#637e4940':'#ece2a46e',.7);}
 if(k===3||k===6)for(let i=0;i<9;i++){let xx=rand()*13-6,yy=rand()*6-3;line(c,xx,yy,xx,yy-2,'#6d8a4e',.7);ink(c,xx,yy-2.4,.9,.7,i%3?'#fff4cd':'#e6ae4b');}
 });r.ctx.drawImage(img,p.x-w*s/2,p.y-15*s,w*s,h*s);
}
export function timber(r,x,y,t,design=stockTrack){
 const rail=a=>trackPoint(design,a);
 const p=r.project(x,y),s=r.scale(),c=r.ctx;c.save();c.translate(p.x,p.y);c.scale(s,s);
 ink(c,5,3,54,13,'#526a4638');
 for(let i=0;i<44;i++){let a=i*tau/44,b=(i+1)*tau/44,A=rail(a),B=rail(b),base=A.base+1;
 line(c,A.x,base,A.x,A.y,'#925d40',1.8);line(c,A.x,A.y+2,B.x,B.base+1,'#b18054',1);line(c,A.x,A.y+3,B.x,B.y+3,'#664b38',2);}
 for(let i=0;i<92;i++){let A=rail(i*tau/92),B=rail((i+1)*tau/92);line(c,A.x,A.y,B.x,B.y,'#c45237',2.5);line(c,A.x,A.y-1.4,B.x,B.y-1.4,'#ffd69a',1);}
 for(let i=3;i>=0;i--){let A=rail(t*.82-i*.14),B=rail(t*.82-i*.14+.02);c.save();c.translate(A.x,A.y-3);c.rotate(Math.atan2(B.y-A.y,B.x-A.x));c.fillStyle=i?'#25727b':'#dc623d';c.fillRect(-3.5,-3,7,4);ink(c,0,-4,1.6,1.8,'#f1c9a1');c.restore();}
 c.restore();
}

export function promenade(r,x,y){
 const p=r.project(x+.32,y-.28),s=r.scale(),c=r.ctx;c.save();c.translate(p.x,p.y);c.scale(s,s);
 ink(c,3,1,5,2,'#284f3830');line(c,0,1,0,-16,'#35514a',1.5);ink(c,0,-1,2,1,'#354e46');
 c.fillStyle='#ffe3a2';c.fillRect(-2,-20,4,5);line(c,-3,-20,3,-20,'#314e46',1.5);line(c,-2,-15,2,-15,'#314e46',1);ink(c,0,-21,2,1.5,'#405d4f');c.restore();
}
export function pier(r,x,y,t){
 const p=r.project(x,y),s=r.scale(),c=r.ctx;c.save();c.translate(p.x,p.y);c.scale(s,s);
 for(let i=0;i<10;i++){const xx=i*2.5,yy=i*1.25;c.beginPath();c.moveTo(xx-7,yy+3);c.lineTo(xx+1,yy-1);c.lineTo(xx+3.3,yy+.15);c.lineTo(xx-4.7,yy+4.15);c.fillStyle=i%2?'#b58b62':'#c39c71';c.fill();}
 for(const [xx,yy] of [[-6,3],[1,0],[17,15],[24,11]]){line(c,xx,yy+2,xx,yy-4,'#7c644e',2.3);ink(c,xx,yy-4,1.2,.7,'#edd1a0');}
 c.translate(30+Math.sin(t*.65),15+Math.sin(t*1.2)*.6);ink(c,1,1,6,2.6,'#315e6344');ink(c,0,0,6,2.1,'#bd593b');line(c,0,-1,0,-10,'#735d4c',.8);c.fillStyle='#fff0c7';c.beginPath();c.moveTo(-.5,-10);c.lineTo(-.5,-2);c.lineTo(-5,-3);c.fill();c.restore();
}

export function bank(r,x,y,dx,dy){
 const ax=x+.5*(dx-dy),ay=y+.5*(dy+dx),bx=x+.5*(dx+dy),by=y+.5*(dy-dx);
 const a=r.project(ax,ay),b=r.project(bx,by),s=r.scale();
 r.line(a,b,'#a1b581',3*s);r.line({x:a.x,y:a.y+s},{x:b.x,y:b.y+s},'#d5ddaf',1.2*s);
 if((x+y)%3)return;
 const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
 for(let i=-2;i<=2;i++)r.line({x:mx+i*s,y:my},{x:mx+1.8*i*s,y:my-(4+(i+2)%3)*s},'#718a52',s);
}
