// New pages extend personal tracking, without modifying the historic Nov–Dec 2026 goal.
export const TRACKER_START='2026-11-16';
export const TRACKER_END='2027-12-31';
export const isDateKey=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
export const inTrackerRange=d=>isDateKey(d)&&d>=TRACKER_START&&d<=TRACKER_END;
export const clampTrackerDate=d=>!isDateKey(d)||d<TRACKER_START?TRACKER_START:d>TRACKER_END?TRACKER_END:d;
export const MEMORY_CATEGORIES=[
 {id:'connection',label:'Social gatherings',symbol:'♡',color:'#e9a6b2',ink:'#773649'},
 {id:'hobby',label:'Hobbies & play',symbol:'✿',color:'#b7cba5',ink:'#365a43'},
 {id:'baking',label:'Baking & cooking',symbol:'♧',color:'#efc7a0',ink:'#805139'},
 {id:'conversation',label:'Meaningful conversations',symbol:'✉',color:'#c9b6db',ink:'#59416e'},
 {id:'experience',label:'New experiences',symbol:'✦',color:'#ebd18f',ink:'#70581c'},
 {id:'travel',label:'Travel & exploring',symbol:'☀',color:'#accfd8',ink:'#2d5d6b'},
 {id:'volunteer',label:'Volunteering & kindness',symbol:'♥',color:'#ecc1cf',ink:'#753d56'},
 {id:'creative',label:'Creative projects & videos',symbol:'♪',color:'#c4c4e6',ink:'#4e4c81'},
 {id:'learning',label:'Learning & discoveries',symbol:'✎',color:'#d5d7ac',ink:'#525c33'},
 {id:'finance',label:'Money, taxes & investing learning',symbol:'♢',color:'#b8d4a5',ink:'#435b36'},
 {id:'coding',label:'Code & technical discoveries',symbol:'⌘',color:'#b9c8e8',ink:'#354f77'},
 {id:'movement',label:'Sports & outdoor adventures',symbol:'☀',color:'#eac2aa',ink:'#81543f'},
 {id:'other',label:'Other small joys',symbol:'✧',color:'#e3c8b5',ink:'#735444'}
];
export const memoryCategory=id=>MEMORY_CATEGORIES.find(c=>c.id===id)||MEMORY_CATEGORIES.at(-1);
export const LETTER_THEMES=[{id:'rose',name:'Rose garden',symbol:'✿'},{id:'sage',name:'Moonlit garden',symbol:'☾'},{id:'blue',name:'Blue sky',symbol:'✦'},{id:'honey',name:'Golden hour',symbol:'☀'}];
export const CARE_HABITS=['Skincare','Hair care','Prayer / reflection','Mindful pause','Movement','Stretching','Nourishing meal','Read for pleasure','Screen-free break','Tidy space','Rest / wind-down'];
export const BOOK_STATUSES=[{id:'wishlist',label:'Want to read'},{id:'reading',label:'Reading'},{id:'finished',label:'Finished'}];
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export function upsertById(items=[],entry){const list=Array.isArray(items)?items:[];return list.some(x=>x.id===entry.id)?list.map(x=>x.id===entry.id?{...x,...entry}:x):[...list,entry];}
export const removeById=(items,id)=>(Array.isArray(items)?items:[]).filter(x=>x.id!==id);
export const datePatch=(records,date,patch)=>({...records,[date]:{...(records?.[date]||{}),...patch}});
export function optionalNumber(value,min=0,max=Number.MAX_SAFE_INTEGER){if(value===''||value==null)return null;const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):null;}
export const bookProgress=book=>book.status==='finished'?100:book.total>0?Math.min(100,Math.round((Number(book.pages)||0)/Number(book.total)*100)):0;
export function safeLink(value){try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return '';}}
export const byDateNewest=(a,b)=>(b.date||'').localeCompare(a.date||'')||String(b.createdAt||'').localeCompare(String(a.createdAt||''));
export function visibleMemories(items,year,category='all',query=''){
 const q=query.trim().toLowerCase();return (Array.isArray(items)?items:[]).filter(x=>x.date?.slice(0,4)===String(year)&&(category==='all'||x.category===category)&&(!q||[x.title,x.note,memoryCategory(x.category).label].some(v=>String(v||'').toLowerCase().includes(q)))).sort(byDateNewest);
}
export function dailyWellness(records,date){const day=records?.[date]||{};return {...day,steps:optionalNumber(day.steps,0,1000000),screenMinutes:optionalNumber(day.screenMinutes,0,1440),habits:Array.isArray(day.habits)?day.habits:[],extras:Array.isArray(day.extras)?day.extras:[]};}
export function weekKeys(date){const t=Date.parse(date+'T12:00:00Z');return Array.from({length:7},(_,i)=>new Date(t+(i-6)*86400000).toISOString().slice(0,10));}
export function screenLabel(minutes){if(minutes==null)return '—';return Math.floor(minutes/60)+'h '+Math.round(minutes%60)+'m';}
export function readableDate(date){return isDateKey(date)?new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';}
// Only process a user-selected raster image locally; store a bounded thumbnail in the existing JSON backup.
export async function makeCover(file){
 if(!file||!/^image\/(jpeg|png|webp|gif|avif|bmp)$/i.test(file.type))throw Error('Choose a JPG, PNG, WebP or other supported raster image.');
 if(file.size>15*1024*1024)throw Error('Choose an image under 15 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const scale=Math.min(1,240/img.naturalWidth,360/img.naturalHeight);
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing is unavailable in this browser.');
  ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  for(const quality of [.76,.56,.36,.22]){
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not make a book cover thumbnail.')),'image/jpeg',quality));
   if(blob.size<=48*1024)return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Could not read book cover.'));r.readAsDataURL(blob);});
  }
  throw Error('This cover is too detailed to save. Try a smaller image.');
 }finally{URL.revokeObjectURL(url)}
}

