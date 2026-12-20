import React,{useEffect,useRef} from 'react';
import './hair-ritual-detail.css';

const DAYS={sun:'Sunday',mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday'};
const THEMES={sun:'Deep condition or heatless curls',mon:'Straight hair',tue:'Maintain + wash',wed:'Straight hair',thu:'Wash + heatless curls',fri:'Heatless curls',sat:'Cute hairstyle'};
const WASH=['cerave-shampoo','cerave-conditioner','towel','kerastase','dryer'];
const ART={
 'cerave-shampoo':'CeraVe anti-dandruff shampoo',
 'cerave-conditioner':'CeraVe anti-dandruff conditioner',
 kerastase:'Kérastase Lotion Thermique',
 gisou:'Gisou hair mask',
 olaplex:'Olaplex No. 7',
 'flat-iron':'Flat iron',
 dryer:'Blow-dryer',
 comb:'Wide-tooth comb',
 'satin-rod':'Satin curling rod',
 scrunchie:'Satin scrunchie',
 'claw-clip':'Claw clip',
 towel:'Microfiber towel'
};
const DAY_ART={
 sun:{am:['comb','claw-clip'],pm:['satin-rod','scrunchie','olaplex',...WASH,'gisou']},
 mon:{am:['comb','olaplex','flat-iron'],pm:['comb','scrunchie']},
 tue:{am:['comb','claw-clip'],pm:WASH},
 wed:{am:['comb','olaplex','flat-iron'],pm:['comb','scrunchie']},
 thu:{am:['comb'],pm:[...WASH,'satin-rod','scrunchie']},
 fri:{am:['satin-rod','olaplex'],pm:['satin-rod','scrunchie']},
 sat:{am:['claw-clip','satin-rod'],pm:['comb','scrunchie']}
};
const asset=name=>`${import.meta.env.BASE_URL}art/hair-ritual/${name}.webp`;

export function isIllustratedHairRitual(task){
 return task?.tag==='hair'&&/^hair-v2-(sun|mon|tue|wed|thu|fri|sat)-(am|pm)$/.test(task.id);
}

function ArtStrip({items}){
 return <div className="hair-art-strip" aria-label="Products and tools">{items.map(name=>
  <figure key={name} className="hair-art-item"><img src={asset(name)} alt="" decoding="async"/><figcaption>{ART[name]}</figcaption></figure>
 )}</div>;
}
function Steps({items,start=1}){
 return <ol className="hair-poster-steps" start={start}>{items.map((step,i)=><li key={i}>{step}</li>)}</ol>;
}
function Activity({task,phase,day}){
 if(!task)return <section className={`hair-phase hair-phase--${phase}`}><div className="hair-phase-kicker">{phase==='am'?'AM · GET READY':'PM · RESET'}</div><p className="hair-phase-empty">No saved routine for this part of the day.</p></section>;
 const title=task.title.replace(/^Hair ritual · (AM|PM)\s*/i,'');
 const durations=task.subtitle?.match(/(?:\d+\s*[–-]\s*)?\d+\s*min/g)||[];
 const timing=durations.length>1?durations.join(' / '):durations[0];
 const steps=task.steps||[];
 const isWash=phase==='pm'&&['sun','tue','thu'].includes(day);
 const heatlessIndex=steps.findIndex(s=>s.startsWith('HEATLESS OPTION · '));
 const washIndex=steps.findIndex(s=>s.startsWith('WASH OPTION · '));
 const split=day==='sun'&&phase==='pm'&&heatlessIndex>=0&&washIndex>heatlessIndex;
 return <section className={`hair-phase hair-phase--${phase}${isWash?' hair-phase--wash':''}`}>
  <div className="hair-phase-kicker">{phase==='am'?'AM · GET READY':'PM · RESET'}</div>
  <h3>{title.charAt(0).toUpperCase()+title.slice(1)}</h3>
  <p className="hair-phase-time">{[task.time,timing].filter(Boolean).join(' · ')}</p>
  {split?<div className="hair-branch-group">
    {steps.slice(0,heatlessIndex).map((s,i)=><p key={i} className="hair-scalp-choice">{s.replace(/^SCALP CHECK · /,'')}</p>)}
    <div className="hair-branch hair-branch--curl">
      <h4>Option A · dry heatless curls</h4>
      <ArtStrip items={['satin-rod','scrunchie','olaplex']}/>
      <Steps items={steps.slice(heatlessIndex,washIndex).map(s=>s.replace(/^HEATLESS OPTION · /,''))}/>
    </div>
    <div className="hair-branch hair-branch--wash">
      <h4>Option B · wash + mask + smooth</h4>
      <ArtStrip items={['cerave-shampoo','gisou','cerave-conditioner','towel','kerastase','dryer']}/>
      <Steps items={steps.slice(washIndex+1)}/>
    </div>
   </div>:<>
    <ArtStrip items={DAY_ART[day][phase]}/>
    <Steps items={steps}/>
   </>}
 </section>;
}

export default function HairRitualDetail({task,rituals,onClose,onCustomize}){
 const [,day,activePhase]=task.id.match(/^hair-v2-(sun|mon|tue|wed|thu|fri|sat)-(am|pm)$/);
 const pair=(phase)=>activePhase===phase?task:rituals.find(t=>t.id===`hair-v2-${day}-${phase}`);
 const am=pair('am'),pm=pair('pm');
 const closeRef=useRef(null);
 useEffect(()=>{
  const previouslyFocused=document.activeElement;
  closeRef.current?.focus({preventScroll:true});
  const closeOnEscape=e=>{if(e.key==='Escape'){e.preventDefault();onClose();}};
  document.addEventListener('keydown',closeOnEscape);
  return ()=>{document.removeEventListener('keydown',closeOnEscape);previouslyFocused?.focus?.({preventScroll:true});};
 },[onClose]);
 return <div className="hair-ritual-overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <article className="hair-day-paper" role="dialog" aria-modal="true" aria-label={`${DAYS[day]} hair ritual`}>
    <button type="button" ref={closeRef} className="hair-day-close" onClick={onClose} aria-label="Close hair ritual">×</button>
    <header className="hair-day-cover">
      <div className="hair-day-heading">
        <p className="hair-day-eyebrow">MY WEEKLY HAIR RITUAL</p>
        <h2>{DAYS[day]}</h2>
        <p className="hair-day-subtitle">Soft 2A waves · a calm scalp · glossy lengths</p>
        <span className="hair-day-theme">{THEMES[day]}</span>
      </div>
      <img className="hair-day-girl" src={asset('girl')} alt="" decoding="async"/>
    </header>
    <p className="hair-day-mantra">I care for my hair gently and consistently. I do not need to damage it to feel beautiful.</p>
    <div className="hair-day-columns">
      <Activity task={am} day={day} phase="am"/>
      <Activity task={pm} day={day} phase="pm"/>
    </div>
    <footer className="hair-day-footer">
      {am?.note&&<div><h4>Heat rules</h4><p>{am.note}</p></div>}
      {pm?.note&&<div><h4>Products &amp; scalp care</h4><p>{pm.note}</p></div>}
    </footer>
    <div className="hair-day-actions">
      <button className="hair-day-btn hair-day-btn--primary" type="button" onClick={onClose}>Back to my day</button>
      {!task.readOnlyDetails&&<button className="hair-day-btn" type="button" onClick={onCustomize}>Customize {activePhase.toUpperCase()} ritual</button>}
    </div>
  </article>
 </div>;
}
