# Coach Salle r233 — changing workout days after one week

Experiment only. No application, deployment, health data or real profile changes. Baseline fixture commit: `3ae5585359b6832170de64234badbf4aae06990b`. Day zero is Tuesday, 3 February 2026 at 18:00; day 2 is Thursday. At day 6, the fixture moves future workouts to Monday/Tuesday, keeping the program and completed history; comparison trajectories maintain the schedule, move later, spread days or include a gap. The fixture sets declared days and clocks explicitly. The missed/partial sensitivity fixtures advance the program slot deliberately to isolate history differences; they are not claims about the skip/partial workflow.

## Measured baseline

The 600 Regular, 60-minute, twice-weekly tracks (3,600 date-specific route calculations) were exercised through the real inline r233 route and seven exact Coach modules in an isolated JS harness with DOM stubs. Five targets × five schedules × four restriction states × three history-completeness cases × two equipment availability configurations. No route mutation of the fixture program/history/active session, duplicate exercise, engine-rejected move, or time overrun was observed. This does not certify external medical safety. The broad mode below crosses levels and 45/60/75-minute durations (5,400 tracks); it and the Chromium section must be run independently before reporting them as verified.

### Confirmed-equipment, unrestricted, complete history; early Monday/Tuesday move

| Target | Relevant previous slot | Day and real planned change | Raw → adjusted rolling counts before that day |
|---|---|---|---|
| Bas du corps | First Thursday: leg + hip | Second Tuesday: no direct lower work | quads 9 → 9; glutes 7.5 → 7.5; hamstrings 6 → 6 |
| Pectoraux | First Thursday: press | Second Tuesday: no direct chest work | 12 → 9 |
| Dos | First Thursday: lat | Second Tuesday: no direct back work | 12 → 9 |
| Épaules | First Tuesday: shoulder | Second Monday: no direct shoulder work | 12.75 → 12.75 |
| Fessiers | First Thursday: hip | Second Tuesday: retains hip under these inputs | 13.5 → 10.5 |

A limited-inventory lower case also dropped all direct lower work despite unchanged Tuesday/Thursday availability later in the track. The row does not imply a diagnosis or identify the mandatory fix: direct exposure is judged using the registered primary target, not credited secondary/indirect work; count values include partial credits and are not counts of distinct finished sets.

## Replay against exact r233 and separately against a candidate

```sh
STRIDE_CHROMIUM=/path/to/chrome-headless-shell STRIDE_TRAJECTORY_QUICK=1 node demo2/tests/experiments/r233-salle-schedule-shift.cjs /path/to/edition-root > quick.json
STRIDE_CHROMIUM=/path/to/chrome-headless-shell node demo2/tests/experiments/r233-salle-schedule-shift.cjs /path/to/edition-root > all.json
```

Browser runner uses local-only HTTP, disposable Chromium storage and an offline guard. It additionally exercises current-slot native Parcours preview for five profiles and compares names to the prescription from the exact same journal, profile, day and slot. The browser part is prepared but not yet executed: the current executor allows only filesystem reads, Chromium requires a writable isolated profile. No actual user/device or `launchSession`/resume path is represented. Future previews with unlogged workouts can legitimately change as the schedule and performed work change; do not compare those as if both runs had identical inputs. If an anchor is genuinely infeasible within hard limits or restrictions, explain the tradeoff, don't exceed a safe cap just to preserve a name.

## Correction on fixture nomenclature

The `lower` fixture in this first r233 experiment is not a user-selectable public goal. It tests an unsupported imported value, **not** the real « Jambes » goal, which uses the `legs` key. Do not combine its totals or describe its isolated witness as public « Jambes ». The Glutes, Chest, Back and Shoulders fixtures use supported goal keys. The independent r234 follow-up uses `legs` in the same position.
