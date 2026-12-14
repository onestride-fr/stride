'use strict';
const assert=require('node:assert/strict');
module.exports=function historySafetySource(html){
 return ['strideFeedbackRequiresReview','strideInterruptedForHealth','strideHistoryHealthSignal'].map(n=>{
  const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];
  assert(code,'Missing function '+n);
  return code;
 }).join('\n');
};
