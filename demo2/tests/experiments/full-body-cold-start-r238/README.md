# OneStride Démo r238 – complementarity of new Full Body plans

**Loopback-only experiment, not publication/code promotion.** The branch contains transformers/tests, not edited application assets. Baseline r238 source commit `881ba2cb3bd20ff43bc7a9e39bec30152a099bce`, raw HTML `318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2`. Pages control is byte-identical to public r238: HTML `7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8`, service worker `13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739`. Selected experimental mode **reserve** raw `31f9ca071861d1bec9426cdcfcc41462e7c9f086dd5c0f85ac1804491c28a444`, local Pages HTML `707a2138906bf1dbd81ae5b544de4ec38e425b4241e4d7572588d71fa7812271`; worker identical to stock, used only on separate temporary origin/profile.

## Mechanism and limits
At r238 changing order at the first next-week slot does not restore available muscle credits: the already completed A/B/A workouts can place press, upper pulls and knee work at nine credits just as another session starts on the same weekday before the previous workout’s recorded end ages off the rolling window. Exact witness stock week 2 slot 1: 45 min nominal yields stationary bike + shoulder press + isolated triceps + core (no legs), 60 min nominal yields bike + isolated triceps. These are valid non-supplemental prescriptions from an intact confirmed inventory. No claim that all Full Body plans behave this way.

The local experimental mode decides **before the first real workout** to distribute overlapping work more evenly across the A/B cycle. A and B have different ordinary dose ceilings, rather than choosing an unplanned isolated survivor after the initial dose was already spent. It uses the original allocator, weekly raw/effective caps, effort limits, reps, time cost and rest; ceilings are maxima, not forced sets. Does not add exercises, change load, require historical curl performance, invoke the optional leg curl offer, show a launch invitation, or rewrite old plans/sessions. Renderer uses normal Parcours and Home. Activation only on accepted valid non-supplemental first workout in the synthetic loopback, by storing an internal trial cohort marker (no prompt); a prior started programme without marker keeps the original logic. Marker identity binds programme, confirmed venue, 3 training days separated by at least 2 calendar days and 45/60-minute course. Dynamic safety gates (health, restrictions, fatigue, venue, inventory) still take priority. Experiment deliberately only adult, Régulier familiar with weights, balanced primary and no secondary, six confirmed gym anchors, no explicit series preference. Two days, beginners, active users new to weights, Pecs/Fessiers priority/secondary profiles and unconfirmed stations already have valid treatment or need their own evidence: **unchanged**, not automatically assigned two sets.

The steady dose-only option improved later slots but removed useful earlier row and leg stations due to the ordinary preferential allocation of three-set-capable rows; rejected (do not promote). Small option loses 11 both-region slots; rejected. Atomic seeding of repères in the reserve trial offered no additional movement-family improvement on this matrix and added more rounds (17 vs 5 total across four affected cycles), so not retained as the minimum useful change. Synthetic budgets do not establish clinical or physiological benefit.

## Results
360 deterministic four-week trajectories, 3,600 slots per compared version. All five objective stacks (Global then side controls Pecs/Fessiers as primary with Global and as secondary to Global), 2 and 3 days, 30/45/60 minutes, Débutant, Régulier familiar and Régulier new to weights, confirmed/limited inventory, normal/first planned second-week Wednesday moved to Tuesday. Exactly 48 slots on four trajectories differ with **reserve**; other 3,552 unaffected. Ten slots regain both regions, zero lose one; 41 additional planned key family appearances, none lost (horizontal push/pull, vertical pull, knee-dominant, hip extension and knee flexion; shoulder press separately classified). Eight fewer slots without a key family. No new raw/effective cap overshoots, time/equipment defects or same-context route divergence. In affected cycles total scheduled strength sets shift 135→144, 141→144, 171→174 and 186→176 (sum +5), not a per-session systematic increase.

Chromium 143 (390×844, Europe/Paris emulation) using actual pages and actual timer/set/feedback actions: six profiles, four uninterrupted workouts per profile and edition (24 stock, 24 candidate) with preview/launch plan **and dose** equality. During workflows it opens again while active without reassigning the prescription. Standard match for 16 control workouts (Débutant 3 days, Régulier 2 days, explicit Fessiers and Pecs priorities).
- Regular 3×45, Global: first three actual A/B/A workouts keep their prior anchors and 12 working sets / 40 estimated min each; fourth B goes from 30→40 min and gains Lat, chest press, hip thrust and knee press.
- Regular 3×60, Global: first three workload estimates 59/60/59→48/54/48 min and continue to include the major repères; fourth B 14→48 min with Lat, chest press, hip thrust and knee press. Earlier reductions distribute the effort, not a promise of physiological progress.
- Four additional matched controls: started programme without marker, declared restriction, missing curl station and express preference testing three series. Same stock and candidate prescription and progression; no new marker. The missing seated machine used the already-supported stock equivalent when appropriate.
- Eight additional candidate launches/closures starting from real **Objectifs → Créer mon programme personnalisé** for the two eligible profiles; fixture supplies selected weekdays into the dialog draft exactly as parser/UI would. User settings, route and all eight actual workout prescriptions exactly match the untouched-program replay; none relies on synthetic prior workout records. No extra popup appeared. No true devices, connected user accounts, sync, backend, medical outcomes, merged app, wider ages/constraints or publication.

## Reproduce
On an isolated checkout of r238 (do not share hard links among staged builds; Pages rewrites some files):
```sh
cp -a demo2 CONTROL
cp -a demo2 RESERVE
node stagger-probe.cjs demo2/index.html RESERVE/index.html reserve
for x in CONTROL RESERVE; do
 python3 ops/build-stride-demo-catalogue.py "$x"
 sed -i 's|coach-demo2-|stride-demo-current-|g' "$x/sw.js"
done
TZ=Europe/Paris node matrix.cjs CONTROL/index.html CONTROL > stock.json
TZ=Europe/Paris node matrix.cjs RESERVE/index.html RESERVE --prototype > reserve.json
node compare.cjs stock.json reserve.json
export STRIDE_CHROMIUM=/path/to/chromium
node native.cjs CONTROL control-cases.json
node native.cjs RESERVE candidate-cases.json
node guard-native.cjs CONTROL guard-cases.json
node guard-native.cjs RESERVE guard-cases.json
node goals-native.cjs RESERVE goals-cases.json
```
For falsification, `stagger-probe.cjs` also accepts `steady` and `small`; `stagger-seeded.cjs` tests whether atomic role reservation adds value to the same ceilings. These are experiment tools, not runtime switches. Before considering pilot release, extend replay to longer schedules and more randomized real-world absence/return trajectories; assess marker/budget changes when editing future settings. Do not mix with the separate consented leg-curl prototype without new integration QA. Nothing is published by these files.
