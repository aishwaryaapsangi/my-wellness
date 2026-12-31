// A daily plan is an immutable snapshot of assignments, not a live due queue.
// Progress and future recall dates can change without replacing today's work.
import {getDailyTasks,sprintForDate} from './sweIntegratedPlan.js';
import {buildDec24Resume,recalibratedDay,RESUME_DATE} from './sweRecalibration.js';
import {selectNewLeetCode,isNewProblemEligible} from './sweLeetCodeCurriculum.js';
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
 return plan&&Array.isArray(plan.tasks)&&Array.isArray(plan.priority)&&(date<RESUME_DATE||plan.version>=3)?plan:null;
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
// A fixed first-attempt slot and a fixed active-recall slot; neither refills.
export function twoQuestionPlan(plan,db,date,due=[],allProblems=[],resumePlan=buildDec24Resume(db.resumeDec24Checks||db.planChecks||{})){
 if(date<RESUME_DATE)return plan;
 const tasks=plan.tasks,prior=recordsBeforeStudyDay(db.problems||{},date);
 const reserved=new Set((db.carryQueue||[]).filter(x=>x.scheduledDate>date&&x.originDate<=date&&x.task.category==='leetcode').map(x=>String(x.task.problemId)));
 const candidates=tasks.filter(t=>t.category==='leetcode'&&t.problemId!=null&&!reserved.has(String(t.problemId)));
 allProblems=allProblems.filter(p=>!reserved.has(String(p.id)));
 due=due.filter(p=>!reserved.has(String(p.id)));
 const rested=tasks.some(t=>t.type==='holiday'||t.id===date+':resume-rest')||new Date(date+'T12:00:00Z').getUTCDay()===0;
 const dayDiff=(d)=>Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(d+'T12:00:00Z'))/86400000);
 const problemFor=id=>allProblems.find(p=>String(p.id)===String(id));
 const recentCheck=id=>(Number(id)===27&&date>RESUME_DATE&&dayDiff(RESUME_DATE)<5)||Object.entries(db.dailyPlanSnapshots||{}).some(([d,p])=>dayDiff(d)>0&&dayDiff(d)<5&&p.tasks?.some(t=>String(t.problemId)===String(id)&&isDailyTaskDone(t,db,d)));
 const known=t=>t.type==='leet-due'||t.slot==='recall'||/^Re-(solve|attempt)/i.test(t.label)||problemFor(t.problemId)?.prior||prior[t.problemId]?.history?.length||prior[t.problemId]?.lastReviewed;
 const eligible=p=>p&&isNewProblemEligible(p,date,prior);
 const recallCard=p=>({id:date+':leet-due-'+p.id,type:'leet-due',problemId:p.id,category:'leetcode',minutes:20,label:'Active recall · LeetCode #'+p.id+' '+p.title,detail:'Recall from memory in a blank editor. Log the actual grade and effort in the Dojo; this recall does not get replaced when finished.',optional:false,slot:'recall'});
 const newCard=p=>({id:date+':fresh-leetcode',type:'fresh-leetcode',problemId:p.id,category:'leetcode',minutes:25,label:'New · LeetCode #'+p.id+' '+p.title,detail:'First independent attempt. Trace, test edge cases and record your actual grade in Dojo. No second new problem today.',optional:false,slot:'new'});
 let recall=null,fresh=null;
 if(!rested){
  if(date===RESUME_DATE){
   recall={...recallCard({id:27,title:'Remove Element'}),...(candidates.find(t=>Number(t.problemId)===27)||{}),slot:'recall',optional:false,reportedDone:true};
  }else{
   const existing=candidates.find(t=>known(t)&&isDailyTaskDone(t,db,date));
   const dueProblem=due.find(p=>!recentCheck(p.id));
   const planned=candidates.find(t=>known(t)&&!recentCheck(t.problemId)&&!prior[t.problemId]?.history?.length&&!prior[t.problemId]?.lastReviewed);
   const unlogged=allProblems.find(p=>p.prior&&!recentCheck(p.id)&&!prior[p.id]?.history?.length&&!prior[p.id]?.lastReviewed);
   recall=existing|| (dueProblem?(candidates.find(t=>String(t.problemId)===String(dueProblem.id))||recallCard(dueProblem)):planned|| (unlogged?recallCard(unlogged):null));
   if(recall)recall={...recall,slot:'recall',optional:false,minutes:Math.min(20,recall.minutes),label:recall.type==='leet-due'?recall.label:'Active recall · '+recall.label};
  }
  const different=id=>String(id)!==String(recall?.problemId);
  // Preserve a previously assigned first attempt or an actual same-day solve.
  const savedNew=candidates.find(t=>different(t.problemId)&&!known(t)&&isDailyTaskDone(t,db,date))||candidates.find(t=>different(t.problemId)&&!known(t)&&eligible(problemFor(t.problemId)));
  const solvedNew=allProblems.find(p=>different(p.id)&&eligible(p)&&db.problems?.[p.id]?.history?.some(h=>h.date===date));
  // Use the next scheduled eligible new problem from the resumed curriculum,
  // then the gated foundational selector. Prior topics are not called new.
  const upcoming=Object.entries(resumePlan.days||{}).filter(([d])=>d>=date).flatMap(([,d])=>d.tasks).filter(t=>t.category==='leetcode'&&!t.optional).map(t=>problemFor(t.problemId)).find(p=>eligible(p)&&different(p.id));
  const fallback=solvedNew||upcoming||selectNewLeetCode(date,allProblems,prior,recall?[recall.problemId]:[],true);
  fresh=savedNew?{...savedNew,slot:'new',optional:false,minutes:Math.min(25,savedNew.minutes),label:savedNew.type==='fresh-leetcode'?savedNew.label:'New · '+savedNew.label}:fallback?newCard(fallback):null;
 }
 const result=[];let placed=false,conceptRecall=false,optionalTech=false;
 for(const task of tasks){
  if(task.category==='leetcode'){
   if(!placed){if(recall)result.push(recall);if(fresh)result.push(fresh);placed=true;}
   continue;
  }
  let next=task;
  if(task.problemId!=null)next={...next,problemId:undefined};
  if(task.type==='recall'&&task.detail?.includes('Optional LeetCode:'))next={...next,detail:task.detail.split('Optional LeetCode:')[0].trim()};
  if(task.type==='micro-review'){
   if(recall||conceptRecall)continue;
   conceptRecall=true;
  }
  if(date===RESUME_DATE&&task.type==='recall')continue;
  if(task.optional&&['java','engineering','project'].includes(task.category)){
   if(optionalTech)continue;
   optionalTech=true;
  }
  result.push(next);
 }
 if(!placed)result.unshift(...[recall,fresh].filter(Boolean));
 const priority=recall?[{problemId:recall.problemId,title:problemFor(recall.problemId)?.title||plan.priority.find(p=>String(p.problemId)===String(recall.problemId))?.title||(date===RESUME_DATE?'Remove Element':recall.label),taskId:recall.id,dueDate:leetCodeDueDate(prior[recall.problemId])||null}]:[];
 return {...plan,version:3,tasks:result,priority};
}
export function buildStudyDayPlan({date,db,allProblems,sectionSkills=[],resumePlan=buildDec24Resume(db.resumeDec24Checks||db.planChecks||{})}){
 const saved=savedDailyPlan(db,date);if(saved)return saved;
 const legacy=db.dailyPlanSnapshots?.[date];
 if(legacy&&Array.isArray(legacy.tasks)&&Array.isArray(legacy.priority))return twoQuestionPlan(legacy,db,date,prioritizeDueProblems(allProblems,recordsBeforeStudyDay(db.problems||{},date),date),allProblems,resumePlan);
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
 return twoQuestionPlan({version:1,date,tasks:unique(tasks,t=>t.id),priority},db,date,due,allProblems,resumePlan);
}

