import React,{useMemo,useState} from 'react';
import {AREAS,STATUSES,PRIORITIES,id,starterState,normalizeMindState,completion,newTask} from './mindSystemsData.js';
import './mind-systems.css';
const fmt=d=>{if(!d)return 'Someday';const [y,m,day]=d.split('-');return y&&m&&day?new Date(+y,+m-1,+day,12).toLocaleDateString('en-US',{month:'short',day:'numeric'}):d};
const samplePrompts=[
 'What am I avoiding because I am waiting to feel ready?',
 'What would make an ordinary week feel more alive now?',
 'What is the smallest proof that I am learning, not just preparing?',
 'Which three things are worth my attention this week?',
 'What do I need less of to make room for what I value?'
];
export default function MindSystems({value,onChange}){
 const data=useMemo(()=>normalizeMindState(value),[value]);
 const [tab,setTab]=useState('tasks');
 const [area,setArea]=useState('All');
 const [status,setStatus]=useState('All');
 const [priority,setPriority]=useState('All');
 const [draft,setDraft]=useState('');
 const [draftArea,setDraftArea]=useState('Confidence & social');
 const [open,setOpen]=useState(null);
 const [newStep,setNewStep]=useState('');
 const [reflectionPrompt,setReflectionPrompt]=useState(0);
 const [search,setSearch]=useState('');
 const [batch,setBatch]=useState(1);
 const [tripOnly,setTripOnly]=useState(false);
 const tripTasks=data.tasks.filter(t=>t.trip==='nyc-christmas-2026');
 const PAGE_SIZE=7;
 const update=patch=>onChange({...data,...patch});
 const patchTask=(taskId,change)=>update({tasks:data.tasks.map(t=>t.id===taskId?{...t,...change}:t)});
 const addTask=()=>{const task=newTask();update({tasks:[task,...data.tasks]});setOpen(task.id);setNewStep('');setTab('tasks')};
 const addThought=e=>{e.preventDefault();if(!draft.trim())return;update({thoughts:[{id:id(),text:draft.trim(),area:draftArea,date:new Date().toISOString().slice(0,10)},...data.thoughts]});setDraft('')};
 const filtered=data.tasks.filter(t=>(!tripOnly||t.trip==='nyc-christmas-2026')&&(area==='All'||area===t.area)&&(status==='All'||status===t.status)&&(priority==='All'||priority===t.priority)&&(!search||[t.title,t.notes,t.area].join(' ').toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>(Number(!!b.trip)-Number(!!a.trip))||(a.trip&&b.trip?(a.due||'').localeCompare(b.due||''):0)||({High:0,Medium:1,Low:2}[a.priority]-{High:0,Medium:1,Low:2}[b.priority])||({ 'In progress':0,'Not started':1,'Done':2,"Couldn't do":3,'Cancelled':4}[a.status]-{'In progress':0,'Not started':1,'Done':2,"Couldn't do":3,'Cancelled':4}[b.status]));
 const displayed=tripOnly?filtered:filtered.slice(0,batch*PAGE_SIZE);
 const resetFilters=()=>setBatch(1);
 const countDone=data.tasks.filter(t=>t.status==='Done').length;
 const completedSteps=data.tasks.reduce((acc,t)=>acc+t.steps.filter(s=>s.done).length,0);
 const totalSteps=data.tasks.reduce((acc,t)=>acc+t.steps.length,0);
 const focus=data.tasks.filter(t=>t.priority==='High'&&t.status!=='Done'&&t.status!=='Cancelled').slice(0,4);
 const task=data.tasks.find(t=>t.id===open);
 const setSystem=(field,text)=>patchTask(task.id,{system:{...task.system,[field]:text}});
 const modifyStep=(stepId,change)=>patchTask(task.id,{steps:task.steps.map(s=>s.id===stepId?{...s,...change}:s)});
 const addStep=e=>{e.preventDefault();if(!newStep.trim())return;patchTask(task.id,{steps:[...task.steps,{id:id(),label:newStep.trim(),done:false}]});setNewStep('')};
 const removeTask=()=>{if(!window.confirm('Delete this task and its microsteps?'))return;update({tasks:data.tasks.filter(t=>t.id!==task.id)});setOpen(null)};
 return <section className="ms-page" aria-label="Mind and systems 2027">
  <div className="ms-overline">✳ A SOFT RESET FOR 2027 · PERSONAL WORKSPACE</div>
  <div className="ms-hero"><div><span className="ms-eyebrow">DEAR DIARY · WHAT'S ON MY MIND</span><h1>little steps,<br/><em>big becoming.</em> ♡</h1><p>A quiet Japanese-inspired notebook for whatever is on your mind. See the next small step—not another mountain of tasks.</p><div className="ms-hero-links"><button onClick={()=>setTab('inbox')}>✎ Empty my mind</button><button onClick={()=>setTab('tasks')}>✳ Open my systems</button></div></div><div className="ms-doodle" aria-hidden="true"><div className="ms-paper-top">二〇二七 · little notes</div><span>枝</span><strong>一歩ずつ<br/><small>one step at a time</small></strong><small>☁ · ☾ · ✿</small></div></div>
  <div className="ms-metrics" aria-label="Progress overview"><div><strong>{data.thoughts.length}</strong><span>thoughts held</span></div><div><strong>{data.tasks.length}</strong><span>life plans</span></div><div><strong>{countDone}</strong><span>finished plans</span></div><div><strong>{completedSteps} / {totalSteps}</strong><span>tiny steps completed</span></div></div>
  <div className="ms-tabs" role="tablist" aria-label="Mind workspace views">{[['inbox','♡ Thought inbox'],['tasks','✳ Micro systems'],['review','☾ Weekly reset']].map(([key,label])=><button key={key} role="tab" aria-selected={tab===key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{label}</button>)}</div>
  {tab==='inbox'&&<div className="ms-inbox">
   <div className="ms-panel"><h2>brain dump, unfiltered <em>♡</em></h2><p>Write anything on your mind. This isn't a to-do list until you decide it is.</p><form onSubmit={addThought}><label className="ms-label" htmlFor="ms-thought">What is taking up space in your head?</label><textarea id="ms-thought" rows="5" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="I keep thinking about..."/><div className="ms-form-actions"><label>Place it under <select value={draftArea} onChange={e=>setDraftArea(e.target.value)}>{AREAS.map(x=><option key={x}>{x}</option>)}</select></label><button type="submit" className="ms-primary">＋ Add thought</button></div></form></div>
   <div className="ms-thought-list"><div className="ms-between"><h3>what's been on my mind</h3><span>{data.thoughts.length} notes</span></div>{data.thoughts.map(t=><article className="ms-thought" key={t.id}><div className="ms-thought-meta"><span>{t.area}</span><small>{fmt(t.date)}</small></div><textarea aria-label="Edit thought" value={t.text} rows={Math.max(3,Math.min(9,Math.ceil(t.text.length/75)))} onChange={e=>update({thoughts:data.thoughts.map(x=>x.id===t.id?{...x,text:e.target.value}:x)})}/><div className="ms-thought-actions"><button onClick={()=>{const nt=newTask();nt.title=t.text.slice(0,95);nt.area=t.area;nt.notes='From thought inbox: '+t.text;update({tasks:[nt,...data.tasks]});setTab('tasks');setOpen(nt.id)}}>✳ Turn into a plan</button><button className="ms-delete-link" onClick={()=>{if(window.confirm('Delete this note?'))update({thoughts:data.thoughts.filter(x=>x.id!==t.id)})}}>Remove</button></div></article>)}</div>
  </div>}
  {tab==='tasks'&&<div className="ms-workspace">
   <div className="ms-section-title"><div><span className="ms-eyebrow">2027 GOALS, BUILT FROM SMALL BEHAVIORS</span><h2>the micro-systems board <em>✿</em></h2><p>Each card has a priority, status, small steps, and a routine you can actually repeat.</p></div><button className="ms-primary" onClick={addTask}>＋ New plan</button></div>
   <div className="ms-panel"><div className="ms-between"><div><span className="ms-eyebrow">DECEMBER 20–23 · BEFORE NEW YORK</span><h3>Christmas departure countdown</h3><p>{tripTasks.filter(t=>t.status==='Done').length}/{tripTasks.length} plans finished · prep today, small steps after work, final check Wednesday.</p></div><button className="ms-primary" onClick={()=>{setTripOnly(v=>!v);setArea('All');setStatus('All');setPriority('All');setSearch('');resetFilters()}}>{tripOnly?'Show all plans':'Show Christmas checklist'}</button></div></div>
   <div className="ms-filters"><label>Search <input aria-label="Search plans" placeholder="Find a plan..." value={search} onChange={e=>{setSearch(e.target.value);resetFilters()}}/></label><label>Life area <select value={area} onChange={e=>{setArea(e.target.value);resetFilters()}}><option>All</option>{AREAS.map(a=><option key={a}>{a}</option>)}</select></label><label>Status <select value={status} onChange={e=>{setStatus(e.target.value);resetFilters()}}><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>Priority <select value={priority} onChange={e=>{setPriority(e.target.value);resetFilters()}}><option>All</option>{PRIORITIES.map(p=><option key={p}>{p}</option>)}</select></label></div>
   <div className="ms-list-count"><span>{filtered.length} plans found · showing {displayed.length}</span><span>✿ Open a row to edit its system</span></div>
   <div className="ms-compact-list" aria-label="Micro systems plan list">
    {displayed.map(t=>{const next=t.steps.find(step=>!step.done);return <article key={t.id} className="ms-compact-row">
      <div className="ms-row-leading"><span className="ms-ink-flower" aria-hidden="true">✿</span></div>
      <div className="ms-row-content"><div className="ms-row-overline"><span className="ms-area">{t.area}</span><span className={'ms-priority ms-priority-'+t.priority.toLowerCase()}>{t.priority}</span>{t.due&&<span className="ms-when">◷ {fmt(t.due)}</span>}</div>
       <button className="ms-row-title" onClick={()=>{setOpen(t.id);setNewStep('')}}>{t.title||'Untitled plan'} <span>↗</span></button>
       <div className="ms-row-bottom">{next?<label className="ms-next-step"><input type="checkbox" checked={false} onChange={()=>patchTask(t.id,{steps:t.steps.map(step=>step.id===next.id?{...step,done:true}:step)})} aria-label={'Complete next step: '+next.label}/><span>{next.label}</span></label>:<span className="ms-next-step">{t.steps.length?'♡ All microsteps finished':'Add your first microstep ✿'}</span>}<span className="ms-row-progress">{t.steps.filter(x=>x.done).length}/{t.steps.length} steps</span></div>
      </div>
      <div className="ms-row-side"><span className={'ms-status ms-status-'+t.status.toLowerCase().replaceAll(' ','-').replaceAll("'",'')}>{t.status}</span><span className="ms-mini-progress"><span style={{width:completion(t)+'%'}}/></span><button className="ms-row-open" aria-label={'Open '+t.title} onClick={()=>{setOpen(t.id);setNewStep('')}}>Edit ↗</button></div>
     </article>})}
    {!filtered.length&&<div className="ms-empty">No plans match these filters. Try choosing “All” or make a new one.</div>}
   </div>
   {displayed.length<filtered.length&&<div className="ms-showmore"><button onClick={()=>setBatch(n=>n+1)}>＋ Show {Math.min(PAGE_SIZE,filtered.length-displayed.length)} more plans</button><small>Keeping the page light, seven plans at a time.</small></div>}
  </div>}
  {tab==='review'&&<div className="ms-review">
   <div className="ms-panel"><span className="ms-eyebrow">A SUNDAY RESET, NOT ANOTHER PERFORMANCE REVIEW</span><h2>check in with the real you <em>♡</em></h2><p>Notice what matters, choose just a few priorities, and make your systems easier instead of making yourself work harder.</p><div className="ms-prompts">{samplePrompts.map((p,i)=><button key={i} className={i===reflectionPrompt?'active':''} onClick={()=>setReflectionPrompt(i)}>{i+1}</button>)}</div><strong className="ms-big-prompt">{samplePrompts[reflectionPrompt]}</strong><textarea aria-label="Weekly journal reflection" rows="7" value={data.reflection||''} onChange={e=>update({reflection:e.target.value})} placeholder="A little honesty, without judgment..."/><div className="ms-review-footer"><span>Saved privately in this browser with your Bloom backup.</span><button onClick={()=>update({lastReview:new Date().toISOString().slice(0,10)})} className="ms-primary">Mark weekly reset complete</button></div>{data.lastReview&&<small>Last reset: {fmt(data.lastReview)}</small>}</div>
   <aside className="ms-focus"><span className="ms-eyebrow">YOUR NORTH STAR</span><h3>three things to nurture</h3><ol><li><b>SWE & career</b><span>Learn with active recall and build tangible portfolio work.</span></li><li><b>Gym & health</b><span>Train, log your progress, recover, and eat well.</span></li><li><b>Confidence & connection</b><span>Practice being seen, make friends, and have experiences now.</span></li></ol><h4>High-priority plans to revisit</h4>{focus.map(t=><button key={t.id} onClick={()=>{setTab('tasks');setOpen(t.id)}}>{t.title} ↗</button>)}</aside>
  </div>}
  {task&&<div className="ms-modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(null)}}><div className="ms-modal" role="dialog" aria-modal="true" aria-labelledby="ms-modal-title"><div className="ms-modal-head"><div><span className="ms-eyebrow">ONE STEP, THEN ANOTHER</span><h2 id="ms-modal-title">your little action plan ♡</h2></div><button aria-label="Close plan" onClick={()=>setOpen(null)}>×</button></div>
   <div className="ms-edit-grid"><label className="ms-span">Plan title<input value={task.title} onChange={e=>patchTask(task.id,{title:e.target.value})} placeholder="A goal, big or tiny"/></label><label>Life area<select value={task.area} onChange={e=>patchTask(task.id,{area:e.target.value})}>{AREAS.map(a=><option key={a}>{a}</option>)}</select></label><label>Priority<select value={task.priority} onChange={e=>patchTask(task.id,{priority:e.target.value})}>{PRIORITIES.map(p=><option key={p}>{p}</option>)}</select></label><label>Status<select value={task.status} onChange={e=>patchTask(task.id,{status:e.target.value})}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select></label><label>Target date<input type="date" value={task.due||''} onChange={e=>patchTask(task.id,{due:e.target.value})}/></label></div>
   <section className="ms-modal-section"><div className="ms-between"><h3>✳ Tiny steps</h3><span>{completion(task)}% complete</span></div><p>Check each step as you go. Edit the text or add as many smaller actions as you need.</p>{task.steps.map((s)=><div className="ms-step" key={s.id}><input aria-label={'Complete '+s.label} type="checkbox" checked={s.done} onChange={e=>modifyStep(s.id,{done:e.target.checked})}/><input aria-label="Edit microstep" value={s.label} onChange={e=>modifyStep(s.id,{label:e.target.value})}/><button aria-label="Remove microstep" onClick={()=>patchTask(task.id,{steps:task.steps.filter(x=>x.id!==s.id)})}>×</button></div>)}<form className="ms-step-add" onSubmit={addStep}><input aria-label="New microstep" placeholder="A tiny next action..." value={newStep} onChange={e=>setNewStep(e.target.value)}/><button type="submit">＋ Add step</button></form></section>
   <section className="ms-modal-section"><h3>☾ Build a system, not just a goal</h3><p>Attach the habit to something you already do. Make starting so small it feels easy.</p><div className="ms-edit-grid"><label>When / cue<input value={task.system.cue||''} placeholder="After I finish coffee..." onChange={e=>setSystem('cue',e.target.value)}/></label><label>Two-minute version<input value={task.system.tiny||''} placeholder="Open the textbook..." onChange={e=>setSystem('tiny',e.target.value)}/></label><label>How often<input value={task.system.rhythm||''} placeholder="Mon/Wed/Fri..." onChange={e=>setSystem('rhythm',e.target.value)}/></label><label>Small reward<input value={task.system.reward||''} placeholder="Check it off, feel the win" onChange={e=>setSystem('reward',e.target.value)}/></label><label className="ms-span">What makes this hard? Make it easier.<input value={task.system.obstacle||''} placeholder="When I'm exhausted, I can..." onChange={e=>setSystem('obstacle',e.target.value)}/></label></div></section>
   <section className="ms-modal-section"><label className="ms-span">Notes / reflection<textarea rows="3" value={task.notes||''} onChange={e=>patchTask(task.id,{notes:e.target.value})} placeholder="What worked? What do I want to remember?"/></label></section>
   <footer className="ms-modal-footer"><button className="ms-danger" onClick={removeTask}>Delete plan</button><span>Changes save automatically ♡</span><button className="ms-primary" onClick={()=>setOpen(null)}>Done</button></footer>
  </div></div>}
  <p className="ms-footnote">A gentle note: your thoughts and plans live in this browser's Bloom & Balance data. Export a backup before switching devices or clearing browser storage; no automatic cross-device sync is promised.</p>
 </section>
}