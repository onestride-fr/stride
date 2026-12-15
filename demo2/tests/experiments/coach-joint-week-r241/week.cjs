'use strict';
const f=require('node:fs'),p=require('node:path');
const root=p.resolve(process.argv[2]);const html=f.readFileSync(p.join(root,'index.html'),'utf8');const modules=Object.fromEntries(f.readdirSync(root).filter(x=>/^stride-coach-.*\.js$/.test(x)).map(n=>['raw/'+n,f.readFileSync(p.join(root,n)).toString('base64')]));
const load=(h,files,bench)=>{
const dec=s=>Buffer.from(s,"base64").toString("utf8");
const makeEl=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},append(){},addEventListener(){},removeEventListener(){},remove(){},setAttribute(){},querySelector(){return null},querySelectorAll(){return []},dataset:{},children:[]});
const noop=()=>{};const doc={documentElement:makeEl(),body:makeEl(),head:makeEl(),createElement:makeEl,querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:noop,removeEventListener:noop};
const win={addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false,addListener:noop,addEventListener:noop}),CSS:{supports:()=>false}};
const ctx={MutationObserver:class {observe(){} disconnect(){}},window:win,self:win,globalThis:win,document:doc,navigator:{userAgent:''},location:{hostname:'127.0.0.1',search:'',pathname:'/'},localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},sessionStorage:{getItem:()=>null},requestAnimationFrame:noop,setInterval:noop,setTimeout:noop,clearTimeout:noop,cancelAnimationFrame:noop,clearInterval:noop,matchMedia:win.matchMedia,URL:class URL{},URLSearchParams:class URLSearchParams{get(){return null}},fetch:()=>Promise.reject(Error("blocked")),console:{log:noop,warn:noop,error:noop}};
for(const n of Object.keys(files).filter(k=>/raw\/stride-coach-.*\.js$/.test(k)))new Function(...Object.keys(ctx),dec(files[n]))(...Object.values(ctx));
const start=h.indexOf('<script>')+8,end=h.lastIndexOf('</script>');
let app=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n').replace('bootProfile();syncGyms();','').replace('strideInstallExerciseGallery();','').replace('strideBindWakeEvents();','');
return new Function(...Object.keys(ctx),app+'\n'+bench)(...Object.values(ctx))
};
console.log(JSON.stringify(load(html,modules,'return (()=>{'+('const processStyle='+JSON.stringify(process.argv[4]||'steady')+';')+f.readFileSync(p.join(__dirname,process.argv[3]||'oracle.js'),'utf8')+'})()'),null,2));
