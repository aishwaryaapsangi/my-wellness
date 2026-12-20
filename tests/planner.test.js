import test from 'node:test';import assert from 'node:assert/strict';
import {DEFAULT_TASKS,due,weekday,offset,monthGrid,WORKOUTS,mergedTasks,optionalForDate} from '../src/planner.js';
const t=id=>DEFAULT_TASKS.find(t=>t.id===id);
test('Monday hair wash shows on Mondays but not Tuesdays',()=>{assert.equal(due(t('hair-keto'),'2026-11-16'),true);assert.equal(due(t('hair-keto'),'2026-11-17'),false)});
test('every two days recurs from editable anchor',()=>{const e=t('eyedrops');assert.equal(due(e,'2026-11-16'),true);assert.equal(due(e,'2026-11-17'),false);assert.equal(due(e,'2026-11-18'),true);const changed=mergedTasks({'eyedrops':{schedule:{type:'interval',every:3,anchor:'2026-11-17'}}}).find(t=>t.id==='eyedrops');assert.equal(due(changed,'2026-11-20'),true);assert.equal(due(changed,'2026-11-19'),false)});
test('three abs one upper one lower',()=>{assert.equal(WORKOUTS.filter(x=>x.name.startsWith('Abs')).length,3);assert.match(WORKOUTS[2].name,/Upper/);assert.match(WORKOUTS[4].name,/Lower/)});
test('timezone-safe dates and calendar',()=>{assert.equal(weekday('2026-11-16'),1);assert.equal(offset('2026-11-30',1),'2026-12-01');assert.equal(monthGrid('2026-11-16').length,42)});
test('optional items are not forced into daily list',()=>{assert.equal(due(t('heatless'),'2026-11-16'),false)});
import {scheduledItems,socialPlansForDate,HAIR_WEEK_LABELS,SOCIAL_CHALLENGES} from '../src/planner.js';
const all=(date,s={})=>scheduledItems(DEFAULT_TASKS,date,s);
test('all seven days have distinct evening hair-care routines',()=>{
 const expected=['hair-sun','hair-keto','hair-rest-tue','hair-moisture','hair-tonic','hair-keto','hair-recovery'];
 for(let i=0;i<7;i++){
   const date=offset('2026-11-15',i);const hair=all(date).filter(t=>t.tag==='hair');
   assert.ok(hair.some(t=>t.id===expected[i]),`missing ${expected[i]} on ${date}`);
   assert.equal(hair.filter(t=>t.id!=='heatless').every(t=>t.phase==='sunset'),true,`${date} hair moved to sunset`);
 }
});
test('morning prayers and gua sha happen daily, early sessions alternate',()=>{
 const m=all('2026-11-16');const tues=all('2026-11-17');
 assert.ok(m.find(t=>t.id==='morning-prayer'));
 assert.ok(tues.find(t=>t.id==='morning-prayer'));
 assert.ok(m.find(t=>t.id==='gua-sha'));
 assert.equal(m.find(t=>t.id==='early-code')?.time,'5:00 AM');
 assert.equal(m.some(t=>t.id==='early-run'),false);
 assert.equal(tues.find(t=>t.id==='early-run')?.time,'6:00 AM');
 assert.equal(tues.some(t=>t.id==='early-code'),false);
});
test('mental themes rotate across all seven dates',()=>{
 for(let i=0;i<7;i++){
   const date=offset('2026-11-15',i);
   assert.equal(all(date).filter(t=>t.id.startsWith('mind-day-')).length,1);
   assert.equal(all(date).find(t=>t.id.startsWith('mind-day-')).id,`mind-day-${i}`);
 }
 assert.equal(SOCIAL_CHALLENGES.length,7);
});
test('weekend social plan feeds back into daily ritual and weekday plans are supported',()=>{
 const events=[{id:'a',title:'Museum with friend',date:'2026-11-21',time:'14:00',place:'Providence',note:'Meet outside'}];
 assert.equal(socialPlansForDate(events,'2026-11-21').length,1);
 const sat=all('2026-11-21',{socialEvents:events});
 const task=sat.find(t=>t.id==='weekend-connection');
 assert.match(task.subtitle,/Museum with friend/);
 assert.match(task.steps.join(' '),/Providence/);
 const monday=all('2026-11-23',{socialEvents:[{id:'b',date:'2026-11-23',title:'Call Bonnie',time:'18:00'}]});
 assert.ok(monday.some(t=>t.id==='social-plans-for-date'));
});
test('editing hair recurrence changes dates, including weekly preview data',()=>{
 const changed=mergedTasks({'hair-keto':{schedule:{type:'days',days:[2,6]}}});
 assert.equal(all('2026-11-16',{ }).some(t=>t.id==='hair-keto'),true);
 assert.equal(scheduledItems(changed,'2026-11-16').some(t=>t.id==='hair-keto'),false);
 assert.equal(scheduledItems(changed,'2026-11-17').some(t=>t.id==='hair-keto'),true);
});

test('nighttime lubricating drops keep two-day cadence and remain editable',()=>{
 const eye=t('eyedrops');
 assert.equal(eye.phase,'sunset');
 assert.equal(eye.time,'9:17 PM');
 assert.equal(due(eye,'2026-11-16'),true);
 assert.equal(due(eye,'2026-11-17'),false);
 const changed=mergedTasks({'eyedrops':{schedule:{type:'interval',every:3,anchor:'2026-11-17'}}}).find(x=>x.id==='eyedrops');
 assert.equal(changed.phase,'sunset');
 assert.equal(due(changed,'2026-11-20'),true);
});
test('elegant morning preparation appears daily with hair care still at night',()=>{
 for(let i=0;i<7;i++){
  const date=offset('2026-11-15',i);
  const ready=scheduledItems(DEFAULT_TASKS,date).find(x=>x.id==='get-ready');
  assert.equal(ready?.phase,'sunrise');
  assert.equal(ready?.time,i===0||i===6?'9:05 AM':'6:40 AM');
  assert.match(ready?.steps.join(' ')||'',/iron/i);
  assert.match(ready?.steps.join(' ')||'',/hair/i);
  assert.ok(scheduledItems(DEFAULT_TASKS,date).filter(x=>x.tag==='hair').every(x=>x.phase==='sunset'));
 }
});


test('weekday 7:00–7:30 work goal and 3:30 home target are explicitly conditional',()=>{
  const mon=all('2026-11-16');
  const work=mon.find(t=>t.id==='workday-start');
  const home=mon.find(t=>t.id==='home-by-three');
  assert.equal(work?.phase,'sunrise');
  assert.equal(work?.time,'7:10 AM');
  assert.equal(home?.phase,'after');
  assert.equal(home?.time,'3:30 PM');
  assert.match(home?.steps.join(' ')||'',/commute/i);
  const sun=all('2026-11-22');
  assert.equal(sun.some(t=>t.id==='workday-start'),false);
  assert.equal(sun.some(t=>t.id==='home-by-three'),false);
});
test('after-work coding appears on weekdays and leaves weekends open',()=>{
  const mon=all('2026-11-16').find(t=>t.id==='after-code');
  assert.equal(mon?.phase,'after');
  assert.equal(mon?.time,'6:45 PM');
  assert.match(mon?.steps.join(' ')||'',/LeetCode/);
  assert.equal(all('2026-11-22').some(t=>t.id==='after-code'),false);
});
test('weekday and weekend mornings flow earlier or later without overriding custom times',()=>{
  const mon=all('2026-11-16');
  const sat=all('2026-11-21');
  assert.equal(mon.find(t=>t.id==='breakfast')?.time,'6:55 AM');
  assert.equal(mon.find(t=>t.id==='get-ready')?.time,'6:40 AM');
  assert.equal(sat.find(t=>t.id==='breakfast')?.time,'9:20 AM');
  assert.equal(sat.find(t=>t.id==='get-ready')?.time,'9:05 AM');
  const edited=mergedTasks({'get-ready':{time:'7:05 AM'}});
  assert.equal(scheduledItems(edited,'2026-11-21').find(t=>t.id==='get-ready')?.time,'7:05 AM');
});
test('lubricating drops remain at night on alternate days',()=>{
  const mon=all('2026-11-16');
  assert.equal(mon.find(t=>t.id==='eyedrops')?.phase,'sunset');
  assert.equal(mon.find(t=>t.id==='eyedrops')?.time,'9:17 PM');
  assert.equal(all('2026-11-17').some(t=>t.id==='eyedrops'),false);
});

import {PERIOD_START,PERIOD_END,inPeriod,clampPeriod,elapsedPeriodDates,dayProgress,periodProgress,SKINCARE_ROTATION,WATER_ROTATION,MEALS} from '../src/planner.js';
test('season only includes Nov 16 through Dec 31, 2026',()=>{
 assert.equal(PERIOD_START,'2026-11-16');assert.equal(PERIOD_END,'2026-12-31');
 assert.equal(inPeriod('2026-11-15'),false);assert.equal(inPeriod('2026-11-16'),true);
 assert.equal(inPeriod('2026-12-31'),true);assert.equal(inPeriod('2027-01-01'),false);
 assert.equal(clampPeriod('2026-11-15'),PERIOD_START);
 assert.equal(clampPeriod('2027-01-01'),PERIOD_END);
 assert.deepEqual(elapsedPeriodDates('2026-11-16'),['2026-11-16']);
 assert.equal(elapsedPeriodDates('2026-11-30').length,15);
 assert.equal(elapsedPeriodDates('2026-12-01').length,16);
 assert.equal(elapsedPeriodDates('2026-12-31').length,46);
 assert.equal(elapsedPeriodDates('2027-01-01').length,46);
});
test('one checkbox is ~5% of Monday but ~0.1% of the full chapter',()=>{
 const date='2026-11-16',id=scheduledItems(DEFAULT_TASKS,date)[0].id;
 const state={completion:{[date]:{[id]:true}}};
 const today=dayProgress(DEFAULT_TASKS,date,state);
 const goal=periodProgress(DEFAULT_TASKS,state,date);
 const fullScheduled=Array.from({length:46},(_,i)=>scheduledItems(DEFAULT_TASKS,offset(date,i)).length).reduce((n,x)=>n+x,0);
 assert.equal(today.completed,1);
 assert.ok(today.percent>=3 && today.percent<=10);
 assert.equal(goal.scheduled,fullScheduled);
 assert.equal(goal.daysTotal,46);
 assert.equal(goal.daysElapsed,1);
 assert.equal(goal.completed,1);
 assert.equal(goal.percent,Number((100/fullScheduled).toFixed(1)));
 assert.ok(goal.percent<1);
});
test('the overall denominator is fixed, even when viewing or advancing to December',()=>{
 const date='2026-11-16',id=scheduledItems(DEFAULT_TASKS,date)[0].id;
 const state={completion:{[date]:{[id]:true}}};
 const first=periodProgress(DEFAULT_TASKS,state,date),later=periodProgress(DEFAULT_TASKS,state,'2026-12-31');
 assert.equal(first.percent,later.percent);
 assert.equal(first.scheduled,later.scheduled);
 assert.equal(first.daysElapsed,1);
 assert.equal(later.daysElapsed,46);
});
test('checked future dates count toward full 46-day goal but dates after Dec 31 do not',()=>{
 const date='2026-12-31',id=scheduledItems(DEFAULT_TASKS,date)[0].id;
 const state={completion:{[date]:{[id]:true},'2027-01-01':{[id]:true}}};
 const start=periodProgress(DEFAULT_TASKS,state,'2026-11-16');
 const end=periodProgress(DEFAULT_TASKS,state,'2027-01-02');
 assert.equal(start.completed,1);
 assert.equal(end.completed,1);
 assert.equal(start.scheduled,end.scheduled);
 assert.equal(start.percent,end.percent);
});
test('skincare rotation and nighttime eyedrops follow each day',()=>{
 assert.equal(SKINCARE_ROTATION.length,7);
 const monday=scheduledItems(DEFAULT_TASKS,'2026-11-16');
 const tuesday=scheduledItems(DEFAULT_TASKS,'2026-11-17');
 assert.ok(monday.some(x=>x.id==='hair-keto'&&x.phase==='sunset'));
 assert.ok(tuesday.some(x=>x.id==='hair-rest-tue'&&x.phase==='sunset'));
 assert.notEqual(monday.find(x=>x.id==='skincare-pm').subtitle,tuesday.find(x=>x.id==='skincare-pm').subtitle);
 assert.equal(monday.find(x=>x.id==='eyedrops').phase,'sunset');
 assert.equal(tuesday.some(x=>x.id==='eyedrops'),false);
 assert.notEqual(WATER_ROTATION[1].name,WATER_ROTATION[2].name);
 assert.notDeepEqual(MEALS[1],MEALS[2]);
});


test('American accent practice is scheduled Sunday through Thursday and optional on Friday and Saturday',()=>{
 for(const d of ['2026-11-22','2026-11-23','2026-11-24','2026-11-25','2026-11-26']){
  const task=all(d).find(x=>x.id==='accent-practice');
  assert.equal(task?.phase,'sunset',d);
  assert.equal(task?.time,'9:48 PM',d);
  assert.equal(all(d).some(x=>x.id==='accent-weekend'),false,d);
  assert.equal(optionalForDate(t('accent-weekend'),d),false,d);
 }
 for(const d of ['2026-11-27','2026-11-28']){
  assert.equal(all(d).some(x=>x.id==='accent-practice'),false,d);
  assert.equal(all(d).some(x=>x.id==='accent-weekend'),false,d);
  assert.equal(optionalForDate(t('accent-weekend'),d),true,d);
  assert.ok(all(d,{optional:{[d]:['accent-weekend']}}).some(x=>x.id==='accent-weekend'),d);
 }
});

test('new hair ritual starts December 20 with one morning and one evening entry each day',()=>{
 const expected=['sun','mon','tue','wed','thu','fri','sat'];
 for(let i=0;i<7;i++){
  const date=offset('2026-12-20',i), hair=all(date).filter(t=>t.tag==='hair');
  assert.equal(hair.length,2,date);
  assert.deepEqual(hair.map(t=>t.id),[`hair-v2-${expected[i]}-am`,`hair-v2-${expected[i]}-pm`]);
  assert.deepEqual(hair.map(t=>t.phase),['sunrise','sunset']);
  assert.ok(hair.every(t=>t.steps.length>=3 && t.atlasLabel),date);
 }
});
test('legacy hair checkmarks remain available, but outdated routines cannot recur after the transition',()=>{
 const state={completion:{'2026-12-18':{'hair-keto':true}},optional:{'2026-12-20':['heatless','hair-tonic']}};
 assert.ok(all('2026-12-18',state).some(t=>t.id==='hair-keto'));
 assert.equal(dayProgress(DEFAULT_TASKS,'2026-12-18',state).completed,1);
 assert.equal(all('2026-12-19').some(t=>t.id.startsWith('hair-v2-')),false);
 assert.equal(all('2026-12-20',state).filter(t=>t.tag==='hair').length,2);
 assert.equal(optionalForDate(t('heatless'),'2026-12-20'),false);
});
test('new wash and hot styling schedule matches the poster and Sunday includes a heatless adjustment',()=>{
 const week=Array.from({length:7},(_,i)=>all(offset('2026-12-20',i)).filter(t=>t.tag==='hair'));
 assert.deepEqual(week.flat().filter(t=>t.title.includes('AM straighten')).map(t=>t.schedule.days[0]),[1,3]);
 assert.deepEqual(week.flat().filter(t=>t.phase==='sunset'&&t.steps.some(s=>/Massage CeraVe anti-dandruff shampoo/.test(s))).map(t=>t.schedule.days[0]),[0,2,4]);
 const sun=week[0][1]; assert.match(sun.steps.join(' '),/HEATLESS OPTION/);assert.match(sun.steps.join(' '),/Gisou/);
 assert.match(week[4][1].steps.join(' '),/LOW-WARM heat and LOW airflow/);
 assert.match(week[4][1].steps.join(' '),/satin rod/);
 assert.match(week[5][1].steps.join(' '),/Wrap each side away from face/);
 assert.equal(all('2026-12-27').filter(t=>t.tag==='hair').length,2);
});
test('new hair rituals stay editable and their completion remains separate',()=>{
 const date='2026-12-21';const tasks=mergedTasks({'hair-v2-mon-am':{time:'6:15 AM'}});
 assert.equal(scheduledItems(tasks,date).find(t=>t.id==='hair-v2-mon-am').time,'6:15 AM');
 const state={completion:{[date]:{'hair-v2-mon-am':true}}};
 assert.equal(dayProgress(tasks,date,state).completed,1);
 assert.equal(state.completion[date]['hair-v2-mon-pm'],undefined);
});
