# OneStride Démo r238 – long Full Body cold-start proof and missed-day guard

**Loopback experiment only. No deployment, no edits to main, Lab or Officielle, no real profile, backend or cost.** The branch only archives scripts and outputs. The original experiment is pinned at `c999ea0c8b76e2e3ca329b483050472f2209c36d` (its `reserve` mode). This follow-up retains its scope and CPU-light ordinary path; no advance/catch-up after interruptions and no new notice/dialog.

| Artifact | SHA256 |
| --- | --- |
| Public r238 byte-exact Pages HTML control (source `881ba2cb3bd20ff43bc7a9e39bec30152a099bce`) | `7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8` |
| Original reserve raw HTML | `31f9ca071861d1bec9426cdcfcc41462e7c9f086dd5c0f85ac1804491c28a444` |
| Original reserve Pages HTML | `707a2138906bf1dbd81ae5b544de4ec38e425b4241e4d7572588d71fa7812271` |
| Corrected raw HTML | `40c0d3aaa350670423936089fb489a9abe70957934e4dbe7d9fe5f125e172865` |
| Corrected Pages HTML | `aeb33eef7b683d602ceca0366a32f5bda3117b4e0435996eb94d30abc4f454dc` |
| Public r238 SW; unchanged in normal temporary builds | `13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739` |
| Test SW with distinct cache suffix | `dcd14bf1e9caf94aa02347927575a4308dca2d5cfed8d0ac427b87f35d55e2aa` |

## Counterexample and fix
Original reserve improves regional coverage over longer cycles, but after a scheduled Wednesday was missed, a 60-minute Friday B could allocate 16 rather than the uninterrupted reserve’s 14 working sets at that exact programme position. In two cases the existing stock next-slot volume was 15, so this also violates the product's stricter threshold even though there was no index advance and no higher repère dose. The exact two newly available sets were **isolated triceps**, because lower rolling load gave ordinary allocation more headroom. It is not evidence that the athlete physiologically needs to catch up.

Corrected build suppresses that one redundant accessory only when all prerequisites are known: eligible ongoing localhost reserve programme, exact 60-minute Full Body B, horizontal press already providing assistance work (at least two sets), prior complete comparable workout of the same programme and venue with a uniquely numbered slot and proper start/end on the same local date; a scheduled local calendar day strictly passed before the current scheduled day. A partial/off-programme entry in between makes the inference uncertain. Old, missing, inconsistent, future, crossed-midnight previous timestamps and undocumented schedule yield no suppression. The rule does not infer a gap when today is not a recorded planned weekday; fresh local date at actual launch wins if an old tab remained open across midnight. No auto move/advance, refill, dose increase, replacement, update of history, extension to isolation priorities, or alteration of recovery gates. Existing checked weekly budgets and equipment filters remain authoritative.

**Origin is not cycle state.** `strideQaColdFullBodyV1` is a synthetic provenance marker written when an untouched, eligible programme starts under this experiment. It binds its ID, original venue, explicit days and duration; it does not mark a session completed, select the current role, bypass recovery/restrictions or recreate a missing Journal. Calendar/inventory/gym/safety changes leave the marker intact but the strategy inactive. Returning to a matching eligible context can re-enable reserve for future unstarted slots only. A programme already started without the marker is not enrolled. The original persisted programme progression and current workout remain the authority; exact r238 rollback has no experimental engine and loads the still-present marker as inert metadata. If origin is missing, it does not infer it from existing programme history. No remote backup/sync was tested.

## Validation
- 168 fictitious trajectories per edition, 4,316 scheduled positions (8 or 12 weeks; 12 intentionally missed positions in the affected cohort). Control scope: 140 programmes/3,476 slots kept identical, including four pre-started/legacy controls. Within experimental scope: tested explicit calendar changes, inventory removal, alternate venue, declared contraindication and 12 real readiness-factor 0.5 inputs. Across these, 108 suspensions had exactly the same prescription as the unchanged engine evaluated on the *same* local history; no new out-of-time, material, preview/order or raw/effective cap issue was seen.
- Nominal long-cycle Full Body upper+lower coverage: 90→120/120 slots. With missed days: 86→108/108; cumulative working sets 1,446→1,432, same 108 completions by edition, no counted missed day. Immediately after each of 12 misses, every preserved repère dose is no higher than uninterrupted reserve and total work is no higher than **either** uninterrupted reserve or matching stock: all 6×45 min 12→12, all 6×60 min 15 or 18→14. This is coverage/volume observed in software, not muscle gains or real-athlete evidence.
- 16 chronology unit controls (Paris DST, previous workout crossing midnight, missing dates, duplicated Journal rows, absent schedule, foreign station, date in future, ambiguous intervening history, shifted day, tab midnight boundary). 32 real Chromium mobile-emulated workout closures across four histories and actual Parcours/Home: at the witness, a confirmed gap and newly confirmed date after midnight omit the isolation; one-day moved workout and missing prior start retain ordinary allocation. No extra confirmation.
- Exact Pages on true same-origin Chromium service worker r238 → corrected candidate → exact r238. Two genuine native scenarios: (1) stock session already active with a real confirmed 20 kg press set, elapsed warm-up and rest running, then upgrade and rollback; (2) untouched programme under stock, update to candidate, start eligible session, confirm same set/rest, then rollback. Offline served the expected cached HTML and executed the expected engine at each transition. Same snapshot of personal synthetic data, programme, workout, logs, loads and timer after transition and real Reprendre. In scenario 1 no origin marker was written; in scenario 2 owned marker persisted but stock cannot execute it. No hardware phone, human trials, public update, backup/sync or production evidence.

## Replay
From pinned r238 raw, create throwaway stage folders. Do not copy with hardlinks: the build writes several staged files. Commands below run from a directory holding these archived scripts and a pinned source checkout with its `demo2` and `ops`:
```sh
cp -a demo2 STOCK
cp -a demo2 ORIGINAL
cp -a demo2 FIX
node ../stagger-probe.cjs demo2/index.html reserve.raw reserve
cp reserve.raw ORIGINAL/index.html
node gap-patch.cjs reserve.raw FIX/index.html
for d in STOCK ORIGINAL FIX; do
  python3 ops/build-stride-demo-catalogue.py "$d"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$d/sw.js"
done
TZ=Europe/Paris node longitudinal.cjs STOCK/index.html STOCK > stock.json
TZ=Europe/Paris node longitudinal.cjs ORIGINAL/index.html ORIGINAL --prototype > original.json
TZ=Europe/Paris node longitudinal.cjs FIX/index.html FIX --no-catchup > fixed.json
node compare-long.cjs stock.json original.json
node compare-long.cjs stock.json fixed.json --no-catchup
TZ=Europe/Paris node gap-unit.cjs FIX/index.html
STRIDE_CHROMIUM=/path/to/chromium node gap-native.cjs FIX gap-cases.json
cp -a FIX PWA
sed -i "s/\(const C='[^']*\)'/\1-qa-cold-fullbody-local'/" PWA/sw.js
python3 pwa-strength.py STOCK PWA /path/to/chromium
```
The date guard is separate from the optional, consented leg-curl prototype. Do not combine without fresh integration proof or remove the hostname guard. Recommendation: eligible for another isolated integration check; do not activate or deploy based on this archive.
