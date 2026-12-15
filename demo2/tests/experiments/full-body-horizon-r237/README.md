# Full Body B: targeted posterior-chain complement with an independent rolling horizon

**Archive for isolated QA only. No deployment.** Public control: source `9aae4f6db6785c8f57342263239c1b55cbe0659f`, Demo 1.0.184 r237 / Coach 0.3.127, built HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`, SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`. Exact staged loopback prototype HTML `4c816decb9593c9150c97bc82cafd96b17dcb832d77c6a951dd01c2e085361af`. No app/main/Lab/production/service changes and no true user histories.

## Broad stock evidence
192 synthetic programmes (six weeks each), 2,880 decisions: beginner/new, regular/new and regular/familiar, 2/3 days, 30/45 min, balanced/muscle and muscular secondary goals, confirmed/limited equipment, ordinary and compressed calendar. No mutation, time/equipment violation or current preview/routed-plan mismatch. Missing families were signals, not all defects: ordinary short or explicitly specialized slots can validly omit a region. The independent single-exchange proof required two same-station, same-dose completed histories, both raw and effective windows, same set count, slot budget and preservation of the following three role doses under three calendars. Forty-four candidate uses had no comparable dose, 92 failed the ledger, and 16 passed; each of eight contexts offered two arithmetic alternatives. No change was carried forward for any beginner, and the optional programme guard implemented only the narrower familiar regular case with no secondary priority. The arithmetic core exchange was not selected.

## Targeted proof and protective scope
Stock witness 112 / zero-based slot 7 (eighth workout): adult Régulier, familiar weight training, three confirmed Full Body sessions per week, Renforcement global, no secondary goal. The genuine persisted `full-paired` B template intends both leg press and hip work; the constrained stock selection on this tested week instead displays bike, shoulder press, isolated triceps and core (`dead`, Dead Bug). It is not labelled a supplemental/recovery session. The user already completed the same seated leg curl dose in the programme. Replacing only the overlapping isolated triceps movement with that leg curl retains the shoulder press and indirect triceps, retains the core move, and adds posterior-chain work previously absent from the slot. The exact familiar dose is 3×10–15, 90 s rest, 9 min estimated. The other doses and number of sets do not change; total estimate moves **30→31 min** (45-minute budget). Raw/effective hamstring credits enter at 6/6 and become 9/9 with the substitution, under the existing cap 10. These are software-estimated credit counters, not a medical assessment or physiological claim.

The localhost-only proposal is exceptionally offered through the existing adapted-session dialogue: the explicit choice accepts the replacement as displayed, independent recovery logs separately without advancing, and the user may close. No new systematic dialogue. It will not target real recovery or intentional upper/PPL layouts or priority arms/triceps, any secondary goal, new lifters, unknown/changed named stations, non-comparable same-venue performance, restrictions, fatigue, health signals, outside load, an already active session or insufficient time/credit. Both the raw and effective ledger and protected exercise doses in three upcoming slots are checked by a read-only forecast, with the first next date on schedule/one day early/one day late. That dry guard does not predict actual future performance and does not write synthetic logs into an app profile.

## Native and independent rolling validation
Pinned Chromium 143 emulation exercised:
- Exact stock witness, ordinary beginner and regular controls.
- Accept from native Parcours/Home: bike/shoulder press/leg curl/Dead Bug, same target doses, 10 Journal entries including warm-up, one slot advance. The next actual Parcours counterpart retains press/row/leg/ham. Independent recovery logs only bike and leaves slot 7 open.
- Explicit arms, intentional PPL / pull, fatigue, beginner, declared station unavailable and restriction all decline to apply the optional swap. Programs remain usable on the stock path. Already-active accepted session opens unchanged.
- True reload from the native preview before launch: same proposal, unchanged profile/Journal, pinned service worker. Declaring a restricted or unavailable curl station after the option is open invalidates the consent, shows the changed-context message, and neither creates an active workout nor writes history.
- Independently replayed the actual test treatment vs stock from an identical hashed raw historical diary in Europe/Paris. Six pairs (winter and crossing daylight saving × normal/first slot early/first slot late) keep all 18 subsequent plans **and doses** identical, with no synthetic prior diary row deleted. Third subsequent slot after the March switch is 1 April 2026 19:00 Paris / 17:00 UTC; raw/effective hamstring credit is 3/3 in stock and 6/6 with the earlier curl. The same 3-set curl remains in the later plan (still below its cap). The independently staged first Paris session also resumed its already-active workout unchanged. No physical device or physiological benefit is implied.

## Replay
Use the pinned built r237 asset distribution for CONTROL, including every service-worker core asset. Create a separate STAGE with the same assets but a separately generated index. All harnesses run only on loopback; chronological logs are wholly fictional.

```sh
node matrix.cjs CONTROL/index.html CONTROL baseline > matrix.json
mkdir -p STAGE
for f in /absolute/path/to/CONTROL/*; do ln -snf "$f" STAGE/; done
rm STAGE/index.html
node optional-swap.cjs CONTROL/index.html STAGE/index.html
STRIDE_CHROMIUM=/path/to/chromium node native.cjs CONTROL basic-native-cases.json
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs CONTROL stock-witness.json
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs STAGE optional-cases.json
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs STAGE further-controls.json
STRIDE_CHROMIUM=/path/to/chromium node reload-native.cjs STAGE optional-cases.json
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs STAGE paris-native.json
TZ=Europe/Paris node rolling-proof.cjs CONTROL/index.html CONTROL baseline --dst --earlier
TZ=Europe/Paris node rolling-proof.cjs STAGE/index.html STAGE candidate --dst --earlier
```

For the 12 rolling reports repeat stock/candidate with and without `--dst`, and nominal/`--earlier`/`--later`. The classifier uses transparent movement/dose sentinels, not a physiological guarantee. The prototype is not a release authorization, has no live account/sync evidence, and should not be widened to other exercises, days, levels or goals on this evidence.
