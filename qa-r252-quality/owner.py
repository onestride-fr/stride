from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
one("if(d.active!==previous||!item||previous.partial||previous.rest>0)return false;",
    "if(d.active!==previous||!item||item.data!==d||previous.partial||previous.rest>0)return false;")
one('id="strideWorkSetAction" class="primary" onclick="log()"',
    'id="strideWorkSetAction" class="primary" onclick="log(this)"')
one('function log(){let a=d.active;', '''function log(action){if(action&&(!action.isConnected||action!==document.getElementById('strideWorkSetAction')))return;let a=d.active;''')
sys.stdout.write(s)
