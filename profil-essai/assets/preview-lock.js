(()=>{
 const script=document.currentScript;
 if(self===top||self.origin!=='null'){
  document.write('<h1>Profil d’essai : ouvrez la page d’accès.</h1>');
  // Stop direct navigation without trusting arrival from any parent.
  location.replace('../');window.stop();return;
 }
 function memory(){
  const m=new Map(),api=Object.freeze({
   getItem:k=>m.get(String(k))??null,setItem:(k,v)=>{m.set(String(k),String(v));},
   removeItem:k=>{m.delete(String(k));},clear:()=>m.clear(),key:i=>[...m.keys()][Number(i)]??null
  });
  return new Proxy(Object.create(null),{get:(_,k)=>k==='length'?m.size:Object.hasOwn(api,k)?api[k]:m.get(k),
   set:(_,k,v)=>{m.set(String(k),String(v));return true;},deleteProperty:(_,k)=>m.delete(k),ownKeys:()=>[...m.keys()],
   getOwnPropertyDescriptor:(_,k)=>m.has(k)?{configurable:true,enumerable:true,writable:true,value:m.get(k)}:undefined});
 }
 Object.defineProperty(window,'OneStridePreviewMemory',{value:true});
 Object.defineProperty(window,'localStorage',{value:memory()});
 Object.defineProperty(window,'sessionStorage',{value:memory()});
 Object.defineProperty(navigator,"serviceWorker",{value:undefined});
 // A sandboxed opaque origin cannot use persistent browser locks. The test
 // is one frame only, so serialize native planner callbacks in this frame.
 const pending=new Map();
 Object.defineProperty(navigator,'locks',{value:Object.freeze({request(k,options,callback){
  if(typeof options==='function')callback=options;
  const queued=(pending.get(k)||Promise.resolve()).catch(()=>{}).then(()=>callback({name:k,mode:'exclusive'}));
  pending.set(k,queued);return queued.finally(()=>{if(pending.get(k)===queued)pending.delete(k);});
 }})});
 window.fetch=()=>Promise.reject(new TypeError('Réseau désactivé dans le profil d’essai'));
 XMLHttpRequest.prototype.open=()=>{throw new Error('Réseau désactivé dans le profil d’essai');};
 navigator.sendBeacon=()=>false;
 if(window.ServiceWorkerContainer)ServiceWorkerContainer.prototype.register=()=>Promise.reject(new Error('Sans service worker'));
 window.open=()=>null;
 document.addEventListener('click',e=>{if(e.target.closest('a[href]'))e.preventDefault();},true);
})();
