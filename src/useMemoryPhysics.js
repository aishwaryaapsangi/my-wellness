import {useEffect,useRef} from 'react';
import Matter from 'matter-js';
import {useReducedMotion} from 'motion/react';

// Accessible DOM buttons are the physical objects: the engine only manages their positions.
export function useMemoryPhysics(stage,tokens,tilt){
 const runtime=useRef(null),reduce=useReducedMotion(),tiltRef=useRef(tilt);
 tiltRef.current=tilt;
 const tokenKey=tokens.map(t=>t.id).join('|');
 useEffect(()=>{
  const contents=stage.current?.querySelector('.lj-jar-contents');
  if(!contents||reduce||!tokenKey)return;
  const {Engine,Bodies,Body,Composite,Sleeping}=Matter;
  let engine=null,bodies=[],raf=0,visible=true;
  const elements=[...contents.querySelectorAll('.lj-token')];
  contents.classList.add('is-physical');
  const draw=()=>{
   if(!engine)return;
   engine.gravity.x=tiltRef.current/14;engine.gravity.y=.9;
   if(Math.abs(tiltRef.current)>1)bodies.forEach(({body})=>Sleeping.set(body,false));
   Engine.update(engine,1000/60);
   bodies.forEach(({body,el,w,h})=>{el.style.transform='translate3d('+Math.round((body.position.x-w/2)*10)/10+'px,'+Math.round((body.position.y-h/2)*10)/10+'px,0) rotate('+body.angle+'rad)'});
  };
  const loop=()=>{if(visible){draw();raf=requestAnimationFrame(loop)}};
  const rebuild=()=>{
   cancelAnimationFrame(raf);if(engine){Composite.clear(engine.world,false);Engine.clear(engine)}
   const W=contents.clientWidth,H=contents.clientHeight;if(W<30||H<30)return;
   engine=Engine.create({enableSleeping:true});engine.gravity.y=.9;
   Composite.add(engine.world,[Bodies.rectangle(-8,H/2,16,H+30,{isStatic:true}),Bodies.rectangle(W+8,H/2,16,H+30,{isStatic:true}),Bodies.rectangle(W/2,-8,W+32,16,{isStatic:true}),Bodies.rectangle(W/2,H+8,W+32,16,{isStatic:true})]);
   const w=Math.min(34,Math.floor((W-12)/5)-2),h=20;
   bodies=elements.map((el,i)=>{
    el.style.width=w+'px';el.style.height=h+'px';
    const col=i%5,row=Math.floor(i/5),x=12+w/2+col*(W-24-w)/4,y=Math.max(h/2+3,H-12-h/2-row*(h+2));
    const body=Bodies.rectangle(x,y,w-1,h-1,{chamfer:{radius:3},restitution:.35,friction:.09,frictionAir:.035});
    Body.setAngle(body,0);Composite.add(engine.world,body);return {body,el,w,h};
   });
   draw();if(visible)raf=requestAnimationFrame(loop);
  };
  rebuild();
  const resize=new ResizeObserver(()=>rebuild());resize.observe(contents);
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;cancelAnimationFrame(raf);if(visible)raf=requestAnimationFrame(loop)},{rootMargin:'120px'});observer.observe(contents);
  runtime.current={shake:()=>{bodies.forEach(({body},i)=>{Sleeping.set(body,false);Body.setVelocity(body,{x:(i%2===0?-1:1)*(2+Math.random()*3),y:-4-Math.random()*5});Body.setAngularVelocity(body,(i%2===0?-1:1)*.09)})}};
  return()=>{resize.disconnect();observer.disconnect();cancelAnimationFrame(raf);if(engine){Composite.clear(engine.world,false);Engine.clear(engine)}contents.classList.remove('is-physical');elements.forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('width');el.style.removeProperty('height')});runtime.current=null};
 },[stage,tokenKey,reduce]);
 return ()=>runtime.current?.shake();
}
