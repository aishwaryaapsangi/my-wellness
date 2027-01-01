import React,{useRef} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {motion,useReducedMotion} from 'motion/react';
import {X} from 'lucide-react';
import {cn} from '../../lib/cn.js';
export function Sheet({title,children,onClose,className='',description}){
 const reduce=useReducedMotion(),restore=useRef(document.activeElement);
 return <Dialog.Root open onOpenChange={open=>{if(!open)onClose()}}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[9999] bg-[#292926]/45 backdrop-blur-sm"/><Dialog.Content className={cn('ve-drawer',className)} aria-describedby={description?undefined:undefined} onCloseAutoFocus={e=>{e.preventDefault();if(restore.current?.isConnected)restore.current.focus()}}><motion.div className="ve-drawer-inner" initial={reduce?false:{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{type:'spring',stiffness:250,damping:32}}><header className="ve-drawer-head"><Dialog.Title>{title}</Dialog.Title><Dialog.Close asChild><button type="button" className="ve-close" aria-label="Close detail"><X size={22}/></button></Dialog.Close></header>{description&&<Dialog.Description className="sr-only">{description}</Dialog.Description>}<div className="ve-drawer-body">{children}</div></motion.div></Dialog.Content></Dialog.Portal></Dialog.Root>
}
