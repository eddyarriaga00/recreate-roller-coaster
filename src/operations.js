// Keys are tile indices. Absent records are legacy rides with their default fare.
export const fares={carousel:5,wheel:9,coaster:12};
export function operations(s,x,y){
 const id=y*24+x,type=s.tiles[id];if(!Object.hasOwn(fares,type))return null;
 return s.operations?.[id]??{price:fares[type],visits:0,revenue:0};
}
export function setFare(s,x,y,price){
 const record=operations(s,x,y);if(!record||!Number.isInteger(price)||price<1||price>30)return false;
 (s.operations??={})[y*24+x]={...record,price};return true;
}
export function admit(s,x,y){
 const old=operations(s,x,y);if(!old)return 0;
 (s.operations??={})[y*24+x]={price:old.price,visits:old.visits+1,revenue:old.revenue+old.price};
 return old.price;
}
// Full-price rides sell equally; discounted rides get a larger share.
// High prices can also lead a potential visitor to stay home.
export function chooseRide(s,rides,roll){
 const weights=rides.map(r=>Math.min(2,fares[r.type]/operations(s,r.x,r.y).price));
 const sum=weights.reduce((a,b)=>a+b,0);
 let ticket=roll*Math.max(rides.length,sum);
 for(let i=0;i<rides.length;i++){ticket-=weights[i];if(ticket<0)return rides[i];}
 return null;
}
export function validOperations(s){
 if(s.operations===undefined)return true;
 if(!s.operations||Array.isArray(s.operations)||typeof s.operations!=='object')return false;
 return Object.entries(s.operations).every(([id,r])=>/^(0|[1-9][0-9]*)$/.test(id)&&Object.hasOwn(fares,s.tiles[id])&&r&&Number.isInteger(r.price)&&r.price>=1&&r.price<=30&&Number.isSafeInteger(r.visits)&&r.visits>=0&&Number.isSafeInteger(r.revenue)&&r.revenue>=r.visits&&r.revenue<=30*r.visits);
}
