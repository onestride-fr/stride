# Salle Niveaux 4: provenance, chronological evidence and health safety
Isolated local source commit aad1cce153e647cdcea761e915af603831e1adc2, on top of
9a5cdf5, 376930b and c784a38d (source 9aae4f6). No publication. No real data.

Only normal-muscu educational cues changed, not the existing Force gate,
global Journal sorting, plans, loads, reps, sets, work/rest clocks or stored
active state. A qualifying record requires a documented original plan with the
movement key, the same recorded gym and existing fulfilled prescription/log
comparability. Known source or destination of a substitution (including
not_found, absent or still_occupied) is not training-familiarity proof.
Unknown/incomplete provenance causes abstention. The evidence pairs are sorted
locally over finite timestamps and require a positive gap ≤28 days; they can
then remain valid over subsequent months or years. Exercise key + recorded gym
is not an identifier for the make/model or physical unit of a machine.

Recent health signals block annotation and on opening the native Guide the
coach paragraph is refreshed against current health/restrictions, including if
a prior workout supplied an active cue and the page has not re-rendered.
This is advisory suppression, not a change to any existing launch safety rule
or an active-workout migration.

Repro: apply all four patches to exact source (control uses first three), use
ops/build-stride-demo-catalogue.py on each staged Demo, then run
`python p0-native.py <site root> <Chromium executable> <control HTML> control`
and `python p0-native.py <site root> <Chromium executable> <candidate HTML> fixed`.
Run node demo2/tests/coach-salle-movement-guidance.cjs, coach-salle-paired.cjs
and coach-salle-replacement-guidance.cjs once applied. Browser tests use
synthetic history and abort external requests. A/B preserves plan and doses
in all eight history cases. It verifies the real Guide opened after a recent
pain journal entry on a different movement when the active movement has no
prior log, and asserts byte-unchanged active state. Same-day duplicate,
same-station positive data, malformed dates and Force separation unit-tested.
The final combined build still needs the proper SW/physical iPhone rehearsal.
