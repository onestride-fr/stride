'use strict';
// CHROME_BIN=/usr/bin/chromium node ops/qa/coach-16-r264/natural.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../demo2'));
const prior=fs.readFileSync(path.join(root,'tests','coach-biset-browser.cjs'),'utf8');
const fixture=prior.split('const fixture=`')[1].split('`;')[0];
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((q,s)=>{
  const url=new URL(q.url,'http://127.0.0.1/');
  const f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
  if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return s.writeHead(404).end();
  s.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s);
});
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
  try{
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const origin='http://127.0.0.1:'+server.address().port+'/';
    const errors=[];
    async function open(w=390,h=844){
      const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR'});
      await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
      const pg=await ctx.newPage();pg.setDefaultTimeout(7500);
      pg.on('pageerror',e=>errors.push(e.message));pg.on('dialog',dlg=>dlg.accept());

      await pg.goto(origin,{waitUntil:'domcontentloaded'});
      await pg.evaluate('(()=>{'+fixture+'})()');
      return pg;
    }

    for(const home of [false,true])for(const once of [false,true]){
      for(const scenario of (process.env.METHODS||'super replace biset noPair drop pause pyramid tempo').split(' ')){
        const replace=scenario==='replace';
        if(home&&replace)continue;
        const negative=scenario==='noPair';
        if(negative&&(!home||once))continue;
        const mode=replace?'super':negative?'biset':scenario;
        const shoulders=home&&!once&&scenario==='biset';
        const p=await open();
        await p.evaluate(home=>{
          Object.assign(d,{active:null,program:null,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',strideResistanceExperience:'familiar',focus:'muscle',lastDuration:60,coachScreen:'none'});
          if(home){d.gym=strideHome;d.homeMode='classic';d.strideHomeGear={items:['mat','dumbbells','bench'],details:{dumbbells:[4,6,8,10]},custom:[]}}
          gyms[d.gym]={present:['dbrow','dbpress','hammercurl','dblateral','dbshoulder','curl','tri','press','row','leg','shoulder','legext','ham','pec','lat','pal'],absent:[]};
          // Only the prior history and equipment are fixtures. Never replace the generated plan.
          const keys=gyms[d.gym].present;
          for(const h of d.history){
            h.end-=14*86400000;
            h.start-=14*86400000;
            h.gym=d.gym;
            h.originalPrescription=Object.fromEntries(keys.map(k=>[k,{sets:3,reps:k==="dbrow"?"8–10 par côté":"8–10",rest:60,minutes:6}]));
            h.logs=keys.flatMap(k=>[1,2,3].map(setNumber=>({k,gym:d.gym,status:"complete",setNumber,kg:8,reps:9,feel:"normal"})));
          }
          save();show('home');
        },home);
        const click=async selector=>p.locator(selector).first().click({timeout:6000});
        await click('[onclick="goalEditor(true)"]');
        await p.fill('#goaltext',shoulders?'Muscler le haut du corps':'Prendre du muscle');
        if(shoulders){
          await p.selectOption('#focus','shoulders');
          await p.selectOption('#secondaryPicker','mobility');
        }
        const arms=home&&!once&&['drop','pause'].includes(mode);
        const frequency=!home&&!once&&mode==='biset'?'4':'3';
        if(arms)await p.selectOption('#focus','arms');
        await p.selectOption('#preferredfreq',frequency);
        await click('[onclick="saveGoals()"]');
        if(once){
          await click('[onclick="goalEditor()"]');
          await click('[onclick="strideOnceDialog()"]');
          await p.selectOption('#onceFocus','upper');
          await click('[onclick="strideSaveOnce()"]');
        }
        if(shoulders)await p.selectOption('#duration','90');
        await click('[onclick="start()"]');
        await p.waitForFunction(()=>!!d.active);
        // Use the reader's actual controls. Fast-forward timed work and rest in this page.
        const run=async resume=>p.evaluate(([mode,resume,homeMove])=>{
          const taken=[],el=id=>document.getElementById(id);
          for(let n=0;n<75;n++){
            const a=d.active,k=a.plan[a.i];
            if(!k)break;
            if(a.partial)throw Error('partial '+k);
            if(a.rest){strideFinishExerciseRest(a);continue}
            if(strideUsesEffortClock(k)){
              if(!a.cardioTimer)strideCardioPrimary();
              const t=a.cardioTimer,ms=t.end-t.start;t.start=Date.now()-ms;t.end=Date.now();log();continue;
            }
            const choices=[...document.querySelectorAll('#strideMethodPanel [data-choice]')];
            const button=choices.find(x=>x.dataset.choice===mode&&(!resume||!homeMove||x.dataset.partner));
            if(button){el('strideMethodLabel').click();button.click();taken.push([k,a.s,mode])}
            el('kg').value=mode==='pyramid'?4+2*a.s:8;
            el('reps').value=mode==='pyramid'?Math.max(8,(strideMethodDose(a,k)?.high||10)-a.s):(strideMethodDose(a,k)?.low||9);
            el('feel').value='normal';
            el('strideWorkSetAction').click();
            const z=d.active.logs.at(-1);
            if(button&&!d.active.methodFollow&&z.technique!==mode)throw Error('Unrecorded choice '+mode+' '+k);
            if(resume&&z.biset==='A')return {k,partner:z.partner,rank:z.setNumber,plan:d.active.plan,kg:z.kg};
            if(d.active.methodFollow){
              if(mode==='pause'){d.active.methodFollow.until=Date.now()-1;save();render()}else el('methodKg').value=6;
              el('methodReps').value=4;el('methodSave').click();if(d.active.logs.at(-1).technique!==mode)throw Error('Segment missing');
            }
          }
          return {plan:d.active.plan,taken};
        },[mode,resume,home&&once&&mode==='super']);
        const initial=await p.evaluate(()=>({plan:d.active.plan.slice(),focus:d.program.focus,frequency:d.program.frequency,secondary:d.program.secondary}));
        const first=await run(true);
        if(!negative&&['biset','super'].includes(mode))assert(first.partner);
        let result=first;
        if(first.partner){
          await p.evaluate(async()=>{await navigator.serviceWorker.ready});
          await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
          await p.context().setOffline(true);
          await p.reload({waitUntil:'domcontentloaded'});
          const restored=await p.evaluate(()=>{
            const a=d.active,z=a.logs.at(-1);
            return {k:z.k,partner:a.plan[a.i],rank:a.s+1,plan:a.plan,kg:z.kg};
          });
          assert.deepEqual(restored,first);
          if(once&&home&&mode==='super'){
            const base='03a5e253e60f89e00e20ae01db5a5dcc4879682f';
            const content=require('node:child_process').execFileSync('git',['show',base+':demo2/backup-core.js'],{cwd:root,encoding:'utf8'});
            await p.addScriptTag({content});
            await p.evaluate(()=>{window.oldCodec=window.StrideBackupCore});
            await p.addScriptTag({path:path.join(root,'backup-core.js')});
            const evidence=await p.evaluate(()=>{
              const current=window.StrideBackupCore,old=window.oldCodec;
              const original=current.snapshot(profiles.items.test);
              const read=(codec,snapshot)=>{
                const data=codec.restore(structuredClone(snapshot)).data;
                data.active=codec.unpackWorkout(data.strideBackupRecovery);
                return data;
              };
              const oldData=read(old,original);
              const rewritten=old.snapshot({name:'Test',data:oldData});
              return [read(current,original),oldData,read(current,rewritten),read(current,original)].map(({active:a})=>{
                const z=a.logs.at(-1);
                return [z.movedFrom??null,z.afterIndex??null,a.plan.join(),a.pendingSets[z.k],z.kg];
              });
            });
            const [from,after,...state]=evidence[0];
            assert(Number.isInteger(after)&&from>after+1);
            assert.deepEqual(state,[first.plan.join(),1,first.kg]);
            assert.deepEqual(evidence,[evidence[0],[null,null,...state],[null,null,...state],evidence[0]]);
            console.log(JSON.stringify({offlineRewrite:evidence}));
          }

          await p.evaluate(()=>show('train'));
          await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
          if(replace){
            await click('[onclick="strideQuickUnavailable()"]');
            await click('#strideQuickModal button:has-text("Toujours occupé")');
            await click('#strideQuickModal button:has-text("Remplacer par")');
          }
          result=await run(false);
          if(!replace)assert(await p.evaluate(({k,partner,rank})=>{
            const logs=d.active.logs,i=logs.findIndex(z=>z.k===k&&z.biset==='A'&&z.setNumber===rank);
            return logs[i+1]?.k===partner&&logs[i+1].biset==='B'&&logs[i+1].setNumber===rank;
          },first));
        }
        await click('[onclick="finish()"]');
        await click('[onclick="commitFeedback()"]');await click(`[onclick="show('history')"]`);
        await click('[onclick="sessionDetail(2)"]');
        if(replace){
          const replacement=await p.evaluate(({k,partner,kg})=>{
            const h=d.history.at(-1),event=h.skipEvents.find(z=>z.k===partner&&z.reason==='still_occupied');
            const ix=h.logs.findIndex(z=>z.k===k&&z.biset==='A');
            if(ix<0||h.logs[ix].kg!==kg||h.logs[ix+1]?.k!==event.replacement||h.logs[ix+1].biset||h.logs.some(z=>z.k===partner))return null;
            return event.replacement;
          },first);
          assert(replacement);
          console.log(JSON.stringify({once,substitution:[first.k,first.partner,replacement]}));
        }
        const report=await p.evaluate(mode=>{
          const h=d.history.at(-1),rows=h.logs.filter(x=>x.technique===mode);
          return {closed:!d.active,history:d.history.length,advance:d.program.completed,count:rows.length,
            visible:rows.length>0&&rows.every(z=>document.getElementById('sessionpage').innerText.includes(strideTechniqueJournal(z))),
            unique:new Set(rows.map(z=>z.k+':'+z.setNumber)).size===rows.length};
        },mode);
        console.log(JSON.stringify({home,once,scenario,initial,plan:result.plan,resume:first.partner||null,...report}));
        if(negative)assert.equal(report.count,0);
        else assert(report.count>0,scenario);
        assert(report.closed&&report.history===3&&report.advance===(once?0:1)&&report.unique&&(report.count?report.visible:!result.taken.length));
        await p.context().close();
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
