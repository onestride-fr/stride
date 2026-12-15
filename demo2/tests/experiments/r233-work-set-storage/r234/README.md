# r234 portable gate: classic sequencing and auxiliary storage

Exact Demo 1.0.181 r234 public HTML fixture (source commit 41f07c974e79a4390f2eaf5b7d8feda709ddaea7), independently compared to the downloaded public copy: 4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db. Local candidate f8c8452921e4146024d8388c4aa938c548a3e2488a940d2e9bd5f04e598a68a9. Modules follow the released packs, with the held-in-common r233 runtime fixtures carried where unchanged. Only the candidate HTML is altered by draft.cjs, in a disposable local folder. Browser simulation at 390 × 844, all remote requests denied, service-worker registration stubbed. All test records fictional. Nothing deployed.

## Seven classical scenarios that matched on all recorded state

1. Upper-body: first set, normal rest, last exercise/set, no premature Journal finalization.
2. Lower-body: the same path for leg press and leg curl.
3. Stop via native control after a successful set, persist a partial workout, reload, resume via native action, keep exactly the one successful set.
4. Passer → abandonner on the first exercise: skip recorded, next exercise selected, no phantom set.
5. Native timed activity button for bicycle: exercise timer started, simulated clock aged to represent its completion, normal log saved, next exercise selected. Not a real-time test.
6. Pain entered through ordinary exercise form: partial log persisted, exercise excluded, session interrupted.
7. Mid-session movement restriction: validation transitions to partial state and stores no unauthorized set.

The test phase advances simulated ordinary recovery by calling the existing rest-completion handler, without modifying prescription code. Baseline/candidate recorded state for these seven scenarios deep-compared exactly, not only scenario status labels.

## Storage guards

- Exact r234 reproduces the original defect on the native button: primary write injected to fail → UI advances to rest though no series saved; reload loses the unsaved line, but independent equipment queue had persisted the observation. The candidate holds input 27.5 kg/9 reps on failure, does not render rest or queue observations. On retry after removing the fault, clicking the same button twice stores one series only, which survives reload; next set progresses normally.
- Three candidate-only native faults: failed inventory-key write does not create an equipment-queue observation; failed queue-key write restores the previous memory queue and does not fabricate a persisted observation; failed legacy mirror write does not undo the committed updated canonical profile. All three keep the completed set, real rest, copied seat settings and untouched fictional sibling profile; all survive reload with one saved set, no misleading series error.
- If the canonical write fails, no secondary writes occur. If it succeeds, optional legacy mirror, gym/queue observations and backup wakeups cannot turn its outcome into a false unsaved-series result. No change to timed, pain, skip or finalization handlers. Their normal paths are regression checks, not protections against limited storage on their own writes. The browser test doesn't exercise remote transport or a full phone.

    node draft.cjs "$BASE/index.html" --emit-index > "$CANDIDATE/index.html"
    node primary-button.cjs "$BASE" base 4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db
    node primary-button.cjs "$CANDIDATE" candidate f8c8452921e4146024d8388c4aa938c548a3e2488a940d2e9bd5f04e598a68a9
    node classic-gate.cjs "$BASE" r234-base 4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db > base.json
    node classic-gate.cjs "$CANDIDATE" candidate f8c8452921e4146024d8388c4aa938c548a3e2488a940d2e9bd5f04e598a68a9 > candidate.json
    node compare.cjs base.json candidate.json

Do not publish from this branch. Real iOS/Android, full connected synchronization, physical storage exhaustion, and timed/pain/finalization writes under quota are not verified.
