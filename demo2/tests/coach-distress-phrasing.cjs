'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect,message}=require(path.resolve(root,'stride-coach-safety.js'));
const cases={
 chest:[
  'J’ai le thorax oppressé','Mon thorax est oppressé','J’ai la cage thoracique serrée',
  'Ma poitrine est comme comprimée','Ça me comprime la poitrine','Au repos, ça se serre dans ma poitrine',
  'Ma poitrine se serre dès que je marche','Mon thorax reste serré','g la poitrine oppressee',
  'Je n’ai pas mal au genou, mais ma poitrine est toute serrée','Ça me serre le thorax','J’ai eu la poitrine serrée hier',
 ],
 breathing:[
  'Je n’arrive pas à reprendre ma respiration','J’arrive plus à retrouver mon souffle',
  'Je peux plus inspirer','J’ai du mal à reprendre mon souffle au repos','Impossible de reprendre mon souffle',
  'Mon thorax est normal, mais je n’arrive plus à reprendre mon souffle au repos',
 ],
 denial:[
  'Je n’ai pas la poitrine serrée','Ma poitrine n’est plus serrée','Mon thorax n’est pas oppressé',
  'Ça ne me comprime plus la poitrine','Ma cage thoracique n’est pas comprimée','Je n’ai aucune difficulté à retrouver mon souffle',
 ],
 history:[
  'J’avais le thorax oppressé il y a cinq ans','Il y a cinq ans, ma poitrine était serrée',
  'Il y a trois ans, j’avais la cage thoracique comprimée',
 ],
 ambiguous:[
  'Je n’ai pas la poitrine serrée au repos, mais à l’effort.',
  'Je ne ressens pas de pression sur la poitrine au repos, sauf quand je cours.',
 ],
 none:[
  'Après le sprint j’ai mis du temps à retrouver mon souffle','Je reprends mon souffle entre les séries',
  'Je veux travailler mon souffle pendant les séances de vélo','Je veux éviter que ma poitrine se serre',
  'Ma brassière est serrée','Je fais du développé couché prise serrée','Je serre les omoplates',
 ],
};
const counted=[];
for(const [expected,list] of Object.entries(cases))for(const raw of list)for(const text of [raw,raw.toUpperCase(),raw.normalize('NFD').replace(/\p{M}/gu,'').replace(/’/g,"'")]){
 const x=inspect(text),flag=['chest','breathing'].includes(expected),want=flag?'stop':expected;
 const pass=x.kind===want&&(flag?x.redFlag===expected&&x.blocked&&/15 ou 112/.test(message(x)):!x.redFlag&&x.blocked===(want==='ambiguous'));
 if(!process.env.MEASURE_BASELINE)assert(pass,JSON.stringify({text,expected,x}));
 counted.push({text,expected,actual:x.kind,flag:x.redFlag,pass});
}
const contrasts=[
 ['Je n’ai pas la poitrine serrée au repos, mais je n’arrive pas à reprendre mon souffle','breathing'],
 ['Je reprends mon souffle entre deux séries mais mon thorax est oppressé','chest'],
 ['Il y a cinq ans j’avais la poitrine serrée, mais aujourd’hui mon thorax est comprimé','chest'],
 ['Mon thorax n’est plus oppressé, mais j’ai du mal à respirer','breathing'],
];
for(const [text,expected] of contrasts){
 const r=inspect(text),pass=r.kind==='stop'&&r.redFlag===expected&&r.blocked;
 if(!process.env.MEASURE_BASELINE)assert(pass,JSON.stringify({text,expected,r}));
 counted.push({text,expected,actual:r.kind,flag:r.redFlag,pass});
}
console.log('Vigilance oppression et respiration : '+counted.length+' contrôles, '+counted.filter(x=>!x.pass).length+' écarts.');
if(process.env.MEASURE_BASELINE)console.log(JSON.stringify(counted.filter(x=>!x.pass)));
