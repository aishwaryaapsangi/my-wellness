import test from 'node:test';
import assert from 'node:assert/strict';
import {TRACKER_END,clampTrackerDate,inTrackerRange,datePatch,dailyWellness,optionalNumber,screenLabel,weekKeys,visibleMemories,bookProgress,upsertById,removeById,safeLink,isDateKey} from '../src/lifeJournalModel.js';
import {importState,exportState,EMPTY} from '../src/storage.js';
import {PERIOD_END,periodProgress,DEFAULT_TASKS} from '../src/planner.js';
test('2027 daily tracking extends without rewriting the old season goal',()=>{
 assert.equal(PERIOD_END,'2026-12-31');
 assert.equal(TRACKER_END,'2027-12-31');
 assert.equal(clampTrackerDate('2027-01-01'),'2027-01-01');
 assert.ok(inTrackerRange('2027-12-31'));
 assert.equal(isDateKey('2027-02-30'),false);
 assert.equal(periodProgress(DEFAULT_TASKS,{},'2027-01-01').daysTotal,46);
});
test('legacy backups preserve journal notes, intentions, hydration, plans, and completion',()=>{
 const old={notes:{'2026-12-24':'old letter'},intentions:{'2026-12-24':{intention:'rest'}},completion:{'2026-12-24':{x:true}},hydration:{'2026-12-24':4},socialEvents:[{id:'a',date:'2026-12-24',title:'Coffee'}]};
 const restored=importState(exportState(old));for(const key of Object.keys(old))assert.deepEqual(restored[key],old[key]);
 assert.deepEqual(restored.memories,[]);assert.deepEqual(restored.books,[]);assert.deepEqual(restored.wellness,{});
});
test('new data is included in the existing backup and remains separate by date',()=>{
 const d='2027-01-02',wellness=datePatch(datePatch({},d,{steps:4500}), '2027-01-03',{steps:0});
 const record={...EMPTY,memories:[{id:'1',title:'A sunset',date:d}],wellness,books:[{id:'b',title:'Book',cover:'data:image/jpeg;base64,YQ=='}],reflections:{[d]:{theme:'blue'}},notes:{[d]:'A good day'}};
 assert.deepEqual(importState(exportState(record)),record);
 assert.equal(dailyWellness(wellness,d).steps,4500);assert.equal(dailyWellness(wellness,'2027-01-03').steps,0);assert.equal(dailyWellness(wellness,'2027-01-04').steps,null);
 assert.equal(optionalNumber('',0,24),null);assert.equal(optionalNumber('99',0,24),24);assert.equal(screenLabel(210),'3h 30m');assert.equal(screenLabel(null),'—');
 assert.deepEqual(weekKeys('2027-01-02'),['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02']);
});
test('jar filters, edits and removes individual entries without losing other years',()=>{
 let rows=[{id:'1',date:'2026-12-30',title:'Baking',category:'baking'},{id:'2',date:'2027-01-01',title:'Concert',category:'experience',note:'With Bonnie'},{id:'3',date:'2027-01-02',title:'Cake',category:'baking'}];
 assert.deepEqual(visibleMemories(rows,2027).map(x=>x.id),['3','2']);assert.deepEqual(visibleMemories(rows,2027,'all','bonnie').map(x=>x.id),['2']);assert.deepEqual(visibleMemories(rows,2027,'baking').map(x=>x.id),['3']);
 rows=upsertById(rows,{id:'3',title:'Lemon cake'});assert.equal(rows.length,3);assert.equal(rows[2].title,'Lemon cake');assert.equal(removeById(rows,'2').length,2);assert.equal(safeLink('javascript:alert(1)'),'');assert.equal(safeLink('https://example.com/v'),'https://example.com/v');
});
test('book progress is bounded and finished status is independent of page counts',()=>{
 assert.equal(bookProgress({pages:25,total:100,status:'reading'}),25);
 assert.equal(bookProgress({pages:150,total:100,status:'reading'}),100);
 assert.equal(bookProgress({status:'finished'}),100);
 assert.equal(bookProgress({pages:20}),0);
});
