'use strict';
// The r265 copy sees only an in-memory projection. No fallback to shared keys.
(()=>{
 const api=parent.attachReader(window,__BUILD__);
 const profileKey='stride-demo-web-v1-profiles';
 const map=new Map([[profileKey,api.bytes],['stride-demo-web-v1-gyms',api.gyms],
   ['stride-demo-web-v1-migration-complete','1']]);
 function set(k,v,reset=false){
  if(k===profileKey&&map.get(k)!==String(v))api.write(String(v),reset);
  map.set(k,String(v));
 }
 Object.defineProperty(window,'localStorage',{configurable:false,value:Object.freeze({
  getItem:k=>map.get(k)??null,setItem:(k,v)=>set(k,v),reset:(k,v)=>set(k,v,true),
  removeItem:k=>{if(k===profileKey)throw Error('PROTECTED');map.delete(k)},
  key:i=>[...map.keys()][i]??null,get length(){return map.size}
 })});
})();
