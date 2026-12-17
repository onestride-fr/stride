'use strict';
const {spawn}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const server=spawn(process.execPath,['serve.cjs'],{cwd:__dirname});
 let b;
 try{
  const url=(await once(server.stdout,'data'))[0].toString().split('\n')[0];
  b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  const p=await b.newPage();
  p.setDefaultTimeout(12000);
  await p.goto(url);await p.click('button');
  async function ready(n){
   await p.reload();
   await p.waitForFunction(n=>typeof token!=='undefined'&&token?.build===n&&token?.epoch, n);
  }
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await ready(1);
  await p.click('#import');
  await p.waitForFunction(()=>token.rev===1);
  for(const n of [2,3]){
   const line=once(server.stdout,'data');
   server.stdin.write(n+'\n');await line;
   await p.evaluate(async()=>{
    const change=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
    await (await navigator.serviceWorker.ready).update();return change;
   });
   await ready(n);
   if(n===2){await p.click('#B1');await p.waitForFunction(()=>token.rev===2)}
   else assert(await p.isDisabled('#B1'));
  }
  const result=await p.evaluate(async()=>QA.data((await QA.read()).h).active.logs.map(z=>[z.biset,z.kg]));
  assert.deepEqual(result,[['A',8],['B',6]]);
  console.log(JSON.stringify({manualShell:[1,2,3],result,admission:'HOLD'}));
 }finally{server.kill();if(b)await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
