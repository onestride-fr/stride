'use strict';
const a=require('node:assert/strict'),core=require('../../../backup-core.js');
// A mock transport round-trip uses the existing allowlist, never a real connector.
const p={name:'Fictif',data:{history:[{id:'synthetic',logs:[]}],active:null,
 strideDailyActivity:{version:1,habits:{walk:{context:'walk',minutes:21}}}}};
const before=JSON.stringify(p);
const wire=JSON.stringify(core.snapshot(p));const result=core.restore(JSON.parse(wire));
a.equal(JSON.stringify(p),before);
a.equal(Object.hasOwn(result.data,'strideDailyActivity'),false);
console.log('MOCK CLOUD HOLD: existing allowlist does not preserve optional activity; local storage success is not a remote backup guarantee.');
