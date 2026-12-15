# Readiness: regular athletes, new to weight training

Scope: local Chromium comparison of exact archived Official 1.2.15 r75 (HTML SHA `a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008`) and unpublished rehearsal 1.2.18 r78 (HTML SHA `0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276`). This does not establish a current public deployment. No real account, athlete experience, or inventory inspected.

| Situation | Verified result |
|---|---|
| Regular, priority glutes, 2 × 45/60 min, named ordinary outside sport, confirmed equipment, never started | 8 cases gained complementary abduction on B's initial preview; A stayed the same. In the separate actual launch suite, B used it only after fully logged A; short/pain controls did not adopt it. |
| Upper body (with fat loss and muscle gain as secondary goals); or glutes at 3 sessions | No prescription change in this case matrix. Do not equate Upper body with the separately gated Pectorals objective. |
| Required equipment absent, unknown room, unmarked already-started program or active workout | No changes in this case matrix. Active/future previews never mutated stored data. The separate active-workout upgrade/offline/rollback fixture also verified preservation. |
| Experience in weight training, explicit “Je débute” | The actual r78 profile control was present and persisted the selection locally. Unknown vs explicit beginner changed zero Upper/Glutes prescriptions by itself. This setting currently affects the separate eligible Pectorals variant only. It is local and in manual backup, not synced. |
| Preference of trying a third set vs Auto | No extra series in these Regular profiles. Some main exercises already prescribe three sets. This is a preference, not a promise of three sets everywhere. |
| Actual two users' outcomes | Unknown: precise goal, frequency and certified equipment were not read or inferred. No device test or publication. |

288 generated profiles and 720 preview slots per build: 2 primary goals × 2 frequencies × 2 durations × 3 inventory states × 3 activity states × 2 preferences × 2 experience declarations. Only 8 prescription differences, all in the supported glute subset. Both files passed startup/profile UI controls with requests to non-loopback hosts blocked.

## Reproduce

```sh
node readiness-r75-r78.cjs /path/to/archived-r75 a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008 > r75.json
node readiness-r75-r78.cjs /path/to/rehearsal-r78 0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276 > r78.json
node readiness-r75-r78.cjs --compare r75.json r78.json
```
Set `STRIDE_CHROMIUM` to an available Chromium headless binary if the local harness default does not exist. No publication or changes outside the experiment branch were made.
