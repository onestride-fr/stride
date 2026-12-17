'use strict';
/* Synthetic only. No person, location, copied profile, actual sport record or load. */
const work=[null,{context:'work-seated',daysPerWeek:5,minutes:420,effort:'easy'},
 {context:'work-standing',daysPerWeek:4,minutes:360,effort:'moderate'},
 {context:'work-physical',daysPerWeek:3,minutes:240,effort:'hard'}];
const commute=[null,{context:'walk',daysPerWeek:5,minutes:25,effort:'easy'},
 {context:'bike',daysPerWeek:4,minutes:35,effort:'moderate'},
 ...['off','low','medium','high'].map((assistance,i)=>({context:'ebike',daysPerWeek:i+2,minutes:20+i*10,effort:i<2?'moderate':'easy',assistance}))];
const sports=[
 {text:'',frequency:0,typicalMinutes:null,effort:null},
 {text:'Padel',frequency:1,typicalMinutes:90,effort:'moderate'},
 {text:'Course à pied et handball',frequency:3,typicalMinutes:50,effort:'hard'}];
const levels=['beginner','regular','advanced'],experience=['','new','returning','familiar'];
const rows=[];
for(const [wi,w] of work.entries())for(const [ti,t] of commute.entries())for(const [si,s] of sports.entries())
 for(const [ei,e] of experience.entries())for(const [li,l] of levels.entries()){
  const age=[17,18,29,42,66,74][(wi+ti+si+ei+li)%6];
  rows.push({id:'ch25-fiction-'+String(rows.length+1).padStart(3,'0'),age,level:l,experience:e,sports:s,
    context:{version:1,habits:{...(w?{work:w}:{}),...(t?{[t.context]:t}:{})}}});
 }
function path(id,config){
 const fixture=rows.find(x=>x.level===config.level&&x.experience===config.experience&&x.sports.frequency===config.sportFrequency&&
  (config.work===undefined||x.context.habits.work?.context===config.work)&&
  (config.assistance===undefined||x.context.habits.ebike?.assistance===config.assistance));
 if(!fixture)throw Error(id);
 return {...fixture,age:42,...config,id};
}
const native=[
 path('reg-new-no-sport',{level:'regular',experience:'new',sportFrequency:0,focus:'glutes',secondary:['upper'],freq:3,days:[1,3,5],lt:45}),
 path('reg-new-handball-running',{level:'regular',experience:'new',sportFrequency:3,focus:'glutes',secondary:['upper'],freq:3,days:[1,3,5],lt:45,work:'work-standing',assistance:'high'}),
 path('reg-familiar-handball-running',{level:'regular',experience:'familiar',sportFrequency:3,focus:'glutes',secondary:['upper'],freq:3,days:[1,3,5],lt:45,work:'work-physical',assistance:'off'}),
 path('beginner-padel-two',{level:'beginner',experience:'returning',sportFrequency:1,focus:'chest',secondary:['legs'],freq:2,days:[1,4],lt:35,age:66,work:'work-seated',assistance:'low'}),
 path('advanced-familiar-four',{level:'advanced',experience:'familiar',sportFrequency:0,focus:'strength',secondary:[],freq:4,days:[1,2,4,6],lt:50,age:29}),
 path('regular-missing-equipment',{level:'regular',experience:'',sportFrequency:0,focus:'back',secondary:['chest'],freq:2,days:[1,4],lt:25,age:18,missingBack:true})
];
native.splice(0,native.length,
 path('senior-returning-five',{level:'regular',experience:'returning',sportFrequency:0,focus:'glutes',secondary:['upper'],freq:5,days:[1,2,3,5,6],lt:45,age:68}),
 path('athlete-novice-six',{level:'regular',experience:'new',sportFrequency:3,focus:'glutes',secondary:['upper'],freq:6,days:[1,2,3,4,5,6],lt:45,age:39}),
 path('athlete-familiar-six',{level:'regular',experience:'familiar',sportFrequency:3,focus:'glutes',secondary:['upper'],freq:6,days:[1,2,3,4,5,6],lt:45,age:39}),
 path('limited-five',{level:'advanced',experience:'familiar',sportFrequency:0,focus:'back',secondary:['chest'],freq:5,days:[1,2,3,5,6],lt:30,age:49,missingBack:true})
);
native.push(path('advanced-four-interruption',{level:'advanced',experience:'familiar',sportFrequency:0,focus:'glutes',secondary:['upper'],freq:4,days:[1,2,4,6],lt:45,age:45}));
native.push(path('regular-two-next-cycle',{level:'regular',experience:'familiar',sportFrequency:0,focus:'chest',secondary:['legs'],freq:2,days:[1,4],lt:35,age:52}));
module.exports={rows,native};
if(require.main===module)process.stdout.write(JSON.stringify({rows,native}));
