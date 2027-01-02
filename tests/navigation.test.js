import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTES,routeForHash,routeForView,MAIN_SECTIONS,DAY_VIEWS,GOAL_VIEWS,WELLNESS_VIEWS,SPACE_VIEWS} from '../src/navigation.js';

test('six top-level sections cover every route and support deep links',()=>{
 assert.equal(MAIN_SECTIONS.length,6);
 for (const route of Object.values(ROUTES)) {
   assert.equal(routeForHash(route.hash),route);
   assert.equal(routeForView(route.page,route.homeTab),route);
   assert.ok(MAIN_SECTIONS.some(([key])=>key===route.section));
 }
 assert.equal(routeForHash('#unknown'),ROUTES.today);
});
test('related views are nested and keep legacy hashes stable',()=>{
 assert.deepEqual(DAY_VIEWS.map(([key])=>key),['today','year2027','calendar']);
 assert.deepEqual(GOAL_VIEWS.map(([key])=>key),['year2027','mind2027']);
 assert.deepEqual(WELLNESS_VIEWS.map(([key])=>key),['wellness','recomp']);
 assert.deepEqual(SPACE_VIEWS.map(([key])=>key),['about','studio']);
 assert.equal(routeForHash('#mind-systems').section,'today');
 assert.equal(routeForHash('#body-recomp').section,'wellness');
 assert.equal(routeForHash('#google-swe').section,'swe');
});
