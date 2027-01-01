import React,{useEffect,useRef,useId} from 'react';
import {motion,useMotionValue,useSpring,useReducedMotion} from 'motion/react';
import {Sheet} from './components/ui/sheet.jsx';
import {Progress} from './components/ui/progress.jsx';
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
export function VisualDrawer(props){return <Sheet {...props}/>}
export function ProgressRibbon({fraction=0,color='#a66f78',label}){return <Progress className="ve-progress" value={fraction*100} label={label} indicatorColor={color}/>}
