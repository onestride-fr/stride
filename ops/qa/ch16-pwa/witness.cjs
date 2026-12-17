'use strict';
// QA control only. Does not intercept writes, restore a profile or alter reader code.
const assert=require('node:assert/strict');
const key='qa-only:ch16:v2';
async function mark(page){
 return page.evaluate(key=>{
  if(localStorage.getItem(key)!==null)throw Error('not a fresh witness');
  const bytes=localStorage.getItem(profileKey);
  localStorage.setItem(key,JSON.stringify({format:'qa-only:2',bytes}));
  return bytes;
 },key);
}
async function compare(page,before){
 const [shared,copy]=await page.evaluate(key=>[
  localStorage.getItem(profileKey),JSON.parse(localStorage.getItem(key)).bytes
 ],key);
 assert.notEqual(shared,before);
 assert.equal(copy,before);
 return {sharedChanged:true,isolatedBytesIntact:true};
}
module.exports={mark,compare};
