import React,{useState} from 'react';
import {Sheet} from './components/ui/sheet.jsx';
import {Button} from './components/ui/button.jsx';
import {goalStats,percent} from './intentionModel.js';

// Positions are relative to the existing 1200 × 800 illustration, not the viewport.
const OBJECTS=[
 {id:'badminton',goal:'health',label:'Badminton & movement',x:1,y:4,w:19,h:47},
 {id:'friends',goal:'people',label:'A photo booth with friends',x:20,y:4,w:34,h:29},
 {id:'flowers',goal:'ground',label:'Flowers & slow living',x:54,y:3,w:15,h:26},
 {id:'laptop',goal:'career',label:'Coding & my career',x:22,y:35,w:27,h:29},
 {id:'books',goal:'learn',label:'Reading & curiosity',x:2,y:42,w:22,h:34},
 {id:'latte',goal:'ground',label:'A quiet coffee ritual',x:49,y:30,w:13,h:29},
 {id:'ticket',goal:'adventure',label:'Travel & side quests',x:43,y:59,w:18,h:16},
 {id:'journal',goal:'ground',label:'Intentions & less scrolling',x:24,y:66,w:18,h:30},
 {id:'nyc',goal:'career',label:'My New York chapter',x:1,y:77,w:22,h:21},
 {id:'keyring',goal:'money',label:'My future home & independence',x:45,y:75,w:15,h:23},
 {id:'self',goal:'voice',label:'My confident future self',x:67,y:3,w:32,h:95},
];
export default function VisionBoard({year,goals,today,update,onOpenGoal}){
 const [hover,setHover]=useState(null),[open,setOpen]=useState(null);
 const getGoal=o=>goals.find(g=>g.id===o.goal);
 const active=OBJECTS.find(o=>o.id===hover),selected=OBJECTS.find(o=>o.id===open);
 function noteFor(o){return year.visionNotes?.[o.id]??getGoal(o)?.description??''}
 function display(o){const g=getGoal(o);return g?goalStats(year,g.id,today):{target:0,credit:0,fraction:0}}
 const save=(o,value)=>update(y=>({...y,visionNotes:{...(y.visionNotes||{}),[o.id]:value}}));
 return <><div className="il-title-art il-hero-scene"><div className="vision-art-wrap" onMouseLeave={()=>setHover(null)}>
 <img className="il-hero-illustration" src={import.meta.env.BASE_URL+'art/life-intentions-sketchbook.webp'} alt="Scrapbook vision board: badminton, friends, flowers, coding laptop, books, a latte, travel, a notebook, the New York skyline, a keychain and your future self" width="1200" height="800" decoding="async"/>
 {OBJECTS.map(o=><button key={o.id} type="button" className={'vision-hotspot '+(hover===o.id?'is-hovered':'')} style={{left:o.x+'%',top:o.y+'%',width:o.w+'%',height:o.h+'%'}} aria-label={'Vision note: '+o.label} aria-describedby={hover===o.id?'vision-hover-note':undefined} onMouseEnter={()=>setHover(o.id)} onFocus={()=>setHover(o.id)} onBlur={()=>setHover(null)} onClick={()=>{setHover(null);setOpen(o.id)}}><span aria-hidden="true">✦</span></button>)}
 {active&&<div id="vision-hover-note" role="tooltip" className={'vision-hover-note '+(active.x<35?'note-right':'note-left')}><span className="vision-note-tape" aria-hidden="true"/><strong>{active.label}</strong><p>{noteFor(active)||'Click to write a reminder for yourself.'}</p><div className="vision-note-progress"><span>{percent(display(active).fraction)}% of 2027</span><span>{display(active).credit}/{display(active).target} planned actions</span></div></div>}
 </div></div>
 {selected&&<Sheet title={selected.label} description="A private vision and reminder for your year" className="il-sheet vision-sheet" onClose={()=>setOpen(null)}><div className="vision-paper"><span className="vision-note-tape" aria-hidden="true"/><p className="vision-paper-kicker">a note to my future self · 2027</p><h3>{selected.label}</h3><label><span>My vision / reminder</span><textarea aria-label="Vision reminder" rows={7} value={noteFor(selected)} onChange={e=>save(selected,e.target.value)} placeholder="What do I want to remember about this intention?"/></label><div className="vision-note-progress"><strong>{percent(display(selected).fraction)}%</strong><span>{display(selected).credit} / {display(selected).target} scheduled actions</span></div><div className="vision-meter" aria-hidden="true"><div style={{width:percent(display(selected).fraction)+'%'}}/></div><p className="vision-save">Saved as you write, in this browser.</p></div><div className="vision-sheet-actions"><Button onClick={()=>setOpen(null)}>Done</Button>{getGoal(selected)&&<Button variant="outline" onClick={()=>{const id=selected.goal;setOpen(null);onOpenGoal(id)}}>Open {getGoal(selected).title}</Button>}</div></Sheet>}
 </>;
}
