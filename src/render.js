import {twilight} from './lights.js';
import { grove, meadow, timber, pier, promenade, bank } from './scenery.js';
import { SIZE, tile } from './sim.js';
export class ParkRenderer {
  constructor(canvas) {
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.camera={x:0,y:0,zoom:1};this.hover=null;this.grid=false;this.motion=true;this.home=true;
    this.resize();window.addEventListener('resize',()=>this.resize());
  }
  resize() {
    this.w=innerWidth;this.h=innerHeight;const dpr=Math.min(devicePixelRatio||1,2);
    this.canvas.width=this.w*dpr;this.canvas.height=this.h*dpr;this.ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  scale() {return Math.min(this.w/1250,this.h/850)*this.camera.zoom*(this.home?1.12:1);}
  origin() {return {x:this.w*(this.home?(this.w<600?.52:.68):.5)+this.camera.x,y:this.h*(this.home?(this.w<600?.045:-.06):(this.w<600?.32:-.08))+this.camera.y};}
  project(x,y,z=0) {const o=this.origin(),s=this.scale();return {x:o.x+(x-y)*28*s,y:o.y+(x+y)*14*s-z*s};}
  pick(px,py) {const o=this.origin(),s=this.scale(),dx=(px-o.x)/(28*s),dy=(py-o.y)/(14*s);return {x:Math.floor((dy+dx)/2+.5),y:Math.floor((dy-dx)/2+.5)};}
  polygon(points,fill,stroke) {const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke();}}
  diamond(x,y,fill,z=0,edge) {this.polygon([[x-.5,y-.5],[x+.5,y-.5],[x+.5,y+.5],[x-.5,y+.5]].map(([a,b])=>this.project(a,b,z)),fill,edge);}
  ellipse(x,y,rx,ry,fill,stroke,width=1) {const c=this.ctx;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
  line(a,b,color,width=1) {const c=this.ctx;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  box(x,y,w,d,h,top,left,right,z=0) {
    const p=(a,b,c)=>this.project(a,b,c);
    this.polygon([p(x-w/2,y+d/2,z),p(x+w/2,y+d/2,z),p(x+w/2,y+d/2,z+h),p(x-w/2,y+d/2,z+h)],left);
    this.polygon([p(x+w/2,y-d/2,z),p(x+w/2,y+d/2,z),p(x+w/2,y+d/2,z+h),p(x+w/2,y-d/2,z+h)],right);
    this.polygon([p(x-w/2,y-d/2,z+h),p(x+w/2,y-d/2,z+h),p(x+w/2,y+d/2,z+h),p(x-w/2,y+d/2,z+h)],top);
  }
  tree(x,y,variation=0) {
    const p=this.project(x,y),s=this.scale();this.ellipse(p.x+9*s,p.y+4*s,16*s,7*s,'#244d3720');
    this.box(x,y,.09,.09,22,'#ac8654','#8d6748','#75583c');
    const shade=['#58845b','#6e985c','#44765a'][variation%3];
    this.ellipse(p.x,p.y-27*s,17*s,23*s,shade);this.ellipse(p.x-5*s,p.y-34*s,11*s,15*s,['#7d9e68','#91ab6d','#5b8f66'][variation%3]);
  }
  carousel(x,y,t) {
    const p=this.project(x,y),s=this.scale();
    this.ellipse(p.x+5*s,p.y+3*s,28*s,13*s,'#244d3728');
    this.ellipse(p.x,p.y-3*s,25*s,12*s,'#b67d4d');this.ellipse(p.x,p.y-6*s,25*s,12*s,'#f6d59b');
    for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.6,xx=p.x+Math.cos(a)*19*s,yy=p.y-8*s+Math.sin(a)*8*s;this.line({x:xx,y:yy},{x:xx,y:yy-25*s},'#b99863',2*s);this.ellipse(xx,yy-5*s,5*s,3*s,i%2?'#faf3d7':'#d67b56');}
    this.line({x:p.x,y:p.y-8*s},{x:p.x,y:p.y-47*s},'#9c7c4b',3*s);
    for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4;this.polygon([{x:p.x,y:p.y-47*s},{x:p.x+Math.cos(a)*29*s,y:p.y-27*s+Math.sin(a)*11*s},{x:p.x+Math.cos(b)*29*s,y:p.y-27*s+Math.sin(b)*11*s}],i%2?'#e38b61':'#fff1c8');}
    this.ellipse(p.x,p.y-49*s,3*s,3*s,'#e0b354');this.line({x:p.x,y:p.y-49*s},{x:p.x,y:p.y-60*s},'#846a42',1.5*s);this.polygon([{x:p.x,y:p.y-60*s},{x:p.x+12*s,y:p.y-56*s},{x:p.x,y:p.y-52*s}],'#ce6948');
  }
  wheel(x,y,t) {
    const p=this.project(x,y),s=this.scale(),c={x:p.x,y:p.y-55*s},r=43*s;
    this.ellipse(p.x+10*s,p.y+5*s,26*s,11*s,'#244d3728');
    this.line({x:p.x-24*s,y:p.y+3*s},c,'#e5dfc4',7*s);this.line({x:p.x+24*s,y:p.y+3*s},c,'#577e74',7*s);
    this.ellipse(c.x,c.y,r,r,null,'#f6efd8',4*s);this.ellipse(c.x,c.y,r-5*s,r-5*s,null,'#a7bcaa',1*s);
    for(let i=0;i<10;i++){const a=i*Math.PI/5+t*.15,pt={x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r};this.line(c,pt,'#e8e4ce',1.5*s);this.line(pt,{x:pt.x,y:pt.y+7*s},'#5f7e72',s);this.boxScreen(pt.x,pt.y+6*s,10*s,9*s,i%2?'#d77b56':'#6c9c91');}
    this.ellipse(c.x,c.y,6*s,6*s,'#e6b960');
  }
  boxScreen(x,y,w,h,color) {const c=this.ctx;c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,y,w,h,2*this.scale());c.fill();}
  ground(s) {
    const c=this.ctx;
    const bg=c.createLinearGradient(0,0,this.w,this.h);bg.addColorStop(0,'#dce6d7');bg.addColorStop(1,'#a8cbc0');c.fillStyle=bg;c.fillRect(0,0,this.w,this.h);
    const border=[[ -.5,-.5],[SIZE-.5,-.5],[SIZE-.5,SIZE-.5],[-.5,SIZE-.5]];
    this.polygon(border.map(([x,y])=>{const p=this.project(x+.25,y+.25);return{x:p.x,y:p.y+30*this.scale()};}),'#6b9a8150');
    this.polygon([this.project(-.5,SIZE-.5),this.project(SIZE-.5,SIZE-.5),this.project(SIZE-.5,SIZE-.5,-13),this.project(-.5,SIZE-.5,-13)],'#819a69');
    this.polygon([this.project(SIZE-.5,-.5),this.project(SIZE-.5,SIZE-.5),this.project(SIZE-.5,SIZE-.5,-13),this.project(SIZE-.5,-.5,-13)],'#698f69');
    for(let sum=0;sum<SIZE*2-1;sum++)for(let x=0;x<SIZE;x++) {const y=sum-x;if(y<0||y>=SIZE)continue;const type=tile(s,x,y);meadow(this,x,y,type==='path'||type==='water'?type:'grass');if(this.grid)this.diamond(x,y,'transparent',0,'#547b4d50');}

    for(let i=0;i<s.tiles.length;i++){if(s.tiles[i]!=='water')continue;const x=i%SIZE,y=Math.floor(i/SIZE);for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]])if(tile(s,x+dx,y+dy)!=='water')bank(this,x,y,dx,dy);}
  }
  draw(s) {
    const c=this.ctx,time=this.motion?s.tick/30:0;
    const key=[this.canvas.width,this.canvas.height,this.camera.x,this.camera.y,this.camera.zoom,this.home,this.grid,s.terrainRevision||0].join(':');
    if(!this.land)this.land=document.createElement('canvas');
    if(this.landKey!==key||this.landPark!==s){
      if(this.land.width!==this.canvas.width)this.land.width=this.canvas.width;
      if(this.land.height!==this.canvas.height)this.land.height=this.canvas.height;
      this.ctx=this.land.getContext('2d');this.ctx.setTransform(c.getTransform());
      try{this.ground(s);}finally{this.ctx=c;}
      this.landKey=key;this.landPark=s;
    }
    c.drawImage(this.land,0,0,this.w,this.h);
    const objects=[];s.tiles.forEach((type,i)=>{if(['tree','wheel','carousel','coaster'].includes(type))objects.push({type,x:i%SIZE,y:Math.floor(i/SIZE)});});
    s.tiles.forEach((type,i)=>{const x=i%SIZE,y=Math.floor(i/SIZE);if(type==='path'&&(x+3*y)%5===0)objects.push({type:'lamp',x,y});});if(tile(s,17,17)==='water')objects.push({type:'pier',x:15,y:16});
    s.guests.forEach(g=>{if(!g.wait)objects.push({...g,type:'guest'});});objects.push({type:'gate',x:0,y:12});objects.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
    for(const o of objects){if(o.type==='pier')pier(this,o.x,o.y,time);if(o.type==='lamp')promenade(this,o.x,o.y);if(o.type==='tree')grove(this,o.x,o.y);if(o.type==='coaster')timber(this,o.x,o.y,time,s.designs?.[o.y*SIZE+o.x]);if(o.type==='carousel')this.carousel(o.x,o.y,time);if(o.type==='wheel')this.wheel(o.x,o.y,time);if(o.type==='guest'){const p=this.project(o.x,o.y),z=this.scale();this.ellipse(p.x+2*z,p.y+1*z,4*z,2*z,'#365f4530');this.line(p,{x:p.x,y:p.y-9*z},['#c76950','#527c9c','#e5b957','#936b8d','#e8e4cd'][o.color],4*z);this.ellipse(p.x,p.y-12*z,2.6*z,2.6*z,'#eac6a0');}
      if(o.type==='gate'){this.box(0,11.5,.13,.13,34,'#e4d1a0','#b69d75','#9d895e');this.box(0,12.5,.13,.13,34,'#e4d1a0','#b69d75','#9d895e');this.box(0,12,.16,1.3,9,'#537d64','#345d4d','#294f45',30);const p=this.project(0,12,35);c.fillStyle='#f7e9c1';c.font=`bold ${Math.max(5,7*this.scale())}px sans-serif`;c.textAlign='center';c.fillText('CLOVERFIELD',p.x,p.y);c.textAlign='left';}}
    if(this.dusk)twilight(this,objects,time);
    if(this.hover&&!this.home){const {x,y,valid,tool}=this.hover;if(x>=0&&y>=0&&x<SIZE&&y<SIZE){c.globalAlpha=.5;this.diamond(x,y,valid?'#fff3c0':'#db705b',2);c.globalAlpha=1;if(valid){c.save();c.globalAlpha=.62;if(tool==='coaster')timber(this,x,y,0);if(tool==='wheel')this.wheel(x,y,0);if(tool==='carousel')this.carousel(x,y,0);if(tool==='tree')grove(this,x,y);c.restore();}const pts=[[x-.5,y-.5],[x+.5,y-.5],[x+.5,y+.5],[x-.5,y+.5],[x-.5,y-.5]].map(([a,b])=>this.project(a,b,3));for(let i=1;i<pts.length;i++)this.line(pts[i-1],pts[i],valid?'#fff7d5':'#b74935',2);}}
  }
}
