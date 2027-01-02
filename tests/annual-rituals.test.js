import test from 'node:test';
import assert from 'node:assert/strict';
import {annualRitualProgress,periodProgress} from '../src/planner.js';
const tasks=[{id:'a',title:'A small daily action',phase:'sunrise',tag:'mind',time:'8:00 AM',schedule:{type:'daily'}}];
test('2027 home percentage resets and grows against 365 days without deleting archive',()=>{
 const state={completion:{'2026-12-31':{a:true},'2027-01-01':{a:true},'2027-12-31':{a:true}}};
 const first=annualRitualProgress(tasks,state,'2026-12-31');
 assert.equal(first.completed,0);assert.equal(first.scheduled,365);assert.equal(first.percent,0);assert.equal(first.daysElapsed,0);
 const jan=annualRitualProgress(tasks,state,'2027-01-01');
 assert.equal(jan.completed,1);assert.equal(jan.percent,.27);assert.equal(jan.daysElapsed,1);
 assert.equal(periodProgress(tasks,state,'2027-01-01').completed,1);
 assert.equal(annualRitualProgress(tasks,state,'2027-12-31').completed,2);
});
