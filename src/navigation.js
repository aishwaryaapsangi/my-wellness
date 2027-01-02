export const ROUTES = {
  today: {page:'today',homeTab:'daily',section:'today',hash:''},
  year2027: {page:'today',homeTab:'goals',section:'today',hash:'#year-goals'},
  mind2027: {page:'today',homeTab:'micro',section:'today',hash:'#mind-systems'},
  calendar: {page:'calendar',homeTab:'daily',section:'today',hash:'#calendar'},
  social: {page:'social',homeTab:'daily',section:'social',hash:'#side-gigs'},
  wellness: {page:'wellness',homeTab:'daily',section:'wellness',hash:'#wellness'},
  recomp: {page:'recomp',homeTab:'daily',section:'wellness',hash:'#body-recomp'},
  money: {page:'money',homeTab:'daily',section:'money',hash:'#money-garden'},
  swe: {page:'swe',homeTab:'daily',section:'swe',hash:'#google-swe'},
  about: {page:'about',homeTab:'daily',section:'about',hash:'#my-space'},
  studio: {page:'studio',homeTab:'daily',section:'about',hash:'#ritual-studio'},
};
export const routeForHash = hash => Object.values(ROUTES).find(r=>r.hash===hash)||ROUTES.today;
export const routeForView = (page,homeTab) => page==='today'?(homeTab==='goals'?ROUTES.year2027:homeTab==='micro'?ROUTES.mind2027:ROUTES.today):ROUTES[page]||ROUTES.today;
export const MAIN_SECTIONS = [
  ['today','My day'],['social','A year of side gigs'],['wellness','Wellness log'],['money','Money Garden ✿'],['swe','SWE Glow-Up ✧'],['about','My space']
];
export const DAY_VIEWS = [['today','Daily garden'],['year2027','My 2027 goals'],['calendar','Calendar']];
export const GOAL_VIEWS = [['year2027','Intentions & scrapbook'],['mind2027','Micro systems 2027']];
export const WELLNESS_VIEWS = [['wellness','Wellness log'],['recomp','Body Recomp']];
export const SPACE_VIEWS = [['about','My space & backups'],['studio','Ritual studio']];
