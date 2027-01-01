import React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import {motion} from 'motion/react';
import {cn} from '../../lib/cn.js';
export function Progress({value=0,className,indicatorColor='#ef91ad',label='Progress'}){const v=Math.max(0,Math.min(100,value));return <ProgressPrimitive.Root className={cn('relative w-full overflow-hidden rounded-full bg-[#282a2515] h-2',className)} value={v} aria-label={label}><ProgressPrimitive.Indicator asChild><motion.span className="block h-full rounded-full" initial={false} animate={{width:v+'%'}} transition={{type:'spring',stiffness:115,damping:24}} style={{background:indicatorColor}}/></ProgressPrimitive.Indicator></ProgressPrimitive.Root>}
