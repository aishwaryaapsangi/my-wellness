import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStudyDayPlan,preserveDailyPlan,getChecklistTasks,isDailyTaskDone} from '../src/sweDailyChecklist.js';
import {logProblemAttempt,isLeetCodeDue,filterLeetCodeProblems} from '../src/leetcodeStudyModel.js';
import {MICRO_CONCEPTS,microGrade,microLogSelfReview} from '../src/sweMicroConcepts.js';
import {planProgress,sprintForDate} from '../src/sweIntegratedPlan.js';
const date='2026-12-24';
const bank=[
 {id:27,title:'Remove Element',difficulty:'Easy',prior:true,pattern:'Two Pointers'},
 {id:283,title:'Move Zeroes',difficulty:'Easy',pattern:'Two Pointers'},
 {id:66,title:'Plus One',difficulty:'Easy',pattern:'Arrays'},
 {id:217,title:'Contains Duplicate',difficulty:'Easy',pattern:'HashSet'},
 {id:1389,title:'Create Target Array',difficulty:'Easy',pattern:'ArrayList',prior:true},
 {id:1,title:'Two Sum',difficulty:'Easy',pattern:'HashMap'},
 {id:242,title:'Valid Anagram',difficulty:'Easy',pattern:'HashMap'}
];
const initial=()=>({resumeDec24Checks:{},planChecks:{},problems:Object.fromEntries(bank.slice(0,4).map((p,i)=>[p.id,logProblemAttempt({},i===0?'red':'yellow','2026-12-10','','','old-'+p.id,i===0?'struggled':'normal')]))});
const build=(db,day=date,allProblems=bank)=>buildStudyDayPlan({date:day,db,allProblems});
const ids=p=>p.tasks.map(t=>t.id);
test('Remove Element stays on the same day after a checkbox and a logged solve; no replacement',()=>{
 const db=initial(),before=build(db);
 const assigned=before.tasks.find(t=>t.problemId===27);
 assert.ok(assigned,'Remove Element assigned');
 assert.equal(before.priority.length,1);
 assert.deepEqual(before.tasks.filter(t=>t.category==='leetcode').map(t=>t.problemId),[27,1]);
 assert.deepEqual(before.tasks.filter(t=>t.category==='leetcode').map(t=>t.slot),['recall','new']);
 assert.ok(isDailyTaskDone(assigned,db,date),'reported completion without a manufactured grade');
 const frozen=preserveDailyPlan(db,date,before);
 const checked={...frozen,planChecks:{[assigned.id]:true}};
 assert.deepEqual(ids(build(checked)),ids(before));
 assert.ok(isDailyTaskDone(assigned,checked,date));
 const solved={...checked,problems:{...checked.problems,27:logProblemAttempt(checked.problems[27],'green',date,'solution','','today-27')}};
 assert.equal(isLeetCodeDue(solved.problems[27],date),false);
 const after=build(JSON.parse(JSON.stringify(solved)));
 assert.deepEqual(after,before);
 assert.deepEqual(after.priority.map(p=>p.problemId),before.priority.map(p=>p.problemId));
 assert.equal(after.tasks.some(t=>t.problemId===217),before.tasks.some(t=>t.problemId===217));
 assert.ok(isDailyTaskDone(assigned,{...solved,planChecks:{}},date));
 assert.equal(isDailyTaskDone(assigned,solved,'2026-12-25'),true,'explicit dated check retained');
 const stats=planProgress(solved.planChecks,sprintForDate(date),{},day=>day===date?{fixedTasks:getChecklistTasks(after),isDone:t=>isDailyTaskDone(t,solved,day)}:{});
 assert.ok(stats.total>0);
});
test('migration reconstructs a same-day recall that vanished before snapshot feature existed',()=>{
 const db=initial(),before=build(db);
 const prior=before.priority.find(p=>p.problemId===27);
 assert.ok(prior);
 const solved={...db,problems:{...db.problems,27:logProblemAttempt(db.problems[27],'green',date,'solution','','today-27')}};
 const recovered=build(solved);
 assert.ok(recovered.priority.some(p=>p.problemId===27));
 assert.ok(recovered.tasks.some(t=>t.problemId===27&&isDailyTaskDone(t,solved,date)));
 assert.deepEqual(new Set(recovered.priority.map(x=>x.problemId)),new Set(before.priority.map(x=>x.problemId)));
});
test('a new first attempt and micro recall do not disappear or add new tasks after saving',()=>{
 const day='2026-12-16';
 const allProblems=[{id:206,title:'Reverse Linked List',difficulty:'Easy'},{id:21,title:'Merge Two Sorted Lists',difficulty:'Easy'},{id:20,title:'Valid Parentheses',difficulty:'Easy'}];
 const microRecords=Object.fromEntries(MICRO_CONCEPTS.slice(0,5).map(l=>[l.id,microGrade({},'red','2026-12-12')]));
 let db={resumeDec24Checks:{},planChecks:{},problems:{},microRecords};
 const before=build(db,day,allProblems),lc=before.tasks.find(t=>t.type==='fresh-leetcode'),micro=before.tasks.find(t=>t.type==='micro-review');
 assert.ok(lc);assert.ok(micro);
 db=preserveDailyPlan(db,day,before);
 db={...db,planChecks:{[micro.id]:true},problems:{[lc.problemId]:logProblemAttempt({},'green',day,'code','','first')},microRecords:{...microRecords,[micro.microId]:microLogSelfReview(microRecords[micro.microId],day)}};
 const after=build(db,day,allProblems);
 assert.deepEqual(ids(after),ids(before));assert.ok(isDailyTaskDone(lc,db,day));assert.ok(isDailyTaskDone(micro,db,day));
 assert.deepEqual(getChecklistTasks(after,true).map(t=>t.id),ids(before));
});
test('Dojo today filter retains completed cards while the live recall backlog advances',()=>{
 const db=initial(),before=build(db),assignedIds=before.tasks.filter(t=>t.category==='leetcode').map(t=>t.problemId);
 const solved={...db.problems,27:logProblemAttempt(db.problems[27],'green',date,'code','','today')};
 const a=filterLeetCodeProblems(bank,db.problems,{status:'due',today:date,assignedIds});
 const b=filterLeetCodeProblems(bank,solved,{status:'due',today:date,assignedIds});
 assert.deepEqual(a.map(p=>p.id),b.map(p=>p.id));
 assert.ok(b.some(p=>p.id===27));
 assert.ok(!filterLeetCodeProblems(bank,solved,{status:'backlog',today:date}).some(p=>p.id===27));
});

test('legacy multi-question snapshots migrate without losing checks, attempts or other required work',()=>{
 const db=initial(),old={version:1,date,tasks:[
 {id:date+':recal',category:'leetcode',problemId:1389,label:'Create Target Array',minutes:20},
 {id:date+':leet-due-27',category:'leetcode',problemId:27,label:'LeetCode #27 Remove Element',minutes:25,optional:true},
 {id:date+':leet-due-66',category:'leetcode',problemId:66,label:'Plus One',minutes:25,optional:true},
 {id:date+':concept',category:'dsa',label:'HashSet',minutes:8},
 {id:date+':resume-screenscore',category:'project',label:'ScreenScore',minutes:20}
 ],priority:[{problemId:27,title:'Remove Element',taskId:date+':leet-due-27'},{problemId:66,title:'Plus One',taskId:date+':leet-due-66'}]};
 const prior={...db,dailyPlanSnapshots:{[date]:old},planChecks:{[date+':leet-due-27']:true,[date+':leet-due-66']:true}};
 const next=build(prior),saved=preserveDailyPlan(prior,date,next);
 assert.equal(next.version,3);
 assert.deepEqual(next.tasks.filter(t=>t.category==='leetcode').map(t=>t.problemId),[27,1]);
 assert.deepEqual(next.tasks.filter(t=>t.category!=='leetcode').map(t=>t.id),[date+':concept',date+':resume-screenscore']);
 assert.deepEqual(saved.planChecks,prior.planChecks);assert.deepEqual(saved.problems,prior.problems);
 assert.deepEqual(build(saved),next);
 assert.equal(isDailyTaskDone(next.tasks[0],{...saved,planChecks:{[date+':leet-due-27']:false}},date),false);
});
test('all forward checklists cap new and recalled questions at one each, including optional previews',()=>{
 const db=initial();
 for(let i=0;i<85;i++){
  const day=new Date(Date.parse(date+'T12:00:00Z')+i*86400000).toISOString().slice(0,10);
  const next=build(db,day);
  assert.ok(next.tasks.filter(t=>t.category==='leetcode').length<=2,day);
  assert.ok(next.tasks.filter(t=>t.slot==='new').length<=1,day);
  assert.ok(next.tasks.filter(t=>t.slot==='recall').length<=1,day);
  assert.equal(new Set(next.tasks.filter(t=>t.category==='leetcode').map(t=>t.problemId)).size,next.tasks.filter(t=>t.category==='leetcode').length,day);
  assert.ok(next.priority.length<=1,day);
  assert.ok(next.tasks.filter(t=>t.category!=='leetcode').every(t=>t.problemId==null),day);
  if(day==='2026-12-25'||new Date(day+'T12:00:00Z').getUTCDay()===0)assert.equal(next.tasks.filter(t=>t.category==='leetcode').length,0,day);
 }
});

test('v2 single-question snapshots restore exactly one new slot, and both stay fixed after solving',()=>{
 const db=initial();
 const old={version:2,date,tasks:[{id:date+':leet-due-27',category:'leetcode',type:'leet-due',problemId:27,label:'LeetCode #27 Remove Element',minutes:25,reportedDone:true}],priority:[{problemId:27,title:'Remove Element',taskId:date+':leet-due-27'}]};
 const migrated=build({...db,dailyPlanSnapshots:{[date]:old}});
 assert.deepEqual(migrated.tasks.map(t=>t.slot),['recall','new']);
 const fresh=migrated.tasks.find(t=>t.slot==='new');
 let saved=preserveDailyPlan({...db,dailyPlanSnapshots:{[date]:old}},date,migrated);
 saved={...saved,problems:{...saved.problems,[fresh.problemId]:logProblemAttempt({},'green',date,'code','','new')}};
 assert.deepEqual(build(saved),migrated);
 assert.ok(isDailyTaskDone(fresh,saved,date));
 assert.equal(build(saved).tasks.filter(t=>t.category==='leetcode').length,2);
});
