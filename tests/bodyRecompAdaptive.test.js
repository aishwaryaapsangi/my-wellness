import test from 'node:test';
import assert from 'node:assert/strict';
import {getPrescription,nextMatchingDates,weightUnit,getCardioPrescription} from '../src/bodyRecompProgress.js';
import {RICH_RECIPES,mealIdsForDate,namedMeal,weeklyGrocery,weeklyMealDates,weeklyBatchSummary} from '../src/bodyRecompMeals.js';
import {RECOMP_START,RECOMP_END,RECOMP_WEEKS,buildRecompDay,exercisesForSession} from '../src/bodyRecompData.js';
import {parseFoodImport,normalizeFoodEntry} from '../src/bodyRecompFoodLog.js';
const a=exercisesForSession('Lower A'),b=exercisesForSession('Lower B'),u=exercisesForSession('Upper A + Core'),v=exercisesForSession('Upper B + Core');
const ex=(list,id)=>list.find(e=>e.id.endsWith(id));
const standard=(weight,reps,patch={})=>({weight,reps,rir:2,pain:'no',form:'yes',...patch});
test('new starting weights, unknown calf load, and units',()=>{
 const chair=ex(u,'chair'),calf=ex(a,'calf-raise');
 assert.deepEqual(getPrescription(chair,'2026-12-24').reps,[8,8,8]);assert.equal(getPrescription(chair,'2026-12-24').weight,3);
 assert.equal(getPrescription(calf,'2026-12-22').calibration,true);assert.equal(weightUnit(ex(a,'rdl')),'lb per dumbbell');
});
test('actuals carry between repeated days, with differing set counts handled',()=>{
 const press=ex(a,'leg-press'),onB=ex(b,'leg-press');
 const fitness={logs:{'2026-12-22':{[press.id]:standard(60,[10,10,10])}}};
 assert.equal(getPrescription(onB,'2026-12-26',fitness).weight,60);
 assert.deepEqual(getPrescription(onB,'2026-12-26',fitness).reps,[11,10]);
 assert.deepEqual(nextMatchingDates(press,'2026-12-22',buildRecompDay,RECOMP_END,2),['2026-12-26','2026-12-29']);
 fitness.logs['2026-12-26']={[press.id]:standard(60,[12,12])};
 const next=getPrescription(press,'2026-12-29',fitness);assert.equal(next.weight,60);assert.equal(next.reps.length,3);
});
test('double progression only when complete, form confirmed and reps in reserve',()=>{
 const curl=ex(u,'bicep-curl');const f={logs:{'2026-12-24':{[curl.id]:standard(10,[12,12])}}};
 assert.equal(getPrescription(curl,'2026-12-31',f).weight,12.5);
 for(const patch of [{pain:'yes'},{form:'no'},{form:''},{rir:''},{rir:0}]){
   f.logs['2026-12-24'][curl.id]=standard(10,[12,12],patch);assert.equal(getPrescription(curl,'2026-12-31',f).weight,10);
 }
 f.logs['2026-12-24'][curl.id]=standard(10,[10,10]);assert.deepEqual(getPrescription(curl,'2026-12-31',f).reps,[11,10]);
 f.logs['2026-12-24'][curl.id]=standard(10,[12,'']);assert.equal(getPrescription(curl,'2026-12-31',f).weight,10);
});
test('plank is duration and manual core loads are not automatically increased',()=>{
 const plank=ex(v,'plank'),chair=ex(u,'chair');
 assert.deepEqual(getPrescription(plank,'2026-12-27').reps,[40,40]);
 let fitness={logs:{'2026-12-27':{[plank.id]:standard(0,[40,40])}}};assert.deepEqual(getPrescription(plank,'2027-01-03',fitness).reps,[45,40]);
 fitness={logs:{'2026-12-24':{[chair.id]:standard(3,[12,12,12])}}};assert.equal(getPrescription(chair,'2026-12-31',fitness).weight,3);
});
test('edited weight carries into future dates without automatically increasing',()=>{
 const hip=ex(b,'thrust');const f={planOverrides:{'2026-12-26':{[hip.id]:{weight:15,reps:[9,9,9]}}}};
 assert.deepEqual(getPrescription(hip,'2027-01-02',f).reps,[9,9,9]);assert.equal(getPrescription(hip,'2027-01-02',f).weight,15);
});
test('optional movement does not impose fixed intensity',()=>{assert.equal(getCardioPrescription(RECOMP_START).minutes,'');assert.equal(getCardioPrescription(RECOMP_START).incline,'');});
test('meal rotation and grocery plans cover all 12 weeks',()=>{
 for(let w=1;w<=RECOMP_WEEKS;w++){const dates=weeklyMealDates(w);assert.equal(dates.length,7);assert.ok(weeklyBatchSummary(w));assert.ok(weeklyGrocery(w).length>0);for(const date of dates){assert.ok(mealIdsForDate(date));for(const kind of ['breakfast','lunch','dinner','snack'])assert.ok(namedMeal(date,kind));}}
 assert.equal(weeklyMealDates(1)[0],RECOMP_START);assert.equal(weeklyMealDates(12).at(-1),RECOMP_END);
 assert.ok(RICH_RECIPES.some(r=>r.id==='egg-fried-rice'));assert.ok(RICH_RECIPES.some(r=>r.id==='latte-eggs'));assert.ok(RICH_RECIPES.some(r=>r.id==='rice-paper-dumplings'));
 const override={mealOverrides:{[RECOMP_START]:{lunch:'Spicy paneer fajita rice bowl'}}};assert.notDeepEqual(weeklyGrocery(1,override),weeklyGrocery(1));
});
test('meal import validates dates, keeps brand and actual portions, and avoids unverified values',()=>{
 const raw={date:RECOMP_START,meals:[{meal:'Smoothie',occasion:'Breakfast',ingredients:[{item:'Greek yogurt',brand:'Brand',amount:'one spoon',calories:99}],proteinSource:'yogurt',notes:'felt good'}]};
 const [entry]=parseFoodImport(JSON.stringify(raw),RECOMP_START);assert.deepEqual(entry.ingredients,[{item:'Greek yogurt',brand:'Brand',amount:'one spoon'}]);assert.equal(entry.meal,'Smoothie');
 assert.throws(()=>parseFoodImport(JSON.stringify(raw),'2026-12-22'),/selected date/);assert.throws(()=>parseFoodImport('invalid',RECOMP_START),/valid JSON/);assert.throws(()=>normalizeFoodEntry({meal:''}),/required/);
});
