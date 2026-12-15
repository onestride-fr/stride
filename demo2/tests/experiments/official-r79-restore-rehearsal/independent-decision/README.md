# Rehearsal r79: independent release-decision checks

Synthetic, loopback-only Chromium tests on exact unpublished candidate 1.2.19 r79. Not a publication, not evidence about a named user, physical phone, connected restore/transport, or physiological progression. Public-destination checks directly from this executor timed out; use independently verified public bytes to establish the current baseline again before any release decision. r76 remains isolated and its six-file frozen manifest was rechecked without changes.

## Reproduce

Reconstruct r79 from the pinned layers and the exact six-file r76 fallback described in the parent directory. Use the archived r75 site as BASE, not Demo. Default Chromium shell path is relative to the project root; explicitly set STRIDE_CHROMIUM and CHROME_BIN when using another checkout. The tests block browser requests outside loopback and create disposable browser data.

```sh
node compact-matrix.cjs "$BASE" a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008 > r75-extended.json
node compact-matrix.cjs "$R79" 3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9 > r79-extended.json
node compare.cjs r75-extended.json r79-extended.json
node native-home-guard.cjs "$BASE" "$R79"
```

- Matrix 864 synthetic configurations and 2,160 slots per version: Débutant/Régulier, goal Équilibre/Musculation/Pectoraux, 2/3 weekly sessions, 25/35/45/60 minutes, available/not confirmed/unavailable equipment, fresh/started/active cycles, new/unknown resistance experience, normal readiness and a separate declared weekly activity. 72 changed configurations (84 slots), all with fresh plans and confirmed venue. 32 changed configurations at 25/35 minutes. No changed slot adds lifting sets, increases estimated duration or exceeds requested duration in this matrix.
- Équilibre/Musculation each account for 32 changes in 38 slots. Pectoraux accounts for 8 changes in 8 slots, only with the explicit new resistance-training choice, at 45/60 minutes, and never first slot. A confirmed guided incline station can substitute the horizontal free-weight station without replacing the day-A horizontal exercise. This is not the broad Haut du corps priority.
- True Accueil app button: a restricted fictional Débutant starts the fallback plan without applying the full-paired marker; eligible fictional Régulier starts the expected plan and writes the marker. Both preserve empty journal. The two concrete plans were bike/row/curl/leg/ham/hip/pal and bike/press/row/curl/leg/ham. The contrast is a guard test, not a medical assessment.
- Independent reproduction of archived suite: 288 Régulier configurations / 720 slots per version for upper/glute priorities; eight changes confined to confirmed, fresh Fessiers at 2 × 45/60 minutes. The first-day hip thrust stays; only the second day changes under the demonstrated conditions. No change for broad Haut du corps, three-day glute plans and started/active in that matrix. Program marker and prescription behavior do not follow from the general Régulier label alone.
- Replayed the archived seven-profile r75→r79→r75 Chromium gate successfully, including local manual export/import, refusal during active session, accurate cache bytes, offline and rollback. Also confirmed r79 experience choice from native UI persists locally; still not in connected backup. Not permission to publish anything.

```
f4c472c383cb827d8eb6fbb3c94bb438e5502f26ef45ea93c04d00663c6fb844  r75-extended.json
2fb7a4160a63d6efddfc17a142eef909bbb39b402183dc05eee37497877d7e25  r79-extended.json
08ea87de995e769160a47402ade0f2001163d88b523a265fd0e602733a44c64d  native-negative.json
3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9  index.html
1d4a65cc0ce376164919f8315670fcb9852d18c2ebbb1e1addf1c258d7ed736b  sw.js
2adfb0bfa2f6abbc3304f11f97a886c9f181984b348a4ec2479ec3b082c38d85  VERSION
f1a4700028a9e558ac38594e979adc945dbdb7af9c70d7efad9b354a1bb7468d  BUILD_REVISION
efbb37d09dce733b8066fca820b361f6560cc585f68c82d997550d3c5194102a  CHANGELOG.md
99700f7d8937bb5e713b16b8c7c110e7d524c006819af0af5289996c81fb0671  release-history.json
```
