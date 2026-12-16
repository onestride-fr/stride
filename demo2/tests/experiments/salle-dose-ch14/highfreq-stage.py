import pathlib,sys
f=pathlib.Path(sys.argv[1])/'index.html';s=f.read_text()
a="if(!['new','returning','familiar'].includes(experience)||![2,3,4].includes(p.frequency)||"
b="if(!['new','returning','familiar'].includes(experience)||![2,3,4,5,6].includes(p.frequency)||\n    p.frequency>=5&&(p.strideWeekStrategy||p.stridePendingLayout||strideIntroWeek(p))||"
assert s.count(a)==1
f.write_text(s.replace(a,b,1))
