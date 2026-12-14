'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=s.indexOf('function '+a+'('),hi=s.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return s.slice(lo,hi);};
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const localDay=t=>{const d=new Date(t);return [d.getFullYear(),...[(d.getMonth()+1),d.getDate()].map(x=>String(x).padStart(2,'0'))].join('-');};
const parse=vm.runInNewContext(read('strideExplicitDeadline','strideOfferEventDeadline')+read('strideMuscleMaintenanceIntent','localGoalSuggestions')+
 read('strideGoalText','strideCoachHealth')+';({strideExplicitDeadline,strideSportIntent})',{Date,localDay,strideCoachHealth:inspect,strideGoalRequiresReview:t=>inspect(t).blocked});
const now=new Date(2027,0,31,16,30).getTime(),cases=[
 ['Je pars au ski dans deux mois','2027-03-31',true],
 ['Je pars au ski dans un mois','2027-02-28',true],
 ['Je veux préparer un semi-marathon dans 8 semaines','2027-03-28',true],
 ['Je veux préparer un semi marathon en course à pied dans 8 semaines','2027-03-28',true],
 ['Je veux préparer un 10km en course à pied dans 8 semaines','2027-03-28',true],
 ['Je veux préparer un semi-marathon ou un marathon dans 8 semaines',null],
 ['Je veux préparer un tournoi de padel et de tennis dans 8 semaines',null],
 ['Je veux préparer le ski ou le snowboard dans 8 semaines',null],
 ['Je veux préparer un semi-marathon et un trail dans 8 semaines',null],

 ['Je veux préparer une randonnée en montagne dans cinq semaines','2027-03-07',true],
 ['Je veux préparer mon tournoi de padel le 2027-03-16','2027-03-16',false],
 ['Je veux préparer le marathon le 2027-02-30',null],
 ['Je veux préparer le marathon le 2027-01-30',null],
 ['Je veux préparer le marathon le 2028-05-30',null],
 ['Je veux préparer le marathon dans 0 jours',null],
 ['Je ne veux pas préparer un semi-marathon dans huit semaines',null],
 ['Je veux préparer un semi-marathon dans 6 semaines ou dans 8 semaines',null],
 ['Je veux préparer un semi-marathon dans 6 semaines, ou dans 8 semaines',null],
 ['Je veux préparer un semi-marathon dans 6 à 8 semaines',null],
 ['Je veux préparer un semi-marathon. Mon abonnement commence dans deux mois',null],
 ['Dans deux mois je déménage. Je veux préparer le ski.',null],
 ['Je ne veux pas me préparer pour le ski dans un mois. Je veux préparer le padel.',null],
 ['Mon épaule me fait mal. Je veux préparer un tournoi de padel dans deux mois.',null],
 ['Je veux préparer un marathon dans deux mois. Je veux préparer un tournoi de padel dans trois mois.',null],
 ['Je veux préparer un marathon dans deux mois. Je veux préparer un marathon dans trois mois.',null],
 ['Je joue au padel cette semaine. J’aimerais travailler mes bras.',null],
 ['Je veux préparer le ski dans deux mois. J’ai seulement 30 minutes disponibles.', '2027-03-31',true],
 ['Je pars au ski dans deux mois mais je veux aussi faire deux séances par semaine.','2027-03-31',true],
 ['Je veux préparer un semi-marathon dans un jour','2027-02-01',true],
 ['Je veux préparer un semi-marathon d’ici six semaines','2027-03-14',true],
 ['Je veux préparer le semi-marathon le 14 mars 2027','2027-03-14',false],
 ['Je veux préparer le semi-marathon le 14/03/2027','2027-03-14',false],
 ['Je veux préparer mon tournoi de padel du 1er février 2027','2027-02-01',false],
 ['Je veux préparer une randonnée le 5 août 2027','2027-08-05',false],
 ['Je veux préparer le marathon le 9/4/2027','2027-04-09',false],
 ['Je veux préparer le ski le 25 DÉCEMBRE 2027','2027-12-25',false],
 ['Je veux préparer le marathon le 05/08/2027','2027-08-05',false],
 ['Je veux préparer le marathon le 1 mars 2027','2027-03-01',false],
 ['Je veux préparer le marathon le 31/04/2027',null],
 ['Je veux préparer le marathon le 29 février 2027',null],
 ['Je veux préparer le marathon le 2er mars 2027',null],
 ['Je veux préparer le marathon le 12/24/2027',null],
 ['Je veux préparer le marathon le 5 janvier 2027',null],
 ['Je veux préparer le marathon le 14 mars',null],
 ['Je veux préparer le marathon le 14/03',null],
 ['Je veux préparer le marathon le 14 mars 2027 ou le 21 mars 2027',null],
 ['Je veux préparer le marathon le 14 mars 2027, ou le 21 mars 2027',null],
 ['Je veux préparer le marathon le 14/03/2027, ou le 21/03/2027',null],
 ['Je veux préparer le marathon. Mes vacances commencent le 14 mars 2027',null],
 ['Je veux préparer le marathon le 14 mars 2027 après une prothèse du genou. Je suis en post-op',null],
];
for(const [phrase,date,estimated] of cases){
 const got=parse.strideExplicitDeadline(phrase,parse.strideSportIntent(phrase),now);
 assert.equal(got?.date||null,date,phrase);if(date)assert.equal(got.estimated,estimated,phrase);
}
for(const [phrase,expected] of [
 ['Je veux préparer un semi-marathon en course à pied','semi-marathon'],
 ['Je veux progresser en course à pied et en running','course a pied'],
 ['Je veux progresser en vélo et en cyclisme','velo'],
 ['Je veux préparer un trail en running','trail'],
 ['Je veux progresser en running ou en vélo',null],
 ['Je veux préparer le 10 km et le semi-marathon',null],
 ['Je veux préparer le ski et le snowboard',null],
 ['Je veux préparer la boxe et le judo',null],
 ['Je veux préparer mon tournoi de padel et de tennis',null],
 ['Je veux préparer le squash. Je veux préparer le tennis.',null],
 ['Je veux préparer le ski. Je veux aller skier.', 'ski']
])assert.equal(parse.strideSportIntent(phrase)?.name??null,expected,phrase);
console.log(cases.length+' échéances ou absences d’échéance vérifiées, '+Intl.DateTimeFormat().resolvedOptions().timeZone);
