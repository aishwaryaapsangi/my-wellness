import React,{useState,useEffect} from 'react';
import {motion} from 'motion/react';
import {PhotoPanel,VisualDrawer} from './VisualElements.jsx';
import {CalendarDays,Map,Columns3,Target,BookOpen,ChevronDown,Settings2,ArrowLeft,Code2,BrainCircuit,Layers3,Workflow,Timer,Flame,FolderOpen,ChartNoAxesCombined} from 'lucide-react';
import './study-atlas.css';
const destinations=[['plan','Today',CalendarDays,2],['readiness','Study map',Map,0],['sprint','Sprint & backlog',Columns3,6],['outreach','Roles & outreach',Target,7]];
const toolSections=[
 {label:'Study & practice',tools:[['leetcode','LeetCode dojo','Attempt, grade, recall',Code2,2],['micro','Concept memory garden','Atomic concept lessons',BrainCircuit,0],['skills','Java + DSA','Handbook and foundations',BookOpen,1],['engineering','Tech + engineering','Full stack and design',Layers3,4]]},
 {label:'Interviews & planning',tools:[['launch','Interview passport','Book practice and real interviews',Flame,6],['interviews','Interview lab','Mock and STAR practice',Timer,3],['journey','Hawk-eye roadmap','Explore future study weeks',Workflow,7],['dashboard','Progress snapshot','Your existing activity metrics',ChartNoAxesCombined,5],['projects','Projects + portfolio','Build evidence and projects',FolderOpen,4]]}
];
export default function GoogleNavigator({tab,onTab,onSettings,plannedDone,plannedTotal,targetDate}){
 const [tools,setTools]=useState(false);
 const activeTool=toolSections.flatMap(x=>x.tools).find(t=>t[0]===tab);
 const isMain=destinations.some(x=>x[0]===tab);
 const move=key=>{setTools(false);onTab(key)};
 return <><header className="atlas-hero"><div className="atlas-hero-copy"><div className="atlas-wordmark" aria-label="Google SWE"><span>G</span><span>o</span><span>o</span><span>g</span><span>l</span><span>e</span><b> SWE</b></div><h2>from learning <em>to leading.</em></h2><p>Early-career SWE II · SWE III stretch</p></div><div className="atlas-hero-scenes" aria-hidden="true"><PhotoPanel sheet="study-atlas" index={0}/><PhotoPanel sheet="study-atlas" index={1}/><PhotoPanel sheet="study-atlas" index={7}/></div><div className="atlas-today"><strong>{plannedDone}<small> / {plannedTotal}</small></strong><span>today’s essentials</span><button onClick={()=>move('plan')}>Open today →</button></div></header>
 <nav className="atlas-nav swe-tabs" aria-label="Google SWE study sections">{destinations.map(([key,label,Icon,i])=><button key={key} type="button" className={'atlas-nav-dest '+(tab===key?'active':'')} aria-current={tab===key?'page':undefined} onClick={()=>move(key)}><PhotoPanel sheet="study-atlas" index={i}/><span><Icon size={15}/>{label}</span>{tab===key&&<motion.i layoutId="atlas-nav-line"/>}</button>)}<button className={'atlas-tools-button '+(!isMain?'active':'')} onClick={()=>setTools(true)} aria-expanded={tools}><BookOpen size={18}/><span>Study tools</span><ChevronDown size={14}/></button><button className="atlas-settings" aria-label="Settings" title="Preferences and backup" onClick={onSettings}><Settings2 size={18}/></button></nav>
 {!isMain&&activeTool&&<div className="atlas-breadcrumb"><button onClick={()=>move('plan')}><ArrowLeft size={15}/> Today</button><span>/</span><strong>{activeTool[1]}</strong><button onClick={()=>setTools(true)}>Switch tool <ChevronDown size={13}/></button></div>}
 {tools&&<VisualDrawer title="Your study tools" className="atlas-tools-drawer" onClose={()=>setTools(false)}>{toolSections.map(s=><div className="atlas-tool-section" key={s.label}><h3>{s.label}</h3><div className="atlas-tool-grid">{s.tools.map(([key,label,desc,Icon,i])=><button key={key} onClick={()=>move(key)} className={tab===key?'active':''}><PhotoPanel sheet="study-atlas" index={i}/><div><strong>{label}</strong><small>{desc}</small></div><span>→</span></button>)}</div></div>)}</VisualDrawer>}
 </>;
}
