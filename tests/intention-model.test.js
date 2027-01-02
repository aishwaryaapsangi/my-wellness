import test from 'node:test';
import assert from 'node:assert/strict';
import {dateKey,weekStart,shiftDate,toggleDay,systemStats,goalStats,yearStats,canLogDay,percent,YEAR_DAYS,daysFor} from '../src/intentionModel.js';
const today='2027-01-08';
const seed=()=>({goals:[{id:'career'}],months:{0:{systems:[{count:9}]}},intentionSystems:[{id:'a',goalId:'career',target:2},{id:'b',goalId:'career',target:4},{id:'c',goalId:'voice',target:1}],intentionLogs:[]});
test('local date and week boundaries, including year rollover',()=>{assert.equal(dateKey(new Date(2027,0,1)), '2027-01-01');assert.equal(weekStart('2027-01-01'),'2026-12-28');assert.equal(shiftDate('2027-02-01',-1),'2027-01-31')});
test('daily records are unique, reversible, goal-specific and preserve previous monthly records',()=>{let y=seed();y=toggleDay(y,'a',today,today);assert.equal(goalStats(y,'career',today).done,1);assert.equal(goalStats(y,'voice',today).done,0);assert.equal(y.months[0].systems[0].count,9);y=toggleDay(y,'a',today,today);assert.equal(y.intentionLogs.length,0);assert.equal(toggleDay(y,'a','2027-01-09',today),y);assert.equal(toggleDay(y,'a','2027-02-31',today),y)});
test('weekly credit capped per system, but the entire year is the denominator and previous-year logs stay saved',()=>{
 let y=seed();y.intentionLogs.push({systemId:'a',date:'2026-12-31'});
 for(const d of ['2027-01-05','2027-01-06','2027-01-07'])y=toggleDay(y,'a',d,today);
 y=toggleDay(y,'b',today,today);const s=goalStats(y,'career',today);
 assert.equal(s.done,4);assert.equal(s.credit,3);assert.equal(s.target,317);assert.equal(percent(s.fraction),.95);
 assert.equal(s.month,4);assert.equal(s.year,4);
 assert.equal(systemStats(y,y.intentionSystems[0],'2027-01-11').credit,2);
 assert.equal(goalStats(y,'career','2027-01-11').year,4);
 assert.equal(daysFor(y,'a')[0],'2026-12-31');
 assert.equal(toggleDay(y,'a','2026-12-30',today),y);
});
test('two one-time steps fill an intention completely only after both are done',()=>{
 let y={intentionSystems:[{id:'a',goalId:'health',frequency:'once'},{id:'b',goalId:'health',frequency:'once'}],intentionLogs:[]};
 assert.equal(goalStats(y,'health','2027-01-01').fraction,0);
 y=toggleDay(y,'a','2027-01-01',today);assert.equal(goalStats(y,'health',today).fraction,.5);
 assert.equal(canLogDay(y,y.intentionSystems[0],today,today),false);
 assert.equal(toggleDay(y,'a',today,today),y);
 y=toggleDay(y,'b',today,today);assert.equal(goalStats(y,'health',today).fraction,1);
 y=toggleDay(y,'a','2027-01-01',today);assert.equal(goalStats(y,'health',today).fraction,.5);
});
test('exact weekdays and daily schedules count only real 2027 dates',()=>{
 const monday={id:'m',goalId:'health',frequency:'weekdays',weekdays:[1]},daily={id:'d',goalId:'health',frequency:'weekdays',weekdays:[0,1,2,3,4,5,6]};
 let y={intentionSystems:[monday,daily],intentionLogs:[]};
 assert.equal(systemStats(y,monday,today).target,52);
 assert.equal(systemStats(y,daily,today).target,YEAR_DAYS);
 assert.equal(toggleDay(y,'m','2027-01-01',today),y);
 y=toggleDay(y,'m','2027-01-04',today);y=toggleDay(y,'d','2027-01-01',today);
 assert.equal(goalStats(y,'health',today).credit,2);
 assert.equal(goalStats(y,'health',today).target,417);
 assert.equal(yearStats(y,[{id:'health'}],today).daysElapsed,8);
});
test('start dates, archived dates and previous archives do not inflate the year',()=>{
 let y=seed();y.intentionSystems[0]={id:'a',goalId:'career',frequency:'weekdays',weekdays:[0,1,2,3,4,5,6],startDate:'2027-01-05'};
 assert.equal(canLogDay(y,y.intentionSystems[0],'2027-01-04',today),false);
 y=toggleDay(y,'a','2027-01-05',today);
 y.intentionSystems[0]={...y.intentionSystems[0],archived:true,archivedOn:'2027-01-08'};
 assert.equal(systemStats(y,y.intentionSystems[0],today).target,4);
 assert.equal(goalStats(y,'career',today).credit,1);
 y.intentionSystems[0].archivedOn=undefined;
 assert.equal(goalStats(y,'career',today).credit,0);
 assert.equal(goalStats(y,'career',today).year,1);
});
test('one shared micro-system updates both goals but is counted once overall',()=>{
 const goals=[{id:'career'},{id:'learn'}];
 let y={goals,intentionSystems:[{id:'shared',goalId:'career',goalIds:['career','learn'],frequency:'once'}],intentionLogs:[]};
 y=toggleDay(y,'shared',today,today);
 assert.equal(goalStats(y,'career',today).fraction,1);
 assert.equal(goalStats(y,'learn',today).fraction,1);
 assert.equal(yearStats(y,goals,today).target,1);
 assert.equal(yearStats(y,goals,today).credit,1);
 assert.equal(yearStats(y,goals,today).done,1);
});
