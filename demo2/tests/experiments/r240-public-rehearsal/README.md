# OneStride Démo — r240 release rehearsal, not a release

**HOLD — rejected initial artefact. Do not deploy or promote `r240-product.patch` from this branch.** A Wednesday workout performed Tuesday could be misread as a missed Wednesday on Friday. The newer rehearsal must prove local calendar evidence and preserve ordinary allocation when ambiguous. This archive is kept only as the reproducible baseline and rejected candidate evidence. QA branch based on exact public r239 commit `b7f557747a0a2cc1c41908baa35e4fb564b691e4`. No merge, force, workflow, Lab, Officielle, backend, real profiles or cost. Staged app version **1.0.187 r240**, proposed only. The branch does not directly edit the product: `r240-product.patch` is the proposed six-file delta, with a generator and independent tests. `git apply --check` passed against exact r239. The only paths in the patch are `demo2/index.html`, `VERSION`, `BUILD_REVISION`, `CHANGELOG.md`, `release-history.json`, `sw.js`, all under `demo2/`. The guide/biset/workflow code is unchanged.

| Artifact | SHA256 |
| --- | --- |
| Exact public r239 Pages index | `e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082` |
| Exact public r239 Pages service worker | `e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0` |
| r240 raw index | `60c1af81e16c6e20de07e046de7fddd947bab139b5e8bde6b94789290ee1d661` |
| r240 Pages index | `69dd3a3201b1418b957c0220dc8629144e3ac73e7ce1b08de780b8ef0283ce69` |
| r240 raw service worker | `03f4217c876306c78e244bd17e3fd6fbe01eccd49607173dc81404f7e4cbe7e9` |
| r240 Pages service worker | `73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f` |

No change from the separately reviewed r239 QA treatment except removal of the three hostname gates, release metadata, and the strategy’s dedicated marker name/version: `strideColdFullBodyV1 / cold-fullbody-v1` (described as **règle Corps entier v1** in notes). The shared session compatibility revision stays **0.3.127** on purpose: exact equality is used by the existing rest workflow. This is not a downgrade or an attempt to hide the strategy revision.

**Eligibility unchanged.** New, truly unstarted adult gym programme only; Régulier already familiar with resistance exercise, explicit spaced three-day schedule, Global alone, suitable readiness and confirmed equipment, 45/60 minutes, no explicit series preference. r239's Journal and proper cold-start admission are authoritative. Old active/started programmes, beginners, active people new to resistance training, two days, Pecs/Fessiers priorities, contraindications, failed inventory or explicit set preference keep their ordinary route. No new popup, automatic load, or bypass to change active sessions. A missed day must be established by dates; otherwise no speculative isolation cut. No safety limit or cap raised.

## Native examples, 4th workout from Objectifs
Both editions are tested through the actual Objective creation, Parcours preview, Home launch, workout and Journal on the **localhost** secure origin. Chromium confirms this exact hostname, not 127.0.0.1. Longitudinal VM also runs the final artifact with `demo-qa.onestride.invalid` as its simulated hostname, no network. The browser test is local emulation, not an actual load from a public site.

- **45-minute slot (4th workout):** stock r239 30 min estimated: vélo assis, développé épaules à la machine, extension des triceps à la poulie et gainage « Dead Bug », 9 working sets. r240 40 min estimated: vélo assis, tirage vertical, développé assis à la machine **pour les pectoraux** (Chest Press), développé épaules machine, poussée de hanches (Hip Thrust) et **presse à cuisses**, 12 working sets. The first three workouts still use 12 sets / 40 estimated min and preserve the main station identities.
- **60-minute slot (4th workout):** stock r239 14 min estimated: vélo assis et extension des triceps à la poulie, 3 working sets. r240 48 min estimated: the same balanced list as above plus gainage « Dead Bug », 14 working sets. Time and dose are distributed across the original slots; there is still no guarantee of duration while at the gym and no added slot/isolated catch-up.

## Results and rollback
- Scope: same comparative matrix as r239 experiment, 168 fictitious 8/12-week trajectories and 4,320 scheduled positions per edition. 3,480 identical control positions, 108 same-history suspended states exact. Regional coverage 90→120/120 nominal and 86→108/108 across affected missed-day fixtures; 12 gap returns do not exceed either matched r239 or uninterrupted candidate, no higher repère dose/new cap/advance. All six pre-existing Journal/recovery/Guide/replacement/paired suites pass on each artifact.
- Native: 8 Objective-built workouts/edition, 24 workouts/edition broader scope (16 unchanged controls), 4 separate scope controls/edition, 32 candidate gap/native workflows. Separate cold and legacy/Journal recovery witnesses with seven scenarios/edition. New-programme identity preserved, prior outside-cycle activity stays out of cycle, r239 malformed former attempt denied on both, no marker on date-only established or recovery pass. Existing plan unchanged without the runtime’s admission evidence.
- **Exact same-origin service worker r239 → r240 → r239** on localhost, online installation then genuine offline reload. Both a series started under stock and a new strategy started under candidate had a real 20 kg set already validated and active, displayed, **90 seconds** planned rest. The stopwatch still displays in the restored session, snapshot of the profile/programme/Journal/workout exact including planned rest; advancing through elapsed-clock simulation does not skip it without pressing Continue. Reprendre works via native control. Where the candidate strategy had started, r239 can complete that same workout normally: one Journal entry and one position advanced, existing marker still in local state but inactive for the following session; r239 cannot run the candidate’s new rule. No historical or active data rewritten. No physical device or backend/sync tested.

## Rehearse locally
Use exact raw r239 checkout and the patch if preparing a disposable tree. The alternative generator derives from the exact earlier reviewed r239 candidate index; no extra dependency is configured. Build the disposable r239 and r240 demo folders using the normal Pages script and update only the normal cache namespace:
```sh
node cold-r239-stager.cjs demo2/index.html candidate-raw.html
cp -a demo2 R240_RAW
python3 stage-r240.py candidate-raw.html R240_RAW
for x in R239_PAGES R240_PAGES; do
  python3 ops/build-stride-demo-catalogue.py "$x"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$x/sw.js"
done
export STRIDE_CHROMIUM=/path/to/chromium
STRIDE_CACHE_EXPECT=1.0.186-r239 node goals-native.cjs R239_PAGES goals-stock.json
node goals-native.cjs R240_PAGES goals-candidate.json
STRIDE_CACHE_EXPECT=1.0.186-r239 node native.cjs R239_PAGES control-cases.json
node native.cjs R240_PAGES candidate-cases.json
STRIDE_CACHE_EXPECT=1.0.186-r239 node guard-native.cjs R239_PAGES guard-cases.json
node guard-native.cjs R240_PAGES guard-cases.json
node gap-native.cjs R240_PAGES gap-cases.json
python3 witnesses.py R239_PAGES R240_PAGES "$STRIDE_CHROMIUM"
python3 r240-pwa.py R239_PAGES R240_PAGES "$STRIDE_CHROMIUM"
TZ=Europe/Paris node longitudinal.cjs R239_PAGES/index.html R239_PAGES > stock.json
TZ=Europe/Paris node longitudinal.cjs R240_PAGES/index.html R240_PAGES --no-catchup > candidate.json
node comparison.cjs stock.json candidate.json --no-catchup
```
For the loop above, start `R239_PAGES` as a copy of `demo2`, and `R240_PAGES` as a copy of `R240_RAW`. The English catalog terms remain their existing labels in the app; the French names in this report clarify the exact movements and are not an alias change in the product. No live swap or production change is authorized by this rehearsal.
