// Reports use operating totals; purchases remain in the separate construction line.
export function closeDay(s){
 const report={income:s.dailyIncome,expense:s.dailyExpense};
 s.report=report;
 (s.ledger??=[]).push({day:Math.floor(s.tick/1800),...report});
 if(s.ledger.length>7)s.ledger.shift();
 s.dailyIncome=0;s.dailyExpense=0;
}
export function validLedger(s){
 if(s.ledger===undefined)return true;
 return Array.isArray(s.ledger)&&s.ledger.length<=7&&s.ledger.every((r,i,all)=>r&&Number.isSafeInteger(r.day)&&r.day>=1&&r.day<=Math.floor(s.tick/1800)&&(!i||all[i-1].day+1===r.day)&&['income','expense'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0));
}
export function paintLedger(node,history){
 const title=document.createElement('h3');title.textContent='Operating history';node.append(title);
 if(!history?.length){const p=document.createElement('p');p.textContent='Your first report appears at the end of a park day.';node.append(p);return;}
 const max=Math.max(1,...history.flatMap(r=>[r.income,r.expense]));
 const table=document.createElement('table');table.className='ledger-table';table.innerHTML='<thead><tr><th>Day</th><th>Sales</th><th>Upkeep</th><th>Net</th></tr></thead>';const body=table.createTBody();
 for(const r of history){const row=body.insertRow();row.insertCell().textContent=r.day;
 for(const [k,cls] of [['income','sales'],['expense','upkeep']]){const cell=row.insertCell(),bar=document.createElement('i');cell.textContent='$'+r[k].toLocaleString();bar.className=cls;bar.style.width=(100*r[k]/max)+'%';cell.append(bar);}
 const net=r.income-r.expense,cell=row.insertCell();cell.textContent=(net<0?'−$':'+$')+Math.abs(net).toLocaleString();cell.className=net<0?'loss':'profit';}
 node.append(table);
}
