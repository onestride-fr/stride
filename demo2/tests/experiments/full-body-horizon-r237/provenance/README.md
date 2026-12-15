# Full Body B: provenance and defer the expensive decision (r237 loopback only)

**Not deployed.** This archive changes no application file on its branch. The transformer creates a separate temporary HTML from pinned r237 raw `13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e`; hardened raw is `b0f591cb8f72d784f27fcdfaeb5974195146c698d74c018adb07ac9a6ed1b922`, hardened Pages HTML is `f2461ffb41028bae58d67bb82a062c2cb88229e75a0707b592a6070a941cb8a4`. Stock Pages HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`; previous experiment `4c816decb9593c9150c97bc82cafd96b17dcb832d77c6a951dd01c2e085361af`. Built SW for all three `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`. Never remove guard as part of this archive.

## Changes
- Both recent source workouts must have recorded completion and a unique original and final seated leg curl; exact gym on original workout, closure and every validated set; three strictly numbered sets, positive reps, dates in range. Vetoes inbound/outbound station replacements, unknown status, relevant unavailability, narrowing of evidence, ambiguous events and cross-venue resumes. Existing comparable dose/effort/credits policy still applies. Incomplete legacy evidence is not inferred, repaired or upgraded; the ordinary programme remains accessible.
- New original gym metadata is recorded on future eligible ordinary/opt-in local sessions only (no rewrites or migration). Supplemental and partial-advance workouts do not receive this metadata. Resuming an already-active workout never recalculates.
- Parcours preview displays regular exercises, with a conditional note only for an initially eligible case. It does not show the swap as decided. The read-only 3×3 pair forecast runs only at explicit Home launch and is independently rerun when accepting the existing adapted-session options. No result or history is cached across reads. Nothing happens if newly unsafe or no longer admissible; stale acceptance cannot write an active workout.
- Unchanged 45-minute budget; positive case 30→31 min estimates, stock isolated triceps swapped for exact familiar 3×10–15, 90 s, 9 min leg curl. Same remaining doses and sets, same absolute muscle guard. Separate recovery does not advance, as before.

## Reproduced results
Chromium 143 on loopback with Paris timezone/mobile viewport and CPU ×4, ordinary stock, original prototype and hardened candidate; comparable first case, 20 timed reads each, synthetic frozen clock, timings only describe this machine:

| Build | p50 / p95 | Recursive dry forecasts per 20 reads |
|---|---:|---:|
| Stock | 9.1 / 14.8 ms | 0 |
| Original prototype | 71.3 / 174.8 ms | 360 |
| Hardened | 8.5 / 16.6 ms | 0 |

Legacy negative case also did zero forecasts on all 20 reads and on explicit launch (timings 13.8/41 ms in its distinct run). Positive real click before consensus performs 18 projections; consent reruns against fresh current inputs, intentionally not measured as a read. No general speed guarantee. Two native positive scenarios completed: accepted/resumed and journaled ten lines, progress 7→8, next anchors intact; independent recovery one log and progress stayed 7. Both have original/current route choices verified and real pinned Service Worker. Four distinct post-preview/prior-consent changes (restriction/profile state, venue inventory, raw provenance, one-day calendar change) prevented starting or writing. Fourteen separate provenance controls completed the standard session (index 7→8) with no optional confirmation, including the legacy case; all observed only future journal closure contains explicit origin metadata. No new required prompt for these users.

Independent rolling replay with actual allocation after appending the modeled workout: six stock/candidate pairs winter/Paris summer-time crossing × first next workout nominal/early/late; hashes of seven incoming Journal records identical, 18/18 later planned exercises and doses identical despite different credit counts. Third following workout after DST 1 April 19:00 Paris/17:00 UTC. No real device, physical outcome or remote sync was tested, and no deployment is implied.

## Replay
Follow the parent archive’s `RAW-PAGES.md` commands to generate `control`, `original`, and `hardened` copies. For the third, run `node provenance/hard-candidate.cjs <exact raw demo2/index.html> <temporary copy>/index.html` in place of previous transformer and still use the real local Demo Pages step. All harness paths below relative to this directory:

```sh
export STRIDE_CHROMIUM=/path/to/chromium
node hard-native.cjs CONTROL stock.json 4
node hard-native.cjs ORIGINAL positive.json 4
node hard-native.cjs HARDENED positive.json 4
node hard-native.cjs HARDENED provenance.json 4
node hard-native.cjs HARDENED stale.json
# repeat each with neither, or exactly one of --earlier and --later,
# both with and without --dst; compare rows[1:] in each control/candidate pair
TZ=Europe/Paris node hard-rolling.cjs CONTROL/index.html CONTROL baseline --dst --earlier
TZ=Europe/Paris node hard-rolling.cjs HARDENED/index.html HARDENED candidate --dst --earlier
```
