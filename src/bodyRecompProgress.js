import {RECOMP_START,RECOMP_END,RECOMP_EXERCISES,buildRecompDay,exercisesForSession} from './bodyRecompData.js';
const numeric=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v))?Number(v):null;
const round=v=>Math.round(v*100)/100;
const validReps=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>numeric(x)!==null&&Number(x)>=0);
const upper=ex=>ex.session?.startsWith('Upper')??false;
const restFor=ex=>ex.metric==='seconds'||/chair|twist|rotary|deadbug/.test(ex.id)?'60–90 sec':upper(ex)?'90–120 sec':/leg-press|rdl|split-squat|thrust/.test(ex.id)?'120–150 sec':'90 sec';
export const STARTER_TRIALS=Object.fromEntries(RECOMP_EXERCISES.map(e=>[e.id,{weight:e.startingWeight,unit:e.unit}]));
export const weightUnit=ex=>ex.unit||'lb';
export const defaultIncrement=ex=>ex.manualLoad?0:weightUnit(ex).includes('per dumbbell')?2.5:5;
export const incrementFor=(ex,fitness={})=>Math.max(0,numeric(fitness.increments?.[ex.id])??defaultIncrement(ex));
const planReps=(ex,v)=>Array.from({length:ex.sets},(_,i)=>v[i]??ex.low);
const prescribedSets=(ex,date)=>exercisesForSession(buildRecompDay(date)?.session).find(e=>e.id===ex.id)?.sets??ex.sets;
function completeRecord(ex,date,record){
 if(!record||numeric(record.weight)===null||Number(record.weight)<0||!validReps(record.reps,prescribedSets(ex,date)))return null;
 return {date,weight:Number(record.weight),reps:record.reps.map(Number),rir:numeric(record.rir),pain:record.pain!=='no',form:record.form==='yes'};
}
export function lastActual(ex,date,fitness={}){
 const dates=Object.keys(fitness.logs||{}).filter(d=>d>=RECOMP_START&&d<date&&fitness.logs[d]?.[ex.id]).sort().reverse();
 for(const d of dates){const log=completeRecord(ex,d,fitness.logs[d][ex.id]);if(log)return log;}
 return null;
}
function afterActual(ex,log,fitness){
 const weight=log.weight,reps=log.reps;
 const base={sourceDate:log.date,calibration:false,source:'actual',rest:restFor(ex),sets:ex.sets,increment:incrementFor(ex,fitness),unit:weightUnit(ex),trial:false,increase:false};
 const next=planReps(ex,reps.map(v=>Math.min(ex.high,Math.max(0,v))));
 if(log.pain||!log.form)return {...base,weight,reps:next,reason:'Pain or unconfirmed technique: do not increase. Stop if pain persists and seek guidance.'};
 if(log.rir===null||log.rir<2)return {...base,weight,reps:next,reason:'Repeat the comfortable load; no increase without confirmed reps in reserve.'};
 if(reps.every(v=>v>=ex.high)){
  if(ex.manualLoad||base.increment===0||ex.metric==='seconds')return {...base,weight,reps:Array(ex.sets).fill(ex.high),reason:'Top targets reached. Maintain this skill with control; no automatic added load. Adjust manually only when appropriate.'};
  // Do not jump from fewer sets to more sets AND a heavier load.
  if(reps.length<ex.sets)return {...base,weight,reps:next,reason:'Same load while adding the extra scheduled set.'};
  return {...base,weight:round(weight+base.increment),reps:Array(ex.sets).fill(ex.low),increase:true,reason:'Top reps completed with good technique and at least two reps left. Try the smallest increment only if recovered.'};
 }
 const first=next.findIndex(x=>x<ex.high);if(first!==-1)next[first]=Math.min(ex.high,next[first]+(ex.metric==='seconds'?5:1));
 return {...base,weight,reps:next,reason:'Same resistance; try one controlled rep (or five seconds for a hold) when comfortable.'};
}
export function getPrescription(ex,date,fitness={}){
 const saved=numeric(fitness.baselines?.[ex.id]);
 const starting=numeric(ex.startingWeight);
 const initial=saved??starting??null;
 let state={sets:ex.sets,reps:Array(ex.sets).fill(ex.initialReps??ex.low),weight:initial,unit:weightUnit(ex),sourceDate:null,source:saved!==null?'personal baseline':ex.reported?'reported baseline':initial===null?'unmeasured':'draft starting trial',calibration:initial===null,increase:false,trial:saved===null&&!ex.reported&&initial!==null,increment:incrementFor(ex,fitness),rest:restFor(ex),reason:initial===null?'Enter your comfortable machine setting.':saved!==null||ex.reported?'Based on your saved/reported baseline.':'Editable first-session trial, not a measured maximum.'};
 const dates=[...new Set([...Object.keys(fitness.planOverrides||{}),...Object.keys(fitness.logs||{}),date])].filter(d=>d>=RECOMP_START&&d<=date&&d<=RECOMP_END).sort();
 for(const key of dates){
  const p=fitness.planOverrides?.[key]?.[ex.id]||{};
  const weight=numeric(p.weight);
  if(weight!==null&&weight>=0)state={...state,weight,sourceDate:key,source:'plan edit',calibration:false,trial:false,increase:false,reason:'Using your edited load from '+key+'.'};
  if(validReps(p.reps,prescribedSets(ex,key)))state={...state,reps:planReps(ex,p.reps.map(Number)),sourceDate:key,source:'rep-plan edit',reason:'Using your edited set targets.'};
  if(key===date)break;
  const record=completeRecord(ex,key,fitness.logs?.[key]?.[ex.id]);if(record)state=afterActual(ex,record,fitness);
 }
 return state;
}
export function getCardioPrescription(date,fitness={},mode='Treadmill'){
 return mode==='StairMaster'?{mode,minutes:'',level:'',trial:true,note:'Optional comfortable movement; no required duration or intensity.'}:{mode,minutes:'',speed:'',incline:'',trial:true,note:'Optional comfortable walk. Record what you actually did, not a required setting.'};
}
export function nextMatchingDates(ex,date,buildDay,until,count=3){
 const out=[];let time=Date.parse(date+'T12:00:00Z'),end=Date.parse(until+'T12:00:00Z');
 while((time+=86400000)<=end&&out.length<count){const key=new Date(time).toISOString().slice(0,10);if(exercisesForSession(buildDay(key)?.session).some(e=>e.id===ex.id))out.push(key);}
 return out;
}
