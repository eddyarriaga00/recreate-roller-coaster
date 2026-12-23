// Eight radial control points form a closed circuit without self-intersections.
export const defaults=()=>({reach:[92,100,84,92,100,90,82,100],height:[19,31,18,11,30,40,24,12]});
export function validTrack(d){
 return !!d&&['reach','height'].every((k,i)=>Array.isArray(d[k])&&d[k].length===8&&d[k].every(v=>Number.isInteger(v)&&v>=(i?8:55)&&v<=(i?55:100)));
}
export function trackPoint(design,angle){
 const q=((angle/(Math.PI*2)%1+1)%1)*8,i=Math.floor(q),j=(i+1)%8,f=q-i,s=f*f*(3-2*f);
 const reach=(design.reach[i]*(1-s)+design.reach[j]*s)/100;
 const base=13*Math.sin(angle)*reach;
 return {x:53*Math.cos(angle)*reach,y:base-design.height[i]*(1-s)-design.height[j]*s,base};
}
