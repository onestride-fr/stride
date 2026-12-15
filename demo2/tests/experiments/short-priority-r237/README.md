# Confirmed chest accessory in a short priority slot — isolated r237 QA

**Not deployed.** This is an experiment against exact public Demo from `9aae4f6db6785c8f57342263239c1b55cbe0659f`, 1.0.184 r237 / Coach 0.3.127. Control HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`; control SW `a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef`. The prototype generator pins the exact HTML and adds an additional **loopback-only guard**. Staged prototype HTML `c1b5085cb4b681e480a147096a7309291a99ad1408c26937c0416316aa569c1e`. No app source, main, public Demo, Lab, production, service, or real personal data changed.

## Stock witness and controls

- Broad synthetic grid: 216 trajectories / 3,240 slots across Pectoraux/Fessiers, 30/45/60 min, two/three days, Régulier/Expérimenté, inventory confirmation and secondary goals; no observed mutation, unsafe available selection or time violation. After recognising cable fly as direct chest work, 12 target chest slots truly had zero direct chest work, not the broad sentinel's initial 16. The homologous short reallocation check covered 36 trajectories / 432 slots. It found no causal proof that removing a secondary goal alone restores a feasible primary while preserving the same slot and opposite-group dose. This is not a claim that the issue cannot occur elsewhere.
- Central exact native case: healthy adult Régulier, Pectoraux primary and Renforcement global secondary, Mon–Wed–Fri, stocked fictional gym. After 8 synthetic stock sessions, slot #9 (`upperB`, Fri 6 Mar 2026 18:00 UTC) is valid and ordinary, not explicitly independent recovery. At 60 min it is just 6 min bike + 3 sets of Pallof (15 min total) and completing it advances from 8 to 9. There is only a generic short-session message. At 30 min the same history gives 12 min bike/Pallof; removing the secondary does not restore chest. Moving the slot by a day (same historical ledger) makes press/lat/row feasible again and remains a legitimate timing control.
- Ledger: raw chest 10, effective 7 / cap 14; earlier presses contributed 7 actual chest credits and Pec Deck 3 over the raw last-seven-day window. Triceps are 9.5 / cap 10, so two pressing sets would add 1 and legitimately not fit. The confirmed and compatible Pec Deck credits only chest and is absent from the resolved Upper B pool. The already prescribed and completed dose (two comparable recent workouts, most recent slot #7) is 3×10–15, rest 75 s, 8 min. Reusing the whole known dose **as a feasibility witness**, not an obligation, yields 20/30 min, 10 effective / 13 raw chest against cap 14, no triceps/shoulder increase. Do not equate catalogue presence with feasibility or credit estimates with physiological fatigue.
- Independently modelled alternative: omitting one fictional previously completed triceps set gives triceps 8.5/10 and stock itself restores chest press 3×8–12, 90 s at the same slot/time. Removing recent Pec Deck sets alone instead leaves the triceps ceiling and the template omission intact. These edits are temporary counterfactuals to synthetic data, not a way to rewrite someone's Journal.

## Narrow optional candidate

Uses the ordinary allocator, confirmed station, same-venue recent good completion evidence, no increase above the known dose, exact weekly/time margins, no restrictions/hard fatigue/event/recovery bypass, no future promise, and a projected margin for the prior comparable Upper A chest dose. If stock already has meaningful work (anything beyond timed work and Pallof), the candidate does not intervene. It does **not** make this required or enable it everywhere: uses the existing rare choice dialog; keep recovery independent (no programme advance), choose the adapted workout, or close and keep the slot. Normal safety, inventory, consent freshness and active-session guards remain authoritative. No broader muscle-group or frequency claim.

Verified in Chromium 143 emulation:
- Accept → bike/Pec Deck/Pallof, original 3×10–15 and 75 s, 20/30 min estimate; 7 Journal entries and one slot advance. Independent recovery → bike only, one separate Journal entry, slot remains 8.
- No suggestion after explicit current exercise restrictions, one-day move restoring normal press, no Pec Deck history or history from another gym. Opening an already-active workout keeps the same active object/dose.
- Reload between Parcours and Home retains exact option and uses the matching cache. Once the choice is open, a newly declared Pec Deck restriction or loss of the machine invalidates the consent, explains changed context and leaves 8 Journal entries, slot 8 and no active session.
- Next real Parcours view after the selected option shows Upper A with press 3 + machine 3. Fixed-date synthetic continuation independently matches all original doses and movement order for the next three scheduled sessions in control and candidate (Upper A, Lower A, Upper B).

## Reproduce

Stage **exact** r237 asset distribution in CONTROL (HTML/SW and every versioned SW core asset). Preserve CONTROL and create a different STAGE directory with the same assets but a separately generated index. Chromium receives only loopback requests and no real sign-in; use Node with WebSocket support.

```sh
node matrix.cjs CONTROL/index.html CONTROL baseline > baseline-matrix.json
node matrix.cjs CONTROL/index.html CONTROL baseline --short > short-matrix.json
node ledger.cjs CONTROL/index.html CONTROL baseline
STRIDE_CHROMIUM=/path/to/chromium node native.cjs CONTROL native-cases.json

mkdir -p STAGE
for f in /absolute/path/to/CONTROL/*; do ln -snf "$f" STAGE/; done
rm STAGE/index.html
node optional-candidate.cjs CONTROL/index.html STAGE/index.html
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs STAGE optional-cases.json
STRIDE_CHROMIUM=/path/to/chromium node optional-native.cjs STAGE guard-cases.json
STRIDE_CHROMIUM=/path/to/chromium node reload-native.cjs STAGE optional-cases.json
node rolling.cjs CONTROL/index.html CONTROL baseline
node rolling.cjs STAGE/index.html STAGE candidate
```

This does not verify physical devices, service-side state, actual gym equipment, broad activation, or training outcomes. E2E cases are fictional and safe to throw away. Leave the feature unactivated until a real release review.
