from pathlib import Path
import shutil,sys
app=Path(sys.argv[1])
code=app.read_text()
def replace_once(h,src,out):
    assert h.count(src)==1,src
    return h.replace(src,out,1)
def patch_function(code,signature,changes):
    p=code.index('function '+signature)
    e=code.index('\nfunction ',p+1)
    part=code[p:e]
    for src,out in changes:
        part=replace_once(part,src,out)
    return code[:p]+part+code[e:]
code=patch_function(code,'strideCommitLoggedWorkSet(',[
 ('profiles=nextProfiles;d=next;', 'profiles=nextProfiles;d=next;\n try{window.strideQaRecoveryObserver?.accepted(a,k,row,previous)}catch(e){}')])
code=patch_function(code,'strideFinishExerciseRest(',[
 ('delete a.restSetChoice;', 'const qaRestDeadline=a.rest;\n delete a.restSetChoice;'),
 ('save();if(repaint)render();','save();try{window.strideQaRecoveryObserver?.reopened(a,qaRestDeadline)}catch(e){}if(repaint)render();')])
app.write_text(replace_once(code,'</head>','<script src="./qa-recovery-observer.js"></script>\n</head>'))
observer=Path(__file__).with_name('recovery-observer.js').read_text()
app.with_name('qa-recovery-observer.js').write_text(replace_once(observer,'mono:()=>performance.now()', 'mono:()=>window.qaFixtureTime'))
