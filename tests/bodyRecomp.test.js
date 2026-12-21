import test from 'node:test';
import assert from 'node:assert/strict';
import {RECOMP_START,RECOMP_END,RECOMP_LENGTH,RECOMP_WEEKS,RECOMP_REVIEWS,RECOMP_EXERCISES,RECOMP_RECIPES,RECOMP_GROCERIES,allRecompDays,buildRecompDay,exercisesForSession,WEEKLY_SPLIT} from '../src/bodyRecompData.js';
test('12-week program starts Monday and has 84 continuous dates',()=>{
 const days=allRecompDays();assert.equal(days.length,84);assert.equal(days.length,RECOMP_LENGTH);assert.equal(days[0].date,RECOMP_START);assert.equal(days.at(-1).date,RECOMP_END);assert.equal(RECOMP_END,'2027-03-14');assert.equal(days.at(-1).week,RECOMP_WEEKS);assert.equal(RECOMP_REVIEWS.length,13);assert.equal(new Set(days.map(x=>x.date)).size,84);
});
test('every week matches Tue Thu Sat Sun training with recovery weekdays',()=>{
 for(let i=0;i<RECOMP_WEEKS;i++)assert.deepEqual(allRecompDays().slice(i*7,i*7+7).map(d=>d.session),WEEKLY_SPLIT);
 assert.deepEqual(WEEKLY_SPLIT,['Recovery walk','Lower A','Recovery walk','Upper A + Core','Recovery walk','Lower B','Upper B + Core']);
 assert.match(buildRecompDay('2026-12-24').note,/Holiday/);assert.equal(buildRecompDay('2026-12-20'),null);
});
test('gym routines match the reviewed Hevy proposal',()=>{
 const a=exercisesForSession('Lower A'),b=exercisesForSession('Lower B'),u=exercisesForSession('Upper A + Core'),v=exercisesForSession('Upper B + Core');
 assert.deepEqual([a.length,b.length,u.length,v.length],[6,6,6,7]);
 assert.equal(a.find(e=>e.id.endsWith('split-squat')).startingWeight,0);
 assert.equal(a.find(e=>e.id.endsWith('rdl')).startingWeight,10);
 assert.equal(a.find(e=>e.id.endsWith('leg-press')).startingWeight,60);
 assert.equal(a.find(e=>e.id.endsWith('hip-abduction')).startingWeight,90);
 assert.equal(a.find(e=>e.id.endsWith('calf-raise')).startingWeight,null);
 const chair=u.find(e=>e.id.endsWith('chair'));assert.deepEqual([chair.startingWeight,chair.sets,chair.low,chair.high],[3,3,8,12]);
 assert.equal(u.find(e=>e.id.endsWith('bicep-curl')).startingWeight,10);
 assert.equal(v.find(e=>e.id.endsWith('rotary')).startingWeight,50);
 assert.equal(v.find(e=>e.id.endsWith('plank')).metric,'seconds');
 assert.ok(RECOMP_EXERCISES.every(e=>e.id.startsWith('bloom26-')));
});
test('legacy recipe and grocery resources retained',()=>{assert.ok(RECOMP_RECIPES.length>=14);assert.ok(RECOMP_GROCERIES.length>=9)});
