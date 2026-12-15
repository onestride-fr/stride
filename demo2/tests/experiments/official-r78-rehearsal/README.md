# Official r78, isolated rehearsal only

This experiment is built and reviewed in a disposable copy. It is not approval to publish or modify the Official repository, shared backend, default branches, real accounts, or Demo. On the tested candidate only the six files in the manifest differ from the r77 rehearsal. The connected/account bundles and assets are byte-identical.

## Reproduce

1. Reconstruct the frozen r77 rehearsal using `coach/official-day-series` at `2aa8f83505543aa0bcfa2399de981cf2385d5326` and the earlier cooldown transplant `9f3027920b9668b9608850fa2f39cb51520eab9e`. Verify r77 HTML SHA `956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc`.
2. Run `salle-pec-machine-r77/stage.cjs` from `ced7ee7421c05d134e9660420444b67ff6753a9e` with that input and a new `p/candidate/index.html`.
3. Run `salle-pec-experience-r77/stage.cjs` from `0685739e1ceb7aa3772900f5d9543f6f2bcb7495` on stage 2 into a new `e/candidate/index.html` (SHA `a9a7b61a5ed663b1b1b0f0b254eeae8f0f7b4333bb3a4b3072c2acd8562fe29d`).
4. Copy the full r77 rehearsal into a new `rehearsal-r78` directory. Run this directory’s `node stage-glute.cjs /absolute/e/candidate/index.html /absolute/rehearsal-r78/index.html` on that copy only. Before packaging HTML SHA is `fe52bdcc1ddad39aefb58826e2ee1d4523c8c863309128f8f59c577de5a3af3d`.
5. Run `python rehearsal-pack.py /absolute/rehearsal-r78`. Check the hashes below, and recheck all six files of both archived fallbacks. Do not copy any result to a live checkout.

## Gates

- Chest and glutes have disjoint primary goals and independent eligible markers; the common launch persistence list includes both.
- Chest variation is conditional on explicit objectively neutral local experience declaration (beginning or returning), eligible pectorals plan and confirmed equipment. No inference from other sports.
- Glute alternate-day variation needs a confirmed leg press/Hack/Belt in B and fully recorded first-day Hip Thrust. A short/incomplete or painful A does not activate the change. No increase to set count, rest, estimate or load.
- Explicit experience is kept in local device/manual export only. The existing connected snapshot/restore codec drops it even when full backup is enabled; full backup can retain markers but chest does not assume consent. Same codec drops series preference. No storage-service change.

## Cumulative verification

- Both baseline six-file manifests passed again.
- Chromium: 18 glute scenarios, 36 starts identical to preview; 6 alternate prescriptions and 12 controls. Fixture histories, settings and identity preserved.
- Chromium: experience positive and negative default/decline, local save/reopen, device-profile isolation, disabled while active, hidden for minors, recovery from storage error, manual export/import, malformed value rejection, explicit reset. No remote connected I/O.
- Connected codec minimal/full exercised on original bundle with fictional profiles, no remote access.
- Cumulative Chromium matrix vs exact r77: 192 configurations / 480 preview slots. Eight intended chest changes, no change to any first slot, no extra series or estimated time. This matrix omitted confirmed alternate squat hardware and did not add changes on the glute controls; the separate 18-case glute real-start suite covered confirmed alternate hardware.
- Active workout survives local Chromium r77 → r78 cache update, offline reopen and rollback r78 → r77; keeps program, workout/rest and logs, settings and history; no runtime exceptions.
- No physical Android/iPhone or deployment test.

## r77 six hashes
```
956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc  index.html
f83d1bdf5f78c531c9245ffccf0a4737ed12ba871d7ce0458baa27c3658a7f1e  sw.js
def65f6e126b8289916c66a36d8532fe268897e174531b44e2b3fb1b0022865b  VERSION
0c4a478d95f08aba74620f926eec82cf59db82046d54fa58c88e7c17aece0592  BUILD_REVISION
93572927728f65ba68b813c5959e74b0027ba9bf17786a96b4dc590c68fee15a  CHANGELOG.md
c2abf396c64f22f63f992cdaa372d83a67468fd12a4fdda7266a675973bee01c  release-history.json
```
## r78 six hashes
```
0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276  index.html
393e95a18488669143f81a5d2c6919287e93c7729fbb26cf37d27a6c3b29a163  sw.js
1046822942b68dbf8a31e81e25f587c411ec42cfa7b13498b2df79723e8b248a  VERSION
ed4326e201c8a865e0dc3e4310865528cc19b394f755e6ed116457829c97b8fe  BUILD_REVISION
d058ad0b7eb51c531b22e2d69fa22e359a3dbf850259d82fe5e70452eac04d10  CHANGELOG.md
4ef0747c5563026992721c27238c99183312e1fd33ecb4cf8d33d9f29cbd168f  release-history.json
```
