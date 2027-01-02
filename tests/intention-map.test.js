import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_NODES,MAP_TRAILS,mapReminders,relatedMapGoals} from '../src/intentionMapModel.js';
import {CHAPTERS} from '../src/worldModel.js';
test('the eight distinct intentions have individual map positions and connected trails',()=>{
 const ids=new Set(MAP_NODES.map(n=>n.id));
 assert.equal(ids.size,8);
 assert.equal(new Set(MAP_NODES.map(n=>n.x+':'+n.y)).size,8);
 assert.equal(new Set(MAP_NODES.map(n=>n.mx+':'+n.my)).size,8);
 assert.deepEqual(ids,new Set(CHAPTERS.map(c=>c.goal)));
 assert.ok(MAP_TRAILS.every(t=>ids.has(t.a)&&ids.has(t.b)&&t.d&&t.m));
 assert.ok([...ids].every(id=>MAP_TRAILS.some(t=>t.a===id||t.b===id)));
});
test('map reminders reuse existing chapter note keys and preserve money and independence',()=>{
 const reminders=mapReminders('money');
 assert.equal(reminders.length,10);
 assert.ok(reminders.some(r=>r.key==='money.wallet'));
 assert.ok(reminders.some(r=>r.key==='independence.home'));
 assert.equal(new Set(reminders.map(r=>r.key)).size,reminders.length);
});
test('actual shared actions link goals but never count archived systems or archived goals',()=>{
 const goals=[{id:'career'},{id:'learn'},{id:'money'}];
 const year={intentionSystems:[{id:'a',goalId:'career',goalIds:['career','learn','archived-goal']},{id:'b',goalId:'career',goalIds:['money'],archived:true}]};
 assert.deepEqual(relatedMapGoals(year,'career',goals),['learn']);
 assert.deepEqual(relatedMapGoals(year,'learn',goals),['career']);
 assert.deepEqual(relatedMapGoals(year,'money',goals),[]);
});
