'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideGoalWeekPositions\([\s\S]*?\n\}/)?.[0];
assert(range);
const positions=vm.runInNewContext(range+';strideGoalWeekPositions',{});
const cases=[
 [{frequency:3,weeks:8,completed:0},[0,1,2]],
 [{frequency:3,total:24,completed:1},[1,2]],
 [{frequency:3,total:24,completed:2},[2]],
 [{frequency:3,total:24,completed:3},[3,4,5]],
 [{frequency:3,total:24,completed:7},[7,8]],
 [{frequency:3,total:8,completed:6},[6,7]],
 [{frequency:3,total:24,completed:24},[]],
 [{frequency:1,total:20,completed:15},[15]],
 [{frequency:7,total:42,completed:19},[19,20]],
 [{frequency:99,total:42,completed:19},[]],
 [{frequency:3,total:12,completed:-1},[]],
 [{frequency:3,total:12,completed:1.5},[]],
 [{frequency:3,completed:1},[]]
];
for(const [p,want] of cases)assert.deepEqual([...positions(p)],want);
assert.match(html,/const approvedSuspensionArtPublished=false;/);
console.log('Coach semaine visible : 13 contrôles des créneaux restants et garde sur les visuels des sangles.');
