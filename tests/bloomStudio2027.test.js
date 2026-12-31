import test from 'node:test';
import assert from 'node:assert/strict';
import {fitCarry,deferTask,markDeferred,carryStatus,moveScheduledCarry,releaseCarry} from '../src/sweCarryPlan.js';
import {buildStudyDayPlan,preserveDailyPlan,isDailyTaskDone} from '../src/sweDailyChecklist.js';
import {systemProgress} from '../src/growthSystemModel.js';
const today='2026-12-31';
const newTask={id:'new',category:'leetcode',slot:'new',problemId:217,label:'New · Contains Duplicate',minutes:25};
const recallTask={id:'recall',category:'leetcode',slot:'recall',problemId:27,label:'Active recall · Remove Element',minutes:20};
const concept={id:'concept',category:'dsa',minutes:10,label:'HashSet'};
const plan={version:3,date:today,tasks:[newTask,recallTask,concept],priority:[{taskId:'recall',problemId:27}]};
const entry={id:'test',originDate:today,task:{...newTask,problemId:1}};
const allProblems=[{id:1,title:'Two Sum',difficulty:'Easy',pattern:'HashMap'},{id:217,title:'Contains Duplicate',difficulty:'Easy',pattern:'Hashing'},{id:27,title:'Remove Element',difficulty:'Easy',prior:true,pattern:'Two Pointers'},{id:242,title:'Valid Anagram',difficulty:'Easy',pattern:'HashMap'}];
test('carryover substitutes a matching coding slot, not a second question',()=>{
 const fitted=fitCarry(plan,entry,'2027-01-02',60);
 assert.equal(fitted.tasks.filter(t=>t.slot==='new').length,1);
 assert.equal(fitted.tasks.filter(t=>t.slot==='recall').length,1);
 assert.equal(fitted.tasks.find(t=>t.slot==='new').problemId,1);
 assert.equal(fitted.tasks.length,3);assert.equal(plan.tasks[0].problemId,217);
 assert.equal(fitCarry(plan,{...entry,task:{...entry.task,problemId:27}},'2027-01-02',60),null);
});
test('non-coding carryover waits when there is no room, and fits only one spare block',()=>{
 const e={...entry,task:{...concept,minutes:25}};
 assert.equal(fitCarry(plan,e,'2027-01-02',75),null);
 assert.equal(fitCarry(plan,e,'2027-01-02',90).tasks.length,4);
});
test('deferral reserves a dated immutable slot, skips holiday and light days; original check not fabricated',()=>{
 let db=preserveDailyPlan({problems:{},planChecks:{},resumeDec24Checks:{},lightDays:{'2027-01-02':true}},today,plan);
 db=deferTask(db,newTask,today,{today,allProblems});
 const queued=db.carryQueue[0];
 assert.ok(queued.scheduledDate>='2027-01-04');
 assert.equal(db.dailyPlanSnapshots[today].tasks[0].id,'new');
 assert.equal(markDeferred(plan,db,today).tasks[0].deferred,true);
 assert.equal(isDailyTaskDone(newTask,db,today),false);
 const future=buildStudyDayPlan({date:queued.scheduledDate,db,allProblems});
 assert.equal(future.tasks.filter(t=>t.slot==='new'&&!t.optional).length,1);
 assert.equal(carryStatus(queued,db,today),'Scheduled');
 assert.equal(carryStatus(queued,{...db,planChecks:{[queued.assignedTask.id]:true}},today),'Done');
 const released=releaseCarry(db,queued,today);assert.equal(released.carryQueue.length,0);assert.equal(markDeferred(plan,released,today).tasks[0].deferred,undefined);
});
test('completed work cannot be moved',()=>{
 const db={problems:{},planChecks:{new:true},resumeDec24Checks:{}};
 assert.equal(deferTask(db,newTask,today,{today,allProblems}),db);
});
test('system progress uses actual dated action amounts, not planned goals or future days',()=>{
 const system={id:'sport',period:'week',target:3};
 const logs=[{systemId:'sport',date:'2026-12-28',amount:1},{systemId:'sport',date:'2026-12-31',amount:1.5},{systemId:'sport',date:'2027-01-03',amount:1},{systemId:'other',date:today,amount:5},{systemId:'sport',date:'2026-12-20',amount:9}];
 const p=systemProgress(system,logs,today);
 assert.equal(p.total,2.5);assert.equal(p.entries.length,2);assert.equal(p.ratio,2.5/3);
 assert.equal(systemProgress({...system,period:'year'},logs,today).total,11.5);
});
