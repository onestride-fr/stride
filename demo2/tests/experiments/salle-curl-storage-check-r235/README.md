# Independent curl resume compatibility: storage, local backups and catalogue sync

Proof-only branch. No source-edition or production change, real profile, connected account, external requests or publication. Native test served exclusively over loopback in disposable Chromium, using fictitious workouts created by actual preview, launch, timer, set and feedback buttons. Core migrations/cloud transport are executed independently with local stubs; these are not connected backup results.

## Exact staged inputs

- Public Démo r235 / 1.0.182 source anchor `8f3cca0be5144f4168528cf62a0d287afab54470`, delivered HTML SHA-256 `e40da322b9cc5e18d76fac793523c4ecf4ceff761e4b6f432764113eeea41a68`; actual published layout/resources as copied before the separate art build.
- Stage the untouched curl projection from `db2d80f6c7e8e41321e4f68f38f277e06bd08970`, updating only the input exact SHA in its experimental emitter to the verified r235 SHA. Result: `2416f3872b66a29a43d9605a406624e00e21e9e67f79018e901117607bebb123`.
- Stage the untouched resume guard from `3153538030d40a10693854e6d047d5dd090a253c`, updating only its expected staged-input hash to the value just above. Result: `0d8f80e8669206b8825f932d1599279adde0d5858ee93773c13b5ed939529850`. Keep the original r235 JS dependencies. This is intentionally not the public release.
- Engine/storage module probes also executed on the local r236 art-only publication snapshot. Its HTML SHA-256 is `316746d85371d7402c496e94766d5f23858485e3d2ee6134058dd3ab9939643f`. Both backup pilot JS files identical byte-for-byte across the two snapshots. No native replay claim on r236.

## Native paths: pass

Four 8-workout tracks (32 planned native preview/launch slots), restoring after a real 17 kg lying set on the fourth workout. App entry point resumed through the native Parcours button, not by manufacturing an active record.
1. Local whole single-profile file export and import preserve the original marker, 17 kg validated set and original venue. At a new gym where lying is presumed but seated confirmed, native reprise explicitly adapts to seated and offers default 0.
2. All-profile backup imports a second profile rather than overwriting/switching current implicitly. Selecting the added fictitious profile yields identical marker preservation and 0 default at the confirmed seated substitute.
3. Exercising exact inventory `syncGyms()` with a synthetic fetch response updates only gym/catalogue status. No actual RPC occurs. Three catalogue read routes consumed; personal history and marker are byte-equivalent, source is persisted, and takeover uses confirmed seated default 0.
4. Adding to a separate synthetic receiver from a locally exported active same-exercise reprise preserves both original variant marker and destination-only reset bit, completed 17 kg survives, and new venue field remains 0. The source fixture remains unchanged. This does not claim two connected devices.

## Exact migration and dormant backup pilot: a distinct failure

Legacy namespace migration copies raw workout/current checkpoint and profile bytes, preserves existing current-key data, is idempotent and restores old-key operation after a simulated quota failure. Active reset and historical marker survive. This was tested using the exact storage function in a synthetic Storage map, independently of native file import.

Normal Demo HTML in both snapshots loads **none** of the shipped `backup-core/google/ui/preview` pilot scripts. The public Demo inventory sync is not the personal cloud backup. The shipped dormant pilot was separately tested offline using the exact code:
- Snapshot, mock outgoing write, restore and parked draft retain 17 kg but remove both provenance and reset bits. Historic entries also lose originalPrescription and closureKind in this pilot format.
- Restore leaves active null as expected. Running the exact pilot Reprendre action using synthetic selected venue and mocked compatible equipment enters train directly. In the counterexample the destination merely presumes lying curl; the active workout still identifies the origin, the read-only load-prefill function returns **17**, and the confirmation mentions neither venue nor equipment nor charge. This explicitly rules out "safe drop" for that dormant route.
- Before enabling personal cloud backup with the variation: carry strictly allowlisted marker/reset and historical reprise fields in the snapshot (respect size and privacy), route cross-venue draft through the same confirmed-station/rebudget/checkpoint rules, or preserve draft and reject cross-venue without reusing the 17. Do not solve by guessing from the exercise label or by leaving a hidden route override. The current native local/gym paths do not exercise this dormant pilot.

## Reproduce

```sh
node offline.cjs /path/to/exact-r235-or-r236-demo
STRIDE_CHROMIUM=/path/to/headless-shell STRIDE_CASES='[{"minutes":60,"startDrift":15,"move":"presumed","backup":"single","expectChange":true,"expectMove":"ham","expectLoad":0}]' node browser.cjs /path/to/guarded-r235-copy
```

All native case configs and selected witnesses are in evidence.json. Neither a real phone nor connected synchronization was exercised; the pilot finding is a mock-user checkpoint, not a bug triggered on a real cloud account.
