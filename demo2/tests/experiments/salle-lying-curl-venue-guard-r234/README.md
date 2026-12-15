# Experimental venue guard for the automatic lying-curl variation

Still isolated; no change to Demo, Official, network services or real profiles. Applied **after** the original candidate staged from `db2d80f6c7e8e41321e4f68f38f277e06bd08970` (input HTML SHA-256 `105ab4bc4a44b6f3fc3bfee0a934eba041f70d4d5ddb2e1e621bc9e01ac05286`). Output SHA-256 `43ae9a0c6be24c070d9fae47f5b6d9a5b3c8b3500fa0f92c43e2cb52d59842f6`. The latter exports exact r234 only plus two experimental transforms; unrelated features, timers, effort limits, middleware and finished records are not rewritten.

At prescription time the new mark appears **only** on the automatically selected Lying leg curl. It is not inherited by a manual replacement. A genuine venue change and that mark are required for new resume behavior:
- Original movement available, safe and **confirmed** at destination: keep remaining sets on it, explicitly explain that the previous gym’s load is not copied, use default starting field until a set is logged at the destination.
- Merely presumed or explicitly absent: prefer an explicitly confirmed safe same-role equivalent using the existing substitution order and remaining-dose budget (here seated curl), and ask approval using original native adaptation dialog.
- No confirmed counterpart: leave Journal and the held current program completely unchanged and explain how to verify equipment or return to the origin. No session starts or advances.
- Safety restriction checks and post-dialog state/confirmation checks remain active. Same venue, previously existing/manual sessions without marker, and current report behavior unchanged. Underlying generic resume behaviour is deliberately outside this scoped change.

## Observed Chromium

Eight independent Regular adult fixtures at 60 minutes, 390 px, zero browser JS exceptions, real timers/sets and feedback buttons, actual Journal resume button. All starts use explicit clocks, data isolated to synthetic local browser, no sync. In seven cases all eight programme slots complete; one intentionally stops after the blocked fourth attempt. The original Lying series at 17 kg, gym label and set index are preserved. Native cases:
- Same gym: Lying resume 2/3 with 17 prefilled.
- Other gym, Lying presumed or absent: known seated machine is selected, starts at 0, logs precisely two remaining seated sets; Journal retains original set.
- Other gym, Lying explicitly confirmed: stays Lying, begins remaining work with 0 default and new-station notice.
- No confirmed counterpart: requested material notice, closure remains partial, history state unchanged, still at 3/32.
- Legacy/import-control marker absent: original untouched resume path, still 17 in that control as expected.
- Occupied flow: terminal defer retains one completed set; valid return and close.
- Closely related confirmed standing curl does not activate undocumented lying variation.

Unshifted two-week anchors retain hip and leg in sampled positive cases; with an explicitly compressed week 2 the ordinary planner can still omit Leg Press (both original/candidate). No claim of global solver, guarantee of progression, or physical-device testing. Before production consider independent solution for generic unconfirmed-equipment resumption, separate P0 Journal storage-save atomicity and r235+ rebase/retest. Do not mix with required priority-hold P1.

## Replay

1. Reconstruct the original experiment using `db2d80f6...` and pinned public r234 HTML/JS.
2. Run `node stage-guard.cjs original-experiment/index.html guarded-experiment/index.html`; use the same r234 JavaScript companions in both directories.
3. `STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_CASES='[{"minutes":60,"startDrift":15,"move":"presumed","compressed":true,"expectChange":true,"expectMove":"ham","expectLoad":0}]' node browser.cjs /path/to/guarded-experiment`. Full scenario parameters are in evidence.json.
