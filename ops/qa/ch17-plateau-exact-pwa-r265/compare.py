from pathlib import Path
import sys,re
old,new=(Path(p) for p in sys.argv[1:])
paths=lambda p:[str(f.relative_to(p)) for f in sorted(p.rglob('*')) if f.is_file()]
assert paths(old)==paths(new)
changed=[p for p in paths(old) if (old/p).read_bytes()!=(new/p).read_bytes()]
assert changed==['index.html'],changed
a,b=((d/'index.html').read_text() for d in (old,new))
start='function strideCycleEvidenceMarkup('
end='function recommendProgram('
b_start='function strideCycleReviewPlateauPool('
assert a[:a.index(start)]==b[:b.index(b_start)]
assert a[a.index(end):]==b[b.index(end):]
print('Other HTML functions and every other source file byte-identical')
sw=new/'sw.js'; raw=sw.read_bytes()
marker=re.search(rb"^const C='([^']+)';",raw)[0]
replacement=b"const C='coach-demo2-qa-ch17-plateau-c130dd2c';"
assert raw.count(marker)==1
out=raw.replace(marker,replacement,1)
assert out.replace(replacement,marker,1)==raw
sw.write_bytes(out)
