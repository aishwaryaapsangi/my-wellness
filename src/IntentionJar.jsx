import React,{useEffect,useRef,useState} from 'react';
import Matter from 'matter-js';
import {motion,useReducedMotion} from 'motion/react';
import {Button} from './components/ui/button.jsx';
import {percent} from './intentionModel.js';
const {Engine,Bodies,Composite,Body}=Matter;
const W=248,H=220;
export function JellyJar({fraction=0,count=0,target=0,actual=count,color='#f298ad'}){
 const canvas=useRef(null),engine=useRef(null),tokens=useRef([]),reduce=useReducedMotion(),colorRef=useRef(color);
 colorRef.current=color;
 useEffect(()=>{
  if(reduce)return;
  const e=Engine.create({gravity:{x:0,y:1.1}});engine.current=e;
  Composite.add(e.world,[Bodies.rectangle(W/2,H+8,W+16,16,{isStatic:true}),Bodies.rectangle(-8,H/2,16,H*2,{isStatic:true}),Bodies.rectangle(W+8,H/2,16,H*2,{isStatic:true})]);
  let raf=0,last=0;const ctx=canvas.current?.getContext('2d');if(!ctx)return;
  function tick(t){
   Engine.update(e,Math.min(20,last?t-last:16.667));last=t;
   ctx.clearRect(0,0,W,H);for(const [i,b] of tokens.current.entries()){
    const {x,y}=b.position;ctx.save();ctx.translate(x,y);ctx.rotate(b.angle);ctx.beginPath();ctx.arc(0,0,b.circleRadius,0,Math.PI*2);ctx.fillStyle=[colorRef.current,'#ffd665','#f9f0ce','#c8d8ac'][i%4];ctx.fill();ctx.strokeStyle='#302c25';ctx.lineWidth=1.8;ctx.stroke();ctx.beginPath();ctx.arc(-3,-4,3,0,Math.PI*2);ctx.fillStyle='#fff9';ctx.fill();ctx.restore()
   }raf=requestAnimationFrame(tick)
  }raf=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(raf);Composite.clear(e.world,false);Engine.clear(e);engine.current=null;tokens.current=[]}
 },[reduce]);
 useEffect(()=>{
  if(!engine.current)return;const desired=fraction>0?Math.min(32,Math.max(1,Math.round(fraction*32))):0;
  while(tokens.current.length>desired){const token=tokens.current.pop();Composite.remove(engine.current.world,token)}
  while(tokens.current.length<desired){let i=tokens.current.length;const b=Bodies.circle(25+((i*48)%190),-8-i*4,Math.max(4,Math.min(12,Math.sqrt(fraction*32)*12)),{restitution:.43,friction:.13,frictionAir:.018});tokens.current.push(b);Composite.add(engine.current.world,b)}
 },[fraction,reduce]);
 const shake=()=>{for(const [i,b] of tokens.current.entries())Body.setVelocity(b,{x:(i%2?1:-1)*(3+i%5),y:-7-(i%4)})};
 return <div className="il-jar-area"><div className="il-jar" style={{'--jar-color':color}} role="img" aria-label={'2027 micro-system jar '+percent(fraction)+' percent, '+count+' of '+target+' planned actions'}>
 <img className="il-jar-frame" aria-hidden="true" alt="" src={import.meta.env.BASE_URL+"art/jelly-jar.webp"}/><div className="il-jar-glass"><motion.div className="il-liquid" initial={false} animate={{height:percent(fraction)+'%'}} transition={reduce?{duration:0}:{type:'spring',stiffness:85,damping:19}}/><canvas ref={canvas} width={W} height={H} aria-hidden="true" className="il-jar-canvas"/><span className="il-jar-reflection"/><span className="il-jar-label"><b>{percent(fraction)}%</b><small>yearly rhythm</small></span></div>
 </div><div className="il-jar-caption"><span>{count} / {target} planned actions · {actual} recorded</span>{!reduce&&count>0&&<Button variant="outline" size="sm" onClick={shake}>Shake jar ↻</Button>}</div></div>
}
