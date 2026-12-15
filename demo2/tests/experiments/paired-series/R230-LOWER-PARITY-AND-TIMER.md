# r230: native optional biset, lower layouts and real timer

This prototype still runs only on localhost under the synthetic pair fixture. The public Demo and Official are not changed.

## Base
- Demo 1.0.177 r230, Coach 0.3.124. Sample reconstructed using the released source and the Pages catalogue build, verified by comparison to public artifacts. Main witness `85496c51a65eedbce77f5ab6059232398f300839` (includes a later Lab-only update).
- Published HTML SHA256 `ecf1edec6db66cc0bc1adf24b6138649b4eaf667bf39e10b58b353e2cb7c2cbc`, built SW SHA256 `1bbdeca45e3acbaeb0fe0532c9d1b318a222369a2a7e597bd90238e6fff5e051`.
- Stage the exact published assets and built SW; follow the local fixture instructions in R229-RUNTIME-VALIDATION.md except that the r230 source needs its built SW rather than the repository's raw SW.

## What was proven
- The browser ran four paired comparisons (normal path versus prototype exposed, never selected). Exercise IDs, order, reps, sets, rest and original prescription matched across preview and launch. The records before launch were untouched and the active workout remained classic.
  - Glutes, Lower A, 60 min: bike, hip, kick, abduct, ham, calf.
  - Glutes with muscle as secondary, Lower B, 75 min: bike, hip, abduct, leg, legext, adduct, ham, calf, dead.
  - General muscle, Lower B, 30 min: bike, leg, legext, ham.
  - General muscle, Lower B, 60 min: bike, leg, legext, ham, hip, calf.
- In a separate synthetic workout, the native transition timer was paused and persisted through a browser navigation/reload. The next movement stayed paused. After resume, its roughly 30-second duration was allowed to elapse on the real browser clock with no clock jumps during the timer case. The view auto-advanced to the row only after the remaining deadline; no additional series was written during the transition.
- Existing browser cases reran, including real Parcours opt-in to a completed 7-movement workout with 19 journal entries (6 paired), the substitute path with 18 entries, eight classic fallbacks, offline reload, concurrent tabs, and five emulated viewports.
- Five existing Node files yielded eight passing test runner results. Browser report SHA256 `acd60698efbd7787e2208a5ebe8a64c9800ee37168d76340e581404e1223a982`.

No real phone, real-data profile, remote synchronization, second exercise pair, rollout, or production-readiness claim.
