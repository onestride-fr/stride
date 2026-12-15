'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideVideoRotation\([\s\S]*?\n\}/)?.[0];assert(range);
const rotate=vm.runInNewContext(range+';strideVideoRotation',{
  d:{focus:'balanced'},strideSkiGoal:()=>false,strideRecentVideoSessions:history=>history||[],strideVideoLead:s=>s.lead,
  strideVideoPacePreference:()=> 'dynamic',strideVideoPace:()=> 'dynamic',strideVideoScore:()=>0
});
const full=(n,id='aa')=>({id,format:'full',seconds:n*60+0.0,kind:'strength',targets:['balanced'],warm:true,cool:true});
const block=(n,id='bb',kind='cardio')=>({id,format:'block',seconds:n*60+0.0,kind,discipline:kind,targets:['balanced']});
const p={focus:'balanced',secondary:[]};
const cases=[
 [[full(24),block(12)],30,'mixed','bb'],
 [[full(24)],30,'mixed',undefined],
 [[full(24),block(12)],30,'video','aa'],
 [[block(17)],30,'mixed','bb'],
 [[block(18)],30,'mixed',undefined],
 [[block(10)],20,'mixed',undefined],
 [[block(7)],20,'mixed','bb'],
 [[block(2)],15,'mixed','bb'],
 [[block(2.1)],15,'mixed',undefined],
 [[block(1,'xx','warm')],30,'mixed',undefined],
 [[block(1,'xx','cool')],30,'mixed',undefined],
 [[block(20)],25,'video',undefined],
 [[{...full(30),warm:false,cool:true}],30,'video',undefined],
 [[full(30)],30,'video','aa']
];
for(const [vs,minutes,mode,want] of cases){
 const before=JSON.stringify(vs),x=rotate(vs,p,'strength',minutes,mode,[]);
 assert.equal(x.lead?.id,want,[minutes,mode,before].join(' '));
 assert.equal(JSON.stringify(vs),before);
}
const x=rotate([block(10,'aa','strength'),block(8,'zz','coord')],p,'strength',30,'video',[]);
assert.equal(x.complements[0].id,'zz');
assert.equal(rotate([block(10,'aa','strength'),block(8,'zz','coord')],p,'strength',30,'mixed',[]).complements.length,0);
console.log('Coach Maison mixte : 16 cas de durée, formats, séparation des modes et catalogue inchangé.');
