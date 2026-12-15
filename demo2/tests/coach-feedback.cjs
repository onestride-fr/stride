'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const src=html.match(/function interpretFeedback\(note\)\{[^]*?(?=function commitFeedback\()/)?.[0];
assert(src);
const sandbox={strideCoachHealth:inspect,strideGoalText:x=>String(x||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()};
vm.runInNewContext(src,sandbox);
for (const [note,flag] of [
 ['Mon épaule me fait mal',true],
 ['Je ne peux plus plier le genou',true],['Ma cheville est gonflée depuis hier',true],
 ['Je n’ai pas de douleur',false],['J’avais mal au genou il y a plusieurs années',false],
 ['Courbatures ordinaires',false],['J’ai mal dormi',false],['',false]
]){
 assert.equal(sandbox.interpretFeedback(note).pain,flag,note);
}
assert(sandbox.strideFeedbackRequiresReview({note:'Mon épaule me fait mal',interpretation:{pain:false}}));
assert(!sandbox.strideFeedbackRequiresReview({note:'J’ai mal dormi',interpretation:{pain:false}}));
assert(sandbox.strideFeedbackRequiresReview({stopReason:'pain'}));
assert.match(html,/function strideCanResume\(h\)\{[^\n]+!strideFeedbackRequiresReview\(h.feedback\)/);
assert.match(html,/function resumeStopped\(\)\{[^\n]+strideFeedbackDraftRequiresReview\(\)/);
console.log('Coach bilan : 8 formulations, 3 cas historiques/explicites, 2 vérifications de branchement.');
