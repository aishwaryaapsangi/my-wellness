// Bloom strength reset, December 2026. Old logs remain archived in browser state.
export const RECOMP_START='2026-12-21';
export const RECOMP_WEEKS=12;
export const RECOMP_LENGTH=RECOMP_WEEKS*7;
const DAY_MS=86400000;
const utcDay=key=>Date.parse(key+'T12:00:00Z');
const dateAt=i=>new Date(utcDay(RECOMP_START)+DAY_MS*i).toISOString().slice(0,10);
export const RECOMP_END=dateAt(RECOMP_LENGTH-1);
export const RECOMP_BASELINE=RECOMP_START;
export const RECOMP_REVIEWS=[RECOMP_START,...Array.from({length:RECOMP_WEEKS},(_,i)=>dateAt(i*7+6))];
export const WEEK_FOCUS=[
  "Calibrate; holiday travel is flexible",
  "Build a reliable gym and meal routine",
  "Improve controlled repetitions",
  "Review strength and recovery",
  "Small increments only when ready",
  "Repeat and recover",
  "Build confidence and technique",
  "Review the last four weeks",
  "Keep the routine sustainable",
  "Refine exercise setup",
  "Repeat comfortable working loads",
  "Reflect on strength, energy and habits"
];
export const WEEKLY_SPLIT=['Recovery walk','Lower A','Recovery walk','Upper A + Core','Recovery walk','Lower B','Upper B + Core'];
export const RECOMP_EXERCISES=[
  {
    "id": "bloom26-split-squat",
    "session": "Lower A",
    "name": "Supported Bulgarian split squat",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 0,
    "unit": "lb added",
    "cue": "Bodyweight first; stable support, reps per leg. Add weight only once balance and technique are comfortable.",
    "manualLoad": true
  },
  {
    "id": "bloom26-rdl",
    "session": "Lower A",
    "name": "Dumbbell Romanian deadlift",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb per dumbbell",
    "cue": "Trial 10 lb each, or lighter. Hinge at hips, no large machine required."
  },
  {
    "id": "bloom26-leg-press",
    "session": "Lower A",
    "name": "Leg press (machine)",
    "sets": 3,
    "low": 8,
    "high": 12,
    "startingWeight": 60,
    "unit": "lb machine setting",
    "cue": "Your reported max ~80 lb; trial 60 lb. Record the same machine/sled and stop before your lower back rounds."
  },
  {
    "id": "bloom26-leg-curl",
    "session": "Lower A",
    "name": "Seated or lying leg curl",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": 15,
    "unit": "lb machine setting",
    "cue": "Trial 15–20 lb, based on your reported ~20 lb. Use the same curl machine each time."
  },
  {
    "id": "bloom26-hip-abduction",
    "session": "Lower A",
    "name": "Hip abduction (machine)",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": 90,
    "unit": "lb stack setting",
    "cue": "Reported 100–110 lb capability; trial 90 lb. Keep your torso steady."
  },
  {
    "id": "bloom26-calf-raise",
    "session": "Lower A",
    "name": "Calf raise (machine)",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": null,
    "unit": "lb machine setting",
    "cue": "Calibrate at the gym: choose the lightest useful setting, controlled movement and no bouncing."
  },
  {
    "id": "bloom26-dumbbell-bench",
    "session": "Upper A + Core",
    "name": "Dumbbell bench press",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 7,
    "unit": "lb per dumbbell",
    "cue": "Trial 7 lb each, stable bench; keep wrists neutral."
  },
  {
    "id": "bloom26-supported-row",
    "session": "Upper A + Core",
    "name": "Chest-supported dumbbell row",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb per dumbbell",
    "cue": "Trial 10 lb each. Pull with control and no jerking."
  },
  {
    "id": "bloom26-shoulder",
    "session": "Upper A + Core",
    "name": "Dumbbell shoulder press",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 7,
    "unit": "lb per dumbbell",
    "cue": "Trial 7 lb per hand, ribs steady."
  },
  {
    "id": "bloom26-bicep-curl",
    "session": "Upper A + Core",
    "name": "Dumbbell biceps curl",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb per dumbbell",
    "cue": "Reported working baseline 10 lb per hand. No swinging.",
    "reported": true
  },
  {
    "id": "bloom26-chair",
    "session": "Upper A + Core",
    "name": "Captain’s chair leg / knee raise",
    "sets": 3,
    "low": 8,
    "high": 12,
    "startingWeight": 3,
    "unit": "lb securely attached",
    "cue": "Reported +3 lb × 8 × 3. Use securely attached ankle resistance only; otherwise bodyweight. No swinging.",
    "reported": true,
    "manualLoad": true
  },
  {
    "id": "bloom26-twist",
    "session": "Upper A + Core",
    "name": "Weighted Russian twist",
    "sets": 2,
    "low": 12,
    "high": 20,
    "startingWeight": 10,
    "unit": "lb total",
    "cue": "Reported 20 lb × 30 × 3; use shorter, controlled sets and trial 10 lb or bodyweight. Count total touches; skip if uncomfortable.",
    "manualLoad": true
  },
  {
    "id": "bloom26-thrust",
    "session": "Lower B",
    "name": "Dumbbell hip thrust",
    "sets": 3,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb single dumbbell total",
    "cue": "Trial 10 lb across hips or bodyweight floor bridge until comfortable; stable bench."
  },
  {
    "id": "bloom26-sumo",
    "session": "Lower B",
    "name": "Sumo squat (dumbbell)",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb single dumbbell total",
    "cue": "Trial 10 lb on a stable floor. Use only purpose-built secure platforms, not loose stacked plates."
  },
  {
    "id": "bloom26-leg-press",
    "session": "Lower B",
    "name": "Leg press (machine)",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 60,
    "unit": "lb machine setting",
    "cue": "Your reported max ~80 lb; trial 60 lb. Record the same machine/sled and stop before your lower back rounds."
  },
  {
    "id": "bloom26-leg-curl",
    "session": "Lower B",
    "name": "Seated or lying leg curl",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": 15,
    "unit": "lb machine setting",
    "cue": "Trial 15–20 lb, based on your reported ~20 lb. Use the same curl machine each time."
  },
  {
    "id": "bloom26-hip-abduction",
    "session": "Lower B",
    "name": "Hip abduction (machine)",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": 90,
    "unit": "lb stack setting",
    "cue": "Reported 100–110 lb capability; trial 90 lb. Keep your torso steady."
  },
  {
    "id": "bloom26-calf-raise",
    "session": "Lower B",
    "name": "Calf raise (machine)",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": null,
    "unit": "lb machine setting",
    "cue": "Calibrate at the gym: choose the lightest useful setting, controlled movement and no bouncing."
  },
  {
    "id": "bloom26-dumbbell-bench",
    "session": "Upper B + Core",
    "name": "Dumbbell bench press",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 7,
    "unit": "lb per dumbbell",
    "cue": "Trial 7 lb each, stable bench; keep wrists neutral."
  },
  {
    "id": "bloom26-supported-row",
    "session": "Upper B + Core",
    "name": "Chest-supported dumbbell row",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 10,
    "unit": "lb per dumbbell",
    "cue": "Trial 10 lb each. Pull with control and no jerking."
  },
  {
    "id": "bloom26-lateral",
    "session": "Upper B + Core",
    "name": "Dumbbell lateral raise",
    "sets": 2,
    "low": 10,
    "high": 15,
    "startingWeight": 5,
    "unit": "lb per dumbbell",
    "cue": "Trial 5 lb; 7 only when controlled, without shrugging."
  },
  {
    "id": "bloom26-triceps",
    "session": "Upper B + Core",
    "name": "Two-hand dumbbell triceps extension",
    "sets": 2,
    "low": 10,
    "high": 12,
    "startingWeight": 7,
    "unit": "lb single dumbbell total",
    "cue": "Trial 7 lb held with both hands, choose lighter if needed."
  },
  {
    "id": "bloom26-rotary",
    "session": "Upper B + Core",
    "name": "Rotary torso machine",
    "sets": 2,
    "low": 10,
    "high": 12,
    "startingWeight": 50,
    "unit": "lb machine setting",
    "cue": "Reported 50/60/70 lb; trial 50 lb. Reps per side, smooth comfortable range.",
    "manualLoad": true
  },
  {
    "id": "bloom26-deadbug",
    "session": "Upper B + Core",
    "name": "Alternating leg lowers / dead bug",
    "sets": 2,
    "low": 8,
    "high": 12,
    "startingWeight": 0,
    "unit": "lb added",
    "cue": "Previous overhead 20 lb variation reported; start unweighted to confirm form. Reps per side.",
    "manualLoad": true
  },
  {
    "id": "bloom26-plank",
    "session": "Upper B + Core",
    "name": "Forearm plank",
    "sets": 2,
    "low": 30,
    "high": 60,
    "startingWeight": 0,
    "unit": "lb added",
    "cue": "Reported 60-sec hold. Start around 40 seconds, breathe steadily; shorten if alignment changes.",
    "metric": "seconds",
    "initialReps": 40,
    "manualLoad": true
  }
];
export const RECOMP_RECIPES=[
  {
    "id": "blueberry-overnight-oats",
    "name": "Blueberry overnight oats",
    "type": "Breakfast",
    "yield": "1 serving",
    "ingredients": "1/2 cup oats; 3/4 cup fortified soy milk; 1/2 cup high-protein soy or Greek yogurt; 1 tbsp chia; 1/2 cup berries; cinnamon",
    "instructions": "Stir, refrigerate overnight. Add berries on eating day.",
    "adjustments": "0 added oil; optional egg or extra yogurt for protein",
    "nutrients": "Oats, fiber, protein, calcium if fortified"
  },
  {
    "id": "spinach-eggs-on-sourdough",
    "name": "Spinach eggs on sourdough",
    "type": "Breakfast",
    "yield": "1 serving",
    "ingredients": "2 eggs; 1 cup spinach; 1/2 cup mushrooms; 2 slices sourdough; 1 tsp olive oil or nonstick spray",
    "instructions": "Sauté mushrooms/spinach, scramble eggs, serve over toast.",
    "adjustments": "Use measured oil; add fruit",
    "nutrients": "Egg protein, choline, iron; greens"
  },
  {
    "id": "mango-berry-chia-pudding",
    "name": "Mango-berry chia pudding",
    "type": "Breakfast",
    "yield": "1 serving",
    "ingredients": "2 tbsp chia; 3/4 cup fortified soy milk; 1/2 cup soy or Greek yogurt; 1/2 cup fruit",
    "instructions": "Mix chia with milk, chill 4h/overnight, top with yogurt and fruit.",
    "adjustments": "Start with 1 tbsp chia if gas-prone; hydrate",
    "nutrients": "Fiber; omega-3 ALA; calcium if fortified"
  },
  {
    "id": "cottage-cheese-berry-smoothie",
    "name": "Cottage cheese berry smoothie",
    "type": "Snack / Breakfast",
    "yield": "1 serving",
    "ingredients": "1/2 cup cottage cheese OR 150g silken tofu; 1/2 cup soy yogurt; 1 banana; 1/2 cup berries; water/soy milk",
    "instructions": "Blend and serve; add toast if breakfast.",
    "adjustments": "If dairy causes symptoms use silken tofu and soy yogurt",
    "nutrients": "Protein, fruit, potassium"
  },
  {
    "id": "veggie-moong-dal-khichdi",
    "name": "Veggie moong-dal khichdi",
    "type": "Lunch",
    "yield": "2 servings",
    "ingredients": "1/2 cup dry moong dal; 1/2 cup dry rice; 2–3 cups spinach/carrot/peas; 1 tsp oil; ginger, cumin, turmeric",
    "instructions": "Rinse dal/rice; sauté spices briefly, add vegetables and water; simmer until soft.",
    "adjustments": "Top each bowl with tofu or an egg if desired",
    "nutrients": "Legumes, whole-food carbs, greens"
  },
  {
    "id": "rajma-rice-bowl",
    "name": "Rajma rice bowl",
    "type": "Lunch",
    "yield": "2 servings",
    "ingredients": "1.5 cups cooked kidney beans; 1 cup cooked brown rice; 2 cups spinach/bell pepper; crushed tomatoes; spices; 1 tsp oil",
    "instructions": "Warm beans with tomatoes/spices; serve with rice and sautéed greens.",
    "adjustments": "Use canned low-sodium beans and rinse well; try smaller portions if gas-prone",
    "nutrients": "Beans, fiber, iron; tomato vitamin C"
  },
  {
    "id": "chickpea-feta-spinach-wrap",
    "name": "Chickpea feta spinach wrap",
    "type": "Lunch",
    "yield": "1 serving",
    "ingredients": "3/4 cup chickpeas; big handful spinach; 1 small wrap; cucumber; lemon; 1–2 tbsp feta OR tofu",
    "instructions": "Mash chickpeas with lemon and spices; wrap with vegetables.",
    "adjustments": "Feta optional; add hummus or tofu for protein",
    "nutrients": "Legumes, vegetables, calcium option"
  },
  {
    "id": "lemony-lentil-soup",
    "name": "Lemony lentil soup",
    "type": "Lunch",
    "yield": "3 servings",
    "ingredients": "1 cup dry red lentils; carrot; spinach; celery; broth; lemon; cumin; optional tofu cubes",
    "instructions": "Simmer lentils and vegetables 20–25 min; finish with lemon and spinach.",
    "adjustments": "Freezes well; have toast alongside if hungry",
    "nutrients": "Fiber, folate, iron, vegetables"
  },
  {
    "id": "ginger-tofu-stir-fry",
    "name": "Ginger tofu stir fry",
    "type": "Dinner",
    "yield": "2 servings",
    "ingredients": "300g firm tofu; 3 cups broccoli/bell pepper/carrot; ginger; garlic; soy sauce; 1–2 tsp sesame/olive oil; cooked rice",
    "instructions": "Brown tofu in nonstick pan; add vegetables and splash of water; season and serve with rice.",
    "adjustments": "Choose lower-sodium soy sauce; add citrus",
    "nutrients": "Soy protein, vegetables, grain"
  },
  {
    "id": "egg-spinach-dosa",
    "name": "Egg-spinach dosa",
    "type": "Dinner",
    "yield": "1 serving",
    "ingredients": "1–2 medium dosas; 1–2 eggs; spinach; chopped onion; tomato chutney; 1 tsp oil total",
    "instructions": "Cook dosas on nonstick pan with a small amount of oil; add egg and spinach.",
    "adjustments": "Oil can be measured rather than eliminated",
    "nutrients": "Egg protein, fermented batter, greens"
  },
  {
    "id": "roasted-vegetables-chickpeas",
    "name": "Roasted vegetables + chickpeas",
    "type": "Dinner",
    "yield": "2 servings",
    "ingredients": "1 can chickpeas rinsed; 3 cups cauliflower/carrots/sweet potato; 2 tsp oil; smoked paprika; lemon; tofu optional",
    "instructions": "Toss and roast about 25–35 min at 425°F until tender; add lemon.",
    "adjustments": "Add tofu or yogurt dip for extra protein",
    "nutrients": "Colorful vegetables, legumes"
  },
  {
    "id": "tofu-fajita-bowl",
    "name": "Tofu fajita bowl",
    "type": "Dinner",
    "yield": "2 servings",
    "ingredients": "300g tofu; bell peppers; onions; 1 cup cooked brown rice; lettuce; salsa; avocado optional; 1–2 tsp oil",
    "instructions": "Roast peppers and tofu with cumin/chili; serve over rice, greens and salsa.",
    "adjustments": "Add avocado if desired; fats needn't be avoided",
    "nutrients": "Protein, grain, fiber"
  },
  {
    "id": "miso-ginger-tofu-noodle-soup",
    "name": "Miso-ginger tofu noodle soup",
    "type": "Lunch / Dinner",
    "yield": "2 servings",
    "ingredients": "250g tofu; 2 portions noodles; bok choy/spinach; mushrooms; miso; ginger; broth",
    "instructions": "Simmer vegetables and ginger; add noodles and tofu; stir miso in off heat.",
    "adjustments": "Miso can be salty; portion to taste",
    "nutrients": "Protein, fluids, vegetables"
  },
  {
    "id": "chickpea-pasta-primavera",
    "name": "Chickpea pasta primavera",
    "type": "Dinner",
    "yield": "2 servings",
    "ingredients": "4 oz dry chickpea pasta; 2 cups spinach/broccoli/tomato; lemon; garlic; 1–2 tsp oil; 100g tofu optional",
    "instructions": "Cook pasta; sauté vegetables lightly; toss with pasta water, garlic and lemon.",
    "adjustments": "Use parmesan or feta only if tolerated",
    "nutrients": "Legume protein, vegetables, whole-food ingredients"
  }
];
export const RECOMP_GROCERIES=[
  {
    "category": "Protein",
    "items": "Firm tofu 3–4 blocks; eggs 6–12; legumes 2–3 cans plus dry lentils; fortified soy milk; yogurt optional",
    "prep": "Rinse canned beans; prep tofu and lentils",
    "note": "Choose portions based on hunger, not a fixed calorie goal"
  },
  {
    "category": "Greens",
    "items": "Spinach 2 bags; kale or bok choy 1 bunch",
    "prep": "Fresh or frozen",
    "note": "Serve greens with at least one meal every day"
  },
  {
    "category": "Vegetables",
    "items": "Broccoli, bell peppers, carrots, cauliflower, zucchini, mushrooms, cucumbers",
    "prep": "Season with herbs, citrus, spices",
    "note": "Roast 2 trays, use about 1–2 tsp oil if desired"
  },
  {
    "category": "Grains",
    "items": "Oats, rice, sourdough, wraps, potatoes, pasta",
    "prep": "No need to remove carbs",
    "note": "Cook rice; refrigerate promptly"
  },
  {
    "category": "Fruit",
    "items": "Bananas, berries, apples, citrus",
    "prep": "Frozen berries can be economical",
    "note": "Add to pudding, smoothies and snacks"
  },
  {
    "category": "Flavor",
    "items": "Ginger, garlic, lemon, cilantro, cumin, chili, turmeric, miso, tomatoes",
    "prep": "Use salsa, lemon and herbs",
    "note": "Pre-mix one sauce per week"
  },
  {
    "category": "Healthy fats",
    "items": "Chia, olive oil, nuts and seeds",
    "prep": "Fats aren't bad, even if oil preference is low",
    "note": "Use sensible portions; no ban"
  },
  {
    "category": "Sunday",
    "items": "45–75 minutes total",
    "prep": "Cook grain, protein and 2–3 days of vegetables",
    "note": "Freeze extra cooked food"
  },
  {
    "category": "Wednesday",
    "items": "20–30 minutes total",
    "prep": "Top up fresh greens and protein",
    "note": "Adjust recipes to taste"
  }
];

export const dayIndex=key=>Math.round((utcDay(key)-utcDay(RECOMP_START))/DAY_MS);
export function buildRecompDay(key){
 const i=dayIndex(key);if(!Number.isFinite(i)||i<0||i>=RECOMP_LENGTH)return null;
 const week=Math.floor(i/7)+1, session=WEEKLY_SPLIT[i%7];
 const lifting=session!=='Recovery walk';
 const travel=key>='2026-12-23'&&key<='2026-12-27';
 const note=travel?'Holiday travel: this is a flexible plan; skip or shorten sessions as needed. No catch-up workouts.':lifting?'Log actual sets, technique and recovery.':'Company park walk or a true rest day.';
 return {date:key,week,session,breakfast:'Eggs and toast, oats or yogurt',lunch:'Indian meal with a protein source',dinner:'Balanced home-cooked meal',snack:'Fruit and yogurt or smoothie',cardio:'Optional comfortable walk; no required cardio finish',note,focus:WEEK_FOCUS[week-1],prep: lifting?'Pack a snack and gym clothes; eat after training.':'Take a company park walk if it feels good; no gym needed.'};
}
export function allRecompDays(){return Array.from({length:RECOMP_LENGTH},(_,i)=>buildRecompDay(dateAt(i)));}
export function exercisesForSession(session){return RECOMP_EXERCISES.filter(x=>x.session===session);}
