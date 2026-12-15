# OneStride Démo r239 – Full Body cold-start strategy, verification only

**Branch-only QA, no merge or publication.** Pinned source commit `b7f557747a0a2cc1c41908baa35e4fb564b691e4`, Démo 1.0.186 r239. Original 8–12 week proof is `08994908c30b08d9efbc66faf3bdc76f803429db` on r238; the rebase below uses r239's actual cold/Journal registry, not the r238 resolver. Never affects Officielle, Lab, backend, real profiles or cost.

| Artifact | SHA256 |
| --- | --- |
| Exact r239 raw index | `fccd8cafbb2b700914cf00b0700e4103be9c420e431e3a75d76e4ebb170773c6` |
| Exact r239 Pages index, byte-for-byte identical to public response checked | `e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082` |
| Candidate raw index | `e7710d3d77260c4371f28795f6e0f49a3fd7d0e2f293de6fd121735668348251` |
| Candidate Pages index | `08a6d652aa8da846bf2299822918631761de8b4a40a30c8212baa56e6e674adc` |
| r239 Pages worker, equals published bytes and unchanged in ordinary candidate build | `e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0` |
| Worker with a uniquely named local test cache | `6f2d249d761d7a0ee023a5dec536f0ba548eda8cb30e94562ede585b6ddf9fc5` |

## Product delta vs evidence
The branch contains **no edited application files**. The only possible product edit in its portable diff is `demo2/index.html`. The diff and hash-pinned transformer `cold-r239-stager.cjs` are equivalent. All other files here are isolated replay/evidence. No change to release numbers, service worker source, routines Guide/biset, exercise catalogue, Journal schema/codec, sync, data, or programme strategy names. The hostname guard is `127.0.0.1`; do not remove it or promote as part of this QA.

The experiment distributes overlapping work across A/B from the beginning, so open credits are not fully spent by the time the fourth workout arrives. No new exercise, weight change, popup or user prompt. Scope is narrow and unchanged: adult confirmed gym, Régulier familiar with strength training, Global priority without another goal, explicitly spaced 3 days, 45/60 min, compatible health and confirmed fixed anchor stations, no explicit series preference. Two-day, beginner, sport-specific, explicit Pecs/Fessiers priority and regular-new remain stock. It disables when the calendar, material, safety or venue changes and all unchanged programme controls remain in place. The gap guard merely omits optional isolated triceps when supported by a uniquely dated, comparable same-venue record and a scheduled day actually elapsed; should not infer a certain missed day if incomplete, moved to a non-scheduled day, or previous time crosses midnight. No doubling or hidden programme progress. Undoing a setting can restore eligibility of the upcoming programme if the original marker is present, never of an active session.

## Cold admission is not a relaunch
**Both stock and candidate r239 launch** a truly untouched programme even when the fields `sessions` and `changes` are missing, provided there is no evidence it has begun. Stock has no reserve-origin feature, so it launches its standard plan with no marker. Candidate uses the same native `strideColdGymResolution` result to stage an alternative dose balance and writes only the experiment-origin marker at the actual successful first launch. A Journal containing activity from another programme or a deliberately shared programme ID on a row explicitly marked `once:true` is not a workout of this cycle; those rows remain intact. “Only candidate” refers to the marker/new balance, not permission to launch. In seven native profiles per edition, tests assert same programme identity and progression, unchanged Journal and memory lists at launch, and active workout with that existing programme identity. No admission just because completed is zero: a matching interrupted attempt or unreadable history must obey r239's refusal and must not write any new origin or activity. Valid legacy date-only cycles remain on the existing strategy.

The experiment stores an **origin marker**; it is not the active workout, credit ledger, cursor, or proof of a set. Usability still comes from actual programme state and safety checks. Rollback r239 ignores this marker and resumes the exact previously saved active exercise and parameters. The r239 recovery-pass remains independent: the stock button advances one verified optional recovery slot and neither creates a Journal entry nor adopts the strategy.

## What was observed in the real UI
Two separate new programmes created in **Objectifs**, then repeatedly opened via **Parcours** and launched/closed on **Accueil**. Four completed workouts for each duration and edition. Example fourth nominal workout (first B after prior A/B/A; no missing workouts), Régulier Global:
- **45 min:** stock bike + shoulder press + isolated triceps + core (9 working sets, 30 min estimated). Candidate bike + vertical pull 3×8–12 + horizontal press 3×8–12 + shoulder press 2×8–12 + hip thrust 2×8–12 + leg press 2×8–12 (12 working sets, 40 min estimated). The first three each remain 12 sets / 40 estimated min with the major movement references preserved. Upper/lower reappear because both have room in the ledger, not because of more exercise time requested.
- **60 min:** stock bike + isolated triceps (3 working sets, 14 min estimated). Candidate bike + vertical pull and horizontal press 3×8–12, shoulder/hip thrust/leg press 2×8–12, and core 2×6–8 per side (14 working sets, 48 min estimated). The first three estimated durations are 48/54/48 rather than 59/60/59 so the same key stations remain viable next week. No 60-minute minimum or performance guarantee.

Additional Chromium mobile-emulation evidence: 24 real workout closures per edition in wider controls; 16 non-admitted workouts match exactly (beginner, 2 days, pectorals, glutes). Four independent declines unchanged incl started programme, restriction/missing station/explicit series preference. 32 completed workouts for absence/one-day move/unknown history and tab midnight cases; 16 date unit controls. In the actual tab test Thursday 23:59 preview and Friday 00:01 launch recompute only the isolation, keeping anchors and current-slot advancement. Passed original r239 Journal cold-admission and recovery-pass suites on both artifacts.

## Longitudinal and PWA
168 deterministic 8/12-week fictional trajectories per edition; 4,320 scheduled positions, 3,480 identical control positions, 108 same-context inactive comparisons exact. Includes schedule changes, valid lower readiness, restrictions, a replacement venue and removed confirmed station. All 12 confirmed absences never exceed stock on return or candidate matched uninterrupted dose; no increased repère dose, no cursor advancement for a missed day, no new cap/availability/time/preview issues. Nominal upper+lower coverage rises 90→120/120; with absences 86→108/108, whole-block working sets 1,446→1,432. No guarantee of physical improvements.

Real same-origin Pages **r239 → candidate → exact r239** service worker swap: actual press set @20 kg and rest timer already entered using workout controls, both with a stock-origin active cycle and with an eligible candidate-origin cycle. Offline page came from correct worker, profile ID, Journal, programme and entire active workout bytes remained identical, and native Reprendre worked. Candidate-origin marker is present but inactive upon rollback; already-active stock cycle was never re-enrolled. No physical device testing, cloud sync or publication proof of candidate, only reproducible locally isolated evidence.

## Replay
Use untampered r239 from the pinned SHA, not current main. Scripts/examples here:

```sh
cp -a demo2 CONTROL
cp -a demo2 CANDIDATE
node cold-r239-stager.cjs demo2/index.html CANDIDATE/index.html
for d in CONTROL CANDIDATE; do
 python3 ops/build-stride-demo-catalogue.py "$d"
 sed -i 's|coach-demo2-|stride-demo-current-|g' "$d/sw.js"
done
export STRIDE_CHROMIUM=/path/to/chromium
node goals-native.cjs CONTROL goals-stock.json
node goals-native.cjs CANDIDATE goals-candidate.json
node native.cjs CONTROL control-cases.json
node native.cjs CANDIDATE candidate-cases.json
node guard-native.cjs CONTROL guard-cases.json
node guard-native.cjs CANDIDATE guard-cases.json
TZ=Europe/Paris node gap-unit.cjs CANDIDATE/index.html
node gap-native.cjs CANDIDATE gap-cases.json
TZ=Europe/Paris node longitudinal.cjs CONTROL/index.html CONTROL > stock.json
TZ=Europe/Paris node longitudinal.cjs CANDIDATE/index.html CANDIDATE --no-catchup > candidate.json
node comparison.cjs stock.json candidate.json --no-catchup
python3 witnesses-reinforced.py CONTROL CANDIDATE "$STRIDE_CHROMIUM"
cp -a CANDIDATE PWA
sed -i "s/\(const C='[^']*\)'/\1-qa-cold-fullbody-local'/" PWA/sw.js
python3 pwa-strength.py CONTROL PWA "$STRIDE_CHROMIUM"
```

These files are for separate integration and fresh review only; they do not authorize a merge, removal of loopback scope or any deployment.
