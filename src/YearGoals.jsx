import React,{useEffect,useState} from 'react';
import {MotionConfig,motion,useReducedMotion} from 'motion/react';
import {Plus,ArrowRight,ArrowLeft,Check,CalendarDays,BookOpen,PenLine,Camera,ChevronRight} from 'lucide-react';
import MonthlyScrapbook,{SEEDS,smallImage} from './MonthlyScrapbook.jsx';
import {Sheet} from './components/ui/sheet.jsx';
import {Button} from './components/ui/button.jsx';
import {Progress} from './components/ui/progress.jsx';
import {Tabs,TabsList,TabsTrigger,TabsContent} from './components/ui/tabs.jsx';
import {dateKey,shiftDate,weekStart,rangeDays,systemStats,goalStats,toggleDay,weeklyTarget} from './intentionModel.js';
import {JellyJar} from './IntentionJar.jsx';
import VoiceKeepsake from './VoiceKeepsake.jsx';
import './intention-lab.css';

const palette={
 career:{color:'#9bcab5',paper:'#dcece0',tile:2,flavor:'Brain fuel'},
 voice:{color:'#f18dad',paper:'#fbe0e6',tile:0,flavor:'Speak easy'},
 health:{color:'#f1c950',paper:'#f9e9ad',tile:1,flavor:'Move & glow'},
 people:{color:'#f29e82',paper:'#f9ded1',tile:3,flavor:'Good company'},
 adventure:{color:'#9ebfdf',paper:'#dcebf6',tile:4,flavor:'Go exploring'},
 learn:{color:'#b4a2da',paper:'#ece4f6',tile:2,flavor:'Curiosity club'},
 money:{color:'#b1c487',paper:'#e7edce',tile:6,flavor:'Money sense'},
 ground:{color:'#eaaaad',paper:'#f7e0db',tile:7,flavor:'Slow mornings'}
};
const fallback={color:'#f0b6d1',paper:'#fae4ed',tile:7,flavor:'My own rhythm'};
const suggestions={career:['Solve one LeetCode problem','Explain one concept out loud','Work on ScreenScore'],voice:['Retell one podcast idea out loud','Initiate a conversation','Record a 60-second thought'],health:['Take a walk','Book a badminton session','Prepare a nourishing meal'],people:['Reach out to one friend','Try a social activity','Volunteer'],adventure:['Explore a new place','Try a new hobby','Plan one small trip step'],learn:['Read for ten minutes','Listen to a podcast','Write down one thing learned'],money:['Read one finance concept','Review a spending category','Learn one tax term'],ground:['Put my phone away before bed','Meditate for five minutes','Write a one-line check-in']};
const fresh=()=>({goals:SEEDS,months:{},intentionSystems:[],intentionLogs:[]});
const uid=()=>crypto.randomUUID();
const numberFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'});
const showDate=key=>numberFormat.format(new Date(key+'T12:00:00'));
const weekday=key=>new Date(key+'T12:00:00').toLocaleDateString('en-US',{weekday:'narrow'});
const pct=n=>Math.round(n*100);
function Sticker({goal,className='',tile}) {
 const p=palette[goal.id]||fallback,index=tile??p.tile;
 const tint=tile===undefined&&goal.id==='learn'&&!goal.image?' il-learning-packet':'';
 return goal.image?<img className={'il-sticker il-custom '+className} src={goal.image} alt=""/>:<span aria-hidden="true" className={'il-sticker '+className+tint} style={{backgroundImage:'url("'+import.meta.env.BASE_URL+'art/intention-stickers.webp")',backgroundPosition:(index%4)/3*100+'% '+Math.floor(index/4)*100+'%'}}/>;
}
function PacketProgress({goal,stats}) {
 const reduce=useReducedMotion(),percent=pct(stats.fraction);
 return <div className="il-packet" role="img" aria-label={goal.title+' packet: '+percent+' percent weekly progress'} data-progress={percent}>
  <Sticker goal={goal} className="il-packet-empty"/>
  <motion.div aria-hidden="true" className="il-packet-full" initial={false} animate={{clipPath:'inset('+(100-percent)+'% 0 0 0)'}} transition={reduce?{duration:0}:{type:'tween',duration:.55,ease:[.22,1,.36,1]}}><Sticker goal={goal}/></motion.div>
 </div>
}
function Days({days,today,compact=false,onToggle,label}){return <div className={'il-days '+(compact?'compact':'')}>{days.map(d=>{const set=d.done??d.count>0;return onToggle?<button key={d.date} type="button" className={'il-date '+(set?'filled':'')+(d.date===today?' today':'')} aria-label={label+' '+showDate(d.date)} aria-pressed={set} disabled={d.date>today} title={showDate(d.date)+(set?' · logged':'')} onClick={()=>onToggle(d.date)}><span>{weekday(d.date)}</span><b>{set?'✓':'·'}</b></button>:<span key={d.date} className={'il-date '+(set?'filled':'')+(d.date===today?' today':'')} title={showDate(d.date)+(set?' · '+(d.count||1)+' check-in(s)':'')}><span>{weekday(d.date)}</span><b>{set?'✓':'·'}</b></span>})}</div>}
function IntentionCard({goal,stats,today,onClick}){
 const p=palette[goal.id]||fallback,reduce=useReducedMotion();
 return <motion.button layout type="button" className="il-card il-packet-button" style={{'--accent':p.color,'--card-paper':p.paper}} onClick={onClick} whileHover={reduce?undefined:{y:-5}} whileTap={reduce?undefined:{scale:.985}} aria-label={'Open '+goal.title}>
  <PacketProgress goal={goal} stats={stats}/>
  <div className="il-packet-caption"><h3>{goal.title} <ArrowRight size={15} aria-hidden="true"/></h3>
   <div className="il-card-stat"><span>{stats.target?stats.credit+' / '+stats.target+' weekly check-ins':'Choose a micro-system'}</span>{stats.target&&<strong>{pct(stats.fraction)}%</strong>}</div>
   <Days days={stats.last7} today={today} compact/>
  </div>
 </motion.button>
}
function SystemEditor({initial,onSave,onCancel}){const [action,setAction]=useState(initial?.action||''),[cue,setCue]=useState(initial?.cue||''),[target,setTarget]=useState(initial?.target||3);return <form className="il-editor" onSubmit={e=>{e.preventDefault();if(action.trim())onSave({action:action.trim(),cue:cue.trim(),target:weeklyTarget(target)})}}><label>Micro system action<input required aria-label="Intention micro system action" value={action} onChange={e=>setAction(e.target.value)} placeholder="e.g. Read ten minutes"/></label><label>After or when…<input value={cue} onChange={e=>setCue(e.target.value)} placeholder="e.g. After my morning tea"/></label><fieldset><legend>Days each week</legend><div className="il-targets">{[1,2,3,4,5,6,7].map(n=><button type="button" key={n} aria-pressed={target===n} onClick={()=>setTarget(n)}>{n}</button>)}</div></fieldset><div className="il-actions"><Button type="submit">{initial?.id?'Save changes':'Save micro-system'}</Button><Button variant="ghost" onClick={onCancel}>Cancel</Button></div></form>}
function GoalDetails({goal,year,today,update,onClose,openMonthly}){const [tab,setTab]=useState('systems'),[editor,setEditor]=useState(null),[logDate,setLogDate]=useState(today),[note,setNote]=useState(''),[notice,setNotice]=useState(''),[edit,setEdit]=useState(false);const stats=goalStats(year,goal.id,today),p=palette[goal.id]||fallback;
 const patchGoal=patch=>update(y=>({...y,goals:(y.goals||SEEDS).map(g=>g.id===goal.id?{...g,...patch}:g)}));
 const log=(sid,date)=>update(y=>toggleDay(y,sid,date,today));
 const save=fields=>{const id=editor?.id||uid();update(y=>({...y,intentionSystems:editor?.id?(y.intentionSystems||[]).map(s=>s.id===id?{...s,...fields}:s):[...(y.intentionSystems||[]),{id,goalId:goal.id,...fields}]}));setEditor(null)};
 const notes=(year.intentionNotes||[]).filter(n=>n.goalId===goal.id).sort((a,b)=>b.date.localeCompare(a.date));
 const addNote=()=>{if(!note.trim())return;update(y=>({...y,intentionNotes:[...(y.intentionNotes||[]),{id:uid(),goalId:goal.id,date:logDate,text:note.trim()}]}));setNote('')};
 const selectedWeek=rangeDays(weekStart(logDate),7);
 return <Sheet title={goal.title} description="Micro-systems and dated records" onClose={onClose} className="il-sheet"><div className="il-detail" style={{'--accent':p.color,'--card-paper':p.paper}}><div className="il-detail-hero"><div><Sticker goal={goal}/><p>{goal.description||'Give this intention a meaning of your own.'}</p><Button variant="outline" size="sm" onClick={()=>setEdit(x=>!x)}><PenLine size={14}/> Edit intention</Button></div><JellyJar fraction={stats.fraction} count={stats.done} color={p.color}/></div>
 {edit&&<div className="il-editor"><label>Intention name<input value={goal.title} onChange={e=>patchGoal({title:e.target.value})}/></label><label>What this means to me<textarea value={goal.description||''} onChange={e=>patchGoal({description:e.target.value})} rows={3}/></label><label className="il-upload"><Camera size={16}/> Add personal image<input type="file" accept="image/*" aria-label="Change intention cover" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const imageCount=(year.goals||SEEDS).filter(g=>g.image).length+Object.values(year.months||{}).reduce((n,m)=>n+(m.photos||[]).length,0);if(imageCount>=18&&!goal.image)throw Error('18 image limit; remove an earlier image first.');patchGoal({image:await smallImage(f)});setNotice('Image saved')}catch(err){setNotice(err.message)}}}/></label>{goal.image&&<Button variant="ghost" size="sm" onClick={()=>patchGoal({image:undefined})}>Use original sticker</Button>}<Button size="sm" onClick={()=>setEdit(false)}>Done</Button></div>}
 <div className="il-evidence"><div><b>{stats.done}</b><span>check-ins this week</span></div><div><b>{stats.month}</b><span>this month</span></div><div><b>{stats.year}</b><span>this year</span></div></div><p className="il-explain">Jelly represents your chosen weekly rhythm, not a score of your worth. The candy count is real check-ins.</p>
 <Tabs value={tab} onValueChange={setTab}><TabsList aria-label="Intention sections"><TabsTrigger value="systems">Micro-systems</TabsTrigger><TabsTrigger value="history">History</TabsTrigger><TabsTrigger value="notes">Notes</TabsTrigger></TabsList>
 <TabsContent value="systems"><div className="il-detail-heading"><div><h3>Your micro-systems</h3><p>Choose a tiny repeatable step, then log it.</p></div><Button size="sm" onClick={()=>setEditor({})}><Plus size={16}/> Add micro-system</Button></div>
 {editor&&<SystemEditor key={editor.id||editor.action||'new'} initial={editor} onSave={save} onCancel={()=>setEditor(null)}/>}
 {!stats.active.length&&!editor&&<div className="il-suggestions"><strong>Some ideas, only if they suit you:</strong>{(suggestions[goal.id]||['Take one small step','Make time to practice']).map(action=><button type="button" key={action} onClick={()=>setEditor({action})}><Plus size={15}/> {action}</button>)}</div>}
 {stats.active.map(s=>{const st=systemStats(year,s,today);return <article className="il-system" key={s.id}><div className="il-system-top"><div><h4>{s.action}</h4>{s.cue&&<p>After / when: {s.cue}</p>}<small>{st.done} of {st.target} days this week · {st.month} this month</small></div><Button variant={st.today?'outline':'default'} size="sm" onClick={()=>log(s.id,today)}>{st.today?<><Check size={16}/> Logged today</>:<>+ Log today</>}</Button></div><Progress value={pct(st.credit/st.target)} indicatorColor={p.color} label={s.action+' weekly rhythm'}/><Days days={rangeDays(weekStart(today),7).map(d=>({date:d,done:st.all.includes(d)}))} today={today} onToggle={day=>log(s.id,day)} label={s.action}/><div className="il-system-links"><button onClick={()=>setEditor(s)}>Edit</button><button onClick={()=>{if(confirm('Archive this micro-system? Its past check-ins will stay in your history.'))update(y=>({...y,intentionSystems:y.intentionSystems.map(x=>x.id===s.id?{...x,archived:true}:x)}))}}>Archive</button></div></article>})}</TabsContent>
 <TabsContent value="history"><div className="il-detail-heading"><div><h3>Check-in calendar</h3><p>Log or correct any past date; no future check-ins.</p></div></div><div className="il-date-control"><Button size="icon" variant="outline" aria-label="Previous week" onClick={()=>setLogDate(d=>shiftDate(d,-7))}><ArrowLeft size={18}/></Button><input aria-label="Check-in date" type="date" max={today} value={logDate} onChange={e=>{if(e.target.value&&e.target.value<=today)setLogDate(e.target.value)}}/><Button size="icon" variant="outline" aria-label="Next week" disabled={weekStart(logDate)===weekStart(today)} onClick={()=>setLogDate(d=>shiftDate(d,7)>today?today:shiftDate(d,7))}><ArrowRight size={18}/></Button></div>
 <p className="il-week-label">{showDate(selectedWeek[0])} – {showDate(selectedWeek[6])}</p>{stats.active.map(s=><article className="il-system" key={s.id}><h4>{s.action}</h4><Days days={selectedWeek.map(d=>({date:d,done:systemStats(year,s,today).all.includes(d)}))} today={today} onToggle={d=>log(s.id,d)} label={s.action}/></article>)}<h4>All evidence · most recent first</h4><div className="il-history-list">{(year.intentionSystems||[]).filter(s=>s.goalId===goal.id).flatMap(s=>systemStats(year,s,today).all.map(date=>({date,action:s.action,id:s.id}))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100).map(l=><div key={l.id+l.date}><span>{l.action}</span><small>{l.date}</small></div>)}{!stats.year&&!stats.days.size&&<p>No dated records yet.</p>}</div></TabsContent>
 <TabsContent value="notes"><div className="il-detail-heading"><div><h3>Little field notes</h3><p>What did you notice, learn or try?</p></div></div><label className="il-note-date">Date<input type="date" aria-label="Note date" max={today} value={logDate} onChange={e=>{if(e.target.value&&e.target.value<=today)setLogDate(e.target.value)}}/></label><textarea className="il-note" rows={4} aria-label="Intention note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Today I noticed…"/><VoiceKeepsake onTranscript={text=>setNote(n=>[n,text].filter(Boolean).join(' '))}/><Button disabled={!note.trim()} onClick={addNote}>Save note</Button>{notes.map(n=><article className="il-saved-note" key={n.id}><small>{n.date}</small><p>{n.text}</p><button type="button" onClick={()=>{if(confirm('Remove this note?'))update(y=>({...y,intentionNotes:y.intentionNotes.filter(x=>x.id!==n.id)}))}}>Remove</button></article>)}</TabsContent></Tabs>
 <div className="il-footer"><Button variant="outline" onClick={openMonthly}><BookOpen size={16}/> Monthly scrapbook</Button><button className="il-remove-goal" onClick={()=>{if(confirm('Archive this intention? Monthly systems and dated records will stay saved.')){patchGoal({archived:true});onClose()}}}>Archive intention</button></div>{notice&&<p role="status">{notice}</p>}</div></Sheet>
}
export default function YearGoals({value,onChange}){
 const year=value||fresh(),goals=(year.goals||SEEDS).filter(g=>!g.archived),[view,setView]=useState('intentions'),[active,setActive]=useState(null),[adding,setAdding]=useState(false),[newTitle,setNewTitle]=useState(''),[newDesc,setNewDesc]=useState(''),[today,setToday]=useState(()=>dateKey());
 useEffect(()=>{const id=setInterval(()=>setToday(dateKey()),30000);return()=>clearInterval(id)},[]);
 const update=fn=>onChange(old=>fn(old||fresh())),goal=goals.find(g=>g.id===active);
 const all=goals.flatMap(g=>goalStats(year,g.id,today).active.map(s=>({s,g,st:systemStats(year,s,today)}))),completed=all.filter(x=>x.st.today).length;
 const addGoal=e=>{e.preventDefault();if(!newTitle.trim())return;const id=uid();update(y=>({...y,goals:[...(y.goals||SEEDS),{id,title:newTitle.trim(),description:newDesc.trim()}]}));setNewTitle('');setNewDesc('');setAdding(false);setActive(id)};
 return <MotionConfig reducedMotion="user"><section className="il-page" aria-label="2027 intentions and tracking">
 <header className="il-top"><div className="il-title"><span className="il-year-stamp">2027</span><h2>My life<br/><em>in bloom.</em></h2><p>Small systems. A year of becoming.</p></div><div className="il-title-art il-solo-hero" aria-hidden="true"><Sticker goal={SEEDS[5]} tile={5} className="il-hero-smiski"/></div><div className="il-top-actions"><Button variant="outline" onClick={()=>setView(view==='months'?'intentions':'months')}>{view==='months'?<><ArrowLeft size={17}/> Intentions</>:<><BookOpen size={17}/> Monthly scrapbook</>}</Button><Button onClick={()=>setAdding(true)}><Plus size={18}/> New intention</Button></div></header>
 {view==='months'?<MonthlyScrapbook value={year} onChange={onChange} embedded/>:<><div className="il-today"><div><span className="il-eyebrow"><CalendarDays size={15}/> {showDate(today)} · today</span><b>{completed}<span> / {all.length}</span></b><small>micro-systems logged today</small></div><div className="il-today-action">{all.length?all.map(({g,s,st})=><button type="button" className={'il-quick '+(st.today?'done':'')} aria-pressed={st.today} key={s.id} onClick={()=>update(y=>toggleDay(y,s.id,today,today))}><span style={{background:(palette[g.id]||fallback).color}}>{st.today?'✓':'+'}</span><strong>{s.action}</strong><small>{g.title}</small></button>):<p>Open an intention below and add your first micro-system. Then check it off right here.</p>}</div></div>
 <div className="il-section-heading"><div><h3>My 2027 intentions</h3><p>Tap a packet to open its micro-systems, jar and history.</p></div><span className="il-legend"><i/> Last 7 days</span></div><div className="il-grid">{goals.map(g=><IntentionCard key={g.id} goal={g} today={today} stats={goalStats(year,g.id,today)} onClick={()=>setActive(g.id)}/>)}</div>
 {(year.goals||SEEDS).some(g=>g.archived)&&<details className="il-archive"><summary>Archived intentions</summary>{(year.goals||SEEDS).filter(g=>g.archived).map(g=><div key={g.id}>{g.title} <Button size="sm" variant="outline" onClick={()=>update(y=>({...y,goals:y.goals.map(x=>x.id===g.id?{...x,archived:false}:x)}))}>Restore</Button></div>)}</details>}</>}
 {goal&&<GoalDetails key={goal.id} goal={goal} year={year} today={today} update={update} onClose={()=>setActive(null)} openMonthly={()=>{setActive(null);setView('months')}}/>}
 {adding&&<Sheet title="A new intention" onClose={()=>setAdding(false)} className="il-sheet"><form className="il-editor" onSubmit={addGoal}><label>Name<input required aria-label="New 2027 intention" value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Something I want to make room for"/></label><label>Why it matters<textarea value={newDesc} onChange={e=>setNewDesc(e.target.value)} rows={4}/></label><Button type="submit">Create intention</Button></form></Sheet>}
 </section></MotionConfig>
}
