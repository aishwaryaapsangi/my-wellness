import {test,expect} from '@playwright/test';

test('My Day and SWE Glow-Up are not blank', async({page})=>{
 const errors=[];
 page.on('pageerror',err=>{errors.push(err.stack||err.message);console.error('UNCAUGHT_PAGE_ERROR',err.stack||err.message)});
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.app-shell')).toBeVisible();
 await expect(page.locator('.main-content')).toBeVisible();
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(800);
 console.log('ROUTE_DIAGNOSTIC',page.url(),'section',await page.locator('.app-shell').getAttribute('data-section').catch(()=>null),'body',String(await page.locator('body').innerText()).slice(0,750));
 await expect(page.locator('.swe-prep')).toBeVisible();
 await expect(page.getByText('from learning')).toBeVisible();
 await expect(page.locator('.sip-main-day')).toBeVisible();
 await expect(page.locator('.sip-task')).toHaveCount(await page.locator('.sip-task').count());
 expect(errors,'Uncaught browser exceptions:\n'+errors.join('\n\n')).toEqual([]);
});

test('SWE tabs, daily calendar, and LeetCode problem render',async({page})=>{
 const errors=[];
 page.on('pageerror',err=>{errors.push(err.stack||err.message);console.error('UNCAUGHT_PAGE_ERROR',err.stack||err.message)});
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(800);
 console.log('ROUTE_DIAGNOSTIC',page.url(),'section',await page.locator('.app-shell').getAttribute('data-section').catch(()=>null),'body',String(await page.locator('body').innerText()).slice(0,750));
 await expect(page.locator('.swe-prep')).toBeVisible();
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/Hawk-eye roadmap/}).click();
 await expect(page.getByText('what matters each month')).toBeVisible();
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/LeetCode dojo/}).click();
 await expect(page.getByText('your LeetCode')).toBeVisible();
 await expect(page.locator('.sld-problem').first()).toBeVisible();
 expect(errors,'Uncaught browser exceptions:\n'+errors.join('\n\n')).toEqual([]);
});

test('daily recall stays a plain to-do while the optional concept library remains usable',async({page})=>{
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.sip-task-list')).toBeVisible();
 await expect(page.locator('.sml-daily')).toHaveCount(0);
 await expect(page.locator('.sip-task').first()).toBeVisible();
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/Concept memory garden/}).click();
 await expect(page.locator('.sml-library')).toBeVisible();
 await expect(page.locator('.sml-list-item').first()).toBeVisible();
 await page.locator('.sml-list-item').first().click();
 await expect(page.locator('.sml-library-detail .sml-card')).toBeVisible();
 await page.locator('.sml-library-detail .sml-grade.green').click();
 await expect(page.locator('.sml-library-detail .sml-schedule')).toContainText('next due');
 expect(errors,'Uncaught browser exceptions').toEqual([]);
});

test('editorial studio cards navigate without replacing existing app tools',async({page})=>{
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.studio-strip')).toBeVisible();
 await expect(page.locator('.studio-tile')).toHaveCount(3);
 const layout=await page.locator('.studio-strip-grid').evaluate(el=>({
   columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,
   backgrounds:[...el.children].map(node=>getComputedStyle(node).backgroundColor),
   positions:[...el.querySelectorAll('svg.studio-vector-art')].map(node=>getComputedStyle(node).position)
 }));
 expect(layout.columns).toBe(3);
 expect(layout.positions).toEqual(['relative','relative','relative']);
 expect(new Set(layout.backgrounds).size).toBe(1);
 await page.locator('.studio-tile--blue').click();
 await expect(page.locator('.swe-prep')).toBeVisible();
 await expect(page.locator('.atlas-nav')).toBeVisible();
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/LeetCode dojo/}).click();
 await expect(page.locator('.sld-problem').first()).toBeVisible();
 await page.locator('.atlas-nav').getByRole('button',{name:'Today',exact:true}).click();
 await expect(page.locator('.sip-task-list')).toBeVisible();
});

test('Home uses one painted hero and three code-built minimal card illustrations',async({page})=>{
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 const hero=page.locator('img.pastel-hero-art');
 await expect(hero).toBeVisible();
 await expect.poll(()=>hero.evaluate(el=>el.complete&&el.naturalWidth>=900)).toBe(true);
 await expect(page.locator('.studio-tile--pink svg.studio-vector-teacups')).toBeVisible();
 await expect(page.locator('.studio-tile--blue svg.studio-vector-dino')).toBeVisible();
 await expect(page.locator('.studio-tile--butter svg.studio-vector-calendar')).toBeVisible();
 await expect(page.locator('.studio-tile svg[shape-rendering="crispEdges"]')).toHaveCount(3);
 await expect(page.locator('.studio-tile img')).toHaveCount(0);
 await expect(page.locator('.daily-heading')).toBeVisible();
 const floating=await page.locator('.daily-heading').evaluate(el=>getComputedStyle(el,'::after').content);
 expect(floating).toBe('none');
 const overlap=await page.evaluate(()=>{
  const a=document.querySelector('.hero .hero-sticker').getBoundingClientRect();
  return [...document.querySelectorAll('.hero .btn-hero,.hero h1')].some(el=>{
   const b=el.getBoundingClientRect();
   return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  });
 });
 expect(overlap).toBe(false);
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.swe-hero.retro-swe-cover')).toBeVisible();
 for(const selector of ['.swe-nyc-scene','.swe-nyc-apartment','.swe-journey-map']){
  const image=page.locator(selector);
  await expect(image).toBeVisible();
  await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 }
 await expect(page.locator('.swe-tabs')).toBeVisible();
});

test('wellness hero and little rituals ribbon are Home-only; finance and Google keep own banners',async({page})=>{
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.hero.editorial-cover')).toBeVisible();
 const scene=page.locator('img.wellness-home-scene');
 await expect(scene).toBeVisible();
 await expect.poll(()=>scene.evaluate(el=>el.complete&&el.naturalWidth>=1400)).toBe(true);
 await expect(page.locator('img.wellness-hero-flower')).toHaveCount(0);
 await expect(page.locator('.studio-tile--pink svg.studio-vector-teacups')).toBeVisible();
 await expect(page.locator('.studio-tile--blue svg.studio-vector-dino')).toBeVisible();
 await expect(page.locator('.studio-tile--butter svg.studio-vector-calendar')).toBeVisible();
 await expect(page.locator('.studio-strip-grid .studio-tile img')).toHaveCount(0);
 expect(await page.locator('.studio-strip').evaluate(el=>getComputedStyle(el,'::after').backgroundImage)).toContain('watercolor-cloud-pink.webp');
 await page.getByRole('tablist',{name:'My day views'}).getByRole('tab',{name:'Calendar',exact:true}).click();
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','calendar');
 await expect(page.locator('.hero.editorial-cover')).toHaveCount(0);
 await expect(page.locator('.studio-ribbon--rose')).toHaveCount(0);
 await page.locator('.nav-links').getByRole('button',{name:'A year of side gigs'}).click();
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','social');
 await expect(page.locator('.hero.editorial-cover')).toHaveCount(0);
 await page.locator('.nav-links').getByRole('button',{name:/Money Garden/}).click();
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','money');
 await expect(page.locator('.hero.editorial-cover')).toHaveCount(0);
 await page.locator('.nav-links').getByRole('button',{name:/SWE Glow-Up/}).click();
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','swe');
 await expect(page.locator('.swe-hero.retro-swe-cover')).toBeVisible();
 await expect(page.locator('.hero.editorial-cover')).toHaveCount(0);
});


test('Money Garden deep dive loads a private snapshot and opens dated expenses and loan simulator',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await page.locator('.nav-links').getByRole('button',{name:/Money Garden/}).click();
 await page.getByRole('button',{name:'Spending & loan lab'}).click();
 await expect(page.locator('.mdd-empty')).toBeVisible();
 const testData={
  format:'money-garden-private-v1',transactions:[
   {id:'t1',date:'2026-10-02',merchant:'Demo Coffee Shop',category:'Coffee',amount:7.25,account:'Checking'},
   {id:'t2',date:'2026-10-03',merchant:'Demo Grocery',category:'Groceries',amount:35.5,account:'Checking'}],
  loans:[
   {id:'cri-ab',name:'CRI AB',balance:1000,apr:8.08,minimum:100,category:'CRI'},
   {id:'cri-aa',name:'CRI AA',balance:1000,apr:5.28,minimum:100,category:'CRI'},
   {id:'aid',name:'Aidvantage',balance:1500,apr:null,minimum:80,category:'Aidvantage'}],
  criExtra:150,otherExtra:0,monthlyElectronic:0
 };
 await page.locator('.mdd-upload input[type=file]').setInputFiles({name:'private-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(testData))});
 await expect(page.locator('.mdd-budget-watch')).toContainText('Weekly spending guardrails');
 await page.getByRole('spinbutton',{name:'Coffee monthly budget'}).fill('55');
 await expect(page.locator('.mdd-budget-watch')).toContainText('$55.00');
 await expect(page.locator('.mdd-ledger-head').last()).toContainText('Every transaction');
 await expect(page.locator('.mdd-table-scroll')).toContainText('Demo Coffee Shop');
 await page.locator('.mdd-legend').getByRole('button',{name:/Coffee/}).click();
 await expect(page.locator('.mdd-table-scroll')).toContainText('Demo Coffee Shop');
 await expect(page.locator('.mdd-table-scroll')).not.toContainText('Demo Grocery');
 await page.getByRole('button',{name:'Loan payoff lab'}).click();
 await expect(page.locator('.mdd-loan-warning')).toContainText('$2,176.59');
 await expect(page.locator('.mdd-empty')).toContainText('CRI estimate');
 await page.getByRole('spinbutton',{name:'Aidvantage APR'}).fill('4.5');
 await expect(page.locator('.mdd-stats')).toContainText('Estimated paid off');
 expect(errors,'Uncaught browser exceptions').toEqual([]);
});


test('hair poster opens the same illustrated daily AM and PM rituals from either checklist entry',async({page})=>{
 await page.clock.setFixedTime(new Date(2026,11,20,12,0,0));
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await page.locator('.task-copy').filter({hasText:'Hair ritual · AM rest + prepare'}).click();
 let dialog=page.getByRole('dialog',{name:'Sunday hair ritual'});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByText('AM · GET READY',{exact:true})).toBeVisible();
 await expect(dialog.getByText('PM · RESET',{exact:true})).toBeVisible();
 await expect(dialog.getByText('Option A · dry heatless curls',{exact:true})).toBeVisible();
 await expect(dialog.getByText('Option B · wash + mask + smooth',{exact:true})).toBeVisible();
 await expect(dialog.getByText('CeraVe anti-dandruff shampoo',{exact:true})).toBeVisible();
 await expect(dialog.getByText('Gisou hair mask',{exact:true})).toBeVisible();
 await expect.poll(()=>dialog.locator('img').evaluateAll(imgs=>imgs.length>6&&imgs.every(img=>img.complete&&img.naturalWidth>0))).toBe(true);
 const dayContent=await dialog.locator('.hair-day-columns').innerText();
 await dialog.getByRole('button',{name:'Close hair ritual'}).click();
 await page.locator('.task-copy').filter({hasText:'Hair ritual · PM mask + smoothing dry or heatless curls'}).click();
 dialog=page.getByRole('dialog',{name:'Sunday hair ritual'});
 await expect(dialog).toBeVisible();
 expect(await dialog.locator('.hair-day-columns').innerText()).toBe(dayContent);
 await dialog.getByRole('button',{name:'Customize PM ritual'}).click();
 await expect(page.getByRole('dialog').getByText('Edit this ritual')).toBeVisible();
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(dialog).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(dialog).toHaveCount(0);
});

test('hair poster adapts to phone width and the selected weekday',async({page})=>{
 await page.clock.setFixedTime(new Date(2026,11,22,12,0,0));
 await page.setViewportSize({width:390,height:844});
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await page.locator('.task-copy').filter({hasText:'Hair ritual · PM wash + full smoothing dry'}).click();
 const dialog=page.getByRole('dialog',{name:'Tuesday hair ritual'});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByText('AM · GET READY',{exact:true})).toBeVisible();
 await expect(dialog.getByText('PM · RESET',{exact:true})).toBeVisible();
 await expect(dialog.getByText('Kérastase Lotion Thermique',{exact:true})).toBeVisible();
 const sizes=await dialog.evaluate(el=>({
  width:el.clientWidth,scroll:el.scrollWidth,
  colCount:getComputedStyle(el.querySelector('.hair-day-columns')).gridTemplateColumns.split(' ').length
 }));
 expect(sizes.scroll).toBeLessThanOrEqual(sizes.width+1);
 expect(sizes.colCount).toBe(1);
});

test('Bloom fitness reset and private food journal persist through reload',async({page})=>{
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.goto('/my-wellness/#body-recomp',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.recomp-garden')).toBeVisible();
 await expect(page.locator('.rg-week-cell')).toHaveCount(7);
 await page.getByLabel('Choose day').fill('2026-12-22');
 await page.getByRole('button',{name:'My workouts',exact:true}).click();
 await expect(page.locator('.rg-exercise')).toHaveCount(6);
 await expect(page.getByRole('heading',{name:'Supported Bulgarian split squat'})).toBeVisible();
 await page.locator('.rg-exercise').filter({has:page.getByRole('heading',{name:'Leg press (machine)'})}).getByLabel("Edit today's planned weight (lb)").fill('65');
 await page.getByLabel('Choose day').fill('2026-12-26');
 await expect(page.locator('.rg-exercise').filter({has:page.getByRole('heading',{name:'Leg press (machine)'})}).locator('.rg-target')).toContainText('65 lb');
 await page.getByLabel('Choose day').fill('2026-12-27');
 await expect(page.locator('.rg-exercise').filter({has:page.getByRole('heading',{name:'Forearm plank'})})).toContainText('Target seconds');
 await page.getByRole('button',{name:'Food journal',exact:true}).click();
 await page.getByLabel('Meal name').fill('Egg breakfast');
 await page.getByLabel('Ingredient',{exact:true}).fill('Eggs');
 await page.getByLabel('Brand (optional)').fill('Test brand');
 await page.getByLabel('Actual amount').fill('2 eggs');
 await page.getByRole('button',{name:'Save meal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Egg breakfast'})).toBeVisible();
 await page.getByLabel('Paste meal JSON for 2026-12-27').fill(JSON.stringify({date:'2026-12-27',meals:[{meal:'Smoothie',occasion:'Afternoon snack',ingredients:[{item:'Yogurt',brand:'Example',amount:'One scoop'}]}]}));
 await page.getByRole('button',{name:'Import entries'}).click();
 await expect(page.getByRole('heading',{name:'Smoothie'})).toBeVisible();
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByLabel('Choose day').fill('2026-12-27');
 await page.getByRole('button',{name:'Food journal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Egg breakfast'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Smoothie'})).toBeVisible();
 expect(errors).toEqual([]);
});


test('daily checklist keeps Remove Element after checking, recording recall, and reopening',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-24T12:00:00'));
 await page.addInitScript(()=>{
  if(localStorage.getItem('bloom-google-swe-prep-v1'))return;
  const problems={};
  for(const [id,grade,effort] of [[27,'red','struggled'],[283,'yellow','normal'],[66,'yellow','normal'],[217,'yellow','normal']]){
   problems[id]={grade,lastReviewed:'2026-12-10',dueDate:'2026-12-17',history:[{id:'old-'+id,date:'2026-12-10',grade,effort,code:'',notes:''}]};
  }
  localStorage.setItem('bloom-google-swe-prep-v1',JSON.stringify({version:1,problems,planChecks:{},resumeDec24Checks:{}}));
 });
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 const task=page.locator('.sip-task').filter({hasText:'LeetCode #27 Remove Element'});
 await expect(task).toBeVisible();
 await expect(task.locator('input[type=checkbox]')).toBeChecked();
 await expect(page.locator('.sip-task').filter({has:page.getByRole('button',{name:/Open problem #/})})).toHaveCount(2);
 const labels=await page.locator('.sip-task-detail strong').allTextContents();
 await task.locator('input[type=checkbox]').check();
 await expect(task.locator('input[type=checkbox]')).toBeChecked();
 expect(await page.locator('.sip-task-detail strong').allTextContents()).toEqual(labels);
 await task.getByRole('button',{name:'Open problem #27'}).click();
 await expect(page.locator('.sld-rating.green')).toBeVisible();
 await page.locator('.sld-rating.green').click();
 await page.locator('.swe-tabs').getByRole('button',{name:'Today',exact:true}).click();
 await expect(task.locator('input[type=checkbox]')).toBeChecked();
 expect(await page.locator('.sip-task-detail strong').allTextContents()).toEqual(labels);
 await page.reload();
 await expect(task.locator('input[type=checkbox]')).toBeChecked();
 expect(await page.locator('.sip-task-detail strong').allTextContents()).toEqual(labels);
 await expect(page.locator('.sip-review-link').filter({hasText:'#27 Remove Element'})).toContainText('Completed for this day');
});


test('2027 evening postcard retains the old note and morning intentions, flips and persists',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-02T12:00:00'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{if(!localStorage.getItem('bloomandbalance-v2'))localStorage.setItem('bloomandbalance-v2',JSON.stringify({notes:{'2027-01-02':'Existing private note'},intentions:{'2027-01-02':{intention:'Stay present',todos:[]}},hydration:{'2027-01-02':3}}))});
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 await expect(page.getByText('January 2', {exact:false}).first()).toBeVisible();
 await expect(page.getByLabel('My intention for today')).toHaveValue('Stay present');
 await expect(page.getByLabel('Journal notes for selected date')).toHaveValue('Existing private note');
 await page.getByLabel('Postcard title').fill('A lovely beginning');
 await page.getByLabel('Journal notes for selected date').fill('A day worth keeping.');
 await page.getByRole('button',{name:'Blue sky',exact:true}).click();
 await page.getByRole('button',{name:'Flip postcard to read the letter'}).click();
 await expect(page.locator('.lj-postcard')).toHaveClass(/is-flipped/);
 await expect(page.locator('.lj-letter-preview')).toContainText('A day worth keeping.');
 await page.reload();
 await expect(page.getByLabel('Journal notes for selected date')).toHaveValue('A day worth keeping.');
 await expect(page.getByLabel('Postcard title')).toHaveValue('A lovely beginning');
 await expect(page.getByRole('button',{name:'Blue sky',exact:true})).toHaveAttribute('aria-pressed','true');
 expect(errors).toEqual([]);
});

test('memory jar saves categorized entries, shakes, opens and filters them across reloads',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-02T12:00:00'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/my-wellness/#side-gigs',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','social');
 await page.getByLabel('What happened?').fill('Baked lemon cake');
 await page.getByLabel('Kind of moment').selectOption('baking');
 await page.getByLabel('The story').fill('Shared it with a friend.');
 await page.getByRole('button',{name:/Drop into my jar/}).click();
 await expect(page.getByRole('button',{name:'Open memory: Baked lemon cake'})).toBeVisible();
 await page.getByRole('button',{name:'Shake jar'}).click();
 await page.getByRole('button',{name:'Open memory: Baked lemon cake'}).click();
 await expect(page.locator('.lj-selected-memory')).toContainText('Shared it with a friend.');
 await page.getByLabel('Memory category filter').selectOption('travel');
 await expect(page.getByRole('button',{name:'Open memory: Baked lemon cake'})).toHaveCount(0);
 await page.getByLabel('Memory category filter').selectOption('all');
 await page.reload();
 await expect(page.getByRole('button',{name:'Open memory: Baked lemon cake'})).toBeVisible();
 await page.getByRole('button',{name:'Open memory: Baked lemon cake'}).click();
 await page.getByRole('button',{name:'Edit memory'}).click();
 await page.getByLabel('What happened?').fill('Lemon cake with friends');
 await page.getByRole('button',{name:/Save changes/}).click();
 await expect(page.getByRole('button',{name:'Open memory: Lemon cake with friends'})).toBeVisible();
 expect(errors).toEqual([]);
});

test('wellness log shares water with daily planner, stores care and books with local covers',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-02T12:00:00'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/my-wellness/#wellness',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.app-shell')).toHaveAttribute('data-section','wellness');
 await page.getByLabel('Glasses of water',{exact:true}).fill('6');
 await page.getByLabel('Steps today').fill('6200');
 await page.getByLabel('Screen time (hours)').fill('3.5');
 await page.getByRole('button',{name:'Skincare',exact:false}).click();
 await page.getByLabel('Something else I did').fill('Made tea for myself');
 await page.locator('.lj-custom-care').getByRole('button',{name:/Add/}).click();
 await page.getByLabel('Book title').fill('The garden book');
 await page.getByLabel('Author',{exact:true}).fill('A. Writer');
 await page.getByLabel('Pages read').fill('40');
 await page.getByLabel('Total pages').fill('100');
 await page.getByLabel('Upload book cover').setInputFiles({name:'cover.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAEElEQVR4nGN4ufsIEDGgUACYiw5xK/qdkwAAAABJRU5ErkJggg==','base64')});
 await expect(page.locator('.lj-cover-uploader img')).toBeVisible();
 await page.getByRole('button',{name:'Save book to shelf'}).click();
 await expect(page.getByRole('button',{name:'Open book: The garden book'})).toContainText('40% read');
 await page.reload();
 await expect(page.getByLabel('Glasses of water',{exact:true})).toHaveValue('6');
 await expect(page.getByLabel('Steps today')).toHaveValue('6200');
 await expect(page.getByLabel('Screen time (hours)')).toHaveValue('3.5');
 await expect(page.getByRole('button',{name:'Skincare',exact:false})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByText('Made tea for myself',{exact:false}).first()).toBeVisible();
 await expect(page.getByRole('button',{name:'Open book: The garden book'}).locator('img')).toBeVisible();
 await page.getByRole('button',{name:'Open book: The garden book'}).click();
 await page.getByLabel('Reading status').selectOption('finished');
 await page.getByRole('button',{name:'Save book changes'}).click();
 await expect(page.getByRole('button',{name:'Open book: The garden book'})).toContainText('Finished');
 await page.getByRole('button',{name:'Home',exact:true}).click();
 await expect(page.locator('.water-widget')).toContainText('6');
 expect(errors).toEqual([]);
});

test('mobile life journal remains usable and phone tilt is optional',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'maxTouchPoints',{value:1,configurable:true});
  Object.defineProperty(window,'DeviceOrientationEvent',{value:class extends Event{static async requestPermission(){return 'denied';}},configurable:true});
 });
 await page.goto('/my-wellness/#side-gigs',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.lj-jar')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Enable phone tilt'}).click();
 await expect(page.locator('.lj-jar-card').getByRole('status')).toContainText('Drag the jar instead');
 await page.goto('/my-wellness/#wellness',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('button',{name:'Open my books corner'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Open my books corner'}).click();
 await expect(page.getByRole('heading',{name:/Books corner/})).toBeInViewport();
});


test('2027 career passport records a practice interview and keeps daily tasks static when deferred',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-31T12:00:00'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.sip-task-list')).toBeVisible();
 const first=page.locator('.sip-task').filter({has:page.getByRole('button',{name:'Move to backlog ↗',exact:true})}).first();
 const title=await first.locator('.sip-task-detail strong').innerText();
 const count=await page.locator('.sip-task').count();
 await first.getByRole('button',{name:'Move to backlog ↗',exact:true}).click();
 await expect(page.locator('.sip-task-list')).toContainText('moved to backlog');
 await expect(page.locator('.sip-task')).toHaveCount(count);
 await expect(page.locator('.bs-backlog')).toContainText(title.replace(' · optional',''));
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/Interview passport/}).click();
 await page.getByRole('button',{name:'＋ Add an interview',exact:true}).click();
 await page.getByLabel('Company / practice partner').fill('Peer practice');
 await page.getByLabel('Interview date').fill('2027-01-08');
 await page.getByRole('button',{name:'Save interview ticket'}).click();
 await expect(page.locator('.bs-next')).toContainText('Peer practice');
 await expect(page.locator('.bs-next')).toContainText('8 days');
 await page.reload();
 await page.getByRole('button',{name:'Study tools',exact:true}).click();
 await page.getByRole('button',{name:/Interview passport/}).click();
 await expect(page.locator('.bs-next')).toContainText('Peer practice');
 expect(errors).toEqual([]);
});

test('custom personal systems count only logged actions, linked memories and media survive reload',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-04T12:00:00'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/my-wellness/#side-gigs',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'＋ Create my system'}).click();
 await page.getByLabel('System name').fill('Get outside');
 await page.getByLabel('My target').fill('3');
 await page.getByLabel('Units').fill('sessions');
 await page.getByRole('button',{name:'Save my system'}).click();
 await expect(page.locator('.bs-jar-caption')).toContainText('0 / 3 sessions');
 await page.getByLabel('What did I do?').fill('Played badminton');
 await page.getByRole('button',{name:'Drop into progress jar ✦'}).click();
 await expect(page.locator('.bs-jar-caption')).toContainText('1 / 3 sessions');
 await page.getByRole('button',{name:'Shake my jar'}).click();
 await page.getByLabel('What happened?').fill('Hike with a friend');
 await page.getByLabel('Count toward a personal system (optional)').selectOption({label:'Get outside'});
 await page.getByRole('button',{name:/Drop into my jar/}).click();
 await expect(page.locator('.bs-jar-caption')).toContainText('2 / 3 sessions');
 await page.reload();
 await expect(page.locator('.bs-system')).toContainText('2 / 3 sessions');
 await page.goto('/my-wellness/#wellness',{waitUntil:'domcontentloaded'});
 await page.getByLabel('Media type',{exact:true}).selectOption('podcast');
 await page.locator('.lj-book-fields').getByLabel('Title',{exact:true}).fill('A new podcast');
 await page.getByLabel('episodes completed').fill('2');
 await page.getByRole('button',{name:'Save to shelf',exact:true}).click();
 await expect(page.getByRole('button',{name:'Open book: A new podcast'})).toContainText('2 episodes');
 expect(errors).toEqual([]);
});

test('illustrated study map, sprint backlog and outreach keep real records',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-31T12:00:00'));
 await page.goto('/my-wellness/#google-swe',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.atlas-nav .atlas-nav-dest')).toHaveCount(4);
 await page.getByRole('button',{name:'Study map',exact:true}).click();
 await page.getByRole('button',{name:/DSA foundations/}).click();
 await page.getByRole('button',{name:/Complexity & correctness/}).click();
 await page.getByRole('button',{name:'Big-O time and space: Independent',exact:true}).click();
 await page.getByRole('button',{name:'Close detail'}).click();
 await expect(page.getByRole('button',{name:/DSA foundations/})).toContainText('1/');
 await page.locator('.swe-tabs').getByRole('button',{name:'Sprint & backlog'}).click();
 await expect(page.locator('.cb-kanban')).toBeVisible();
 expect(await page.locator('.cb-ticket').count()).toBeGreaterThan(0);
 await page.getByRole('tab',{name:/Backlog/}).click();
 await page.getByLabel('Backlog task title').fill('Practice one STAR story');
 await page.getByRole('button',{name:'Add to backlog',exact:true}).click();
 await expect(page.locator('.bs-ticket-list')).toContainText('Practice one STAR story');
 await page.locator('.swe-tabs').getByRole('button',{name:'Roles & outreach'}).click();
 await page.getByLabel('New role title').fill('Test SWE role');
 await page.getByRole('button',{name:'Add role',exact:true}).click();
 await expect(page.locator('.cb-tracker-list').first()).toContainText('Test SWE role');
 await page.reload();
 await page.getByRole('button',{name:'Study map',exact:true}).click();
 await expect(page.getByRole('button',{name:/DSA foundations/})).toContainText('1/');
 await page.locator('.swe-tabs').getByRole('button',{name:'Sprint & backlog'}).click();
 await page.getByRole('tab',{name:/Backlog/}).click();
 await expect(page.locator('.bs-ticket-list')).toContainText('Practice one STAR story');
});
test('2027 intentions, monthly systems, and notes survive reload',async({page})=>{
 await page.goto('/my-wellness/#year-goals',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'My 2027 intentions'})).toBeVisible();
 await page.getByRole('button',{name:'Monthly scrapbook',exact:true}).click();
 await page.getByRole('button',{name:'January 01',exact:true}).click();
 await page.getByLabel('Monthly intention').fill('Find my rhythm');
 await page.getByRole('button',{name:'Add system',exact:true}).click();
 await page.getByLabel('Micro system action').fill('Read ten minutes');
 await page.getByLabel('Micro system cue').fill('After tea');
 await page.getByRole('button',{name:'Save system',exact:true}).click();
 await page.getByRole('button',{name:'Log rep: Read ten minutes'}).click();
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await page.getByLabel('Monthly journal notes').fill('One day at a time.');
 await page.getByRole('button',{name:/Use my voice/}).click();
 await expect(page.getByText(/Dictation appends editable text/)).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Monthly scrapbook',exact:true}).click();
 await page.getByRole('button',{name:'January 01',exact:true}).click();
 await expect(page.getByLabel('Monthly intention')).toHaveValue('Find my rhythm');
 await expect(page.locator('.yg-reps')).toContainText('1/4');
 await page.getByRole('button',{name:'Journal',exact:true}).click();
 await expect(page.getByLabel('Monthly journal notes')).toHaveValue('One day at a time.');
});

test('intention micro-system logs actual days, fills the illustrated jar and persists',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-08T12:00:00'));
 await page.goto('/my-wellness/#year-goals',{waitUntil:'domcontentloaded'});
 const career=page.getByRole('button',{name:'Explore Engineering & career',exact:true});
 await expect(page.locator('.map-piece-button')).toHaveCount(8);
 await expect(page.locator('.world-wheel')).toHaveCount(0);
 await expect(page.locator('.intention-trails.desktop .intention-trail')).toHaveCount(9);
 await expect.poll(()=>career.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await expect(career.locator('.world-chapter-progress')).toHaveAttribute('data-progress','0');
 await career.click();
 await page.getByRole('button',{name:'Open Engineering & career',exact:true}).click();
 await page.getByRole('button',{name:'Add micro-system',exact:true}).click();
 await page.getByLabel('Intention micro system action').fill('Solve one new problem');
 await page.getByRole('button',{name:'Save micro-system',exact:true}).click();
 await page.getByRole('button',{name:'+ Log today',exact:true}).click();
 await expect(page.getByRole('button',{name:'Logged today',exact:true})).toBeVisible();
 await expect(page.getByRole('img',{name:'2027 micro-system jar 0.63 percent, 1 of 159 planned actions'})).toBeVisible();
 await page.getByRole('button',{name:'Shake jar'}).click();
 await page.getByRole('tab',{name:'History'}).click();
 await expect(page.locator('.il-history-list')).toContainText('2027-01-08');
 await page.getByRole('button',{name:'Close detail'}).click();
 await expect(career.locator('.world-chapter-progress')).toHaveAttribute('data-progress','0.63');
 await page.reload();
 await expect(career.locator('.world-chapter-progress')).toHaveAttribute('data-progress','0.63');
 await career.click();
 await page.getByRole('button',{name:'Open Engineering & career',exact:true}).click();
 await expect(page.getByRole('button',{name:'Logged today',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Logged today',exact:true}).click();
 await expect(page.getByRole('img',{name:'2027 micro-system jar 0 percent, 0 of 159 planned actions'})).toBeVisible();
 await page.getByRole('button',{name:'Close detail'}).click();
 await expect(career.locator('.world-chapter-progress')).toHaveAttribute('data-progress','0');
});

test('grouped navigation preserves subpages, old deep links and reloads',async({page})=>{
 await page.goto('/my-wellness/',{waitUntil:'domcontentloaded'});
 const main=page.getByRole('navigation',{name:'Main navigation'});
 await expect(main.getByRole('button')).toHaveCount(6);
 const day=page.getByRole('tablist',{name:'My day views'});
 await day.getByRole('tab',{name:'My 2027 goals'}).click();
 await expect(page.locator('.il-page')).toBeVisible();
 await page.getByRole('tablist',{name:'2027 goals views'}).getByRole('tab',{name:'Micro systems 2027'}).click();
 await expect(page.locator('.annual-systems-page')).toBeVisible();
 await expect(day.getByRole('tab',{name:'My 2027 goals'})).toHaveAttribute('aria-selected','true');
 await page.reload();
 await expect(page.locator('.annual-systems-page')).toBeVisible();
 await day.getByRole('tab',{name:'Calendar'}).click();
 await expect(page.locator('#little-calendar')).toBeVisible();
 await expect(page.locator('.calendar-page')).toBeVisible();
 await main.getByRole('button',{name:'Wellness log',exact:true}).click();
 await expect(page.locator('.lj-wellness')).toBeVisible();
 const art=page.locator('img.lj-wellness-painted');
 await expect(art).toBeVisible();
 await expect.poll(()=>art.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 await page.getByRole('tablist',{name:'Wellness log views'}).getByRole('tab',{name:'Body Recomp'}).click();
 await expect(page.locator('.recomp-garden')).toBeVisible();
 await expect(main.getByRole('button',{name:'Wellness log',exact:true})).toHaveAttribute('aria-current','page');
 await page.reload();
 await expect(page.locator('.recomp-garden')).toBeVisible();
 await main.getByRole('button',{name:'My space',exact:true}).click();
 await page.getByRole('tablist',{name:'My space views'}).getByRole('tab',{name:'Ritual studio'}).click();
 await expect(page.locator('.studio-grid')).toBeVisible();
 await page.goBack();
 await expect(page.locator('.settings-grid')).toBeVisible();
});

test('yearly systems and vision notes share data across views',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-08T12:00:00'));
 await page.goto('/my-wellness/#year-goals',{waitUntil:'domcontentloaded'});
 await page.getByText('My original vision collage',{exact:true}).click();
 const board=page.locator('.vision-art-wrap');
 await expect(board.locator('.vision-hotspot')).toHaveCount(11);
 const coding=board.getByRole('button',{name:'Vision note: Coding & my career',exact:true});
 await coding.hover();
 await expect(page.getByRole('tooltip')).toContainText('0% of 2027');
 await coding.click();
 await page.getByLabel('Vision reminder').fill('Practice with patience. Build things I love.');
 await page.getByRole('button',{name:'Done',exact:true}).click();
 await page.reload();
 await page.getByText('My original vision collage',{exact:true}).click();
 await coding.hover();
 await expect(page.getByRole('tooltip')).toContainText('Practice with patience.');
 await page.getByRole('tablist',{name:'2027 goals views'}).getByRole('tab',{name:'Micro systems 2027'}).click();
 const health=page.locator('.annual-goal').filter({has:page.getByRole('heading',{name:'Strength & wellbeing',exact:true})});
 for(const action of ['Research racket classes','Make two calls']){
  await health.getByRole('button',{name:'Add micro-system',exact:true}).click();
  await page.getByLabel('Intention micro system action').fill(action);
  await page.getByLabel('Micro-system frequency').selectOption('once');
  await page.getByRole('button',{name:'Save micro-system',exact:true}).click();
  await page.getByRole('button',{name:'+ Log today',exact:true}).click();
  await page.getByRole('button',{name:'Close detail'}).click();
 }
 await expect(health).toContainText('2/2 planned actions · 100%');
 await page.getByRole('tablist',{name:'2027 goals views'}).getByRole('tab',{name:'Intentions & scrapbook'}).click();
 const card=page.getByRole('button',{name:'Explore Strength & wellbeing',exact:true});
 await expect(card.locator('.world-chapter-progress')).toHaveAttribute('data-progress','100');
 await card.click();
 await page.getByRole('button',{name:'Open Strength & wellbeing',exact:true}).click();
 await expect(page.getByRole('img',{name:'2027 micro-system jar 100 percent, 2 of 2 planned actions'})).toBeVisible();
});

test('illustrated map, shared micro-systems, and side quest tickets stay connected',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-08T12:00:00'));
 await page.goto('/my-wellness/#year-goals',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('button',{name:'Explore Financial literacy',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Explore Financial literacy',exact:true}).click();
 await page.getByLabel('Choose a reminder').selectOption('money.wallet');
 await page.getByLabel('My reminder for Spend with intention').fill('Save for experiences that matter.');
 await page.reload();
 await page.getByRole('button',{name:'Explore Financial literacy',exact:true}).click();
 await page.getByLabel('Choose a reminder').selectOption('money.wallet');
 await expect(page.getByLabel('My reminder for Spend with intention')).toHaveValue('Save for experiences that matter.');
 await page.getByRole('button',{name:'Open Financial literacy',exact:true}).click();
 await page.getByRole('button',{name:'Add micro-system',exact:true}).click();
 await page.getByLabel('Intention micro system action').fill('Plan a trip budget');
 await page.getByLabel('Micro-system frequency').selectOption('once');
 await page.getByRole('checkbox',{name:'Adventure & side quests',exact:true}).check();
 await page.getByRole('button',{name:'Save micro-system',exact:true}).click();
 await page.getByRole('button',{name:'+ Log today',exact:true}).click();
 await page.getByRole('button',{name:'Close detail'}).click();
 await expect(page.locator('.vision-year-summary')).toContainText('1/1 planned actions');
 await expect(page.getByRole('button',{name:'Explore Adventure & side quests',exact:true}).locator('.world-chapter-progress')).toHaveAttribute('data-progress','100');
 await page.getByRole('button',{name:'Explore Adventure & side quests',exact:true}).hover();
 await expect(page.locator('.intention-trails.desktop .shared')).toHaveCount(1);
 await page.getByRole('button',{name:'Draw a side quest',exact:true}).click();
 await page.getByRole('button',{name:'Keep ticket',exact:true}).click();
 await page.getByRole('button',{name:'Complete',exact:true}).click();
 await page.getByLabel('Memory',{exact:true}).fill('A lovely afternoon.');
 await expect(page.locator('.vision-year-summary')).toContainText('2/2 planned actions');
 await page.getByRole('button',{name:'Monthly scrapbook',exact:true}).click();
 await page.getByRole('button',{name:'Memories',exact:true}).click();
 await expect(page.getByText('A lovely afternoon.',{exact:true})).toBeVisible();
});
