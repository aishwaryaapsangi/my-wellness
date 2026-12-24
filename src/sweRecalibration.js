// Personal recalibration beginning Dec 20, 2026. Past sessions and review records are not rewritten.
// One independent problem (or one guided Medium), one small portfolio deliverable and short recall.
const block=(type,label,detail,minutes,category,problemId,optional=false)=>({type,label,detail,minutes,category,...(problemId?{problemId}:{}),optional});
const code=(label,detail,minutes=15)=>block('concept',label,detail,minutes,'dsa');
const lc=(id,title,detail,minutes=25,optional=false)=>block('practice',title,detail,minutes,'leetcode',id,optional);
const project=(label,detail,minutes=25)=>block('project',label,detail,minutes,'project');
const recall=(label='Recall one earlier concept',detail='Explain one due concept from memory; record a real gap, not an invented pass.')=>block('recall',label,detail,8,'review');
const rest=()=>[block('holiday','Optional · five minutes of recall','Enjoy the trip, regular meals, family and rest. If you feel like coding, recall one Java collection method from memory; no catch-up debt.',5,'optional',null,true)];
const days={
 '2026-12-20':['Java wrap-up',[project('Finish the Java learning portion','Explain DI, IoC, SOLID and constructor injection in your own words. Run one example; write the remaining gaps.',20),recall('Tiny Sunday review','Choose one previously attempted array question and explain its logic. No new LeetCode today.')]],
 '2026-12-21':['ArrayList + HashSet',[project('Start Java portfolio · one working slice','Create a branch, sketch interface → implementation → service. Write one small constructor-injected service.',25),lc(1389,'Re-solve #1389 Create Target Array · Easy','Use ArrayList.add(index,value) from a blank file. Explain shifting, test an insertion at index 0 and calculate time/space.',20),code('Learn ONE concept · HashSet','Create HashSet<Integer>, add values, call contains, and predict what adding the same number twice does.',10)]],
 '2026-12-22':['HashSet + Medium preview',[project('Java portfolio · add a test','Write and run two small tests for the injected service; document a trade-off.',20),lc(217,'#217 Contains Duplicate · Easy','Read prompt, compare nested loops vs a set, implement in Java, test [], one value and duplicates; log actual effort.',25),lc(54,'Preview #54 Spiral Matrix · Medium','Optional: draw a 3×3 grid, trace boundaries and build a result ArrayList. Do not copy a solution.',10,true)]],
 '2026-12-23':['HashMap + travel',[code('Learn ONE concept · HashMap','Practice put, get and containsKey. Explain a value-to-index mapping and duplicate keys.',10),lc(1,'#1 Two Sum · Easy','Trace a complement map before coding. Try independently for 15 minutes, test repeated values and log the result. Stop for travel.',15)]],
 '2026-12-24':['Christmas · rest',rest()], '2026-12-25':['Christmas · rest',rest()], '2026-12-26':['Christmas · rest',rest()], '2026-12-27':['Christmas · rest',rest()],
 '2026-12-28':['ArrayList recall',[project('Java portfolio · document the slice','Run tests and write 3 README bullets: purpose, how DI works, trade-off.',25),lc(118,'Re-solve #118 Pascal’s Triangle · Easy','Construct nested ArrayLists, explain base row and next-row invariant.',20)]],
 '2026-12-29':['Medium arrays',[code('Learn ONE concept · matrix boundaries','Trace top/bottom/left/right boundaries after one layer; handle a single row or column.',12),lc(54,'#54 Spiral Matrix · Medium','Try in Java after a hand trace. Return List<Integer>; test single row, single column and odd-sized matrix.',30)]],
 '2026-12-30':['HashMap frequency',[code('Learn ONE concept · frequency maps','Increment a count with getOrDefault; explain why the map key represents the item.',10),lc(242,'#242 Valid Anagram · Easy','Compare counts, test unequal length/repeated letters, explain complexity.',25),project('Portfolio · write one next task','Choose a REST API resource and draft request/response contract.',20)]],
 '2026-12-31':['Review + career',[recall('Recall one weak attempt','Redo one small snippet without notes; schedule the next review.'),block('role','Review SWE II / SWE III role fit','Check current job listings; compare minimum qualifications with your actual experience.',15,'career')]],
 '2027-01-01':['New Year · rest',rest()],
 '2027-01-02':['HashMap Medium',[code('Learn ONE concept · grouping by key','Compare sorted-character keys vs count-vector keys; choose and explain one.',15),lc(49,'#49 Group Anagrams · Medium','Build a Map<String,List<String>>; trace empty string and repeated group keys. Use hints only after independent attempt.',35),project('Portfolio · REST API design','Sketch one endpoint, DTO and expected status codes.',30)]],
 '2027-01-03':['Weekly review',[recall(),block('reflect','Choose next week based on actual evidence','If Medium attempts are RED/YELLOW, repeat one familiar variant before advancing.',10,'review')]],
 '2027-01-04':['Array prefix/suffix',[code('Learn ONE concept · prefix and suffix products','Write running prefix and suffix examples without division.',15),lc(238,'#238 Product of Array Except Self · Medium','Trace three elements, zeros and negatives. Explain two passes and output space.',30),project('Portfolio · implement one endpoint','Connect a small controller to your service and test happy path.',30)]],
 '2027-01-05':['HashSet transfer',[lc(217,'Reattempt #217 Contains Duplicate','Blank editor, explain average hash lookup and memory; compare with sorting.',20),project('Portfolio · test one failure','Write a bad-input or not-found test.',25)]],
 '2027-01-06':['ArrayList medium retry',[lc(54,'Reattempt #54 Spiral Matrix','Trace independently; identify exactly which boundary causes bugs.',30),recall()]],
 '2027-01-07':['HashMap medium retry',[code('Recall ONE concept · grouping map','Rebuild computeIfAbsent with an empty ArrayList before the reattempt.',8),lc(49,'Reattempt #49 Group Anagrams','Code the key and grouping logic from memory; explain alternative approaches.',30),project('Portfolio · clean one small section','Refactor and rerun tests.',25)]],
 '2027-01-08':['Role watch + recall',[block('role','Check current role requirements','Match Java/full-stack proof to SWE II and SWE III listings. Write one resume evidence bullet.',15,'career'),recall()]],
 '2027-01-09':['HashSet sequences',[code('Learn ONE concept · sequence start','A number starts a sequence only if its predecessor is absent; trace with a set.',12),lc(128,'#128 Longest Consecutive Sequence · Medium','Optional stretch if hashing feels solid; otherwise redo #1 or #49.',35,true),project('Portfolio · document API proof','Record tests, sample requests and one architecture decision.',30)]],
 '2027-01-10':['Sunday review',[recall(),block('reflect','Next week gate','If array/hash basics still depend on hints, spend another week here rather than rushing.',10,'review')]]
};
const weeks=[
 {from:'2027-01-11',title:'Two pointers + strings',dsa:'Two pointers and strings · build on array + hashing foundations',engineering:'Java string APIs and HTTP validation',project:'REST API test and validation',ids:[125,11,15],concepts:['Opposing pointers and termination','Left/right area comparison','Sorting plus duplicate skipping'],drills:['Trace punctuation and case handling.','Move the shorter boundary and explain why.','Sort then fix one value; skip duplicates.']},
 {from:'2027-01-18',title:'Windows + prefix sums',dsa:'Sliding windows and prefix sums · one invariant at a time',engineering:'SQL grouping and Spring DTOs',project:'Add one tested feature or query',ids:[121,3,560],concepts:['Running minimum and current gain','Sliding window with a set/map','Prefix sum frequency map'],drills:['Track the minimum seen so far.','Trace repeated characters; shrink window only when invalid.','Count earlier prefixes equal to current total minus k.']},
 {from:'2027-01-25',title:'Search + linked list introduction',dsa:'Binary search, then linked lists and stack basics',engineering:'Java references, Spring tests and API errors',project:'Improve API reliability and README',ids:[704,206,20],concepts:['Binary search invariant','Singly linked list pointer rewiring','Stack matching and LIFO'],drills:['Write mid safely and trace low/high changes.','Draw prev/current/next before changing references.','Push opening brackets, pop matching closing brackets.']}
];
const titleForId={125:'Valid Palindrome · Easy',11:'Container With Most Water · Medium',15:'3Sum · Medium',121:'Best Time to Buy and Sell Stock · Easy',3:'Longest Substring Without Repeating Characters · Medium',560:'Subarray Sum Equals K · Medium',704:'Binary Search · Easy',206:'Reverse Linked List · Easy',20:'Valid Parentheses · Easy'};
const time=d=>Date.parse(d+'T12:00:00Z');
const daysAfter=(a,b)=>Math.round((time(a)-time(b))/86400000);
export function recalibratedDay(date){
 if(days[date])return {title:days[date][0],tasks:days[date][1]};
 const week=weeks.find(w=>daysAfter(date,w.from)>=0&&daysAfter(date,w.from)<7);
 if(!week)return null;
 const n=daysAfter(date,week.from),i=n===0?0:n===1?1:2;
 if(n===0||n===1||n===3)return {title:week.concepts[i],tasks:[code('Learn ONE concept · '+week.concepts[i],week.drills[i],12),lc(week.ids[i],'#'+week.ids[i]+' '+titleForId[week.ids[i]],'Attempt independently, trace a counterexample, test edge cases and record grade/effort. If blocked, review prerequisite then retry.',30),...(n===0?[project('Portfolio · one implementation slice',week.project,25)]:[])]};
 if(n===2)return {title:'Portfolio + review',tasks:[recall(),project('Portfolio · engineering lab',week.engineering+' — produce one tested example.',35)]};
 if(n===4)return {title:'Career + recovery',tasks:[recall(),block('role','Check role fit and one gap','Read one official NYC posting; refresh honest resume evidence.',15,'career')]};
 if(n===5)return {title:'Independent transfer',tasks:[lc(week.ids[1],'Reattempt #'+week.ids[1]+' '+titleForId[week.ids[1]],'Blank editor and verbal explanation; revisit prerequisite if needed.',30),project('Portfolio · weekly proof',week.project+'; run tests and commit.',40)]};
 return {title:'Sunday review',tasks:[recall(),block('reflect','Reflect and adjust','Pick one RED/YELLOW skill for next week; move on only with independent evidence.',10,'review')]};
}
const skillByDate={"2026-12-21":{"microId":"hashset-ops","sectionPage":25},"2026-12-23":{"microId":"hashmap-operations","sectionPage":25},"2026-12-29":{"microId":"hb-s35-11","sectionPage":35},"2026-12-30":{"microId":"hashmap-operations","sectionPage":25},"2027-01-02":{"microId":"hashmap-update","sectionPage":25},"2027-01-04":{"microId":"hb-s42-6","sectionPage":42},"2027-01-07":{"microId":"hashmap-update","sectionPage":25},"2027-01-09":{"microId":"hashset-ops","sectionPage":25},"2027-01-11":{"microId":"hb-s21-13","sectionPage":21},"2027-01-12":{"microId":"array-opposite","sectionPage":39},"2027-01-14":{"microId":"array-sortpattern","sectionPage":43},"2027-01-18":{"microId":"hb-s35-2","sectionPage":35},"2027-01-19":{"microId":"hb-s39-9","sectionPage":39},"2027-01-21":{"microId":"hb-s37-7","sectionPage":37},"2027-01-25":{"microId":"binary-bound","sectionPage":43},"2027-01-26":{"microId":"list-reverse","sectionPage":46},"2027-01-28":{"microId":"hb-s45-11","sectionPage":45}};
export function recalibratedTasks(date,light=false){
 const d=recalibratedDay(date);if(!d)return null;
 const tasks=d.tasks.map((t,i)=>({...t,...(t.type==='concept'?skillByDate[date]||{}:{}),id:date+':recal-'+t.type+'-'+i}));
 if(!light||date==='2026-12-20')return tasks;
 const essential=tasks.filter(t=>!t.optional),chosen=essential.find(t=>t.category==='dsa')||essential[0];
 return chosen?[{...chosen,minutes:Math.min(chosen.minutes,12),detail:chosen.detail+' Light mode: trace the first example only; finish when you have time.'},...tasks.filter(t=>t.optional).slice(0,1)]:tasks;
}
export function recalibratedWeek(monday){
 const lookup={
 '2026-12-21':['ArrayList recall → HashSet → HashMap','Java DI, IoC and SOLID','One tested Java portfolio slice; Christmas rest after Wednesday','Verify SWE II and SWE III role requirements',[1389,217,1]],
 '2026-12-28':['ArrayList Easy → Spiral Matrix Medium → frequency maps','Java tests + REST contract','Document Java slice and draft endpoint','Review live Google roles; no application deadline assumptions',[54,242,49]],
 '2027-01-04':['Prefix/suffix products + independent hashing retries','Java API implementation and tests','One tested REST endpoint','Build one outcome-based resume bullet',[238,49,128]]
 };
 const a=lookup[monday];if(a)return {dsa:a[0],engineering:a[1],engineeringExercise:'Build a tiny example and test edge cases.',project:a[2],career:a[3],problemIds:a[4]};
 const w=weeks.find(x=>x.from===monday);
 return w?{dsa:w.dsa,engineering:w.engineering,engineeringExercise:'Implement and test one small example.',project:w.project,career:'Review actual role-fit gaps and evidence.',problemIds:w.ids}:null;
}


// Dec 24 comeback: the actual checkmarks live in the browser. Snapshot only the
// pre-restart checks, so ticking a moved item never reshuffles later dates.
export const RESUME_DATE='2026-12-24';
const addDays=(date,n)=>new Date(time(date)+n*86400000).toISOString().slice(0,10);
export function resumeBaseline(checks={}){
 return Object.fromEntries(Object.entries(checks).filter(([id,done])=>done===true&&/^\d{4}-\d{2}-\d{2}:/.test(id)&&id.slice(0,10)<RESUME_DATE));
}
const resumeProject=(date,optional=false)=>({
 id:date+':resume-screenscore',type:'personal-project',category:'project',label:'ScreenScore · personal project',
 detail:'Continue your current TypeScript/API chapter (URLSearchParams and requests), implement or test one tiny change, and note the next step. Continue from your real progress, not a new tutorial.',
 minutes:date<'2026-12-28'?20:25,optional
});
const recovery=(date)=>({title:'Rest / gentle reset',tasks:[
 {id:date+':resume-rest',type:'recall',category:'review',label:'Optional · 5-minute concept recall',detail:'Recall one familiar concept from memory. Enjoy the holiday or Sunday; no new required work.',minutes:5,optional:true}
]});
// Move original lesson groups in order, retaining their original source dates and
// practice metadata. A completed original checklist item is never re-assigned.
export function buildDec24Resume(baseline={}){
 const checks=resumeBaseline(baseline);
 const lastChecked=Object.keys(checks).map(id=>id.slice(0,10)).sort().at(-1)||null;
 const groups=[];
 const first=['2026-12-20','2026-12-21'];
 const combine=first.flatMap(d=>(recalibratedTasks(d,false)||[]).filter(t=>!checks[t.id]));
 let carry=combine;
 if(carry.some(t=>t.category==='leetcode'||t.category==='dsa')){groups.push({title:'Ease back in · ArrayList + HashSet',tasks:carry});carry=[];}
 for(let src='2026-12-22';src<='2027-01-31';src=addDays(src,1)){
  const d=recalibratedDay(src),tasks=recalibratedTasks(src,false);
  if(!d||!tasks||tasks.every(t=>t.type==='holiday'))continue;
  const pending=src<RESUME_DATE?tasks.filter(t=>!checks[t.id]):tasks;
  if(pending.length){groups.push({title:d.title,tasks:[...carry,...pending]});carry=[];}
 }
 const result={},carried={};let date=RESUME_DATE;
 const blocked=d=>d==='2026-12-25'||d==='2027-01-01'||new Date(time(d)).getUTCDay()===0;
 for(const group of groups){
  while(blocked(date)){result[date]=recovery(date);date=addDays(date,1);}
  const tasks=group.tasks.map(t=>{
   const sourceDate=t.id.slice(0,10),moved=sourceDate!==date;
   const id=moved?date+':resume-'+t.id:t.id;
   if(moved&&sourceDate<RESUME_DATE)carried[t.id]=date;
   const next={...t,id,sourceDate};
   if(t.category==='project'||t.category==='java'||t.category==='engineering'){
    return {...next,label:'Optional Java / engineering · '+t.label,minutes:Math.min(12,t.minutes),optional:true,detail:t.detail+' Work on just one small step; ScreenScore is the main project block.'};
   }
   if(t.category==='career')return {...next,minutes:10,optional:true};
   return {...next,label:t.label==='Tiny Sunday review'?'Tiny optional array recall':t.label,minutes:Math.min(t.minutes,t.category==='leetcode'?25:8),detail:t.detail.replace('No new LeetCode today.','')+(moved&&sourceDate<RESUME_DATE?' (Rolled forward from '+sourceDate+'.)':'')};
  });
  // Keep a single essential LeetCode problem per day; older recall and previews
  // are optional, especially on the Christmas comeback.
  let foundLC=false;
  for(const t of tasks){if(t.category==='leetcode'&&!t.optional){if(foundLC)t.optional=true;foundLC=true;}}
  if(foundLC)for(const t of tasks){if(t.category==='review')t.optional=true;}
  tasks.push(resumeProject(date));
  if(new Date(time(date)).getUTCDay()===3)tasks.push({id:date+':resume-ai',type:'ai-review',category:'engineering',label:'Optional AI / Java study touchpoint',detail:'Spend up to 10 minutes on one concept or one practical experiment only if energy allows.',minutes:10,optional:true});
  result[date]={title:group.title.replace(' + travel',''),tasks:tasks.sort((a,b)=>Number(a.optional)-Number(b.optional))};
  date=addDays(date,1);
 }
 const firstDay=result[RESUME_DATE];
 if(firstDay){
  const displaced=firstDay.tasks.find(t=>t.category==='leetcode'&&t.problemId!==27);
  if(displaced){
   const next=Object.keys(result).find(d=>d>RESUME_DATE&&result[d].tasks.some(t=>t.type==='personal-project')&&!result[d].tasks.some(t=>t.category==='leetcode'));
   if(next){
    firstDay.tasks=firstDay.tasks.filter(t=>t.id!==displaced.id);
    const id=next+':deferred-'+displaced.id.slice(11);
    result[next].tasks.unshift({...displaced,id,optional:false});
    for(const [original,movedTo] of Object.entries(carried))if(movedTo===RESUME_DATE&&displaced.id.endsWith(original))carried[original]=next;
   }
  }
 }
 const history={};
 for(let day='2026-12-20';day<RESUME_DATE;day=addDays(day,1)){
  const original=recalibratedTasks(day,false)||[],moved=original.filter(t=>carried[t.id]);
  if(moved.length)history[day]={title:'Unfinished tasks moved forward',tasks:original.filter(t=>!carried[t.id]),moved:moved.map(t=>({label:t.label,date:carried[t.id]}))};
 }
 return {days:result,history,lastChecked,start:RESUME_DATE,end:addDays(date,-1)};
}
export function resumedTasks(plan,date,light=false){
 const history=plan?.history?.[date];if(history)return history.tasks;
 const day=plan?.days?.[date];if(!day)return null;
 if(!light)return day.tasks;
 // Light mode keeps one useful coding touchpoint, with personal project optional.
 const chosen=day.tasks.find(t=>!t.optional&&t.category==='leetcode')||day.tasks.find(t=>!t.optional&&t.category==='dsa')||day.tasks.find(t=>!t.optional);
 return day.tasks.map(t=>({...t,optional:t.optional||t.id!==chosen?.id,minutes:t.id===chosen?.id?Math.min(t.minutes,15):t.minutes}));
}
