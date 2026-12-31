import React,{useEffect,useRef,useState} from 'react';
import {motion,useMotionValue,useSpring,useTransform,useReducedMotion} from 'motion/react';
import {BookOpen,CalendarDays,CircleUserRound,Flower2,Heart,Menu,NotebookPen,Wallet,Code2,Dumbbell,Sparkles,X,ChevronRight,ArrowDownRight} from 'lucide-react';
import {uid,readableDate} from './lifeJournalModel.js';
const art=name=>import.meta.env.BASE_URL+'art/'+name;
const CHAPTERS=[
 {id:'today',label:'My day',icon:NotebookPen,hint:'Daily notebook',color:'#ba7b92'},
 {id:'calendar',label:'Calendar',icon:CalendarDays,hint:'All my plans',color:'#c88c55'},
 {id:'social',label:'A year of side gigs',icon:Sparkles,hint:'Memories & systems',color:'#7d9963'},
 {id:'wellness',label:'Wellness log',icon:Heart,hint:'Care & library',color:'#b38bb6'},
 {id:'studio',label:'Ritual studio',icon:Flower2,hint:'My routines',color:'#d99f8d'},
 {id:'recomp',label:'Body Recomp ✿',icon:Dumbbell,hint:'Movement & strength',color:'#a3b57d'},
 {id:'money',label:'Money Garden ✿',icon:Wallet,hint:'Money & learning',color:'#b3a269'},
 {id:'swe',label:'SWE Glow-Up ✧',icon:Code2,hint:'My Google journey',color:'#5179cd'},
 {id:'about',label:'My space',icon:CircleUserRound,hint:'Preferences & backup',color:'#aa9bb3'}
];
export function BloomNavigation({page,dateLabel,onNavigate,mobileNav,onToggle}){
 const chapter=CHAPTERS.find(x=>x.id===page)||CHAPTERS[0];
 return <>
 <div className="top-ribbon bloom-topline"><span><span aria-hidden="true">✿</span> {chapter.hint}</span><span className="ribbon-right">bloom & balance · {dateLabel}</span></div>
 <header className="site-header bloom-book-spine">
  <button className="brand bloom-brand" aria-label="Home" onClick={()=>onNavigate('today')}><span className="brand-mark bloom-brand-mark" aria-hidden="true"><Flower2 size={26} strokeWidth={1.3}/><span>b</span></span><span><strong>bloom <i>&</i> balance</strong><small>my little world</small></span></button>
  <div className="bloom-nav-note"><span>my chapters</span><span aria-hidden="true">✿</span></div>
  <nav className={'nav-links bloom-chapter-map '+(mobileNav?'nav-open':'')} aria-label="Main navigation">
   {CHAPTERS.map(({id,label,icon:Icon,hint,color})=><motion.button key={id} type="button" aria-current={page===id?'page':undefined} className={'bloom-chapter '+(page===id?'active':'')} onClick={()=>onNavigate(id)} whileTap={{scale:.98}} style={{'--chapter-color':color}}>
    {page===id&&<motion.span className="bloom-active-tab" layoutId="bloom-chapter-active" transition={{type:'spring',stiffness:340,damping:34}} aria-hidden="true"/>}
    <span className="bloom-chapter-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.65}/></span><span className="bloom-chapter-text"><strong>{label}</strong><small aria-hidden="true">{hint}</small></span><ChevronRight className="bloom-chevron" size={14} aria-hidden="true"/>
   </motion.button>)}
  </nav>
  <div className="bloom-spine-foot" aria-hidden="true"><img src={art('wellness-floral-sprig.webp')} alt="" loading="lazy"/><span>small things,<br/>big becoming.</span></div>
  <div className="header-actions"><button className="date-chip bloom-date" onClick={()=>onNavigate('calendar')}><CalendarDays size={16}/> {dateLabel}</button><button className="mobile-menu" aria-label="Toggle menu" aria-expanded={mobileNav} onClick={onToggle}>{mobileNav?<X size={22}/>:<Menu size={22}/>}</button></div>
 </header>
 {mobileNav&&<button className="bloom-mobile-scrim" aria-label="Close navigation" onClick={onToggle}/>}
 </>
}
export function BloomHomeCover({date,done,total,onOpenDay,onOpenMind,onOpenMemories,onOpenWellness}){
 const reduce=useReducedMotion(),frame=useRef(null);
 const px=useMotionValue(0),py=useMotionValue(0),sx=useSpring(px,{stiffness:110,damping:21}),sy=useSpring(py,{stiffness:110,damping:21});
 const artX=useTransform(sx,[-1,1],[-4,4]),artY=useTransform(sy,[-1,1],[-4,4]);
 const pct=total?Math.round(done/total*100):0;
 const move=e=>{if(reduce)return;const r=frame.current?.getBoundingClientRect();if(!r)return;px.set((e.clientX-r.left-r.width/2)/(r.width/2));py.set((e.clientY-r.top-r.height/2)/(r.height/2))};
 return <motion.section className="hero editorial-cover bloom-cover" ref={frame} onPointerMove={move} onPointerLeave={()=>{px.set(0);py.set(0)}}>
  <div className="hero-grid" aria-hidden="true"/>
  <div className="hero-copy bloom-cover-copy">
   <span className="bloom-cover-date">{readableDate(date)}</span>
   <h1>little rituals,<br/><em>big blooms.</em><span className="hero-heart" aria-hidden="true">♡</span></h1>
   <p>Your diary, your projects, your adventures — all in one place.</p>
   <div className="hero-actions"><motion.button className="btn btn-hero" whileTap={{scale:.96}} onClick={onOpenDay}>Open today's page <ArrowDownRight size={18}/></motion.button><button className="btn btn-light" onClick={onOpenMind}>Mind & microsteps <ChevronRight size={15}/></button></div>
   <div className="bloom-cover-meter"><div className="bloom-cover-progress"><motion.span initial={false} animate={{width:pct+'%'}} transition={{type:'spring',stiffness:100,damping:22}}/></div><span>{done} / {total} rituals done</span></div>
  </div>
  <motion.div className="bloom-art-frame" style={reduce?{}:{x:artX,y:artY}}>
   <div className="bloom-art-tape" aria-hidden="true"/>
   <img className="garden-art pastel-hero-art wellness-home-scene" src={art('home-meditation-window.webp')} width="1536" height="1024" alt="Hand-painted wellness scene: a woman meditating beside a leafy window, pink flowers, lemon water and a candle" decoding="async" fetchPriority="high"/>
   <img className="wellness-hero-journal" src={art('wellness-journal.webp')} width="355" height="280" alt="" aria-hidden="true" loading="lazy"/>
   <img className="wellness-hero-cat" src={art('wellness-cat.webp')} width="365" height="210" alt="" aria-hidden="true" loading="lazy"/>
   <span className="hero-sticker" aria-hidden="true">a little<br/>every day<br/>✿</span>
  </motion.div>
  <div className="bloom-cover-bookmarks"><motion.button type="button" whileTap={{y:3}} onClick={onOpenMemories}><Sparkles size={16}/> Side gigs <ChevronRight size={14}/></motion.button><motion.button type="button" whileTap={{y:3}} onClick={onOpenWellness}><Heart size={16}/> Wellness & books <ChevronRight size={14}/></motion.button></div>
 </motion.section>
}
export function DailySystemLink({date,growth,onLog,onOpen}){
 const systems=growth?.systems||[],todayLogs=(growth?.logs||[]).filter(l=>l.date===date);
 const [systemId,setSystemId]=useState(''),[amount,setAmount]=useState('1'),[note,setNote]=useState(''),[notice,setNotice]=useState('');
 const chosen=systems.find(s=>s.id===systemId)||systems[0];
 useEffect(()=>{setNotice('');setAmount('1');setNote('')},[date]);
 const add=e=>{e.preventDefault();if(!chosen||!Number.isFinite(Number(amount))||Number(amount)<=0)return;onLog({id:uid(),systemId:chosen.id,amount:Number(amount),date,note:note.trim()});setNote('');setAmount('1');setNotice('Added to your progress jar.')};
 return <motion.section layout className="bloom-daily-systems" aria-label="Today's system actions">
  <div className="bloom-system-intro"><div><span className="bloom-label">THIS PAGE → THE BIG PICTURE</span><h3>Little wins, <em>kept close.</em></h3><p>{todayLogs.length?todayLogs.length+' real system action'+(todayLogs.length===1?'':'s')+' logged on this day.':'Log something you actually did. It fills your year-of-side-gigs progress jar.'}</p></div><button type="button" onClick={onOpen} className="bloom-text-link">My systems <ChevronRight size={15}/></button></div>
  {!systems.length?<button type="button" className="bloom-action" onClick={onOpen}>＋ Create my first system</button>:<form onSubmit={add} className="bloom-system-form"><label>My system<select aria-label="Daily system" value={chosen?.id||''} onChange={e=>setSystemId(e.target.value)}>{systems.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>{chosen?.unit||'Amount'}<input aria-label="Daily system amount" type="number" step="any" min=".01" required value={amount} onChange={e=>setAmount(e.target.value)}/></label><label>What I did<input aria-label="Daily system action" value={note} onChange={e=>setNote(e.target.value)} placeholder="A little proof…" /></label><button type="submit" className="bloom-action">＋ Log a win</button></form>}
  {notice&&<p role="status" className="bloom-notice">{notice}</p>}
 </motion.section>
}
