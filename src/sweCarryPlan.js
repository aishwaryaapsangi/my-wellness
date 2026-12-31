import {buildStudyDayPlan,savedDailyPlan,preserveDailyPlan,isDailyTaskDone} from './sweDailyChecklist.js';
import {addStudyDays} from './sweStudyLogic.js';

export const carryLimit=db=>Math.max(20,Math.min(180,Number(db.carryLimit)||75));
export const carryStatus=(entry,db,today)=>{
 if(!entry.scheduledDate)return 'Waiting';
 if(isDailyTaskDone(entry.assignedTask,db,entry.scheduledDate))return 'Done';
 return entry.scheduledDate<today?'Missed again':'Scheduled';
};
export function markDeferred(plan,db,date){
 const deferred=(db.carryQueue||[]).filter(x=>x.originDate===date||(x.previousAssignments||[]).some(a=>a.date===date));
 const tasks=plan.tasks.map(t=>{
  const item=deferred.find(x=>x.originDate===date&&x.task.id===t.id||(x.previousAssignments||[]).some(a=>a.date===date&&a.taskId===t.id));
  return item?{...t,optional:true,deferred:true,deferredTo:item.scheduledDate,carryId:item.id}:t;
 });
 return {...plan,tasks,priority:plan.priority.filter(p=>!tasks.find(t=>t.id===p.taskId)?.deferred)};
}
const essential=tasks=>tasks.filter(t=>!t.optional).reduce((s,t)=>s+Number(t.minutes||0),0);
const same=(a,b)=>String(a)===String(b);
const slotOf=t=>t.category==='leetcode'?(t.slot||(t.type==='leet-due'||/recall|re-attempt|re-solve/i.test(t.label)?'recall':'new')):null;
export function fitCarry(plan,entry,date,limit){
 const tasks=plan.tasks;
 if(tasks.some(t=>t.type==='holiday'||t.id===date+':resume-rest'))return null;
 const slot=slotOf(entry.task);
 const carry={...entry.task,id:date+':carry-'+entry.id,optional:false,reportedDone:false,carriedFrom:entry.originDate,carryId:entry.id,slot:slot||entry.task.slot};
 const existing=slot?tasks.find(t=>slotOf(t)===slot&&!t.optional):null;
 if(slot&&tasks.some(t=>t.category==='leetcode'&&same(t.problemId,carry.problemId)&&t.id!==existing?.id))return null;
 if(!slot&&tasks.some(t=>t.microId&&t.microId===carry.microId||t.engineeringMicroId&&t.engineeringMicroId===carry.engineeringMicroId))return null;
 const next=existing?tasks.map(t=>t.id===existing.id?carry:t):[...tasks,carry];
 // Never make an already busy day busier. Non-coding work fits only in spare time.
 if(essential(next)>Math.max(limit,essential(tasks))||(!existing&&essential(next)>limit))return null;
 if(next.filter(t=>slotOf(t)==='new'&&!t.optional).length>1||next.filter(t=>slotOf(t)==='recall'&&!t.optional).length>1)return null;
 let priority=plan.priority.filter(p=>p.taskId!==existing?.id);
 if(slot==='recall')priority=[{problemId:carry.problemId,title:carry.label.replace(/^.*?LeetCode #\d+ /i,''),taskId:carry.id,dueDate:entry.originDate}];
 return {...plan,version:Math.max(3,plan.version||0),tasks:next,priority,carriedAssignment:entry.id};
}
export function scheduleCarry(db,entry,{today,allProblems,sectionSkills=[],resumePlan,from=addStudyDays(today,1)}){
 const queue=(db.carryQueue||[]).filter(x=>x.id!==entry.id);
 const pending={...entry,scheduledDate:null,assignedTask:null};
 const first=from>today?from:addStudyDays(today,1);
 for(let i=0;i<45;i++){
  const date=addStudyDays(first,i),day=new Date(date+'T12:00:00Z').getUTCDay();
  if(day===0||date.endsWith('-12-25')||date.endsWith('-01-01')||db.lightDays?.[date]||savedDailyPlan(db,date)||queue.some(x=>x.scheduledDate===date))continue;
  const plan=buildStudyDayPlan({date,db,allProblems,sectionSkills,resumePlan});
  const fit=fitCarry(plan,pending,date,carryLimit(db));
  if(!fit)continue;
  const assignedTask=fit.tasks.find(t=>t.carryId===entry.id);
  return {...preserveDailyPlan(db,date,fit),carryQueue:[...queue,{...pending,scheduledDate:date,assignedTask}]};
 }
 return {...db,carryQueue:[...queue,pending]};
}
export function deferTask(db,task,originDate,options){
 if(task.deferred||isDailyTaskDone(task,db,originDate)||originDate>options.today)return db;
 const existing=(db.carryQueue||[]).find(x=>x.id===task.carryId);
 if(existing){
  if(carryStatus(existing,db,options.today)==='Done')return db;
  return scheduleCarry(db,{...existing,previousAssignments:[...(existing.previousAssignments||[]),{date:originDate,taskId:task.id}]},options);
 }
 if((db.carryQueue||[]).some(x=>x.originDate===originDate&&x.task.id===task.id))return db;
 const duplicate=task.category==='leetcode'&&(db.carryQueue||[]).find(x=>carryStatus(x,db,options.today)!=='Done'&&x.task.category==='leetcode'&&slotOf(x.task)===slotOf(task)&&same(x.task.problemId,task.problemId));
 if(duplicate)return {...db,carryQueue:db.carryQueue.map(x=>x.id===duplicate.id?{...x,previousAssignments:[...(x.previousAssignments||[]),{date:originDate,taskId:task.id}]}:x)};
 return scheduleCarry(db,{id:originDate+'-'+task.id.replace(/[^a-zA-Z0-9_-]/g,'-'),originDate,task:{...task},previousAssignments:[]},options);
}
export function retryWaiting(db,entry,options){
 if(carryStatus(entry,db,options.today)==='Missed again')return deferTask(db,entry.assignedTask,entry.scheduledDate,options);
 if(!entry.scheduledDate)return scheduleCarry(db,entry,options);
 return db;
}

export function canReleaseCarry(entry,db,today){
 if(!entry.scheduledDate)return true;
 if(entry.scheduledDate<=today)return false;
 const plan=savedDailyPlan(db,entry.scheduledDate);
 return plan?.carriedAssignment===entry.id&&plan.tasks.every(t=>!Object.prototype.hasOwnProperty.call(db.planChecks||{},t.id)&&!isDailyTaskDone(t,db,entry.scheduledDate));
}
export function releaseCarry(db,entry,today){
 if(!canReleaseCarry(entry,db,today))return db;
 const snapshots={...(db.dailyPlanSnapshots||{})};
 if(entry.scheduledDate)delete snapshots[entry.scheduledDate];
 return {...db,dailyPlanSnapshots:snapshots,carryQueue:(db.carryQueue||[]).filter(x=>x.id!==entry.id)};
}
export function moveScheduledCarry(db,entry,options){
 if(!canReleaseCarry(entry,db,options.today))return db;
 return scheduleCarry(releaseCarry(db,entry,options.today),entry,options);
}
