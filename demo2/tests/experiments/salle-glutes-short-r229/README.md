# Short two-day glute-priority pilot (not published)

Exact base: Demo 1.0.176 r229, Coach 0.3.123, Git 7448581936183927350c1f935fc2d10045475f03.

For confirmed gym stations, Beginner/Regular adults with a glute priority and general strengthening, two short Full Body sessions could assign both hip thrust and upper pushes but no direct knee-dominant work. The candidate uses the existing allocator and, only when it can keep the weekly upper push and the second day's hip anchor and pull, swaps one second-day repeated upper push for confirmed leg press. It does not change set count or dosage for any retained exercise; the original prescription controls durations. It neither migrates nor writes any program.

Stage with `node stage.cjs path/to/verified/index.html path/to/candidate/index.html`. Copy the same local build assets into baseline and candidate; run `STRIDE_CHROMIUM=/path/to/chromium node browser.cjs path/to/baseline path/to/candidate` with Node 22+. The CDP test blocks external network and uses only fictional profiles.

Observed 168 grid rows / 420 slots, 84 journal variants: 3 matched preview and execution-adjacent prescription improvements (Beginner at 25 min, Regular at 30 and 35 min). Their estimated times were 21 and 30 min respectively. First session, other goals, three-day schedules, unsupported equipment, partial/pain/other gym/active controls unchanged. No real-device or persistence/re-entry validation yet. The narrow coverage improvement is not a general redesign of short programs.
