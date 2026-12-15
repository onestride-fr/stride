# OneStride Démo — r240 corrected release rehearsal (HOLD until separately authorized)

No deployment, main modification, merge, CI/workflow, Guide/biset change, Lab, Officielle, backend, real profiles or cost. Base exact r239 commit `b7f557747a0a2cc1c41908baa35e4fb564b691e4`. Proposed app **1.0.187 r240**, not public. First rehearsal `coach/qa-r240-public-rehearsal` @ `383a1f6cf198cf09caf29b22d2b8a2e6d2168efc` is explicitly **rejected/HOLD** and only a control. This proof archives files under QA, not an actual application modification on the branch. Portable `r240-revised-product.patch` touches **only** the six previously agreed paths under `demo2/`: `index.html`, `VERSION`, `BUILD_REVISION`, `CHANGELOG.md`, `release-history.json`, `sw.js`; `git apply --check` passed. No workflow changed or bundled.

| Artifact | SHA256 |
| --- | --- |
| Public r239 exact Pages index | `e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082` |
| Public r239 Pages service worker | `e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0` |
| Rejected r240 Pages index | `69dd3a3201b1418b957c0220dc8629144e3ac73e7ce1b08de780b8ef0283ce69` |
| Corrected r240 raw index | `6ecb364e3d6f8004c57be78b10a681ca9f717a8e234c7d8b9771fe072dfdedd7` |
| Corrected r240 Pages index | `908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed` |
| Corrected r240 Pages service worker | `73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f` |

Both r240 artifacts below share the unreleased version/cache identity; test on separate clean loopback profiles, not by using the rejected package as an update source. Actual tested rollback path is **public-stock r239 bytes → corrected r240 bytes → exact r239 bytes**.

## Why the first package was rejected
An otherwise compatible Friday saw a completed **Tuesday** workout (Wednesday workout moved earlier) and treated Wednesday as a skipped date. Old gap code required Friday to be scheduled but did not require a valid calendar context for the previous workout. Native comparison, synthetic same one-time shift and temporary calendar:
- **r239:** 15 working sets / 50 min estimated, with isolated triceps.
- **Rejected r240:** 14 sets / 48 min, triceps omitted incorrectly.
- **Corrected r240 (shifted / ambiguous):** normal r240 16 sets / 54 min, triceps retained, no automatic extra dose for a missed day because there is no certain miss; the exercises remain selected under ordinary budget as on a non-gap adjacent B. Common anchors keep the loads actually typed (20 kg lat pull and 30 kg chest press in all three receipts; hip thrust 20 kg). The revised treatment has two triceps sets where stock had three, while preserving the upper and lower references. These are fictitious fixture loads, not prescriptions.
- **Corrected r240, proven calendar interval:** retains 14 / 48, no redundant isolation. No higher common-anchor dose, no cursor advancement for a skipped date.

## What makes the calendar match fail safely
The allocation of the Corpo inteiro strategy and its original marker eligibility are unchanged, as are all programme cold-admission/restriction gates. Only future newly started eligible workouts can carry a `strideColdScheduleWitnessV1` on their active workout, containing the **IANA timezone, civil day and explicit weekdays** at start. The new Journal entry records `finished:true` only if a full regular completion independently matches those same facts at closure. Existing history is not migrated. A valid marker `strideColdFullBodyV1 / cold-fullbody-v1` is separate from this optional diary evidence and remains a flag of origin, not progression or admission. The general session compatibility revision stays **0.3.127**, so active rest semantics are unchanged.

If either current or previous date is off the selected schedule, if the last comparable completion is ambiguous, if start/end local day crosses midnight, if the planned set of days or zone differs by closure, if another workout/attempt obscures the interval, or if evidence is missing/removed after restore or old-app completion, no reduction is applied. Same timezone name across DST is not a mismatch; civil days are used. A timezone shift cannot reinterpret a bare timestamp as a proven local scheduled day. No claim to know that someone missed a workout; the notes only describe a compatible calendar interval. No lockout, retroactive edit, marker on prior workouts, added companion workout, load change, or volume refill.

## Native results
Eight real Objectifs→Parcours→train→Journal launches per edition on exact hostname `localhost` (not the formerly special IP). In the unshifted fourth workout:
- **45 min** scope: r239 bike, shoulder press, triceps extension and Dead Bug (30 min estimate) → candidate bike, **tirage vertical**, **développé assis machine pour les pectoraux (Chest Press)**, **développé épaules machine**, **poussée de hanches (Hip Thrust)** et **presse à cuisses**, 40 min. Earlier 40-minute estimates and repères retained.
- **60 min** scope: bike and cable triceps extension (14 min estimate) → same balanced arrangement plus Dead Bug gainage (48 min). Preparation of the prior work creates real slots for the references without raising the weekly caps.

Native witness suite on the corrected artifact: same old programme ID, unchanged Journal/arrays while starting, legacy completed at zero with an interrupted attempt not mistaken for new; planned recovery pass produces no phantom Journal; genuinely cold still launches on **both** editions, only candidate assigns strategy-origin metadata. Date-only established cycles, 2 days, beginners, unfamiliar weight training, explicit goals Pecs/Fessiers, restrictions and missing equipment are not adopted. 56 real exercise-workout closures for calendar-path fixtures in corrected build (known, shifted current day, missing timestamp, same tab across midnight, previous workout shifted off-calendar, closure zone changed and witness missing). 26 deterministic date tests on old/new include adjacent week, earlier/later shifts, Paris DST, mismatched and unavailable timezone/weekday witness, fake current zone and transient prior midnight. Six r239 suites (cold admission/recovery/Guide/replacement/paired) stay green.

Longitudinal final stage simulated in VM with public-shaped local hostname: 168×8/12-week trajectories, 4,320 scheduled positions per edition, 3,480 identical controls and 108 exact suspended-context fallbacks. 12/12 known gaps <= matched r239 + uninterrupted candidate, no increased repère dose/new cap/advance. Global coverage in affected blocks 90→120/120 nominal and 86→108/108 under missed-day scenario; total sets over those latter tracks 1,446→1,432. Simulations show plan quality, not physical effectiveness.

True localhost PWA install/swap and offline rollback after a real completed press set @20 kg and active **90 s rest**, compared against exact r239. No old profile/Journal/programme/active rewrite. Stopwatch visible; even after a synthetic elapsed scroll-free render the old engine requires manual continue exactly as before. Real Reprendre resumes verbatim. Finishing the r240-started workout under rollback r239 saves one Journal row and next progress once, retains origin as inert metadata, and does **not** create a confirmed finish-calendar witness. The new gap feature therefore won’t cut auxiliary work from that unsupported evidence if updating again. No physical phone or backup service validated.

## Reproduction
Use exact raw r239, and generate these disposable builds separately. Portable patch contains the final six files. To independently build its equivalent using the earlier HOLD archive tooling, generate `candidate-raw.html` with that archive’s `cold-r239-stager.cjs`; run its `stage-r240.py` against a copy of `demo2`, then run this archive’s `revise-r240.py` on a copy of that rejected raw build. For each of the three raw folders build Pages using `python3 ops/build-stride-demo-catalogue.py STAGE` and `sed -i 's|coach-demo2-|stride-demo-current-|g' STAGE/sw.js`. Subsequent commands (fresh local profiles):
```sh
export STRIDE_CHROMIUM=/path/to/chromium
TZ=Europe/Paris node gap-unit.cjs HOLD_PAGES/index.html --old
TZ=Europe/Paris node gap-unit.cjs FIX_PAGES/index.html
STRIDE_CACHE_EXPECT=1.0.186-r239 node gap-native-loads.cjs STOCK_PAGES stock-cases.json
node gap-native-loads.cjs HOLD_PAGES old-cases.json
node gap-native-loads.cjs FIX_PAGES gap-cases.json
TZ=Europe/Paris node longitudinal.cjs STOCK_PAGES/index.html STOCK_PAGES > stock.json
TZ=Europe/Paris node longitudinal.cjs FIX_PAGES/index.html FIX_PAGES --no-catchup > candidate.json
node comparison.cjs stock.json candidate.json --no-catchup
node goals-native.cjs FIX_PAGES goals-candidate.json
python3 witnesses.py STOCK_PAGES FIX_PAGES "$STRIDE_CHROMIUM"
python3 revised-pwa.py STOCK_PAGES FIX_PAGES "$STRIDE_CHROMIUM"
```
No publication or activation is authorized by this QA evidence.
