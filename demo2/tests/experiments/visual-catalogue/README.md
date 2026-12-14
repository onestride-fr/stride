# Experimental Coach catalogue gate: artwork eligibility
December 14, 2026. **No publication and no new exercises activated.** Existing
release map and current programmes are not modified. This branch is confined to
tests excluded from Pages. The currently approved visual-only release pathway
for the Official is separate and does not authorize a Coach 2.0 transfer.

## Intended rule
For a future exercise require sports and equipment eligibility and an approved
image revision for the exact exercise and exact avatar that is being shipped
with the exact edition/build. Reject unknown avatar, stale expected revision,
wrong exercise asset, missing angle/frame, invalid or unlisted in the release
manifest, or a candidate conflicting with a legacy exercise ID. No runtime Lab
fetch. Treat existing exercises as legacy: no blanket filter, no automatic
changes to active or historical sessions. An ordinary equivalent may use the
existing selector only if independently compatible; no substitution is activated.

This is a research gate for the Démo, deliberately deny-new on other editions.
It does not attest or replace the separate per-avatar production criterion of
100% human-reviewed current figures. Content and revision mappings must be
pinned and approved for a concrete real release. Asset inspection verifies local
WebP structure, dimensions and SHA-256; it does not assess movement mechanics,
the character, or a full image decode. The local fixture understands the 20
avatar identities in the actual public r217 app. Five public images from
Lab 1.92.249 are copied byte for byte as test assets, not an activation manifest.

## Replay
- Run node visual-gate.test.cjs: 600 mode/avatar/movement/eligibility decisions,
  plus wrong path, expired revision, missing second angle, approval absent,
  edition mismatch or unreadable asset. History test is a boundary contract only.
- Public probe: locally copy the five public Lab future-viren-EXERCISE-r2.webp
  files into fixture/exercise-avatar-assets/emerald-h/ as EXERCISE-r2.webp; also
  copy the public index from the pinned Démo r217. Run
  node public-asset-probe.cjs FIXTURE INDEX. Five pinned byte digests, actual
  palette keys, 20 distinct IDs and 300 fixture decisions; none is a real
  application activation or user test. Avoid adding fixture images, hashes of
  private data, or DB accesses to a shipping build. Next: exercise the native
  preview/start/replacement entry points under a synthetic catalogue fixture.
