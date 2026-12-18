import json, subprocess, sys, threading
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
sys.dont_write_bytecode=True
from preflight import required_origins
root=Path(sys.argv[1])
files=dict(required_origins(root))
paths={('/demo2/'+x[2:]):a.read_bytes() for x,a in files.items()}
variation='/demo2/coach-salle-exercise-variation.js?v=1'
assert variation in paths
worker_path='/demo2/sw.js'
state={'missing':set(),'changed':set(),'redirected':set()}
class Origin(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.path
        assert p.startswith('/demo2/')
        data=paths.get(p)
        if p in state['redirected']:
            self.send_response(302);self.send_header('Location','/demo2/index.html');self.end_headers();return
        if data is None or p in state['missing']:
            self.send_error(404);return
        if p in state['changed']:
            data=b'<!doctype html><title>different shell</title>'
        self.send_response(200);self.end_headers();self.wfile.write(data)
def run(phase,exit_code):
    r=subprocess.run([sys.executable,str(Path(__file__).with_name('preflight.py')),str(root),base,'--phase',phase],text=True,capture_output=True,check=False)
    assert r.returncode==exit_code,(r.returncode,r.stdout,r.stderr)
    return json.loads(r.stdout)
server=ThreadingHTTPServer(('127.0.0.1',0),Origin)
base=f'http://127.0.0.1:{server.server_port}/demo2/'
threading.Thread(target=server.serve_forever,daemon=True).start()
result={}
try:
    state['changed'].update(('/demo2/','/demo2/index.html',worker_path))
    x=run('assets',0);assert x['deferred']==3;result['currentShellDeferred']=x['matched']
    state['missing'].add(variation)
    x=run('assets',1);assert [f['status'] for f in x['failures']]==['HTTP 404'];result['missingModuleRefused']=True
    state['missing'].clear()
    state['changed'].add(variation)
    x=run('assets',1);assert [f['status'] for f in x['failures']]==['byte_mismatch'];result['fallbackHtmlRefused']=True
    state['changed'].remove(variation)
    state['redirected'].add(variation)
    x=run('assets',1);assert [f['status'] for f in x['failures']]==['HTTP 302'];result['redirectRefused']=True
    state['redirected'].clear()
    x=run('complete',1);assert len(x['failures'])==3;result['unrestoredShellRefused']=True
    state['changed'].clear()
    x=run('complete',0);assert x['matched']==len(files);result['exactRollbackMatched']=x['matched']
    bad=subprocess.run([sys.executable,str(Path(__file__).with_name('preflight.py')),str(root),base[:-1],'--phase','assets'],text=True,capture_output=True)
    assert bad.returncode==2;result['badBaseRefused']=True
finally:
    server.shutdown()
print(json.dumps(result,indent=2))
