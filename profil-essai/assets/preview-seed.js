(()=>{
 if(self.origin!=='null'||self===top||!window.OneStridePreviewMemory)return;
 if(window.StrideBackupPilot||window.StrideGooglePilot)throw Error('Pilote de compte non autorisé dans cet aperçu');
 const monday=new Date();monday.setHours(9,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
 const keyId='fictif-parcours';const days=[1,2,4,6],gym='Salle fictive';
 if(!localStorage.getItem('parcours-preview-v1')){
  d={gym,theme:'purple',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:60,focus:'upper',secondary:[],level:'regular',strideResistanceExperience:'familiar',
   preferredFrequency:4,stridePreferredWeekdays:days,coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null};
  profiles={current:keyId,items:{[keyId]:{name:'Profil fictif Parcours',data:d}}};
  gyms={[gym]:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')&&x!=='calf'),absent:['calf']}};
  d.program=strideProgramDraft(8,4,undefined,+monday,'preview-manual');d.program.strideWeekdays=days;
  persistProfiles();localStorage.setItem('parcours-preview-v1','1');
 }
 const dense=document.querySelector('[name="stride-preview-dense"]')?.content==='yes';
 bootProfile();
 show('journey');
 if(!dense)return;
 const assets=['fixture-contract.js','fixture-adapter.js'];
 const css=document.createElement('link');css.rel='stylesheet';css.href='../profil-essai/assets/fixture-adapter.css';document.head.append(css);
 const load=name=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src="../profil-essai/assets/"+name;s.onload=resolve;s.onerror=reject;document.head.append(s)});
 (async()=>{
  for(const name of assets)await load(name);
  const rows=document.querySelector('[data-stride-journey-week-rows]');
  rows.querySelectorAll('[data-par-slot],.os-ag-rest-label,.qa-double-stack').forEach(n=>n.remove());
  const frame={program:'fixture-density',week:0,version:1,revision:0,days:Array.from({length:7},()=>[])},known=[];
  for(let i=0;i<14;i++){
   const k=(Math.floor(i/2)+1)%7, id='dense-'+i;
   const n=document.createElement('button');n.className='os-par-row '+(i===0?'os-par-done':'os-par-future');
   n.dataset.parSlot=i;n.innerHTML='<i aria-hidden="true">→</i><span><b>Séance '+(i+1)+' · Entraînement manuel fictif</b><small>'+(i===0?'Terminée':'À venir')+'</small></span><span class="os-par-chevron" aria-hidden="true">›</span>';
   n.onclick=()=>{const dialog=document.createElement('dialog');dialog.id='qaSyntheticFixture';
      const title=document.createElement('h2');title.textContent='Fiche fictive '+(i+1);dialog.append(title);
      const note=document.createElement('p');note.textContent='Démonstration visuelle uniquement. Cette séance n’est pas lancée ni enregistrée.';dialog.append(note);
      const close=document.createElement('button');close.textContent='Retour';close.onclick=()=>{dialog.close();dialog.remove();};dialog.append(close);document.body.append(dialog);dialog.showModal();};
   rows.querySelector('[data-par-day="'+k+'"]').append(n);
   frame.days[k].push(id);known.push({id,slot:i,locked:true});
  }
  mountTwoDay({screen:()=>0,trusted:()=>({program:frame.program,week:0,known,blockedDays:[],source:'manual',canPreviewMove:false}),read:()=>frame,commit:()=>({ok:false,reason:'readonly'})});
  document.querySelector('#app button')?.focus();
 })();
})();
