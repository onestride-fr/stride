'use strict';
// Static preflight. Compare in-browser behavior separately; fingerprints are not semantic equivalence.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
let acorn;
try {acorn=require('acorn')} catch {
 const key='internal/deps/acorn/acorn/dist/acorn', natives=process.binding('natives');
 if(!natives[key]) throw Error('Provide acorn 8+ (Node parser fallback unavailable)');
 const mod={exports:{}};vm.runInThisContext('(function(exports,require,module){'+natives[key]+'\n})')(mod.exports,require,mod);acorn=mod.exports;
}
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const appPath=(base,f)=>path.join(base,f);
const read=(base,f)=>{const a=appPath(base,f);return fs.existsSync(a)?fs.readFileSync(a,'utf8'):null};
function walk(n,visit){if(!n||typeof n.type!=='string')return;visit(n);for(const v of Object.values(n))if(Array.isArray(v)){for(const e of v)walk(e,visit)}else walk(v,visit)}
function tokens(source) {return Array.from(acorn.tokenizer(source,{ecmaVersion:'latest'})).map(t=>[t.type.label,typeof t.value==='bigint'?String(t.value):t.value]);}
function intrinsic(n,source='') {const ids=new Set(); walk(n,e=>{if(e.type==='Identifier')ids.add(e.name); if(e.type==='MemberExpression'&&!e.computed&&['window','globalThis'].includes(e.object?.name)&&e.property?.name)ids.add(e.object.name+'.'+e.property.name);});return [...ids].sort();}
function inspect(dir){
 const html=read(dir,'index.html'),sw=read(dir,'sw.js');
 if(!html||!sw)throw Error('Missing app entry or service worker: '+dir);
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([a,b,c])=>({type:b.match(/\btype=["']([^"']+)/i)?.[1]||'classic',src:b.match(/\bsrc=["']([^"']+)/i)?.[1]||'',code:c}));
 const maps=new Map(),assigns={},parseErrors=[],modules=[];
 const asset=(x)=>/^([a-z]+:)?\/\//i.test(x)||x.startsWith('data:')?{class:'external'}:{class:'local',path:x.split(/[?#]/)[0].replace(/^\.\//,''),digest:fs.existsSync(appPath(dir,x.split(/[?#]/)[0]))?sha(fs.readFileSync(appPath(dir,x.split(/[?#]/)[0]))):null};
 const bind=(name,origin,code,node)=>{
  const raw=code.slice(node.start,node.end);const list=maps.get(name)||[];
  list.push({file:origin,hash:sha(JSON.stringify(tokens(raw))),deps:intrinsic(node)});maps.set(name,list);
 };
 for(let i=0;i<scripts.length;i++){
  const s=scripts[i],a=s.src?asset(s.src):null;
  if(s.src)modules.push({...a,type:s.type});
  if(s.type!=='classic'&&s.type!=='module'&&s.type!=='text/javascript')continue;
  const code=s.src?(a.class==='local'?read(dir,a.path):null):s.code;
  if(!code)continue;
  if(s.src&&!/^stride-coach.*\.js$/.test(a.path))continue;
  const origin=s.src?a.path:'index.html#inline'+i;
  try {
   const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:s.type==='module'?'module':'script',allowReturnOutsideFunction:false});
   for(const n of ast.body){
    if(n.type==='FunctionDeclaration'&&n.id)bind(n.id.name,origin,code,n);
    if(n.type==='VariableDeclaration')for(const v of n.declarations)if(v.id.type==='Identifier')bind(v.id.name,origin,code,v);
   }
   walk(ast,n=>{
    if(n.type!=='AssignmentExpression')return;
    if(n.left.type==='Identifier'){const k=n.left.name;(assigns[k]??=[]).push(origin);}
    if(n.left.type==='MemberExpression'&&!n.left.computed&&['window','globalThis'].includes(n.left.object.name)){
      const key=n.left.object.name+'.'+n.left.property.name;bind(key,origin,code,n);
    }
   });
  }catch(e){parseErrors.push({origin,error:e.message})}
 }
 const cache=[...sw.matchAll(/\bconst\s+([A-Z][A-Z_]*|CACHE_NAME)\s*=\s*['"]((?:stride|onestride)-[A-Za-z0-9._-]+)['"]/g)].map(([,constant,name])=>({constant,name}));
 const stylesheet=[...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+)/gi)].map(m=>asset(m[1]));
 return {dir,shaHTML:sha(html),shaSW:sha(sw),version:read(dir,'VERSION')?.trim()||null,build:read(dir,'BUILD_REVISION')?.trim()||null,
   modules,stylesheet,cache,parseErrors,maps,assigns};
}
function contract(left,right,roots,maxDepth) {
 const result=[], queue=roots.map(name=>({name,depth:0})),seen=new Set();
 const item=(tree,name)=>{
  const items=tree.maps.get(name)||[],active=items.at(-1);
  return active?{file:active.file,hash:active.hash,declared:items.length,dependencies:active.deps,assignedElsewhere:tree.assigns[name]?.length||0}:null;
 };
 while(queue.length){
  const {name,depth}=queue.shift();if(seen.has(name))continue;seen.add(name);
  const a=item(left,name),b=item(right,name),same=a&&b&&a.hash===b.hash;
  result.push({name,depth,status:!a?'missing-demo':!b?'missing-official':same?'same-tokens':'different-tokens',demo:a,official:b});
  if(depth===maxDepth)continue;
  const children=new Set([...(a?.dependencies||[]),...(b?.dependencies||[])]);
  for(const child of children)if(child!==name&&!seen.has(child)&&(left.maps.has(child)||right.maps.has(child)))queue.push({name:child,depth:depth+1});
 }
 return result;
}
const [a,b,depth,...roots]=process.argv.slice(2);
if(!a||!b||!roots.length||!/^\d+$/.test(depth))throw Error('node contract.cjs DEMO_DIR OFFICIAL_DIR DEPTH SYMBOL…');
const left=inspect(a),right=inspect(b);
const omit=({maps,assigns,dir,...x})=>x;
const rows=contract(left,right,roots,+depth);
const assets=(x,field)=>Object.fromEntries(x[field].filter(y=>y.class==='local').map(y=>[y.path,y.digest]));
const assetDiff=field=>{const x=assets(left,field),y=assets(right,field);return [...new Set([...Object.keys(x),...Object.keys(y)])].sort().map(key=>({key,demo:x[key]??null,official:y[key]??null})).filter(e=>e.demo!==e.official)};
const shell={scripts:assetDiff('modules'),stylesAndIcons:assetDiff('stylesheet')};
console.log(JSON.stringify({demo:omit(left),official:omit(right),shell,depth:+depth,roots,contract:rows},null,2));
if(left.parseErrors.length||right.parseErrors.length)process.exitCode=2;
if(rows.some(r=>r.depth===0&&(!r.demo||!r.official)))process.exitCode=3;
