// Personal prep inventory, not an official Google question bank or hiring score.
const group=(id,title,items)=>({id,title,items:items.split('|').map((title,i)=>({id:id+'-'+(i+1),title}))});
export const BUCKETS=[
{id:'dsa',title:'DSA foundations',color:'#4285f4',description:'Know why a technique works before memorizing a problem.',link:'micro',groups:[
group('complexity','Complexity & correctness','Big-O time and space|Worst/average/amortized costs|Loop and recursion analysis|Invariants and termination|Edge cases and input constraints'),
group('linear','Linear structures','Arrays and indexing|Strings and characters|HashSet uniqueness and membership|HashMap frequency and lookup|Linked lists and pointer changes|Stacks and queues|Deque and monotonic stack'),
group('patterns','Algorithm building blocks','Two pointers|Sliding window|Prefix sums|Binary search and boundary conditions|Sorting and custom comparators|Intervals and merge logic|Recursion and backtracking'),
group('nonlinear','Trees, graphs & heaps','Tree traversals and BST property|Binary heap and priority queue|Graph adjacency list and matrix|BFS and shortest unweighted path|DFS and cycle detection|Topological ordering|Union-find|Trie prefixes'),
group('optimization','Optimization','Greedy choice and counterexamples|Memoization and tabulation|1D dynamic programming|2D DP and subsequences|Bit manipulation and masks')]},
{id:'java',title:'Java coding craft',color:'#34a853',description:'Write compilable, readable Java aloud, without relying on IDE autocomplete.',link:'skills',groups:[
group('syntax','Language essentials','Primitive vs reference types|Loops, methods and scope|Arrays and StringBuilder|Integer overflow and long|Equality, equals and hashCode|Null handling and exceptions'),
group('collections','Collections & implementation','HashSet and HashMap methods|ArrayList and List|ArrayDeque for stacks and queues|PriorityQueue and Comparator|Sorting arrays and lists|Generics and wrapper types'),
group('oop','Object-oriented fundamentals','Classes and constructors|Interfaces and abstraction|Encapsulation and immutability|Composition vs inheritance|Design small testable classes|Concurrency fundamentals'),
group('clean','Reliable coding','Trace with sample inputs|Write boundary tests|Refactor duplicate logic|Debug compile/runtime/logic bugs|State complexity and tradeoffs')]},
{id:'lc',title:'LeetCode practice',color:'#fbbc04',description:'Application of DSA: solve, record honest grades, recall and explain. Not a separate theory syllabus.',link:'leetcode',groups:[
group('lc1','Arrays, strings & hash','Unseen array problem|Unseen string problem|Unseen hash lookup or frequency problem|Unseen two-pointer problem|Unseen sliding-window problem|Unseen prefix-sum problem'),
group('lc2','Search, linked structures','Unseen sort or intervals problem|Unseen binary-search problem|Unseen linked-list problem|Unseen stack or queue problem|Unseen heap problem'),
group('lc3','Nonlinear & optimization','Unseen tree problem|Unseen graph BFS/DFS problem|Unseen backtracking problem|Unseen greedy problem|Unseen dynamic programming problem|Mixed-pattern problem without a tag'),
group('lc4','Recall & transfer','Re-solve without viewing solution|Explain alternative approach and complexity|Fix a failed edge case independently|Timed unseen problem with narration')]},
{id:'behavior',title:'Googleyness & leadership',color:'#ea4335',description:'Structured behavioral and hypothetical questions: genuine examples, judgment and impact, not personality memorization.',link:'interviews',groups:[
group('stories','Build an evidence bank','Introduce yourself and why Google|Ownership beyond your assigned task|Team collaboration and communication|Conflict or disagreement|Ambiguity and prioritization|Failure and what changed|Feedback received and growth|Initiative without formal authority|Helping or mentoring someone|Inclusive collaboration|Ethical judgment, privacy or user trust|Measured impact of your work'),
group('scenario','Hypothetical judgment','Clarify unclear stakeholder needs|Choose between competing priorities|Handle a missed deadline|Disagree respectfully with a teammate|Respond to an incident or bug|Make a decision with incomplete information'),
group('delivery','Delivery and follow-ups','Speak a clear situation-task-action-result story|Explain your own contribution vs team contribution|Give specific evidence or honestly bounded metrics|Reflect on tradeoffs and what you would improve|Ask thoughtful team questions')]},
{id:'systems',title:'Engineering & design',color:'#8ab4f8',description:'Role-specific depth for full-stack SWE; design may vary by level and team. Core coding still comes first.',link:'engineering',groups:[
group('web','Web & frontend','HTTP methods and status codes|REST endpoint contracts|Browser DOM and events|TypeScript type safety|Angular components and state|Async requests and error states|Accessibility and keyboard navigation|Rendering and client performance'),
group('backend','Backend & databases','Java services and separation of concerns|API validation and error handling|SQL joins, indexes and query plans|Transactions and consistency|Authentication vs authorization|Cache invalidation and TTL|Logging, monitoring and diagnosis'),
group('design','Design fundamentals (if applicable)','Clarify requirements and constraints|Estimate scale and bottlenecks|Sketch API and data model|Compare storage, cache and queues|Availability, reliability and security tradeoffs|Small object-oriented design|Explain decisions with a diagram'),
group('project','Project and work deep dive','ScreenScore architecture and data flow|Explain one hard bug and fix|Discuss testing and failure handling|Explain design alternatives|Demonstrate user impact with honest evidence|Document a specific Fidelity contribution without confidential details')]},
{id:'ai',title:'Code comprehension & AI',color:'#9b77d4',description:'Conditional: Google reported testing AI-assisted interviews in 2026. Ask your recruiter which tools are permitted.',link:'engineering',groups:[
group('readcode','Code reading and debugging','Explain unfamiliar code and its contracts|Trace state and identify a bug|Write tests for a failing path|Review a patch for correctness|Optimize a slow implementation'),
group('aiuse','Approved AI workflow practice','Formulate a precise prompt and constraints|Evaluate generated code against requirements|Check hallucinated APIs or assumptions|Add tests and security checks|Explain why you accepted or rejected the suggestion|Practice without AI as well')]},
{id:'mock',title:'Interview execution',color:'#48a9a6',description:'Convert knowledge into performance; book real practice and use feedback to set the next sprint.',link:'interviews',groups:[
group('mock-coding','Coding interview habits','Restate problem and clarify assumptions|Give brute force first and improve|Narrate reasoning without rambling|Code from scratch in a blank editor|Test with examples and edge cases|Communicate complexity and alternatives|Complete a timed coding mock|Complete a second mock with targeted feedback'),
group('mock-behavior','Behavioral and communication','Record a short STAR response|Practice a live behavioral mock|Practice a project deep dive|Summarize feedback and choose one improvement|Book a practice interview before feeling ready'),
group('logistics','Recruiter & interview logistics','Confirm role and intended level|Confirm stages and allowed tools|Confirm coding language and platform|Prepare resume stories and project links|Ask about timeline and team match')]},
];
export const allLeaves=b=>b.groups.flatMap(g=>g.items);
export function readinessStats(b,records={}){
 const items=allLeaves(b);const done=items.filter(l=>(records[l.id]?.level||0)>=3).length;
 return {done,total:items.length,pct:Math.round(100*done/items.length),started:items.filter(l=>(records[l.id]?.level||0)>0).length};
}
export const RESEARCH_DATE='2026-12-31';
export const STAGES=[
 ['Application & recruiter screen','Typical starting point; resume, qualifications, location, level, timing. Ask what exact loop you are in.','Official role descriptions'],
 ['Assessment / technical screen','Some processes include an online questionnaire, coding assessment or technical screen. Format varies. Practice timed Java, clarification and tests.','Candidate reports; confirm with recruiter'],
 ['Technical interview loop','Coding, data structures, algorithms and problem-solving communication. Multiple rounds are common; exact count is not guaranteed.','Google structured interview guidance + candidate reports'],
 ['Behavioral / Googleyness & leadership','Behavioral and hypothetical scenarios about collaboration, ownership, ambiguity, judgment, impact and learning. Not a guaranteed personality test.','Google re:Work structured interviewing'],
 ['Role-specific discussion','Project depth or design may be assessed, especially as scope increases. Code comprehension / AI-assisted evaluation was reported in a 2026 pilot; do not use AI unless explicitly permitted.','Google candidate design guide; 2026 reporting'],
 ['Decision / team match','Some applicants report hiring review and team matching. Sequence, availability and time vary. Ask your recruiter; no interviewers are known before assignment.','Candidate accounts; not a promise'],
];
export const SOURCES=[
 ['Google Careers · all jobs','https://www.google.com/about/careers/applications/jobs/results/'],
 ['SWE II Early Career · role baseline','https://www.google.com/about/careers/applications/jobs/results/109116638069957318'],
 ['SWE III Full Stack · Cambridge role baseline','https://www.google.com/about/careers/applications/jobs/results/95393503789359814'],
 ['Google re:Work · structured interviewing','https://rework.withgoogle.com/intl/en/guides/a-guide-to-structured-interviewing-for-better-hiring-practices?hl=en-US'],
 ['Google technical virtual interviews · design guide','https://services.google.com/fh/files/misc/technical_virtual_interviews_candidate_resource.pdf'],
 ['Google L4 interview guide · independent prep resource','https://www.hellointerview.com/guides/google/l4'],
 ['AI-assisted interview pilot · Business Insider, May 2026','https://www.businessinsider.com/google-job-interview-software-engineers-ai-assistant-coding-2026-5'],
 ['AI-assisted changes · Business Insider, October 2026','https://www.businessinsider.com/google-interview-process-ai-gemini-coding-comprehension-software-engineer-2026-10']
];
export const ROLE_LEADS=[
 {id:'swe-iii-nyc',title:'Software Engineer III, Full Stack',location:'New York, NY',fit:'Stretch · Java + TypeScript / frontend',requirements:'2 years programming in C++/Python/Java, 2 years JavaScript/TypeScript, 2 years of frontend frameworks / full-stack / API development. Posting says in-person interviews are usually required; confirm with recruiter.',url:'https://www.google.com/about/careers/applications/jobs/results/89856584154260166-software-engineer-iii-full-stack',status:'Apply visible · Dec 31'},
 {id:'swe-iii-boulder',title:'Software Engineer III, Full Stack',location:'Boulder, CO',fit:'Stretch · relocation option',requirements:'Official full-stack role in the recent Google Careers search. Read complete requirements and interview instructions before applying.',url:'https://www.google.com/about/careers/applications/jobs/results/92730707549266630-software-engineer-iii-full-stack',status:'Listed · recheck'},
 {id:'swe-iii-raleigh',title:'Software Engineer III, Full Stack',location:'Raleigh / Durham, NC',fit:'Stretch · relocation option',requirements:'Official full-stack role in today’s Google Careers search. Read the complete description and verify your experience fit before applying.',url:'https://www.google.com/about/careers/applications/jobs/results/107864020521755334-software-engineer-iii-full-stack',status:'Listed · recheck'},
 {id:'swe-ii-baseline',title:'Software Engineer II, Early Career',location:'New York and other US locations',fit:'Primary target · early career',requirements:'Degree or equivalent; 1 year software development; broad programming and domain experience. Verify the actual requisition and application status.',url:SOURCES[1][1],status:'Recheck listing'},
 {id:'swe-iii-cambridge',title:'Software Engineer III, Full Stack',location:'Cambridge, MA',fit:'Stretch · relevant to Angular + Java',requirements:'2 years each in C++/Python/Java, JavaScript/TypeScript and frontend frameworks, full-stack or APIs. DSA, accessibility and debugging preferred.',url:SOURCES[2][1],status:'Recheck listing'},
 {id:'swe-search-east',title:'Official search · SWE II / SWE III',location:'Cambridge, Boston-area, New York, US',fit:'Live search · refresh when opening',requirements:'Filter by location, experience and software engineering. Prefer roles matching your actual experience, not the Fidelity title alone.',url:'https://www.google.com/about/careers/applications/jobs/results/?q=Software%20Engineer&location=Cambridge%2C%20MA%2C%20USA&location=New%20York%2C%20NY%2C%20USA',status:'Open official search'}
];
export const RECRUITER_LEADS=[
 {id:'jeffrey-phung',name:'Jeffrey Phung',focus:'Public profile lists Google early-career software engineering recruiting · Bay Area',url:'https://www.linkedin.com/in/jeffreyphung'},
 {id:'tammy-hart',name:'Tammy Hart',focus:'Public profile lists Google Cloud AI technical recruiting · NYC',url:'https://www.linkedin.com/in/tammy-hart-b2a75867'},
 {id:'helly-patel',name:'Helly Patel',focus:'Public profile describes Google contract recruiting via Randstad; verify current remit',url:'https://www.linkedin.com/in/hellyapatel'}
];
