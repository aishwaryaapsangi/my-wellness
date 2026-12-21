import test from 'node:test';
import assert from 'node:assert/strict';
import {starterState,AREAS,STATUSES,completion,newTask,normalizeMindState} from '../src/mindSystemsData.js';

test('2027 Mind & Systems seeds the full thought dump and actionable task list',()=>{
 const s=starterState();
 assert.equal(s.thoughts.length,7);
 assert.equal(s.tasks.length,31);
 assert.ok(s.tasks.every(t=>AREAS.includes(t.area)));
 assert.ok(s.tasks.every(t=>STATUSES.includes(t.status)));
 assert.ok(s.tasks.every(t=>t.system.cue && t.system.tiny && t.system.rhythm));
 assert.ok(s.tasks.every(t=>t.steps.length>=2));
});
test('keeps completed tasks and concrete December dates',()=>{
 const s=starterState();
 const email=s.tasks.find(t=>t.title.includes('Frydenberg'));
 assert.equal(email.status,'Done');
 assert.equal(s.tasks.find(t=>t.title.toLowerCase().includes('fridge')).due,'2026-12-20');
 assert.equal(s.tasks.find(t=>t.title.toLowerCase().includes('cake')).due,'2026-12-23');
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
 assert.equal(normalizeMindState(null).tasks.length,31);
});
test('each seeded plan and microstep has a unique identifier',()=>{
 const state=starterState();
 const ids=[...state.thoughts.map(x=>x.id),...state.tasks.map(t=>t.id),...state.tasks.flatMap(t=>t.steps.map(s=>s.id))];
 assert.equal(new Set(ids).size,ids.length);
});

test('Christmas migration preserves IDs, notes and progress and runs once',()=>{const state=starterState();const old={...state,preChristmasVersion:undefined,tasks:state.tasks.filter(t=>!t.trip)};old.tasks.push({id:'existing',title:'Wash bed sheets',status:'In progress',steps:[{id:'sheet-step',label:'Strip bed',done:true}],notes:'my note',system:{cue:'mine'}});const migrated=normalizeMindState(old);const found=migrated.tasks.find(t=>t.id==='existing');assert.equal(found.notes,'my note');assert.equal(found.steps[0].done,true);assert.equal(found.trip,'nyc-christmas-2026');assert.equal(normalizeMindState(migrated),migrated);assert.equal(migrated.tasks.filter(t=>t.trip).length,12);});
