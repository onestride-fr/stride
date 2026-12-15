# Lab step-up: opt-in four-pose review sequence (not deployed)

This branch adds only opt-in review behavior; it does not change any exercise registry row, image, feature release or validation. Based on exact Lab 1.92.287 source commit c23ff3c8a8e604fa0af7ead1b649da7120e3f44e.

## Asset manifest contract

Use three equal native square panes in the base WebP: floor (both feet on the floor), side A (lead foot on the step), top (both feet on the step); plus one separate square WebP for side B. The files need distinct relative WebP leaf names. In every pose the athlete faces the step, which remains in front of their toes and stays fixed against the floor; ensure neither shoe is hidden at floor. An illustrative registry shape (not an asset or approval):

    { file:"[base-WebP]", oppositeFile:"[side-B-WebP]", width:2160, height:720, columns:3,
      labels:["Départ au sol","Pied droit sur la marche","Debout sur la marche","Pied gauche sur la marche"],
      playSequence:[0,1,2,1,0,3,2,3] }

In a validated fixture the floor pose opens by default; the loop starts there on each restart and goes up, down, then to the other side. UI uses current pause, Compare, tap and keyboard controls. This change only affects cards that explicitly opt in. Incorrect opt-in metadata/order does not start an autoplay loop; classic cards are unchanged. Metadata geometry is checked by JS, not actual raster encoding or anatomy. Before any real imagery launch, separately verify exact pixel dimensions/base and side B alignment, actual visual contacts, published bytes, review revision and preserved statuses. No asset of this branch is marked approved. 
   
## Evidence
`node ops/tests/lab-stepup-sequence-proof.cjs` uses production rendering, cropping and pointer/keyboard functions in a controlled DOM shim. It checks floor/ordered autoplay twice, manual cycle via Enter/Space/tap, pauses, four-pane Compare, viewport rect change, 21 malformed opt-ins, classic 1/2/3 and both classic bilateral models. The test passed in hosted V8. It did **not** run in a real browser; Windows/iOS/Android and exact Lab routes were not verified.
   
During a future approved merge, update the Lab review module URL version in its shell and the Lab cache/package per existing release procedure. Don't use this branch to advance an art revision or publish the app.
