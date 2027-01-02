export const YEAR_START='2027-01-01', YEAR_END='2027-12-31', YEAR_DAYS=365;
export function dateKey(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function dateAt(key){const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)}
export function shiftDate(key,n){const date=dateAt(key);date.setDate(date.getDate()+n);return dateKey(date)}
export function weekStart(key){return shiftDate(key,-((dateAt(key).getDay()+6)%7))}
export function rangeDays(start,n){return Array.from({length:n},(_,i)=>shiftDate(start,i))}
export function validDate(key){return typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&dateKey(dateAt(key))===key}
export function inYear(key){return validDate(key)&&key>=YEAR_START&&key<=YEAR_END}
export const clampYearDate=key=>!validDate(key)||key<YEAR_START?YEAR_START:key>YEAR_END?YEAR_END:key;
export function weeklyTarget(n){return Math.max(1,Math.min(7,Math.round(Number(n)||1)))}
export const DAY_LABELS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const normalizedDays=days=>[...new Set((Array.isArray(days)?days:[]).filter(d=>Number.isInteger(d)&&d>=0&&d<=6))].sort((a,b)=>a-b);
export function scheduleFor(s={}){
 const frequency=['once','weekly','weekdays'].includes(s.frequency)?s.frequency:'weekly';
 const start=inYear(s.startDate)?s.startDate:YEAR_START;
 const end=s.archived&&inYear(s.archivedOn)?s.archivedOn:YEAR_END;
 return {frequency,start,end,target:weeklyTarget(s.target||3),weekdays:normalizedDays(s.weekdays)};
}
export function frequencyLabel(s){
 const x=scheduleFor(s);
 return x.frequency==='once'?'One time · N/A':x.frequency==='weekdays'?(x.weekdays.length===7?'Every day':x.weekdays.map(d=>DAY_LABELS[d]).join(', ')||'Choose days'):`${x.target} day${x.target===1?'':'s'} / week`;
}
export function systemGoalIds(s={}){return [...new Set([s.goalId,...(Array.isArray(s.goalIds)?s.goalIds:[])].filter(x=>typeof x==='string'&&x))]}
export const systemBelongsTo=(s,goalId)=>systemGoalIds(s).includes(goalId);
export function systemsFor(year,goalId){return (year?.intentionSystems||[]).filter(s=>systemBelongsTo(s,goalId)&&!s.archived)}
export function daysFor(year,systemId){
 return [...new Set((year?.intentionLogs||[]).filter(l=>l.systemId===systemId&&validDate(l.date)).map(l=>l.date))].sort()
}
function eligibleDay(s,day){
 const x=scheduleFor(s);
 return inYear(day)&&day>=x.start&&day<=x.end&&(x.frequency!=='weekdays'||x.weekdays.includes(dateAt(day).getDay()));
}
export function canLogDay(year,s,day,today=dateKey()){
 if(!s||s.archived||!inYear(day)||day>today)return false;
 const logged=daysFor(year,s.id).filter(d=>inYear(d)&&d<=today);
 if(logged.includes(day))return true; // always allow correcting an existing date
 return eligibleDay(s,day)&&(scheduleFor(s).frequency!=='once'||!logged.some(d=>eligibleDay(s,d)));
}
export function toggleDay(year,systemId,day,today=dateKey()){
 const s=(year?.intentionSystems||[]).find(s=>s.id===systemId);
 if(!canLogDay(year,s,day,today))return year;
 const logs=year.intentionLogs||[],exists=logs.some(l=>l.systemId===systemId&&l.date===day);
 return {...year,intentionLogs:exists?logs.filter(l=>!(l.systemId===systemId&&l.date===day)):[...logs,{systemId,date:day}]}
}
export function systemStats(year,s,today=dateKey()){
 const x=scheduleFor(s),all=daysFor(year,s.id).filter(d=>inYear(d)&&d<=today),valid=all.filter(d=>eligibleDay(s,d)),eligible=new Set(valid);
 let target=0,credit=0;
 if(x.start<=x.end){
  if(x.frequency==='once'){target=1;credit=valid.length?1:0}
  else if(x.frequency==='weekdays'){
   for(let d=x.start;d<=x.end;d=shiftDate(d,1))if(x.weekdays.includes(dateAt(d).getDay())){target++;if(eligible.has(d))credit++}
  }else{
   // Calendar weeks are Monday–Sunday. Partial weeks cannot require more days than actually exist.
   for(let w=weekStart(x.start);w<=x.end;w=shiftDate(w,7)){
    const ds=rangeDays(w,7).filter(d=>d>=x.start&&d<=x.end),planned=Math.min(x.target,ds.length);
    target+=planned;credit+=Math.min(planned,ds.filter(d=>eligible.has(d)).length);
   }
  }
 }
 const week=weekStart(clampYearDate(today)),weekDone=valid.filter(d=>d>=week&&d<=shiftDate(week,6)).length;
 const onceDone=x.frequency==='once'&&credit>0,completionDate=onceDone?valid[0]:null;
 return {target,credit,fraction:target?credit/target:0,done:all.length,month:all.filter(d=>d.slice(0,7)===today.slice(0,7)).length,year:all.length,all,
 last7:rangeDays(shiftDate(clampYearDate(today),-6),7).map(d=>({date:d,done:all.includes(d)})),today:all.includes(today),weekDone,onceDone,completionDate,frequency:x.frequency,canLogToday:canLogDay(year,s,today,today)};
}
export function goalStats(year,goalId,today=dateKey()){
 const active=systemsFor(year,goalId),historical=(year?.intentionSystems||[]).filter(s=>systemBelongsTo(s,goalId)),metrics=historical.filter(s=>!s.archived||inYear(s.archivedOn)).map(s=>systemStats(year,s,today));
 const days=historical.flatMap(s=>daysFor(year,s.id).filter(d=>inYear(d)&&d<=today));
 const target=metrics.reduce((a,s)=>a+s.target,0),credit=metrics.reduce((a,s)=>a+s.credit,0);
 return {active,metrics,target,credit,done:days.length,fraction:target?credit/target:0,year:days.length,month:days.filter(d=>d.slice(0,7)===today.slice(0,7)).length,days:new Set(days),last7:rangeDays(shiftDate(clampYearDate(today),-6),7).map(d=>({date:d,count:days.filter(x=>x===d).length}))}
}
export function yearStats(year,goals,today=dateKey()){
 const ids=new Set((goals||[]).map(g=>g.id)),systems=[...new Map((year?.intentionSystems||[]).filter(s=>systemGoalIds(s).some(id=>ids.has(id))).map(s=>[s.id,s])).values()];
 const m=systems.filter(s=>!s.archived||inYear(s.archivedOn)).map(s=>systemStats(year,s,today));
 const target=m.reduce((n,s)=>n+s.target,0),credit=m.reduce((n,s)=>n+s.credit,0);
 const done=systems.reduce((n,s)=>n+daysFor(year,s.id).filter(d=>inYear(d)&&d<=today).length,0);
 return {target,credit,fraction:target?credit/target:0,done,daysElapsed:today<YEAR_START?0:rangeDays(YEAR_START,YEAR_DAYS).filter(d=>d<=today).length}
}
export const percent=fraction=>Math.round(Math.max(0,Math.min(1,fraction||0))*10000)/100;
