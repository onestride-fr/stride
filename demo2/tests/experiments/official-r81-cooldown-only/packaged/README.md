# Officielle: local cooldown-only release rehearsal (never published)

Local version 1.2.22 r82 is provisional. No draft/push in the Official repository, no Pages execution and no main-branch change. This is **only** the optional cooldown, on exact Official 1.2.21 r81 (b6f2c2d7b9e8cc79a61653bc2f8d8fc8ad563b6f). Coach programming/eligibility, equipment and your programme unchanged. The old Coach Salle r79 bundle remains a separate blocked work item.

## Verified gate

The staged r81 public HTML, SW, release metadata, stock Coach, connected entry, r80 and r81 approved-art manifest and active renderer JS match their pins. For the complete exercise-art stage, all 492 WebP (393 + 99) were materialized from immutable public source 8f3cca0be5144f4168528cf62a0d287afab54470 with sparse checkout limited to filenames in the two published manifests; verified every SHA-256 before copying. The normal builder refuses an incomplete art stage. A `--test-partial-art` flag is for the earlier browser fixture only, not release packaging. Browser/cache proof was then repeated on the complete exercise-art copy without that flag. This is the complete approved exercise-art set, with exact shell precache resources; it is not a request for every optional public asset endpoint.

Only six paths changed; **543 other fixture paths are byte-identical**. No illustration, Yoga/cooldown timer semantics, codec, renderer, stock Coach or PWA changes. In `sw.js` only the shell cache identifier changes, not the media cache key, whitelist or fetch logic.

| File | Rehearsal SHA-256 |
| --- | --- |
| BUILD_REVISION | 64590abcd3765bdc318420d188619a9819f89d9a2394c4b6b43dfb2fc097c4fe |
| CHANGELOG.md | 3c23df73cc5d8c6d562f53755e7a94e5f68a9e49c16a15219981c667c3e6f98f |
| VERSION | 552d1b0bcdbecc5cc39f8b9d98564f34edfaefeda6478e91eb54176935bde53a |
| index.html | 097285b0e6231cc786e6dc6b6a211815927e369b3f06090284a64cc21a478c5e |
| release-history.json | 27fbc84997b8665cea456ed481be7732fda640bc1c073a17d042b29c7ecdec6a |
| sw.js | 2b77c3f61e177266d59266fcceffb09dc85ae19b494d2b8512e3e0c17c38c04e |

Rollback r81 preserved: public HTML 458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9, SW a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3, plus complete versioned files and both media packs. Metadata/SWs checked in the result. Browser ran at 390 × 844, network restricted to the loopback test, isolated fictional profiles. Real SW registered and waited for cache bytes on both sides; old shell evicted, then new evicted when returning after reconnection. While offline, an already opened workout survives unchanged, real `Passer cette phase` + session close persists once, and two pinned exercise-art samples (one per pack) remain readable through the same independent media cache. Return to copied r81 keeps that Journal row, the progress and separate profile. No true iPhone/Android test, real account or connected sync.

The packaged HTML also repeats native controls: holds 46 s of the optional phase in Journal, stops incomplete work from completing, cancel remains cancelled, safety remains partial/restriction. Journal late catch-up #2 retains three earlier sets, reopens and adds the only remaining set, no duplicate program increment (3/16), older/later rows unchanged.

## Reproduce

Use the exact authorized Official r81 build or isolate the same public shell resources and manifests. If shell resources were downloaded only, extract the 492 exact approved image files by `art-materialize.cjs R81_FIXTURE list > paths`, then use a **public** sparse, blob-filtered Git checkout pinned to 8f3cca0be5144f4168528cf62a0d287afab54470; feed the paths to Git sparse-checkout --no-cone --stdin. Run `node art-materialize.cjs R81_FIXTURE copy CHECKOUT`; it verifies current exact hashes before copying and refuses edits. Keep the fully verified rollback as a separate read-only root. No code or asset files are copied to a live user folder.

    node package.cjs EXACT_R81 NEW_LOCAL_BUILD > pins.json
    CHROME_BIN=/absolute/headless-chromium node cache-rehearsal.cjs EXACT_R81 NEW_LOCAL_BUILD pins.json
    EXPECT_BASELINE=1 CHROME_BIN=/absolute/headless-chromium node packaged-native.cjs EXACT_R81
    CHROME_BIN=/absolute/headless-chromium node packaged-native.cjs NEW_LOCAL_BUILD 097285b0e6231cc786e6dc6b6a211815927e369b3f06090284a64cc21a478c5e
    CHROME_BIN=/absolute/headless-chromium node ../journal-native.cjs NEW_LOCAL_BUILD candidate 097285b0e6231cc786e6dc6b6a211815927e369b3f06090284a64cc21a478c5e

## Possible decision and return mechanism, not executed

For a separately authorized publication, first recheck public HEAD/pins and no already-assigned 1.2.22/r82. If unchanged, stage the narrow package step after the existing Official r75, r80 and r81 build/hash/approved-art gates, without weakening them. Verify against the six proposed checksums and verify every other generated file matches the exact Official art input. Deploy only the resulting Official artifact using its existing Pages workflow. The act of changing that workflow on main is a deployment operation: do not exercise it before explicit approval. If another approved art release arrives first, restage onto that exact release and repeat upgrade/rollback rather than discarding it. To revert, restore the pinned previous Official deployment steps/artifact including r81 art, compare its exact public bytes and shell key, then verify as in the actual loopback rollback. Never use old r75/r76 as prod rollback for this art-preserving release.

Real-device acceptance after any authorized deployment: in a completed training session, use « Passer cette phase » in the cooldown then validate the usual bilan; check « Terminée » and the real elapsed cooldown noted in Journal. A session with unfinished main work must still be partial. New programme construction, progression prescriptions and advanced Coach features are outside this micro-release. No request for an authorization in this archived build.
