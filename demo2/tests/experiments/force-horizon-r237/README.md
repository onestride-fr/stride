# Force 3 sessions / week: exact r237 control, independent rolling-horizon QA

**Experiment only.** Pin: source `9aae4f6db6785c8f57342263239c1b55cbe0659f`, Demo 1.0.184 r237, Coach 0.3.127, built HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`, SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`. Do not replace these with later public assets. No changes to the app, main, Lab, production, backend, or real profiles.

## Reproduce

On an isolated checkout of this branch, stage the exact built HTML and its versioned assets (including the full `sw.js` core) in CONTROL. Cwd must permit temporary output; use Node with WebSocket support for Chromium. If the current public version differs, reconstruct r237 from the pinned source instead of checking a newer page. Browser check will fail without a controlling r237 cache or if the HTML digest in the cache differs from the served HTML.

```sh
node matrix.cjs CONTROL/index.html CONTROL baseline --quick > baseline.json
node scan-report.cjs baseline.json
node scan-report.cjs baseline.json --self-test
STRIDE_CHROMIUM=/path/to/chromium node native.cjs CONTROL native-cases.json > native.json
```

For a separate candidate tree run the matrix with `candidate`, using its own assets and the same scope (same `--quick` flag) and compare with `node scan-report.cjs baseline.json candidate.json`. The app payload was not modified here. The default wider catalogue of fixtures spans three calendars, two levels, three time budgets, three goal settings and seven variants (378 possible trajectories); the validated quick result below is 21, not 378. Native runner pin intentionally expects the r237 cache, so positive native tests of a newly built release need its own exact verification. Default TZ for these fixed dates is UTC. Browser opens loopback only, no remote sync.

## Observations

- Quick: **21 eight-week trajectories, 504 slots**, with global Force / Expérimenté, Mon–Wed–Fri, 30/45/60 min. Variants: unaffected, later, compressed, missing stations, pressing restriction, interrupted, fatigue. Every recorded past dose comes from prior stock prescriptions completed by the synthetic fixture; effective weekly credits and prescription bounds are recorded separately. Three interruption fixtures hold one slot; none of the 504 is a global safety block. No eligibility, time, duplicate exercise or read-only mutation violation.
- **Zero current-plan discordance** after applying the native ordering step to the underlying stock allocation. Comparing the raw allocator to Parcours without that ordering gave 135 false alerts; those are not public bugs. Placebo compares 504 identical contexts; replacing a known B plan with warm-up plus accessories triggers both loss of compounds and loss of Force anchors.
- 126 future-to-realized comparisons after the simulated history/date can change: 96 identical exercise lists, 18 lists that differ while the five tracked anchor families remain the same, 12 with different tracked families. These are forecast sensitivity, not same-context defects. A dry forecast is not a promise of future membership. Gameable expectations such as “remove an accessory from a future slot that may no longer be present” are not shipping evidence.
- At each duration there were 28 late B visits. None had only accessories or lacked all strength anchors. At 30 min all 28 lacked a hip hinge but other Force anchors remained; the app must not make these existing, feasible short sessions unusable. At 45/60 min none of the tested late B visits lacked a hip family. This does not imply all populations should use those movement/rep targets.

### Central schedule witnesses

1. **30 min, native B #17**, after 16 simulated stock sessions, Expérimenté and global Force: `bike,lat,press`; 7 Journal entries, one programme slot. In the corresponding three-slot trajectory, A `press,row` → B `lat,press` → A `press,row`. No hip or knee anchor, but not an accessory B and not evidence to force extra work.
2. **45 min, same profile/date/history construction**: A `press,row,leg` → B `lat,press,leg,hip` → A `press,row,leg` (tracked anchors). Native B matches Parcours/active dose, 13 Journal entries, one slot. **60 min** also retains those families; frozen forecast B has `shoulder`, realized B has `tri`, and the next A sometimes uses `pal` instead of `curl`. Different completed history/time makes those accessory changes legitimate observations, not proof of a fault.

Seven native paths on exact Chromium 143 emulation: six completed, one actual medical-review hold preserving data. The duration-30 moved B maintained press and lat; 45 pressing restriction excluded direct presses but kept compatible work; 60 inventory switch allowed the stock-defined cable alternative `cablelatbar` (not a guarantee it exists at a real gym). Medical `review`: real button offered safety information instead of starting, and programme/Journal stayed identical. In Goals the actual controls were `advanced` → Expérimenté, `strength` → Développer la force and frequency 3 → 3 fois par semaine. Pinned SW controlled the UI and served byte-identical HTML.

## Scope of the oracle

Representative Force families are push, horizontal pull, vertical pull, knee and hip. Named movement sets, minimum dose (2 work sets), <=8 reps and >=90 s rest are visible comparison sentinels, not certification or blanket exercise recommendations. Credit totals come from compiled coach data and are reported separately from this manually specified family map. Conclusions are conditional on adult, declared constraints, stock layout and dose feasibility. Preserve a safe baseline with shorter budgets, and do not conceal held slots or force extra training. These tests are fictitious; physical phones, device persistence beyond the verified loopback cache, inter-device sync, physiological outcomes and a candidate activation were not verified.

References inform interpretation, not magic thresholds: [ACSM 2026 overview](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/) supports prioritizing specific movements and covering major groups in healthy adults; [the exercise-order trial](https://pubmed.ncbi.nlm.nih.gov/24149379/) is not universal proof of an exact set target; [Moesgaard et al., 2022](https://pubmed.ncbi.nlm.nih.gov/35044672/) discusses population/outcome-dependent periodization results under equal volume. The archive is a falsification bench rather than a programme intervention or a basis for a production rollout.
