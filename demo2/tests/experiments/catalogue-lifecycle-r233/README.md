# Catalogue in use, and guard against unsafe exercise variation

Read-only comparative fixture for synthetic profiles. Baseline tested: Officielle 1.2.15 r75 (HTML SHA-256 `a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008`) and Démo 1.0.180 r233 (HTML SHA-256 `64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023`). These are the previously independently verified public hashes. This fixture runs those staged sites on localhost, blocks external requests, does not call an extension installer, and does not change the app.

```sh
STRIDE_CHROMIUM=/path/to/chromium node catalogue-runtime.cjs /path/to/complete/site
node coach-variation-release-gate.cjs /path/to/complete/demo [expected-html-sha256]
```

The runtime inventory records three different things: an ID currently registered, an entry only in a dormant extension, and the presence of artwork. None alone demonstrates runtime selection. Counts include runtime roles and variants and are not counts of distinct biomechanical movements. For actual selection use the companion longitudinal tests split by venue; never infer that a particular real priority or machine triggered a rule from synthetic use.

Results for the frozen branches: barbell RDL is not registered in r75 and is registered in r233. A kettlebell hinge is a separate movement. Classic floor, knee, and bench-incline push-ups are not registered in either audited version; wall and suspension variants are registered in both. The bench-incline illustration remains a Lab-only candidate. A glute kickback machine does not turn an absent floor donkey kick into an active exercise. A dormant gym entry with visuals does not become an active option. Full rows by movement family and app classification are included separately for the two editions.

The release gate reruns 14 existing staged suites against the candidate. A green report is necessary but does not replace signed, version-pinned before/after selection proofs, actual browser journeys, duration/weekly dose checks, patient restrictions, and cache/rollback tests. Expected invariants: same trained anchors except explicitly justified equipment/safety fallback; stable dose accounting and comparative history; no duplicate movement for a label change; no unknown equipment or hidden media activation; no dosage recommendation for an active session. When nothing eligible complements the plan, identical weeks are valid.

Sport evidence used to guide design, not as release evidence: [ACSM position stand, healthy adults (2026)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/) does not establish one equipment category as generally preferable; equipment types are chosen for the actual movement and context, not to fill a quota. [Kassiano et al. (2022)](https://pubmed.ncbi.nlm.nih.gov/35438660/) supports cautious systematic rather than excessive variation, based on a narrow exercise-variation literature (eight studies; 241 young men). Neither source validates a fixed product cadence or promises improvements to an individual. Training safety and comparable history take priority.
