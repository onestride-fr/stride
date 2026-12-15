# Computed optional biset admission — r237, localhost experiment

The public release, Official, Lab, backend and real profiles are untouched. This is a staged patch for the existing localhost synthetic pair fixture, not an app release or permission to enable it.

## What changes
- Delete the fixture's hardcoded `timeConstrained`. Compare the Coach's ordinary allocation for the two existing exercises with a conservative paired estimate: cap the estimate with the session's time remaining, reserve all later exercises, and require at least 60 seconds of estimated difference. At preview reserve all other work; at the station subtract elapsed active time and account for recorded paused time. Revalidate under the same local transaction lock before saving. The 60-second margin is an engineering filter for coarse estimates, not an exercise science recommendation or elapsed-time guarantee.
- The approach never changes the ordinary prescriptions, doses, exercise order or profile preference. Pair selection is optional, per workout, with an explicit same-bench/dumbbells confirmation. A changed or occupied station, a new/returning lifting profile, inadequate safe rest, unsupported exercises/rounds, and expired consent retain the ordinary route. No external occupancy telemetry is available; availability is checked through the native declared equipment and explicit current confirmation, not guessed from a venue.
- Preserve the ordered exercise sets, keep the 30-second transition, and set recovery after both to at least the longer of either normal rest (and at least 90 s inside this pilot). Do not cut 95 s to 90 s. If either rest exceeds the pilot's existing 120 s ceiling, stay in the normal routine. Separate alternatives do not re-use an automatic default charge.

## Validation
- Exact r237 HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`, SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`, localhost patched bundle `5b63d9fc5124f77b4b82ff92a447fb177750745c4e4ce42c882209c1ca823e31`. The timing delta is applied only into a temporary copy by the replay utility.
- Eight pre-existing test-runner results passed after updating their fixture expectations, plus three targeted timing tests. The 2-round and 3-round unit cases prove exact remaining-budget acceptance, exclusion one second later, pause subtraction, unchanged prescriptions, explicit consent/station, and a 95 s minimum. Flat or low estimated saving, unsupported rest, outdated venue confirmation and lifting beginner are rejected.
- Full primary 3-round browser test passed in Chromium 143 emulation: original stock start from Parcours; 19 Journal entries/6 paired across 7 movements; 18 entries in the occupied-station replacement workout; Journal/reload, stats, ordinary recovery, offline local resume, guards and duplicate handling pass. Existing wall-clock fixture waits for the resumed transition with no simulated jumps during that wait.
- Independent stale button test advanced the test clock (not real elapsed training) by 55 min after offer. The old button did not write storage, and the still-available “Garder mes séries séparées” button returned to the native ordinary exercise. For the fresh eligible launch, actual DOM/runtime sampled 29,765 ms of a 30 s transition immediately after A and 89,761 ms of 90 s recovery immediately after B, with exactly two logs.
- The 2-round branch is verified in code/tests, **not as a native live admission**: a separate read-only browser scan checked 360 configurations (three goals, three frequencies, four slots, five durations, with/without an existing two-set profile preference); 290 produced the adjacent pair and none prescribed 2+2 at both staged historical and current contexts. In the covered stock prescriptions the explicit preference applied to the bilateral press but not the unilateral row (`seriesPreference` scope excludes per-side movements). Do not force a global preference, truncate the row, or publish a two-round claim on this evidence.

## Replay
```sh
python3 r237-replay.py /path/to/built-r237 /path/to/chromium --calculated --native-admission
python3 r237-replay.py /path/to/built-r237 /path/to/chromium --calculated
```
Run sequentially on an isolated checkout of this branch. `--calculated` patches the temporary fixture copy only.

## Evidence and limits
[Zhang et al., Sports Medicine (2025)](https://link.springer.com/article/10.1007/s40279-025-02176-8): across 19 studies and 313 participants, supersets were generally more time-efficient with higher perceived effort; only three studies reported chronic effects and outcomes varied. This supports an optional timed comparison, not a physiological benefit claim, shortening recovery or widening to beginners. No actual occupied station rates, physical-device UX, remote sync/storage, real athlete outcomes, rollout, product-level support for two rounds, or second pair are claimed.
