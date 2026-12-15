const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);let s=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(s).digest('hex'),'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d');
const one=(a,b)=>{assert.equal(s.split(a).length,2,a);s=s.replace(a,b);};
one('function strideRuntimeGymStrategy(p){',`const STRIDE_FULL_STRENGTH_ROTATION='full-strength-rotation-v1';
function strideRecommendFullStrengthRotation(p,now=Date.now()){
 return p?.frequency===3&&p.focus==='strength'&&chooseMethod(p.focus,p.frequency,p.secondary||[])==='full'&&
 ['regular','advanced'].includes(d.level)&&d.strideResistanceExperience==='familiar'&&strideAge()>=18&&!strideJunior()&&
 !strideAtHome()&&d.strideGymConfirmed===true&&strideUntouchedProgram(p)&&!p.stridePendingLayout&&!strideProgramLayout(p)&&
 (p.secondary||[]).every(g=>['balanced','muscle','maintenance'].includes(g))&&
 !String(p.sports||'').trim()&&!(p.sportFrequency>0)&&!p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto')&&
 coachScreenAllows(d.coachScreen)&&!(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length&&!(d.painExcluded||[]).length&&
 !hardFatigue(now)&&!strideRecentHealthSignal(now)&&readinessState(now).factor===1&&
 ['press','row','lat','leg','hip','ham'].every(k=>exercisePresent(k)&&safeAvailable(k));
}
function strideUsesFullStrengthRotation(p){
 // The saved order does not rewrite workouts or restart a cycle after a move.
 // Actual eligibility and prescription still run through the live safety filters.
 return (p?.strideWeekStrategy===STRIDE_FULL_STRENGTH_ROTATION||p===d.program&&strideRuntimeGymStrategy(p)===STRIDE_FULL_STRENGTH_ROTATION)&&
 p.frequency===3&&p.focus==='strength'&&!p.trial&&!p.onceKind&&!strideAtHome()&&!strideJunior()&&!strideProgramLayout(p)&&
 chooseMethod(p.focus,p.frequency,p.secondary||[])==='full';
}
function strideRuntimeGymStrategy(p){`);
one(" else if(strideRecommendFullPaired(program))program.strideWeekStrategy='full-paired';"," else if(strideRecommendFullPaired(program))program.strideWeekStrategy='full-paired';\n else if(strideRecommendFullStrengthRotation(program,now))program.strideWeekStrategy=STRIDE_FULL_STRENGTH_ROTATION;");
one("strideRecommendFullPaired(p)?'full-paired':'';","strideRecommendFullPaired(p)?'full-paired':strideRecommendFullStrengthRotation(p)?STRIDE_FULL_STRENGTH_ROTATION:'';");
one("['balanced-five','full-paired',strideGymIntro?.key,STRIDE_BEGINNER_WEEK_COMPLEMENT,STRIDE_CHEST_GYM_FALLBACK].includes(strategyAtLaunch)",
 "['balanced-five','full-paired',strideGymIntro?.key,STRIDE_BEGINNER_WEEK_COMPLEMENT,STRIDE_CHEST_GYM_FALLBACK,STRIDE_FULL_STRENGTH_ROTATION].includes(strategyAtLaunch)");
one("function weekKinds(p){if(p.onceKind)","function weekKinds(p){if(strideUsesFullStrengthRotation(p))return Math.floor((p.completed||0)/3)%2?['fullB','fullA','fullB']:['fullA','fullB','fullA'];if(p.onceKind)");
one("function sessionKind(p,i){","function sessionKind(p,i){\n if(strideUsesFullStrengthRotation(p))return i%2?'fullB':'fullA';");
one('sportTemplate(p,i,sessionTemplate(p,i),opts.hikingSpecific)','sportTemplate(p,strideUsesFullStrengthRotation(p)?Math.floor(p.completed/3)*3+i:i,sessionTemplate(p,strideUsesFullStrengthRotation(p)?Math.floor(p.completed/3)*3+i:i),opts.hikingSpecific)');
fs.writeFileSync(target,s,{flag:'wx'});
