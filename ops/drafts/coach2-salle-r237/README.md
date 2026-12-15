# Coach Salle r237: isolated work archive (not a release)
This branch is archival only. It does not patch the running application.
The portable patch applies to source commit 9aae4f6db6785c8f57342263239c1b55cbe0659f
and contains the source prototype and paired regression test. Apply it only
inside an isolated local checkout of that source. This archive documents
an offline Chromium session exercise and a real same-origin Service Worker
takeover; see release-readiness/README.md for reproduction and limits.
All recorded workloads and profiles are synthetic. Before grouping with the
next release, rerun against the eventual grouped build and confirm on iPhone.
