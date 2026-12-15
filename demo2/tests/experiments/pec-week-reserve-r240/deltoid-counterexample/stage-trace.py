import sys,hashlib
from pathlib import Path
p,q=map(Path,sys.argv[1:3])
s=p.read_text()
assert hashlib.sha256(p.read_bytes()).hexdigest()=="783b3a25bd6b9843d1d7a5f526a15f39e68aa0689b26c878b87573c0e870d67e"
for a,b in [(' if(preferThree)for(const row of main){if(main.filter(x=>x.n>0).length>=maxExercises)break;if(!row.n&&row.desired>=3&&fits(row,3))assign(row,3)}', " if(preferThree)for(const row of main){if(main.filter(x=>x.n>0).length>=maxExercises)break;if((row.k==='press'||row.k==='pal')&&(p.completed===8||p.completed===17)){window.qaPressTrace??=[];window.qaPressTrace.push({row:row.k,desired:row.desired,counts,remainingShoulders:cap('shoulders'),can2:fits(row,2),can3:fits(row,3),remainingBudget:budget,protectRecent:opts.protectRecent});}if(!row.n&&row.desired>=3&&fits(row,3))assign(row,3)}"), (' const threeAllocated=preferThree&&main.some(x=>x.n>=3);', ' const threeAllocated=preferThree&&main.some(x=>x.n>=3);if(window.qaPressTrace&&[8,17].includes(p.completed))window.qaPressTrace.push({threeAllocated,preset:main.filter(x=>x.n).map(x=>[x.k,x.n])});'), (' for(const row of main){if(main.filter(x=>x.n>0).length>=maxExercises)break;if(row.n||(threeAllocated&&row.desired>=3))continue;const n=Math.min(2,row.desired);if(fits(row,n))assign(row,n)}', " for(const row of main){if(main.filter(x=>x.n>0).length>=maxExercises)break;if(row.n||(threeAllocated&&row.desired>=3))continue;const n=Math.min(2,row.desired);if(row.k==='press'&&(p.completed===8||p.completed===17))window.qaPressTrace={n,pool,counts,alloc:{...alloc},budget,cost:cost(row,n),recent:[...recent],protectRecent:opts.protectRecent,why:Object.entries(row.credits).map(([m,v])=>[m,v*n,cap(m)]),fits:fits(row,n)};if(fits(row,n))assign(row,n)}")]:
 assert s.count(a)==1
 s=s.replace(a,b)
q.write_text(s)
