const ns='http://www.w3.org/2000/svg';
function node(name,attrs={}){
 const el=document.createElementNS(ns,name);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
 return el;
}

// One square per pose on every card. Preserve the subject and equipment;
// extend only the outermost pixels of the existing background when needed.
export function makeExerciseFrames({src,width,height,count,lockBaseFrom,sideASrc,oppositeSrc,centreSrc,compareOrder}){
 const sourceWidth=width/count;
 const side=Math.max(sourceWidth,height),padX=(side-sourceWidth)/2,padY=(side-height)/2;
 const svg=node('svg',{'aria-hidden':'true',viewBox:`0 0 ${side} ${side}`});
 const defs=node('defs');
 for(const [kind,x1,y1,x2,y2] of [
  ['edge-left',0,0,1,0],['edge-right',1,0,0,0],
  ['edge-top',0,0,0,1],['edge-bottom',0,1,0,0],
 ]){
  const grad=node('linearGradient',{id:'stride-pose-'+kind,x1,y1,x2,y2});
  for(const [offset,opacity] of [[0,1],[.55,.79],[.87,.32],[1,0]])
   grad.append(node('stop',{offset,'stop-color':'#0a1612','stop-opacity':opacity}));
  defs.append(grad);
 }
 const floorLock=Number.isFinite(lockBaseFrom)&&lockBaseFrom>0&&lockBaseFrom<1;
 const floorY=height*lockBaseFrom;
 const blend=height*0.014;
 if(floorLock){
  const grad=node('linearGradient',{id:'stride-locked-floor-ramp',gradientUnits:'userSpaceOnUse',x1:0,y1:padY+floorY,x2:0,y2:padY+floorY+blend});
  grad.append(node('stop',{offset:0,'stop-color':'black'}),node('stop',{offset:1,'stop-color':'white'}));
  const mask=node('mask',{id:'stride-locked-floor',maskUnits:'userSpaceOnUse',x:0,y:0,width:side,height:side});
  mask.append(node('rect',{x:0,y:padY+floorY,width:side,height:height-floorY,fill:'url(#stride-locked-floor-ramp)'}));
  defs.append(grad,mask);
 }
 svg.append(defs);
 const panes=Array.from({length:count},(_,i)=>{
  const left=i*sourceWidth;
  const g=node('g',{'data-exercise-pose':i});
  if(i===1&&sideASrc){
   g.append(node('image',{href:sideASrc,width:side,height:side,'data-panel-part':'side-a'}));
   svg.append(g);return g;
  }
  const insert=(kind,box,viewBox)=>{
   const [x,y,w,h]=box;
   if(w<=0||h<=0)return;
   const boxEl=node('svg',{x,y,width:w,height:h,viewBox:viewBox.join(' '),
     'data-panel-part':kind,preserveAspectRatio:'none',overflow:'hidden'});
   boxEl.append(node('image',{href:src,x:0,y:0,width,height}));
   g.append(boxEl);
   if(kind.startsWith('edge-'))g.append(node('rect',{x,y,width:w,height:h,fill:`url(#stride-pose-${kind})`}));
   return boxEl;
  };
  if(padX){
   insert('edge-left',[0,0,padX,height],[left+1,0,1,height]);
   insert('edge-right',[padX+sourceWidth,0,padX,height],[left+sourceWidth-2,0,1,height]);
  }
  if(padY){
   insert('edge-top',[0,0,sourceWidth,padY],[left,1,sourceWidth,1]);
   insert('edge-bottom',[0,padY+height,sourceWidth,padY],[left,height-2,sourceWidth,1]);
  }
  insert('subject',[padX,padY,sourceWidth,height],[left,0,sourceWidth,height]);
  if(floorLock&&i>0){
   const locked=insert('locked-floor',[padX,padY+floorY,sourceWidth,height-floorY],[0,floorY,sourceWidth,height-floorY]);
   locked.setAttribute('mask','url(#stride-locked-floor)');
  }
  svg.append(g);return g;
 });
 for(const [kind,extra] of [['opposite',oppositeSrc],['centre',centreSrc]]){
  if(!extra)continue;
  const g=node('g',{'data-exercise-pose':panes.length});
  g.append(node('image',{href:extra,width:side,height:side,'data-panel-part':kind}));
  svg.append(g);panes.push(g);
 }
 const select=index=>{
  const all=index===null;
  svg.setAttribute('viewBox',`0 0 ${side*(all?panes.length:1)} ${side}`);
  panes.forEach((g,i)=>{
   g.setAttribute('display',all||i===index?'inline':'none');
   g.setAttribute('transform',`translate(${all?(compareOrder?.indexOf(i)??i)*side:0} 0)`);
  });
 };
 select(0);
 return {svg,select};
}
