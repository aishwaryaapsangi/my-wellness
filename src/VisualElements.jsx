import React,{useEffect,useRef,useId} from 'react';
import {motion,useMotionValue,useSpring,useReducedMotion} from 'motion/react';
import {X} from 'lucide-react';
import './visual-elements.css';

// Original image atlas panels. The four-column source sheets keep their full tile art.
export function PhotoPanel({sheet,index,rows=2,className='',children,custom}) {
 const posX=(index%4)/3*100,posY=Math.floor(index/4)/Math.max(1,rows-1)*100;
 const image={backgroundImage:custom?'none':`url("${import.meta.env.BASE_URL}art/${sheet}.webp")`,backgroundSize:custom?'cover':`400% ${rows*100}%`,backgroundPosition:custom?'center':`${posX}% ${posY}%`,'--photo-ratio':rows===2?'3/4':'9/8'};
 return <div className={'ve-photo '+className} style={image}>{custom&&<img className="ve-custom-photo" src={custom} alt="" decoding="async"/>}{children}</div>
}
export function TiltCard({children,className='',onClick,style,pressed,label}){
 const reduce=useReducedMotion(),mx=useMotionValue(0),my=useMotionValue(0);
 const rx=useSpring(mx,{stiffness:250,damping:23}),ry=useSpring(my,{stiffness:250,damping:23});
 const reset=()=>{mx.set(0);my.set(0)};
 return <motion.button type="button" className={'ve-tilt '+className} style={{...style,rotateX:reduce?0:rx,rotateY:reduce?0:ry,transformPerspective:800}} onPointerMove={e=>{if(reduce||e.pointerType==='touch')return;const r=e.currentTarget.getBoundingClientRect();mx.set((.5-(e.clientY-r.top)/r.height)*7);my.set(((e.clientX-r.left)/r.width-.5)*7)}} onPointerLeave={reset} onBlur={reset} whileHover={reduce?undefined:{y:-5}} whileTap={reduce?undefined:{scale:.985}} aria-pressed={pressed} aria-label={label} onClick={onClick}>{children}</motion.button>
}
export function VisualDrawer({title,children,onClose,className=''}){
 const ref=useRef(null),id=useId(),closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{const d=ref.current;const active=document.activeElement;if(d&&!d.open)d.showModal();const prev=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=prev;if(d?.open)d.close();if(active?.isConnected)active.focus()}},[]);
 return <dialog ref={ref} className={'ve-drawer '+className} aria-labelledby={id} onCancel={e=>{e.preventDefault();closeRef.current()}} onClick={e=>{if(e.target===ref.current)closeRef.current()}}><motion.div className="ve-drawer-inner" initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{type:'spring',stiffness:250,damping:32}}><header className="ve-drawer-head"><h2 id={id}>{title}</h2><button type="button" className="ve-close" aria-label="Close detail" onClick={onClose}><X size={22}/></button></header><div className="ve-drawer-body">{children}</div></motion.div></dialog>
}
export function ProgressRibbon({fraction=0,color='#a66f78',label}){
 const pct=Math.max(0,Math.min(1,fraction))*100;
 return <div className="ve-progress" role="progressbar" aria-label={label||'Progress'} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><motion.span initial={false} animate={{width:pct+'%'}} transition={{type:'spring',stiffness:115,damping:24}} style={{background:color}}/></div>
}
