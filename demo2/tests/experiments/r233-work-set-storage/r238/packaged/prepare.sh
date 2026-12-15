#!/usr/bin/env bash
# Local-only exact build equivalence. Does not publish or build Lab/Official.
set -euo pipefail
SRC="$(realpath "$1")"
P="$(realpath "$2")"
HERE="$(dirname "$(realpath "$0")")"
[[ "$(git -C "$SRC" rev-parse HEAD)" == d18ab6a027e14fcafa633cd6b42a4a685e21f312 ]]
[[ -d "$P" && -z "$(ls -A "$P")" ]]
RAW=318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2
H=7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8
C=96ce48d0d4151e4e0dce8050f786a8b74c6152e2522f1e6131c864cc3a23afec
A=13ed672463b2158ea863a39dd135ade997ea35f16a144f8787f287975c28b739
B=3f15bc975f684d7be628fe79366c11b8f457278d69820455e17b441e76445620
printf '%s  %s\n' "$RAW" "$SRC/demo2/index.html" | sha256sum --check
for n in stock candidate; do
  mkdir "$P/pack-$n"
  git -C "$SRC" archive HEAD:demo2 | tar -xf - -C "$P/pack-$n"
  rm -rf "$P/pack-$n/tests"
done
sed "s/$H/$RAW/;s/exact packaged Demo/exact Git-source Demo/" "$HERE/../draft.cjs" > "$P/raw-patch.cjs"
node "$P/raw-patch.cjs" "$SRC/demo2/index.html" --emit-index > "$P/pack-candidate/index.html"
for n in stock candidate; do
  python3 "$SRC/ops/build-stride-demo-catalogue.py" "$P/pack-$n"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$P/pack-$n/sw.js"
done
sed -i '1s|stride-demo-current-|stride-demo-current-local-only-quality-r238-|' "$P/pack-candidate/sw.js"
printf '%s  %s\n' "$H" "$P/pack-stock/index.html" "$C" "$P/pack-candidate/index.html" "$A" "$P/pack-stock/sw.js" "$B" "$P/pack-candidate/sw.js" | sha256sum --check
set +e
O="$(diff -qr "$P/pack-stock" "$P/pack-candidate")"
status=$?
set -e
[[ "$status" -eq 1 ]]
[[ "$O" == "Files $P/pack-stock/index.html and $P/pack-candidate/index.html differ"$'\n'"Files $P/pack-stock/sw.js and $P/pack-candidate/sw.js differ" ]]
printf '%s\n' "$O"
