# Salle Niveaux 3 — do not transfer the movement cue to a substitute
Local source commit 9a5cdf517916d8c647d85684d52a98d48cb25abd.
Apply after c784a38d and 376930b, based on source 9aae4f6. This archive changes no running application and contains only synthetic data. Never copy a patch to main without the grouped release decision.

Scope: remove the previous movement's flag solely in strideReplacementDose. Delete the
specific cue text only if flagged and exactly the original exercise's generated
text, including the previous generic c784 wording. Maintain any non-cue text (RPE,
recovery, etc.), the existing Force-bound replacement/reset, the rest and rep
rules, and the original logged series/prescription. Do not recalculate another
exercise's familiarity or change active state until the user actually replaces
a movement. Identity for guidance is exercise key + recorded gym; not the make,
model or physical unit of a machine. Resuming the same key is not a substitution
and is not changed here.

Replay:
1. Prepare exact source 9aae4f6, apply the initial archive patch and the movement-guide patch, then locally build its Demo using ops/build-stride-demo-catalogue.py. Save its generated index.html as the control.
2. Apply this last patch on a separate local source copy; run `node demo2/tests/coach-salle-replacement-guidance.cjs`. Build the Demo of that copy with the same build utility (site/demo2).
3. `python replacement-native.py <site root> <Chromium executable> <control HTML> control`, then replace the last arguments with `<candidate HTML> fixed`.

Chromium Playwright on synthetic data, external requests denied. Guide visibly
leaked from Row to Low Row before the fix, in both Passer → Remplacer after a
real 37 kg×9 validated set and Home Terminer → Journal → Reprendre in another
gym where Row was marked absent. After the fix both substitutions preserve that
real synthetic logged set and original prescription, don't prefill 37 kg,
remain 2×8–12 / 90 seconds / 6 planned minutes, and show no original cue. Unit
checks retain unflagged messages, recovery/RPE, and Force fallback. Same-format,
history/side, progression and Force smoke tests also passed. No Safari, service
worker update or physical workout tested in this patch.
