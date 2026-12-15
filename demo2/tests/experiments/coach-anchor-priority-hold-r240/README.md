# Independent primary-priority test: Anchor first r240 — HOLD

Source experiment archive `coach/qa-anchor-first-r240@b07fd4da33583d5afd64e390153b90c8c7320b9e`, exact original stock r240 HTML SHA256 908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed and *structural-only* SHA256 161db908beba0b7b485ff272edf6d821a4b34f11213e9c8e66b5f18c7428a5da. Both use the same SW SHA256 73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f. Do not mix with the Pectoraux diagnostic build. No source or production code change; no publication.

## Blocking witness
Régulier explicitly returning to resistance exercise, Fessiers + Renforcement global, Salle 3×30 min, no prior episode, ordinary readiness. Some gym stations confirmed: leg press present; hip thrust not declared present or absent, so ordinary stock treats it as presumed compatible. The logic correctly detects the confirmed leg press but incorrectly gives it precedence as a substitute for direct primary work.

Actual [Parcours preview] → actual [C’est parti]:
- Stock: seated bike, hip thrust 3×8–12, glute kickback 3×10–15 per side (6 **direct** Glutes sets; 23 min estimated).
- Candidate: seated bike, hip thrust 3×8–12, leg press 3×8–12 (3 direct Glutes sets; 21 min estimated). The existing regional rules do credit some indirect work to the leg press; this does not preserve the direct Glutes work. The native preview is correct about the prescription; it is the prescription itself that loses the priority.
- Confirming hip thrust, making the leg press absent, or declaring knee movement restriction independently restores the relevant control: no structural swap. Those changes are synthetic equipment/restriction inputs, not tests of external gym or sensor detection. The leg press is still in the ordinary third session of the week. Direct Glutes sets in week one 12→9.

## Additional evidence
480 synthetic 8-week trajectories / 9,600 scheduled positions per build. Regular/advanced, returning/familiar, 2/3 frequency, 30/45/60 min; 5 priorities with secondary balanced (or maintenance for global); alternate/partially declared, sparse, press-only and restricted inventory; one normal slot moved a day earlier and a later 7-day interruption. In observed weekly ledger the candidate lowered direct priority Glutes volume in 160 profile-weeks (8 gained) and Back volume in 20 (40 gained), including after subsequent modeled histories differ. This is not a physiological result, and those wider counts are not all proven at identical history; the first native session is. No validity difference or estimated duration overshoot observed. Some artifacts involve soft stock inventory assumptions; the positive direct Back witness occurs in confirmed rows and the negative is about strategy priority, not an unsafe exercise claim.
17 native scenarios per build across both harnesses. Current preview/dose matched its launch on tested contexts, no writes during the preview. An already-active state remained identical on reload and resume; a legacy cycle stays ordinary; goals changed away/back in same clock tick do not bring back prior identity; no experimental move if different gym or the only cable evidence is a loose lat attachment; clinical review after preview refuses launch. A single moved session still follows its eligible cycle; no claim that real spacing has been verified. No physical phone, service worker migration, cross-device backup, or real profiles.

## Reproduce
Build two independent *full* Pages copies from pinned r240 commit as in the original experiment. Use its archive `anchor-stage.cjs` to replace only the index in a private separate structural tree. Confirm hashes listed above. The independently reused original synthetic fixture is in `fixtures.json`; no personal data. Then:
```sh
export STRIDE_CHROMIUM=/absolute/path/to/linux-chromium
TZ=Europe/Paris node matrix.cjs /path/to/clean > matrix-stock.json
TZ=Europe/Paris node matrix.cjs /path/to/structural > matrix-structural.json
python3 compare.py matrix-stock.json matrix-structural.json
python3 independent-native.py /path/to/clean
python3 independent-native.py /path/to/structural
python3 glutes-native.py /path/to/clean
python3 glutes-native.py /path/to/structural
```
Only loopback resource requests in browser (no service worker, no external traffic). Matrix JS emulates UI boot dependencies; only the Chromium runs establish actual preview/launch.

## Admission correction, not implemented here
Use the existing goal-to-muscle map to preserve direct primary series in a same-context candidate. Never count assistance credit as equivalent to a lost direct prioritized series. Do not promote a confirmed secondary station over an already-admissible primary strategy merely because confirmation data is missing. Do not raise any caps or weaken safety. Protect sole qualifying direct target exposures of secondary explicit goals when applicable. Then re-run equal-state deltas and longitudinal stability checks independently: preserving direct priority in one slot is not sufficient after the trajectories generate different histories. A coherent Back-only candidate with narrower eligibility remains a separate release decision, not an implied fix.
