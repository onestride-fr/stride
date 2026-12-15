# Officielle r81: isolated cooldown-only candidate

Distinct candidate, **not** the historical Coach Salle rehearsal r79. No code has been pushed to the Official repository, no Pages workflow was created or run, no real profiles/connectors/phone used. The existing r76/r79 exact artifact remains blocked: six-file manifests and r77→r79 recipes archived, but neither a verified r76 source artifact nor the missing r75→r76 recipe was found in the accessible source/history or Library title metadata. Do not label this small candidate r79 or claim that the other old changes are included.

## Provenance and size

- Read-only HTTPS checks: public Official 1.2.21 r81, upstream b6f2c2d7b9e8cc79a61653bc2f8d8fc8ad563b6f, index 458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9, SW a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3. Stock Coach script SHA 0944b0f6058ea6b8aaa140c4139aa4b78af5e7ea7070b231cacd1d9cf9db9dad. No Coach prescriptions/eligibility or catalogue alteration. Prior asset verification proves official approved r80+r81 packs and separate media tree unchanged in baseline.
- Transfer only the cooldown rule verified in Demo and archived source `9f3027920b9668b9608850fa2f39cb51520eab9e:demo2/tests/experiments/official-cooldown-transplant/stage.cjs`. No wholesale Demo or historical r79 merge. Bootstrap pin added and output never overwrites existing file. Same enforced targets, preserved real elapsed time, optional phase shown explicitly in Journal. Ordinary warm-up, work exercise, safety, restrictions and set/exercise handlers otherwise retain legacy behavior.
- Exact local index variant 462d0a76e0e89cebb086e8b2f947f48b80530e2bb907ca8be840e41c17379783. One path (index), six diff hunks. No version, cache key, runtime JS, network endpoints, renderer, avatar, bundle, manifest, remote service, complete history data or real profile altered. This is the exact functional fixture bytes, not a release-numbered build.

## Native results

Chromium 143 in isolated 390 × 844 viewport, external application requests denied, service worker registration stubbed. All workouts fictional; conditions injected through fixtures and exercised using native controls. Reference: completed main work followed by Passer → abandonner marks the session partial and does not advance. Candidate:
- Main complete with 46/180 s of cooldown performed: the actual Passer cette phase and Bilan controls retain 46 s, show Retour au calme passé (facultatif), and advance 2→3 once. Retrying the same control and confirmation does not duplicate the completed workout.
- Incomplete main: partial and 2 unchanged. No completed work: cancelled and 2 unchanged.
- Safety state: still active/partial with restriction, no optional skip, no progression.
- Before and after candidate, Journal → Reprendre on progressed partial #2 retains three earlier sets, survives reload and finishes with four, programme remains 3/16 after the late finish, prior/future Journal rows and sibling synthetic profile unchanged. Older non-progressed partial and pain-tagged rows don't offer Reprendre.

Run from a disposable fixture containing exact r81 HTML and matching public inline JS dependencies, using a local headless Chromium:

    node stage.cjs "$BASE/index.html" "$CANDIDATE/index.html"
    EXPECT_BASELINE=1 CHROME_BIN=/absolute/chromium node native.cjs "$BASE"
    CHROME_BIN=/absolute/chromium node native.cjs "$BASE"
    CHROME_BIN=/absolute/chromium node journal-native.cjs "$BASE" r81 458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9
    CHROME_BIN=/absolute/chromium node journal-native.cjs "$CANDIDATE" candidate 462d0a76e0e89cebb086e8b2f947f48b80530e2bb907ca8be840e41c17379783

The candidate site for Journal must share all base assets unchanged except the single compiled HTML. Before even considering release: use the **latest** official image build, rerun its original checksum/asset gates, build the independently scoped cooldown diff *after* them, add monotonic metadata + rekey shell, replay the exact emitted release and rollback to the current approved artwork edition, verify the offline cache/device and get fresh explicit authorization. No update may replace or alter real profiles or remote data. Private experiment is not a Pages workflow or deployment proposal. Native tests are not a physical phone, online sync, or end-to-end live release.
