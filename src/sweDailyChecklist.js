// A daily plan is an immutable snapshot of assignments, not a live due queue.
// Progress and future recall dates can change without replacing today's work.
import {getDailyTasks,sprintForDate} from './sweIntegratedPlan.js';
import {buildDec24Resume,recalibratedDay,RESUME_DATE} from './sweRecalibration.js';
import {selectNewLeetCode} from './sweLeetCodeCurriculum.js';
import {prioritizeDueProblems} from './sweInterviewPriorities.js';
import {recalcProblem,leetCodeDueDate} from './leetcodeStudyModel.js';
import {MICRO_CONCEPTS,microLessonForDate,microDueLessons,microGrade,microLogSelfReview} from './sweMicroConcepts.js';
import {ENGINEERING_MICROS,engineeringDueLessons} from './sweEngineeringMicro.js';
import {reviewDue} from './sweStudyLogic.js';

const unique=(items,key)=>[...new Map(items.map(i=>[key(i),i])).values()];
const checked=(db,id)=>db.planChecks?.[id]===true;
export function recordsBeforeStudyDay(records={},date){
 return Object.fromEntries(Object.entries(records).map(([id,record])=>{
  const history=record?.history||[];
  if(!history.some(h=>h.date>=date))return [id,record];
  return [id,recalcProblem({...record,history:history.filter(h=>h.date<date)})];
 }));
}
function microRecordsBefore(db,date){
 const microRecords={...db.microRecords},skills={...db.skills};
 for(const lesson of [...MICRO_CONCEPTS,...ENGINEERING_MICROS]){
  const key=date+':'+lesson.id;
  const prior=db.microTodoSnapshots?.[key];
  if(prior&&Object.keys(prior).length){microRecords[lesson.id]=prior;continue;}
  const current=microRecords[lesson.id]||skills[lesson.sourceSkillId];
  if(!current?.lastReviewed||current.lastReviewed<date)continue;
  let old={};
  for(const h of (current.history||[]).filter(h=>h.date<date).sort((a,b)=>a.date.localeCompare(b.date))){
   if(h.activity==='self-review')old=microLogSelfReview(old,h.date);
   else if(['red','yellow','green','mock'].includes(h.grade))old=microGrade(old,h.grade,h.date);
  }
  microRecords[lesson.id]=old;
 }
 return {...db,microRecords,skills};
}
export function savedDailyPlan(db,date){
 const plan=db.dailyPlanSnapshots?.[date];
 return plan&&Array.isArray(plan.tasks)&&Array.isArray(plan.priority)&&(date<RESUME_DATE||plan.version>=2)?plan:null;
}
export function preserveDailyPlan(db,date,plan){
 if(savedDailyPlan(db,date))return db;
 return {...db,dailyPlanSnapshots:{...db.dailyPlanSnapshots,[date]:plan}};
}
export function isDailyTaskDone(task,db,date){
 if(Object.prototype.hasOwnProperty.call(db.planChecks||{},task.id))return db.planChecks[task.id]===true;
 return task.category==='leetcode'&&task.problemId!=null&&(!!db.problems?.[task.problemId]?.history?.some(h=>h.date===date&&['red','yellow','green','mock'].includes(h.grade))||(date===RESUME_DATE&&task.problemId===27&&task.reportedDone===true));
}
export function getChecklistTasks(plan,light=false){
 if(!light)return plan.tasks;
 // Light mode changes the expectation, NEVER the identity/order of cards.
 const chosen=plan.tasks.find(t=>!t.optional&&t.category==='leetcode')||plan.tasks.find(t=>!t.optional&&['dsa','review'].includes(t.category))||plan.tasks.find(t=>!t.optional);
 return plan.tasks.map(t=>({...t,optional:t.optional||t.id!==chosen?.id,minutes:t.id===chosen?.id?Math.min(t.minutes,15):t.minutes}));
}
// A recall uses the same single question slot as a new attempt. Never refill it.
export function singleQuestionPlan(plan,db,date,due=[]){
 if(date<RESUME_DATE)return plan;
 const tasks=plan.tasks;
 const candidates=tasks.filter(t=>t.category==='leetcode'&&t.problemId!=null);
 const rested=tasks.some(t=>t.type==='holiday'||t.id===date+':resume-rest')||new Date(date+'T12:00:00Z').getUTCDay()===0;
 const dueCard=p=>({id:date+':leet-due-'+p.id,type:'leet-due',problemId:p.id,category:'leetcode',minutes:25,label:'LeetCode #'+p.id+' '+p.title,detail:'Recall from memory; log your actual grade in the Dojo. This is the only question assigned to this day.',optional:false});
 let chosen=null;
 if(date===RESUME_DATE){
  chosen={...dueCard({id:27,title:'Remove Element'}),...(candidates.find(t=>String(t.problemId)==='27')||{}),optional:false,reportedDone:true};
 }else if(!rested){
  chosen=candidates.find(t=>isDailyTaskDone(t,db,date))||candidates.find(t=>!t.optional&&t.type!=='leet-due')||candidates.find(t=>!t.optional)||candidates[0]|| (due[0]?dueCard(due[0]):null);
 }
 const result=[];let placed=false,conceptRecall=false,optionalTech=false;
 for(const task of tasks){
  if(task.category==='leetcode'){
   if(chosen&&!placed){result.push(chosen);placed=true;}
   continue;
  }
  // No extra question hidden inside a concept or recall card.
  let next=task;
  if(task.problemId!=null)next={...next,problemId:undefined};
  if(task.type==='recall'&&task.detail?.includes('Optional LeetCode:'))next={...next,detail:task.detail.split('Optional LeetCode:')[0].trim()};
  if(task.type==='micro-review'){
   if(chosen||conceptRecall)continue;
   conceptRecall=true;
  }
  if(date===RESUME_DATE&&task.type==='recall')continue;
  if(task.optional&&['java','engineering','project'].includes(task.category)){
   if(optionalTech)continue;
   optionalTech=true;
  }
  result.push(next);
 }
 if(chosen&&!placed)result.unshift(chosen);
 const isRecall=chosen&&(date===RESUME_DATE||chosen.type==='leet-due'||plan.priority.some(p=>String(p.problemId)===String(chosen.problemId))||/^Re-(solve|attempt)/i.test(chosen.label));
 const priority=isRecall?[{problemId:chosen.problemId,title:due.find(p=>String(p.id)===String(chosen.problemId))?.title||plan.priority.find(p=>String(p.problemId)===String(chosen.problemId))?.title||(date===RESUME_DATE?'Remove Element':chosen.label),taskId:chosen.id,dueDate:leetCodeDueDate(recordsBeforeStudyDay(db.problems||{},date)[chosen.problemId])||null}]:[];
 return {...plan,version:2,tasks:result,priority};
}
export function buildStudyDayPlan({date,db,allProblems,sectionSkills=[],resumePlan=buildDec24Resume(db.resumeDec24Checks||db.planChecks||{})}){
 const saved=savedDailyPlan(db,date);if(saved)return saved;
 const legacy=db.dailyPlanSnapshots?.[date];
 if(legacy&&Array.isArray(legacy.tasks)&&Array.isArray(legacy.priority))return singleQuestionPlan(legacy,db,date,prioritizeDueProblems(allProblems,recordsBeforeStudyDay(db.problems||{},date),date));
 const sunday=new Date(date+'T12:00:00Z').getUTCDay()===0;
 const moved=resumePlan.history[date];
 const reset=resumePlan.days[date]||moved||recalibratedDay(date);
 const priorRecords=recordsBeforeStudyDay(db.problems||{},date);
 const due=prioritizeDueProblems(allProblems,priorRecords,date);
 const dueSkills=sectionSkills.filter(sk=>reviewDue(db.skills?.[sk.id],date));
 const first=sunday?null:selectNewLeetCode(date,allProblems,priorRecords);
 const base=getDailyTasks(date,{resumePlan,light:false,dueProblems:due,dueSkills,sprintOverride:db.sprintOverrides?.[sprintForDate(date).id],newProblem:first});
 // Recover previously checked recall cards and real same-day attempts from before
 // this update. They use fixed problem-specific IDs and keep their honest grades.
 const previouslyAssigned=allProblems.filter(p=>checked(db,date+':leet-due-'+p.id));
 const alreadyAttempted=due.filter(p=>db.problems?.[p.id]?.history?.some(h=>h.date===date));
 const retained=unique([...previouslyAssigned,...alreadyAttempted],p=>String(p.id));
 const assigned=moved?[]:unique([...retained,...due],p=>String(p.id)).slice(0,date>=RESUME_DATE?1:Math.max(3,retained.length));
 const tasks=[...base],priority=[];
 for(const [index,p] of assigned.entries()){
  let task=tasks.find(t=>t.category==='leetcode'&&String(t.problemId)===String(p.id));
  if(!task){
   task={id:date+':leet-due-'+p.id,type:'leet-due',problemId:p.id,category:'leetcode',minutes:25,
    label:'★ PRIORITY REATTEMPT · LeetCode #'+p.id+' '+p.title,
    detail:'Recall from memory. Log your actual grade and effort in the Dojo; completing this card does not assign another question.',
    optional:!!reset||sunday||index>=2};
   tasks.push(task);
  }
  priority.push({problemId:p.id,title:p.title,taskId:task.id,dueDate:leetCodeDueDate(priorRecords[p.id])||null});
 }
 if(!sunday&&!reset){
  const asOf=microRecordsBefore(db,date),todayMicro=microLessonForDate(date);
  const make=(pool,dueLessons)=>{
   const prior=pool.filter(l=>checked(db,date+':micro-review-'+l.id));
   return unique([...prior,...dueLessons.filter(l=>l.id!==todayMicro?.id)],l=>l.id).slice(0,Math.max(2,prior.length));
  };
  const lessons=unique([...make(MICRO_CONCEPTS,microDueLessons(asOf,date)),...make(ENGINEERING_MICROS,engineeringDueLessons(asOf,date))],l=>l.id);
  for(const l of lessons)tasks.push({id:date+':micro-review-'+l.id,type:'micro-review',microId:l.id,category:'review',minutes:8,label:'↻ Review '+l.title,detail:(l.family||'DSA')+' · Self-review only; tick when done.',optional:false});
 }
 return singleQuestionPlan({version:1,date,tasks:unique(tasks,t=>t.id),priority},db,date,due);
}
