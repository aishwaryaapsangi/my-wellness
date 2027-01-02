import React,{useState,useRef,useEffect} from 'react';
import {motion,AnimatePresence,useReducedMotion} from 'motion/react';
import {ArrowRight,ArrowUpRight,Plus,X,Check,Ticket} from 'lucide-react';
import {Button} from './components/ui/button.jsx';
import {availableQuests,saveQuest,questRecords} from './worldModel.js';
import {MAP_NODES,MAP_TRAILS,mapReminders,relatedMapGoals} from './intentionMapModel.js';
import {goalStats,yearStats,percent,toggleDay,inYear} from './intentionModel.js';
import './intention-worlds.css';
import './intention-map.css';
export const chapterArt=id=>import.meta.env.BASE_URL+'art/chapters/'+id+'.webp';
const mapArt=id=>import.meta.env.BASE_URL+'art/intention-map/'+id+'.webp';
export function ChapterThumb({goal,className=''}) {
 return <img className={'world-thumb '+className} src={goal.image||(MAP_NODES.some(n=>n.id===goal.id)?mapArt(goal.id):chapterArt('center'))} alt="" loading="lazy"/>;
}
function MapTrails({goals,focus,linked,mobile=false}) {
 const active=new Set(goals.map(g=>g.id)),marker=mobile?'map-arrow-mobile':'map-arrow';
 const current=MAP_NODES.find(n=>n.id===focus);
 const point=n=>mobile?[n.mx*10,n.my*10]:[n.x*10,n.y*7];
 return <svg className={'intention-trails '+(mobile?'mobile':'desktop')} viewBox={mobile?'0 0 1000 1000':'0 0 1000 700'} preserveAspectRatio="none" aria-hidden="true">
  <defs><marker id={marker} markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="context-stroke" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round"/></marker></defs>
  {MAP_TRAILS.filter(t=>active.has(t.a)&&active.has(t.b)).map(t=><path key={t.a+'-'+t.b} className={'intention-trail '+(t.a===focus||t.b===focus?'lit':'')} d={mobile?t.m:t.d} markerEnd={'url(#'+marker+')'} vectorEffect="non-scaling-stroke"/>)}
  {current&&linked.map(id=>{const dest=MAP_NODES.find(n=>n.id===id);if(!dest)return null;const [a,b]=point(current),[c,d]=point(dest);return <path key={id} className="intention-trail shared" d={`M ${a} ${b} Q ${(a+c)/2+32} ${(b+d)/2-44} ${c} ${d}`} vectorEffect="non-scaling-stroke" markerEnd={'url(#'+marker+')'}/>})}
 </svg>
}
function MapNote({goal,node,year,today,update,onOpenGoal,onNavigate,onClose,related,onSelect}) {
 const reminders=mapReminders(goal.id),[selected,setSelected]=useState(reminders[0]?.key),item=reminders.find(s=>s.key===selected)||reminders[0];
 const stats=goalStats(year,goal.id,today);
 const value=item?(year.chapterNotes?.[item.key]??item.note):(year.mapNotes?.[goal.id]??goal.description??'');
 return <motion.section className="intention-map-note" role="region" aria-label={goal.title+' journal note'} initial={{opacity:0,y:9}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}}>
  <button className="map-note-close" aria-label="Close intention note" onClick={onClose}><X size={19}/></button>
  <div className="map-note-header"><ChapterThumb goal={goal}/><div><span className="map-ink">a note to future me</span><h4>{goal.title}</h4><span className="map-note-stat">{percent(stats.fraction)}% · {stats.credit}/{stats.target} planned actions in 2027</span><div className="world-meter"><i style={{width:percent(stats.fraction)+'%',background:node?.color||'#8fab9a'}}/></div></div></div>
  <div className="map-note-body">
   <div className="map-note-paper"><span className="world-tape" aria-hidden="true"/>
    {reminders.length>0&&<label className="map-reminder-select">Choose a reminder<select value={item.key} onChange={e=>setSelected(e.target.value)}>{[...new Set(reminders.map(r=>r.chapter))].map(title=><optgroup key={title} label={title}>{reminders.filter(r=>r.chapter===title).map(r=><option key={r.key} value={r.key}>{r.title}</option>)}</optgroup>)}</select></label>}
    <label className="map-reminder-label" htmlFor="map-reminder">{item?.title||'My intention'}</label><textarea id="map-reminder" aria-label={item?'My reminder for '+item.title:'My intention reminder'} rows={3} value={value} onChange={e=>{const v=e.target.value;update(y=>item?({...y,chapterNotes:{...(y.chapterNotes||{}),[item.key]:v}}):({...y,mapNotes:{...(y.mapNotes||{}),[goal.id]:v}}))}}/><small>Saved as you write.</small>
   </div>
   <div className="map-note-actions"><Button aria-label={'Open '+goal.title} onClick={()=>onOpenGoal(goal.id)}>Open micro-systems <ArrowRight size={15}/></Button><Button variant="outline" onClick={()=>onOpenGoal(goal.id,true)}><Plus size={15}/> Add a micro-system</Button>{item?.route&&onNavigate&&<button className="world-text-link" onClick={()=>onNavigate(item.route)}>Visit related tracker <ArrowUpRight size={15}/></button>}
    {related.length>0&&<div className="map-related"><strong>Shared micro-systems with</strong>{related.map(g=><button key={g.id} onClick={()=>onSelect(g.id)}>{g.title} <ArrowUpRight size={12}/></button>)}</div>}
   </div>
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
export default function IntentionWorlds({year,goals,today,update,onOpenGoal,onNavigate,onOpenScrapbook,beforeQuest}) {
 const [hover,setHover]=useState(null),[open,setOpen]=useState(null),noteRef=useRef(null),mapRef=useRef(null),reduced=useReducedMotion();
 const focus=hover||open,activeGoal=goals.find(g=>g.id===open),activeNode=MAP_NODES.find(n=>n.id===open);
 const relatedIds=focus?relatedMapGoals(year,focus,goals):[];
 const related=activeGoal?goals.filter(g=>relatedMapGoals(year,activeGoal.id,goals).includes(g.id)):[];
 const nodes=MAP_NODES.filter(n=>goals.some(g=>g.id===n.id)),custom=goals.filter(g=>!MAP_NODES.some(n=>n.id===g.id)),total=yearStats(year,goals,today);
 function select(id){setOpen(id);setHover(null)}
 useEffect(()=>{if(open){noteRef.current?.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'})}},[open,reduced]);
 function close(){setOpen(null);setHover(null)}
 return <section className="worlds intention-map" aria-label="My 2027 intentions">
  <header className="map-heading"><div><h3>My 2027 intentions</h3><p>Follow the dotted paths. Hover over a piece of your life, or tap it to open your notes.</p></div><span className="map-key"><i/> Intentions that grow together</span></header>
  <div ref={mapRef} className="intention-map-canvas" onKeyDown={e=>{if(e.key==='Escape'){setHover(null);close()}}}>
   <MapTrails goals={goals} focus={focus} linked={relatedIds}/><MapTrails goals={goals} focus={focus} linked={relatedIds} mobile/>
   <div className="map-center" aria-label="Year progress"><span>2027</span><strong>{percent(total.fraction)}%</strong><small>{total.credit}/{total.target} planned actions</small><div className="map-center-line"><i style={{width:percent(total.fraction)+'%'}}/></div><em>A year of becoming</em></div>
   {nodes.map(node=>{const g=goals.find(g=>g.id===node.id),stats=goalStats(year,g.id,today),first=mapReminders(node.id)[0],note=first?(year.chapterNotes?.[first.key]??first.note):g.description;
    const focused=hover===node.id,linked=relatedIds.includes(node.id);
    return <div key={node.id} className={'map-piece '+(focused?'hovered ':'')+(open===node.id?'selected ':'')+(linked?'related ':'')+(node.y<30?'at-top ':'')+(node.x>65?'at-right ':'')+(node.mx>50?'mobile-right ':'')} style={{'--x':node.x+'%','--y':node.y+'%','--mx':node.mx+'%','--my':node.my+'%','--tilt':node.turn+'deg','--piece-color':node.color}} onMouseEnter={()=>setHover(node.id)} onMouseLeave={()=>setHover(h=>h===node.id?null:h)}>
     <button className="map-piece-button" type="button" aria-label={'Explore '+g.title} aria-pressed={open===node.id} aria-describedby={focused?'map-preview-'+node.id:undefined} onFocus={()=>setHover(node.id)} onBlur={()=>setHover(h=>h===node.id?null:h)} onClick={()=>select(node.id)}>
      <span className="map-piece-art"><img src={g.image||mapArt(node.id)} alt="" width="360" height="360" decoding="async"/>{linked&&<span className="map-link-mark" aria-label="Shared micro-system">✧</span>}</span>
      <span className="map-piece-name">{node.label}</span><span className="map-piece-stat world-chapter-progress" data-progress={percent(stats.fraction)}>{percent(stats.fraction)}%</span>
     </button>
     {focused&&<div className="map-preview" id={'map-preview-'+node.id} role="tooltip"><span>{g.title}</span><p>{note||'Write your own intention.'}</p><small>{stats.credit}/{stats.target} actions · tap to open</small></div>}
    </div>
   })}
  </div>
  <div ref={noteRef} className="map-note-anchor"><AnimatePresence mode="wait">{activeGoal&&<MapNote key={activeGoal.id} goal={activeGoal} node={activeNode} year={year} today={today} update={update} onOpenGoal={onOpenGoal} onNavigate={onNavigate} onClose={close} onSelect={select} related={related}/>}</AnimatePresence></div>
  {custom.length>0&&<div className="world-custom"><h4>My own intentions</h4>{custom.map(g=><button className="world-custom-goal" key={g.id} aria-label={'Explore '+g.title} onClick={()=>select(g.id)}><ChapterThumb goal={g}/><span>{g.title}</span><span>{percent(goalStats(year,g.id,today).fraction)}%</span><ArrowRight size={16}/></button>)}</div>}
  {beforeQuest}
  <QuestMachine year={year} goals={goals} today={today} update={update}/>
 </section>
}
