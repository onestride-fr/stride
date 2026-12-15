"""Official-only build: current Demo interactions with the published, unchanged mannequin catalogue."""
import re

RELEASE_NOTES = [
 "Accueil, navigation, exercices, outils de réglage et bilan adaptés au portrait et au paysage ; rotation sans déplacement ni variation de texte indésirables.",
 "Séance ponctuelle depuis Objectifs : objectif propre, analyse par le coach IA, quatre intensités, bilan et retour au programme sans le modifier.",
 "Photos des mannequins : avant/après automatique, pause tant que le doigt reste posé, fermeture de l’agrandissement en glissant vers le bas.",
 "Silhouettes face et dos avec zones travaillées, alignées et consultables en grand. Guide moins recadré et répétitions par côté mieux lisibles.",
 "Le catalogue d’exercices et les images des mannequins restent inchangés."
]

def edit(p,f):
 p.write_text(f(p.read_text()))
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new,1)
def transform(s,version):
 s,n=re.subn(r'name="application-version" content="[^"]+"',f'name="application-version" content="{version}"',s,count=1)
 assert n==1
 for name in ['stride-session-ui.css','stride-session-ui.js','stride-muscle-zone-data.js','stride-muscle-zone-display.js']:
  s,n=re.subn(r'('+re.escape(name)+r'\?v=)[^"]+',lambda m:m[1]+version,s,count=1)
  assert n==1,name
 assert not re.search('src="[^"]*(?:stride-exercise-avatar-atlas|stride-gym-expansion)',s)
 return once(s,"strideInstallExerciseGallery();strideBindWakeEvents();bootProfile();",
             "strideInstallStockCoach();strideInstallExerciseGallery();strideBindWakeEvents();bootProfile();")
def cache(s,version):
 for name in ['stride-exercise-avatar-atlas.js','stride-gym-expansion.js']:
  s,n=re.subn(r"'\./"+re.escape(name)+r"\?v=[^']+',",'',s,count=1)
  assert n==1,name
 s=re.sub(r"(stride-(?:session-ui\.(?:js|css)|muscle-zone-(?:data|display)\.js)\?v=)[^']+",lambda m:m[1]+version,s)
 # No official fetch may depend on the Lab media directory.
 start=s.index("  if(url.origin===location.origin&&url.pathname.startsWith(new URL('../animation-lab/")
 end=s.index('\n  if(',start+4)
 s=s[:start]+s[end:]
 return once(s,"'./stride-session-ui.js?v="+version+"',",
             "'./stride-session-ui.js?v="+version+"','./stride-coach-stock.js?v="+version+"',")
def regular_card(s):
 anchor="  strideMediaThumb=k=>{const a=strideAvatarAtlasEntry(k)?.images[0];return a?'<span class=\"stride-exercise-thumb\">'+stridePoseSvg(a.url,a.pose,'aria-hidden=\"true\"')+'</span>':legacyThumb(k)};\n }"
 s=once(s,"track.children[i]?.querySelector('figcaption')?.textContent;", "track.children[i]?.querySelector('figcaption')?.firstChild?.textContent;")
 return once(s,anchor,anchor+"""
 else {
  const legacyCard=strideMediaCard;
  strideMediaCard=k=>{
   const html=legacyCard(k);
   if(!html.includes('class="stride-mannequin-track"'))return html;
   const zone=strideZoneSelection(k),panel=strideZonePanel(zone);
   if(!panel)return html;
   const open=html.indexOf('<div class="stride-mannequin-track"'),close=html.lastIndexOf('</figure></div>');
   if(open<0||close<open)return html;
   const end=close+'</figure></div>'.length;
   return html.slice(0,open).replace('class="stride-mannequin"','class="stride-mannequin stride-character-exercise stride-mannequin-with-zones"')+
    '<div class="stride-bike-pilot-media">'+html.slice(open,end)+panel+'</div>'+
    '<div class="stride-avatar-preview-controls"><small data-stride-preview-phase aria-live="off"></small></div>'+html.slice(end)+
    (zone?.label?'<small class="stride-zone-indicator">'+esc(zone.label)+'</small>':'');
  };
 }
""")

def stock_coach(src):
 extension=(src/'stride-gym-expansion.js').read_text()
 start=extension.index(' const families=')
 end=extension.index(' return {gear,entries',start)
 stock=extension[start:end]
 (src/'stride-coach-stock.js').write_text("""// Reuse the Demo’s family matching and variation without registering new exercises.
function strideInstallStockCoach(){
"""+stock+"""
 const currentEquivalents=equivalents,currentTemplate=sessionTemplate;
 equivalents=function(id,exclude=[]){
  const found=currentEquivalents(id,exclude);
  return strideAtHome()||strideJunior()?found:found.filter(k=>!exclude.some(x=>x!==id&&conflicts(k,x)));
 };
 const originalResolve=resolveGymTemplate;
 resolveGymTemplate=template=>strideAtHome()||strideJunior()?originalResolve(template):resolve(template,safeAvailable,equivalents);
 sessionTemplate=function(p,i){
  const list=currentTemplate(p,i);
  return strideAtHome()||strideJunior()?list:vary(list,{kind:sessionKind(p,i),frequency:Number(p.frequency)||1,eligible:k=>Object.hasOwn(E,k)&&safeAvailable(k),trial:p.trial,beginner:d.level==='beginner'});
 };
}
""")
def add_stock_script(s,version):
 old='<script src="./stride-session-ui.js?v='+version+'"></script>'
 return once(s,old,old+'<script src="./stride-coach-stock.js?v='+version+'"></script>')

def keep_prior_labels(s):
 pattern=r'function strideAvatarLabelMarkup\(t,c\)\{.*?\n\}'
 s,n=re.subn(pattern,lambda _:"function strideAvatarLabelMarkup(t,c){return '<b>'+esc(stridePaletteNames[t].split(' · ')[0])+'</b>';}",s,count=1,flags=re.S)
 assert n==1
 return once(s,"'Choisir '+strideAvatarName(chosenTheme,chosenCharacter)","'Choisir cet avatar'")


def prepare(src,version):
 stock_coach(src)
 edit(src/'index.html',lambda s:add_stock_script(keep_prior_labels(transform(s,version)),version))
 edit(src/'sw.js',lambda s:cache(s,version))
 edit(src/'stride-session-ui.js',regular_card)
 edit(src/'stride-session-ui.css',lambda s:s+"""
 /* Mannequin photographs keep the original proportions in the shared square. */
 .stride-mannequin-with-zones .stride-mannequin-frame{--stride-pose-ratio:1}
 .stride-mannequin-with-zones .stride-mannequin-frame>img{width:100%;height:100%;max-height:100%;object-fit:contain}
 .stride-mannequin-with-zones .stride-avatar-preview-controls,
 .stride-mannequin-with-zones .stride-mannequin-dots{display:none!important}
 body.training .routevisual .stride-mannequin-with-zones .stride-avatar-preview-controls{display:flex!important}
 """)
 for f in ('stride-gym-expansion.js','stride-exercise-avatar-atlas.js'):
  (src/f).unlink()
