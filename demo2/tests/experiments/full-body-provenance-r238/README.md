# Coach Salle Full Body B: hardened option on exact Demo r238

**Branch-only archive; no publication, app, Lab, production, real profiles or remote service edits.** First-party loopback guard inherited without widening. The branch does not contain a modified application entry point, only a pinned transformer and test harnesses.

r238 source commit `881ba2cb3bd20ff43bc7a9e39bec30152a099bce`, Demo 1.0.185. The normalized Pages source and public response compared byte for byte. Original provenance policy archive: `4cfce1d9e841d88b3158a41320a618741d2f3168`, under `demo2/tests/experiments/full-body-horizon-r237/provenance`.

| Artifact | SHA256 |
| --- | --- |
| r238 raw index | `318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2` |
| candidate raw index | `1a03fa90f2345f0b0ad61a3da57adc5d722ac03394a1c50caa3500b63d28eb95` |
| r238 Pages HTML, equals published bytes | `7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8` |
| candidate Pages HTML | `1f728c5f6034266921d6771f041d1b18826e7233133b99afa31dcce307e1f7d8` |
| r238 Pages worker, equals published bytes | `13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739` |
| candidate Pages worker, isolated cache suffix only | `73f0285a830f9ce2ec8477112d6fadb323b98d86dd4d3be09bfbbf0f8b4b74e3` |

## Candidate changes, beyond rebasing
- The pending offer keeps the **normal** preview intact and never runs the dry projections on that read. On explicit native launch, the programme checks the proposed alternative and its future doses. Write occurs only after a separately confirmed launch. No speculative plan is stored.
- The previous experiment’s “Faire cette séance telle quelle” was ambiguous because it now refers to a different plan from the preview. The new dialogue offers **Remplacer par le leg curl assis** or **Garder la séance prévue**, plus independent recovery and Close. The normal refusal no longer sends the person to the same dialogue indefinitely: it starts the original plan. Either choice is validated against fresh state and the stamp binds the original and alternative prescriptions. Generic r238 advice keeps its original controls and stamp format.
- Confirmed rolling volume is explicitly incompatible with an offer. The r238 diagnostic independently requires an invalid plan and a four-day Force upper phase, whereas this pilot requires a valid four-exercise three-day balanced B plan. Neither the candidate offer nor this diagnostic recheck writes an active workout, Journal or programme. Accepting a permitted exercise or recovery does, as expected.
- Original gym/series provenance, raw/effective budgets, projected roles, fatigue/restriction/venue gates and no active/historic modification remain. Exercising old history never infers missing origins.

## Verified
- Four native Chromium (mobile emulation) choices on the actual staged Pages artifact: accepted (seated leg curl, 10 journal lines, slot 7→8, existing workout resumes unchanged), declined (stock isolated triceps and all doses, ten lines, slot 7→8), independent recovery (one line, slot stays 7), closed (no workout or record). Same prior records, explicit 45-minute case, estimated 30→31 min with substitution. Eligible preview: zero projections across 20 reads; launch executes 18 before presenting the choice and acceptance recomputes.
- Same 45-minute incoming history; switching current available minutes to 30/40/50/60 produced usable ordinary workouts without the offer or projections. Four changes after the proposal (inventory, restrictions, historical provenance, calendar) deny stale consent without writing. Fourteen invalid/ambiguous provenance fixtures follow the normal workout.
- Nine separate r238 Force volume UI scenarios per edition; results deep-equal on stock and candidate, including recheck `launchReadOnly:true`, +20 vs +21 min and distinguishing health, fatigue, absent stations and tiny budgets. No volume copy or recheck button on the ordinary valid offer. Independent rolling fixture: six matched stock/candidate date pairs (standard/first upcoming day moved earlier/later in Paris winter and DST) have identical incoming record hashes and all 18 future exercise lists and doses match.
- Real same-origin service worker r238 → candidate → exact r238; controller reload, previous cache evicted, cache and fetched HTML equal the correct published/staged bytes, candidate code absent after rollback, synthetic storage unchanged. Independent Playwright offline round-trip with a real workout started in the stock UI, then network disabled following each worker activation: exact expected executable in both offline navigations, unchanged entire fictitious profile selector/programme/Journal/active snapshots. In a failed harness iteration a global `caches.match` saw older content during pending requests; after checking the exact active worker cache and triggering actual offline navigation the correct executable loaded. On the recorded run only the active core cache and both intended media caches remained. No physical phone; the candidate has never been live or used with real accounts.

## Reproduction
Use an untouched r238 archive in a temporary directory. No write to the source repository tree:

```sh
cp -a demo2 CONTROL
cp -a demo2 HARDENED
node r238-stager.cjs demo2/index.html HARDENED/index.html
for d in CONTROL HARDENED; do
  python3 ops/build-stride-demo-catalogue.py "$d"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$d/sw.js"
done
sed -i "s/\(const C='[^']*\)'/\1-qa-optional-curl-local'/" HARDENED/sw.js
export STRIDE_CHROMIUM=/path/to/chromium
node r238-native.cjs HARDENED r238-choices.json 4
node r238-native.cjs HARDENED r238-budget.json
node r238-native.cjs HARDENED stale.json
node r238-native.cjs HARDENED provenance.json
node r238-sw-round-trip.cjs CONTROL HARDENED
python3 r238-sw-round-trip.py CONTROL HARDENED "$STRIDE_CHROMIUM"
node volume-native-r238.cjs CONTROL volume.json
node volume-native-r238.cjs HARDENED volume.json
TZ=Europe/Paris node r238-rolling.cjs CONTROL/index.html CONTROL baseline --dst --earlier
TZ=Europe/Paris node r238-rolling.cjs HARDENED/index.html HARDENED candidate --dst --earlier
```
For rolling proof repeat both commands without flags and with calendar variants (--earlier, --later, neither, cross with --dst). Compare volume harness `results` across both artefacts, excluding version/cache fields. Volume replay derives from `b0dfb1f7b2f695b1ba3fef296d39368254bd3e33`. Rollback proof is not authorization to release.
