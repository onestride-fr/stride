/* Canonical, reviewed Lab poses frozen in a versioned Démo pack.
   Home, profile preview and explorer resolve through the same map. */
window.strideAvatarRoster=(()=>{
 'use strict';
 const base='./avatar-pack/v1/';
 const webp=(stem)=>base+stem+'.webp';
 const stages=(dir,name=i=>'f'+i)=>Array.from({length:12},(_,i)=>webp(dir+'/'+name(i)));
 const effects=(dir,skin='normal')=>({frames:stages(dir),type:skin,dragon:[webp(dir+'/dragon')]});
 const m='monochrome/',blackM=m+'obsidienne-homme',blackF=m+'obsidienne-femme/rework';
 const whiteM=m+'opale-homme/perle',whiteF=m+'opale-femme/perle',blueF='saphir-pilot';
 const male=[webp(blackM+'/emeraude-dragon-100'),webp(blackM+'/dragon-neck')];
 const female=[webp(blackF+'/amethyste-dragon'),webp(blackF+'/amethyste-neck')];
 function prism(sex){
  const dir=m+'spectrolite-'+sex;
  const still=i=>(i<=5?'repos-':i===11&&sex==='femme'?'focus-':i>=9?'ultime-':'')+'f'+i;
  return {frames:stages(dir,still),type:'spectral-'+sex,dragon:['dragon.svg','collier.svg'].map(x=>base+dir+'/'+x)};
 }
 const byAvatar={
  green:{female:effects('emeraude-femme-pilot')},
  purple:{male:effects('amethyste-homme-pilot'),female:{type:'amethyst',dragon:[webp('amethyste-aura-v2')]}},
  blue:{male:{type:'sapphire-male',dragon:[webp(blueF+'/male-emeraude-scale')]},female:{frames:stages(blueF),type:'sapphire-female',dragon:[webp(blueF+'/clean'),webp(blueF+'/lit')]}},
  pink:{male:effects('quartz-homme-pilot'),female:effects('quartz-femme-pilot')},
  yellow:{male:effects('or-pilot/male'),female:effects('or-pilot/female')},
  orange:{male:effects('ambre-pilot/male','amber-male'),female:effects('ambre-pilot/female')},
  red:{female:effects('rubis-femme-pilot','ruby-female'),male:{type:'ruby-male'}},
  obsidienne:{
   male:{frames:stages(blackM,i=>(i>=8?'impact-':'')+'f'+i),type:'obsidian-male',dragon:male},
   female:{frames:stages(blackF,i=>(i>=9?'impact-':'')+'f'+i),type:'obsidian-female',dragon:female},
  },
  opale:{
   male:{frames:stages(whiteM,i=>(i>=9?'blanc-':'')+'f'+i),type:'opal-male',dragon:male},
   female:{frames:stages(whiteF,i=>'nacre-f'+i),type:'opal-female',dragon:female},
  },
  spectrolite:{male:prism('homme'),female:prism('femme')},
 };
 const kind=(t,c)=>byAvatar[t]?.[c]||{};
 function frames(t,c,legacy){
  const k=kind(t,c);
  if(k.frames)return k.frames;
  if(k.type!=='ruby-male'||legacy.length!==4)return legacy;
  const r=n=>webp('rubis-pilot/'+String(n).padStart(2,'0'));
  return [legacy[0],r(8),r(17),r(25),legacy[1],r(44),r(56),legacy[2],r(75),r(83),r(92),legacy[3]];
 }
 const rubyStops=[0,8,17,25,100/3,44,56,200/3,75,83,92,100];
 const norm=p=>Math.max(0,Math.min(100,Number(p)||0));
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 function pose(t,c,list,value){
  const p=norm(value),type=kind(t,c).type;
  const level=p*(list.length-1)/100;
  let index=t==='green'&&c==='male'?Math.floor(level):Math.round(level);
  if(type==='ruby-male'&&list.length===12)index=rubyStops.reduce((k,s,i)=>Math.abs(s-p)<Math.abs(rubyStops[k]-p)?i:k,0);
  let src=list[index],tone='';
  if(type==='obsidian-female'&&level>=8){
   const half=Math.round(2*level)/2,early=Math.floor(half);
   if(half!==early&&early>=8&&early<=10)src=webp(blackF+'/impact-entre-'+early);
  }
  if(type==='sapphire-female'){
   const at=p<100?Math.min(99,Math.round(p)):100;
   if((at>=64&&at<=72)||(at>=91&&at<100))src=webp(blueF+'/p'+at);
  }
  if(index<9&&type?.startsWith('opal-'))tone=type;
  return {src,tone};
 }
 function overlays(t,c,value){
  const p=norm(value),{type,dragon}=kind(t,c);
  const a=[];
  if(dragon){
   const mono=type.startsWith('obsidian-')||type.startsWith('opal-');
   const spectral=type.startsWith('spectral-');
   const start=(mono||spectral)?77:80, rise=ease((p-start)/(100-start));
   if(type==='sapphire-female'){
    if(p>80&&p<100)a.push({src:dragon[0],mode:'sapphire-clean',opacity:ease((p-80)/10)},{src:dragon[1],mode:'sapphire-lit',opacity:rise});
   }else if(spectral&&rise){
    a.push({mode:type+'-focus',opacity:rise});
    a.push({src:dragon[1],mode:type+'-neck',opacity:.97*rise},{src:dragon[0],mode:type+'-dragon',opacity:.97*rise});
   }else if(mono&&rise){
    const opacity=rise*(type==='obsidian-male'?.92:.9);
    a.push({src:dragon[1],mode:type+'-neck',opacity},{src:dragon[0],mode:type+'-dragon',opacity});
   }else if(rise)a.push({src:dragon[0],mode:type,opacity:rise});
  }
  if(type==='obsidian-male'&&p>60){
   const power=Math.pow((p-60)/40,1.44);
   const spots=[[189.1,46.6],[189.1,46.1],[189.0,45.9],[189.1,45.5],[190.5,44.5]];
   const at=Math.max(0,p*11/100-7),i=Math.floor(at),j=Math.min(4,i+1),f=at-i;
   const x=spots[i][0]+(spots[j][0]-spots[i][0])*f,y=spots[i][1]+(spots[j][1]-spots[i][1])*f;
   a.push({mode:'obsidian-eye',opacity:power,x,y});
  }
  if(t==='spectrolite'&&p>88){
   const positions=c==='male'?[[168.3,44.1],[169.7,44.7]]:[[165.2,53.0],[165.8,51.7]];
   const [x,y]=positions[Math.round(p*11/100)===11?1:0];
   a.push({mode:c==='female'?'spectral-eye-femme':'spectral-eye-homme',opacity:ease((p-88)/12),x,y});
  }
  return a;
 }
 const warm=new Set();
 function preload(t,c,list){
  const id=t+':'+c;
  if(warm.has(id)||!navigator.onLine)return;
  warm.add(id);
  const urls=[...list,...(kind(t,c).dragon||[])];
  if(t==='obsidienne'&&c==='female')for(const i of [8,9,10])urls.push(webp(blackF+'/impact-entre-'+i));
  if(t==='blue'&&c==='female')for(const i of [...Array.from({length:9},(_,i)=>64+i),...Array.from({length:9},(_,i)=>91+i)])urls.push(webp(blueF+'/p'+i));
  const idle=window.requestIdleCallback||((fn)=>setTimeout(fn,100));
  idle(()=>{for(const src of new Set(urls.filter(u=>u.startsWith(base))))new Image().src=src;});
 }
 return {frames,pose,overlays,preload};
})();
