export function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function dateAt(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)}
export function shiftDate(key,n){const date=dateAt(key);date.setDate(date.getDate()+n);return dateKey(date)}
export function weekStart(key){return shiftDate(key,-((dateAt(key).getDay()+6)%7))}
export function rangeDays(start,n){return Array.from({length:n},(_,i)=>shiftDate(start,i))}
export function weeklyTarget(n){return Math.max(1,Math.min(7,Math.round(Number(n)||1)))}
export function systemsFor(year,goalId){return (year?.intentionSystems||[]).filter(s=>s.goalId===goalId&&!s.archived)}
export function daysFor(year,systemId){
 return [...new Set((year?.intentionLogs||[]).filter(l=>l.systemId===systemId&&/^\d{4}-\d{2}-\d{2}$/.test(l.date)).map(l=>l.date))].sort()
}
export function toggleDay(year,systemId,day,today=dateKey()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day>today||dateKey(dateAt(day))!==day||!(year.intentionSystems||[]).some(s=>s.id===systemId&&!s.archived))return year;
 const logs=year.intentionLogs||[],exists=logs.some(l=>l.systemId===systemId&&l.date===day)
 return {...year,intentionLogs:exists?logs.filter(l=>!(l.systemId===systemId&&l.date===day)):[...logs,{systemId,date:day}]}
}
export function systemStats(year,s,today=dateKey()){
 const all=daysFor(year,s.id).filter(d=>d<=today),start=weekStart(today),target=weeklyTarget(s.target),done=all.filter(d=>d>=start).length;
 return {target,done,credit:Math.min(done,target),month:all.filter(d=>d.slice(0,7)===today.slice(0,7)).length,year:all.filter(d=>d.slice(0,4)===today.slice(0,4)).length,all,last7:rangeDays(shiftDate(today,-6),7).map(d=>({date:d,done:all.includes(d)})),today:all.includes(today)}
}
export function goalStats(year,goalId,today=dateKey()){
 const active=systemsFor(year,goalId),metrics=active.map(s=>systemStats(year,s,today));
 const historical=(year?.intentionSystems||[]).filter(s=>s.goalId===goalId);
 const days=historical.flatMap(s=>daysFor(year,s.id).filter(d=>d<=today));
 const target=metrics.reduce((a,s)=>a+s.target,0),credit=metrics.reduce((a,s)=>a+s.credit,0),done=metrics.reduce((a,s)=>a+s.done,0);
 return {active,metrics,target,credit,done,fraction:target?credit/target:0,year:days.filter(d=>d.slice(0,4)===today.slice(0,4)).length,month:days.filter(d=>d.slice(0,7)===today.slice(0,7)).length,days:new Set(days),last7:rangeDays(shiftDate(today,-6),7).map(d=>({date:d,count:days.filter(x=>x===d).length}))}
}
