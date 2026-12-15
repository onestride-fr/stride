'use strict';
// Run after updating VERSION and CHANGELOG.md; --check verifies the committed UI data.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
const log = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
const archiveNote = log.split(/\r?\n\r?\n/)[1]?.trim();
const chunks = [...log.matchAll(/^##\s+([^\n]+)$/gm)];
const entries = [];
const normalize = value => value.split('.').length === 2 ? value + '.0' : value;
for (let i=0; i<chunks.length; i++) {
  const match=chunks[i], m=match[1].match(/^[vV]?(\d+\.\d+(?:\.\d+)?)\b/);
  if (!m) continue;
  const body=log.slice(match.index+match[0].length,chunks[i+1]?.index ?? log.length);
  const summary=[];
  let status;
  for (const line of body.split(/\r?\n/)) {
    if (!line.startsWith('- ')) continue;
    const value=line.slice(2).trim();
    const recorded=value.match(/^(Prototype documenté|Entrée reconstituée) d’après GitHub\s*:/);
    if (recorded) status=recorded[1];
    else if (value) summary.push(value);
  }
  assert(summary.length,'Missing release notes for '+m[1]);
  const date = match[1].match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1];
  entries.push({version:normalize(m[1]),displayVersion:m[1],summary,...(status ? {status} : {}),...(date ? {date} : {})});
}
assert.equal(entries[0]?.version,version,'First release heading must match VERSION');
assert.equal(new Set(entries.map(e=>e.version)).size,entries.length,'Duplicate release number');
assert.equal(entries.at(-1)?.displayVersion,'0.1','Keep the starting point');
assert(entries.filter(e=>/^0\.[1-9]$/.test(e.displayVersion)).length===9,'Keep the first nine prototypes');
assert(archiveNote,'Missing archive note');
const output=JSON.stringify({currentVersion:version,entries,archiveNote},null,2)+'\n';
const destination=path.join(root,'release-history.json');
if (process.argv.includes('--check')) assert.equal(fs.readFileSync(destination,'utf8'),output,'Regenerate release-history.json from CHANGELOG.md');
else fs.writeFileSync(destination,output);
console.log(version+': '+entries.length+' release entries');
