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

 const line=review.split("\n").find(row=>row.startsWith(" 'sapphire-f:reverse-lunge':"));
 const v=JSON.parse(line.slice(line.indexOf(":{")+1,-1));
 const q=simulate(v,"");
 eq(q.frame.dataset.pose,"left","neutral center is default");
 eq(q.buttons(),["Centre","Côté A","Côté B","Comparer","Boucle","Référence"],"exact labels");
 q.pick("Boucle");
 const order=[];for(let i=0;i<9;i++){order.push(q.frame.dataset.pose);q.tick();}
 eq(order,["left","right","left","third","left","right","left","third","left"],"auto center inserted and repeated");
 q.pick("both");
 const comparison=q.svg.children.filter(g=>g.attrs["data-exercise-pose"]!==undefined).map(g=>g.attrs.transform);
 eq(comparison,["translate(768 0)","translate(0 0)","translate(1536 0)"],"comparison places center spatially between sides");
 for(const bad of [[1,1,2],[0,2],["1",0,2],[0,1,4],[0,1,2,3],0,undefined]){
  const fallback=simulate({...v,compareOrder:bad},"");fallback.pick("both");
  eq(fallback.svg.children.filter(g=>g.attrs["data-exercise-pose"]!==undefined).map(g=>g.attrs.transform),["translate(0 0)","translate(768 0)","translate(1536 0)"],"invalid order falls back to original");
 }
 const classicRow=review.split("\n").find(row=>row.startsWith(" 'amethyst-f:stepup':"));
 const ves=simulate(JSON.parse(classicRow.slice(classicRow.indexOf(":{")+1,-1)),"");eq(ves.frame.dataset.pose,"fourth","Vespera floor default remains");
 ves.pick("both");eq(ves.svg.children.filter(g=>g.attrs["data-exercise-pose"]!==undefined).map(g=>g.attrs.transform),["translate(768 0)","translate(1536 0)","translate(2304 0)","translate(0 0)"],"Vespera compare floor-first remains");
 assert(v.rev===3&&v.file==="sapphire-f-reverse-lunge-r1.webp"&&v.oppositeFile==="sapphire-f-reverse-lunge-opposite-r2.webp","old artwork byte references unchanged");
 q.pick("right");q.tap();eq(q.frame.dataset.pose,"left","tap returns A to center");
 q.tap();eq(q.frame.dataset.pose,"third","tap advances after center to B");
 q.pick("third");q.key("Enter");eq(q.frame.dataset.pose,"left","Enter returns B to center");
 q.pick("right");q.pick("third");eq(q.frame.dataset.pose,"third","explicit selection B jumps (expected normal manual selection)");
 return {mockedDOM:true,version:"1.92.291",candidate:true,rejectMalformedOrder:7,entry:"Azura reverse-lunge",defaultPose:"center",order,comparison,controls:q.buttons(),nativeChromium:false};
}
const root=process.argv[2]||path.resolve(__dirname,'..','..','animation-lab','exercise-images');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
console.log(JSON.stringify(prove({review:read('review.js'),frameSource:read('pose-frame.js'),gesturesSource:read('review-gestures.js')}),null,2));
