# r233: pause remains available if an unfinished exercise becomes ineligible

Experimental localhost-only checkout, synthetic profile. Exact published Demo 1.0.180 r233, Coach 0.3.126: HTML SHA256 64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023 and built SW SHA256 2e58641958559e1e57722151029d55e2a6536fa51a8b827ec7af77286b6e46cf. The SW was reconstructed by applying the Pages cache-prefix rewrite and its SHA matches the public SW. Stage the published assets using R230 setup.

The old prototype rejected **Mettre en pause** during the A-to-B timer once the synthetic profile added a movement restriction. Chromium reproduces the rejection through the native set controls. The fix shares one action policy between the session adapter and the commit-lock controller: pausing freezes the existing timer/pointer, never checks readiness as a prerequisite to freeze and never begins an exercise. Resume, timer-driven continuation and series writes still recheck eligibility both before and under the lock. Other actions and the ordinary session workflow are unchanged.

In the new Chromium witness, movement A is recorded once before the restriction. Pause freezes the remaining transition beyond the old deadline. Resume under the restriction is rejected and leaves the state and journal unchanged. Once the synthetic fixture clears the restriction, resume uses the remaining time, advances to B without a new entry, and two native submit attempts record B once. No sensors, medical inference, new exercise or authorization bypass. The removed restriction is fixture setup, not an instruction to a real user.

Run `node native-fixture.test.cjs STAGE --pause-probe` for the focused test, omit the flag for the full browser suite. The exact r233 suite passes the new case, eight route fallbacks, ordinary no-option layout parity, prior abort/relaunch and wall-clock tests, the complete 19-entry paired path and the 18-entry replacement path. Five Node files (8 runner results) passed. Browser report SHA256 a7beef3754770c6b3095e121dee2499b32586de7f9c6544e49a9f12bf7b3b012.

No public activation, Officielle, Lab, backend, real profiles, phone verification, or real synchronization.
