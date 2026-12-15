# Explicit cross-venue load provenance — isolated r240 experiment

This patch is **source stager only and loopback-guarded**. No deployment, no App/Lab/Official mutation. Exact stock r240 908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed → corrected e0dc9423d2351dac410314bd6cf98f06152fef5749895e08762edc024e27829b. Rotation 56bd482dc0ac27b85ca315d6a373d7f06520f2614e279ab96df03c60c4dc84dc → corrected 5aec3198cf172aa2b9bd14b3eda22be016557051cf51eb53c7846935a819512c. Each has unchanged SW 73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f.

The native Journal resume flow already requires explicit user confirmation before doing unfinished work in another venue, and saves each completed series with its original venue. The generic stock work-set prefill nevertheless falls back to the most recent in-progress-session series with the same exercise id, without checking where it was done. This result was reproduced with both r240’s standard Pushdown and the experimental triceps rotation, and is not a defect introduced by rotation.

For confirmed native cross-venue resume events and location-bound exercise ids (including assistance), strictly separate destination load provenance: exact slot of a compatible history at the current destination or a current compatible set explicitly logged there. No unknown-origin series or same-id series from another gym is eligible as current memory. If there is no trustworthy destination memory, the normal input remains zero/blank. Retain original set counts, reps, rest, user choice, logs and their venue, date, exercise and load. Do not retouch queue, gym inventory, modes, or session state serialization. Do not supersede the specialized Force/reset or lying-curl reset already in the engine; ordinary same-venue behavior, free weights, one-offs and shared exercises are outside this change.

## Evidence
Same-gym and cross-gym pathways use a genuinely started program and eight actual closed sessions through real Chromium UI at a local fake clock. All profiles, weights and venues are synthetic. While active, venue changes are still blocked. Then partial closure, native gym selector and Journal > Reprendre use actual controls and native confirmation. Refusal is immutable. Resuming does not duplicate the session and retains two unfinished working sets. Closing writes original history unchanged and advances only once. The common bug is corrected in both classic Pushdown and the rotation under diagnosed conditions. If the original variant is absent, fallback from overhead extension to Pushdown is explicitly displayed in the native dialog and logged; switch to a new venue does not prefill the old exercise/load.

Legacy probes additionally exercise the existing prefill callable on exact Chromium-loaded stock/corrected code. Old active object without coachRevision, unknown venue on an individual logged series within explicit cross-venue resume, destination local series and historical exact set, and assisted pull are checked. These are isolated local input probes, not real backup imports. Missing resume event, imported session with unknown overall source venue, other formats not identified as venue-bound, mobile hardware, and true PWA service-worker updates or cross-device sync are **not** covered by this patch or test. The venue selection and candidate variant provenance guard remain separate; no validation of assumed inventory suffices to publish the rotation.

## Replay
Create independent full Pages directories for stock and corrected exactly as in parent HOLD README. Keep all SW and static assets unchanged. Pass the loopback source stager a source index and an index in a physically separate derived directory. Chromium 143 + Python Playwright:
```sh
export STRIDE_CHROMIUM=/path/to/chromium
node stage-load.cjs STOCK/index.html STOCK_FIXED/index.html
node stage-load.cjs ROTATION/index.html ROTATION_FIXED/index.html
python -u compare-stock-local.py STOCK upper local
python -u fixed-stock-venue.py STOCK_FIXED upper local
python -u fixed-stock-venue.py STOCK_FIXED upper same
python -u fixed-venue-native.py ROTATION_FIXED upper same
python -u fixed-venue-native.py ROTATION_FIXED upper different
python -u load-legacy-unit.py STOCK
python -u load-legacy-unit.py STOCK_FIXED
```
