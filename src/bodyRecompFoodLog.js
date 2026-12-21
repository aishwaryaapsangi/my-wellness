// Structured food journal: private browser state, no remote write or automatic calorie goals.
export const FOOD_OCCASIONS=['Breakfast','Morning snack','Lunch','Afternoon snack','Dinner','Evening snack','Drink / other'];
const trim=(v,max=500)=>typeof v==='string'?v.trim().slice(0,max):'';
export function normalizeFoodEntry(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Each meal must be an object.');
 const meal=trim(raw.meal,120);if(!meal)throw Error('A meal name is required.');
 const occasion=FOOD_OCCASIONS.includes(raw.occasion)?raw.occasion:'Drink / other';
 const ingredients=Array.isArray(raw.ingredients)?raw.ingredients.slice(0,50).map(x=>({item:trim(x?.item,120),brand:trim(x?.brand,120),amount:trim(x?.amount,100)})).filter(x=>x.item):[];
 return {meal,occasion,ingredients,proteinSource:trim(raw.proteinSource,160),notes:trim(raw.notes,1000)};
}
export function parseFoodImport(text,date){
 let data;try{data=JSON.parse(text)}catch{throw Error('Paste valid JSON from ChatGPT.');}
 if(!data||data.date!==date||!Array.isArray(data.meals)||data.meals.length<1||data.meals.length>30)throw Error('Use the selected date and 1–30 meals in the meals array.');
 return data.meals.map(normalizeFoodEntry);
}
export const blankFoodEntry=()=>({meal:'',occasion:'Breakfast',ingredients:[{item:'',brand:'',amount:''}],proteinSource:'',notes:''});
