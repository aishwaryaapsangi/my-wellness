import {isDateKey} from './lifeJournalModel.js';
const periodKey=(date,period)=>{
 if(period==='year')return date.slice(0,4);
 if(period==='month')return date.slice(0,7);
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);
};
export function systemProgress(system,logs,date){
 const period=periodKey(date,system.period);
 const entries=logs.filter(l=>l.systemId===system.id&&isDateKey(l.date)&&periodKey(l.date,system.period)===period&&l.date<=date);
 const total=entries.reduce((n,l)=>n+Math.max(0,Number(l.amount)||0),0);
 return {total,entries,ratio:Math.min(1,total/Math.max(.01,Number(system.target)||1))};
}
