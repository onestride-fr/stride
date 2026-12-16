#!/usr/bin/env python3
"""Stage the same catalogue UI as official; never copy official rows or keys."""
import argparse, hashlib, json, re
from pathlib import Path
from stride_catalogue_build import catalogue_index, catalogue_script, demo_sql

p=argparse.ArgumentParser()
p.add_argument('stage',type=Path,nargs='?')
p.add_argument('--sql',action='store_true')
a=p.parse_args()
if a.sql:
    print(demo_sql(),end='')
    raise SystemExit(0)
if a.stage is None:
    p.error('Pass the staged Demo directory')
def edit(name,f):
    path=a.stage/name
    path.write_text(f(path.read_text()))
version=(a.stage/'VERSION').read_text().strip()
revision_path=a.stage/'BUILD_REVISION'
revision=revision_path.read_text().strip() if revision_path.is_file() else ''
if revision and not re.fullmatch(r'r[0-9]+',revision):
    p.error('Invalid Demo build revision')
asset_version=f'{version}-{revision}' if revision else version
notes=['Catalogue Démo partagé sans code, distinct du catalogue officiel.',
       'Machine absente : premier signalement « À vérifier » ; le second confirme l’absence, y compris par la même personne lors d’une autre séance.']
edit('index.html',lambda s:catalogue_index(s,'demo'))
(a.stage/'stride-gym-reports.js').write_text(catalogue_script('demo'))
if (a.stage/'stride-exercise-avatar-atlas.js').is_file():
    def avatar_markup(s):
        s=re.sub(r'(<meta name="application-version" content=")[^"]+',lambda m:m[1]+version,s,count=1)
        # Insert the approved atlas before installing the exercise gallery,
        # regardless of the previous release's query string or refresh tag.
        s,n=re.subn(r'stride-session-ui\.css(?:\?v=[^"\s]+)?(?=")', 'stride-session-ui.css?v='+asset_version,s)
        assert n==1, 'Expected exactly one exercise stylesheet'
        s=re.sub(r'<script src="\./stride-exercise-avatar-atlas\.js(?:\?v=[^"]+)?"\s*></script>', '', s)
        init=r'<script src="\./stride-session-ui\.js(?:\?v=[^"]+)?"\s*></script>'
        atlas='<script src="./stride-exercise-avatar-atlas.js?v='+asset_version+'"></script>'
        ui='<script src="./stride-session-ui.js?v='+asset_version+'"></script>'
        s,n=re.subn(init,lambda _: atlas+ui,s)
        assert n==1, 'Expected exactly one script to install the approved exercise gallery'
        assert s.count(atlas)==1 and atlas+ui in s
        assert 'stride-muscle-zone-display.js' in s, 'Missing approved fixed side silhouettes'
        s=s.replace('avec des mannequins','avec des illustrations')
        if (a.stage/'stride-gym-expansion.js').is_file():
            s=re.sub(r'<script src="\./stride-gym-expansion\.js(?:\?v=[^"]+)?"\s*></script>', '', s)
            s=s.replace(ui,ui+'<script src="./stride-gym-expansion.js?v='+asset_version+'"></script>')
            # Retain catalogue behaviour wherever this edition intentionally initializes it.
            s=s.replace('strideInstallExerciseGallery();strideBindWakeEvents();bootProfile();',
                        'strideInstallGymExpansion();strideInstallExerciseGallery();strideBindWakeEvents();bootProfile();',1)

        return s
    edit('index.html',avatar_markup)

def demo_cache(s):
    if revision:
        s=re.sub(r"const C='coach-demo2-[^']+'",f"const C='coach-demo2-v{asset_version}'",s,count=1)
        s=re.sub(r"(stride-(?:session-ui\.(?:js|css)|exercise-avatar-atlas\.js|gym-expansion\.js)\?v=)[^']+",lambda m:m[1]+asset_version,s)
    shell_hash=hashlib.sha256((a.stage/'index.html').read_bytes()).hexdigest()[:16]
    return re.sub(r"(const C='[^']+)(')",lambda m:m[1]+'-catalogue-5-'+shell_hash+m[2],s,count=1)
edit('sw.js',demo_cache)
def history(s):
    h=json.loads(s)
    current=next(x for x in h['entries'] if x['version']==version)
    current['summary']=[*current['summary'],*notes]
    return json.dumps(h,ensure_ascii=False,indent=2)+'\n'
edit('release-history.json',history)
edit('CHANGELOG.md',lambda s:s.replace('## V'+version+'\n','## V'+version+'\n'+''.join('- '+n+'\n' for n in notes),1))
