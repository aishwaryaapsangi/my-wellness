import {clampYearDate, inYear, systemStats} from './intentionModel.js';

export const WORLDS=[
 {id:'grow',title:'Grow',caption:'Career · learning · voice',color:'#c9d9c1',goals:['career','learn','voice'],sprite:'0% 0%'},
 {id:'nurture',title:'Nurture',caption:'Strength · slow living',color:'#efd0c3',goals:['health','ground'],sprite:'100% 0%'},
 {id:'explore',title:'Explore & connect',caption:'Friendship · adventures',color:'#c7dce5',goals:['people','adventure'],sprite:'0% 100%'},
 {id:'future',title:'Build my future',caption:'Money · independence',color:'#e8d9b6',goals:['money'],sprite:'100% 100%'}
];
// Each hotspot describes an actual vignette on the illustrated page (percent coordinates).
const spot=(id,title,x,y,w,h,note,route)=>({id,title,x,y,w,h,note,route});
export const CHAPTERS=[
 {id:'career',goal:'career',title:'Becoming the engineer I envision',spots:[
 spot('desk','My coding corner',2,10,56,32,'One problem at a time. Understand it deeply, then build.','swe'),
 spot('study','Study & practice',59,17,39,24,'Java, DSA and a consistent practice rhythm.','swe'),
 spot('google','The Google dream',2,43,40,29,'Prepare for the opportunities I want, not only the ones I have.','swe'),
 spot('collab','Build with others',42,45,56,27,'Ask questions, share what I learn and build with confidence.'),
 spot('projects','Projects & opportunities',3,73,95,25,'Make small things, finish them, and document what I learn.','swe')]},
 {id:'learn',goal:'learn',title:'Stay curious',spots:[
 spot('reading','A chapter at a time',1,10,49,38,'Read for pleasure, not because I have to finish a list.','wellness'),
 spot('shelf','My little library',53,12,44,35,'Collect stories, ideas, and things worth returning to.','wellness'),
 spot('book','Notes & ideas',2,49,51,24,'Keep the ideas that make me think differently.'),
 spot('create','Make things',54,48,44,25,'Make something instead of endlessly consuming.'),
 spot('study','Learn something new',8,74,90,24,'Follow my curiosity through books, projects and intentional media.')]},
 {id:'voice',goal:'voice',title:'Finding my voice',spots:[
 spot('practice','Practice out loud',2,11,62,30,'I can speak clearly and warmly without being perfect.'),
 spot('listen','Listen & connect',29,34,69,29,'Be present and curious in real conversations.','social'),
 spot('courage','Little moments of courage',2,42,33,24,'Start a conversation even when it feels unfamiliar.'),
 spot('present','Speak up',34,62,64,22,'Share an idea and let myself be heard.'),
 spot('journal','Collect brave moments',3,84,94,15,'Record a moment when I tried, not only when I got it right.')]},
 {id:'health',goal:'health',title:'Feeling strong in my body',spots:[
 spot('lift','Strength training',2,10,46,34,'Make movement a consistent, enjoyable part of my life.','recomp'),
 spot('bag','Find the right fit',52,12,46,32,'Research, try classes and choose what genuinely feels good.','recomp'),
 spot('racket','Move for joy',2,45,52,29,'Badminton, pickleball, walks and new movement adventures.','recomp'),
 spot('nourish','Nourishment',56,43,43,30,'Enjoy meals that support my energy and wellbeing.','wellness'),
 spot('rest','Rest is part of it',2,74,96,25,'Rest, recover, stretch, and give my body time.','wellness')]},
 {id:'ground',goal:'ground',title:'The art of slowing down',spots:[
 spot('morning','Slow mornings',2,10,52,31,'Start the day with a little intention rather than my phone.','wellness'),
 spot('skin','Skin & self-care',58,10,40,31,'Make caring for myself feel peaceful, not like a performance.','wellness'),
 spot('offline','Offline moments',1,42,96,23,'Less scrolling; more books, presence and real life.'),
 spot('make','Make space for myself',2,65,94,17,'Journal, create, take a breath, and enjoy being alone.'),
 spot('walk','A softer rhythm',2,82,96,17,'Take a walk and let the day unfold at my own pace.')]},
 {id:'people',goal:'people',title:'Finding my people',spots:[
 spot('game','Game night at home',6,9,91,32,'Invite friends over for cards, tea and conversations that go somewhere.','social'),
 spot('coffee','Coffee & catch-ups',1,42,59,28,'Reach out to people I care about and make time to see them.','social'),
 spot('invite','Make the plan',62,43,37,27,'Make a small invitation instead of waiting for the perfect plan.','social'),
 spot('photos','Our little photobooth',1,73,36,26,'Keep the memories we make together.'),
 spot('friends','Show up for each other',39,73,60,26,'Build friendships around shared interests, trust and kindness.','social')]},
 {id:'adventure',goal:'adventure',title:'A year of adventures',spots:[
 spot('packing','Plan a little trip',1,10,45,35,'Choose one destination and start by gathering ideas.'),
 spot('japan','First time in Japan',48,10,50,32,'Dream, research, save, and eventually experience Japan for myself.'),
 spot('hiking','Take the scenic route',35,44,63,26,'Try a hike and explore somewhere new, with friends or on my own.','social'),
 spot('list','Choose a small side quest',1,46,32,21,'Pick one experience that feels achievable this season.'),
 spot('camera','Collect memories',1,72,52,27,'Take a photo, write a memory and actually be there.'),
 spot('magnets','My travel magnets',55,72,43,27,'Collect souvenirs and moments worth remembering.')]},
 {id:'money',goal:'money',title:'My money garden',spots:[
 spot('review','Know where it goes',1,10,53,34,'Understand where my money goes and build a regular review rhythm.','money'),
 spot('wallet','Spend with intention',55,10,43,34,'Make purchases that reflect what matters to me.','money'),
 spot('saving','Give it a purpose',1,45,53,29,'Give savings a purpose: travel, a future home and security.','money'),
 spot('study','Learn the basics',55,46,43,29,'Learn how taxes, investing and finances work at my own pace.','money'),
 spot('networth','Monthly check-in',1,75,98,24,'Reflect on progress, learn and adjust when I need to.','money')]},
 {id:'independence',goal:'money',title:'A life of my own',spots:[
 spot('work','Build at my pace',1,10,53,31,'Make room for creative side projects and opportunities.','swe'),
 spot('savings','Give my dreams a plan',56,10,43,31,'Set aside money for the future I want.','money'),
 spot('home','My New York apartment',1,42,52,33,'A cozy apartment with plants, warm lights and space to be myself.'),
 spot('gigs','New opportunities',55,43,44,32,'Experiment with side projects and sustainable opportunities.','social'),
 spot('future','My future home',2,76,96,23,'Build independence in small, manageable steps.')]}
];
export const chapterForGoal=id=>CHAPTERS.find(c=>c.goal===id);
export const QUESTS=[
 {id:'walk',goal:'adventure',title:'Take the scenic route',action:'Explore a new walking route and take one photo'},
 {id:'cards',goal:'people',title:'A cozy game night',action:'Invite a friend over for cards or tea'},
 {id:'book',goal:'learn',title:'A bookstore date',action:'Visit a bookstore or library and choose something out of curiosity'},
 {id:'japan',goal:'adventure',title:'A little piece of Japan',action:'Research three places I would love to visit in Japan'},
 {id:'offline',goal:'ground',title:'An offline hour',action:'Put my phone away for an hour and make something or read'},
 {id:'racket',goal:'health',title:'Move for joy',action:'Try a new badminton, pickleball or walking session'},
 {id:'voice',goal:'voice',title:'A brave hello',action:'Start one friendly conversation with someone new'},
 {id:'project',goal:'career',title:'A tiny build',action:'Make one small improvement to a personal project'},
 {id:'money',goal:'money',title:'A future-me moment',action:'Write down one savings intention and one small step toward it'},
 {id:'tea',goal:'ground',title:'A slow evening',action:'Make tea, journal one thought, and enjoy an unhurried evening'}
];
export function availableQuests(year,goals){
 const active=new Set(goals.map(g=>g.id)),saved=new Set((year.sideQuests||[]).map(q=>q.templateId));
 return QUESTS.filter(q=>active.has(q.goal)&&!saved.has(q.id));
}
export function saveQuest(year,quest,today){
 if(!quest||!inYear(today)||(year.sideQuests||[]).some(q=>q.templateId===quest.id))return year;
 const id='side-quest-'+quest.id;
 if((year.intentionSystems||[]).some(s=>s.id===id))return year;
 return {...year,intentionSystems:[...(year.intentionSystems||[]),{id,goalId:quest.goal,goalIds:[quest.goal],action:quest.action,frequency:'once',startDate:clampYearDate(today)}],sideQuests:[...(year.sideQuests||[]),{templateId:quest.id,systemId:id,title:quest.title,goalId:quest.goal,savedOn:today,memory:''}]};
}
export function questRecords(year,today){
 return (year.sideQuests||[]).map(q=>{const system=(year.intentionSystems||[]).find(s=>s.id===q.systemId);return {...q,system,stats:system?systemStats(year,system,today):null}});
}
