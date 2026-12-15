'use strict';
const assert=require('node:assert/strict');
module.exports=function historySafetySource(html){
 const scopedNames=['strideHasDurableReview','strideHasSessionBoundReview'];
 const scopedFound=scopedNames.filter(name=>html.includes('function '+name+'('));
 assert(scopedFound.length===0||scopedFound.length===scopedNames.length,'Incomplete classic health reader definitions');
 return [...scopedFound,'strideFeedbackRequiresReview','strideInterruptedForHealth','strideHistoryHealthSignal',...(html.includes('function strideDosePerSide(')?['strideDosePerSide']:[]),...(html.includes('function strideRecentAttemptDays(')?['strideRecentAttemptDays']:[])].map(n=>{
  const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];
  assert(code,'Missing function '+n);
  return code;
 }).join('\n');
};
