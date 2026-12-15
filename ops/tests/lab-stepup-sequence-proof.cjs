'use strict';
const fs=require('node:fs');
const path=require('node:path');
function prove({review,frameSource,gesturesSource}){
 const assert=(cond,message)=>{if(!cond)throw Error(message);};
 const eq=(got,want,message)=>assert(JSON.stringify(got)===JSON.stringify(want),message+': '+JSON.stringify(got));
 const head=review.slice(review.indexOf('const stepUpPlayOrder'),review.indexOf('const futureCatalogue'));
 const start=review.indexOf('  if(v){\n   const toggles=document.createElement');
 const stop=review.indexOf('  }else{\n   const msg=',start);
 assert(start>=0&&stop>start&&head.includes("validFourPosePlay"),"cannot locate exact render");
 const render=review.slice(start,stop)+'}';
 function node(tag){
  return {tag,attrs:{},children:[],dataset:{},events:{},style:{setProperty(){}},isConnected:true,classList:{add(){},remove(){}},
  setAttribute(k,v){this.attrs[k]=String(v);},append(...nodes){this.children.push(...nodes);},
  querySelectorAll(k){if(k!=='button[value]')throw Error(k);return this.children.filter(n=>n.tag==='button'&&n.value!==undefined);},
  addEventListener(type,fn){this.events[type]=fn;},getClientRects(){return this.rects??[{width:375,height:720}];},setPointerCapture(){}};
 }
 const catalog=entry=>({...entry});
 function simulate(v,initial='left'){
  const document={hidden:false,createElement:node,createElementNS:(_,tag)=>node(tag)};
  const x={id:'stepup',images:[]};let timer,onTick,now=0;
  const detail=node('article');
  const setInterval=fn=>{timer=++now;onTick=fn;return timer;};
  const clearInterval=id=>{if(id===timer)onTick=undefined;};
  const fn=new Function('document','v','x','detail','setInterval','clearInterval','startPose','matchMedia',frameSource.replace('export function','function')+'\n'+gesturesSource.replace('export function','function')+'\n'+head+'\nlet pose=startPose,poseTimer;const state=()=>"ready";\n'+render);
  fn(document,v,x,detail,setInterval,clearInterval,initial,()=>({matches:false}));
  const [toggle,stage]=detail.children;const [frame]=stage.children;
  const buttons=()=>toggle.children.map(b=>b.textContent);
  const names=toggle.children.map(b=>b.value??b.textContent);
  const pick=name=>toggle.children[names.indexOf(name)].onclick();
  const loop=toggle.children[names.indexOf('Boucle')];const tick=()=>onTick?.();
  const key=name=>{let prevented=false; frame.events.keydown({target:frame,key:name,preventDefault(){prevented=true;}});return prevented;};
  const tap=()=>{ const e={isPrimary:true,button:0,pointerId:1,clientX:86,clientY:122};frame.events.pointerdown(e);frame.events.pointerup(e);};
  const svg=frame.children.find(c=>c.tag==='svg');
  const visible=()=>svg.children.filter(g=>g.attrs['data-exercise-pose']!==undefined&&g.attrs.display==='inline').map(h=>h.attrs['data-exercise-pose']);
  return {document,frame,loop,svg,names,buttons,pick,tick,key,tap,visible};
 }
 const v=catalog({file:'fixture-3-square-panels.webp',oppositeFile:'fixture-opposite-square.webp',width:2160,height:720,columns:3,centreSource:0,labels:['Départ au sol','Pied droit sur la marche','Debout sur la marche','Pied gauche sur la marche'],playSequence:[0,1,2,1,0,3,2,3]});
 const trial=simulate(v);
 eq(trial.buttons(),[...v.labels,'Comparer','Boucle'],'four named poses and compare/order controls');
 eq(trial.frame.dataset.pose,'left','initial starts on floor');eq(trial.visible(),['0'],'floor only');
 eq(trial.svg.attrs.viewBox,'0 0 720 720','native mobile section ratio');
 assert(trial.frame.attrs['aria-label'].includes('Entrée'),'assistive key hint');
 trial.pick('Boucle');const expected=[0,1,2,1,0,3,2,3];
 for(let i=0;i<17;i++){eq(trial.visible(),[String(expected[i%8])],'two whole loop cycles');trial.tick();}
 eq(trial.loop.attrs['aria-pressed'],'true','running aria');
 trial.document.hidden=true;let old=trial.frame.dataset.pose;trial.tick();eq(trial.frame.dataset.pose,old,'held while hidden');
 trial.document.hidden=false;trial.pick('both');eq(trial.loop.attrs['aria-pressed'],'false','comparison stops autoplay');
 eq(trial.visible(),['0','1','2','3'],'four panes compare');eq(trial.svg.attrs.viewBox,'0 0 2880 720','comparison source geometry');
 trial.pick('Boucle');eq(trial.visible(),['0'],'restart from floor despite compare');
 trial.frame.rects=[{width:667,height:375}];trial.tick();eq(trial.visible(),['1'],'rotation fixture continues with same frame');
 eq(trial.svg.attrs.viewBox,'0 0 720 720','rotation does not stretch native ratio');
 assert(trial.key('Enter'),'native gesture keyboard activation');eq(trial.visible(),['2'],'Enter advances and stops autoplay');
 eq(trial.loop.attrs['aria-pressed'],'false','keyboard stopped autoplay');trial.tick();eq(trial.visible(),['2'],'no delayed tick');
 assert(trial.key(' '),'Space advances');eq(trial.visible(),['1'],'keyboard follows ordered return from top');
 trial.tap();eq(trial.visible(),['0'],'tap follows ordered return to floor');trial.tap();eq(trial.visible(),['3'],'tap advances opposite foot');
 trial.pick('Boucle');trial.frame.rects=[];trial.tick();eq(trial.loop.attrs['aria-pressed'],'false','hidden layout cancels timer');
 const wrongs=[
  {playSequence:undefined},{playSequence:null},{playSequence:[]},{playSequence:[1,0,2,1,0,3,2,3]},
  {playSequence:[0,1,2,1,0,1,2,1]},{playSequence:[0,1,2,1,0,3,2,4]},
  {playSequence:[0,1,2,1,0,3,2,'3']},{playSequence:[0,1,2,,0,3,2,3]},{playSequence:[0,1,2,1,0,3,2,3,0]},
  {width:2161},{height:720.5},{columns:2},{file:'../other.webp'},{oppositeFile:'https://example.test/x.webp'},
  {oppositeFile:'fixture-3-square-panels.webp'},{centreFile:'centre.webp'},{sideAFile:'side-a.webp'},{lockBaseFrom:0.65},
  {centreSource:1},{labels:['Départ','A','T',' ']},{labels:['Départ','A','T','A']}
 ];
 for(const patch of wrongs)assert(!simulate({...v,...patch}).loop,'reject incorrect arm '+JSON.stringify(patch));
 const classic=[{file:'one.webp',columns:1,width:720,height:720},{file:'two.webp',columns:2,width:1440,height:720},{file:'three.webp',columns:3,width:2160,height:720}];
 for(let i=0;i<classic.length;i++){const f=simulate(classic[i]);eq(f.visible(),['0'],'classic initial');assert(!f.loop,'no classic looping button');f.tap();eq(f.visible(),[i?'1':'0'],'classic tap');}
 const bilateral=simulate({file:'existing.webp',columns:2,width:1440,height:720,centreSource:1,oppositeFile:'opposite.webp',labels:['A','Centre','B']});
 bilateral.pick('Boucle');for(const i of [1,0,1,2,1,0,1,2]){eq(bilateral.visible(),[String(i)],'classic bilateral loop');bilateral.tick();}
 const separate=simulate({file:'existing.webp',columns:2,width:1440,height:720,centreSource:0,oppositeFile:'opposite.webp',centreFile:'central.webp',labels:['Unused','A','B','Centre']});
 separate.pick('Boucle');for(const i of [3,1,3,2,3,1,3,2]){eq(separate.visible(),[String(i)],'classic separate centre');separate.tick();}
 const line=review.split('\n').find(row=>row.startsWith(" 'amethyst-f:stepup':"));
 const reuse=JSON.parse(line.slice(line.indexOf(":{")+1,-1));
 const vp=simulate(reuse,'');
 const keyOrder=['left','right','third','fourth'];
 eq(vp.visible(),['3'],'Vespera opens on floor');
 eq(vp.buttons(),[reuse.labels[3],reuse.labels[0],reuse.labels[1],reuse.labels[2],'Comparer','Boucle','Référence'],'Vespera manual controls start on floor');
 vp.pick('Boucle');for(let i=0;i<17;i++){eq(vp.visible(),[String(reuse.playSequence[i%8])],'two whole reused-image cycles');vp.tick();}
 vp.pick('both');eq(vp.svg.attrs.viewBox,'0 0 3072 768','comparison uses four full sides');
 const ordered=vp.svg.children.filter(g=>g.attrs['data-exercise-pose']!==undefined).map(g=>g.attrs.transform);
 eq(ordered,['translate(768 0)','translate(1536 0)','translate(2304 0)','translate(0 0)'],'compare actually orders floor,A,top,B');
 vp.pick('fourth');assert(vp.key('Enter'),'Vespera Enter');eq(vp.visible(),['0'],'Enter moves from floor to A');
 assert(vp.key(' '),'Vespera Space');eq(vp.visible(),['1'],'Space moves from A to top');
 vp.tap();eq(vp.visible(),['0'],'Vespera returns onto A');vp.tap();eq(vp.visible(),['3'],'Vespera returns to both feet on floor');
 for(const patch of [{centreFile:undefined},{centreFile:reuse.file},{centreSource:1},{playSequence:[3,0,1,0,3,2,2,1]}])
  assert(!simulate({...reuse,...patch},'').loop,'reject bad four-source reuse');
 return {mockedDOM:true,rejectedCases:wrongs.length+4,classicSingleTwoThree:true,classicBilateralAndSeparateCentre:true,fourPosesTwoLoops:true,keyboardTapHoldCompareRotateFixture:true,VesperaFloorFirstActualRegistry:true,physicalDevice:false,chromium:false};
}
const root=process.argv[2]||path.resolve(__dirname,'..','..','animation-lab','exercise-images');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
console.log(JSON.stringify(prove({review:read('review.js'),frameSource:read('pose-frame.js'),gesturesSource:read('review-gestures.js')}),null,2));
