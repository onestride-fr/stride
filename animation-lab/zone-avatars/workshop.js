import {mountSilhouetteReview,STORAGE_KEY} from './silhouette-review.js?v=1.92.63';
const roster=[['emerald','Émeraude'],['amethyst','Améthyste'],['sapphire','Saphir'],['rose','Quartz rose'],['gold','Or'],['amber','Ambre'],['ruby','Rubis'],['obsidian','Obsidienne'],['opal','Opale'],['spectrolite','Spectrolite']]
 .flatMap(([key,label])=>[['h','Homme'],['f','Femme']].map(([sex,name])=>[key+'-'+sex,label+' · '+name]));
const ready={
 'spectrolite-h':{crop:[244,547],color:'#c19af5',gradient:true,strength:[.77,.64],sample:['M56 238Q68 228 86 240Q94 254 91 276Q85 302 74 320Q65 331 57 322Q50 307 49 286Q45 265 56 238Z','M61 218Q80 210 101 222L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 218Z']},
 'spectrolite-f':{crop:[217,551],color:'#c19af5',gradient:true,strength:[.77,.64],sample:['M56 228Q69 220 86 234Q93 251 90 272Q85 296 75 318Q66 330 57 322Q50 307 49 286Q45 256 56 228Z','M61 218Q80 210 101 222L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 218Z']},
 'amber-f':{crop:[234,551],color:'#ef9d59',strength:[.77,.64],sample:['M56 228Q69 220 86 234Q93 251 90 272Q85 296 75 318Q66 330 57 322Q50 307 49 286Q45 256 56 228Z','M61 218Q80 207 101 219L101 245Q90 263 78 263Q63 261 59 248Q55 237 61 218Z']},
 'ruby-h':{crop:[231,561],color:'#ef777c',strength:[.77,.64],sample:['M55 247Q69 236 85 246Q93 259 90 279Q84 307 72 327Q65 337 56 329Q48 313 47 291Q45 266 55 247Z','M61 232Q80 221 101 232L101 254Q92 274 78 269Q63 266 59 255Q55 245 61 232Z']},
 'gold-h':{crop:[243,549],color:'#e4b75c',strength:[.77,.64],sample:['M56 238Q68 228 86 240Q94 254 91 276Q85 302 74 320Q65 331 57 322Q50 307 49 286Q45 265 56 238Z','M61 220Q80 210 101 222L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 220Z']},
 'rose-f':{crop:[232,557],color:'#ee8fbd',strength:[.77,.64],sample:['M56 228Q69 220 86 234Q93 251 90 272Q85 296 75 318Q66 330 57 322Q50 307 49 286Q45 256 56 228Z','M61 220Q80 210 101 222L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 220Z']},
 'amethyst-h':{crop:[243,547],color:'#c493f2',strength:[.80,.69],sample:['M55 233Q67 225 85 239Q93 251 91 275Q84 303 73 323Q65 335 57 325Q49 307 48 285Q45 261 55 233Z','M62 219Q80 210 101 221L101 245Q91 263 78 263Q63 260 59 249Q54 237 62 219Z']},
 'opal-f':{crop:[232,565],color:'#e4edf3',strength:[.74,.65],reviewRevision:4,sample:['M56 228Q69 220 86 234Q93 251 90 272Q85 296 75 318Q66 330 57 322Q50 307 49 286Q45 256 56 228Z','M61 218Q80 210 101 220L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 218Z']},
 'amber-h':{crop:[229,565],color:'#ef9d59',strength:[.77,.64],sample:['M56 247Q69 235 85 245Q94 259 91 282Q86 303 73 324Q65 335 57 329Q49 313 47 289Q45 265 56 247Z','M61 231Q80 219 101 231L101 253Q90 270 78 271Q64 269 59 258Q54 247 61 231Z']},
 'gold-f':{crop:[228,566],color:'#e4b75c',strength:[.77,.64],sample:['M56 228Q69 221 86 234Q95 250 90 273Q85 296 75 318Q66 330 57 322Q50 307 49 286Q45 256 56 228Z','M61 218Q80 207 101 219L101 245Q90 263 78 263Q63 261 59 248Q55 237 61 218Z']},
 'rose-h':{crop:[229,567],color:'#ee8fbd',strength:[.77,.64],sample:['M56 248Q67 234 86 244Q94 259 91 281Q86 303 73 326Q66 337 56 330Q49 312 48 290Q45 265 56 248Z','M61 230Q78 221 101 231L101 254Q92 271 80 273Q66 271 60 261Q55 250 61 230Z']},
 'sapphire-f':{crop:[221,572],color:'#63b9fa',strength:[1,.97],reviewRevision:3,sample:['M56 241Q69 231 87 243Q94 257 90 279Q84 303 73 322Q65 332 57 322Q50 306 48 285Q45 262 56 241Z','M61 220Q80 210 101 222L101 245Q91 263 78 261Q62 259 59 248Q55 237 61 220Z']},
 'obsidian-f':{crop:[235,561],color:'#909ca9',strength:[.80,.70],outline:'#b3bdc8',sample:['M56 234Q70 224 87 237Q95 252 92 275Q85 299 75 318Q66 329 58 322Q50 307 49 286Q45 260 56 234Z','M64 217Q81 207 101 218L101 245Q90 262 77 259Q61 257 59 246Q55 232 64 217Z']},
 'ruby-f':{crop:[225,567],color:'#ef777c',strength:[.77,.64],sample:['M56 228Q71 220 87 234Q94 248 89 270Q86 297 75 318Q66 330 58 321Q50 306 49 286Q45 254 56 228Z','M61 215Q79 203 101 216L101 245Q91 261 78 261Q62 259 59 248Q55 236 61 215Z']},
 'sapphire-h':{crop:[240,550],color:'#63b9fa',strength:[1,.97],reviewRevision:3,sample:['M56 239Q67 229 84 240Q94 252 92 273Q85 297 75 318Q66 328 57 322Q50 307 49 289Q45 265 56 239Z','M61 230Q80 222 101 231L101 251Q90 268 78 268Q63 266 59 256Q54 245 61 230Z']},
 'opal-h':{crop:[240,549],color:'#e4edf3',strength:[.66,.56],sample:['M53 248Q65 238 85 246Q96 256 90 284Q84 307 74 320Q65 329 57 321Q52 303 49 281Q46 262 53 248Z','M61 233Q79 224 101 233L101 254Q92 269 80 273Q66 274 61 264Q57 256 61 233Z']},
 'amethyst-f':{crop:[222,575],color:'#c493f2',strength:[1,.97],reviewRevision:4,sample:['M58 245Q71 234 88 243Q97 258 91 286Q85 309 73 328Q68 336 61 326Q53 308 52 285Q45 265 58 245Z','M60 220Q80 210 101 222L101 249Q87 267 65 253Q55 244 60 220Z']},
 'obsidian-h':{crop:[244,549],color:'#909ca9',strength:[.79,.68],outline:'#b3bdc8',sample:['M56 239Q67 225 83 234Q94 248 93 270Q86 297 75 318Q66 330 57 321Q49 303 49 277Q48 254 56 239Z','M63 226Q82 216 101 225L101 249Q87 264 65 253Q55 245 63 226Z']},
 'emerald-h':{crop:[245,547],color:'#81cf8d',strength:[.77,.64],sample:['M59 234Q69 229 81 239Q89 248 90 272Q85 296 75 318Q70 331 59 330Q53 312 51 292Q46 262 59 234Z','M63 218Q82 210 101 221L101 245Q88 259 65 250Q57 240 63 218Z']},
 'emerald-f':{crop:[233,554],color:'#81cf8d',strength:[1,.97],reviewRevision:4,sample:['M55 242Q71 234 89 248Q93 268 88 284Q79 309 68 324Q58 331 54 310L48 280Q46 260 55 242Z','M63 214Q82 205 100 217L100 247Q90 263 70 255Q55 248 63 214Z']}
};
let renderId=0;
function art(id,body,back){
 const offset=body.crop[back],mask='lab-zone-mask-'+(++renderId);
 const source='<image href="./zone-avatars/'+id+'.webp?v='+(body.reviewRevision||1)+'" x="-'+offset+'" width="1000" height="500"';
 const unlit=source+'/>';
 const image=source+(body.brightness?' style="filter:brightness('+body.brightness+')'+(body.contrast?' contrast('+body.contrast+')':'')+'"':'')+'/>';
 const color=body.gradient?'url(#'+mask+'-prism)':body.color;
 const grad=body.gradient?'<linearGradient id="'+mask+'-prism" x2="65%" y2="100%"><stop stop-color="#70d7f0"/><stop offset=".25" stop-color="#8cacf9"/><stop offset=".5" stop-color="#c19af5"/><stop offset=".75" stop-color="#e58cc4"/><stop offset="1" stop-color="#efb66d"/></linearGradient>':'';
 const d=body.sample[back],opacity=body.strength[back] ?? (back ? .60 : .74);
 const outline=body.outline?' stroke="'+body.outline+'" stroke-opacity=".68" stroke-width="2.2" stroke-linejoin="round"':'';
 const paint='<path d="'+d+'"/><path d="'+d+'" transform="translate(205 0) scale(-1 1)"/>';
 return '<svg viewBox="0 0 205 500" aria-hidden="true"><defs><mask id="'+mask+'" x="0" y="0" width="205" height="500" maskUnits="userSpaceOnUse" style="mask-type:alpha">'+unlit+'</mask>'+grad+'</defs>'+image+'<g mask="url(#'+mask+')" fill="'+color+'" fill-opacity="'+opacity+'"'+outline+'>'+paint+'</g></svg>';
}
export function getOverview(){
 let reviews={};try{reviews=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')||{}}catch{}
 const counts={ok:0,fix:0,bad:0,ready:0,missing:0};
 for(const [id] of roster){
  if(!ready[id]){counts.missing++;continue}
  const status=reviews[id+':silhouette:r'+(ready[id].reviewRevision||1)]?.status;
  counts[['ok','bad','fix'].includes(status)?status:'ready']++;
 }
 return {...counts,total:roster.length};
}
export function mount(panel){return mountSilhouetteReview(panel,{roster,ready,art});}
