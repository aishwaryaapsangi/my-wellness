import test from 'node:test';
import assert from 'node:assert/strict';
import {availableQuests,saveQuest,questRecords,QUESTS,CHAPTERS,WORLDS} from '../src/worldModel.js';
import {toggleDay,yearStats} from '../src/intentionModel.js';
test('all eight intentions have a world; finance and independence share the existing goal',()=>{
 assert.equal(new Set(WORLDS.flatMap(w=>w.goals)).size,8);
 assert.equal(CHAPTERS.length,9);
 assert.equal(CHAPTERS.filter(c=>c.goal==='money').length,2);
});
test('saving a ticket creates one real yearly one-time system and completion is reversible',()=>{
 const today='2027-01-08',goals=[{id:'adventure'}],quest=QUESTS[0];
 let y={intentionSystems:[],intentionLogs:[]};
 assert.ok(availableQuests(y,goals).some(q=>q.id===quest.id));
 y=saveQuest(y,quest,today);
 assert.equal(saveQuest(y,quest,today),y);
 assert.equal(y.intentionSystems.length,1);
 assert.equal(yearStats(y,goals,today).target,1);
 y=toggleDay(y,y.intentionSystems[0].id,today,today);
 assert.equal(questRecords(y,today)[0].stats.onceDone,true);
 assert.equal(yearStats(y,goals,today).fraction,1);
 y=toggleDay(y,y.intentionSystems[0].id,today,today);
 assert.equal(yearStats(y,goals,today).fraction,0);
});
