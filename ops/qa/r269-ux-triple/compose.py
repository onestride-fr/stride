from pathlib import Path
from hashlib import sha256
from subprocess import check_output,run
import sys
# Verify each isolated source before composing; zero-conflict, exact three-way text merges.
root=Path(sys.argv[1]); stock=Path(sys.argv[2]); agenda=Path(sys.argv[3]); footer=Path(sys.argv[4])
path=root/'demo2/index.html'
def git_blob(p):return check_output(['git','hash-object',str(p)],text=True).strip()
assert git_blob(stock)=='75d914d4ab12dc503aa6dae0ebdcd792a6e6aab8'
assert git_blob(agenda)=='7c962aee361f4ef7f14994b9cf406e4204cdd197'
assert git_blob(footer)==sys.argv[5]
text=path.read_text()
begin=text.index('<style id="os-session-sheet-css">')
end=text.index('</style>',begin)+len('</style>')
style=text[begin:end]
path.write_text(text[:begin]+text[end:])
for source in (footer,agenda):
 p=run(['git','merge-file','-p',str(path),str(stock),str(source)],capture_output=True,check=True)
 path.write_bytes(p.stdout)
assert b'<<<<<<<' not in path.read_bytes()
text=path.read_text()
assert text.count('</head>')==1
path.write_text(text.replace('</head>',style+'</head>'))
print('COMPOSITION_RAW',git_blob(path),sha256(path.read_bytes()).hexdigest())
