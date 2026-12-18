import sys
from pathlib import Path
p=Path(__file__).parent
base=(p/'base.html').read_text()
a=base.index('function strideParcoursAdjust(source){')
b=base.index('function strideParcoursMount()',a)
assert base.count('.os-par-info{width:min(calc(100% - 24px),410px)}')==1
base=(base[:a]+(p/'adjust.js').read_text()+base[b:]).replace('.os-par-info{width:min(calc(100% - 24px),410px)}','.os-par-info{width:min(calc(100% - 24px),410px)}\n'+(p/'adjust.css').read_text())
(p/'site/demo2/index.html').write_text(base)
start=base.index(" return '<div class=\"os-par'+")
end=base.index('\n}',start)
before=base[:start]
after=base[end:]
out=base[start:end]
cut=out.index("+'<div class=\"os-par-adjust\">'".replace("+'<div","+'<div"))
out=out[:cut]+'''+'</section>':'')+'</div>'+
 (program?'<div class="os-par-fixed-adjust"><button type="button" aria-label="Ajuster mon programme" onclick="strideParcoursAdjust(this)"><svg aria-hidden="true" focusable="false" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 5h5m5 0h6M4 12h10m5 0h1M4 19h2m5 0h9M9 3v4m5 3v4M6 17v4"/></svg>Ajuster mon programme</button></div>':'')+'</div>';'''
base=before+out+after
line=next(x for x in base.splitlines() if "class=\"os-par-adjust-compact\"" in x and 'program?' in x)
base=base.replace(line," '</div></header>':'</header>');",1)
base=base.replace("||innerHeight))-clearance-2;","||innerHeight))-clearance-2-(rows.closest('.os-par')?.querySelector('.os-par-fixed-adjust')?.getBoundingClientRect().height||0);",1)
(p/'site/demo2/index.html').write_text(base)
