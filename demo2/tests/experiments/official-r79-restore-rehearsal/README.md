# Isolated r79 rehearsal: defensive local backup guard

This is an experimental assembly and proof, not a publication or product-byte commit. It never writes to the Official repository, the Demo default branch, cloud transports, or real profiles. Only the manual file restore validator changes relative to r78, plus release metadata/cache version. Reconstruct the r78 archive using the sibling `official-r78-rehearsal` experiment. Archive manifests for r76/r77/r78 and new candidate r79 are included; run `sha256sum -c` from the corresponding archived directory. The r78 and r79 connected bundle SHA remains `b22ff09e2c6799b766a359b52db3e1a4b65b12f4884c11faa48c0a8346c89a93`.

## Stage without modifying the input

```sh
R78=/absolute/path/to/rehearsal-r78
R79=/absolute/new/path/rehearsal-r79
R75=/absolute/path/to/exact-archived-r75
r78sha=0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276
r79sha=3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9
test ! -e "$R79"
cp -a "$R78" "$R79"
EXACT_RAW="$r78sha" node guard-browser.cjs "$R78/index.html" --emit-index > "$R79/index.html"
python pack.py "$R79"
# Runners use ephemeral Chromium profiles and reject external browser page requests.
# Set CHROME_BIN for the first two if Chromium is not at the workspace default.
APPLIED=1 EXACT_RAW="$r79sha" node guard-browser.cjs "$R79"
APPLIED=1 EXACT_RAW="$r79sha" node historic-browser.cjs "$R79" "$R75"
node cache-browser.cjs "$R78" "$R79"
```

The guard validates existing record structures before the original optional-experience normalization: it does not let a sanitized unknown choice skip validation. It does not convert invalid backups to successful ones. In local Chromium r75/r78 admitted six malformed single files and a mixed profile bundle; four malformed Journal shapes rendered the Journal unusable. Exact r79 declined all seven corrupt shapes before writing and restored all five valid fixtures. The existing active workout native export/import from exact Official r75 restored the 28-field object exactly. The r78→r79 service-worker update, offline reopen, and rollback to r78 preserved the synthetic active workout, progress, history, rest, and settings. There was no connected transport or physical phone test. Only synthetic proof outputs are stored here.
