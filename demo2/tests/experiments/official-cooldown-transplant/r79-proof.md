# Exact r79 candidate; no deployment

Run `node r79-short-closure.cjs R79_DIR` and `node r79-rollback.cjs R75_OR_R78_DIR R79_DIR`. Both scripts verify hard-coded SHA-256 for exact rehearsal snapshots. External requests blocked, synthetic local profiles only. All three commands returned 0.

```text
{
  "sha": "3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9",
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
{"phases":["eligible beginner/regular, existing off-plan journal does not prevent recalculation, stable reload","started/partial/active/restricted protections","preview/start match, strategy persists once, set preference retained","manual JSON export and restore as new copies; rejected during active workout","service worker exact cached bytes, offline navigation and rollback"],"baseline":{"VERSION":"1.2.18","BUILD_REVISION":"r78"},"candidate":{"VERSION":"1.2.19","BUILD_REVISION":"r79"},"syntheticProfiles":7,"logicOnly":false}
{"phases":["eligible beginner/regular, existing off-plan journal does not prevent recalculation, stable reload","started/partial/active/restricted protections","preview/start match, strategy persists once, set preference retained","manual JSON export and restore as new copies; rejected during active workout","service worker exact cached bytes, offline navigation and rollback"],"baseline":{"VERSION":"1.2.15","BUILD_REVISION":"r75"},"candidate":{"VERSION":"1.2.19","BUILD_REVISION":"r79"},"syntheticProfiles":7,"logicOnly":false}
```
