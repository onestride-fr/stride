import {makeExerciseFrames} from './pose-frame.js?v=1.92.289';
import {packFinalState} from './pack-approval.js?v=4';
import {bindReviewGestures} from './review-gestures.js?v=1.86';
import {syncImageReviews,mergeImageReviews} from './review-sync.js?v=1.84';
const roster=[['emerald','Émeraude'],['amethyst','Améthyste'],['sapphire','Saphir'],['rose','Quartz rose'],['gold','Or'],['amber','Ambre'],['ruby','Rubis'],['obsidian','Obsidienne'],['opal','Opale'],['spectrolite','Spectrolite']]
 .flatMap(([key,name])=>[['h','Homme'],['f','Femme']].map(([sex,label])=>[key+'-'+sex,name+' · '+label]));
const pulleyReference={url:'./exercise-images/ref-high-pulley-kneeling-r1.webp',label:'Poulie haute sans siège · départ à gauche, arrivée à droite',diptych:true};
const referencesFor=x=>x.id==='cablelatbar'?[pulleyReference]:(x.images||[]);

// Four opt-in step-up sources: floor, side A, top in a native square
// triptych and side B in a separate native square. This validates declared
// geometry/order only; the actual assets and anatomy need visual review.
const stepUpPlayOrder=[0,1,2,1,0,3,2,3];
const stepUpReuseOrder=[3,0,1,0,3,2,1,2];
const stepUpReuseTopFirstOrder=[3,1,0,1,3,2,0,2];
const validFourPosePlay=v=>{
 const leaf=/^[a-z0-9][a-z0-9-]*\.webp$/i;
 const native=v.columns===3&&!v.centreFile&&(v.centreSource==null||v.centreSource===0);
 const reused=v.columns===2&&typeof v.centreFile==='string'&&leaf.test(v.centreFile)
  &&v.centreFile!==v.file&&v.centreFile!==v.oppositeFile&&v.centreSource==null;
 const customTop=v.stepUpTopSource;
 const order=native&&customTop==null?stepUpPlayOrder:reused?(customTop===0?stepUpReuseTopFirstOrder:customTop==null?stepUpReuseOrder:null):null;
 return !!order&&Array.isArray(v.playSequence)&&v.playSequence.length===order.length
  &&order.every((index,position)=>v.playSequence[position]===index)
  &&Number.isInteger(v.height)&&v.height>0&&v.width===v.columns*v.height
  &&typeof v.file==='string'&&typeof v.oppositeFile==='string'
  &&leaf.test(v.file)&&leaf.test(v.oppositeFile)&&v.file!==v.oppositeFile
  &&!v.sideAFile&&!v.lockBaseFrom
  &&Array.isArray(v.labels)&&v.labels.length===4
  &&[0,1,2,3].every(i=>typeof v.labels[i]==='string'&&v.labels[i].trim().length>0&&v.labels[i].length<=48)
  &&new Set(v.labels).size===4;
};
const futureCatalogue=[{"id":"future-bench-incline-pushup","ref":"future-bench-incline-pushup","name":"Pompes inclinées sur banc","group":"Pectoraux et triceps","guide":"Garde les mains et les pieds en place. Descends la poitrine vers le banc sans casser l’alignement du corps.","images":[]},{"id":"future-rear-fly-db","ref":"future-rear-fly-db","name":"Oiseau avec haltères","group":"Arrière des épaules","guide":"Garde le buste incliné et les coudes légèrement fléchis. Écarte les bras sans tirer les haltères vers les côtes.","images":[]},{"id":"future-spider-curl-db","ref":"future-spider-curl-db","name":"Curl spider avec haltères","group":"Biceps","guide":"Appuie la poitrine contre le banc incliné. Plie les coudes sans balancer les épaules.","images":[]},{"id":"future-parallel-bar-dips","ref":"future-parallel-bar-dips","name":"Dips aux barres parallèles","group":"Triceps et pectoraux","guide":"Version sans assistance. Contrôle la descente et garde une amplitude où le geste reste maîtrisé.","images":[]},{"id":"future-db-pullover-bench","ref":"future-db-pullover-bench","name":"Pull-over avec un haltère","group":"Dos et pectoraux","guide":"Allonge-toi sur le banc. Garde une légère flexion des coudes et guide l’haltère en arc sans creuser le dos.","images":[]}];
const variants={
 'ruby-f:glutebridge':{"file":"ruby-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier sans matériel : appuis et épaules maintenus lors de la montée du bassin."},
 'ruby-f:sideplank':{"file":"ruby-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage latéral : préparation puis maintien, bras d’appui et pieds superposés fixes."},
 'ruby-f:wallpress':{"file":"ruby-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Le ballon part de la poitrine et monte au-dessus de la tête, pieds stables."},
 'ruby-f:kbgoblet':{"file":"ruby-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet avec kettlebell : même charge près du buste et talons au sol."},
 'ruby-f:preacher':{"file":"ruby-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : bras contre le support, barre identique et banc fixe."},
 'ruby-f:hip':{"file":"ruby-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée de hanches guidée : pieds sur la même plateforme et disque solidaire du bras."},
 'ruby-f:highrow':{"file":"ruby-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut guidé : mêmes appuis et bâti, seul le bras de levier pivote."},
 'ruby-f:hammercurl':{"file":"ruby-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau aux haltères : prise neutre, pied et coude stables."},
 'ruby-f:dbshoulder':{"file":"ruby-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le dos soutenu et les pieds stables. Pousse les deux haltères au-dessus des épaules, poignets alignés."},
 'ruby-f:lowrow':{"file":"ruby-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les pieds sur les cales et tire la poignée vers le ventre, sans basculer le buste."},
 'ruby-f:smithbench':{"file":"ruby-f-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les appuis fixes. Descends la barre guidée vers la poitrine avec contrôle ; règle les deux butées de sécurité."},
 'ruby-f:dbrow':{"file":"ruby-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde la main et le genou en appui sur le banc. Tire l’haltère vers les côtes sans faire pivoter le buste."},
 'ruby-f:dblateral':{"file":"ruby-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Monte les haltères sur les côtés jusqu’à hauteur d’épaules, coudes souples et appuis stables."},
 'ruby-f:rdl':{"file":"ruby-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Recule les hanches, garde les genoux légèrement fléchis et la barre près des jambes. Arrête la descente avant de perdre la position du dos."},
 'amber-h:reverse-lunge':{"file":"amber-h-reverse-lunge-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Fente arrière : la jambe change, le buste reste orienté dans le même sens. Retour au même centre entre les côtés.","oppositeFile":"amber-h-reverse-lunge-opposite-r3.webp","labels":["Centre","Côté A","Côté B"],"centreSource":0},
 'amber-f:dbshoulder':{"file":"amber-f-dbshoulder-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé assis : banc et pieds stables, deux haltères au-dessus des épaules."},
 'amber-h:barbench':{"file":"amber-h-barbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Montants et crochets alignés, seules la barre et les bras changent de position."},
 'amber-f:barbench':{"file":"amber-f-barbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé couché libre : montants et crochets alignés, seule la barre descend."},
 'ruby-f:ergski':{"file":"ruby-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ski ergomètre : deux poignées tirées ensemble, machine fixe et pieds au sol."},
 'ruby-f:ergstairs':{"file":"ruby-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier rotatif : appareil entier et appui sur deux marches distinctes."},
 'ruby-f:ergellip':{"file":"ruby-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : pieds en appui sur deux pédales et mains sur les leviers mobiles."},
 'ruby-f:hack':{"file":"ruby-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : les épaules et le dos suivent le chariot, les pieds restent sur le plateau fixe."},
 'ruby-f:belt':{"file":"ruby-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Belt squat : ceinture aux hanches, chaîne reliée sous le plateau et pieds stables entre les poses."},
 'ruby-f:lyingham':{"file":"ruby-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : bassin stable, rouleau derrière les chevilles et pivot fixe au niveau des genoux."},
 'ruby-f:incline':{"file":"ruby-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à la machine : dossier et pieds stables, poussée dans le prolongement des leviers."},
 'ruby-f:kick':{"file":"ruby-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la machine : pied d’appui et avant-bras fixes, rouleau en contact avec la jambe qui recule."},
 'ruby-f:pullover':{"file":"ruby-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pullover à la machine : barre guidée par les deux leviers, pieds stables et dos en appui."},
 'ruby-f:adduct':{"file":"ruby-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs : coussins à l’intérieur des genoux, rapprochés ensemble ; mêmes poignées et pieds sur les appuis."},
 'ruby-f:seatedcalf':{"file":"ruby-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds en appui sur la même plateforme, talons et levier relevés ensemble."},
 'ruby-f:cablelat':{"file":"ruby-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale à la poulie basse : câble continu, même poignée et appuis fixes."},
 'ruby-f:calf':{"file":"ruby-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : avant-pieds en appui sur la même plateforme et talons relevés, épaules sous les coussins."},
 'ruby-f:abduct':{"file":"ruby-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction assise : les jambes s’ouvrent avec les patins, le bassin reste contre le dossier."},
 'ruby-f:curl':{"file":"ruby-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la machine : bras en appui sur le même pupitre, levier autour du pivot fixe."},
 'ruby-f:legext':{"file":"ruby-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des jambes : confort du dossier, rouleau devant les chevilles et pivot fixe."},
 'ruby-f:tri':{"file":"ruby-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : coudes près du buste et câble tendu."},
 'ruby-f:pec':{"file":"ruby-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté assis à la machine : mêmes poignées, pivots fixes et pieds au sol."},
 'ruby-f:shoulder':{"file":"ruby-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : les leviers suivent les mains, le dossier et les appuis restent fixes."},
 'ruby-f:cablefly':{"file":"ruby-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté aux poulies : deux poignées distinctes, coudes souples et appuis fixes."},
 'ruby-f:lat':{"file":"ruby-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : siège et cale-cuisses fixes, barre descendue devant la poitrine."},
 'ruby-f:ham':{"file":"ruby-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : le rouleau reste derrière les chevilles, les cuisses maintenues."},
 'ruby-f:lateral':{"file":"ruby-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : deux coussins mobiles, pivots et châssis fixes."},
 'ruby-f:press':{"file":"ruby-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : dos contre le dossier, poignées guidées par les leviers."},
 'ruby-f:row':{"file":"ruby-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : câble tendu, pieds au sol et poitrine soutenue."},
 'ruby-f:leg':{"file":"ruby-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : pieds sur le plateau, siège et rails immobiles."},
 'ruby-f:walkmill':{"file":"ruby-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : appareil entier et appuis bien visibles."},
 'ruby-f:dbpress':{"file":"ruby-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : poignets au-dessus des coudes, banc et appuis stables entre les poses."},
 'ruby-f:bike':{"file":"ruby-f-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis, dos en appui et pieds en contact avec les deux pédales."},
 'ruby-h:highrow':{"file":"ruby-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde la poitrine contre le support. Les coudes descendent tandis que le disque de travail monte ; les disques stockés restent fixes."},
 'ruby-h:strideCircuit-3':{"file":"ruby-h-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Alterne les appuis du patineur, en gardant la réception stable et les bras en opposition."},
 'ruby-h:strideDance':{"file":"ruby-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Transfère progressivement l’appui sur le côté en accompagnant le mouvement des bras."},
 'ruby-h:strideCorePlay-3':{"file":"ruby-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Garde les mains et les genoux au sol, sans lever de bras ou de jambe."},
 'ruby-h:strideAgility':{"file":"ruby-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Trois poses : départ, pas côté droit de l’image, bras en V sans déplacement du pied d’appui."},
 'ruby-h:strideCoord-2':{"file":"ruby-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Trois poses : départ, pas côté gauche de l’image, bras en V sans déplacement du pied d’appui."},
 'ruby-h:strideBalance':{"file":"ruby-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Départ debout, transfert sur la jambe d’appui et genou opposé relevé."},
 'ruby-h:ergski':{"file":"ruby-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : deux poignées et pieds stables, mêmes câbles et fixations."},
 'ruby-h:trxpress':{"file":"ruby-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée aux sangles, ancrage derrière, appuis et matériel fixes."},
 'ruby-h:trxrow':{"file":"ruby-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage aux sangles, ancrage devant, appuis et matériel fixes."},
 'ruby-h:cablepress':{"file":"ruby-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé à la poulie : coudes fléchis au départ, poussée vers l’avant et appuis fixes."},
 'ruby-h:straightpull':{"file":"ruby-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : barre de la poulie haute vers les cuisses, pieds stables."},
 'ruby-h:cablefly':{"file":"ruby-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies, buste presque droit. Appuis et câbles aux mêmes positions."},
 'ruby-h:cableflyhigh':{"file":"ruby-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poulies hautes, buste incliné, mouvement du haut vers les cuisses."},
 'ruby-h:cableflylow':{"file":"ruby-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poulies basses, trajectoire montante et appuis fixes."},
 'ruby-h:cablelat':{"file":"ruby-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élève la poignée jusqu’à hauteur d’épaule, coude souple. Ne penche pas le buste."},
 'ruby-h:barbench':{"file":"ruby-h-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Place les pieds au sol. Descends la barre avec contrôle vers la poitrine, puis pousse sans rebond."},
 'ruby-h:smithsquat':{"file":"ruby-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Règle les deux butées. Garde les pieds stables et descends avec les genoux dans leur axe."},
 'ruby-h:cablelatbar':{"file":"ruby-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"À genoux face à la poulie haute, tire la barre devant toi vers le haut de la poitrine."},
 'ruby-h:pullover':{"file":"ruby-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le dos calé. Ramène la barre de la machine devant le buste en contrôlant le retour."},
 'ruby-h:incline':{"file":"ruby-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dos et pieds stables. Pousse les poignées vers le haut et l’avant, puis reviens sans à-coup."},
 'ruby-h:standingham':{"file":"ruby-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde la cuisse stable et ramène le talon vers la fesse. Reviens en contrôlant le rouleau."},
 'ruby-h:decline':{"file":"ruby-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dos calé et pieds au sol. Pousse les poignées dans leur axe sans hausser les épaules."},
 'ruby-h:mobilityHip':{"file":"ruby-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tiens le montant, garde le buste droit et balance l’autre jambe doucement d’avant en arrière."},
 'ruby-h:smithbench':{"file":"ruby-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Règle les deux butées avant de commencer. Garde les pieds au sol et descends la barre avec contrôle."},
 'ruby-h:barpullover':{"file":"ruby-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Allonge-toi pieds au sol. Déplace la barre derrière la tête en gardant les coudes légèrement fléchis."},
 'ruby-h:pal':{"file":"ruby-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tiens la poignée au centre de la poitrine. Tends les bras devant toi sans laisser le buste tourner."},
 'ruby-h:cardio-1':{"file":"ruby-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Règle la selle pour pédaler avec le genou encore légèrement fléchi en bas."},
 'ruby-h:sledpush':{"file":"ruby-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Penche-toi de façon stable et pousse le traîneau en avançant avec des pas courts."},
 'ruby-h:ropewaves':{"file":"ruby-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les pieds stables, genoux souples. Monte et baisse les deux poignées pour créer une vague."},
 'ruby-h:kbgoblet':{"file":"ruby-h-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tiens la kettlebell contre la poitrine et descends en gardant les talons au sol."},
 'ruby-h:sandbaglift':{"file":"ruby-h-sandbaglift-r1.webp","rev":1,"width":1408,"height":704,"columns":2,"note":"Les pieds restent écartés. Saisis le sac près du corps puis redresse-toi sans tirer avec les bras."},
 'ruby-h:ergstairs':{"file":"ruby-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Pose le pied à plat sur la marche et garde un appui léger sur les mains courantes."},
 'ruby-h:strideHinge':{"file":"ruby-h-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Recule les hanches en gardant les genoux souples. Redresse-toi sans creuser le dos."},
 'ruby-h:cableone':{"file":"ruby-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Place les pieds en décalé, garde le buste stable et tire la poignée vers la hanche."},
 'ruby-h:wallpress':{"file":"ruby-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tiens le ballon contre la poitrine puis monte-le avec les deux mains, sans le lancer."},
 'ruby-h:ergair':{"file":"ruby-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Reste assis, pieds sur les pédales et mains sur les poignées, avec un rythme régulier."},
 'ruby-h:kbdead':{"file":"ruby-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Recule les hanches, saisis la kettlebell entre les pieds puis redresse-toi sans tirer avec les bras."},
 'ruby-h:crunch':{"file":"ruby-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le bassin sur le siège. Rapproche les côtes du bassin puis reviens sans tirer sur la nuque."},
 'ruby-h:strideRope':{"file":"ruby-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Fais tourner la corde avec les poignets et saute juste assez haut pour la laisser passer sous les pieds."},
 'ruby-h:hack':{"file":"ruby-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pieds stables sur la plateforme, garde le dos en appui et laisse le chariot descendre sur les rails."},
 'ruby-h:belt':{"file":"ruby-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Attache la ceinture à la chaîne, garde les pieds bien posés et descends en contrôlant les genoux."},
 'ruby-h:dbrow':{"file":"ruby-h-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Appuie une main et le genou du même côté sur le banc. Tire l’haltère du bras libre vers la hanche."},
 'ruby-h:dblateral':{"file":"ruby-h-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élève les haltères sur le côté sans hausser les épaules, puis redescends avec contrôle."},
 'ruby-h:dbpress':{"file":"ruby-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Sur un banc plat, garde les pieds au sol et pousse les deux haltères au-dessus de la poitrine."},
 'ruby-h:triext':{"file":"ruby-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les bras appuyés sur le coussin et tends les coudes sans élan."},
 'ruby-h:cablecrunch':{"file":"ruby-h-cablecrunch-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"À genoux, garde les appuis fixes et enroule le buste, mains près de la tête. Seules les plaques sélectionnées montent.","sideAFile":"ruby-h-cablecrunch-finish-r3.webp"},
 'ruby-h:dbshoulder':{"file":"ruby-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dos soutenu par le dossier, pousse les deux haltères au-dessus des épaules puis redescends avec contrôle."},
 'ruby-h:preacher':{"file":"ruby-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Bras sur le pupitre, remonte la barre EZ sans décoller les coudes."},
 'ruby-h:cablebarcurl':{"file":"ruby-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ramène la barre droite de la poulie basse vers toi en gardant les bras près du buste."},
 'ruby-h:cableezcurl':{"file":"ruby-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Prends les parties coudées de la barre EZ, remonte sans faire osciller le buste."},
 'ruby-h:cablecurl':{"file":"ruby-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Flexion d’un bras avec la poignée de la poulie basse ; le bras libre reste détendu."},
 'ruby-h:cablebartri':{"file":"ruby-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse la barre droite vers le bas sans déplacer les coudes."},
 'ruby-h:overheadtri':{"file":"ruby-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tends les coudes en diagonale devant la tête en gardant les pieds et le buste stables."},
 'ruby-h:lyingham':{"file":"ruby-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Allongé, garde le bassin posé et plie les genoux en ramenant le rouleau derrière les chevilles."},
 'ruby-h:lowrow':{"file":"ruby-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pieds calés, ramène la poignée vers le ventre sans incliner le buste."},
 'ruby-h:seatedcalf':{"file":"ruby-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Les avant-pieds restent en appui sur le step, et les talons montent sans élan."},
 'ruby-h:strideMarch':{"file":"ruby-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place sans saut, en levant le bras opposé au genou."},
 'ruby-h:strideWarm-1':{"file":"ruby-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même marche pour l’échauffement, avec avis séparé."},
 'ruby-h:strideCool-1':{"file":"ruby-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même marche pour le retour au calme, avec avis séparé."},
 'ruby-h:strideCoord-1':{"file":"ruby-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même marche avec bras opposé, utilisée pour la coordination, avis séparé."},
 'ruby-h:strideWarm-3':{"file":"ruby-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Garde le pied d’appui au sol et mobilise doucement la cheville levée."},
 'ruby-h:strideCool-3':{"file":"ruby-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mobilité debout pour le retour au calme, avis séparé."},
 'ruby-h:mobilityAnkle':{"file":"ruby-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Assis, garde le genou calme et alterne pointe vers le bas et vers le haut."},
 'ruby-h:mobilityShoulder':{"file":"ruby-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Bouge les épaules sans forcer : bras ouverts, relâchés, puis levés selon l’amplitude confortable."},
 'ruby-h:strideWarm-2':{"file":"ruby-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mobilité des épaules à l’échauffement, avis séparé."},
 'ruby-h:strideCool-2':{"file":"ruby-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mobilité des épaules pour le retour au calme, avis séparé."},
 'ruby-h:hammercurl':{"file":"ruby-h-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Plie les coudes en gardant les pouces vers le haut et les bras près du buste."},
 'ruby-h:glutebridge':{"file":"ruby-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Monte le bassin sans déplacer les pieds ni décoller les épaules du tapis."},
 'ruby-h:strideCorePlay-1':{"file":"ruby-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même pont fessier, avec son propre avis dans le circuit."},
 'ruby-h:strideWallPush':{"file":"ruby-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pose les paumes au mur, plie les coudes puis repousse en gardant le buste dans l’axe."},
 'ruby-h:strideCircuit-2':{"file":"ruby-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mêmes pompes au mur, avec un avis séparé dans le circuit."},
 'ruby-h:strideSquat':{"file":"ruby-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les pieds à plat et fléchis genoux et hanches, bras en avant."},
 'ruby-h:strideCircuit-1':{"file":"ruby-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même squat sans charge, avec un avis séparé dans le circuit."},
 'ruby-h:cablekick':{"file":"ruby-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Attache la sangle à la cheville mobile. Recule la jambe sans cambrer ni tourner le bassin."},
 'ruby-h:farmcarry':{"file":"ruby-h-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche à petits pas réguliers, en gardant les bras le long du corps et les épaules de niveau."},
 'ruby-h:ergrow':{"file":"ruby-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Les pieds restent sanglés : pousse d’abord avec les jambes, puis ramène la poignée sous les côtes."},
 'ruby-h:sideplank':{"file":"ruby-h-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Place le coude sous l’épaule, soulève le bassin puis tiens l’alignement. Change de côté ensuite."},
 'ruby-h:plank':{"file":"ruby-h-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Reste en appui sur les avant-bras et les pointes des pieds ; garde la tête dans l’axe."},
 'ruby-h:kick':{"file":"ruby-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le pied d’appui sur la plateforme et pousse le rouleau vers l’arrière sans cambrer."},
 'ruby-h:tri':{"file":"ruby-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tends les coudes en gardant les bras près du buste."},
 'ruby-h:lateral':{"file":"ruby-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élève les coudes avec contrôle puis redescends sans élan."},
 'ruby-h:facepull':{"file":"ruby-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ramène la corde vers le visage en écartant les mains, sans cambrer."},
 'ruby-h:calf':{"file":"ruby-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les avant-pieds en appui et lève les talons avec contrôle."},
 'ruby-h:rear':{"file":"ruby-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde la poitrine contre le dossier et ouvre les bras sans à-coup."},
 'ruby-h:backext':{"file":"ruby-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Bascule aux hanches puis remonte jusqu’à l’alignement du buste et des jambes."},
 'ruby-h:abduct':{"file":"ruby-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarte les genoux contre les coussins extérieurs, dos en appui et pieds sur les repose-pieds."},
 'ruby-h:adduct':{"file":"ruby-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rapproche les genoux contre les coussins intérieurs, sans élan."},
 'ruby-h:ham':{"file":"ruby-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"En flexion assise, garde les cuisses calées ; le rouleau reste derrière les chevilles."},
 'ruby-h:assistpull':{"file":"ruby-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les genoux sur le coussin et remonte par les bras, sans te balancer."},
 'ruby-h:assistdip':{"file":"ruby-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mains sur les barres et genoux sur le coussin ; plie puis tends les coudes avec contrôle."},
 'ruby-h:walkmill':{"file":"ruby-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : une pose fixe, pas naturel et appuis bien visibles."},
 'ruby-h:stepup':{"file":"ruby-h-stepup-r2.webp","rev":2,"width":2304,"height":768,"columns":3,"note":"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.","oppositeFile":"ruby-h-stepup-opposite-r2.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'ruby-h:strideCorePlay-2':{"file":"ruby-h-strideCorePlay-2-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Bird dog : garde les hanches stables, allonge un bras et la jambe opposée, puis reviens à quatre pattes avant de changer.","oppositeFile":"ruby-h-strideCorePlay-2-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:curl':{"file":"ruby-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Plie les coudes sans décoller les bras du pupitre ; redescends avec contrôle."},
 'ruby-h:bird':{"file":"ruby-h-bird-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Tends le bras et la jambe opposée sans basculer le bassin, reviens au centre et alterne.","oppositeFile":"ruby-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:reverse-lunge':{"file":"ruby-h-reverse-lunge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Fente arrière : recule un pied, garde le pied avant à plat, puis reviens au centre et alterne.","oppositeFile":"ruby-h-reverse-lunge-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:split-squat':{"file":"ruby-h-split-squat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat bulgare : pied arrière sur un banc stable, pied avant à plat, puis change de côté.","oppositeFile":"ruby-h-split-squat-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:shoulder':{"file":"ruby-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : dos en appui et pieds au sol ; pousse les deux poignées vers le haut."},
 'ruby-h:strideBox':{"file":"ruby-h-strideBox-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cardio boxe dans le vide : alterne les bras et ramène la main en garde entre chaque geste.","oppositeFile":"ruby-h-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:ergellip':{"file":"ruby-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique, les deux pieds sur leurs plateformes et les mains sur les leviers."},
 'ruby-h:cardio-2':{"file":"ruby-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Même elliptique et même posture, fiche et avis distincts."},
 'ruby-h:dead':{"file":"ruby-h-dead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dead bug : bras et jambe opposée, retour au centre, puis inversion.","oppositeFile":"ruby-h-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'ruby-h:rdl':{"file":"ruby-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Recule les hanches, garde la barre près des jambes et le cou dans le prolongement du dos."},
 'ruby-h:bike':{"file":"ruby-h-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis, dos calé et deux pieds sur les pédales."},
 'ruby-h:hip':{"file":"ruby-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pieds en appui sur le plateau ; lève les hanches sans cambrer."},
 'ruby-h:lat':{"file":"ruby-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tire la barre devant toi jusqu’au haut de la poitrine en gardant les cuisses calées."},
 'ruby-h:legext':{"file":"ruby-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tends les genoux en gardant le dos contre le dossier, puis redescends sans laisser tomber la charge."},
 'ruby-h:pec':{"file":"ruby-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les épaules basses et ramène les poignées l’une vers l’autre sans élan."},
 'ruby-h:press':{"file":"ruby-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse les poignées depuis la hauteur des pectoraux ; garde le dos et les pieds en appui."},
 'ruby-h:row':{"file":"ruby-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tire vers le bas des côtes, buste appuyé et pieds au sol."},
 'ruby-h:leg':{"file":"ruby-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les pieds sur le plateau et le dos en appui ; tends les jambes sans verrouiller les genoux."},
 'amber-f:backext':{"file":"amber-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pivote aux hanches puis remonte jusqu’à aligner le buste avec les jambes, sans cambrer."},
 'amber-f:cableone':{"file":"amber-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les appuis et le buste stables ; ramène la poignée vers les côtes."},
 'amber-f:overheadtri':{"file":"amber-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Déplie les coudes en gardant les bras hauts et la corde derrière la tête au départ, sans creuser le dos."},
 'amber-f:cablefly':{"file":"amber-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rapproche les poignées de haut en bas, coudes souples et appuis fixes."},
 'amber-f:strideHinge':{"file":"amber-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Recule les hanches sans bouger les pieds, garde le dos neutre et reviens debout."},
 'amber-f:rear':{"file":"amber-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poitrine appuyée, écarte les poignées à hauteur des épaules sans hausser les épaules."},
 'amber-f:kbdead':{"file":"amber-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Saisis le kettlebell à deux mains et redresse-toi sans cambrer à la fin."},
 'amber-f:dblateral':{"file":"amber-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Monte les haltères sur les côtés à hauteur des épaules, sans élan."},
 'amber-f:tri':{"file":"amber-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension à la corde : garde les coudes près du buste et pousse la corde vers les cuisses."},
 'amber-f:cablebartri':{"file":"amber-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension à la barre droite : déplie les coudes en les gardant près des côtes."},
 'amber-f:cablecrunch':{"file":"amber-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Enroule le buste en rapprochant les côtes du bassin ; garde les genoux posés."},
 'amber-f:strideBalance':{"file":"amber-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le pied d’appui au sol, monte l’autre genou et ouvre les bras."},
 'amber-f:strideAgility':{"file":"amber-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Repère du pas latéral sans saut : ouvre les bras, puis lève-les en V."},
 'amber-f:mobilityAnkle':{"file":"amber-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Assise, mobilise lentement la cheville levée, sans bouger le genou."},
 'amber-f:sledpush':{"file":"amber-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse le traîneau sur ses patins, buste incliné, avec des pas contrôlés."},
 'amber-f:assistpull':{"file":"amber-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Monte en rapprochant les coudes du tronc ; les genoux restent sur le plateau mobile."},
 'amber-f:assistdip':{"file":"amber-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Plie les coudes sans forcer la descente ; mains fixes, genoux en contact avec le plateau."},
 'amber-f:dbrow':{"file":"amber-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le genou et la main en appui sur le banc. Tire l’haltère vers la hanche sans tourner le buste."},
 'amber-f:strideCorePlay-3':{"file":"amber-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"À quatre appuis, garde les mains sous les épaules et les genoux sous les hanches."},
 'amber-f:cardio-1':{"file":"amber-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : deux pieds sur les pédales, mains sur les poignées, vélo visible en entier."},
 'amber-f:wallpress':{"file":"amber-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Monte le ballon tenu de la poitrine au-dessus de la tête, pieds stables, sans le lancer."},
 'amber-f:lyingham':{"file":"amber-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Sans quitter le banc avec le bassin, plie les genoux pour rapprocher les talons des fessiers."},
 'amber-f:cableflylow':{"file":"amber-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rapproche les poignées de bas en haut devant la poitrine, coudes légèrement fléchis, sans tirer avec les biceps."},
 'amber-f:ergrow':{"file":"amber-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse d'abord avec les jambes puis ramène la poignée vers les côtes. Reviens en sens inverse."},
 'amber-f:preacher':{"file":"amber-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde les bras en appui sur le pupitre. Fléchis les coudes puis redescends la barre avec contrôle."},
 'amber-f:ergstairs':{"file":"amber-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Pose les pieds sur les marches et utilise les rampes légèrement pour l’équilibre."},
 'amber-f:ergair':{"file":"amber-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Pédale en accompagnant le mouvement des poignées, avec les deux pieds bien en appui."},
 'amber-f:plank':{"file":"amber-f-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Place les coudes sous les épaules et tiens le corps aligné, sans bloquer la respiration."},
 'amber-f:highrow':{"file":"amber-f-highrow-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Ramène les poignées vers le buste en gardant la poitrine contre le support."},
 'amber-f:strideCircuit-3':{"file":"amber-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Alterne les appuis à gauche et à droite, genou souple à chaque réception."},
 'amber-f:strideDance':{"file":"amber-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Transfère ton poids sur le côté en accompagnant le pas avec les bras."},
 'amber-f:strideRope':{"file":"amber-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Fais tourner la corde avec les poignets et saute juste assez pour la laisser passer."},
 'amber-f:ropewaves':{"file":"amber-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pieds stables, crée des ondulations en levant puis en abaissant les deux cordes."},
 'amber-f:triext':{"file":"amber-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"En gardant les bras en appui sur le coussin, tends les coudes pour pousser les poignées."},
 'amber-f:sandbaglift':{"file":"amber-f-sandbaglift-r1.webp","rev":1,"width":1408,"height":704,"columns":2,"note":"Saisis le sac à deux mains et redresse-toi en poussant dans le sol. Garde le sac près du corps."},
 'amber-f:cableflyhigh':{"file":"amber-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rapproche les poignées vers le bas devant toi, les coudes légèrement fléchis."},
 'amber-f:crunch':{"file":"amber-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Enroule le haut du buste en gardant le bassin sur le siège et les pieds calés."},
 'amber-f:decline':{"file":"amber-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse les poignées vers l’avant et légèrement vers le bas, les pieds bien posés."},
 'amber-f:cablelat':{"file":"amber-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élève le bras sur le côté sans incliner le buste ; contrôle le retour."},
 'amber-f:standingham':{"file":"amber-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Sans déplacer la cuisse, plie le genou pour remonter le talon contre le rouleau."},
 'amber-f:kick':{"file":"amber-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Garde le bassin stable et pousse le levier derrière toi avec la jambe."},
 'amber-f:cablekick':{"file":"amber-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche : tends la jambe derrière toi sans tourner le bassin."},
 'amber-f:straightpull':{"file":"amber-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : amène la barre vers les cuisses, coudes légèrement fléchis et buste stable."},
 'amber-f:strideCoord-2':{"file":"amber-f-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas de côté : lève progressivement les bras en ouvrant l’appui."},
 'amber-f:cablecurl':{"file":"amber-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la poulie basse : monte la poignée sans balancer le buste."},
 'amber-f:cablebarcurl':{"file":"amber-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la barre à la poulie basse : plie les coudes sans balancer le buste."},
 'amber-f:ergski':{"file":"amber-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : ramène les deux poignées vers les cuisses en accompagnant le tirage avec une flexion des hanches."},
 'amber-f:pullover':{"file":"amber-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : accompagne les bras de l’arrière vers l’avant sans décoller le dos."},
 'amber-f:incline':{"file":"amber-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné : pousse les poignées vers le haut, épaules stables contre le banc."},
 'amber-f:curl':{"file":"amber-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl machine : garde les bras sur l’appui et remonte les poignées."},
 'amber-f:mobilityHip':{"file":"amber-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : garde ton appui et laisse la jambe osciller sans forcer."},
 'amber-f:cablelatbar':{"file":"amber-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage à genoux : amène la barre devant toi jusqu’au haut de la poitrine."},
 'amber-f:hack':{"file":"amber-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : garde le dos contre le support et les pieds posés sur la plateforme."},
 'amber-f:smithsquat':{"file":"amber-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : garde les pieds en appui et les genoux dans l’axe des pieds, sans changer le réglage des butées."},
 'amber-f:strideWarm-3':{"file":"amber-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité debout : garde ton appui et bouge seulement la cheville levée."},
 'amber-f:strideCool-3':{"file":"amber-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Retour au calme : mobilise doucement la cheville, sans élan."},
 'amber-f:strideSquat':{"file":"amber-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat au poids du corps : recule les hanches et garde les pieds au sol."},
 'amber-f:strideCircuit-1':{"file":"amber-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat du circuit : fais le même mouvement, à ton rythme."},
 'amber-f:sideplank':{"file":"amber-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Planche latérale : garde le coude sous l’épaule, puis soulève le bassin sans tourner le buste."},
 'amber-f:farmcarry':{"file":"amber-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : avance en regardant devant toi, les charges le long du corps."},
 'amber-f:trxrow':{"file":"amber-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage aux sangles : inclinaison contrôlée, pieds fixes, rapprocher les poignées des côtes."},
 'amber-f:trxpress':{"file":"amber-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé aux sangles : pieds fixes, une poignée par main ; plier les coudes puis repousser."},
 'amber-f:pec':{"file":"amber-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté pectoraux : siège et pieds fixes, rapprocher progressivement les poignées devant le buste."},
 'amber-f:mobilityShoulder':{"file":"amber-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : garder les pieds fixes et parcourir trois positions confortables."},
 'amber-f:strideWarm-2':{"file":"amber-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions, sans forcer."},
 'amber-f:strideCool-2':{"file":"amber-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions, sans forcer."},
 'amber-f:kbgoblet':{"file":"amber-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : même kettlebell contre le buste, deux appuis au sol stables."},
 'amber-f:strideCorePlay-1':{"file":"amber-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : même forme, pieds et épaules gardent leurs appuis, seules les hanches montent."},
 'amber-f:strideMarch':{"file":"amber-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active : alterner la jambe levée et accompagner du bras opposé, un pied reste au sol."},
 'amber-f:strideWarm-1':{"file":"amber-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active : jambes et bras opposés."},
 'amber-f:strideCool-1':{"file":"amber-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active : jambes et bras opposés."},
 'amber-f:strideCoord-1':{"file":"amber-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active : jambes et bras opposés."},
 'amber-f:strideCircuit-2':{"file":"amber-f-strideCircuit-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : appuis au sol stables et corps aligné, fléchir les coudes puis repousser."},
 'amber-f:strideWallPush':{"file":"amber-f-strideCircuit-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : fléchir les coudes puis repousser."},
 'amber-f:pal':{"file":"amber-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : câble tendu de côté, mains rapprochées, extension devant sans rotation."},
 'amber-f:lateral':{"file":"amber-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale assise : coussins symétriques, pieds et siège fixes."},
 'amber-f:cablepress':{"file":"amber-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé aux poulies : deux câbles distincts, position décalée stable."},
 'amber-f:seatedcalf':{"file":"amber-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds sur la plateforme, talons relevés, levier sous la charge."},
 'amber-f:hammercurl':{"file":"amber-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : prise neutre, même position du buste et des pieds."},
 'amber-f:dbpress':{"file":"amber-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : même banc et appuis, pousser les haltères au-dessus de la poitrine."},
 'amber-f:lowrow':{"file":"amber-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal bas : appuis, siège et buste stables ; poignée ramenée vers le ventre."},
 'amber-f:facepull':{"file":"amber-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : corde sur poulie haute, coudes ouverts, pieds stables."},
 'amber-f:cableezcurl':{"file":"amber-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre EZ : câble sur poulie basse, flexion des coudes sans balancement."},
 'amber-f:abduct':{"file":"amber-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abducteurs : coussins à l’extérieur des cuisses, ouverture, siège fixe."},
 'amber-f:adduct':{"file":"amber-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs : coussins à l’intérieur des cuisses, fermeture, siège fixe."},
 'amber-f:legext':{"file":"amber-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de jambes : les cuisses restent appuyées, rouleau devant le bas des jambes."},
 'amber-f:belt':{"file":"amber-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat avec ceinture : chaîne attachée à la ceinture, pieds et plateforme stables."},
 'amber-f:barpullover':{"file":"amber-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre : même banc et appuis, les bras se déplacent en arc."},
 'amber-f:walkmill':{"file":"amber-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Tapis de marche : foulée naturelle, totalité de la machine et appuis visibles."},
 'amber-f:stepup':{"file":"amber-f-stepup-side-r4.webp","rev":4,"width":2304,"height":768,"columns":3,"note":"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.","oppositeFile":"amber-f-stepup-side-opposite-r4.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'amber-f:split-squat':{"file":"amber-f-split-squat-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"oppositeFile":"amber-f-split-squat-below-b-r2.webp","centreFile":"amber-f-split-squat-above-b-r2.webp","poseCycle":"split-squat-lateral","labels":["Départ côté A","Descente côté A","Descente côté B","Départ côté B"],"note":"Pied arrière sur le banc, pied avant à plat. Termine le mouvement d’un côté avant de changer de jambe."},
 'amber-f:reverse-lunge':{"file":"amber-f-reverse-lunge-r1.webp","rev":1,"width":1448,"height":724,"columns":2,"note":"Fente arrière en alternance : pied avant à plat, buste face caméra, retour debout entre les côtés.","oppositeFile":"amber-f-reverse-lunge-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-f:strideCorePlay-2':{"file":"amber-f-bird-r1.webp","rev":2,"width":1448,"height":724,"columns":2,"note":"Variante de gainage Bird dog : retours au centre, appuis opposés.","oppositeFile":"amber-f-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-f:smithbench':{"file":"amber-f-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : deux butées orange fixes, une sur chaque rail ; seule la barre descend."},
 'amber-f:ham':{"file":"amber-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : cale-cuisses et siège fixes, le rouleau accompagne le bas des jambes."},
 'amber-f:shoulder':{"file":"amber-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules assis : dossier et pieds fixes, levier de la machine en mouvement."},
 'amber-f:hip':{"file":"amber-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust guidé : pieds sur le plateau, dos appuyé et coussin au niveau des hanches."},
 'amber-f:glutebridge':{"file":"amber-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds et épaules gardent leurs appuis, seules les hanches montent."},
 'amber-f:press':{"file":"amber-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : assise, pieds et dos restent en appui ; les leviers avancent."},
 'amber-f:calf':{"file":"amber-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : avant des pieds sur le même support, montée des talons."},
 'amber-f:bird':{"file":"amber-f-bird-r1.webp","rev":2,"width":1448,"height":724,"columns":2,"note":"Bird dog : bras et jambe opposée, retour à quatre pattes avant de changer de côté.","oppositeFile":"amber-f-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-f:dead':{"file":"amber-f-dead-r1.webp","rev":1,"width":1448,"height":724,"columns":2,"note":"Dead bug : bras et jambe opposée, retour au centre, puis inversion.","oppositeFile":"amber-f-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-f:strideBox':{"file":"amber-f-strideBox-r1.webp","rev":1,"width":1448,"height":724,"columns":2,"note":"Cardio boxe : les deux bras alternent, avec retour en garde.","oppositeFile":"amber-f-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-f:leg':{"file":"amber-f-leg-assets-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : siège et rails fixes, deux pieds en appui sur le plateau."},
 'amber-f:bike':{"file":"amber-f-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis, deux pieds sur les pédales et dos appuyé."},
 'amber-f:ergellip':{"file":"amber-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : deux chaussures sur les plateformes, deux mains sur les leviers."},
 'amber-f:cardio-2':{"file":"amber-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Même elliptique et même posture, fiche et avis distincts."},
 'amber-f:row':{"file":"amber-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : buste contre le support, assise et poulie fixes, poignée ramenée aux côtes."},
 'amber-f:rdl':{"file":"amber-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain : charnière de hanches, pieds plantés et barre près des jambes."},
 'amber-f:lat':{"file":"amber-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : siège et cale-cuisses constants, trajectoire de la barre vers le haut de la poitrine."},
 'amber-h:split-squat':{"file":"amber-h-split-squat-r1.webp","rev":1,"width":1448,"height":724,"columns":2,"note":"Squat bulgare : pied arrière sur le banc, alternance des appuis et retour au centre.","oppositeFile":"amber-h-split-squat-opposite-r1.webp","labels":["Centre","Côté A","Côté B"],"centreSource":0},
 'amber-h:cablecrunch':{"file":"amber-h-cablecrunch-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Crunch à la poulie : départ conservé ; pile de poids soulevée sur la position enroulée, genoux et appuis fixes.","sideAFile":"amber-h-cablecrunch-finish-r2.webp"},
 'amber-h:stepup':{"file":"amber-h-stepup-side-r3.webp","rev":3,"width":2304,"height":768,"columns":3,"note":"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.","oppositeFile":"amber-h-stepup-side-opposite-r3.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'amber-h:strideRope':{"file":"amber-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde à sauter : petits sauts sur les deux pieds, épaules relâchées."},
 'amber-h:triext':{"file":"amber-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la machine : garde les coudes en appui et contrôle le retour."},
 'amber-h:strideHinge':{"file":"amber-h-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Charnière de hanches : recule les hanches, genoux souples, sans arrondir le dos."},
 'amber-h:strideCorePlay-3':{"file":"amber-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Place-toi à quatre appuis, mains sous les épaules et genoux sous les hanches."},
 'amber-h:strideDance':{"file":"amber-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Danse : transfère le poids puis allonge le bras en diagonale."},
 'amber-h:ergrow':{"file":"amber-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : fléchis les genoux au départ, pousse avec les jambes puis ramène la poignée."},
 'amber-h:strideWarm-3':{"file":"amber-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : appuie-toi sur une jambe et fais bouger la cheville levée sans élan."},
 'amber-h:dbshoulder':{"file":"amber-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules assis : garde le dos en appui et pousse les haltères au-dessus de toi."},
 'amber-h:cardio-1':{"file":"amber-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis : pieds sur les pédales, tiens le guidon et pédale à un rythme confortable."},
 'amber-h:strideCool-3':{"file":"amber-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : appuie-toi sur une jambe et fais bouger la cheville levée sans élan."},
 'amber-h:strideCorePlay-1':{"file":"amber-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : mêmes appuis, monte puis repose les hanches avec contrôle."},
 'amber-h:strideBalance':{"file":"amber-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre : fixe un point, monte un genou et garde l’appui stable."},
 'amber-h:strideAgility':{"file":"amber-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Coordination latérale : ouvre un appui et lève les bras progressivement."},
 'amber-h:strideCircuit-2':{"file":"amber-h-strideCircuit-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : garde le corps aligné, rapproche la poitrine du mur puis repousse."},
 'amber-h:strideCoord-2':{"file":"amber-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas de côté : lève progressivement les bras en ouvrant l’appui."},
 'amber-h:strideCircuit-3':{"file":"amber-h-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Patineur : transfère le poids d’un côté à l’autre sans perdre l’équilibre."},
 'amber-h:strideCircuit-1':{"file":"amber-h-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat au poids du corps : recule les hanches et garde les pieds bien au sol."},
 'amber-h:strideMarch':{"file":"amber-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active sur place : alterne les jambes et accompagne le mouvement avec les bras."},
 'amber-h:strideWallPush':{"file":"amber-h-strideCircuit-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : garde le corps aligné, rapproche la poitrine du mur puis repousse."},
 'amber-h:strideSquat':{"file":"amber-h-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat au poids du corps : recule les hanches et garde les pieds bien au sol."},
 'amber-h:strideWarm-1':{"file":"amber-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active sur place : alterne les jambes et accompagne le mouvement avec les bras."},
 'amber-h:strideCool-1':{"file":"amber-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active sur place : alterne les jambes et accompagne le mouvement avec les bras."},
 'amber-h:strideCoord-1':{"file":"amber-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche active sur place : alterne les jambes et accompagne le mouvement avec les bras."},
 'amber-h:strideCorePlay-2':{"file":"amber-h-bird-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Variante de gainage Bird dog : mêmes appuis opposés, repasse par le centre pour inverser.","oppositeFile":"amber-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-h:bird':{"file":"amber-h-bird-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Bird dog : tends le bras et la jambe opposée, puis reviens au centre et change de côté.","oppositeFile":"amber-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-h:dead':{"file":"amber-h-dead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dead bug : allonge le bras et la jambe opposée, puis inverse en repassant au centre.","oppositeFile":"amber-h-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-h:strideBox':{"file":"amber-h-strideBox-r1.webp","rev":1,"width":1408,"height":704,"columns":2,"note":"Cardio boxe : garde tes appuis et repasse en garde entre les coups des deux côtés.","oppositeFile":"amber-h-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'amber-h:cableone':{"file":"amber-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras à la poulie : maintiens tes appuis et ramène le coude près du buste."},
 'amber-h:crunch':{"file":"amber-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la machine : rapproche les côtes du bassin sans tirer du cou."},
 'amber-h:glutebridge':{"file":"amber-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : garde les pieds en place et monte les hanches sans cambrer."},
 'amber-h:cablefly':{"file":"amber-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés à la poulie : rapproche les deux poignées en gardant les coudes souples."},
 'amber-h:cablepress':{"file":"amber-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé à la poulie : garde une fente stable et pousse les poignées devant toi."},
 'amber-h:plank':{"file":"amber-h-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Planche : appuie-toi sur les avant-bras et garde le corps aligné."},
 'amber-h:highrow':{"file":"amber-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à la machine : garde les pieds posés et ramène les coudes vers le bas."},
 'amber-h:belt':{"file":"amber-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Belt squat : garde les pieds stables, la ceinture attachée et descends sans relâcher le buste."},
 'amber-h:mobilityHip':{"file":"amber-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : garde ton appui et laisse la jambe osciller sans forcer."},
 'amber-h:mobilityAnkle':{"file":"amber-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : alterne pointe vers le bas et pointe vers le haut."},
 'amber-h:mobilityShoulder':{"file":"amber-h-mobilityShoulder-r1.webp","rev":1,"width":2112,"height":704,"columns":3,"note":"Mobilité des épaules : des bras le long du corps aux bras en haut, sans forcer."},
 'amber-h:wallpress':{"file":"amber-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé au ballon : pousse le ballon au-dessus de la tête sans cambrer."},
 'amber-h:cableflylow':{"file":"amber-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies basses : rapproche les poignées devant la poitrine, coudes souples."},
 'amber-h:dblateral':{"file":"amber-h-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : amène les haltères à hauteur d’épaule sans hausser les épaules."},
 'amber-h:pal':{"file":"amber-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : tends les bras devant toi sans laisser le câble tourner ton buste."},
 'amber-h:decline':{"file":"amber-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné à la machine : garde le dos en appui et contrôle le retour des poignées."},
 'amber-h:strideWarm-2':{"file":"amber-h-mobilityShoulder-r1.webp","rev":1,"width":2112,"height":704,"columns":3,"note":"Même mouvement de mobilité des épaules."},
 'amber-h:strideCool-2':{"file":"amber-h-mobilityShoulder-r1.webp","rev":1,"width":2112,"height":704,"columns":3,"note":"Même mouvement de mobilité des épaules."},
 'amber-h:trxpress':{"file":"amber-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes avec sangles : garde le corps aligné et plie les coudes pour approcher la poitrine des mains."},
 'amber-h:sandbaglift':{"file":"amber-h-sandbaglift-r1.webp","rev":1,"width":1280,"height":640,"columns":2,"note":"Soulevé de sac : garde le sac près du corps et redresse-toi en poussant dans le sol."},
 'amber-h:sledpush':{"file":"amber-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau : avance à pas courts en gardant les bras en appui."},
 'amber-h:kbdead':{"file":"amber-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de kettlebell : recule les hanches puis redresse-toi sans cambrer."},
 'amber-h:kbgoblet':{"file":"amber-h-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : tiens la kettlebell près de la poitrine et garde les pieds bien en appui."},
 'amber-h:ergair':{"file":"amber-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo à air : mains sur les poignées, pieds sur les pédales."},
 'amber-h:ergstairs':{"file":"amber-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier : monte d’un pas stable et garde le buste droit."},
 'amber-h:walkmill':{"file":"amber-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Tapis de marche : adopte une foulée naturelle et reste au milieu du tapis."},
 'amber-h:overheadtri':{"file":"amber-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps au-dessus de la tête : garde les coudes stables."},
 'amber-h:ergski':{"file":"amber-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : ramène les poignées vers les cuisses en accompagnant le tirage avec une flexion des hanches."},
 'amber-h:ropewaves':{"file":"amber-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cordes ondulatoires : ancre les pieds et garde les genoux souples."},
 'amber-h:cableflyhigh':{"file":"amber-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies hautes : rapproche les poignées devant toi, coudes légèrement fléchis."},
 'amber-h:cablebartri':{"file":"amber-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la barre : fixe les coudes près du buste et tends les avant-bras."},
 'amber-h:backext':{"file":"amber-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos au banc : garde les pieds ancrés et remonte jusqu’à aligner le buste avec les jambes."},
 'amber-h:straightpull':{"file":"amber-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : amène la barre vers les cuisses, coudes légèrement fléchis et buste stable."},
 'amber-h:cablebarcurl':{"file":"amber-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la barre à la poulie basse : plie les coudes sans balancer le buste."},
 'amber-h:standingham':{"file":"amber-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : garde la jambe d’appui stable et plie le genou de la jambe de travail."},
 'amber-h:cablelat':{"file":"amber-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale à la poulie : lève le bras sur le côté jusqu’à hauteur d’épaule sans hausser l’épaule."},
 'amber-h:preacher':{"file":"amber-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : garde les coudes en appui sur le coussin."},
 'amber-h:dbrow':{"file":"amber-h-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un haltère : main et genou stables, mène le coude près du buste."},
 'amber-h:hammercurl':{"file":"amber-h-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : garde les poignets neutres et les coudes près du buste."},
 'amber-h:hip':{"file":"amber-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust guidé : pousse avec les pieds et remonte les hanches sans cambrer."},
 'amber-h:kick':{"file":"amber-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche guidée : pieds et buste stables, pousse la jambe de travail vers l’arrière."},
 'amber-h:rear':{"file":"amber-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Oiseau à la machine : ouvre les bras sans décoller le buste."},
 'amber-h:assistpull':{"file":"amber-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée : genoux sur le coussin, tire les coudes vers le bas."},
 'amber-h:tri':{"file":"amber-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Triceps à la corde : garde les coudes près du buste et tends les bras."},
 'amber-h:lyingham':{"file":"amber-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : garde le bassin posé et ramène le rouleau vers toi."},
 'amber-h:pec':{"file":"amber-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté à la machine : rapproche les bras en gardant le dos calé."},
 'amber-h:lateral':{"file":"amber-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales à la machine : monte les coudes sans hausser les épaules."},
 'amber-h:adduct':{"file":"amber-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs : rapproche les jambes sans décoller le dos."},
 'amber-h:legext':{"file":"amber-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de jambes : garde les cuisses sur le siège et lève le rouleau."},
 'amber-h:calf':{"file":"amber-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : reste sur l’avant des pieds et élève les talons."},
 'amber-h:seatedcalf':{"file":"amber-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : garde l’avant des pieds sur la plateforme et élève les talons."},
 'amber-h:shoulder':{"file":"amber-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : dos calé, pousse les poignées au-dessus de la tête."},
 'amber-h:assistdip':{"file":"amber-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : garde les genoux sur le coussin et plie les coudes pour descendre."},
 'amber-h:barpullover':{"file":"amber-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre : abaisse la barre derrière la tête en gardant les bras légèrement fléchis."},
 'amber-h:smithsquat':{"file":"amber-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : pieds stables, accompagne la barre sur ses rails."},
 'amber-h:cablecurl':{"file":"amber-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la poulie basse : monte la poignée sans balancer le buste."},
 'amber-h:cablekick':{"file":"amber-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche : tends la jambe derrière toi sans tourner le bassin."},
 'amber-h:lowrow':{"file":"amber-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal bas : ramène la poignée près du ventre en gardant les pieds en place."},
 'amber-h:curl':{"file":"amber-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl machine : garde les bras sur l’appui et remonte les poignées."},
 'amber-h:trxrow':{"file":"amber-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage aux sangles : garde les pieds fixes et rapproche le torse des poignées."},
 'amber-h:pullover':{"file":"amber-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : accompagne les bras de l’arrière vers l’avant sans décoller le dos."},
 'amber-h:facepull':{"file":"amber-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage visage : ramène les deux extrémités de la corde vers le visage, appuis stables."},
 'amber-h:dbpress':{"file":"amber-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : rapproche les haltères au-dessus de la poitrine, pieds ancrés."},
 'amber-h:incline':{"file":"amber-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné : pousse les poignées vers le haut, épaules stables contre le banc."},
 'amber-h:ham':{"file":"amber-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : ramène les talons vers le siège sans décoller les cuisses."},
 'amber-h:cableezcurl':{"file":"amber-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl EZ à la poulie : garde les coudes près du corps et les pieds stables."},
 'amber-h:press':{"file":"amber-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : dos contre le dossier, pousse les poignées devant toi."},
 'amber-h:abduct':{"file":"amber-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abducteurs : ouvre les genoux avec le dos maintenu contre le dossier."},
 'amber-h:cablelatbar':{"file":"amber-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage poulie haute à genoux : amène la barre devant toi, jusqu’au haut de la poitrine."},
 'amber-h:hack':{"file":"amber-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : garde les pieds en place sur la plateforme et laisse le chariot descendre sans rebond."},
 'amber-h:row':{"file":"amber-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : rapproche la poignée des côtes, pieds stables."},
 'amber-h:leg':{"file":"amber-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : pieds stables, accompagne le chariot dans les deux sens."},
 'amber-h:lat':{"file":"amber-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : ramène la barre devant toi, jusqu’au haut de la poitrine."},
 'amber-h:bike':{"file":"amber-h-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis : pieds sur les pédales, dos en appui."},
 'amber-h:ergellip':{"file":"amber-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : pieds sur les plateformes, mains sur les poignées."},
 'amber-h:cardio-2':{"file":"amber-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : même geste et image que la fiche de la machine."},
 'amber-h:smithbench':{"file":"amber-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : pieds et butées restent en place, seule la barre coulisse."},
 'amber-h:rdl':{"file":"amber-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain : recule les hanches avec les genoux légèrement fléchis."},
 'amber-h:sideplank':{"file":"amber-h-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Planche latérale : coude sous l’épaule, bassin soulevé et appuis fixes."},
 'amber-h:farmcarry':{"file":"amber-h-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : marche en regardant devant toi, charges près du corps."},
 'gold-f:reverse-lunge':{"file":"gold-f-reverse-lunge-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Fente arrière : garde le pied avant à plat, puis alterne en revenant debout.","oppositeFile":"gold-f-reverse-lunge-opposite-r1.webp","labels":["Centre","Côté A","Côté B"],"compareOrder":[1,0,2]},
 'gold-f:stepup':{"file":"gold-f-stepup-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pars face au step, les deux pieds au sol. Monte puis redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"gold-f-stepup-opposite-r1.webp","labels":["Appui côté A","Debout sur la marche","Appui côté B","Départ au sol"],"centreFile":"gold-f-stepup-floor-r2.webp","playSequence":[3,0,1,0,3,2,1,2]},
 'gold-f:split-squat':{"file":"gold-f-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Squat bulgare : pied arrière sur le banc, pied avant à plat. Change de jambe en repassant par le centre.","oppositeFile":"gold-f-split-squat-opposite-r1.webp","centreFile":"gold-f-split-squat-centre-r1.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"compareOrder":[0,1,3,2]},
 'gold-f:strideCoord-2':{"file":"gold-f-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Coordination : ouvre une jambe sur le côté en levant progressivement les bras."},
 'gold-f:strideDance':{"file":"gold-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Danse : transfère le poids puis allonge le bras en diagonale."},
 'gold-f:strideRope':{"file":"gold-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde : fais de petits sauts et tourne surtout avec les poignets."},
 'gold-f:strideCircuit-3':{"file":"gold-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Patineur : transfère le poids de gauche à droite avec un appui stable."},
 'gold-f:strideAgility':{"file":"gold-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Agilité sans saut : ouvre un pied sur le côté et garde le poids sur le pied d’appui."},
 'gold-f:strideBox':{"file":"gold-f-strideBox-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Boxe cardio : retourne en garde entre chaque coup et alterne les deux bras.","oppositeFile":"gold-f-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-f:sledpush':{"file":"gold-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau : pousse régulièrement avec les jambes et garde les mains sur les montants."},
 'gold-f:cablebartri':{"file":"gold-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la barre : pousse jusqu’aux cuisses, coudes près du corps."},
 'gold-f:strideBalance':{"file":"gold-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre : fixe un point et lève un genou sans déplacer le pied d’appui."},
 'gold-f:strideWarm-3':{"file":"gold-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilise la cheville sans faire bouger le genou relevé."},
 'gold-f:cardio-1':{"file":"gold-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis : garde le bassin stable et pédale sans à-coups."},
 'gold-f:strideCorePlay-3':{"file":"gold-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Quatre appuis : mains sous les épaules et genoux sous les hanches."},
 'gold-f:kbgoblet':{"file":"gold-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : tiens la kettlebell près de la poitrine et garde les pieds à plat."},
 'gold-f:strideCool-3':{"file":"gold-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilise la cheville sans faire bouger le genou relevé."},
 'gold-f:highrow':{"file":"gold-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à la machine : ramène les poignées vers toi sans décoller le buste de l’appui."},
 'gold-f:cablefly':{"file":"gold-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies : rapproche les poignées devant toi en gardant les appuis."},
 'gold-f:preacher':{"file":"gold-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : garde les bras sur l’appui et fléchis les coudes."},
 'gold-f:assistpull':{"file":"gold-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée : tire les coudes vers le bas, les genoux toujours sur le support."},
 'gold-f:strideHinge':{"file":"gold-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Charnière de hanche : recule les hanches sans arrondir le dos."},
 'gold-f:mobilityShoulder':{"file":"gold-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : monte les bras progressivement sans hausser les épaules."},
 'gold-f:mobilityAnkle':{"file":"gold-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de la cheville : pointe puis remonte les orteils, sans déplacer le genou."},
 'gold-f:walkmill':{"file":"gold-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : garde le regard devant et une foulée naturelle."},
 'gold-f:kbdead':{"file":"gold-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre kettlebell : recule les hanches, saisis la poignée, puis redresse-toi sans élan."},
 'gold-f:dbshoulder':{"file":"gold-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : pousse les deux haltères vers le haut, dos en appui."},
 'gold-f:strideWarm-2':{"file":"gold-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : monte les bras progressivement sans hausser les épaules."},
 'gold-f:strideCool-2':{"file":"gold-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : monte les bras progressivement sans hausser les épaules."},
 'gold-f:belt':{"file":"gold-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat à la ceinture : garde les pieds bien à plat et remonte en poussant dans le sol."},
 'gold-f:triext':{"file":"gold-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la machine : garde les bras sur l’appui et déroule les coudes."},
 'gold-f:ropewaves':{"file":"gold-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cordes ondulatoires : garde les appuis et crée les vagues avec les bras."},
 'gold-f:ergair':{"file":"gold-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo à air : garde les pieds sur les pédales et accompagne le mouvement avec les bras."},
 'gold-f:ergstairs':{"file":"gold-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier : pose le pied sur la marche et garde un appui léger sur les rails."},
 'gold-f:ergrow':{"file":"gold-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pousse d’abord avec les jambes puis ramène la poignée vers les côtes."},
 'gold-f:plank':{"file":"gold-f-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Gainage : aligne épaules, hanches et chevilles, et respire sans cambrer."},
 'gold-f:strideMarch':{"file":"gold-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alterne bras et jambe opposés."},
 'gold-f:strideSquat':{"file":"gold-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat libre : fléchis genoux et hanches, pieds à plat."},
 'gold-f:glutebridge':{"file":"gold-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : décolle les hanches en gardant les appuis."},
 'gold-f:strideWallPush':{"file":"gold-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes au mur : garde le corps aligné, fléchis les coudes et repousse."},
 'gold-f:strideWarm-1':{"file":"gold-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alterne bras et jambe opposés."},
 'gold-f:strideCool-1':{"file":"gold-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alterne bras et jambe opposés."},
 'gold-f:strideCoord-1':{"file":"gold-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alterne bras et jambe opposés."},
 'gold-f:strideCircuit-1':{"file":"gold-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat libre : fléchis genoux et hanches, pieds à plat."},
 'gold-f:strideCorePlay-1':{"file":"gold-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : décolle les hanches en gardant les appuis."},
 'gold-f:strideCircuit-2':{"file":"gold-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes au mur : garde le corps aligné, fléchis les coudes et repousse."},
 'gold-f:straightpull':{"file":"gold-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : amène la barre vers les cuisses, coudes légèrement fléchis."},
 'gold-f:cablecrunch':{"file":"gold-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch poulie : enroule le buste en gardant la corde près de la tête."},
 'gold-f:standingham':{"file":"gold-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : fléchis un genou pendant que l’autre pied reste au sol."},
 'gold-f:cablebarcurl':{"file":"gold-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre à la poulie basse : plie les coudes sans balancer le buste."},
 'gold-f:cablelat':{"file":"gold-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale à la poulie : lève le bras à hauteur de l’épaule sans élan."},
 'gold-f:decline':{"file":"gold-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné à la machine : pousse les poignées, le dos en appui sur le dossier."},
 'gold-f:sandbaglift':{"file":"gold-f-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé avec sac : garde le sac près de toi, saisis les deux poignées et redresse-toi sans tirer avec les bras."},
 'gold-f:cableflylow':{"file":"gold-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies basses : rapproche les poignées vers le haut de la poitrine en gardant tes appuis."},
 'gold-f:dblateral':{"file":"gold-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale avec haltères : monte sans élan jusqu’à hauteur des épaules."},
 'gold-f:cableflyhigh':{"file":"gold-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies hautes : rapproche les poignées vers le bas sans déplacer les pieds."},
 'gold-f:cablelatbar':{"file":"gold-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : ramène la barre devant le haut de la poitrine en gardant les appuis."},
 'gold-f:cableone':{"file":"gold-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage à une main : ramène le coude près des côtes, épaules stables et appuis fixes."},
 'gold-f:wallpress':{"file":"gold-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé au ballon : pousse le ballon au-dessus de la tête en gardant les deux pieds au sol."},
 'gold-f:dbpress':{"file":"gold-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : garde les pieds au sol et pousse les deux haltères au-dessus de la poitrine."},
 'gold-f:barpullover':{"file":"gold-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre : guide la barre en arc, coudes légèrement fléchis, sans cambrer davantage."},
 'gold-f:cablepress':{"file":"gold-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé aux poulies : garde le buste stable, tends les bras devant toi et reviens sans lâcher la tension."},
 'gold-f:hammercurl':{"file":"gold-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : fléchis les coudes en gardant les paumes face à face et les coudes près du corps."},
 'gold-f:kick':{"file":"gold-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension fessiers à la machine : garde les appuis et repousse le rouleau avec la jambe sans creuser le dos."},
 'gold-f:tri':{"file":"gold-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : garde les coudes le long du corps et déplie les avant-bras."},
 'gold-f:overheadtri':{"file":"gold-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps au-dessus de la tête : garde les coudes stables et déplie les avant-bras."},
 'gold-f:pal':{"file":"gold-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : tends les bras devant toi sans laisser la poulie faire tourner ton buste."},
 'gold-f:trxpress':{"file":"gold-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé TRX : baisse la poitrine entre les poignées, corps aligné, sans déplacer les pieds."},
 'gold-f:seatedcalf':{"file":"gold-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : garde l’avant du pied sur le support et soulève les talons."},
"emerald-h:future-bench-incline-pushup":{"file":"future-viren-bench-incline-pushup-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Garde les mains et les pieds en place. Descends la poitrine vers le banc sans casser l’alignement du corps."},
"emerald-h:future-rear-fly-db":{"file":"future-viren-rear-fly-db-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Garde le buste incliné et les coudes légèrement fléchis. Écarte les bras sans tirer les haltères vers les côtes."},
"emerald-h:future-spider-curl-db":{"file":"future-viren-spider-curl-db-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Appuie la poitrine contre le banc incliné. Plie les coudes sans balancer les épaules."},
"emerald-h:future-parallel-bar-dips":{"file":"future-viren-parallel-bar-dips-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Version sans assistance. Contrôle la descente et garde une amplitude où le geste reste maîtrisé."},
"emerald-h:future-db-pullover-bench":{"file":"future-viren-db-pullover-bench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Allonge-toi sur le banc. Garde une légère flexion des coudes et guide l’haltère en arc sans creuser le dos."},
 'gold-f:sideplank':{"file":"gold-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage latéral : place le coude sous l’épaule, puis soulève le bassin en alignant épaules, hanches et chevilles."},
 'gold-f:mobilityHip':{"file":"gold-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : utilise l’appui et balance la jambe vers l’avant puis l’arrière sans élan."},
 'gold-f:adduct':{"file":"gold-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs : rapproche les genoux contre les coussins, en gardant le dos posé."},
 'gold-f:cablekick':{"file":"gold-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie : pousse la jambe vers l’arrière sans creuser le dos."},
 'gold-f:lateral':{"file":"gold-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : monte les bras jusqu’à hauteur des épaules sans hausser les épaules."},
 'gold-f:facepull':{"file":"gold-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face Pull : tire la corde vers ton visage, coudes ouverts, en gardant les appuis."},
 'gold-f:lyingham':{"file":"gold-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : garde les hanches posées et fléchis les genoux."},
 'gold-f:ergski':{"file":"gold-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ski erg : tire les poignées vers les cuisses, pieds stables."},
 'gold-f:farmcarry':{"file":"gold-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : regarde devant toi et marche en gardant les bras le long du corps."},
 'gold-f:trxrow':{"file":"gold-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage TRX : ramène les poignées près des côtes, corps aligné."},
 'gold-f:crunch':{"file":"gold-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch machine : fléchis le buste en gardant les appuis stables."},
 'gold-f:cablecurl':{"file":"gold-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl unilatéral à la poulie basse : monte la poignée sans balancer le buste."},
 'gold-f:bird':{"file":"gold-f-bird-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Bird dog : tends un bras et la jambe opposée sans tourner le bassin.","oppositeFile":"gold-f-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-f:strideCorePlay-2':{"file":"gold-f-strideCorePlay-2-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Bird dog : stabilise la main et le genou d’appui.","oppositeFile":"gold-f-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-f:dead':{"file":"gold-f-dead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dead bug : allonge le bras et la jambe opposée, puis reviens au centre.","oppositeFile":"gold-f-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-f:calf':{"file":"gold-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : avant des pieds en appui, relève les talons."},
 'gold-f:ham':{"file":"gold-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : garde le dos contre le siège et plie les genoux."},
 'gold-f:pullover':{"file":"gold-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : ramène la barre devant toi sans décoller le dos."},
 'gold-f:incline':{"file":"gold-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné : pousse les poignées vers le haut et l’avant."},
 'gold-f:rear':{"file":"gold-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Oiseau à la machine : ouvre les bras sans hausser les épaules."},
 'gold-f:barbench':{"file":"gold-f-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché à la barre : garde les pieds au sol et contrôle la descente."},
 'gold-f:cableezcurl':{"file":"gold-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre EZ à la poulie basse : monte sans balancer le buste."},
 'gold-f:smithbench':{"file":"gold-f-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : règle les deux butées à la même hauteur."},
 'gold-f:smithsquat':{"file":"gold-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : règle les deux butées et garde les pieds à plat."},
 'gold-f:lowrow':{"file":"gold-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : ramène la poignée près des côtes, buste stable."},
 'gold-f:curl':{"file":"gold-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl assis à la machine : garde les coudes en appui."},
 'gold-f:hack':{"file":"gold-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : pieds en appui, contrôle la descente du chariot."},
 'gold-f:pec':{"file":"gold-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pec deck : rapproche les poignées, avec les coudes souples."},
 'gold-f:assistdip':{"file":"gold-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : garde les genoux sur le plateau et contrôle la descente."},
 'gold-f:rdl':{"file":"gold-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre roumain : recule les hanches et garde la barre près des jambes."},
 'gold-f:dbrow':{"file":"gold-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haltère : garde la main et le genou en appui sur le banc."},
 'gold-f:ergellip':{"file":"gold-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : pieds en appui sur les pédales, mains sur les leviers."},
 'gold-f:abduct':{"file":"gold-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abducteurs assis : ouvre les genoux sans bouger le dos."},
 'gold-f:legext':{"file":"gold-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des jambes : tends les jambes sans décoller le dos du dossier."},
 'gold-f:bike':{"file":"gold-f-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis : cale le dos contre le dossier et garde les pieds sur les pédales."},
 'gold-f:hip':{"file":"gold-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust : pousse avec les pieds et soulève les hanches sans cambrer."},
 'gold-f:backext':{"file":"gold-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos : remonte jusqu’à l’alignement du buste et des jambes."},
 'gold-f:cardio-2':{"file":"gold-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Une seule pose fixe : mains sur les leviers et pieds sur les pédales."},
 'gold-f:press':{"file":"gold-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : garde le dos en appui et pousse les deux poignées."},
 'gold-f:leg':{"file":"gold-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : pieds à plat sur la plateforme, contrôle la descente."},
 'gold-f:row':{"file":"gold-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : ramène la poignée près des côtes sans élan."},
 'gold-f:lat':{"file":"gold-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : ramène la barre devant toi, jusqu’au haut de la poitrine."},
 'gold-f:shoulder':{"file":"gold-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : pousse les deux poignées au-dessus de la tête, pieds stables."},
 'gold-h:kick':{"file":"gold-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la machine : repousse le rouleau avec la jambe, sans cambrer."},
 'gold-h:standingham':{"file":"gold-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : fléchis le genou sans déplacer le pied d’appui."},
 'gold-h:smithsquat':{"file":"gold-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : vérifie que les deux butées sont à la même hauteur, puis fléchis avec les talons en appui."},
 'gold-h:stepup':{"file":"gold-h-stepup-side-r4.webp","rev":4,"width":2304,"height":768,"columns":3,"note":"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.","oppositeFile":"gold-h-stepup-side-opposite-r4.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'gold-h:split-squat':{"file":"gold-h-split-squat-r1.webp","rev":1,"width":1448,"height":724,"columns":2,"note":"Squat bulgare : pied arrière sur le banc, pied avant à plat. Change de jambe en repassant par le centre.","oppositeFile":"gold-h-split-squat-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:cablebartri':{"file":"gold-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps à la barre droite : tend les bras en gardant les coudes près des côtes."},
 'gold-h:strideCoord-2':{"file":"gold-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas latéral sans saut : garde un pied en appui et lève les bras en deux temps."},
 'gold-h:strideAgility':{"file":"gold-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas latéral sans saut : écarte un pied et ouvre les bras sans déplacer l’autre pied."},
 'gold-h:sledpush':{"file":"gold-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée de traîneau : pousse sur les jambes, mains fixes sur les montants."},
 'gold-h:dbshoulder':{"file":"gold-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules aux haltères : pousse au-dessus de la tête, pieds stables."},
 'gold-h:strideHinge':{"file":"gold-h-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Charnière de hanches : recule les fesses et incline le buste sans arrondir le dos."},
 'gold-h:strideSquat':{"file":"gold-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat poids du corps : fléchis les jambes, talons au sol."},
 'gold-h:hammercurl':{"file":"gold-h-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : paumes face à face, monte sans balancer le buste."},
 'gold-h:dblateral':{"file":"gold-h-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales aux haltères : lève les bras jusqu’à la hauteur des épaules."},
 'gold-h:strideCircuit-1':{"file":"gold-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:strideCircuit-2':{"file":"gold-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:smithbench':{"file":"gold-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : règle les deux butées à la même hauteur avant de commencer."},
 'gold-h:dbpress':{"file":"gold-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : garde les pieds au sol et pousse les deux haltères sans élan."},
 'gold-h:barpullover':{"file":"gold-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over barre EZ : garde les coudes souples et contrôle le mouvement derrière la tête."},
 'gold-h:strideCircuit-3':{"file":"gold-h-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pas de patineur : alterne l’appui de gauche à droite."},
 'gold-h:trxpress':{"file":"gold-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse TRX : corps aligné, fléchis les coudes puis repousse les poignées."},
 'gold-h:tri':{"file":"gold-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : tends les bras, coudes près du buste."},
 'gold-h:strideCorePlay-3':{"file":"gold-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Gainage à quatre appuis : mains sous les épaules, genoux sous les hanches."},
 'gold-h:strideMarch':{"file":"gold-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alterne vraiment les jambes, avec le bras opposé."},
 'gold-h:strideWarm-3':{"file":"gold-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : lève un genou puis fléchis et tends le pied sans bouger la jambe d’appui."},
 'gold-h:glutebridge':{"file":"gold-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds au sol, soulève les hanches sans cambrer."},
 'gold-h:strideWarm-1':{"file":"gold-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:strideCool-1':{"file":"gold-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:strideCoord-1':{"file":"gold-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:strideCool-3':{"file":"gold-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:strideCorePlay-1':{"file":"gold-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'gold-h:assistpull':{"file":"gold-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tractions assistées : garde les genoux sur le plateau et ramène la poitrine vers la barre."},
 'gold-h:hip':{"file":"gold-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust à la machine : pieds en appui, soulève les hanches sans cambrer."},
 'gold-h:preacher':{"file":"gold-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : garde les bras sur le support et monte la barre sans élan."},
 'gold-h:assistdip':{"file":"gold-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : garde les genoux sur le plateau et plie les coudes en contrôlant la descente."},
 'gold-h:cablefly':{"file":"gold-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté à la poulie : garde les coudes souples et rapproche les mains devant toi."},
 'gold-h:cableflylow':{"file":"gold-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies basses : rapproche les mains en remontant, coudes souples."},
 'gold-h:highrow':{"file":"gold-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à la machine : ramène les poignées vers le torse, épaules basses."},
 'gold-h:cablebarcurl':{"file":"gold-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre à la poulie basse : monte la barre sans décoller les coudes du corps."},
 'gold-h:strideBalance':{"file":"gold-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre : fixe un point, ouvre les bras et lève un genou sans déplacer le pied d’appui."},
 'gold-h:strideRope':{"file":"gold-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde à sauter : fais tourner la corde avec les poignets et saute légèrement."},
 'gold-h:cablepress':{"file":"gold-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse aux câbles : pousse les poignées devant toi, en gardant les appuis stables."},
 'gold-h:kbgoblet':{"file":"gold-h-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Goblet squat : garde le kettlebell près de la poitrine et les talons au sol."},
 'gold-h:kbdead':{"file":"gold-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre kettlebell : recule les hanches, dos stable, puis redresse-toi."},
 'gold-h:wallpress':{"file":"gold-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé au ballon lesté : monte le ballon au-dessus de la tête sans cambrer."},
 'gold-h:strideWallPush':{"file":"gold-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes au mur : garde les paumes en place et plie les coudes en gardant le corps aligné."},
 'gold-h:ergrow':{"file":"gold-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pousse d’abord avec les jambes puis ramène la poignée près des côtes."},
 'gold-h:mobilityAnkle':{"file":"gold-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : abaisse la pointe du pied, reviens au centre puis remonte-la."},
 'gold-h:ropewaves':{"file":"gold-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cordes ondulatoires : garde les jambes souples et fais onduler les deux cordes."},
 'gold-h:mobilityShoulder':{"file":"gold-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : monte les bras dans une amplitude confortable, sans élan."},
 'gold-h:strideDance':{"file":"gold-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cardio danse : transfère ton poids d’un côté et tends le bras en diagonale."},
 'gold-h:strideWarm-2':{"file":"gold-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité douce des épaules pendant l’échauffement."},
 'gold-h:strideCool-2':{"file":"gold-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité douce des épaules pour le retour au calme."},
 'gold-h:ergair':{"file":"gold-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air bike : garde les pieds sur les pédales et accompagne le mouvement avec les poignées."},
 'gold-h:ergstairs':{"file":"gold-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier : monte à un rythme régulier, en posant bien le pied sur chaque marche."},
 'gold-h:walkmill':{"file":"gold-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Tapis : marche à ton rythme, le regard vers l’avant."},
 'gold-h:plank':{"file":"gold-h-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Planche : appuie-toi sur les avant-bras et les pointes des pieds, corps aligné."},
 'gold-h:cardio-1':{"file":"gold-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : assieds-toi et garde les pieds en appui sur les pédales."},
 'gold-h:cablelat':{"file":"gold-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale à la poulie basse : monte le bras jusqu’à l’épaule sans pencher le buste."},
 'gold-h:overheadtri':{"file":"gold-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps au-dessus de la tête : tends les bras en gardant les coudes orientés vers le haut."},
 'gold-h:cableflyhigh':{"file":"gold-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies hautes : rapproche les mains devant toi, coudes souples."},
 'gold-h:cablecrunch':{"file":"gold-h-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la poulie : arrondis le haut du dos, genoux en place."},
 'gold-h:triext':{"file":"gold-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps à la machine : garde les coudes sur le support et pousse les poignées."},
 'gold-h:sandbaglift':{"file":"gold-h-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de sac : garde le sac près du corps et redresse-toi sans élan."},
 'gold-h:straightpull':{"file":"gold-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : ramène la barre vers les cuisses, sans élan."},
 'gold-h:pal':{"file":"gold-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : tends les bras devant toi sans laisser la poulie faire tourner ton buste."},
 'gold-h:cableone':{"file":"gold-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage à un bras à la poulie : conduis le coude vers la hanche, buste stable."},
 'gold-h:decline':{"file":"gold-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné à la machine : garde le dos en appui et pousse les deux poignées."},
 'gold-h:belt':{"file":"gold-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Belt squat : attache la ceinture, pose les deux pieds sur la plateforme et fléchis les jambes."},
 'gold-h:lateral':{"file":"gold-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales à la machine : monte les bras jusqu’à la hauteur des épaules, sans hausser les épaules."},
 'gold-h:adduct':{"file":"gold-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs à la machine : rapproche les genoux en gardant le dos contre le siège."},
 'gold-h:seatedcalf':{"file":"gold-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : garde l’avant des pieds sur le support et relève les talons."},
 'gold-h:trxrow':{"file":"gold-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage TRX : garde le corps aligné, les pieds fixes et ramène les poignées près des côtes."},
 'gold-h:facepull':{"file":"gold-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : tire la corde vers le visage en écartant les mains."},
 'gold-h:cablekick':{"file":"gold-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie basse : recule la jambe sans cambrer le dos."},
 'gold-h:mobilityHip':{"file":"gold-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : balance la jambe d’avant en arrière sans déplacer le pied d’appui."},
 'gold-h:lowrow':{"file":"gold-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : pieds sur la plaque, ramène la poignée près des côtes."},
 'gold-h:ergski':{"file":"gold-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ski erg : tire les poignées vers les cuisses, pieds stables."},
 'gold-h:cablelatbar':{"file":"gold-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : ramène la barre devant toi, jusqu’au haut de la poitrine."},
 'gold-h:cableezcurl':{"file":"gold-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la poulie basse avec barre EZ : garde les coudes près du corps."},
 'gold-h:pullover':{"file":"gold-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : abaisse la barre sans décoller le dos du dossier."},
 'gold-h:barbench':{"file":"gold-h-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché barre libre : banc et crochets fixes, pieds au sol."},
 'gold-h:rear':{"file":"gold-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Oiseau à la machine : poitrine au coussin, ouvre les bras sans déplacer le buste."},
 'gold-h:rdl':{"file":"gold-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pousse les hanches en arrière et garde la barre près des jambes."},
 'gold-h:farmcarry':{"file":"gold-h-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche droit, regard devant toi et haltères stables à côté des cuisses."},
 'gold-h:sideplank':{"file":"gold-h-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Appui sur l’avant-bras : tends le corps en soulevant le bassin."},
 'gold-h:bike':{"file":"gold-h-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo semi-allongé : un seul visuel stable, pieds en appui sur les pédales."},
 'gold-h:incline':{"file":"gold-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à la machine : pieds au sol et dos au dossier."},
 'gold-h:dbrow':{"file":"gold-h-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’haltère : garde la main et le genou en appui, rapproche le coude des côtes."},
 'gold-h:lyingham':{"file":"gold-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : le rouleau reste solidaire des chevilles."},
 'gold-h:crunch':{"file":"gold-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la machine : pieds fixes, rapprocher doucement le buste."},
 'gold-h:cablecurl':{"file":"gold-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl unilatéral à la poulie basse : câble tendu, bras opposé immobile."},
 'gold-h:ergellip':{"file":"gold-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : une seule pose stable, pieds et mains en contact avec les supports."},
 'gold-h:cardio-2':{"file":"gold-h-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Variante cardio du même appareil, avis indépendant."},
 'gold-h:legext':{"file":"gold-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des jambes : le coussin suit le bas du tibia, bassin et mains fixes."},
 'gold-h:curl':{"file":"gold-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl pupitre : coudes stables sur le pupitre, le même levier monte."},
 'gold-h:ham':{"file":"gold-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : coussin sous les jambes, flexion du genou sans déplacer le buste."},
 'gold-h:backext':{"file":"gold-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos : pieds calés et banc immobile."},
 'gold-h:dead':{"file":"gold-h-dead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dead bug : bras et jambe opposés, avec retour au centre.","oppositeFile":"gold-h-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:strideCorePlay-2':{"file":"gold-h-strideCorePlay-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage Bird dog : garder le regard vers le tapis et alterner les deux côtés.","oppositeFile":"gold-h-strideCorePlay-2-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:bird':{"file":"gold-h-bird-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Bird dog : retour au centre, puis bras et jambe opposés.","oppositeFile":"gold-h-strideCorePlay-2-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:calf':{"file":"gold-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : appui sur la pointe des pieds et descente contrôlée."},
 'gold-h:hack':{"file":"gold-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : appuis stables et chariot guidé sur les rails."},
 'gold-h:leg':{"file":"gold-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : pieds stables, plateau mobile sur les rails."},
 'gold-h:strideBox':{"file":"gold-h-strideBox-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cardio boxe : garde et deux coups alternés, pieds stables.","oppositeFile":"gold-h-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:reverse-lunge':{"file":"gold-h-reverse-lunge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Fente arrière : pieds stables et alternance avec retour au centre.","oppositeFile":"gold-h-reverse-lunge-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'gold-h:pec':{"file":"gold-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés à la machine : amplitude contrôlée et siège stable."},
 'gold-h:abduct':{"file":"gold-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction à la machine : genoux en appui et pieds stables."},
 'gold-h:row':{"file":"gold-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal appuyé : pieds et support fixes."},
 'gold-h:press':{"file":"gold-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : poignées à hauteur de poitrine et appuis fixes."},
 'gold-h:shoulder':{"file":"gold-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : même machine, poignées poussées au-dessus de la tête."},
 'gold-h:lat':{"file":"gold-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : barre de la même poulie devant la poitrine."},
 'rose-f:sledpush':{"file":"rose-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau : même traîneau et appuis successifs naturels."},
 'rose-f:cablefly':{"file":"rose-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés aux câbles : câble de chaque côté, appuis constants."},
 'rose-f:assistdip':{"file":"rose-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : même machine, genoux en appui sur le coussin."},
 'rose-f:backext':{"file":"rose-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos : hanches sur l’appui, pieds sécurisés."},
 'rose-f:preacher':{"file":"rose-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl pupitre : bras sur le même support et barre tenue aux deux poses."},
 'rose-f:rear':{"file":"rose-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Oiseau à la machine : poitrine au support, prise et pieds stables."},
 'rose-f:assistpull':{"file":"rose-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tractions assistées : poignées fixes, les deux genoux sur le coussin."},
 'rose-f:dbshoulder':{"file":"rose-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules aux haltères : même dossier et pieds fixes."},
 'rose-f:kbgoblet':{"file":"rose-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat goblet : une kettlebell, pieds fixes et buste soutenu."},
 'rose-f:kbdead':{"file":"rose-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de kettlebell : pieds stables et même prise."},
 'rose-f:wallpress':{"file":"rose-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ballon lesté : deux mains tiennent le ballon et mêmes appuis."},
 'rose-f:dblateral':{"file":"rose-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales haltères : appuis constants, deux haltères."},
 'rose-f:strideMarch':{"file":"rose-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance nette d’appuis, bras opposés."},
 'rose-f:glutebridge':{"file":"rose-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : épaules et pieds restent au sol, bassin relevé."},
 'rose-f:strideWallPush':{"file":"rose-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes au mur : paumes et chaussures gardent le même appui."},
 'rose-f:strideHinge':{"file":"rose-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Charnière de hanches : pieds et décor fixes."},
 'rose-f:cablebartri':{"file":"rose-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Triceps barre droite : câble continu et pieds stables."},
 'rose-f:tri':{"file":"rose-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Triceps à la corde : deux bouts tenus, même colonne."},
 'rose-f:strideSquat':{"file":"rose-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat au poids du corps : deux pieds restent ancrés."},
 'rose-f:strideWarm-1':{"file":"rose-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:strideCool-1':{"file":"rose-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:strideCoord-1':{"file":"rose-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:strideCorePlay-1':{"file":"rose-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:strideCircuit-2':{"file":"rose-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:strideCircuit-1':{"file":"rose-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Visuel partagé pour le même geste ; avis indépendant."},
 'rose-f:ergrow':{"file":"rose-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pieds sanglés, câble continu et siège sur le rail."},
 'rose-f:ergstairs':{"file":"rose-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier : image fixe, deux chaussures en appui sur des marches distinctes."},
 'rose-f:lyingham':{"file":"rose-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl couché : hanches sur le banc et roller derrière les chevilles."},
 'rose-f:walkmill':{"file":"rose-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Tapis de marche : une image fixe, pas naturel sur la bande."},
 'rose-f:strideCorePlay-3':{"file":"rose-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Gainage à quatre appuis : mains sous les épaules et genoux sous les hanches."},
 'rose-f:highrow':{"file":"rose-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut : poignée vers le buste et poitrine au support."},
 'rose-f:plank':{"file":"rose-f-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Planche : appui avant-bras et orteils, buste aligné."},
 'rose-f:cableflylow':{"file":"rose-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies basses : deux câbles tendus, pieds en appui."},
 'rose-f:cardio-1':{"file":"rose-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : un cadre fixe, les deux pieds dans les sangles."},
 'rose-f:mobilityAnkle':{"file":"rose-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : pointe en bas, neutre, puis en haut."},
 'rose-f:strideAgility':{"file":"rose-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Agilité : centre, pas de côté avec bras en croix, puis bras en V."},
 'rose-f:mobilityShoulder':{"file":"rose-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité d’épaule : bras en croix, en bas et en V."},
 'rose-f:strideWarm-3':{"file":"rose-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Échauffement de cheville : genou levé fixe, pointe en bas, neutre et en haut."},
 'rose-f:strideWarm-2':{"file":"rose-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Échauffement épaules : trois poses, avis séparé."},
 'rose-f:strideCool-2':{"file":"rose-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Retour au calme épaules : trois poses, avis séparé."},
 'rose-f:strideCool-3':{"file":"rose-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Retour au calme cheville debout : trois poses, avis séparé."},
 'rose-f:barbench':{"file":"rose-f-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé barre : banc, crochets et deux poteaux restent fixes."},
 'rose-f:ergair':{"file":"rose-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air bike : cadre fixe, deux pieds en appui et mains sur les leviers."},
 'rose-f:strideRope':{"file":"rose-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde à sauter : continuité de la corde, passage dessous et pose d’appui."},
 'rose-f:strideBalance':{"file":"rose-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre : ouvertures des bras et montée du genou sur un appui stable."},
 'rose-f:cablecrunch':{"file":"rose-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la poulie haute : corde continue et genoux ancrés."},
 'rose-f:strideDance':{"file":"rose-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Danse : déplacement du poids et gestes des bras sur les deux temps."},
 'rose-f:strideCircuit-3':{"file":"rose-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pas du patineur : appuis distincts des deux côtés."},
 'rose-f:ropewaves':{"file":"rose-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cordes ondulatoires : ancrage et deux câbles continus, appuis stables."},
 'rose-f:pal':{"file":"rose-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : câble latéral continu et buste qui résiste à la rotation."},
 'rose-f:cableone':{"file":"rose-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras : même poignée, appuis constants."},
 'rose-f:cablelat':{"file":"rose-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : poignée reliée à la poulie basse, appuis stables."},
 'rose-f:decline':{"file":"rose-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse pectorale déclinée : même siège et mouvement des bras."},
 'rose-f:standingham':{"file":"rose-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl jambe debout : appui fixe et même roller de cheville."},
 'rose-f:overheadtri':{"file":"rose-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde au-dessus de la tête, pieds stables."},
 'rose-f:cableflyhigh':{"file":"rose-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies hautes : deux câbles tendus et croisement maîtrisé."},
 'rose-f:triext':{"file":"rose-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la machine : appuis et pivots fixes."},
 'rose-f:sandbaglift':{"file":"rose-f-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de sac : deux prises, pieds stables, même sac."},
 'rose-f:cablepress':{"file":"rose-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé aux câbles : chemins des deux câbles continus, appuis constants."},
 'rose-f:cablekick':{"file":"rose-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie basse : câble continu jusqu’à la cheville."},
 'rose-f:lateral':{"file":"rose-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales à la machine : mêmes supports, bras écartés."},
 'rose-f:trxpress':{"file":"rose-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes en suspension : sangles tendues, pieds fixes et corps aligné."},
 'rose-f:adduct':{"file":"rose-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adduction assise : appuis intérieurs des cuisses et pédales stables."},
 'rose-f:seatedcalf':{"file":"rose-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds en appui et talons qui montent."},
 'rose-f:calf':{"file":"rose-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : appui continu sur l’avant du pied."},
 'rose-f:crunch':{"file":"rose-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch machine : même appareil et appuis fixes."},
 'rose-f:kick':{"file":"rose-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche machine : même pivot, pied d’appui fixe."},
 'rose-f:straightpull':{"file":"rose-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : poulie haute, pieds stables, barre vers les cuisses."},
 'rose-f:trxrow':{"file":"rose-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage en suspension : sangles tendues, pieds fixes et corps aligné."},
 'rose-f:mobilityHip':{"file":"rose-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : balancier avant et arrière, main en appui."},
 'rose-f:strideCoord-2':{"file":"rose-f-strideCoord-2-r1.webp","rev":1,"width":2304,"height":768,"columns":3,"note":"Coordination : pieds rapprochés, ouverture à l’horizontale puis bras en V."},
 'rose-f:cablecurl':{"file":"rose-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl unilatéral à la poulie basse : câble continu et appuis fixes."},
 'rose-f:hip':{"file":"rose-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust machine : même pivot, pieds fixes sur le plateau."},
 'rose-f:ham':{"file":"rose-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl assis : coussinet de cuisse fixe et roller mobile."},
 'rose-f:cablebarcurl':{"file":"rose-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl poulie basse à deux mains : même barre et câble tendu."},
 'rose-f:facepull':{"file":"rose-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : corde continue et pieds fixes."},
 'rose-f:smithbench':{"file":"rose-f-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé Smith : deux butées de sécurité restent fixes, la barre coulisse."},
 'rose-f:cablelatbar':{"file":"rose-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : même poulie haute, barre devant le buste."},
 'rose-f:pullover':{"file":"rose-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : mêmes poignées, bassin et pieds fixes."},
 'rose-f:cableezcurl':{"file":"rose-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre EZ à la poulie basse : câble continu, coudes stables."},
 'rose-f:lowrow':{"file":"rose-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal à la poulie : pieds sur le plateau, mêmes appuis."},
 'rose-f:ergski':{"file":"rose-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : deux poignées et câbles continus, appuis stables."},
 'rose-f:bike':{"file":"rose-f-bike-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo assis : un cadre fixe, les deux pieds dans les sangles des pédales."},
 'rose-f:incline':{"file":"rose-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à la machine : dossier et pieds fixes."},
 'rose-f:dbpress':{"file":"rose-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché aux haltères : même banc, pieds en appui."},
 'rose-f:ergellip':{"file":"rose-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : cadre fixe, deux pieds en appui et mains sur les leviers."},
 'rose-f:cardio-2':{"file":"rose-f-ergellip-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Elliptique : image fixe ; avis indépendant."},
 'rose-f:rdl':{"file":"rose-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain : charnière de hanches, pieds stables, nuque et dos alignés."},
 'rose-f:smithsquat':{"file":"rose-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat Smith : mêmes rails et appuis fixes."},
 'rose-f:barpullover':{"file":"rose-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over barre : même banc, pieds fixes, barre guidée vers l’arrière."},
 'rose-f:abduct':{"file":"rose-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction assise : mêmes appuis de pieds et coussinets à l’extérieur des genoux."},
 'rose-f:farmcarry':{"file":"rose-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : regard dans le sens de la marche, deux charges stables."},
 'rose-f:sideplank':{"file":"rose-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Planche latérale : coude sous l’épaule, appuis constants."},
 'rose-f:hack':{"file":"rose-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : chariot sur ses rails, pieds stables sur le plateau."},
 'rose-f:belt':{"file":"rose-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Belt squat : ceinture reliée à la charge et appuis fixes."},
 'rose-f:hammercurl':{"file":"rose-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : prise neutre, même position debout et deux haltères."},
 'rose-f:dead':{"file":"rose-f-dead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dead bug : bras et jambe opposés, avec retour au centre.","oppositeFile":"rose-f-dead-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-f:reverse-lunge':{"file":"rose-f-reverse-lunge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Fente arrière : un pied recule, le pied avant reste à plat et les côtés alternent.","oppositeFile":"rose-f-reverse-lunge-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-f:bird':{"file":"rose-f-bird-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Bird dog : appuis au sol puis bras et jambe opposés.","oppositeFile":"rose-f-bird-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-f:strideCorePlay-2':{"file":"rose-f-strideCorePlay-2-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage Bird dog : appuis au sol puis extension croisée.","oppositeFile":"rose-f-bird-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-f:strideBox':{"file":"rose-f-strideBox-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Boxe dans le vide : garde puis coups alternés, pieds stables.","oppositeFile":"rose-f-strideBox-opposite-r1.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-f:split-squat':{"file":"rose-f-split-squat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat bulgare : pied arrière sur le banc, pied avant à plat.","oppositeFile":"rose-f-split-squat-opposite-r1.webp","labels":["Départ côté B","Côté A","Côté B","Centre"],"centreFile":"rose-f-split-squat-centre-r1.webp","compareOrder":[1,3,0,2]},
 'rose-f:stepup':{"file":"rose-f-stepup-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pars face au step, les deux pieds au sol. Monte puis redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"rose-f-stepup-opposite-r1.webp","labels":["Appui côté A","Debout sur la marche","Appui côté B","Départ au sol"],"centreFile":"rose-f-stepup-floor-r2.webp","playSequence":[3,0,1,0,3,2,1,2]},
 'rose-f:curl':{"file":"rose-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rosélia : deux positions du mouvement, avec appuis et matériel contrôlés."},
 'rose-f:pec':{"file":"rose-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rosélia : deux positions du mouvement, avec appuis et matériel contrôlés."},
 'rose-f:dbrow':{"file":"rose-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rosélia : deux positions du mouvement, avec appuis et matériel contrôlés."},
 'rose-f:legext':{"file":"rose-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rosélia : deux positions du mouvement, avec appuis et matériel contrôlés."},
 'rose-f:shoulder':{"file":"rose-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rosélia : deux positions du mouvement, avec appuis et matériel contrôlés."},
 'rose-f:press':{"file":"rose-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé assis : dossier et pieds fixes, poignées poussées à hauteur de poitrine."},
 'rose-f:leg':{"file":"rose-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : dossier et pieds stables, plateau mobile sur les rails."},
 'rose-f:row':{"file":"rose-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal : poitrine au support, poignées ramenées vers le buste."},
 'rose-f:lat':{"file":"rose-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : barre de la même poulie descend devant le visage, jusqu’au haut du buste."},
 'rose-h:backext':{"file":"rose-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:assistpull':{"file":"rose-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:pec':{"file":"rose-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:rear':{"file":"rose-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:kbgoblet':{"file":"rose-h-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:dbshoulder':{"file":"rose-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:kbdead':{"file":"rose-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:strideHinge':{"file":"rose-h-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:cablebartri':{"file":"rose-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:dblateral':{"file":"rose-h-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:tri':{"file":"rose-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:hammercurl':{"file":"rose-h-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:wallpress':{"file":"rose-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:legext':{"file":"rose-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : deux positions, cadrage et matériel vérifiés."},
 'rose-h:bike':{"file":"rose-h-bike-r2.webp","rev":2,"width":960,"height":960,"columns":1,"note":"Vélo assis : un seul cadre, les deux pieds en appui sur leurs pédales."},
 'rose-h:ergellip':{"file":"rose-h-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : cadre d’origine conservé, pieds et poignées en appui."},
 'rose-h:cardio-2':{"file":"rose-h-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : un cadre fixe, avis de la fiche séparé."},
 'rose-h:strideMarch':{"file":"rose-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou et bras opposés, en alternance."},
 'rose-h:strideWarm-1':{"file":"rose-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place pour l’échauffement, avec alternance des appuis."},
 'rose-h:strideCool-1':{"file":"rose-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place pour le retour au calme, avec alternance des appuis."},
 'rose-h:strideCoord-1':{"file":"rose-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place et coordination bras/jambe opposés."},
 'rose-h:strideCircuit-1':{"file":"rose-h-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:strideSquat':{"file":"rose-h-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : mêmes poses vérifiées pour cette variante."},
 'rose-h:strideCorePlay-1':{"file":"rose-h-strideCorePlay-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:glutebridge':{"file":"rose-h-strideCorePlay-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : mêmes poses vérifiées pour cette variante."},
 'rose-h:strideWallPush':{"file":"rose-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:strideCircuit-2':{"file":"rose-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : mêmes poses vérifiées pour cette variante."},
 'rose-h:cablefly':{"file":"rose-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:shoulder':{"file":"rose-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:preacher':{"file":"rose-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:hip':{"file":"rose-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:assistdip':{"file":"rose-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:sledpush':{"file":"rose-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:dbrow':{"file":"rose-h-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : cadrage carré par pose, mouvement et appuis vérifiés sur le gabarit Émeraude."},
 'rose-h:strideBalance':{"file":"rose-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre sur une jambe : bras à hauteur des épaules, un seul appui au sol."},
 'rose-h:cardio-1':{"file":"rose-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : un cadre fixe, deux pieds sur les pédales."},
 'rose-h:mobilityShoulder':{"file":"rose-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : appuis stables dans les trois positions."},
 'rose-h:strideWarm-2':{"file":"rose-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Échauffement : trois positions de mobilité des épaules."},
 'rose-h:strideCool-2':{"file":"rose-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Retour au calme : trois positions de mobilité des épaules."},
 'rose-h:highrow':{"file":"rose-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut assis : supports et pivot fixes, bras de levier mobiles."},
 'rose-h:cableflylow':{"file":"rose-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies basses : deux câbles tendus, pieds fixes."},
 'rose-h:farmcarry':{"file":"rose-h-farmcarry-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor regarde maintenant dans le sens de la marche, avec les deux haltères et les mêmes appuis."},
 'rose-h:sandbaglift':{"file":"rose-h-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Appuis fixes entre le départ et le redressement. Même sac lesté et même poignée."},
 'rose-h:cablecrunch':{"file":"rose-h-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablepress':{"file":"rose-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:ergair':{"file":"rose-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:ergrow':{"file":"rose-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:lyingham':{"file":"rose-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:mobilityAnkle':{"file":"rose-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:plank':{"file":"rose-h-plank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:ropewaves':{"file":"rose-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideAgility':{"file":"rose-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideBox':{"file":"rose-h-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-h:strideCircuit-3':{"file":"rose-h-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideCorePlay-2':{"file":"rose-h-strideCorePlay-2-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-h:strideCorePlay-3':{"file":"rose-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideDance':{"file":"rose-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideRope':{"file":"rose-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideWarm-3':{"file":"rose-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideCool-3':{"file":"rose-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:walkmill':{"file":"rose-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:bird':{"file":"rose-h-bird-r1.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Centre","Côté B"]},
 'rose-h:cableflyhigh':{"file":"rose-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablelat':{"file":"rose-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:dead':{"file":"rose-h-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-h:ham':{"file":"rose-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:overheadtri':{"file":"rose-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:reverse-lunge':{"file":"rose-h-reverse-lunge-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'rose-h:triext':{"file":"rose-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:abduct':{"file":"rose-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:barbench':{"file":"rose-h-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:barpullover':{"file":"rose-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cableezcurl':{"file":"rose-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablelatbar':{"file":"rose-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:curl':{"file":"rose-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:dbpress':{"file":"rose-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:ergski':{"file":"rose-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:ergstairs':{"file":"rose-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:hack':{"file":"rose-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:incline':{"file":"rose-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:lat':{"file":"rose-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:leg':{"file":"rose-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:lowrow':{"file":"rose-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:mobilityHip':{"file":"rose-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:press':{"file":"rose-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:pullover':{"file":"rose-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:rdl':{"file":"rose-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:row':{"file":"rose-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:sideplank':{"file":"rose-h-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:smithbench':{"file":"rose-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:smithsquat':{"file":"rose-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:split-squat':{"file":"rose-h-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"rose-h-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"rose-h-split-squat-centre-r2.webp"},
 'rose-h:adduct':{"file":"rose-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:belt':{"file":"rose-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablebarcurl':{"file":"rose-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablecurl':{"file":"rose-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cablekick':{"file":"rose-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:cableone':{"file":"rose-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:calf':{"file":"rose-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:crunch':{"file":"rose-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:decline':{"file":"rose-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:facepull':{"file":"rose-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:kick':{"file":"rose-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:lateral':{"file":"rose-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:pal':{"file":"rose-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:seatedcalf':{"file":"rose-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:standingham':{"file":"rose-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:stepup':{"file":"rose-h-stepup-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Pars face au step, les deux pieds au sol. Monte puis redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"rose-h-stepup-opposite-r2.webp","labels":["Appui côté A","Debout sur la marche","Appui côté B","Départ au sol"],"centreFile":"rose-h-stepup-floor-r3.webp","playSequence":[3,0,1,0,3,2,1,2]},
 'rose-h:straightpull':{"file":"rose-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:strideCoord-2':{"file":"rose-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:trxpress':{"file":"rose-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'rose-h:trxrow':{"file":"rose-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Astor : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:assistpull':{"file":"sapphire-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:backext':{"file":"sapphire-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablebartri':{"file":"sapphire-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:dblateral':{"file":"sapphire-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:dbshoulder':{"file":"sapphire-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:hammercurl':{"file":"sapphire-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:kbdead':{"file":"sapphire-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:kbgoblet':{"file":"sapphire-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:legext':{"file":"sapphire-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:pec':{"file":"sapphire-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:rear':{"file":"sapphire-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCircuit-1':{"file":"sapphire-f-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideSquat':{"file":"sapphire-f-strideCircuit-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCorePlay-1':{"file":"sapphire-f-strideCorePlay-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:glutebridge':{"file":"sapphire-f-strideCorePlay-1-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideHinge':{"file":"sapphire-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideMarch':{"file":"sapphire-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideWarm-1':{"file":"sapphire-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCool-1':{"file":"sapphire-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCoord-1':{"file":"sapphire-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideWallPush':{"file":"sapphire-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCircuit-2':{"file":"sapphire-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:tri':{"file":"sapphire-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:wallpress':{"file":"sapphire-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ham':{"file":"sapphire-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : cale de cuisses fixe et pivot du bras porte-rouleau inchangé."},
 'sapphire-f:assistdip':{"file":"sapphire-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablefly':{"file":"sapphire-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cableflylow':{"file":"sapphire-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablepress':{"file":"sapphire-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cardio-1':{"file":"sapphire-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:dbrow':{"file":"sapphire-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ergair':{"file":"sapphire-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ergrow':{"file":"sapphire-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:highrow':{"file":"sapphire-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:lyingham':{"file":"sapphire-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:mobilityAnkle':{"file":"sapphire-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:mobilityShoulder':{"file":"sapphire-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideWarm-2':{"file":"sapphire-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCool-2':{"file":"sapphire-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:plank':{"file":"sapphire-f-plank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:preacher':{"file":"sapphire-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ropewaves':{"file":"sapphire-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:shoulder':{"file":"sapphire-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:sledpush':{"file":"sapphire-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideAgility':{"file":"sapphire-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideBox':{"file":"sapphire-f-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"sapphire-f-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-f:strideCircuit-3':{"file":"sapphire-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCorePlay-3':{"file":"sapphire-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideRope':{"file":"sapphire-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideWarm-3':{"file":"sapphire-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCool-3':{"file":"sapphire-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:triext':{"file":"sapphire-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:walkmill':{"file":"sapphire-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:hip':{"file":"sapphire-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:bird':{"file":"sapphire-f-bird-r1.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"sapphire-f-bird-opposite-r2.webp","labels":["Centre","Côté A","Retour au centre","Côté B"]},
 'sapphire-f:cablecrunch':{"file":"sapphire-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cableone':{"file":"sapphire-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:dead':{"file":"sapphire-f-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"sapphire-f-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-f:lat':{"file":"sapphire-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:sandbaglift':{"file":"sapphire-f-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideBalance':{"file":"sapphire-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCorePlay-2':{"file":"sapphire-f-strideCorePlay-2-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"sapphire-f-strideCorePlay-2-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-f:strideDance':{"file":"sapphire-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:adduct':{"file":"sapphire-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:barpullover':{"file":"sapphire-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:belt':{"file":"sapphire-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablebarcurl':{"file":"sapphire-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cableflyhigh':{"file":"sapphire-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablekick':{"file":"sapphire-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablelat':{"file":"sapphire-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:calf':{"file":"sapphire-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:crunch':{"file":"sapphire-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:decline':{"file":"sapphire-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:kick':{"file":"sapphire-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:lateral':{"file":"sapphire-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:mobilityHip':{"file":"sapphire-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:overheadtri':{"file":"sapphire-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:pal':{"file":"sapphire-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:reverse-lunge':{"file":"sapphire-f-reverse-lunge-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Fente arrière : la position debout sépare les côtés A et B dans la comparaison et dans la boucle.","oppositeFile":"sapphire-f-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"],"compareOrder":[1,0,2]},
 'sapphire-f:seatedcalf':{"file":"sapphire-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:sideplank':{"file":"sapphire-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:split-squat':{"file":"sapphire-f-split-squat-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude.","oppositeFile":"sapphire-f-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"sapphire-f-split-squat-centre-r3.webp"},
 'sapphire-f:standingham':{"file":"sapphire-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:stepup':{"file":"sapphire-f-stepup-r4.webp","rev":4,"width":2304,"height":768,"columns":3,"note":"Pars debout face à la marche, les deux pieds à plat au sol. Pose un pied entier sur le step, puis monte l’autre pied pour te retrouver debout. Redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"sapphire-f-stepup-opposite-r4.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'sapphire-f:straightpull':{"file":"sapphire-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:trxpress':{"file":"sapphire-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:abduct':{"file":"sapphire-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablecurl':{"file":"sapphire-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cableezcurl':{"file":"sapphire-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:cablelatbar':{"file":"sapphire-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:curl':{"file":"sapphire-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:dbpress':{"file":"sapphire-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ergellip':{"file":"sapphire-f-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'sapphire-f:cardio-2':{"file":"sapphire-f-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'sapphire-f:ergski':{"file":"sapphire-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:ergstairs':{"file":"sapphire-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:facepull':{"file":"sapphire-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:farmcarry':{"file":"sapphire-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:hack':{"file":"sapphire-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:incline':{"file":"sapphire-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:lowrow':{"file":"sapphire-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:pullover':{"file":"sapphire-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:rdl':{"file":"sapphire-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:smithbench':{"file":"sapphire-f-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:smithsquat':{"file":"sapphire-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:strideCoord-2':{"file":"sapphire-f-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:trxrow':{"file":"sapphire-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:barbench':{"file":"sapphire-f-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:bike':{"file":"sapphire-f-bike-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'sapphire-f:leg':{"file":"sapphire-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:press':{"file":"sapphire-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-f:row':{"file":"sapphire-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Azura : poses et matériel contrôlés sur le gabarit Émeraude."},
 'sapphire-h:reverse-lunge':{"file":"sapphire-h-reverse-lunge-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Fente arrière : le pied avant reste en place, l’autre recule.","oppositeFile":"sapphire-h-reverse-lunge-opposite-r3.webp","labels":["Centre","Côté A","Côté B"],"sideAFile":"sapphire-h-reverse-lunge-side-a-r3.webp"},
 'sapphire-h:sandbaglift':{"file":"sapphire-h-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de sac : même écartement des pieds et même prise."},
 'sapphire-h:assistpull':{"file":"sapphire-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée : même châssis, le coussin coulisse sur son guide."},
 'sapphire-h:cableone':{"file":"sapphire-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras : tour entière, poignée reliée et appuis fixes."},
 'sapphire-h:strideCorePlay-2':{"file":"sapphire-h-strideCorePlay-2-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bird dog de gainage : extension bras-jambe opposés.","sideAFile":"sapphire-h-strideCorePlay-2-side-a-r3.webp","oppositeFile":"sapphire-h-strideCorePlay-2-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-h:plank':{"file":"sapphire-h-plank-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Planche sur les avant-bras : posture maintenue, sans équipement autre que le tapis."},
 'sapphire-h:strideCorePlay-3':{"file":"sapphire-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:highrow':{"file":"sapphire-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cableflylow':{"file":"sapphire-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:lyingham':{"file":"sapphire-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cablefly':{"file":"sapphire-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:shoulder':{"file":"sapphire-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:preacher':{"file":"sapphire-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:hip':{"file":"sapphire-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:sledpush':{"file":"sapphire-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:backext':{"file":"sapphire-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:pec':{"file":"sapphire-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:rear':{"file":"sapphire-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:kbgoblet':{"file":"sapphire-h-kbgoblet-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:kbdead':{"file":"sapphire-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideHinge':{"file":"sapphire-h-strideHinge-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bascule des hanches : les pieds restent en place, le buste s’incline sans déplacer le cadrage."},
 'sapphire-h:cablebartri':{"file":"sapphire-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:dblateral':{"file":"sapphire-h-dblateral-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:tri':{"file":"sapphire-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:hammercurl':{"file":"sapphire-h-hammercurl-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:wallpress':{"file":"sapphire-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:decline':{"file":"sapphire-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:split-squat':{"file":"sapphire-h-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude.","oppositeFile":"sapphire-h-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"sapphire-h-split-squat-centre-r2.webp"},
 'sapphire-h:strideCoord-2':{"file":"sapphire-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:straightpull':{"file":"sapphire-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:seatedcalf':{"file":"sapphire-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:trxpress':{"file":"sapphire-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:standingham':{"file":"sapphire-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:pal':{"file":"sapphire-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:belt':{"file":"sapphire-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:overheadtri':{"file":"sapphire-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cablelat':{"file":"sapphire-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cableflyhigh':{"file":"sapphire-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:dead':{"file":"sapphire-h-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude.","oppositeFile":"sapphire-h-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-h:triext':{"file":"sapphire-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:bird':{"file":"sapphire-h-bird-r1.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude.","oppositeFile":"sapphire-h-bird-opposite-r2.webp","labels":["Centre","Côté A","Retour au centre","Côté B"]},
 'sapphire-h:cablepress':{"file":"sapphire-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cablecrunch':{"file":"sapphire-h-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideBalance':{"file":"sapphire-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideDance':{"file":"sapphire-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideRope':{"file":"sapphire-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideBox':{"file":"sapphire-h-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude.","oppositeFile":"sapphire-h-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'sapphire-h:ropewaves':{"file":"sapphire-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideCircuit-3':{"file":"sapphire-h-strideCircuit-3-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideAgility':{"file":"sapphire-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:mobilityAnkle':{"file":"sapphire-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideWarm-3':{"file":"sapphire-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:strideCool-3':{"file":"sapphire-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Cobalt : poses contrôlées sur le gabarit Émeraude."},
 'sapphire-h:cablelatbar':{"file":"sapphire-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : même barre et même poulie haute."},
 'sapphire-h:pullover':{"file":"sapphire-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over machine : mêmes montants, poignée guidée jusqu’au buste."},
 'sapphire-h:incline':{"file":"sapphire-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à leviers : mêmes appuis et même axe."},
 'sapphire-h:dbpress':{"file":"sapphire-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : même banc et deux charges identiques."},
 'sapphire-h:ergski':{"file":"sapphire-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : même portique et deux poignées."},
 'sapphire-h:cableezcurl':{"file":"sapphire-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl EZ à la poulie basse : câble raccordé et coudes stables."},
 'sapphire-h:curl':{"file":"sapphire-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl biceps à la machine : bras appuyés et même levier."},
 'sapphire-h:lowrow':{"file":"sapphire-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bas : pieds calés et câble relié à la poignée."},
 'sapphire-h:mobilityHip':{"file":"sapphire-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : main en appui et une jambe libre."},
 'sapphire-h:facepull':{"file":"sapphire-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : les deux extrémités de corde arrivent près du visage."},
 'sapphire-h:ergellip':{"file":"sapphire-h-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'sapphire-h:cablecurl':{"file":"sapphire-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à un bras : une poignée et un câble raccordé à la poulie basse."},
 'sapphire-h:trxrow':{"file":"sapphire-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage en suspension : sangles tendues et pieds fixes."},
 'sapphire-h:ham':{"file":"sapphire-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : coussin au-dessus des cuisses et rouleau derrière les chevilles."},
 'sapphire-h:cablebarcurl':{"file":"sapphire-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl barre droite : la poulie basse et les pieds restent fixes."},
 'sapphire-h:cablekick':{"file":"sapphire-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie : pied d’appui stable et sangle visible."},
 'sapphire-h:kick':{"file":"sapphire-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche machine : le rouleau accompagne la jambe libre."},
 'sapphire-h:crunch':{"file":"sapphire-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la machine : même banc, pieds maintenus, buste enroulé."},
 'sapphire-h:lateral':{"file":"sapphire-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale assise : les bras poussent les coussins vers l’extérieur."},
 'sapphire-h:glutebridge':{"file":"sapphire-h-glutebridge-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds, épaules et tête restent sur le tapis."},
 'sapphire-h:cardio-2':{"file":"sapphire-h-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'sapphire-h:strideCorePlay-1':{"file":"sapphire-h-glutebridge-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pont fessier de gainage : même visuel, avis indépendant."},
 'sapphire-h:smithbench':{"file":"sapphire-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : les deux butées restent fixes, la barre suit les rails."},
 'sapphire-h:smithsquat':{"file":"sapphire-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : rails, butées et pieds restent en place."},
 'sapphire-h:ergrow':{"file":"sapphire-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : les pieds restent sanglés et le siège glisse vers l’arrière."},
 'sapphire-h:legext':{"file":"sapphire-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des jambes : le rouleau accompagne les tibias, le dossier ne bouge pas."},
 'sapphire-h:assistdip':{"file":"sapphire-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : barres parallèles et mêmes appuis de genoux."},
 'sapphire-h:rdl':{"file":"sapphire-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain : charnière de hanches et mêmes appuis."},
 'sapphire-h:abduct':{"file":"sapphire-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction assise : les cuisses repoussent les coussins vers l’extérieur."},
 'sapphire-h:hack':{"file":"sapphire-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : chariot sur les rails, pieds sur la plateforme."},
 'sapphire-h:dbrow':{"file":"sapphire-h-dbrow-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Tirage d’un haltère : main et genou calés sur le banc ; côté opposé disponible.","oppositeFile":"sapphire-h-dbrow-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B"]},
 'sapphire-h:dbshoulder':{"file":"sapphire-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules assis : deux haltères, même dossier."},
 'sapphire-h:barpullover':{"file":"sapphire-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre EZ : même banc, pieds au sol et tête soutenue."},
 'sapphire-h:sideplank':{"file":"sapphire-h-sideplank-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Planche latérale : avant-bras et pieds restent en appui sur les deux côtés.","oppositeFile":"sapphire-h-sideplank-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B"]},
 'sapphire-h:farmcarry':{"file":"sapphire-h-farmcarry-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : deux haltères, décor dégagé."},
 'sapphire-h:calf':{"file":"sapphire-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : l’avant des pieds reste en contact pendant la montée des talons."},
 'sapphire-h:stepup':{"file":"sapphire-h-stepup-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Pars face au step, les deux pieds au sol. Monte puis redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"sapphire-h-stepup-opposite-r2.webp","labels":["Appui côté A","Debout sur la marche","Appui côté B","Départ au sol"],"centreFile":"sapphire-h-stepup-floor-r3.webp","playSequence":[3,0,1,0,3,2,1,2]},
 'sapphire-h:adduct':{"file":"sapphire-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adduction assise : les cuisses rapprochent les coussins intérieurs."},
 'sapphire-h:strideMarch':{"file":"sapphire-h-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance bras et genou opposés."},
 'sapphire-h:mobilityShoulder':{"file":"sapphire-h-mobilityShoulder-r2.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions de bras, pieds stables."},
 'sapphire-h:strideWallPush':{"file":"sapphire-h-strideWallPush-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : mains et pieds conservent leurs appuis."},
 'sapphire-h:strideSquat':{"file":"sapphire-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat sans charge : pieds ancrés, hanches et genoux se plient."},
 'sapphire-h:ergair':{"file":"sapphire-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air Bike : mouvement combiné des pédales et des deux poignées."},
 'sapphire-h:walkmill':{"file":"sapphire-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : pas naturel sur le plateau."},
 'sapphire-h:cardio-1':{"file":"sapphire-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : pédales et guidon fixe dans une vue complète."},
 'sapphire-h:strideWarm-1':{"file":"sapphire-h-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance bras et genou opposés. Avis indépendant."},
 'sapphire-h:strideCool-1':{"file":"sapphire-h-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance bras et genou opposés. Avis indépendant."},
 'sapphire-h:strideCoord-1':{"file":"sapphire-h-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance bras et genou opposés. Avis indépendant."},
 'sapphire-h:strideWarm-2':{"file":"sapphire-h-mobilityShoulder-r2.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions de bras, pieds stables. Avis indépendant."},
 'sapphire-h:strideCool-2':{"file":"sapphire-h-mobilityShoulder-r2.webp","rev":2,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions de bras, pieds stables. Avis indépendant."},
 'sapphire-h:strideCircuit-2':{"file":"sapphire-h-strideWallPush-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : mains et pieds conservent leurs appuis. Avis indépendant."},
 'sapphire-h:strideCircuit-1':{"file":"sapphire-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat sans charge : pieds ancrés, hanches et genoux se plient. Avis indépendant."},
 'sapphire-h:press':{"file":"sapphire-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Chest press : bâti et appuis fixes, les deux poignées suivent le même levier."},
 'sapphire-h:row':{"file":"sapphire-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal assis : poignée et câble visibles, pieds stables."},
 'sapphire-h:lat':{"file":"sapphire-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : barre reliée à la poulie et cuisses maintenues au même endroit."},
 'sapphire-h:bike':{"file":"sapphire-h-bike-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'sapphire-h:leg':{"file":"sapphire-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : plateforme et pieds suivent le même chariot sur les rails."},
 'sapphire-h:barbench':{"file":"sapphire-h-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché libre : les deux montants, leurs crochets et le banc restent alignés."},
 'sapphire-h:ergstairs':{"file":"sapphire-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Machine à escaliers : marches, mains courantes, console et appuis visibles."},
 'amethyst-h:reverse-lunge':{"file":"amethyst-h-reverse-lunge-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Fente arrière : le pied avant reste au même endroit et l’autre recule.","oppositeFile":"amethyst-h-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-h:cableone':{"file":"amethyst-h-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras à la poulie : tour complète et mêmes appuis, poignée ramenée à la taille."},
 'amethyst-h:bird':{"file":"amethyst-h-bird-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bird dog : appuis d’une main et du genou opposé pendant l’allongement.","oppositeFile":"amethyst-h-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-h:strideCorePlay-2':{"file":"amethyst-h-strideCorePlay-2-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bird dog de gainage : bras et jambe opposés s’allongent, appuis visibles.","oppositeFile":"amethyst-h-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-h:sandbaglift':{"file":"amethyst-h-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de sac : même charge, pieds appuyés et prise à deux mains."},
 'amethyst-h:strideCircuit-3':{"file":"amethyst-h-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pas du patineur : alternance gauche/droite, pieds et mains visibles."},
 'amethyst-h:strideAgility':{"file":"amethyst-h-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas latéral : trois positions de bras et mêmes repères de sol."},
 'amethyst-h:highrow':{"file":"amethyst-h-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à leviers : même siège et mêmes axes, leviers ramenés vers le buste."},
 'amethyst-h:lyingham':{"file":"amethyst-h-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl allongé : bassin sur le banc, le rouleau accompagne les chevilles."},
 'amethyst-h:cablefly':{"file":"amethyst-h-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés à la poulie : les deux câbles partent des poulies hautes et restent visibles."},
 'amethyst-h:shoulder':{"file":"amethyst-h-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules machine : les leviers montent, dossier et pieds restent en place."},
 'amethyst-h:preacher':{"file":"amethyst-h-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : même barre EZ, bras calés sur le support."},
 'amethyst-h:sledpush':{"file":"amethyst-h-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau : mains aux mêmes hauteurs et charge stable."},
 'amethyst-h:backext':{"file":"amethyst-h-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos au banc : chevilles calées, buste ramené dans l’axe des jambes."},
 'amethyst-h:assistpull':{"file":"amethyst-h-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée : barre haute fixe, les genoux restent sur le support mobile."},
 'amethyst-h:pec':{"file":"amethyst-h-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pec deck : les deux leviers se rapprochent symétriquement devant la poitrine."},
 'amethyst-h:rear':{"file":"amethyst-h-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Reverse fly : même siège et même appareil, les bras s’écartent vers l’arrière."},
 'amethyst-h:strideHinge':{"file":"amethyst-h-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Charnière de hanches : appuis stables, hanches poussées vers l’arrière."},
 'amethyst-h:cablebartri':{"file":"amethyst-h-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la barre droite : la poulie reste fixe pendant l’extension."},
 'amethyst-h:dblateral':{"file":"amethyst-h-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales aux haltères : même paire, montée à hauteur des épaules."},
 'amethyst-h:tri':{"file":"amethyst-h-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : deux brins visibles, coudes près du corps."},
 'amethyst-h:wallpress':{"file":"amethyst-h-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du ballon : ballon tenu de la poitrine jusqu’au-dessus de la tête."},
 'amethyst-h:strideCorePlay-3':{"file":"amethyst-h-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Appui sur les mains et genoux : une pose fixe et cadrage complet."},
 'amethyst-h:strideCoord-2':{"file":"amethyst-h-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Coordination latérale : trois positions de bras et de pieds dans des cadres carrés."},
 'amethyst-h:dead':{"file":"amethyst-h-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Dead bug : bras et jambe opposés s’allongent, le tapis reste en place.","oppositeFile":"amethyst-h-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-h:strideBalance':{"file":"amethyst-h-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre sur un pied : un genou se lève et les bras s’ouvrent."},
 'amethyst-h:strideDance':{"file":"amethyst-h-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Danse libre : passage de la position de départ au mouvement latéral."},
 'amethyst-h:strideRope':{"file":"amethyst-h-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde à sauter : passage au-dessus de la tête, puis sous les pieds."},
 'amethyst-h:strideBox':{"file":"amethyst-h-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cardio boxe : d’une garde stable à un seul bras tendu.","oppositeFile":"amethyst-h-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-h:ergair':{"file":"amethyst-h-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air Bike : mouvement combiné des pédales et des deux poignées, ventilateur visible."},
 'amethyst-h:ergstairs':{"file":"amethyst-h-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier de cardio : appuis sur des marches différentes, machine entière."},
 'amethyst-h:walkmill':{"file":"amethyst-h-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : pas naturel sur le plateau, console et tapis visibles."},
 'amethyst-h:cardio-1':{"file":"amethyst-h-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : pédales et guidon fixe dans une vue complète."},
 'amethyst-h:ropewaves':{"file":"amethyst-h-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Cordes ondulatoires : ancrage et appuis fixes, les mains donnent l’ondulation."},
 'amethyst-h:hammercurl':{"file":"amethyst-h-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : deux haltères, prise neutre et coudes près du corps."},
 'amethyst-h:kbgoblet':{"file":"amethyst-h-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : même kettlebell tenue devant le buste, pieds en appui."},
 'amethyst-h:kbdead':{"file":"amethyst-h-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre à la kettlebell : hanches en charnière et charge centrée."},
 'amethyst-h:cableflyhigh':{"file":"amethyst-h-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies hautes : poignées rapprochées devant les hanches, pieds stables."},
 'amethyst-h:triext':{"file":"amethyst-h-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps à la machine : bras sur le même support et levier guidé."},
 'amethyst-h:overheadtri':{"file":"amethyst-h-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Triceps à la corde au-dessus de la tête : appuis et poulie fixes."},
 'amethyst-h:cablelat':{"file":"amethyst-h-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale à la poulie basse : une main et un câble, sans déplacement des appuis."},
 'amethyst-h:cablepress':{"file":"amethyst-h-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée à deux poulies : mêmes tours et appuis, les bras se déplient devant le buste."},
 'amethyst-h:cablecrunch':{"file":"amethyst-h-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à genoux : même corde à la poulie haute, le buste s’enroule."},
 'amethyst-h:cableflylow':{"file":"amethyst-h-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies basses : poignées de chaque côté puis rapprochées devant la poitrine."},
 'amethyst-h:cablecurl':{"file":"amethyst-h-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl unilatéral : une poignée sur la poulie basse, coude près du corps."},
 'amethyst-h:ham':{"file":"amethyst-h-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : coussin au-dessus des cuisses et rouleau derrière les chevilles."},
 'amethyst-h:seatedcalf':{"file":"amethyst-h-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : l’avant des pieds reste au bord de la plateforme tandis que les talons montent."},
 'amethyst-h:split-squat':{"file":"amethyst-h-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Squat bulgare : pied avant et banc stables, descente contrôlée.","oppositeFile":"amethyst-h-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"amethyst-h-split-squat-centre-r2.webp"},
 'amethyst-h:strideWarm-3':{"file":"amethyst-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : trois orientations du pied levé, le pied d’appui reste planté."},
 'amethyst-h:mobilityHip':{"file":"amethyst-h-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : main en appui sur le montant et jambe libre d’avant en arrière."},
 'amethyst-h:strideCool-3':{"file":"amethyst-h-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout en retour au calme. Avis indépendant."},
 'amethyst-h:cablebarcurl':{"file":"amethyst-h-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la poulie basse : barre courte, coudes stables et câble relié à la base."},
 'amethyst-h:kick':{"file":"amethyst-h-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche sur machine : avant-bras sur le support, le rouleau accompagne la jambe."},
 'amethyst-h:straightpull':{"file":"amethyst-h-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus : barre reliée à la poulie haute, mains vers les cuisses."},
 'amethyst-h:crunch':{"file":"amethyst-h-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la machine : le buste s’enroule, siège et rouleau de pieds stables."},
 'amethyst-h:lateral':{"file":"amethyst-h-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales à la machine : les deux bras poussent les coussins vers l’extérieur."},
 'amethyst-h:decline':{"file":"amethyst-h-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné à la machine : mêmes poignées, pieds posés et dossier stable."},
 'amethyst-h:hip':{"file":"amethyst-h-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust guidé : pieds sur la plateforme, la ceinture suit la montée du bassin."},
 'amethyst-h:belt':{"file":"amethyst-h-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat à la ceinture : chaîne encore visible, pieds stables et buste au-dessus des appuis."},
 'amethyst-h:strideMarch':{"file":"amethyst-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou levé et bras opposé, alternés."},
 'amethyst-h:mobilityAnkle':{"file":"amethyst-h-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : seul le pied libre change d’orientation."},
 'amethyst-h:mobilityShoulder':{"file":"amethyst-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : les bras changent de position, pieds stables."},
 'amethyst-h:strideSquat':{"file":"amethyst-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat sans charge : pieds stables, hanches et genoux se plient."},
 'amethyst-h:strideWallPush':{"file":"amethyst-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : mains et pieds conservent leurs appuis."},
 'amethyst-h:glutebridge':{"file":"amethyst-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds et épaules en appui, le bassin s’élève."},
 'amethyst-h:strideWarm-1':{"file":"amethyst-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou levé et bras opposé, alternés. Avis indépendant."},
 'amethyst-h:strideCool-1':{"file":"amethyst-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou levé et bras opposé, alternés. Avis indépendant."},
 'amethyst-h:strideCoord-1':{"file":"amethyst-h-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou levé et bras opposé, alternés. Avis indépendant."},
 'amethyst-h:strideWarm-2':{"file":"amethyst-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : les bras changent de position, pieds stables. Avis indépendant."},
 'amethyst-h:strideCool-2':{"file":"amethyst-h-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : les bras changent de position, pieds stables. Avis indépendant."},
 'amethyst-h:strideCircuit-1':{"file":"amethyst-h-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat sans charge : pieds stables, hanches et genoux se plient. Avis indépendant."},
 'amethyst-h:strideCircuit-2':{"file":"amethyst-h-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompe au mur : mains et pieds conservent leurs appuis. Avis indépendant."},
 'amethyst-h:strideCorePlay-1':{"file":"amethyst-h-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds et épaules en appui, le bassin s’élève. Avis indépendant."},
 'amethyst-h:calf':{"file":"amethyst-h-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : l’avant des pieds reste sur la plateforme lorsque les talons montent."},
 'amethyst-h:stepup':{"file":"amethyst-h-stepup-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Montée sur step : même marche, montée contrôlée et arrivée debout.","oppositeFile":"amethyst-h-stepup-opposite-r2.webp","labels":["Côté A","Centre","Côté B"],"centreSource":1},
 'amethyst-h:adduct':{"file":"amethyst-h-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adduction assise : les cuisses rapprochent les coussins placés à l’intérieur."},
 'amethyst-h:trxpress':{"file":"amethyst-h-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée en suspension : mêmes sangles et mêmes appuis pendant la flexion des coudes."},
 'amethyst-h:standingham':{"file":"amethyst-h-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : jambe d’appui stable, le rouleau suit l’autre cheville."},
 'amethyst-h:pal':{"file":"amethyst-h-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : pression devant le buste sans rotation, câble à hauteur de poitrine."},
 'amethyst-h:cablekick':{"file":"amethyst-h-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie basse : sangle fixée et pied d’appui stable."},
 'amethyst-h:curl':{"file":"amethyst-h-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl biceps à la machine : bras appuyés, pieds stables, même levier à poignée."},
 'amethyst-h:lowrow':{"file":"amethyst-h-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal à la poulie basse : pieds sur la plateforme et câble relié à la poignée."},
 'amethyst-h:facepull':{"file":"amethyst-h-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : les deux extrémités de la corde arrivent de chaque côté du visage."},
 'amethyst-h:ergellip':{"file":"amethyst-h-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'amethyst-h:trxrow':{"file":"amethyst-h-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage en suspension : sangles tendues, pieds fixes et corps gainé."},
 'amethyst-h:cardio-2':{"file":"amethyst-h-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'amethyst-h:pullover':{"file":"amethyst-h-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la machine : mêmes montants, pieds au sol, poignée guidée jusqu’au buste."},
 'amethyst-h:incline':{"file":"amethyst-h-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à leviers : même siège et même axe de rotation, appuis conservés."},
 'amethyst-h:dbpress':{"file":"amethyst-h-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché aux haltères : même banc et deux charges identiques dans les deux poses."},
 'amethyst-h:ergski':{"file":"amethyst-h-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : même portique, deux poignées et pieds stables pendant la tirée."},
 'amethyst-h:cableezcurl':{"file":"amethyst-h-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl EZ à la poulie basse : câble relié à la base, coudes près du corps."},
 'amethyst-h:farmcarry':{"file":"amethyst-h-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier : mêmes haltères, épaules stables et pas contrôlé."},
 'amethyst-h:sideplank':{"file":"amethyst-h-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Planche latérale : l’avant-bras et les pieds restent en appui quand le bassin monte."},
 'amethyst-h:barpullover':{"file":"amethyst-h-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre EZ : même banc, pieds au sol et tête soutenue."},
 'amethyst-h:abduct':{"file":"amethyst-h-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction assise : le siège reste fixe, les cuisses repoussent les coussins vers l’extérieur."},
 'amethyst-h:hack':{"file":"amethyst-h-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : les pieds restent sur la plateforme, seul le chariot coulisse sur les rails."},
 'amethyst-h:rdl':{"file":"amethyst-h-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre roumain : charnière de hanches, dos et appuis stables."},
 'amethyst-h:smithsquat':{"file":"amethyst-h-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : les rails, butées et appuis restent en place."},
 'amethyst-h:cablelatbar':{"file":"amethyst-h-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : même barre reliée à la poulie haute, sans siège."},
 'amethyst-h:dbrow':{"file":"amethyst-h-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un haltère : la main et le genou d’appui restent sur le banc."},
 'amethyst-h:dbshoulder':{"file":"amethyst-h-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules assis : deux haltères, même dossier et mêmes appuis."},
 'amethyst-h:plank':{"file":"amethyst-h-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Planche : une pose tenue, avant-bras et pointes de pieds sur le tapis."},
 'amethyst-h:bike':{"file":"amethyst-h-bike-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'amethyst-h:ergrow':{"file":"amethyst-h-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pieds sanglés, siège mobile et poignée reliée au volant."},
 'amethyst-h:legext':{"file":"amethyst-h-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des genoux, même rouleau devant les tibias, siège fixe."},
 'amethyst-h:assistdip':{"file":"amethyst-h-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : poignées parallèles et coussin au milieu sous les genoux."},
 'amethyst-h:barbench':{"file":"amethyst-h-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché libre : les deux montants, leurs crochets et le banc restent alignés."},
 'amethyst-h:smithbench':{"file":"amethyst-h-smithbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé guidé : mêmes butées fixes visibles en haut et en bas."},
 'amethyst-h:press':{"file":"amethyst-h-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Chest press : assise, appuis et pivots fixes, poignées poussées vers l’avant."},
 'amethyst-h:lat':{"file":"amethyst-h-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : même barre reliée à la poulie, de la position haute à la poitrine."},
 'amethyst-h:row':{"file":"amethyst-h-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage assis : poitrine soutenue, poignée ramenée aux côtes."},
 'amethyst-h:leg':{"file":"amethyst-h-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : le plateau coulisse sur les mêmes rails, pieds sur le plateau."},
 'amethyst-f:sandbaglift':{"file":"amethyst-f-sandbaglift-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de sac : même prise et même stance, du squat à la position debout."},
 'amethyst-f:reverse-lunge':{"file":"amethyst-f-reverse-lunge-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Fente arrière : reculer un pied, garder le pied avant en appui.","oppositeFile":"amethyst-f-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-f:strideCoord-2':{"file":"amethyst-f-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas latéral sans matériel, d’abord bras à l’horizontale puis en V."},
 'amethyst-f:strideAgility':{"file":"amethyst-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas latéral de l’autre côté, pied décalé dans les deux dernières positions."},
 'amethyst-f:strideBalance':{"file":"amethyst-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre : un genou levé, le pied d’appui au sol."},
 'amethyst-f:cablecurl':{"file":"amethyst-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl d’un bras : poignée simple reliée à la poulie basse."},
 'amethyst-f:straightpull':{"file":"amethyst-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras presque tendus, barre entre le haut de la poitrine et les cuisses."},
 'amethyst-f:cableone':{"file":"amethyst-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras : on garde la fente d’appui et on ramène le coude vers la hanche."},
 'amethyst-f:assistpull':{"file":"amethyst-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée : mains fixes, genoux en appui sur la plate-forme qui coulisse."},
 'amethyst-f:crunch':{"file":"amethyst-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch assis : on garde l’appui sous les pieds et on enroule le buste."},
 'amethyst-f:cablebartri':{"file":"amethyst-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps à la barre courte, à la poulie haute."},
 'amethyst-f:cableflylow':{"file":"amethyst-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies basses : les poignées montent et se rapprochent devant la poitrine."},
 'amethyst-f:cardio-1':{"file":"amethyst-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Une pose complète sur le vélo droit, mains au guidon et pieds sur les pédales."},
 'amethyst-f:sledpush':{"file":"amethyst-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau : le même traîneau au départ et pendant l’avancée du genou."},
 'amethyst-f:cablefly':{"file":"amethyst-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté debout à deux poulies : la position des pieds reste fixe."},
 'amethyst-f:strideCircuit-3':{"file":"amethyst-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pas du patineur : deux positions alternées, appui changé à chaque pas."},
 'amethyst-f:strideCorePlay-3':{"file":"amethyst-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Position à quatre appuis, mains sous les épaules et genoux sous les hanches."},
 'amethyst-f:bird':{"file":"amethyst-f-bird-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Extension croisée : alterne bras et jambe opposés, avec retour aux quatre appuis avant de changer de côté.","oppositeFile":"amethyst-f-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-f:strideCorePlay-2':{"file":"amethyst-f-strideCorePlay-2-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Extension croisée : alterne bras et jambe opposés, avec retour aux quatre appuis avant de changer de côté.","oppositeFile":"amethyst-f-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-f:cablecrunch':{"file":"amethyst-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à genoux, corde reliée à la poulie haute, tibias en appui."},
 'amethyst-f:tri':{"file":"amethyst-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps à la corde, même appui et poulie haute fixe."},
 'amethyst-f:cablepress':{"file":"amethyst-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée aux poulies : les poignées partent à hauteur de poitrine et se tendent vers l’avant."},
 'amethyst-f:cableflyhigh':{"file":"amethyst-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté poulies hautes : deux câbles, même position des pieds, poignées rapprochées vers le bas."},
 'amethyst-f:cablekick':{"file":"amethyst-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche : sangle à la cheville et pied d’appui au sol."},
 'amethyst-f:cablebarcurl':{"file":"amethyst-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la barre courte : poulie basse fixe, flexion des coudes sans changer les appuis."},
 'amethyst-f:triext':{"file":"amethyst-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des triceps sur machine assise : coudes en appui, poignées vers le bas."},
 'amethyst-f:cablelat':{"file":"amethyst-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : poignée reliée à la poulie basse, bras levé sur le côté."},
 'amethyst-f:strideRope':{"file":"amethyst-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde à sauter : passage au-dessus puis sous les pieds."},
 'amethyst-f:strideDance':{"file":"amethyst-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Deux positions de danse, avec le corps entier visible."},
 'amethyst-f:ropewaves':{"file":"amethyst-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Les deux brins de corde restent reliés au même ancrage."},
 'amethyst-f:strideWarm-3':{"file":"amethyst-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : trois positions du pied levé."},
 'amethyst-f:strideCool-3':{"file":"amethyst-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mobilité de cheville debout, avis indépendant."},
 'amethyst-f:strideBox':{"file":"amethyst-f-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Cardio boxe dans le vide : garde puis bras tendu.","oppositeFile":"amethyst-f-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-f:barbench':{"file":"amethyst-f-barbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé couché libre : les deux montants, leurs crochets et le banc restent alignés."},
 'amethyst-f:strideWallPush':{"file":"amethyst-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pompes au mur : mains et pieds sur les mêmes appuis."},
 'amethyst-f:strideCircuit-2':{"file":"amethyst-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideHinge':{"file":"amethyst-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Bascule des hanches, pieds fixes et mains derrière la tête."},
 'amethyst-f:mobilityAnkle':{"file":"amethyst-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : le pied d’appui reste au sol."},
 'amethyst-f:mobilityShoulder':{"file":"amethyst-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions de bras, pieds fixes."},
 'amethyst-f:strideWarm-2':{"file":"amethyst-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideCool-2':{"file":"amethyst-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideMarch':{"file":"amethyst-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : bras et genou opposés à chaque appui."},
 'amethyst-f:strideWarm-1':{"file":"amethyst-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideCool-1':{"file":"amethyst-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideCoord-1':{"file":"amethyst-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:strideSquat':{"file":"amethyst-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat sans charge, pieds au sol et bras à l’horizontale."},
 'amethyst-f:strideCircuit-1':{"file":"amethyst-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:glutebridge':{"file":"amethyst-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier : pieds, épaules et tête restent en appui."},
 'amethyst-f:strideCorePlay-1':{"file":"amethyst-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même mouvement que la fiche de référence ; avis indépendant."},
 'amethyst-f:hip':{"file":"amethyst-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust guidé : mêmes appuis et même pad sur le bassin, qui monte avec la poussée."},
 'amethyst-f:backext':{"file":"amethyst-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extensions de dos : banc incliné fixe, flexion de hanche puis retour dans l’alignement."},
 'amethyst-f:highrow':{"file":"amethyst-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à leviers : même siège et mêmes poignées, bras tendus puis coudes ramenés."},
 'amethyst-f:plank':{"file":"amethyst-f-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Planche : appui sur avant-bras et pointe des pieds, corps dans l’alignement."},
 'amethyst-f:lyingham':{"file":"amethyst-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl allongé : même banc, pivots fixes, rouleau derrière les chevilles dans les deux poses."},
 'amethyst-f:dblateral':{"file":"amethyst-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales debout : mêmes appuis, bras le long du corps puis levés sur les côtés."},
 'amethyst-f:hammercurl':{"file":"amethyst-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : prise neutre, même paire d’haltères et même placement de pieds."},
 'amethyst-f:kbdead':{"file":"amethyst-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre kettlebell : même appui au sol, la charge monte en même temps que le redressement."},
 'amethyst-f:wallpress':{"file":"amethyst-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée au ballon : ballon à hauteur de poitrine puis au-dessus de la tête, pieds immobiles."},
 'amethyst-f:kbgoblet':{"file":"amethyst-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : même kettlebell tenue devant la poitrine, pieds fixes, debout puis flexion."},
 'amethyst-f:dbrow':{"file":"amethyst-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras : même banc et mêmes appuis, bras tendu puis coude tiré vers les côtes."},
 'amethyst-f:dbshoulder':{"file":"amethyst-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules assis : mêmes haltères, même dossier, épaules puis haut du mouvement."},
 'amethyst-f:ergstairs':{"file":"amethyst-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier de cardio : deux marches distinctes et mains sur les rampes, machine entière."},
 'amethyst-f:belt':{"file":"amethyst-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat à la ceinture : même plateforme, ceinture reliée au levier."},
 'amethyst-f:stepup':{"file":"amethyst-f-stepup-r1.webp","rev":4,"width":1536,"height":768,"columns":2,"note":"Pars avec les deux pieds au sol, face à la marche. Monte puis redescends du même côté avant d’alterner le pied d’appel.","oppositeFile":"amethyst-f-stepup-opposite-r2.webp","labels":["Appui côté A","Debout sur la marche","Appui côté B","Départ au sol"],"centreFile":"amethyst-f-stepup-floor-r4.webp","playSequence":[3,0,1,0,3,2,1,2]},
 'amethyst-f:trxpress':{"file":"amethyst-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée en suspension : mêmes ancrages et pieds, coudes fléchis puis tendus."},
 'amethyst-f:adduct':{"file":"amethyst-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs assis : coussins à l’intérieur des cuisses, position ouverte puis rapprochée."},
 'amethyst-f:pal':{"file":"amethyst-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : même poignée, buste de face et appuis fixes."},
 'amethyst-f:standingham':{"file":"amethyst-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : appui fixe et même rouleau entraîné par la jambe."},
 'amethyst-f:trxrow':{"file":"amethyst-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage en suspension : mêmes ancrages et pieds d’une pose à l’autre."},
 'amethyst-f:kick':{"file":"amethyst-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la machine : pied d’appui fixe et même support."},
 'amethyst-f:lateral':{"file":"amethyst-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale assise : bras et coussins visibles sur les deux poses."},
 'amethyst-f:ergellip':{"file":"amethyst-f-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'amethyst-f:decline':{"file":"amethyst-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné : même machine, mêmes appuis de pieds et de dos."},
 'amethyst-f:ergair':{"file":"amethyst-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air bike : cadre et ventilateur visibles, mains aux poignées."},
 'amethyst-f:rear':{"file":"amethyst-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pec Deck inversé : écarter les bras en gardant les appuis."},
 'amethyst-f:cardio-2':{"file":"amethyst-f-ergellip-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'amethyst-f:calf':{"file":"amethyst-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout : appui avant-pied et talons qui montent."},
 'amethyst-f:ergrow':{"file":"amethyst-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pieds en place, le siège coulisse sur le rail."},
 'amethyst-f:bike':{"file":"amethyst-f-bike-fixed-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'emerald-h:smithbench':{"file":"emerald-h-smithbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé guidé : butée fixe visible à la même hauteur sur les deux poses ; seule la barre coulisse."},
 'emerald-f:smithbench':{"file":"emerald-f-smithbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé guidé : butée fixe visible à la même hauteur sur les deux poses ; seule la barre coulisse."},
 'amethyst-f:smithbench':{"file":"amethyst-f-smithbench-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé guidé : butée fixe visible à la même hauteur sur les deux poses ; seule la barre coulisse."},
 'amethyst-f:preacher':{"file":"amethyst-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre : coudes en appui et même barre EZ."},
 'amethyst-f:dead':{"file":"amethyst-f-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Dead bug : bras et jambe opposés s’allongent, repères stables au sol.","oppositeFile":"amethyst-f-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'amethyst-f:overheadtri':{"file":"amethyst-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : appuis stables et même poulie."},
 'amethyst-f:seatedcalf':{"file":"amethyst-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds en appui, talons qui montent."},
 'amethyst-f:walkmill':{"file":"amethyst-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : un pas naturel sur le bandeau."},
 'amethyst-f:ergski':{"file":"amethyst-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg : deux poignées et pieds stables pendant la traction."},
 'amethyst-f:cableezcurl':{"file":"amethyst-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl EZ à la poulie basse : câble visible et coudes près du corps."},
 'amethyst-f:curl':{"file":"amethyst-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl biceps à la machine : appuis et axe de mouvement conservés."},
 'amethyst-f:lowrow':{"file":"amethyst-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal assis : pieds calés et câble aligné."},
 'amethyst-f:facepull':{"file":"amethyst-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Face pull : tirer les deux brins de la corde vers le visage."},
 'amethyst-f:mobilityHip':{"file":"amethyst-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mobilité de hanche : balancer la jambe libre sans déplacer les appuis."},
 'amethyst-f:smithsquat':{"file":"amethyst-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat guidé : rails, barre et pieds en appui."},
 'amethyst-f:cablelatbar':{"file":"amethyst-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : même poulie, barre et appui."},
 'amethyst-f:abduct':{"file":"amethyst-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abduction : coussins extérieurs, base de machine fixe."},
 'amethyst-f:hack':{"file":"amethyst-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hack squat : chariot sur rails et pieds sur le plateau."},
 'amethyst-f:pullover':{"file":"amethyst-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over assis à disques : même siège et même levier."},
 'amethyst-f:sideplank':{"file":"amethyst-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage latéral, appui du coude et des pieds stable."},
 'amethyst-f:split-squat':{"file":"amethyst-f-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Squat bulgare, pied avant en appui et pied arrière sur le banc.","oppositeFile":"amethyst-f-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"amethyst-f-split-squat-centre-r2.webp"},
 'amethyst-f:barpullover':{"file":"amethyst-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre sur banc, même poste et deux positions."},
 'amethyst-f:farmcarry':{"file":"amethyst-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche du fermier, un haltère dans chaque main."},
 'amethyst-f:incline':{"file":"amethyst-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné à disques, siège fixe et poignées mobiles."},
 'amethyst-f:dbpress':{"file":"amethyst-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères, même vue au-dessus de la tête."},
 'amethyst-f:legext':{"file":"amethyst-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des genoux, rouleau devant le bas des tibias."},
 'amethyst-f:shoulder':{"file":"amethyst-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules à disques, dossier et pieds fixes."},
 'amethyst-f:ham':{"file":"amethyst-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Flexion de genou assise, rouleau mobile derrière les chevilles."},
 'amethyst-f:pec':{"file":"amethyst-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pec Deck : même siège et mêmes poignées rotatives."},
 'amethyst-f:leg':{"file":"amethyst-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse inclinée, mêmes appuis de pieds et dos soutenu."},
 'amethyst-f:row':{"file":"amethyst-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage assis, poitrine soutenue et poignée vers les côtes."},
 'amethyst-f:lat':{"file":"amethyst-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à la machine, cuisses sous le coussin et barre devant."},
 'amethyst-f:rdl':{"file":"amethyst-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain, déplacement des hanches et barre proche des jambes."},
 'amethyst-f:assistdip':{"file":"amethyst-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés, barres parallèles et plateforme sous les genoux."},
 'emerald-f:reverse-lunge':{"file":"emerald-f-reverse-lunge-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Fente arrière : une jambe recule tandis que le pied avant reste à plat.","oppositeFile":"emerald-f-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-f:split-squat':{"file":"emerald-f-split-squat-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Squat bulgare : pied arrière sur le banc, pied avant à plat.","oppositeFile":"emerald-f-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"emerald-f-split-squat-centre-r2.webp"},
 'emerald-f:cableone':{"file":"emerald-f-cableone-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un bras, colonne et câble visibles en entier."},
 'emerald-f:bird':{"file":"emerald-f-bird-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bird dog : deux carrés, bras et jambe opposés en extension.","oppositeFile":"emerald-f-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-f:plank':{"file":"emerald-f-plank-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Une pose : avant-bras et pointes de pieds sur le tapis."},
 'emerald-f:bike':{"file":"emerald-f-bike-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'emerald-f:strideCorePlay-2':{"file":"emerald-f-strideCorePlay-2-r1.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Bird dog : appuis au sol puis bras et jambe opposés en extension.","oppositeFile":"emerald-f-bird-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-f:mobilityAnkle':{"file":"emerald-f-mobilityAnkle-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville assise : seul le pied levé tourne."},
 'emerald-f:glutebridge':{"file":"emerald-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pont fessier, pieds et épaules gardent les mêmes appuis."},
 'emerald-f:strideCorePlay-1':{"file":"emerald-f-glutebridge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Même pont fessier que la fiche autonome, avis séparé."},
 'emerald-f:strideAgility':{"file":"emerald-f-strideAgility-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Repère du pas latéral sans saut, trois poses."},
 'emerald-f:strideDance':{"file":"emerald-f-strideDance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Deux gestes de danse, mains et chaussures visibles."},
 'emerald-f:mobilityHip':{"file":"emerald-f-mobilityHip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Balancier de hanche, main sur le montant et pied d’appui fixe."},
 'emerald-f:strideBalance':{"file":"emerald-f-strideBalance-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Équilibre sur une jambe, genou haut et bras ouverts."},
 'emerald-f:strideCircuit-3':{"file":"emerald-f-strideCircuit-3-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pas du patineur, réceptions alternées et silhouette entière."},
 'emerald-f:strideCoord-2':{"file":"emerald-f-strideCoord-2-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Pas de côté sans saut, pieds joints, bras ouverts puis levés en V."},
 'emerald-f:ropewaves':{"file":"emerald-f-ropewaves-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Deux brins attachés au même anneau et appuis fixes."},
 'emerald-f:strideRope':{"file":"emerald-f-strideRope-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Corde entière et passage sous les deux pieds."},
 'emerald-f:cablebartri':{"file":"emerald-f-cablebartri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la barre à la poulie haute, coudes près du buste."},
 'emerald-f:triext':{"file":"emerald-f-triext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps assise, mêmes poignées et coudes en appui."},
 'emerald-f:cablekick':{"file":"emerald-f-cablekick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension de hanche à la poulie basse, sangle de cheville visible."},
 'emerald-f:ergellip':{"file":"emerald-f-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'emerald-f:cardio-2':{"file":"emerald-f-ergellip-r2.webp","rev":2,"width":768,"height":768,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'emerald-f:ergski':{"file":"emerald-f-ergski-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"SkiErg, deux cordons distincts et pieds en appui."},
 'emerald-f:ergair':{"file":"emerald-f-ergair-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Air bike : deux poignées mobiles et pédales en opposition."},
 'emerald-f:sandbaglift':{"file":"emerald-f-sandbaglift-r1.webp","rev":1,"width":1280,"height":640,"columns":2,"note":"Même sac lesté et mêmes appuis de la prise au redressement."},
 'emerald-f:cablepress':{"file":"emerald-f-cablepress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée à deux poulies distinctes, appuis inchangés."},
 'emerald-f:hack':{"file":"emerald-f-hack-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Chariot incliné, pieds sur le même plateau et dos en appui."},
 'emerald-f:smithsquat':{"file":"emerald-f-smithsquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat à la barre guidée, pieds fixes et barre le long des rails."},
 'emerald-f:farmcarry':{"file":"emerald-f-farmcarry-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche avec deux haltères, même prise et buste stable."},
 'emerald-f:cablelatbar':{"file":"emerald-f-cablelatbar-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical à genoux : même barre, câble haut et appuis fixes."},
 'emerald-f:cableezcurl':{"file":"emerald-f-cableezcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la poulie basse avec barre EZ, coudes près du buste."},
 'emerald-f:straightpull':{"file":"emerald-f-straightpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage bras tendus, barre entre les mains et même appui au sol."},
 'emerald-f:cablelat':{"file":"emerald-f-cablelat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale unilatérale, poignée et câble unique."},
 'emerald-f:overheadtri':{"file":"emerald-f-overheadtri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps au-dessus de la tête, corde et même appui."},
 'emerald-f:curl':{"file":"emerald-f-curl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl assis à la machine avec le même pupitre et les appuis stables."},
 'emerald-f:rear':{"file":"emerald-f-rear-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté inversé à la machine, assise et appuis fixes."},
 'emerald-f:assistpull':{"file":"emerald-f-assistpull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Traction assistée, mains fixes et plateforme solidaire des genoux."},
 'emerald-f:sledpush':{"file":"emerald-f-sledpush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée du traîneau, mains fixes et appuis alternés."},
 'emerald-f:cablefly':{"file":"emerald-f-cablefly-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté à la poulie haute, deux poignées et appuis stables."},
 'emerald-f:preacher':{"file":"emerald-f-preacher-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl au pupitre, barre EZ et coudes en appui."},
 'emerald-f:kbdead':{"file":"emerald-f-kbdead-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé de terre kettlebell, charnière de hanches et appuis fixes."},
 'emerald-f:ham':{"file":"emerald-f-ham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl assis : coussin fixe sur les cuisses, rouleau mobile derrière les chevilles."},
 'emerald-f:dbpress':{"file":"emerald-f-dbpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé haltères : même banc, pieds fixes, haltères remontés au-dessus des pectoraux."},
 'emerald-f:kick':{"file":"emerald-f-kick-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Kickback machine : pied d’appui fixe, jambe mobile en arrière sur le rouleau."},
 'emerald-f:decline':{"file":"emerald-f-decline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé décliné guidé : mêmes appuis, poignées poussées vers l’avant."},
 'emerald-f:pullover':{"file":"emerald-f-pullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over assis à disques : même siège et appuis fixes, levier ramené vers le bas."},
 'emerald-f:lateral':{"file":"emerald-f-lateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévations latérales assises : mêmes appuis, leviers et coussins accompagnent les bras."},
 'emerald-f:mobilityShoulder':{"file":"emerald-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité des épaules : trois positions de bras, mêmes appuis."},
 'emerald-f:strideWarm-3':{"file":"emerald-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Mobilité de cheville debout : trois orientations du pied, même jambe levée."},
 'emerald-f:strideHinge':{"file":"emerald-f-strideHinge-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Bascule des hanches : mêmes appuis, dos neutre, mains derrière la tête."},
 'emerald-f:strideBox':{"file":"emerald-f-strideBox-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Boxe dans le vide : garde puis bras tendu, sans déplacer les pieds.","oppositeFile":"emerald-f-strideBox-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-f:strideWarm-2':{"file":"emerald-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement, avis distinct pour cette fiche."},
 'emerald-f:strideCool-2':{"file":"emerald-f-mobilityShoulder-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement, avis distinct pour cette fiche."},
 'emerald-f:strideCool-3':{"file":"emerald-f-strideWarm-3-r1.webp","rev":1,"width":2172,"height":724,"columns":3,"note":"Même mouvement, avis distinct pour cette fiche."},
 'emerald-f:ergrow':{"file":"emerald-f-ergrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Rameur : pieds sur les repose-pieds fixes, siège coulissant et poignée reliée au volant."},
 'emerald-f:wallpress':{"file":"emerald-f-wallpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Ballon lesté : mêmes appuis et ballon tenu dans les deux positions."},
 'emerald-f:cableflyhigh':{"file":"emerald-f-cableflyhigh-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies hautes : deux câbles distincts et bras qui se rapprochent vers le bas."},
 'emerald-f:cableflylow':{"file":"emerald-f-cableflylow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écartés poulies basses : bras dans un arc montant, pieds et poulies fixes."},
 'emerald-f:cablecrunch':{"file":"emerald-f-cablecrunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch à la poulie : les genoux restent au sol et le buste s’enroule, corde près de la tête."},
 'emerald-f:cablebarcurl':{"file":"emerald-f-cablebarcurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl à la barre en poulie basse : câble continu et coudes proches du buste."},
 'emerald-f:trxpress':{"file":"emerald-f-trxpress-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Poussée aux sangles : même ancrage et appuis fixes, buste aligné."},
 'emerald-f:calf':{"file":"emerald-f-calf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets debout à la machine : avant-pieds en place, talons relevés."},
 'emerald-f:hip':{"file":"emerald-f-hip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Hip thrust à disques : les pieds restent sur le plateau ; le bassin entraîne le levier."},
 'emerald-f:pal':{"file":"emerald-f-pal-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pallof press : même hauteur de poulie, appuis fixes et buste de face."},
 'emerald-f:crunch':{"file":"emerald-f-crunch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Crunch assis : enroulement du buste, bassin et pieds stabilisés."},
 'emerald-f:dbrow':{"file":"emerald-f-dbrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage d’un haltère : main et genou sur le banc, pied opposé au sol."},
 'emerald-f:trxrow':{"file":"emerald-f-trxrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage aux sangles : ancrage et appuis fixes, coudes fléchis à la fin."},
 'emerald-f:belt':{"file":"emerald-f-belt-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Belt squat : même station, pieds et mains en place, ceinture reliée à la charge."},
 'emerald-f:highrow':{"file":"emerald-f-highrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage haut à disques : même siège et même axe de levier, poitrine contre le support."},
 'emerald-f:incline':{"file":"emerald-f-incline-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé incliné : siège et pieds fixes, levier sur les mêmes pivots."},
 'emerald-f:standingham':{"file":"emerald-f-standingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : appui fixe et flexion de la jambe au contact du rouleau."},
 'emerald-f:barpullover':{"file":"emerald-f-barpullover-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Pull-over à la barre : même banc, pieds au sol et déplacement de la barre derrière la tête."},
 'emerald-f:strideWallPush':{"file":"emerald-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Les mains restent au mur et les pieds gardent le même appui."},
 'emerald-f:strideCircuit-2':{"file":"emerald-f-strideWallPush-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Variante identique du circuit ; avis propres à cette fiche."},
 'emerald-f:cablecurl':{"file":"emerald-f-cablecurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl unilatéral à la poulie basse : câble tendu, même poignée et pieds stables."},
 'emerald-f:seatedcalf':{"file":"emerald-f-seatedcalf-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds sur le support, coussin et levier accompagnent la montée."},
 'emerald-f:backext':{"file":"emerald-f-backext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension du dos au banc : chevilles calées, même support de hanches."},
 'emerald-f:strideSquat':{"file":"emerald-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat poids du corps : vue de profil, corps entier et pieds en appui."},
 'emerald-f:strideCircuit-1':{"file":"emerald-f-strideSquat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Le même squat du circuit, avec un avis indépendant."},
 'emerald-f:dead':{"file":"emerald-f-dead-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Dead bug : même vue du dessus, retour au centre entre les deux côtés.","oppositeFile":"emerald-f-dead-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-f:stepup':{"file":"emerald-f-stepup-r1.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Step-up : même marche basse, mêmes appuis de référence, deux poses lisibles.","oppositeFile":"emerald-f-stepup-opposite-r2.webp","labels":["Côté A","Centre","Côté B"],"centreSource":1},
 'emerald-f:barbench':{"file":"emerald-f-barbench-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé couché à la barre libre : rack fixe, mêmes appuis et barre visible."},
 'emerald-f:adduct':{"file":"emerald-f-adduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Adducteurs : coussins à l’intérieur des cuisses, appuis mobiles et poignées fixes."},
 'emerald-f:abduct':{"file":"emerald-f-abduct-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Abducteurs : coussins côté extérieur, pieds sur les repose-pieds mobiles."},
 'emerald-f:shoulder':{"file":"emerald-f-shoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules guidé : appareil, dossier et pieds fixes, leviers et disques mobiles."},
 'emerald-f:lowrow':{"file":"emerald-f-lowrow-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage horizontal à la poulie basse : câble et poignée en V, pieds sur le support incliné."},
 'emerald-f:facepull':{"file":"emerald-f-facepull-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage visage : même poulie, pieds stables, deux brins de corde et coudes hauts."},
 'emerald-f:tri':{"file":"emerald-f-tri-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : coudes près du buste et colonne fixe."},
 'emerald-f:lyingham':{"file":"emerald-f-lyingham-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : banc fixe, rouleau derrière les chevilles."},
 'emerald-f:dblateral':{"file":"emerald-f-dblateral-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : deux haltères, même posture, cadrage complet."},
 'emerald-f:hammercurl':{"file":"emerald-f-hammercurl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Curl marteau : prise neutre, même position debout et deux haltères dans les deux poses."},
 'emerald-f:pec':{"file":"emerald-f-pec-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Écarté assis : mêmes poignées et appareil fixe dans les deux positions."},
 'emerald-f:legext':{"file":"emerald-f-legext-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Extension des jambes : le rouleau accompagne les tibias, le dossier et les poignées restent fixes."},
 'emerald-f:row':{"file":"emerald-f-row-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage assis : poitrine en appui et pieds fixes, poignée ramenée aux côtes."},
 'emerald-f:sideplank':{"file":"emerald-f-sideplank-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Gainage latéral : appuis constants, bassin relevé sur la seconde vue."},
 'amethyst-f:press':{"file":"amethyst-f-press-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Chest Press : même poste et trajectoire, tenue et ambiance Améthyste."},
 'emerald-f:lat':{"file":"emerald-f-lat-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Tirage vertical : siège et cale-cuisses fixes, barre guidée par le câble."},
 'emerald-f:rdl':{"file":"emerald-f-rdl-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Soulevé roumain : pieds stables, même barre et charnière de hanches."},
 'emerald-f:leg':{"file":"emerald-f-leg-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : dossier et pieds stables, plateau mobile sur les rails."},
 'emerald-f:assistdip':{"file":"emerald-f-assistdip-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Dips assistés : poignées parallèles fixes, genoux sur le coussin mobile."},
 'emerald-f:dbshoulder':{"file":"emerald-f-dbshoulder-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Développé épaules : appuis et banc stables, deux phases."},
 'emerald-f:cardio-1':{"file":"emerald-f-cardio-1-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Vélo droit : selle, guidon et pédales engagés."},
 'emerald-f:press':{"file":"emerald-f-press-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Chest press : siège et pivot fixes, trajectoire des poignées visible."},
 'emerald-f:strideMarch':{"file":"emerald-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou et bras opposés, alternance des appuis."},
 'emerald-f:strideWarm-1':{"file":"emerald-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : genou et bras opposés, fiche d’échauffement."},
 'emerald-f:strideCoord-1':{"file":"emerald-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance des appuis, fiche coordination."},
 'emerald-f:strideCool-1':{"file":"emerald-f-strideMarch-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Marche sur place : alternance des appuis, fiche retour au calme."},
 'emerald-f:ergstairs':{"file":"emerald-f-ergstairs-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Escalier rotatif : appuis sur deux marches, machine entière."},
 'emerald-f:strideCorePlay-3':{"file":"emerald-f-strideCorePlay-3-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Quatre appuis : les deux mains et les deux genoux restent au sol."},
 'emerald-f:kbgoblet':{"file":"emerald-f-kbgoblet-r1.webp","rev":1,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : même kettlebell, pieds stables, deux phases carrées."},
 'emerald-f:walkmill':{"file":"emerald-f-walkmill-r1.webp","rev":1,"width":960,"height":960,"columns":1,"note":"Marche sur tapis : corps et appareil entiers, appuis visibles."},
 'emerald-h:farmcarry':{"file":"emerald-farmcarry-r1.webp","rev":1,"width":1774,"height":887,"note":"Prends un haltère par main et marche dans un espace dégagé, buste droit et épaules de niveau."},
 'emerald-h:sideplank':{"file":"emerald-sideplank-r1.webp","rev":1,"width":1774,"height":887,"note":"Place le coude sous l’épaule, sur le côté. Décolle les hanches jusqu’à aligner épaules, bassin et chevilles."},
 'emerald-h:rdl':{"file":"emerald-rdl-r1.webp","rev":1,"width":1774,"height":887,"note":"Pousse les hanches vers l’arrière, genoux légèrement fléchis. Garde la barre près des jambes et arrête la descente avant de perdre la position du dos."},
 'emerald-h:split-squat':{"file":"emerald-split-squat-r1.webp","rev":2,"width":1774,"height":887,"note":"Pose le dessus du pied arrière sur un banc stable. Garde le pied avant à plat et descends en contrôlant.","oppositeFile":"emerald-split-squat-opposite-r2.webp","labels":["Départ côté A","Côté A","Côté B","Centre"],"centreFile":"emerald-split-squat-centre-r2.webp"},
 'emerald-h:reverse-lunge':{"file":"emerald-reverse-lunge-r1.webp","rev":2,"width":1774,"height":887,"note":"Recule un pied. Plie les deux genoux en gardant le pied avant à plat, puis reviens debout.","oppositeFile":"emerald-reverse-lunge-opposite-r2.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-h:barpullover':{"file":"emerald-barpullover-r1.webp","rev":1,"width":1774,"height":887,"note":"Allonge-toi sur le banc, les pieds au sol. Garde les coudes légèrement fléchis et accompagne la barre derrière la tête dans une amplitude confortable."},
 'emerald-h:smithsquat':{"file":"emerald-smithsquat-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Traverse du haut, rails, pieds de la machine et chaussures visibles."},
 'emerald-h:cablelatbar':{file:'emerald-cablelatbar-r4.webp',rev:4,width:1774,height:887,note:"Repère une colonne de poulie haute avec une barre de tirage, sans siège ni cale-cuisses. Variante illustrée à genoux, buste stable, tire la barre devant toi vers le haut de la poitrine."},
 'emerald-h:abduct':{file:'emerald-abduct-r4.webp',rev:4,width:1774,height:887,note:"La base reste en place. Les deux repose-pieds suivent les bras mobiles, sans décoller le bassin."},
 'emerald-h:hack':{"file":"emerald-hack-r4.webp","rev":4,"width":1774,"height":887,"columns":2,"note":"Rails et plateforme fixes ; seul le chariot coulisse sous la charge."},
 'emerald-h:pullover':{file:'emerald-pullover-r4.webp',rev:4,width:1774,height:887,note:"Les appuis et le bâti restent fixes. Oriente le levier vers le bas sans déplacer le buste."},
 'emerald-h:incline':{"file":"emerald-incline-r4.webp","rev":4,"width":1536,"height":768,"columns":2,"note":"Développé incliné : plan rapproché régulier, avatar et machine entiers, siège et pivot fixes."},
 'emerald-h:dbpress':{file:'emerald-dbpress-r5.webp',rev:5,width:1774,height:887,note:"Vue du côté de la tête : au départ, les coudes sont décollés du buste et les avant-bras restent sous les haltères."},

 'emerald-h:lat':{"file":"emerald-lat-r6.webp","rev":6,"width":1774,"height":887,"columns":2,"note":"Nouveau point de vue : le siège fixé au socle et les pieds ne bougent pas."},
 'emerald-h:press':{"file":"emerald-press-r6.webp","rev":6,"width":1774,"height":887,"columns":2,"note":"Plan rapproché : machine entière, pieds et poignées visibles dans les deux positions."},
 'emerald-h:ergski':{"file":"emerald-ergski-r4.webp","rev":4,"width":1774,"height":887,"columns":2,"note":"SkiErg : deux phases carrées, bâti et poulies hautes visibles, deux cordons indépendants."},
 'emerald-h:cableezcurl':{file:'emerald-cableezcurl-r4.webp',rev:4,width:1774,height:887,note:"Machine visible du haut jusqu’au sol ; garde les coudes près du corps."},
 'emerald-h:curl':{file:'emerald-curl-r3.webp',rev:3,width:1774,height:887,note:"Même levier solidaire des poignées et même axe aligné avec les coudes. Les bras restent appuyés."},
 'emerald-h:lowrow':{file:'emerald-lowrow-r3.webp',rev:3,width:1774,height:887,note:"Face à la colonne : câble à hauteur de taille, pieds sur le support, poignée ramenée vers le ventre."},
 'emerald-h:mobilityHip':{file:'emerald-mobilityHip-r7.webp',rev:7,width:1774,height:887,note:"Garde la main sur le montant et le pied d’appui au sol. Balaye doucement d’avant en arrière sans tourner le bassin."},
 'emerald-h:strideCoord-2':{file:'emerald-strideCoord-2-r3.webp',rev:3,width:2172,height:724,columns:3,note:"Sans sauter : pieds joints, fais un pas de côté en ouvrant les bras, puis lève-les en V. Reviens pieds joints, bras baissés, et change de côté."},
 'emerald-h:row':{file:'emerald-row-r2.webp',rev:2,width:1774,height:887,note:"Tirage assis à la poulie, poitrine soutenue, poignée ramenée aux côtes."},
 'emerald-h:facepull':{file:'emerald-facepull-r7.webp',rev:7,width:1774,height:887,note:"Corde à deux branches, pieds fixes et coudes écartés au tirage."},
 'emerald-h:ergellip':{"file":"emerald-h-ergellip-fixed-r7.webp","rev":7,"width":887,"height":887,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'emerald-h:cardio-2':{"file":"emerald-h-ergellip-fixed-r7.webp","rev":7,"width":887,"height":887,"columns":1,"note":"Elliptique : une seule image fixe, pieds sur les pédales et mains sur les poignées."},
 'emerald-h:cablecurl':{"file":"emerald-cablecurl-r5.webp","rev":5,"width":1774,"height":887,"columns":2,"note":"Colonne et fixation du haut visibles. Une poignée individuelle part de la poulie basse."},

 'emerald-h:trxrow':{"file":"emerald-trxrow-r6.webp","rev":6,"width":1774,"height":887,"note":"Ancrage devant soi, talons fixes. Ramène les deux poignées vers les côtes sans plier les hanches."},
 'emerald-h:ham':{file:'emerald-ham-r4.webp',rev:4,width:1774,height:887,note:"Le rouleau mobile reste derrière les chevilles pendant la flexion."},
 'emerald-h:cablebarcurl':{"file":"emerald-cablebarcurl-r5.webp","rev":5,"width":1774,"height":887,"columns":2,"note":"Colonne entière et câble attaché au centre de la barre droite."},
 'emerald-h:cablekick':{"file":"emerald-cablekick-r6.webp","rev":6,"width":1774,"height":887,"columns":2,"note":"Extension fessier poulie basse : deux phases carrées et appareil entier, sangle et câble visibles."},
 'emerald-h:kick':{"file":"emerald-kick-r5.webp","rev":5,"width":1536,"height":768,"columns":2,"note":"Fessiers à la machine : deux carrés, rouleau en contact et pied d’appui stable."},
 'emerald-h:calf':{"file":"emerald-calf-r5.webp","rev":5,"width":1536,"height":768,"columns":2,"note":"Mollets debout : deux carrés ; épaules sous les coussins, avant-pieds sur le même support."},
 'emerald-h:straightpull':{file:'emerald-straightpull-r4.webp',rev:4,width:1882,height:836,note:"Tirage de la barre vers les cuisses depuis la poulie haute, coudes souples."},
 'emerald-h:crunch':{file:'emerald-crunch-r3.webp',rev:3,width:1774,height:887,note:"Bassin et pieds stables, le coussin suit l’enroulement du tronc."},
 'emerald-h:lateral':{file:'emerald-lateral-r4.webp',rev:4,width:1774,height:887,note:"Deux coussins relevés à hauteur d’épaules, pivots solidaires du châssis."},

 'emerald-h:stepup':{"file":"emerald-stepup-r10.webp","rev":10,"width":2661,"height":887,"columns":3,"note":"Pars face à la marche, les deux pieds à plat au sol. Pose un pied entier sur le step, puis monte l’autre pied pour te retrouver debout. Redescends du même côté avant d’alterner le pied de départ.","oppositeFile":"emerald-h-stepup-opposite-r8.webp","labels":["Départ au sol","Appui côté A","Debout sur la marche","Appui côté B"],"playSequence":[0,1,2,1,0,3,2,3]},
 'emerald-h:adduct':{"file":"emerald-adduct-r4.webp","rev":4,"width":1536,"height":768,"columns":2,"note":"Adducteurs : deux carrés, appuis mobiles et poignées fixes, coussins à l’intérieur des genoux."},
 'emerald-h:seatedcalf':{"file":"emerald-seatedcalf-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Mollets assis : avant-pieds en appui ; siège, base et cale-pieds fixes. Le coussin et la charge suivent les talons."},

 'emerald-h:trxpress':{"file":"emerald-trxpress-r5.webp","rev":5,"width":1774,"height":887,"note":"Ancrage derrière soi, pieds fixes. Fléchis les coudes pour descendre la poitrine entre les poignées."},
 'emerald-h:standingham':{"file":"emerald-standingham-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Leg curl debout : deux carrés, appui stable et cheville mobile contre le rouleau."},
 'emerald-h:pal':{"file":"emerald-pal-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Pallof press : deux carrés, haut de la colonne visible, même appui et buste de face."},
 'emerald-h:cableone':{file:'emerald-cableone-r3.webp',rev:3,width:1774,height:887,note:"Tirage du coude vers les côtes, câble relié à la poignée."},
 'emerald-h:decline':{file:'emerald-decline-r2.webp',rev:2,width:1774,height:887,note:"Poussée avec dos et pieds stables, blocs de plaques séparés."},
 'emerald-h:belt':{"file":"emerald-belt-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Belt squat : deux carrés ; chaîne, plateforme et tour complètes, pieds au même endroit."},
 'emerald-h:overheadtri':{file:'emerald-overheadtri-r2.webp',rev:2,width:1774,height:887,note:"Corde derrière la tête puis au-dessus, avec pieds stables."},
 'emerald-h:cablelat':{"file":"emerald-cablelat-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Élévation latérale : deux carrés, même poulie basse, poignée et position des pieds."},
 'emerald-h:cableflyhigh':{file:'emerald-cableflyhigh-r2.webp',rev:2,width:1774,height:887,note:"Poulies hautes fixes, câbles distincts, mains ramenées vers le bas."},
 'emerald-h:dead':{file:'emerald-dead-r5.webp',rev:6,width:1774,height:887,note:"Vue plongeante pour distinguer l’extension du bras et de la jambe opposée.","oppositeFile":"emerald-dead-opposite-r6.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-h:triext':{file:'emerald-triext-r1.webp',rev:1,width:1774,height:887,note:"Coudes sur le coussin et les deux poignées basculent autour du même pivot."},
 'emerald-h:bird':{"file":"emerald-strideCorePlay-2-r5.webp","rev":6,"width":1536,"height":768,"columns":2,"note":"Bird Dog : deux carrés, présentation de la position de départ puis extension du bras et de la jambe opposée. Alterner les côtés.","oppositeFile":"emerald-h-bird-opposite-r6.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-h:strideCorePlay-2':{"file":"emerald-strideCorePlay-2-r5.webp","rev":6,"width":1536,"height":768,"columns":2,"note":"Bird Dog : deux carrés, présentation de la position de départ puis extension du bras et de la jambe opposée. Alterner les côtés.","oppositeFile":"emerald-bird-opposite-r5.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-h:cablepress':{file:'emerald-cablepress-r2.webp',rev:2,width:1774,height:887,note:"Appuis fixes, poussée vers l’avant et hausse des deux charges."},
 'emerald-h:sandbaglift':{"file":"emerald-sandbaglift-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Même sac et même prise ; les pieds restent entiers dans le cadre."},
 'emerald-h:cablecrunch':{"file":"emerald-cablecrunch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Crunch à la corde : deux carrés, genoux au sol et colonne entière dans les deux phases."},
 'emerald-h:barbench':{"file":"emerald-barbench-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Les deux montants et crochets du rack sont visibles. Barre libre, sans rails."},
 'emerald-h:strideBalance':{"file":"emerald-strideBalance-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Équilibre : deux phases carrées, pieds, mains et tête visibles."},
 'emerald-h:strideDance':{"file":"emerald-strideDance-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Appuis et gestes des bras lisibles, main et chaussures entières dans les deux scènes."},
 'emerald-h:strideRope':{"file":"emerald-strideRope-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Corde entière : passage au-dessus de la tête, puis sous les chaussures."},
 'emerald-h:strideBox':{"file":"emerald-strideBox-r2.webp","rev":3,"width":1774,"height":887,"columns":2,"note":"Garde, puis coup droit dans le vide ; l’autre main reste près du visage.","oppositeFile":"emerald-strideBox-opposite-r3.webp","labels":["Centre","Côté A","Côté B"]},
 'emerald-h:ropewaves':{file:'emerald-ropewaves-r1.webp',rev:1,width:1774,height:887,note:"Deux brins attachés au même anneau fixe ; appuis au sol stables."},
 'emerald-h:strideCircuit-3':{"file":"emerald-strideCircuit-3-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Pas du patineur : deux carrés avec réceptions alternées et silhouette entière."},
 'emerald-h:strideAgility':{file:'emerald-strideCoord-2-r2.webp',rev:2,width:2172,height:724,columns:3,note:"Repère du pas latéral uniquement, pas de tout le circuit."},
 'emerald-h:mobilityAnkle':{file:'emerald-mobilityAnkle-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Variante assise des consignes du Guide ; seul le pied levé tourne."},
 'emerald-h:strideWarm-3':{file:'emerald-strideWarm-3-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Composante mobiliser les chevilles debout ; trois orientations du pied."},
 'emerald-h:strideCool-3':{file:'emerald-strideWarm-3-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Composante mobilité des chevilles debout du retour au calme."},
 'emerald-h:ergair':{"file":"emerald-ergair-r2.webp","rev":2,"width":960,"height":960,"columns":1,"note":"Air bike : cadrage carré natif, ventilateur, leviers et pédales complets."},
 'emerald-h:ergstairs':{"file":"emerald-ergstairs-r2.webp","rev":2,"width":1254,"height":1254,"columns":1,"note":"Escalier rotatif : cadrage carré natif, console et base entières, appuis sur deux marches."},
 'emerald-h:ergrow':{file:'emerald-ergrow-r1.webp',rev:1,width:1774,height:887,note:"Le siège coulisse sur son rail et les pieds restent sanglés au support."},
 'emerald-h:plank':{file:'emerald-plank-r1.webp',rev:1,width:1774,height:887,columns:1,note:"Position unique de maintien, avant-bras et pointes de pieds au sol."},
 'emerald-h:strideCorePlay-3':{"file":"emerald-strideCorePlay-3-r2.webp","rev":2,"width":960,"height":960,"columns":1,"note":"Gainage à quatre appuis : cadrage carré natif, genoux et mains visibles."},
 'emerald-h:walkmill':{"file":"emerald-walkmill-r2.webp","rev":2,"width":1254,"height":1254,"columns":1,"note":"Marche sur tapis : cadrage carré natif, tapis complet et appuis visibles."},
 'emerald-h:cardio-1':{"file":"emerald-cardio-1-r2.webp","rev":2,"width":960,"height":960,"columns":1,"note":"Vélo droit : cadre carré natif, silhouette entière et appuis visibles."},
 'emerald-h:mobilityShoulder':{file:'emerald-mobilityShoulder-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Trois positions comme dans le Guide, sur des appuis stables."},
 'emerald-h:strideWarm-2':{file:'emerald-mobilityShoulder-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Composante cercles de bras de l’échauffement."},
 'emerald-h:strideCool-2':{file:'emerald-mobilityShoulder-r1.webp',rev:1,width:2172,height:724,columns:3,note:"Composante mobilité des épaules du retour au calme."},
 'emerald-h:highrow':{file:'emerald-highrow-r1.webp',rev:1,width:1774,height:887,note:"La poitrine reste à l’appui, la charge de travail monte tandis que les disques stockés restent fixes."},
 'emerald-h:cableflylow':{"file":"emerald-cableflylow-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Écartés poulies basses : deux carrés, deux câbles, les pylônes et les pieds sont visibles."},
 'emerald-h:lyingham':{"file":"emerald-lyingham-r3.webp","rev":3,"width":1536,"height":768,"columns":2,"note":"Leg curl couché : deux cadrages carrés. Banc fixe, bras du levier sur le même support et le rouleau accompagne la flexion des genoux."},
 'emerald-h:cablefly':{file:'emerald-cablefly-r2.webp',rev:2,width:1774,height:887,note:"Deux poignées distinctes, appuis constants et piles qui montent avec la fermeture."},
 'emerald-h:shoulder':{"file":"emerald-shoulder-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Développé épaules machine : deux carrés, dossier et pieds fixes, bras et disques visibles."},
 'emerald-h:preacher':{file:'emerald-preacher-r1.webp',rev:1,width:1774,height:887,note:"Même barre EZ et coudes maintenus au contact du pupitre."},

 'emerald-h:hip':{"file":"emerald-hip-r3.webp","rev":3,"width":1774,"height":887,"note":"Plus d’amplitude au bassin, sans cambrer. Pieds sur le même support ; le coussin suit le levier."},
 'emerald-h:assistdip':{"file":"emerald-assistdip-r4.webp","rev":4,"width":1536,"height":768,"columns":2,"note":"Dips assistés : deux carrés, barres parallèles et coussin au milieu sous les genoux."},

 'emerald-h:sledpush':{"file":"emerald-sledpush-r3.webp","rev":3,"width":1774,"height":887,"note":"Traîneau sur patins. Les mains restent sur les poignées ; on alterne les appuis au sol."},
 'emerald-h:dbrow':{file:'emerald-dbrow-r1.webp',rev:1,width:1774,height:887,note:"Main et genou stables sur le banc, tirage de l’haltère vers les côtes."},
 'emerald-h:backext':{file:'emerald-backext-r1.webp',rev:1,width:1774,height:887,note:"Les pieds restent calés et le torse remonte de la hanche."},
 'emerald-h:assistpull':{"file":"emerald-assistpull-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Traction assistée : deux carrés, barre haute fixe et plateforme sous les genoux."},
 'emerald-h:pec':{file:'emerald-pec-r1.webp',rev:1,width:1774,height:887,note:"Vue de face, mains sur les mêmes poignées."},
 'emerald-h:rear':{file:'emerald-rear-r1.webp',rev:1,width:1774,height:887,note:"Poitrine au coussin, ouverture des bras avec appuis stables."},
 'emerald-h:kbgoblet':{"file":"emerald-kbgoblet-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Squat gobelet : même kettlebell et mêmes appuis, deux cadrages carrés natifs."},
 'emerald-h:dbshoulder':{"file":"emerald-dbshoulder-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Banc complet, deux appuis au sol et haltères visibles jusqu’en haut."},
 'emerald-h:kbdead':{"file":"emerald-kbdead-r3.webp","rev":3,"width":1774,"height":887,"columns":2,"note":"Même kettlebell et mêmes appuis, charnière de hanches visible."},
 'emerald-h:strideHinge':{file:'emerald-strideHinge-r1.webp',rev:1,width:1774,height:887,note:"Hanches vers l’arrière, pieds stables, dos et nuque dans l’axe."},
 'emerald-h:strideMarch':{"file":"emerald-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : bras et genou opposés à chaque appui. Deux scènes carrées ; avis indépendant par fiche."},
 'emerald-h:strideWarm-1':{"file":"emerald-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : bras et genou opposés à chaque appui. Deux scènes carrées ; avis indépendant par fiche."},
 'emerald-h:strideCool-1':{"file":"emerald-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : bras et genou opposés à chaque appui. Deux scènes carrées ; avis indépendant par fiche."},
 'emerald-h:strideCoord-1':{"file":"emerald-strideMarch-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Marche sur place : bras et genou opposés à chaque appui. Deux scènes carrées ; avis indépendant par fiche."},
 'emerald-h:strideCircuit-1':{file:'emerald-strideSquat-r1.webp',rev:1,width:1774,height:887,note:"Même squat sans charge, contrôlé séparément dans son circuit."},
 'emerald-h:strideCorePlay-1':{file:'emerald-glutebridge-r1.webp',rev:1,width:2172,height:724,note:"Même pont fessier, avec son propre avis dans le circuit."},
 'emerald-h:cablebartri':{file:'emerald-tri-r1.webp',rev:1,width:1536,height:1024,note:"Version avec le bon accessoire : barre droite sur la poulie haute."},
 'emerald-h:strideWallPush':{file:'emerald-strideWallPush-r1.webp',rev:1,width:1536,height:1024,note:"Mains contre le mur et pieds fixes pendant la flexion."},
 'emerald-h:strideCircuit-2':{file:'emerald-strideWallPush-r1.webp',rev:1,width:1536,height:1024,note:"Même geste de pompes au mur ; avis propre à cette fiche."},
 'emerald-h:dblateral':{file:'emerald-dblateral-r1.webp',rev:1,width:1774,height:887,note:"Deux haltères, même posture au départ et pendant l’élévation."},
 'emerald-h:tri':{"file":"emerald-tri-r4.webp","rev":4,"width":1536,"height":768,"columns":2,"note":"Extension triceps à la corde : deux carrés, poulie et corps visibles, coudes près du buste."},
 'emerald-h:strideSquat':{file:'emerald-strideSquat-r1.webp',rev:1,width:1774,height:887,note:"Pieds posés aux deux positions ; hanches et genoux se plient, bras à l’horizontale."},
 'emerald-h:glutebridge':{file:'emerald-glutebridge-r1.webp',rev:1,width:2172,height:724,note:"Pieds, épaules et tête restent en appui sur le tapis pendant la montée du bassin."},
 'emerald-h:hammercurl':{"file":"emerald-hammercurl-r3.webp","rev":3,"width":1774,"height":887,"columns":2,"note":"Même pose debout ; deux haltères, en prise neutre."},
 'emerald-h:leg':{"file":"emerald-leg-r2.webp","rev":2,"width":1536,"height":768,"columns":2,"note":"Presse à cuisses : deux carrés, rails et plateau chargés entiers, siège fixe."},
 'emerald-h:bike':{"file":"emerald-h-bike-fixed-r4.webp","rev":4,"width":720,"height":720,"columns":1,"note":"Vélo assis : une seule image fixe, pieds sur les pédales."},
 'emerald-h:wallpress':{"file":"emerald-wallpress-r2.webp","rev":2,"width":1774,"height":887,"columns":2,"note":"Décor continu, ballon et chaussures dans le cadre. Le ballon reste tenu."},
 'emerald-h:legext':{file:'emerald-legext-r2.webp',rev:2,note:'R2 : les pieds restent dégagés du cadre et le rouleau accompagne les tibias.'},
};
const KEY='stride-lab-image-reviews-v1';
const OWNER=KEY+':paired-owner';
const photoReviews=rows=>Object.fromEntries(Object.entries(rows||{}).filter(([key])=>!(/^[a-z]+-[hf]:silhouette:r[1-9][0-9]{0,5}$/).test(key)));
const statuses={ok:'Validé',fix:'À reprendre',bad:'Incorrect',ready:'À vérifier',missing:'Non produit'};
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const POSITION=KEY+':position';
function readLocal(key,fallback){
 try{const value=JSON.parse(localStorage.getItem(key)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:fallback}catch{return fallback}
}
// This batch marks the already published, approved revisions only.
const bilateralRework={"sapphire-f":{"strideBox":1,"bird":1,"dead":1,"strideCorePlay-2":1,"reverse-lunge":1,"split-squat":1,"stepup":1},"sapphire-h":{"reverse-lunge":1,"strideCorePlay-2":1,"split-squat":1,"dead":1,"bird":1,"strideBox":1,"stepup":1},"amethyst-h":{"reverse-lunge":1,"bird":1,"strideCorePlay-2":1,"dead":1,"strideBox":1,"split-squat":1,"stepup":1},"amethyst-f":{"reverse-lunge":1,"bird":1,"strideCorePlay-2":1,"strideBox":1,"stepup":1,"dead":1,"split-squat":1},"emerald-f":{"reverse-lunge":1,"split-squat":1,"bird":1,"strideCorePlay-2":1,"strideBox":1,"dead":1,"stepup":1},"emerald-h":{"split-squat":1,"reverse-lunge":1,"stepup":7,"dead":5,"bird":4,"strideCorePlay-2":5,"strideBox":2}};
const bilateralReworkAt=Date.parse('2026-12-12T11:35:57Z');
const bilateralReworkNote='Montrer aussi le mouvement de l’autre côté.';
function needsBilateralRework(reviews,id,v){
 if(!v)return false;
 const [person,exercise]=id.split(':');
 const entry=reviews[id+':r'+v.rev];
 return entry?.status==='ok' && (Date.parse(entry.at)||0)<=bilateralReworkAt && bilateralRework[person]?.[exercise]===v.rev;
}
const publishedState=(reviews,id,v)=>{
 if(!v)return 'missing';
 if(needsBilateralRework(reviews,id,v))return 'fix';
 const status=reviews[id+':r'+v.rev]?.status;
 return Object.hasOwn(statuses,status)&&status!=='missing'?status:'ready';
};
export async function getOverview(){
 const catalogue=JSON.parse(document.getElementById('catalog').textContent);
 const reviews=readLocal(KEY,{});
 const avatars=await Promise.all(roster.map(async([id,label])=>{
  const counts={ok:0,fix:0,bad:0,ready:0,missing:0,total:catalogue.length};
  for(const entry of catalogue){const key=id+':'+entry.id;counts[publishedState(reviews,key,variants[key])]++}
  const finalState=await packFinalState(id,counts,catalogue,variants);
  return {id,label,...counts,available:catalogue.length-counts.missing,finalState};
 }));
 return {avatars,last:readLocal(POSITION,null)};
}
export function mount(panel,{future=false}={}){
 const catalogue=future?futureCatalogue:JSON.parse(document.getElementById('catalog').textContent);
 const localRoster=future?roster.filter(([key])=>key==='emerald-h'):roster;
 const storageKey=future?KEY+':future':KEY,ownerKey=future?OWNER+':future':OWNER,positionKey=future?POSITION+':future':POSITION;
 const scoped=rows=>future?Object.fromEntries(Object.entries(rows||{}).filter(([key])=>key.startsWith('emerald-h:future-'))):photoReviews(rows);
 const references=new Set(catalogue.map(x=>x.ref)).size;
 let reviews={};
 try{const x=JSON.parse(localStorage.getItem(storageKey)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))reviews=scoped(x)}catch{}
 panel.innerHTML=`
 <div class="img-review-heading"><h2>${future?'Nouveaux exercices à vérifier':'Images d’exercices'}</h2><button type="button" data-open-filters>Choisir</button><button type="button" data-open-sync>Synchro</button></div>
 ${future?'<p class="muted">Cinq nouveaux gestes à valider séparément. Non disponibles dans OneStride.</p>':''}
 <div class="img-review-summary" aria-label="Bilan du personnage">
 <p data-part="count" class="muted" role="status"></p>
 <div class="img-review-stats" aria-label="Filtrer par décision">
  <button type="button" data-stat="ok"><strong>0</strong><span>Validées</span></button>
  <button type="button" data-stat="fix"><strong>0</strong><span>À reprendre</span></button>
  <button type="button" data-stat="bad"><strong>0</strong><span>Refusées</span></button>
  <button type="button" data-stat="ready"><strong>0</strong><span>À vérifier</span></button>
 </div>
 <div class="img-review-active-filter" hidden><span data-part="visible-count" role="status"></span><button type="button" data-clear-filters>Tout afficher</button></div>
 </div><div data-part="detail"></div>
 <div class="img-review-nav"><button type="button" data-step="-1" aria-label="Exercice précédent">← Précédent</button><button type="button" data-step="1" aria-label="Exercice suivant">Suivant →</button></div>
 <div class="img-review-feedback" hidden><span data-part="feedback" role="status"></span> <button type="button" data-undo>Annuler</button></div>
 <dialog data-panel="filters" class="img-fix-dialog">
 <form method="dialog"><div class="img-review-heading"><h3>Choisir les images</h3><button value="close">Fermer</button></div></form>
 <p class="muted">${catalogue.length} mouvements et variantes du Lab, issus de ${references} fiches.</p>
 <div class="img-review-tools">
 <label>Personnage<select data-pick="avatar"></select></label>
 <label>Statut<select data-pick="filter"><option value="">Tous les statuts</option><option value="present">Images disponibles</option><option value="unchecked">À contrôler (non validées)</option><option value="ready">À vérifier</option><option value="ok">Validé</option><option value="fix">À reprendre</option><option value="bad">Incorrect</option><option value="missing">Non produit</option></select></label>
 <label>Rechercher un mouvement<input type="search" data-pick="search" placeholder="Ex. Chest Press"></label>
 <label>Exercice<select data-pick="move"></select></label>
 </div><button type="button" data-select-done>Voir l’exercice</button>
 </dialog>
 <dialog data-panel="sync" class="img-fix-dialog">
 <form method="dialog"><div class="img-review-heading"><h3>Synchro des avis images</h3><button value="close">Fermer</button></div></form>
 <p class="muted" data-part="save" role="status">Les avis sont enregistrés sur cet appareil.</p>
 <div class="img-review-pose"><button type="button" data-sync>Synchroniser mes avis</button><button type="button" data-pair hidden>Activer la synchronisation privée</button><button type="button" data-export>Exporter mes avis images</button></div>
 </dialog>`;
 const q=x=>panel.querySelector(x),avatar=q('[data-pick=avatar]'),filter=q('[data-pick=filter]'),search=q('[data-pick=search]'),move=q('[data-pick=move]'),detail=q('[data-part=detail]'),notice=q('[data-part=save]');
 let rows=[],pose='',undo=null,epoch=0,syncing=false,syncTimer=0,syncAgain=false,firstSync=true;
 const dirty=new Set();
 const syncButton=q('[data-sync]'),pairButton=q('[data-pair]');
 const filters=q('[data-panel=filters]'),syncPanel=q('[data-panel=sync]');
 q('[data-open-filters]').onclick=()=>filters.showModal();
 q('[data-select-done]').onclick=()=>filters.close();
 q('[data-open-sync]').onclick=()=>{syncPanel.showModal();queueSync(0);};
 function queueSync(delay=300){
  clearTimeout(syncTimer);
  syncTimer=setTimeout(runSync,delay);
 }
 async function runSync(){
  if(syncing){syncAgain=true;return;}
  syncing=true;syncButton.disabled=true;
  const snapshot=reviews,revision=epoch,keys=new Set(dirty);
  notice.textContent='Synchronisation des avis images…';
  let result;
  try{
   const getToken=()=>localStorage.getItem('stride-animation-lab-private-token')||'';
   const token=getToken(),known=localStorage.getItem(ownerKey);
   const paired=/^[a-f0-9]{64}$/.test(token);
   const owner=paired?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join(''):'';
   if((known&&owner&&known!==owner)||getToken()!==token){
    result={reviews:snapshot,state:'denied',message:'Accès privé différent · les avis précédents restent sur cet appareil.'};
   }else{
    result=await syncImageReviews(snapshot,firstSync?{}:{dirty:[...keys]});
    if(getToken()!==token)result={reviews:snapshot,state:'denied',message:'Accès privé modifié · les avis restent sur cet appareil.'};
    else if(result.state==='synced'&&owner)localStorage.setItem(ownerKey,owner);
   }
  }catch{result={reviews:snapshot,state:'offline',message:'Synchronisation indisponible · les avis restent sur cet appareil.'};}
  if(result.state==='synced'){
   const current=reviews,merged=mergeImageReviews(current,scoped(result.reviews)),before=JSON.stringify(current),after=JSON.stringify(merged);
   if(before!==after){try{localStorage.setItem(storageKey,after);reviews=merged;if(epoch===revision&&!panel.querySelector('.img-fix-dialog[open]')){
     if(filter.value==='ready'&&!search.value.trim()&&!hasReady(avatar.value)){const next=nextPending(avatar.value,false);if(next)avatar.value=next;}
     refresh();
    }else updateSummary();}catch{}}
   for(const key of keys)if(current[key]===snapshot[key])dirty.delete(key);
   firstSync=false;
  }
  notice.textContent=result.message;pairButton.hidden=!['unpaired','denied'].includes(result.state);
  syncButton.disabled=false;syncing=false;
  if(syncAgain){syncAgain=false;queueSync();}
 }
 syncButton.onclick=()=>queueSync(0);
 pairButton.onclick=()=>{syncPanel.close();document.getElementById('lab-tab-animations')?.click();document.getElementById('pair')?.click();queueSync(0);};
 addEventListener('online',()=>queueSync(0));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!panel.hidden)queueSync(0);});
 document.getElementById('lab-tab-images')?.addEventListener('click',()=>queueSync(0));
 for(const name of ['pointerdown','keydown','input'])panel.addEventListener(name,()=>epoch++,{capture:true});
 avatar.replaceChildren(...localRoster.map(([key,label])=>new Option(label,key)));
 const asset=id=>variants[avatar.value+':'+id];
 const reviewKey=(id,v)=>avatar.value+':'+id+':r'+v.rev;
 const state=id=>publishedState(reviews,avatar.value+':'+id,asset(id));
 function hasReady(person){
  return catalogue.some(({id})=>{const key=person+':'+id;return publishedState(reviews,key,variants[key])==='ready'});
 }
 const reviewOrder=localRoster.map(([person])=>({person,available:catalogue.filter(({id})=>!!variants[person+':'+id]).length})).sort((a,b)=>b.available-a.available);
 function nextPending(after='',includeCurrent=true){
  const index=reviewOrder.findIndex(({person})=>person===after);
  const start=index<0?0:index+(includeCurrent?0:1);
  for(let i=0;i<reviewOrder.length;i++){
   const {person}=reviewOrder[(start+i)%reviewOrder.length];
   if(hasReady(person))return person;
  }
  return null;
 }
 function openPending(){
  const current=filter.value==='ready'&&!search.value.trim()&&hasReady(avatar.value)?avatar.value:'';
  const next=nextPending(current);
  if(next)avatar.value=next;
  filter.value='ready';search.value='';pose='';refresh(current?move.value:undefined);
 }

 const resume=readLocal(positionKey,null);
 if(resume&&localRoster.some(([key])=>key===resume.avatar)){
  avatar.value=resume.avatar;
  if([...filter.options].some(o=>o.value===resume.filter))filter.value=resume.filter;
  if(typeof resume.search==='string')search.value=resume.search;
 }
 const summaryButtons=[...panel.querySelectorAll('[data-stat]')];
 for(const button of summaryButtons)button.onclick=()=>{
  filter.value=filter.value===button.dataset.stat?'':button.dataset.stat;
  search.value='';pose='';refresh();
 };
 q('[data-clear-filters]').onclick=()=>{filter.value='';search.value='';pose='';refresh();};
 function updateSummary(){
  const counts={ok:0,fix:0,bad:0,ready:0,missing:0};
  for(const x of catalogue)counts[state(x.id)]++;
  const reviewed=counts.ok+counts.fix+counts.bad;
  const built=catalogue.length-counts.missing;
  const availability=counts.missing?' · '+counts.missing+' sans image':'';
  q('[data-part=count]').textContent=avatar.selectedOptions[0].textContent+' · '+reviewed+' / '+built+' vérifiée'+(reviewed===1?'':'s')+availability;
  for(const button of summaryButtons){
   button.querySelector('strong').textContent=String(counts[button.dataset.stat]);
   button.setAttribute('aria-pressed',String(filter.value===button.dataset.stat));
  }
 }
 let loopNotice='';
 const stepBack=q('[data-step="-1"]'),stepForward=q('[data-step="1"]');
 const pickedCategory=()=>filter.selectedOptions[0]?.textContent||'Tous les statuts';
 function refresh(preferred=move.value||'press',notice=''){
  loopNotice=notice;
  const term=norm(search.value.trim());
  rows=catalogue.filter(x=>(!term||norm(x.name+' '+x.group).includes(term))&&(!filter.value||(filter.value==='present'?!!asset(x.id):filter.value==='unchecked'?!!asset(x.id)&&state(x.id)!=='ok':state(x.id)===filter.value)));
  move.replaceChildren(...rows.map(x=>new Option(x.name,x.id)));
  if(rows.some(x=>x.id===preferred))move.value=preferred;
  move.disabled=!rows.length;
  updateSummary();
  render();
 }
 const feedback=q('.img-review-feedback');
 function saveEntry(key,status,note){
  const at=new Date(Math.max(Date.now(),(Date.parse(reviews[key]?.at)||0)+1)).toISOString();
  const updated={...reviews,[key]:{status,note:note.trim(),at}};
  try{localStorage.setItem(storageKey,JSON.stringify(updated));reviews=updated;notice.textContent='Avis enregistré sur cet appareil.';dirty.add(key);queueSync();return true;}
  catch{notice.textContent='Enregistrement impossible sur cet appareil.';return false;}
 }
 function vote(x,v,status,note){
  const key=reviewKey(x.id,v),prev=reviews[key];
  if(!saveEntry(key,status,note??prev?.note??''))return;
  undo={key,prev,avatar:avatar.value,id:x.id,filter:filter.value,search:search.value};feedback.hidden=false;
  feedback.dataset.action=status;
  const eligible=rows.filter(row=>row.id!==x.id&&asset(row.id));
  const pending=eligible.filter(row=>state(row.id)==='ready');
  const rest=pending.length?pending:!['','present','ready'].includes(filter.value)?eligible:[];
  const feedbackLabel=(status==='ok'?'✓ ':status==='bad'?'✕ ':'✎ ')+statuses[status]+' · '+x.name;
  q('[data-part=feedback]').textContent=feedbackLabel;
  if(filter.value==='ready'&&!search.value.trim()&&!hasReady(avatar.value)){
   const nextPerson=nextPending(avatar.value,false);
   if(nextPerson){
    avatar.value=nextPerson;pose='';
    q('[data-part=feedback]').textContent=feedbackLabel+' · Personnage suivant';
    refresh(undefined,'Personnage suivant');
    return;
   }
  }
  const current=catalogue.indexOf(x),following=rest.find(row=>catalogue.indexOf(row)>current),next=following||rest[0];
  pose='';refresh(next?.id||x.id,next&&!following?'Retour au début':'');

 }
 q('[data-undo]').onclick=()=>{
  if(!undo)return;
  const {key,prev,id,avatar:person,filter:previousFilter,search:previousSearch}=undo;
  if(!saveEntry(key,prev?.status||'ready',prev?.note||''))return;
  undo=null;feedback.hidden=true;delete feedback.dataset.action;avatar.value=person;pose='';filter.value=previousFilter;search.value=previousSearch;refresh(id);
 };
 function fixDialog(x,v){
  if(panel.querySelector('.img-fix-comment'))return;
  const dlg=document.createElement('dialog');dlg.className='img-fix-dialog img-fix-comment';
  dlg.innerHTML='<form><h3>À reprendre</h3><label>Qu’est-ce qui ne va pas ?<textarea aria-label="Commentaire" required maxlength="1600" placeholder="Ex. Les pieds ne touchent pas les pédales…"></textarea></label><div class="img-review-pose"><button type="button" data-cancel>Annuler</button><button type="submit" class="primary">Enregistrer</button></div></form>';
  const memo=dlg.querySelector('textarea');memo.value=reviews[reviewKey(x.id,v)]?.note||'';
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
  dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const n=memo.value.trim();if(!n){memo.focus();return;}dlg.close();vote(x,v,'fix',n);};
  dlg.addEventListener('close',()=>dlg.remove());panel.append(dlg);dlg.showModal();memo.focus();
 }
 let poseTimer;
 function render(){
  clearInterval(poseTimer);poseTimer=undefined;
  const index=rows.findIndex(x=>x.id===move.value),x=rows[index];
  try{localStorage.setItem(positionKey,JSON.stringify({avatar:avatar.value,filter:filter.value,search:search.value,id:x?.id||''}))}catch{}
  const active=!!(filter.value||search.value.trim());
  q('.img-review-active-filter').hidden=!(active||loopNotice);
  q('[data-clear-filters]').hidden=!active;
  q('[data-part=visible-count]').textContent=loopNotice?(loopNotice==='Personnage suivant'?loopNotice:'↻ '+loopNotice):rows.length+' résultat'+(rows.length===1?'':'s');
  stepBack.disabled=stepForward.disabled=index<0||rows.length<2;
  const atFirst=index===0&&rows.length>1,atLast=index===rows.length-1&&rows.length>1;
  stepBack.textContent=atFirst?'← Dernière':'← Précédent';
  stepBack.setAttribute('aria-label',atFirst?'Revenir au dernier exercice de la liste':'Exercice précédent');
  stepForward.textContent=atLast?'Retour au début ↻':'Suivant →';
  stepForward.setAttribute('aria-label',atLast?'Revenir au premier exercice de la liste':'Exercice suivant');
  detail.replaceChildren();
  if(!x){const empty=document.createElement('p');empty.className='img-review-empty muted';empty.textContent=filter.value==='ready'&&!search.value.trim()?(nextPending()?'Aucune image à vérifier pour ce personnage.':'Toutes les images disponibles ont reçu un avis.'):'Aucun exercice ne correspond à ces filtres.';detail.append(empty);return;}
  const heading=document.createElement('h3');heading.textContent=x.name;heading.title=x.name;
  const progress=document.createElement('small');progress.className='muted';progress.dataset.action=state(x.id);progress.textContent=statuses[state(x.id)]||statuses.ready;
  const position=document.createElement('small');position.className='img-review-position';position.dataset.part='position';
  position.textContent=(index+1)+' / '+rows.length;
  position.setAttribute('aria-label',(loopNotice?loopNotice+' : ':'')+'Exercice '+(index+1)+' sur '+rows.length+' · '+pickedCategory());
  position.setAttribute('role','status');
  const header=document.createElement('div');header.className='img-review-card-title';header.append(heading,position,progress);detail.append(header);
  const v=asset(x.id);
  if(needsBilateralRework(reviews,avatar.value+':'+x.id,v)){
   const pending=document.createElement('p');pending.className='muted';pending.textContent=bilateralReworkNote;detail.append(pending);
  }
  if(v){
   const toggles=document.createElement('div');toggles.className='img-review-pose';
   const stage=document.createElement('div');stage.className='img-review-stage';
   const frame=document.createElement('div');frame.className='img-review-frame';frame.tabIndex=0;
   const sourceCount=v.columns??2;
   const count=sourceCount+(v.oppositeFile?1:0)+(v.centreFile?1:0);
   const keys=['left','right','third','fourth'].slice(0,count);
   const names=count===3?['Avant','Milieu','Après']:['Avant','Après'];
   frame.setAttribute('role','group');
   frame.setAttribute('aria-label',count===1?'Illustration de l’exercice':'Image interactive : toucher pour alterner les poses');
   const width=v.width??1440,height=v.height??720;
   const splitPlay=x.id==='split-squat'&&v.poseCycle==='split-squat-lateral'&&v.columns===2&&count===4&&width===2*height&&Number.isInteger(height)&&height>0&&new Set([v.file,v.oppositeFile,v.centreFile]).size===3&&[v.file,v.oppositeFile,v.centreFile].every(f=>/^[a-z0-9][a-z0-9-]*\.webp$/i.test(f))&&Array.isArray(v.labels)&&v.labels.length===4&&new Set(v.labels).size===4&&v.labels.every(label=>typeof label==='string'&&label.trim().length>0&&label.length<=48);
   const requestedPlay='playSequence' in v||'poseCycle' in v;
   const customPlay=requestedPlay&&validFourPosePlay(v);
   const optionOrder=splitPlay?[0,1,3,2]:customPlay&&v.centreFile?(v.stepUpTopSource===0?[3,1,0,2]:[3,0,1,2]):undefined;
   const requestedCompare=v.compareOrder;
   const comparisonOnly=Array.isArray(requestedCompare)&&requestedCompare.length===count
    &&keys.every((_,i)=>requestedCompare.includes(i))?requestedCompare:undefined;
   const compareOrder=optionOrder??comparisonOnly;
   const defaultPose=customPlay?keys[v.playSequence[0]]:'left';
   if(!keys.includes(pose)&&pose!=='both')pose=defaultPose;
   const framed=makeExerciseFrames({src:'./exercise-images/'+v.file,width,height,count:sourceCount,lockBaseFrom:v.lockBaseFrom,sideASrc:v.sideAFile?'./exercise-images/'+v.sideAFile:undefined,oppositeSrc:v.oppositeFile?'./exercise-images/'+v.oppositeFile:undefined,centreSrc:v.centreFile?'./exercise-images/'+v.centreFile:undefined,compareOrder});
   frame.append(framed.svg);
   const options=count===1?[]:[...(optionOrder||keys.map((_,i)=>i)).map(i=>[keys[i],v.labels?.[i]||names[i]]),['both','Comparer']];
   const selectPose=()=>{
    if(!keys.includes(pose)&&(pose!=='both'||count===1))pose=defaultPose;
    frame.dataset.pose=pose;framed.select(pose==='both'?null:Math.max(keys.indexOf(pose),0));
    for(const b of toggles.querySelectorAll('button[value]'))b.setAttribute('aria-pressed',String(b.value===pose));
   };
   const stopLoop=()=>{clearInterval(poseTimer);poseTimer=undefined;if(loopButton)loopButton.setAttribute('aria-pressed','false');};
   const loopButton=(splitPlay||customPlay||(!requestedPlay&&v.oppositeFile))?document.createElement('button'):null;
   const centre=v.centreFile?keys[sourceCount+1]:keys[v.centreSource??0];
   const sideA=keys[v.centreSource===1?0:1],sideB=keys[sourceCount];
   const cycle=splitPlay?[keys[0],keys[1],keys[0],keys[3],keys[2],keys[3]]:customPlay?v.playSequence.map(index=>keys[index]):loopButton?[centre,sideA,centre,sideB]:null;
   let step=cycle?cycle.indexOf(pose):-1;
   const selectCycle=n=>{step=n;pose=cycle[step];selectPose()};
   if(loopButton){
    frame.setAttribute('aria-label',splitPlay?'Toucher ou appuyer sur Entrée : départ, descente et retour du même côté, puis changement de jambe':customPlay?'Toucher ou appuyer sur Entrée pour avancer : départ au sol, montée, retour au sol, puis autre côté':'Toucher pour avancer : centre, côté A, centre, côté B');
    loopButton.type='button';loopButton.textContent='Boucle';loopButton.setAttribute('aria-label',splitPlay?'Lire les deux côtés du squat bulgare':customPlay?'Lire la montée et la descente des deux côtés, depuis le sol':'Lire la boucle des deux côtés avec retour au centre');
    const startLoop=()=>{
     stopLoop();selectCycle(0);loopButton.setAttribute('aria-pressed','true');
     poseTimer=setInterval(()=>{
      if(!frame.isConnected||!frame.getClientRects().length){stopLoop();return;}
      if(document.hidden)return;
      selectCycle((step+1)%cycle.length);
     },1000);
    };
    loopButton.onclick=()=>poseTimer?stopLoop():startLoop();
    loopButton.setAttribute('aria-pressed','false');
   }
   for(const [key,label] of options){const b=document.createElement('button');b.type='button';b.value=key;b.textContent=label;b.onclick=()=>{stopLoop();if(cycle)step=cycle.indexOf(key);pose=key;selectPose()};toggles.append(b);}
   if(loopButton)toggles.append(loopButton);
   if(v.note||x.images?.length){const b=document.createElement('button');b.type='button';b.textContent='Référence';b.onclick=()=>referenceDialog(x,v);toggles.append(b);}
   const act=kind=>kind==='fix'?fixDialog(x,v):vote(x,v,kind);
   const shortcuts=document.createElement('div');shortcuts.className='img-review-votes';
   const play=bindReviewGestures(frame,{flip:()=>{stopLoop();if(cycle)selectCycle((step+1)%cycle.length);else if(count>1){pose=keys[(keys.indexOf(pose)+1)%count];selectPose()}},vote:act,preview:(kind,committed)=>{
    for(const b of shortcuts.children){b.dataset.preview=String(b.dataset.action===kind);b.dataset.confirming=String(b.dataset.action===kind&&committed);}
   }});
   for(const [key,label,icon] of [['bad','Incorrect','✕'],['fix','À reprendre','✎'],['ok','Validé','✓']]){
    const b=document.createElement('button');b.type='button';b.dataset.action=key;b.setAttribute('aria-pressed',String(state(x.id)===key));b.textContent=icon+' '+label;b.onclick=()=>play(key);shortcuts.append(b);
   }
   selectPose();stage.append(frame);detail.append(toggles,stage,shortcuts);
  }else{
   const msg=document.createElement('p');msg.className='img-review-empty';msg.textContent='L’illustration de ce personnage n’est pas encore disponible pour cet exercice.';detail.append(msg);
   if(x.images?.length){const b=document.createElement('button');b.textContent='Voir le mannequin';b.onclick=()=>referenceDialog(x,null);detail.append(b);}
  }
 }
 function referenceDialog(x,v){
  const dlg=document.createElement('dialog');dlg.className='img-fix-dialog img-reference-dialog';dlg.setAttribute('aria-labelledby','image-ref-title');
  const top=document.createElement('div');top.className='img-review-heading img-reference-header';
  const t=document.createElement('h3');t.id='image-ref-title';t.textContent='Référence · '+x.name;
  const close=document.createElement('button');close.type='button';close.textContent='×';close.title='Fermer';close.setAttribute('aria-label','Fermer la référence');close.onclick=()=>dlg.close();
  top.append(t,close);dlg.append(top);
  const note=v&&(reviews[reviewKey(x.id,v)]?.note||v.note);
  if(note){const text=document.createElement('p');text.textContent=note;dlg.append(text);}
  const refs=document.createElement('div');refs.className='img-review-ref';
  for(const source of referencesFor(x)){if(source!==pulleyReference&&!/^(?:https:\/\/|data:image\/)/i.test(source.url))continue;const fig=document.createElement('figure'),i=new Image(),caption=document.createElement('figcaption');if(source.diptych){fig.style.flex='1 1 100%';i.style.aspectRatio='2 / 1';}i.loading='lazy';i.src=source.url;i.alt=source.label||x.name;caption.textContent=source.label||'Référence';fig.append(i,caption);refs.append(fig);}dlg.append(refs);
  dlg.addEventListener('close',()=>dlg.remove());panel.append(dlg);dlg.showModal();
 }
 for(const s of [avatar,filter,search])s.addEventListener(s===search?'input':'change',()=>{pose='';refresh();});
 move.addEventListener('change',()=>{pose='';loopNotice='';render();});
 for(const b of [stepBack,stepForward])b.onclick=()=>{
  if(move.selectedIndex<0||rows.length<2)return;
  const target=move.selectedIndex+Number(b.dataset.step);
  loopNotice=target===rows.length?'Retour au début':target<0?'Retour à la fin':'';
  move.selectedIndex=(target+rows.length)%rows.length;pose='';render();
 };
 q('[data-export]').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schema:'stride-lab-image-reviews-v1',reviews},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='stride-lab-avis-images.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
 refresh(resume?.id||'press');queueSync(0);
 return {open(selection={}){
  if(selection.next){openPending();return}
  if(!localRoster.some(([key])=>key===selection.avatar))return;
  avatar.value=selection.avatar;filter.value=[...filter.options].some(o=>o.value===selection.filter)?selection.filter:'';
  search.value='';pose='';refresh(selection.id);
 }};
}
