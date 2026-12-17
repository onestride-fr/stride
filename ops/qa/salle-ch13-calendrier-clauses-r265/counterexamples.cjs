const assert = require('node:assert/strict');
const path = require('node:path');
const stock = require(path.resolve(process.argv[2])).parseWorkoutDays;
const candidate = require(path.resolve(process.argv[3])).parseWorkoutDays;
const matrix = [
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi pas dispo.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Pas mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi non.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi ou jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi pas possible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi impossible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Pas possible mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Jeudi, je suis indisponible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. NON : DIMANCHE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. JEUDI — PAS DISPONIBLE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Soit mercredi ou bien jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi je ne pourrai pas aller en salle.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Je ne peux pas m’entraîner mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Sauf les mardi et jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Jeudi je ne cours pas.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Je fais du basket mercredi ou jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Le banc est indisponible jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Pas de padel mercredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Du lundi au vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Du mardi au samedi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi. Je peux m’entraîner lundi, mardi, mercredi, jeudi et vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi pas dispo.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nPas mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi non.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi ou jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi pas possible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi impossible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nPas possible mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJeudi, je suis indisponible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nNON : DIMANCHE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJEUDI — PAS DISPONIBLE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nSoit mercredi ou bien jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi je ne pourrai pas aller en salle.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJe ne peux pas m’entraîner mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nSauf les mardi et jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJeudi je ne cours pas.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJe fais du basket mercredi ou jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nLe banc est indisponible jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nPas de padel mercredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nDu lundi au vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nDu mardi au samedi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nMercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi\nJe peux m’entraîner lundi, mardi, mercredi, jeudi et vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi pas dispo.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Pas mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi non.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi ou jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi pas possible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi impossible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Pas possible mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Jeudi, je suis indisponible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; NON : DIMANCHE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; JEUDI — PAS DISPONIBLE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Soit mercredi ou bien jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi je ne pourrai pas aller en salle.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Je ne peux pas m’entraîner mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Sauf les mardi et jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Jeudi je ne cours pas.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Je fais du basket mercredi ou jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Le banc est indisponible jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Pas de padel mercredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Du lundi au vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Du mardi au samedi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi ; Je peux m’entraîner lundi, mardi, mercredi, jeudi et vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi pas dispo.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Pas mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi non.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi ou jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi pas possible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi impossible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Pas possible mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Jeudi, je suis indisponible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais NON : DIMANCHE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais JEUDI — PAS DISPONIBLE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Soit mercredi ou bien jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi je ne pourrai pas aller en salle.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Je ne peux pas m’entraîner mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Sauf les mardi et jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Jeudi je ne cours pas.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Je fais du basket mercredi ou jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Le banc est indisponible jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Pas de padel mercredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Du lundi au vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Du mardi au samedi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi mais Je peux m’entraîner lundi, mardi, mercredi, jeudi et vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi pas dispo.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Pas mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi non.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi ou jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi pas possible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi impossible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Pas possible mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Jeudi, je suis indisponible.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche NON : DIMANCHE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche JEUDI — PAS DISPONIBLE",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Soit mercredi ou bien jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi je ne pourrai pas aller en salle.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Je ne peux pas m’entraîner mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Sauf les mardi et jeudi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Jeudi je ne cours pas.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Je fais du basket mercredi ou jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Le banc est indisponible jeudi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Pas de padel mercredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Du lundi au vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Du mardi au samedi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi en revanche Je peux m’entraîner lundi, mardi, mercredi, jeudi et vendredi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Je peux m’entraîner les LUNDIS / les mercredis / le VENDREDI. Le jeudi je joue au padel; salle: banc indispo mardi.",
  "explicit",
  [
   1,
   3,
   5
  ]
 ],
 [
  "Du lundi au vendredi. J’ai des haltères chez moi et une séance de padel le mardi.",
  "explicit",
  [
   1,
   2,
   3,
   4,
   5
  ]
 ],
 [
  "Du lundi au vendredi, sauf mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner du lundi au vendredi, sauf mercredi.",
  "clarify",
  []
 ],
 [
  "Je peux m’entraîner le mardi et le jeudi. Je suis disponible en salle le mardi / le jeudi.",
  "explicit",
  [
   2,
   4
  ]
 ],
 [
  "Sans poulie le mercredi.",
  "not_stated",
  []
 ],
 [
  "Je veux muscler les jambes le jeudi.",
  "not_stated",
  []
 ],
 [
  "Je travaille le mardi et le jeudi.",
  "not_stated",
  []
 ],
 [
  "Le mercredi et le vendredi.",
  "not_stated",
  []
 ],
 [
  "Du lundi au samedi. Mes jours d’entraînement sont le mardi et le jeudi.",
  "clarify",
  []
 ],
 [
  "Mercredi — pas dispo.",
  "clarify",
  []
 ]
];
const exactGpt = [0,1,2,3].map(i=>matrix[i]);
for (const [input,status,days] of exactGpt) {
 assert.deepEqual(stock(input),{status:'explicit',days:[1,2,3,4,5]},input);
 assert.deepEqual(candidate(input),{status,days},input);
}
let stockErrors=0;
for (const [input,status,days] of matrix) {
 const expected={status,days};
 if (JSON.stringify(stock(input))!==JSON.stringify(expected)) stockErrors++;
 assert.deepEqual(candidate(input),expected,input);
}
console.log(JSON.stringify({gptCounterexamples:exactGpt.length,matrix:matrix.length,stockErrors,candidateErrors:0}));
