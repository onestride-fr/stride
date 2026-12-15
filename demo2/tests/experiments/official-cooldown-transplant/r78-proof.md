# Exact r78 regression rehearsal

Both scripts use local HTTP and block non-local traffic. They enforce known SHA-256 digests and run against fictitious data in an empty Chromium profile. Set `QA_TMP_ROOT` to an existing writable test parent and optionally `CHROME_BIN` to the headless Chromium binary.

```sh
node r78-short-closure.cjs EXACT_R78
node r78-rollback.cjs EXACT_R75 EXACT_R78
node r78-rollback.cjs EXACT_R77 EXACT_R78
```

All three commands completed with exit 0. No production service, users, servers, mobile device, or publication tested.

```text
{
  "sha": "0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276",
  "chromiumOnly": true,
  "externalRequests": "blocked",
  "cases": [
    "2x short: app exit during main work does not close",
    "2x short: app exit after cooldown waits for feedback, one completed entry only",
    "2x short: genuine partial at final screen remains eligible for explicit next; no silent advancement",
    "2x short: explicit next only writes existing progression marker, leaves all recorded results intact",
    "2x short: explicit stop is interrupted, not a reached-end partial",
    "3x short: app exit during main work does not close",
    "3x short: app exit after cooldown waits for feedback, one completed entry only",
    "3x short: genuine partial at final screen remains eligible for explicit next; no silent advancement",
    "3x short: explicit next only writes existing progression marker, leaves all recorded results intact",
    "3x short: explicit stop is interrupted, not a reached-end partial"
  ],
  "calendar": {
    "days": [
      "2026-12-14",
      "2026-12-15"
    ],
    "stages": [
      "taper",
      "event"
    ],
    "events": [
      "event_day",
      "event_day"
    ],
    "doseConformance": [
      {
        "valid": true,
        "plan": [
          "bike",
          "press"
        ],
        "details": {
          "bike": {
            "sets": 1,
            "rest": 0,
            "reps": "",
            "minutes": 3,
            "intensity": "Allure facile, respiration confortable."
          },
          "press": {
            "sets": 3,
            "rest": 120,
            "reps": "8–12",
            "minutes": 10,
            "intensity": "Apprends le mouvement : garde 3–4 répétitions en réserve."
          }
        },
        "duration": 13,
        "remaining": 2
      },
      {
        "valid": true,
        "plan": [
          "bike",
          "press"
        ],
        "details": {
          "bike": {
            "sets": 1,
            "rest": 0,
            "reps": "",
            "minutes": 3,
            "intensity": "Allure facile, respiration confortable."
          },
          "press": {
            "sets": 3,
            "rest": 120,
            "reps": "8–12",
            "minutes": 10,
            "intensity": "Apprends le mouvement : garde 3–4 répétitions en réserve."
          }
        },
        "duration": 13,
        "remaining": 2
      }
    ]
  }
}
{"phases":["eligible beginner/regular, existing off-plan journal does not prevent recalculation, stable reload","started/partial/active/restricted protections","preview/start match, strategy persists once, set preference retained","manual JSON export and restore as new copies; rejected during active workout","service worker exact cached bytes, offline navigation and rollback"],"baseline":{"VERSION":"1.2.17","BUILD_REVISION":"r77"},"candidate":{"VERSION":"1.2.18","BUILD_REVISION":"r78"},"syntheticProfiles":7,"logicOnly":false}
{"phases":["eligible beginner/regular, existing off-plan journal does not prevent recalculation, stable reload","started/partial/active/restricted protections","preview/start match, strategy persists once, set preference retained","manual JSON export and restore as new copies; rejected during active workout","service worker exact cached bytes, offline navigation and rollback"],"baseline":{"VERSION":"1.2.15","BUILD_REVISION":"r75"},"candidate":{"VERSION":"1.2.18","BUILD_REVISION":"r78"},"syntheticProfiles":7,"logicOnly":false}
```
