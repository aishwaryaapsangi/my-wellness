import test from 'node:test';
import assert from 'node:assert/strict';
import {BUCKETS,allLeaves,readinessStats,ROLE_LEADS} from '../src/careerCurriculum.js';
test('each readiness leaf has a unique stable key; only independent evidence fills jars',()=>{
 const leaves=BUCKETS.flatMap(allLeaves);
 assert.equal(new Set(leaves.map(x=>x.id)).size,leaves.length);
 assert.ok(leaves.length>=120);
 const b=BUCKETS[0],ids=allLeaves(b).map(x=>x.id);
 const s=readinessStats(b,{[ids[0]]:{level:2},[ids[1]]:{level:3}});
 assert.equal(s.done,1);assert.equal(s.started,2);assert.equal(s.total,ids.length);
 assert.equal(readinessStats(b,{}).pct,0);
});
test('role baseline and current job-search links remain distinguishable',()=>{
 assert.ok(ROLE_LEADS.some(r=>r.status==='Recheck listing'));
 assert.ok(ROLE_LEADS.some(r=>r.status.includes('Apply visible')));
 assert.ok(ROLE_LEADS.every(r=>r.url.startsWith('https://www.google.com/')));
});
