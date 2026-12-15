# r233 exact native browser check for ordinary strength-set storage failure

Test run with the actual series-validation button in isolated headless Chromium at 390 × 844. Two fictitious local profiles, real browser localStorage with a controlled exception only on the canonical profile key, all page requests outside loopback denied and service worker registration stubbed. No accounts, connected transport, physical phone, exercise or timer safety reassessment. Not a real data-loss incident. No deployment.

The reference HTML was fetched publicly and matched SHA 64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023. The 23 JavaScript resources were compared against the immutable source commit: 22 pins match; published gym-reporting JS uses a distinct blob (c35322ac3dc6e6fb98c833e0e13773208a4d0ad7), not independently reconstructed because the report UI is unused. Candidate HTML SHA 7387a62765ef6c43e61c943fb21d2da3daad28d0d5536c1e8b355424f7784fca. HTML variant is produced by draft.cjs --emit-index and never substituted for live files.

- Baseline profile write error: UI removes the work button and starts a rest screen, 1 memory log and zero persisted. On reload memory and disk both zero. The equipment queue key retained a separate pending event (1), while the inventory key was unchanged (0).
- Candidate profile write error: work button stays present, 27.5 kg and 9 repetitions remain in the controls, no new log, no rest started, no ancillary write. One retry after clearing the fault plus stale-button second click records exactly one set, shows the normal rest screen and survives a reload. Completing the second set records two and advances to row. The second fixture profile is unchanged. No runtime exceptions.
- Separate supplemental exact-handler replay on the fetched built HTML: secondary queue/inventory/legacy-profile write faults do not roll back an already durable series. Those additional fault cases are an adapter test, not separate native runs.

With absolute fixture copies and CHROME_BIN set to a Chromium headless-shell supporting CDP:

    node draft.cjs "$BASE/index.html" --emit-index > "$CANDIDATE/index.html"
    node native-button.cjs "$BASE" base 64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023
    node native-button.cjs "$CANDIDATE" candidate 7387a62765ef6c43e61c943fb21d2da3daad28d0d5536c1e8b355424f7784fca

The next steps before a release are a scoped review of secondary persistence semantics and classic-session integration/non-regression. Failure injection does not exercise a genuinely full phone. Do not extrapolate to timed work, pain, cloud/session synchronization, final workout confirmation, or other write paths.
