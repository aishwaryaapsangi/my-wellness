import test from 'node:test';
import assert from 'node:assert/strict';
import {starterState,AREAS,STATUSES,completion,newTask,normalizeMindState} from '../src/mindSystemsData.js';

test('2027 Mind & Systems seeds the full thought dump and actionable task list',()=>{
 const s=starterState();
 assert.equal(s.thoughts.length,7);
 assert.equal(s.tasks.length,25);
 assert.ok(s.tasks.every(t=>AREAS.includes(t.area)));
 assert.ok(s.tasks.every(t=>STATUSES.includes(t.status)));
 assert.ok(s.tasks.every(t=>t.system.cue && t.system.tiny && t.system.rhythm));
 assert.ok(s.tasks.every(t=>t.steps.length>=2));
});
test('keeps completed tasks and concrete December dates',()=>{
 const s=starterState();
 const email=s.tasks.find(t=>t.title.includes('Frydenberg'));
 assert.equal(email.status,'Done');
 assert.equal(s.tasks.find(t=>t.title.includes('fridge')).due,'2026-12-23');
 assert.equal(s.tasks.find(t=>t.title.includes('cake')).due,'2026-12-24');
});
test('microstep progress handles empty and incomplete tasks',()=>{
 assert.equal(completion({steps:[]}),0);
 assert.equal(completion({steps:[{done:true},{done:false},{done:true}]}),67);
});
test('new plans are editable and persisted state normalization preserves existing data',()=>{
 const s=starterState(), t=newTask();
 assert.equal(t.title,'');
 assert.equal(t.status,'Not started');
 assert.equal(t.steps.length,0);
 assert.equal(normalizeMindState(s),s);
 assert.equal(normalizeMindState(null).tasks.length,25);
});
test('each seeded plan and microstep has a unique identifier',()=>{
 const state=starterState();
 const ids=[...state.thoughts.map(x=>x.id),...state.tasks.map(t=>t.id),...state.tasks.flatMap(t=>t.steps.map(s=>s.id))];
 assert.equal(new Set(ids).size,ids.length);
});
