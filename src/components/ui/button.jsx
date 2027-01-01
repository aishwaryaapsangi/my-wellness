import React from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva} from 'class-variance-authority';
import {cn} from '../../lib/cn.js';
const buttonVariants=cva('inline-flex items-center justify-center gap-2 rounded-full font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap',{
 variants:{variant:{default:'bg-[#272823] text-[#fffdf2] hover:bg-[#505342]',outline:'border border-[#282a25] bg-[#fffdf2] text-[#282a25] hover:bg-[#f5e9c9]',ghost:'text-[#282a25] hover:bg-[#eae5d8]',accent:'bg-[#f6b1c2] text-[#292822] hover:bg-[#f595b0]'},size:{default:'min-h-11 px-5 py-2.5 text-sm',sm:'min-h-9 px-3 py-1.5 text-xs',icon:'size-10'}},defaultVariants:{variant:'default',size:'default'}});
export const Button=React.forwardRef(function Button({className,variant,size,asChild=false,type='button',...props},ref){const Comp=asChild?Slot:'button';return <Comp ref={ref} className={cn(buttonVariants({variant,size,className}))} {...(!asChild?{type}: {})} {...props}/>});
