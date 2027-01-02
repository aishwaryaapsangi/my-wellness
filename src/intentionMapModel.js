import {systemGoalIds} from './intentionModel.js';
import {CHAPTERS} from './worldModel.js';

// All built-in goals keep their original IDs. Finance also includes independence.
export const MAP_NODES=[
 {id:'career',label:'Build & grow',x:16,y:17,mx:25,my:13,turn:-4,color:'#657e78'},
 {id:'learn',label:'Stay curious',x:50,y:14,mx:75,my:13,turn:3,color:'#716f98'},
 {id:'voice',label:'Find my voice',x:83,y:17,mx:25,my:38,turn:-3,color:'#ae777c'},
 {id:'health',label:'Move for joy',x:14,y:50,mx:25,my:63,turn:4,color:'#809370'},
 {id:'people',label:'Find my people',x:85,y:50,mx:75,my:38,turn:3,color:'#b07578'},
 {id:'ground',label:'Slow living',x:17,y:84,mx:75,my:63,turn:-3,color:'#ab8571'},
 {id:'adventure',label:'Explore more',x:50,y:83,mx:25,my:87,turn:2,color:'#60879a'},
 {id:'money',label:'My money garden',x:83,y:84,mx:75,my:87,turn:-3,color:'#83916a'}
];

// Hand-drawn routes join complementary intentions, not a required order.
export const MAP_TRAILS=[
 {a:'career',b:'learn',d:'M 238 112 C 290 72 345 85 405 98',m:'M 345 120 Q 500 82 655 120'},
 {a:'learn',b:'voice',d:'M 590 98 Q 654 65 757 112',m:'M 700 205 C 705 242 350 245 300 280'},
 {a:'voice',b:'people',d:'M 844 192 C 904 225 784 248 850 277',m:'M 345 365 Q 500 325 655 365'},
 {a:'career',b:'health',d:'M 150 201 C 86 228 188 255 140 279',m:'M 135 205 C 59 300 78 466 150 550'},
 {a:'health',b:'ground',d:'M 140 432 C 91 453 185 481 161 520',m:'M 345 610 Q 500 566 655 610'},
 {a:'people',b:'adventure',d:'M 778 404 Q 706 426 641 490 T 584 534',m:'M 793 450 C 940 510 921 776 345 829'},
 {a:'ground',b:'adventure',d:'M 254 580 Q 337 543 413 578',m:'M 665 706 Q 508 748 342 825'},
 {a:'adventure',b:'money',d:'M 586 582 Q 660 541 745 582',m:'M 345 883 Q 500 845 655 883'},
 {a:'people',b:'money',d:'M 850 430 Q 812 475 839 518',m:'M 867 445 C 966 566 951 720 861 794'}
];
export function mapReminders(goalId){
 return CHAPTERS.filter(c=>c.goal===goalId).flatMap(c=>c.spots.map(s=>({...s,key:c.id+'.'+s.id,chapter:c.title})));
}
export function relatedMapGoals(year,id,goals){
 const valid=new Set(goals.map(g=>g.id)),linked=new Set();
 for(const system of year?.intentionSystems||[]){
  if(system.archived)continue;
  const ids=systemGoalIds(system);
  if(ids.includes(id))for(const other of ids)if(other!==id&&valid.has(other))linked.add(other);
 }
 return [...linked];
}
