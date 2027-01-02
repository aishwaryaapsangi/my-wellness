import React,{useState,useRef} from 'react';
import {motion,AnimatePresence,useReducedMotion} from 'motion/react';
import {ArrowRight,ArrowUpRight,Plus,X,Check,Ticket} from 'lucide-react';
import {Button} from './components/ui/button.jsx';
import {WORLDS,CHAPTERS,chapterForGoal,availableQuests,saveQuest,questRecords} from './worldModel.js';
import {goalStats,yearStats,percent,toggleDay,inYear} from './intentionModel.js';
import './intention-worlds.css';
export const chapterArt=id=>import.meta.env.BASE_URL+'art/chapters/'+id+'.webp';
const titleFor=(g,c)=>g?.title||c.title;
export function ChapterThumb({goal,className=''}) {
 const chapter=chapterForGoal(goal.id);
 return <img className={'world-thumb '+className} src={goal.image||chapterArt(chapter?.id||'center')} alt="" loading="lazy"/>;
}
function ChapterPage({chapter,goal,year,today,update,onOpenGoal,onNavigate,onClose}) {
 const [selected,setSelected]=useState(chapter.spots[0].id);
 const spot=chapter.spots.find(s=>s.id===selected),stats=goalStats(year,goal.id,today);
 const noteKey=chapter.id+'.'+spot.id;
 const getNote=s=>year.chapterNotes?.[chapter.id+'.'+s.id]??s.note;
 return <motion.section className="world-open-page" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} aria-label={chapter.title+' illustrated chapter'}>
  <div className="world-page-heading"><div><span className="world-hand">my illustrated intentions · 2027</span><h3>{chapter.title}</h3></div><button className="world-icon" aria-label="Close chapter" onClick={onClose}><X size={20}/></button></div>
  <div className="world-page-layout">
   <div className="world-illustration" role="group" aria-label="Interactive illustrated scenes">
    <img src={chapterArt(chapter.id)} alt={chapter.title+' — hand-drawn journal scenes'} />
    {chapter.spots.map(s=><button type="button" key={s.id} className={'world-hotspot '+(selected===s.id?'active':'')} style={{left:s.x+'%',top:s.y+'%',width:s.w+'%',height:s.h+'%'}} aria-label={'Open '+s.title+' reminder'} aria-pressed={selected===s.id} onClick={()=>setSelected(s.id)}>
     <span className="world-hotspot-dot" aria-hidden="true">✧</span><span className="world-hover-note"><strong>{s.title}</strong><small>{getNote(s)||'Write your own reminder'}</small><small>{percent(stats.fraction)}% of 2027 · {stats.credit}/{stats.target} actions</small></span>
    </button>)}
   </div>
   <aside className="world-page-aside">
    <div className="world-page-progress"><span>2027 progress · {goal.title}</span><strong>{percent(stats.fraction)}%</strong><div className="world-meter"><i style={{width:percent(stats.fraction)+'%'}}/></div><small>{stats.credit} of {stats.target} planned yearly actions</small></div>
    <div className="world-sticky-note"><span className="world-tape" aria-hidden="true"/><span className="world-hand">a note to future me</span><h4>{spot.title}</h4><label htmlFor="chapter-reminder" className="sr-only">My reminder for {spot.title}</label><textarea id="chapter-reminder" rows={5} value={getNote(spot)} onChange={e=>{const value=e.target.value;update(y=>({...y,chapterNotes:{...(y.chapterNotes||{}),[noteKey]:value}}))}}/><small>Saved as you write.</small></div>
    <div className="world-scene-list" aria-label="Choose a scene">{chapter.spots.map(s=><button className={s.id===selected?'selected':''} key={s.id} onClick={()=>setSelected(s.id)}>{s.title}</button>)}</div>
    <Button onClick={()=>onOpenGoal(goal.id)}>Open micro-systems <ArrowRight size={15}/></Button>
    <Button variant="outline" onClick={()=>onOpenGoal(goal.id,true)}><Plus size={15}/> Add a micro-system</Button>
    {spot.route&&onNavigate&&<button className="world-text-link" onClick={()=>onNavigate(spot.route)}>Visit related tracker <ArrowUpRight size={15}/></button>}
   </aside>
  </div>
 </motion.section>
}
function QuestMachine({year,goals,today,update}) {
 const [quest,setQuest]=useState(null),[drawId,setDrawId]=useState(0),reduced=useReducedMotion();
 const pool=availableQuests(year,goals),records=questRecords(year,today);
 function draw(){if(!pool.length)return;const choices=pool.filter(q=>q.id!==quest?.id);const list=choices.length?choices:pool;setQuest(list[Math.floor(Math.random()*list.length)]);setDrawId(n=>n+1)}
 const saved=quest&&records.some(q=>q.templateId===quest.id);
 return <section className="world-quest" aria-label="Side quest vending machine">
  <div className="world-machine"><button className="world-machine-art" aria-label="Draw a side quest from the vending machine" onClick={draw} disabled={!pool.length}><img src={chapterArt('vending')} alt="Illustrated vending machine full of colorful travel tickets"/><span className="world-machine-spark" aria-hidden="true">✧</span></button><Button onClick={draw} disabled={!pool.length}><Ticket size={17}/> Draw a side quest</Button></div>
  <div className="world-quest-copy"><span className="world-hand">an invitation to go offline</span><h3>A little side quest.</h3><p>Pick a surprise when you feel curious. Keep it only if you want to do it.</p>
   <AnimatePresence mode="wait">{quest?<motion.article key={drawId} className="world-ticket" initial={reduced?{opacity:0}:{y:-18,opacity:0,rotate:-3}} animate={{y:0,opacity:1,rotate:0}} exit={{opacity:0}}><span className="world-hand">{goals.find(g=>g.id===quest.goal)?.title}</span><h4>{quest.title}</h4><p>{quest.action}</p><div className="world-ticket-actions"><Button size="sm" disabled={saved||!inYear(today)} onClick={()=>update(y=>saveQuest(y,quest,today))}>{saved?<><Check size={14}/> Saved</>:<><Plus size={14}/> Keep ticket</>}</Button><button className="world-text-link" onClick={draw} disabled={!pool.length}>Try another</button></div></motion.article>:<motion.div className="world-ticket-empty" key="empty"><Ticket size={25}/><span>{pool.length?'Tap the machine to reveal a surprise.':'All available tickets have been collected.'}</span></motion.div>}</AnimatePresence>
   {records.length>0&&<div className="world-quest-records"><h4>My collected tickets</h4>{records.map(q=><article key={q.systemId} className="world-saved-ticket"><div><strong>{q.title}</strong><small>{q.stats?.onceDone?'Completed on '+q.stats.completionDate:'Saved '+q.savedOn}{q.system?.archived?' · archived':''}</small></div><Button size="sm" variant="outline" disabled={!q.system||q.system.archived||(!q.stats?.onceDone&&!q.stats?.canLogToday)} onClick={()=>update(y=>toggleDay(y,q.systemId,q.stats.onceDone?q.stats.completionDate:today,today))}>{q.stats?.onceDone?'Undo':'Complete'}</Button>{q.stats?.onceDone&&<label>Memory<textarea rows={2} placeholder="A moment worth keeping…" value={q.memory||''} onChange={e=>{const memory=e.target.value;update(y=>({...y,sideQuests:(y.sideQuests||[]).map(x=>x.systemId===q.systemId?{...x,memory}:x)}))}}/></label>}</article>)}</div>}
  </div>
 </section>
}
export default function IntentionWorlds({year,goals,today,update,onOpenGoal,onNavigate}) {
 const [world,setWorld]=useState('grow'),[open,setOpen]=useState(null),pageRef=useRef(null),reduced=useReducedMotion();
 const group=WORLDS.find(w=>w.id===world),chapters=CHAPTERS.filter(c=>group.goals.includes(c.goal)&&goals.some(g=>g.id===c.goal));
 const active=CHAPTERS.find(c=>c.id===open),activeGoal=active&&goals.find(g=>g.id===active.goal);
 const custom=goals.filter(g=>!WORLDS.some(w=>w.goals.includes(g.id)));
 function chooseChapter(id){setOpen(id);requestAnimationFrame(()=>pageRef.current?.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'}))}
 return <section className="worlds" aria-label="My 2027 intentions">
  <header className="worlds-header"><span className="world-hand">my year in little chapters</span><h3>My 2027 intentions</h3><p>Choose a world, then open its illustrated chapters.</p></header>
  <div className="worlds-explorer">
   <div className="world-wheel" aria-label="Four intention worlds">
    {WORLDS.map(w=>{const stats=yearStats(year,goals.filter(g=>w.goals.includes(g.id)),today);return <button key={w.id} className={'world-segment world-'+w.id+(world===w.id?' selected':'')} style={{'--world-color':w.color}} aria-label={w.title} aria-pressed={world===w.id} onClick={()=>{setWorld(w.id);setOpen(null)}}><span className="world-sprite" style={{backgroundImage:'url('+chapterArt('worlds')+')',backgroundPosition:w.sprite}} aria-hidden="true"/><span className="world-segment-label"><strong>{w.title}</strong><small>{percent(stats.fraction)}%</small></span></button>})}
    <img className="world-wheel-center" src={chapterArt('center')} alt="" aria-hidden="true"/>
   </div>
   <div className="world-chapter-shelf" style={{'--world-color':group.color}}>
    <AnimatePresence mode="wait"><motion.div key={world} initial={reduced?{opacity:0}:{opacity:0,x:8}} animate={{opacity:1,x:0}} exit={{opacity:0}}><div className="world-shelf-heading"><span className="world-hand">{group.caption}</span><h4>{group.title}</h4></div><div className="world-chapters">
     {chapters.map(c=>{const g=goals.find(g=>g.id===c.goal),stats=goalStats(year,g.id,today);return <article className="world-chapter" key={c.id}><button className="world-chapter-art" onClick={()=>chooseChapter(c.id)} aria-label={'Explore chapter: '+c.title}><img src={chapterArt(c.id)} alt="" loading="lazy"/></button><button className="world-chapter-title" onClick={()=>chooseChapter(c.id)}>{c.title} <ArrowUpRight size={13}/></button><button className="world-chapter-systems" aria-label={c.id==='independence'?'Open independence micro-systems':'Open '+titleFor(g,c)} onClick={()=>onOpenGoal(g.id)}><span>Micro-systems <ArrowRight size={12}/></span><span className="world-chapter-progress" data-progress={percent(stats.fraction)}>{percent(stats.fraction)}%</span></button></article>})}
     {!chapters.length&&<p>No active intentions in this world.</p>}
    </div></motion.div></AnimatePresence>
   </div>
  </div>
  <div ref={pageRef} className="world-page-anchor"><AnimatePresence mode="wait">{active&&activeGoal&&<ChapterPage key={active.id} chapter={active} goal={activeGoal} year={year} today={today} update={update} onOpenGoal={onOpenGoal} onNavigate={onNavigate} onClose={()=>setOpen(null)}/>}</AnimatePresence></div>
  {custom.length>0&&<div className="world-custom"><h4>My own chapters</h4>{custom.map(g=><button className="world-custom-goal" key={g.id} aria-label={'Open '+g.title} onClick={()=>onOpenGoal(g.id)}><ChapterThumb goal={g}/><span>{g.title}</span><span>{percent(goalStats(year,g.id,today).fraction)}%</span><ArrowRight size={16}/></button>)}</div>}
  <QuestMachine year={year} goals={goals} today={today} update={update}/>
 </section>
}
