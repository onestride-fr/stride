# r240 — experimental weekly Pecs allocation; not deployed

Pinned 078c83c813df43d396d6bcfd073520912c6c78e9; source SHA256 6ecb364e3d6f8004c57be78b10a681ca9f717a8e234c7d8b9771fe072dfdedd7; control Pages SHA256 908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed; local candidate 5cef053a69015894432e72f4e4f4ffdc8a8af94cf09d59f8d4b402c748f78733; both SW exact 73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f. Product files deliberately unmodified in this branch; stager is loopback-only and must never be activated from this archive alone. No edits to Officielle/Lab/backend, no real profile or paid requests. No physical phone verification.

**Diagnosis.** One established feasible cohort: adults Régulier, explicitly new to resistance training, Pectoraux + Perte de masse grasse, confirmed local gym, exactly 3 spaced 60-minute slots. On the witness, near-saturated rolling triceps credits and back ceiling left B #9 and #18 to bike/Pallof (~15 min), despite remaining direct chest credit. Reallocating previously planned isolation work is preferable to adding new Pec Deck doses into exhausted weeks, raising caps, prescribing extra cardio, or changing the participant's target. The prototype budgets up to two planned isolation-triceps sets in either upper slot for this narrowly opted-in (existing declared experience) cohort. Leaves every pressing progression, rep range, rest, ordinary exercise clearance and rolling credit rules to the original engine. Never promises targeted fat loss, efficacy, machine presence without inventory, or exact future duration. No change for a cycle started before this experiment: the origin is recorded only at first successful programme launch if the native Journal cold-admission gate passes; nothing written during preview. Do not use it as a general policy for all novices or equipment contexts.

**Evidence.** 256 synthetic 4/8-week trajectories, 3,840 positions/control + 3,840 positions/candidate, 254 identical (plans, sets, duration, validity and warnings); only 4/8-week fully confirmed cohort differs. At 8 weeks direct Pecs on 14→16/16 upper slots, press presence 11→15/16. First A 58 min and same plan/dose; B #9 and #18 15→30 min, press 3×8–12; A #4 23→29 min without forcing press, preserves Pec Deck. Total cycle sets 305→320 (not iso-volume: more attainable prescriptions), direct Pecs 59→72, back 51 unchanged, lower 96 unchanged. Direct triceps 24→20, indirect push credits 22→27, sum 46→47; highest effective rolling triceps incl prescription 9.5→10/10 and chest 10→10/10. The ledger credit is a product diagnostic, not a physiological volume measure. Four-week witness 7→8 with direct Pecs out of eight opportunities; direct Pecs sets 31→34, all sets 157→161. No change to time constraints, goals, active history, or prior loads. Remaining caveat: dynamic substitution under completely different historical exposures was not claimed equivalent; real same-history control tested separately.

| Week | Estimated A/lower/B stock | candidate | direct Pecs stock→candidate | direct back (both) | direct lower (both) | direct triceps stock→candidate | indirect triceps stock→candidate | all sets stock→candidate |
|---|---|---|---|---|---|---|---|---|
|1|58/49/49|58/49/47|9→9|9|15|3→2|4.5→4.5|48→47|
|2|23/32/57|29/32/58|6→6|6|9|3→2|1.5→1.5|33→35|
|3|51/49/15|49/49/30|7→10|3|15|3→4|2→3.5|34→38|
|4|58/32/49|58/32/49|9→10|9|9|3→2|4.5→3.5|42→42|
|5|23/49/57|38/49/50|6→9|6|15|3→2|1.5→3|39→41|
|6|51/32/15|56/32/30|7→9|3|9|3→4|2→4.5|28→34|
|7|58/49/49|58/49/49|9→10|9|15|3→2|4.5→3.5|48→48|
|8|23/32/57|38/32/50|6→9|6|9|3→2|1.5→3|33→35|

**Native.** 9 Chromium 143 mobile-emulation cases per build. Open actual Parcours preview, compare exact ordered plan and details at launch; health refusal; compressed days, 45-minute choice and unconfirmed lat do not adopt experiment; explicitly absent press cannot be scheduled as press, experimental budget is off. Ordinary compatible substitution can differ in this case because the history already differs after an admissible coached cycle. Started legacy without marker on exact same stock history is identical; active resume after reloading exact, no tag added during preview, and no previous Journal mutation on any launch. These are synthetic seeded outcomes; no actual gains, sync or release claims.

**Commands (from this proof directory):**
```sh
# Explicit distinct full copies: don't use symlinks or hardlinks for mutable files.
cp -a /absolute/pinned/demo2 /tmp/PecControl
cp -a /absolute/pinned/demo2 /tmp/PecCandidate
node stage-pec.cjs /absolute/pinned/demo2/index.html /tmp/PecCandidate/index.html
for d in /tmp/PecControl /tmp/PecCandidate; do
 python3 /absolute/pinned/ops/build-stride-demo-catalogue.py "$d"
 sed -i 's|coach-demo2-|stride-demo-current-|g' "$d/sw.js"
done
export STRIDE_CHROMIUM=/path/to/chromium
python -u browser.py /tmp/PecControl > stock.json
python -u browser.py /tmp/PecCandidate > candidate.json
python -u native.py /tmp/PecControl > native-stock.json
python -u native.py /tmp/PecCandidate > native-candidate.json  # reuses stock fixture evidence
```
