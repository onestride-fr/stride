# Independent native review: automatic lying curl on r234

No product edits, deployment or real data. Disposable Chromium 390 px, requests restricted to loopback, use baseline public Demo r234 HTML SHA-256 `4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db` and its 22 blob-pinned JavaScript dependencies. Candidate from `db2d80f6c7e8e41321e4f68f38f277e06bd08970` (only change is analyzed stage emitter), output SHA-256 `105ab4bc4a44b6f3fc3bfee0a934eba041f70d4d5ddb2e1e621bc9e01ac05286`. Offline/local workstation only, no health traffic. No phone/device or server authentication validated.

## Release gate: avoid silently resuming a new machine in another gym

Positive scenario: Regular adult, 4 days gym, both seated and lying machines explicitly confirmed, two initial lower workout anchors tracked via real native controls. First Lower B proposes lying in place of seated and explains choice. Same sets/rep/rest and current remaining prescriptions. Seated at origin uses 30 kg, new lying machine starts at 0. After its first lying set (17 kg), stop from Home and close feedback normally. Both current-slot Parcours preview and normal launch match. At resume:
- Same gym: keeps prior logged set, resumes series 2 and closes 3/3 once.
- Other gym, lying explicitly **absent**, seated confirmed: confirms replaced movement, resumes seated at **0** and records only two remaining sets there. Lying set 1/3 remains in old-gym Journal history.
- Other gym, seated confirmed and lying **not declared or reported absent**: candidate’s new automatically selected movement silently carries through as presumed. Resume confirmation mentions venue but lacks equipment uncertainty or adaptation, and the next lying set is **prefilled at 17 kg from the origin**. The two additional lying sets are journaled at the unconfirmed venue. The confirmed fallback was available. This is inherited generic resume logic being exposed by the added automatic variant, not a medical bypass or loss of the original set. Replacement when explicitly absent is already usable. Before broad use, preserve targeted auto-variation provenance (or improve common resume eligibility) and ask for confirmation of exact novel station or choose the confirmed same-role counterpart. If retaining a different site's supposedly identical machine, warn and do not silently assume its previous working load.

## Boundary and stock controls

19 separate recorded tracks: 3 control r234, 3 candidate interruption/resume, 12 additional candidate controls, 1 candidate fixed-hour control; 152 scheduled slot replays, including supplemental checks inside the affected sessions. Several configurations were intentionally contrasted on the same fictitious base, so do not sum them with the author’s earlier test counts. All traces run day-specific preview, launch, sets/timer, close and native journal; every tested candidate track completes 8 planned slots. Busy guard: after one lying set, use the protected dialogue (320 ms delay), defer to end, pending remains 1, three unique series logged after return. Added adjacent confirmed standing/hack/belt/another calf bench works when actual lying machine is confirmed; neighboring standing curl alone does not stand in for confirming lying. No proposed variation when lying is presumed at initial start, explicitly absent, prior origin mismatched (import-only stress), new venue selected before B, or 15 and 35 min. Eligible 45/60/90/120 cases actually executed; B's current hip and leg anchors preserved. Mon/Wed/Fri/Sat also worked in the late-start condition. Both subsequent lower slots in unshifted accepted cases contained hip and leg.

Do not mistake later clock times for automatic robustness: the first two weeks at the exact same time of day **do not** activate the candidate in the 60-min fixture; legacy already loses Leg Press in next Lower A, and the candidate conservatively declines. Explicitly compressing week 2 after a valid week 1 acceptance similarly removes Leg Press from next Lower A in both baseline and candidate. The changed context defeats a conditional projection and is not caused by the substitution's same ledger credits. This is not a forecast safety certification.

## Replay

Stage `db2d80f6...` using its original stage.cjs and curl.js against the exact published r234 HTML, no changes to candidate. In both local directories place the same 22 pinned JS assets. Set a Chrome Headless Shell binary and pass configurations also found in evidence.json:

```sh
STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_CASES='[{"minutes":60,"startDrift":15,"move":"presumed","compressed":true,"expectChange":true}]' node browser.cjs /path/to/candidate-copy
STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_CASES='[{"minutes":60},{"minutes":60,"startDrift":15,"compressed":true}]' node browser.cjs /path/to/r234-copy
```

Day 0: Monday 14 December 2026 18:00 UTC. Machine availability, new venue and day updates are fixture setup; the program and prior logged work are not fabricated in the native execution (except the explicitly named import-origin stress). The actual Journal resume button is clicked. The “presumed” output is a verified blocking witness, not intentional accepted release behavior. Product integration, if selected, should enforce a regression on it.
