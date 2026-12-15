#!/usr/bin/env python3
"""Stage a release candidate apart from the source Demo and Lab."""
import argparse, json, re, shutil
from pathlib import Path
from stride_catalogue_build import catalogue_index, catalogue_script
from stride_official_mannequins import prepare as prepare_mannequins, RELEASE_NOTES as MANNEQUIN_RELEASE_NOTES
p=argparse.ArgumentParser()
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--icon',type=Path,required=True)
a=p.parse_args()
src,dst=a.source.resolve(),a.output.resolve()
if src==dst or src in dst.parents or dst.exists():
    p.error('Choose a new, separate output directory')
demo_version=(src/'VERSION').read_text().strip()
version=(Path(__file__).with_name("stride-official-version.txt")).read_text().strip()
cache_revision="catalogue-5-accueil-1"
label="1.0" if version=="1.0.0" else version
if not re.fullmatch(r'[1-9]\d*\.\d+\.\d+',version):
    raise ValueError(f'Unsupported official version: {version}')
shutil.copytree(src,dst,ignore=shutil.ignore_patterns('tests','avatars-validation.html'))
edition_path=Path(__file__).with_name('stride-official-edition.txt')
edition=edition_path.read_text().strip() if edition_path.is_file() else 'full'
assert edition in ('full','mannequins'), edition
if edition=='mannequins':
    prepare_mannequins(dst,version)
    src_meta_version=version
else:
    src_meta_version=demo_version

def edit(name, func):
    file=dst/name
    file.write_text(func(file.read_text()))
def index(s):
    old='name="application-version" content="'+src_meta_version+'"'
    assert s.count(old)==1
    s=s.replace(old,'name="application-version" content="'+version+'"')
    start=s.index('const strideStorageKey=')
    end=s.index(';let d=',s.index('const key=strideMigrateStorage',start))
    s=s[:start]+"""const strideStorageKey='stride-officiel-web-v1';
function strideBackupKindAllowed(kind){return kind===strideStorageKey}
const key=strideStorageKey"""+s[end:]
    s=catalogue_index(s,"official")
    for old,new in {
        "||{'ON AIR Pessac':{absent:[]}}":"||{}",
        'STRIDE Démo':'STRIDE',
        'Démo actualisée.':'STRIDE actualisé.',
        'stride-demo-last-refresh':'stride-officiel-last-refresh',
        'stride-profiles-backup-v1':'stride-officiel-profiles-backup-v1',
        "try{localStorage.removeItem('stride-youtube-api-key')}catch(e){}":'',
        'Actualiser la démo':'Actualiser STRIDE',
    }.items(): s=s.replace(old,new)
    # The Demo always exposes release controls at home. In the official build
    # they belong only to About, including the refresh result.
    s,n=re.subn(r'<div class="stride-home-build"><small id="strideHomeRefreshStatus".*?</small></div>', '',s,count=1)
    assert n==1, 'Expected one Demo version badge'
    s,n=re.subn(r'<button type="button" class="stride-home-refresh".*?</button>', '',s,count=1)
    assert n==1, 'Expected one Demo refresh button'
    s=s.replace('const refreshMessage=strideHomeRefreshMessage();','')
    s=s.replace("getElementById('strideHomeRefreshStatus')","getElementById('strideAboutRefreshStatus')")
    start=s.index('function routeAbout(){')
    end=s.index('function routeBackup(){',start)
    about="""function routeAbout(){
 const other=document.getElementById('strideAbout');if(other?.open)return;
 const dlg=document.createElement('dialog');dlg.id='strideAbout';
 dlg.innerHTML='<h2>À propos de STRIDE</h2><p>Version V'+esc(OFFICIAL_LABEL)+'</p><p>Les données personnelles sont conservées sur cet appareil. Le catalogue des salles est partagé.</p>'+btn('Fermer',"this.closest('dialog').close()",true);
 const close=dlg.querySelector('button');
 window.strideMountReleaseHistory?.(dlg);
 const update=document.createElement('button');update.type='button';update.textContent='Actualiser';update.onclick=()=>strideRefreshDemo(update);
 const status=document.createElement('p');status.id='strideAboutRefreshStatus';status.setAttribute('role','status');
 status.textContent=strideHomeRefreshMessage();status.hidden=!status.textContent;
 close.before(update,status);
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});
 document.body.append(dlg);dlg.showModal();
}
"""
    s=s[:start]+about.replace('OFFICIAL_LABEL',json.dumps(label))+s[end:]
    marker="bootProfile();syncGyms();if('serviceWorker'in navigator)"
    assert s.count(marker)==1, 'Startup hook missing'
    reopen="""bootProfile();syncGyms();
try{
 const refresh=JSON.parse(sessionStorage.getItem('stride-officiel-last-refresh')||'null');
 if(refresh&&refresh.token===new URL(location.href).searchParams.get('v'))setTimeout(routeAbout,0);
}catch{}
if('serviceWorker'in navigator)"""
    return s.replace(marker,reopen)
edit('index.html',index)
edit('sw.js',lambda s:re.sub(r"const C='[^']+'","const C='stride-officiel-shell-v"+version+'-'+cache_revision+"'",s,count=1)
    .replace("startsWith('coach-demo2-')","startsWith('stride-officiel-shell-')")
    .replace("stride-demo-illustrations-v7-1","stride-officiel-illustrations-v7-1")
    .replace("stride-demo-avatars-v1","stride-officiel-avatars-v1"))
edit('stride-offline-media.js',lambda s:s.replace('stride-demo-illustrations-v7-1','stride-officiel-illustrations-v7-1').replace('la Démo en ligne','STRIDE en ligne'))
(dst/'stride-gym-reports.js').write_text(catalogue_script('official'))
def manifest(s):
    x=json.loads(s)
    x.update(name='STRIDE',short_name='STRIDE',id='./',description='Un pas de plus, à chaque séance.')
    return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
edit('manifest.webmanifest',manifest)
(dst/'VERSION').write_text(version+'\n')
first_release_notes=['Première version officielle de STRIDE, avec un stockage de profils, de programmes et de séances indépendant de la Démo.',
               'Programmes guidés à la salle et à la maison ; reprise de séance et suivi dans le journal.',
               'Vingt avatars et dix thèmes, dont Spectrolite, avec évolution liée à la progression.',
               'Objectifs : le coach comprend mieux les préparations sportives et les priorités écrites librement, avant confirmation.']
release_notes=['Catalogue officiel commun : partage de salles et confirmation des équipements sans compte ni code.',
               'Le premier signalement d’absence indique « À vérifier » ; un deuxième signalement confirme l’absence, y compris par la même personne lors d’une autre séance.',
               'Aucune salle de la Démo ni aucune information de profil n’est publiée.',
               'Accueil plus épuré : la version, le bouton Actualiser et son message se trouvent dans À propos.']
opening_notes=first_release_notes+release_notes
shared_history=json.loads((src/'release-history.json').read_text())
current_notes=MANNEQUIN_RELEASE_NOTES if edition=='mannequins' else opening_notes if version=='1.0.0' else next(row['summary'] for row in shared_history['entries'] if row['version']==version)
if edition=='mannequins' and version=='1.1.1':
    current_notes=['Les séances vidéo YouTube ne montrent plus de silhouettes. Les zones travaillées restent présentes sur les fiches d’exercices.']
if version=='1.0.3':
    current_notes+=next((row['summary'] for row in shared_history['entries'] if row['version']=='1.0.2'),[])
def changelog(s):
    if version!='1.0.0':
        s=re.sub(r'^## V'+re.escape(version)+r'\n.*?(?=^## |\Z)','',s,count=1,flags=re.M|re.S)
    s=s.replace('## V1.0.0\n','## Démo V1.0.0\n',1)
    first='' if version=='1.0.0' else '\n## V1.0\n'+''.join('- '+x+'\n' for x in opening_notes)
    return s.replace('# STRIDE Démo — Notes de version','# STRIDE — Notes de version\n\n## V'+label+'\n'+''.join('- '+x+'\n' for x in current_notes)+first+'\n## Historique de la Démo',1)
edit('CHANGELOG.md',changelog)
def history(s):
    x=json.loads(s);x['currentVersion']=version
    x['entries']=[r for r in x['entries'] if r['version'] not in (version,'1.0.0')]
    if version!='1.0.0':
        x['entries'].insert(next((i for i,r in enumerate(x['entries']) if r['version'].startswith('0.')),len(x['entries'])),{'version':'1.0.0','displayVersion':'1.0','summary':opening_notes})
    x['entries'].insert(0,{'version':version,'displayVersion':label,'summary':current_notes})
    return json.dumps(x,ensure_ascii=False,indent=2)+'\n'
edit('release-history.json',history)
if edition=='mannequins':
    # Earlier official versions keep their own labels and published notes;
    # neither provisional Demo versions nor the old Demo timeline are imported.
    old3=next(row for row in shared_history['entries'] if row['version']=='1.0.3')
    retained3={**old3,'summary':[*old3['summary'],*next(row['summary'] for row in shared_history['entries'] if row['version']=='1.0.2')]}
    entries=[
        {'version':version,'displayVersion':label,'summary':current_notes,'date':'2026-12-11',
         'status':f'Issue de la Démo V{demo_version}. Les données restent séparées.'},
        retained3,
        {'version':'1.0.0','displayVersion':'1.0','summary':opening_notes},
    ]
    if version=='1.1.1':
        entries.insert(1,{'version':'1.1.0','displayVersion':'1.1.0','summary':MANNEQUIN_RELEASE_NOTES,
                          'date':'2026-12-11','status':'Issue de la Démo V1.0.16. Les données restent séparées.'})
    clean={'currentVersion':version,'entries':entries,
           'archiveNote':'Cet historique présente uniquement les sorties officielles. La Démo suit sa propre numérotation.'}
    (dst/'release-history.json').write_text(json.dumps(clean,ensure_ascii=False,indent=2)+'\n')
    doc=['# STRIDE — Notes de version officielles','',clean['archiveNote'],'']
    for entry in entries:
        doc+=['## V'+entry['displayVersion'],*('- '+line for line in entry['summary'])]
        if entry.get('status'): doc+=['',entry['status']]
        doc+=['']
    (dst/'CHANGELOG.md').write_text('\n'.join(doc))
    edit('release-history.js',lambda s:s.replace("function chapter(entry) {","function chapter(entry) {\n    if (entry.version.startsWith('1.')) return 'Versions officielles';"))

if a.icon:
    for name in ('icon-192.png','icon-512.png','apple-touch-icon.png'):
        shutil.copyfile(a.icon/name,dst/name)
shell=re.search(r'\.addAll\((\[.*?\])\)',(dst/'sw.js').read_text()).group(1)
for asset in re.findall(r"'([^']+)'",shell):
    assert (dst/asset.split('?')[0]).exists(), asset
assert 'coach-pessac-demo2-web-v1' not in (dst/'index.html').read_text()
print(f'Démo {demo_version} → candidate STRIDE {version}, separate storage, manifest and caches, assets checked')
