import React,{useMemo,useState} from 'react';
import './holistic-calendar.css';

export const PLAN_CATEGORIES=[
 {id:'wellness',name:'Wellness',icon:'✿',color:'#de8aa1'},
 {id:'social',name:'Social',icon:'♡',color:'#ae99c7'},
 {id:'computer-science',name:'Computer science',icon:'⌘',color:'#8aa6cb'},
 {id:'work',name:'Work',icon:'✎',color:'#d8a16f'},
 {id:'errands',name:'Errands',icon:'☕',color:'#94b79e'},
 {id:'personal',name:'Personal',icon:'☾',color:'#c5ab8d'}
];
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const TODAY=()=>dayKey(new Date());
export function dayKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function parseDay(k){if(!ISO.test(k||''))return new Date();const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)}
export function moveDay(k,days){const d=parseDay(k);d.setDate(d.getDate()+days);return dayKey(d)}
export function weekStart(k){const d=parseDay(k);return moveDay(k,-((d.getDay()+6)%7))}
export function calendarCells(k){const d=parseDay(k),monthStart=dayKey(new Date(d.getFullYear(),d.getMonth(),1,12)),start=weekStart(monthStart),last=new Date(d.getFullYear(),d.getMonth()+1,0,12);const end=moveDay(dayKey(last),6-((last.getDay()+6)%7));const days=[];for(let day=start;day<=end;day=moveDay(day,1))days.push(day);return days}
export function categoryFor(id){return PLAN_CATEGORIES.find(c=>c.id===id)||PLAN_CATEGORIES.at(-1)}
const fmt=(k,opts)=>parseDay(k).toLocaleDateString('en-US',opts);
const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const idFor=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'plan-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const EMPTY={title:'',date:TODAY(),time:'',category:'wellness',notes:''};
const isValidDate=k=>ISO.test(k||'')&&!Number.isNaN(parseDay(k).getTime());
export function normalizeCalendarEvent(e){if(!e||typeof e!=='object'||!isValidDate(e.date)||!String(e.title||'').trim())return null;return {id:String(e.id||idFor()),title:String(e.title).trim().slice(0,140),date:e.date,time:/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time||'')?e.time:'',category:categoryFor(e.category).id,notes:String(e.notes||'').slice(0,600),done:!!e.done}}
export function HolisticCalendar({entries=[],onChange,onOpenDay}){
 const [selected,setSelected]=useState(TODAY);
 const [mode,setMode]=useState('week');
 const [category,setCategory]=useState('all');
 const [status,setStatus]=useState('all');
 const [form,setForm]=useState(null);
 const [notice,setNotice]=useState('');
 const all=useMemo(()=>(Array.isArray(entries)?entries:[]).map(normalizeCalendarEvent).filter(Boolean),[entries]);
 const visible=useMemo(()=>all.filter(e=>(category==='all'||e.category===category)&&(status==='all'||(status==='done'?e.done:!e.done))),[all,category,status]);
 const days=mode==='week'?Array.from({length:7},(_,i)=>moveDay(weekStart(selected),i)):calendarCells(selected);
 const shown=new Map(days.map(k=>[k,visible.filter(e=>e.date===k).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99')||a.title.localeCompare(b.title))]));
 const start=days[0],end=days.at(-1);
 const range=mode==='month'?fmt(selected,{month:'long',year:'numeric'}):fmt(start,{month:'short',day:'numeric'})+' — '+fmt(end,{month:'short',day:'numeric',year:'numeric'});
 const count=visible.filter(e=>e.date>=start&&e.date<=end).length;
 const completed=visible.filter(e=>e.date>=start&&e.date<=end&&e.done).length;
 const write=next=>onChange(next);
 const startNew=(date=selected)=>{setForm({...EMPTY,date});setNotice('')};
 const edit=e=>{setForm({...e});setNotice('')};
 const submit=e=>{
  e.preventDefault();
  if(!form.title.trim()||!isValidDate(form.date)){setNotice('Add a title and valid date.');return}
  const entry=normalizeCalendarEvent({...form,id:form.id||idFor()});
  const next=form.id?all.map(x=>x.id===form.id?entry:x):[...all,entry];
  write(next);setSelected(entry.date);setForm(null);setNotice('');
 };
 const toggle=e=>write(all.map(x=>x.id===e.id?{...x,done:!x.done}:x));
 const remove=e=>{write(all.filter(x=>x.id!==e.id));setForm(null)};
 const navigate=direction=>{if(mode==='week')setSelected(moveDay(selected,7*direction));else{const d=parseDay(selected);d.setDate(1);d.setMonth(d.getMonth()+direction);setSelected(dayKey(d))}};
 const extras=visible.filter(e=>e.date===selected).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
 return <section className="hc" id="little-calendar" aria-label="Your holistic life calendar">
  <div className="hc-topline"><span>04 / THE EVERYDAY, TOGETHER</span><span>✳ a place for every little plan</span></div>
  <div className="hc-heading">
   <div className="hc-title-area"><span className="hc-kicker">♡ MY LITTLE LIFE AT A GLANCE</span><h2>the days are <em>yours to make.</em></h2><p>One calendar for wellness, friends, work, coding and everything in between.</p></div>
   <div className="hc-stickers" aria-hidden="true"><span className="hc-sticker-mug">🍵</span><span className="hc-sticker-star">✳</span><span className="hc-sticker-heart">♡</span></div>
  </div>
  <div className="hc-surface">
   <div className="hc-toolbar">
    <div className="hc-date-controls"><button type="button" aria-label="Previous calendar period" onClick={()=>navigate(-1)}>‹</button><strong>{range}</strong><button type="button" aria-label="Next calendar period" onClick={()=>navigate(1)}>›</button><button type="button" className="hc-today" onClick={()=>setSelected(TODAY())}>Today</button></div>
    <div className="hc-tools">
     <div className="hc-switch" aria-label="Calendar view">{['week','month'].map(v=><button key={v} type="button" aria-pressed={mode===v} className={mode===v?'active':''} onClick={()=>setMode(v)}>{v==='week'?'Week':'Month'}</button>)}</div>
     <button type="button" className="hc-add" onClick={()=>startNew()}>＋ New plan</button>
    </div>
   </div>
   <div className="hc-filters"><span className="hc-filter-label">✳ SHOW ME</span><div className="hc-filter-scroll"><button type="button" className={category==='all'?'selected':''} onClick={()=>setCategory('all')}>All my plans</button>{PLAN_CATEGORIES.map(c=><button key={c.id} type="button" className={category===c.id?'selected':''} onClick={()=>setCategory(c.id)}><span style={{color:c.color}}>{c.icon}</span> {c.name}</button>)}</div><label className="hc-status">Status <select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All</option><option value="open">To do</option><option value="done">Done</option></select></label></div>
   <div className="hc-summary"><span>{count} plan{count===1?'':'s'} in view · {completed} finished</span><span>tap a day or ＋ to add your own card</span></div>
   <div className={'hc-calendar hc-calendar--'+mode} role="grid" aria-label={mode+' calendar'}>
    {weekdays.map(w=><div key={w} className="hc-weekday" role="columnheader">{w}</div>)}
    {days.map(k=>{
     const dayEvents=shown.get(k)||[];const currentMonth=k.slice(0,7)===selected.slice(0,7);
     return <div key={k} className={'hc-day '+(k===selected?'is-selected ':'')+(k===TODAY()?'is-today ':'')+(!currentMonth&&mode==='month'?'is-other':'')} role="gridcell" aria-label={fmt(k,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}>
      <button type="button" className="hc-day-date" onClick={()=>setSelected(k)} aria-label={'Select '+k}><span>{fmt(k,{day:'numeric'})}</span>{mode==='week'&&<small>{fmt(k,{month:'short'})}</small>}</button>
      <div className="hc-day-events">{dayEvents.slice(0,mode==='month'?3:7).map(e=><div key={e.id} className={'hc-event '+(e.done?'is-done':'')} style={{'--hc-event-color':categoryFor(e.category).color}}>
        <input type="checkbox" checked={e.done} onChange={()=>toggle(e)} aria-label={'Complete '+e.title}/>
        <button type="button" className="hc-event-copy" onClick={()=>edit(e)} title={'Edit '+e.title}><span className="hc-event-icon">{categoryFor(e.category).icon}</span><span>{e.time&&<small>{e.time} </small>}{e.title}</span></button>
       </div>)}
       {dayEvents.length>(mode==='month'?3:7)&&<button type="button" className="hc-more" onClick={()=>setSelected(k)}>+{dayEvents.length-(mode==='month'?3:7)} more</button>}
      </div>
      <button type="button" className="hc-day-add" aria-label={'Add plan on '+k} onClick={()=>startNew(k)}>＋</button>
     </div>})}
   </div>
   <div className="hc-lower"><div className="hc-day-detail"><div><span className="hc-kicker">DEAR DIARY · SELECTED DAY</span><h3>{fmt(selected,{weekday:'long',month:'long',day:'numeric'})} <span>♡</span></h3></div><button type="button" onClick={()=>startNew(selected)}>＋ add a little plan</button></div>
    <div className="hc-detail-list">{extras.length?extras.map(e=><div className="hc-detail-item" key={e.id} style={{'--hc-event-color':categoryFor(e.category).color}}><input type="checkbox" checked={e.done} aria-label={'Complete '+e.title} onChange={()=>toggle(e)}/><button type="button" onClick={()=>edit(e)}><strong>{e.title}</strong><span>{categoryFor(e.category).icon} {categoryFor(e.category).name}{e.time?' · '+e.time:''}{e.notes?' · '+e.notes:''}</span></button></div>):<p>Nothing on the page yet. Leave it open, or add something lovely. ✿</p>}</div>
   </div>
   <p className="hc-privacy">♡ Your calendar cards are saved in this browser and included in your Bloom & Balance backup. They are not automatically synced with Notion or Google Calendar.</p>
  </div>
  {form&&<div className="hc-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setForm(null)}}><div className="hc-dialog" role="dialog" aria-modal="true" aria-labelledby="hc-dialog-title">
   <div className="hc-dialog-heading"><div><span className="hc-kicker">A LITTLE SOMETHING TO LOOK FORWARD TO</span><h3 id="hc-dialog-title">{form.id?'Edit your plan':'Add to your calendar'} ♡</h3></div><button type="button" aria-label="Close" onClick={()=>setForm(null)}>×</button></div>
   <form onSubmit={submit} className="hc-form">
    <label>What are we planning?<input autoFocus maxLength={140} required placeholder="LeetCode practice, coffee with Bonnie, gym..." value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></label>
    <div className="hc-form-row"><label>Day<input type="date" required value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></label><label>Time <small>(optional)</small><input type="time" value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))}/></label></div>
    <label>Calendar / category<select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{PLAN_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select></label>
    <label>Little notes <small>(optional)</small><textarea maxLength={600} rows="3" placeholder="Anything to remember..." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/></label>
    {notice&&<p role="alert">{notice}</p>}
    <div className="hc-dialog-actions">{form.id&&<button type="button" className="hc-delete" onClick={()=>remove(form)}>Delete</button>}<button type="button" className="hc-cancel" onClick={()=>setForm(null)}>Cancel</button><button type="submit" className="hc-save">{form.id?'Save changes':'Add plan ✿'}</button></div>
   </form>
  </div></div>}
 </section>;
}
export default HolisticCalendar;
