'use strict';
(()=>{
 const api=parent.attachReader(window);
 const key='stride-demo-web-v1-profiles';
 const map=new Map([[key,api.bytes],['stride-demo-web-v1-gyms',api.gyms],
  ['stride-demo-web-v1-migration-complete','1']]);
 function set(k,v,kind='save'){
  const result=k===key&&(kind!=='save'||map.get(k)!==String(v))?api.write(String(v),kind):true;
  map.set(k,String(v));return result;
 }
 Object.defineProperty(window,'localStorage',{configurable:false,value:Object.freeze({
  getItem:k=>map.get(k)??null,setItem:(k,v)=>{set(k,v)},reset:(k,v)=>set(k,v,'reset'),
  close:v=>set(key,v,'close'),removeItem:k=>{if(k===key)throw Error('PROTECTED');map.delete(k)},
  key:i=>[...map.keys()][i]??null,get length(){return map.size}
 })});
})();
