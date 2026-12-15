# Gym anchor: double progression before automatic volume, with continuity during the workout

Proof-only branch. No app, release, real athlete data, connected service or load setting changed. Source pin `b2b2bea11e7b53020045bdaf9f65fb7cd10964c4`. **stage.cjs reads the actual public r236 HTML**, SHA-256 `316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f`, and emits the separate prototype `3ba4baa6325327dbbb1a4dbafc3dc13961da538fe755a5c904d7e35f5d080a27`. GitHub source HTML is a different byte build. Do not copy the prototype’s public-format HTML whole into a production source tree.

## Change and scope

- Existing gym hypertrophy continuity checks (same programme, documented dose and rest, comparable episodes in time) now also apply during the actual programme workout. An active resume in a different venue, wrong programme, shared/supplemental/one-off path, recent restriction or difficult/painful current exercise cannot inherit positive load progression. The guide and current preview use the same evidence, but genuine feedback received while exercising can override the earlier guide.
- When the existing allocator has increased a **confirmed main repère** from a previously comparable 2 or 3 set dose, the optional trial prefers an earned progression signal over simultaneous volume growth. It may keep the previous count for **one** exercise in a four-day eligible adult gym hypertrophy-style programme, leaving all other decisions intact. It requires two verified comparable observations and known identical rest; it respects the existing physical limits and scope. No forced progression, new weight, new rep range, additional exercise, changed group order or modern-device assumptions.
- The preference « essayer une troisième série » and « privilégier deux séries » take precedence; force-only, marked specialized strength, medical restriction, technical phase, fatigue, events, recovery override or missing matching evidence retain the established logic.
- The revised arbitrator runs **after** ordinary exercise selection, optional blocks and local recovery consolidation. It does not reinvest freed minutes or add a new exercise. The discarded earlier implementation ran before allocation; 18/372 distinct 75-min cases changed membership and six increased total series. This version explicitly disallows that displacement.

## Evidence

1,782 VM calculations per edition, 1,776 distinct inputs at 15/30/45/60/75/90/120 minutes (some duplicate programme preference rows, deduplicated by actual inputs). Uses exact assembled HTML and seven pinned Coach modules plus local sharing in isolation over synthetic journal; not web pages or physiological validation. Same-context cue mismatch 159→0 (incorrect positive cues 102→0). 153 appropriate rep/load cues restored; 171 repère doses held, including stable plateaus. No membership/order change, other dose change, set total/weekly-credit increase, time increase, charge-prefill change, invalid movement or profile/history mutation. 96 explicit preference profiles retained the exact plan. At 15 minutes a valid Lower A example stays vélo + hip thrust; only hip thrust changes from 4 back to the previously mastered 3.
 
Six pre-existing positive-cue preemptions remain and are all explicitly scoped out because « essayer une troisième série » is selected: two Beginner first session (2→3 preferred) and four Regular progression slots (current allocator’s 3→4 despite “try a third”; this is an established behavior, not an automatic new fourth set or a reason to reinterpret the preference silently). The paths are enumerated in evidence.json. This branch is not a full personalization/periodization redesign.

Chromium 390 px over loopback, all external requests denied. 13 current-slot Parcours → Accueil start → in-exercise Guide paths per edition (26 comparisons), with dated synthetic preceding history. Confirmed:
- Former programme, different scheduled rest and missing historical dose used to show cautious preview but load increase advice in actual Guide. New guide remains cautious.
- Lower B Regular stays 3 × 8–12 instead of auto4 when the past matched sets justify one more rep or testing a small increment. Input stays at recorded 30 kg, never changes itself. B followed by Upper A then Lower A, with actual B/Upper A journals created via buttons, keeps order/exercise lists and obeys the actual Lower A rolling muscle caps. Repetition path dropped weekly glute credits from 10/12 to 9/12 in this replay. At top of range where the new actual B was recorded as **normal**, not easy, Lower A may prescribe the ordinary fourth set; B+A still total 7 hip-thrust sets across the two completed/planned periods, glutes 10/12. Do not claim a permanent set cap or robotic dates.
- Lower A recent stable plateau holds. When the latest two same-rep exposures become easy, earned +1 rep stays visible in actual workout rather than reverting to a stale plateau label.
- Beginner but active in another sport can retain their previously tolerated two sets while receiving advice on reps or load. Explicit preference three can still yield three for a beginner; explicit two yields two for the Regular control.
- Fresh hard set flips only the current anchor advice to recover without changing the dose, and actual pain action stops exercise and suppresses progression/retains prescription and logs. Moved days/partial history remain prudent. No real device, medical diagnosis or synced-profile validation.

## Combining with the P1/Curl trial

The exact source of the other local bundle is `e1f42fb3c25df3818e82266771c785ff2984a9fe`. Static check: continuity anchor in `strideProgressionDecision`, helper insertion before `strideSeriesBudget`, and anchor selection in `strideNextProgression` are each unique on that source; its inline JS parses with this delta after adapting the fourth anchor. That anchor there ends in `strideNoticeWithoutDirectTarget(...)`, not a bare object return. Insert the late one-dose arbitration **after** `if(recoveryProbe)remaining+=recoveryProbe.minutes;` and **before** the existing final notice wrapper without replacing or bypassing the wrapper. Review that active curl provenance and copy protection remain unchanged. Candidate has not been run as part of this combined code; rerun the source-built final output through native P1 priority-hold/alternate/retry, curl matched-dose/venue-resume and local marker-storage tests, plus **this** after-allocation matrix and real B/Upper A/Lower A. Especially test simultaneous marked anchor and optional same-role machine variation, current risk/service change and after genuine second-week history rather than comparing stale forecasts.

## Replay

```sh
node stage.cjs /path/to/exact-r236/index.html /path/to/candidate-copy/index.html
node matrix.cjs /path/to/exact-r236/index.html /path/to/pinned-r236-assets > baseline.json
node matrix.cjs /path/to/candidate-copy/index.html /path/to/pinned-r236-assets > candidate.json
node compare.cjs baseline.json candidate.json
STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_CASE=baseline node browser.cjs /path/to/exact-r236
STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_CASE=prototype node browser.cjs /path/to/candidate-copy
```
