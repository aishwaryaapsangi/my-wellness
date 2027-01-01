import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import {cn} from '../../lib/cn.js';
export const Tabs=TabsPrimitive.Root;
export const TabsContent=TabsPrimitive.Content;
export function TabsList({className,...props}){return <TabsPrimitive.List className={cn('inline-flex flex-wrap items-center gap-1 rounded-full border border-[#2a2a251c] bg-[#eeeadf] p-1',className)} {...props}/>}
export function TabsTrigger({className,...props}){return <TabsPrimitive.Trigger className={cn('rounded-full px-4 py-2 text-sm font-bold text-[#5e6259] data-[state=active]:bg-[#282923] data-[state=active]:text-[#fffdf3] transition-colors',className)} {...props}/>}
