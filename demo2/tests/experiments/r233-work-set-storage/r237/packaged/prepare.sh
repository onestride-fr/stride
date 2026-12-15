#!/usr/bin/env bash
# Local-only exact build equivalence. Does not publish or build Lab/Official.
set -euo pipefail
SRC="$(realpath "$1")"
P="$(realpath "$2")"
HERE="$(dirname "$(realpath "$0")")"
[[ "$(git -C "$SRC" rev-parse HEAD)" == 9aae4f6db6785c8f57342263239c1b55cbe0659f ]]
[[ -d "$P" && -z "$(ls -A "$P")" ]]
RAW=13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e
H=87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d
C=88e22a9356daa727241a456ea4ecaeb8db4e487afe854491136d69d14ff9ed7b
A=a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef
B=dd61c7d2ea80c86543745666be2ed48d239b0d15734f0ad0d78bff651d40cdbb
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
sed -i '1s|stride-demo-current-|stride-demo-current-local-only-quality-r237-|' "$P/pack-candidate/sw.js"
printf '%s  %s\n' "$H" "$P/pack-stock/index.html" "$C" "$P/pack-candidate/index.html" "$A" "$P/pack-stock/sw.js" "$B" "$P/pack-candidate/sw.js" | sha256sum --check
set +e
O="$(diff -qr "$P/pack-stock" "$P/pack-candidate")"
status=$?
set -e
[[ "$status" -eq 1 ]]
[[ "$O" == "Files $P/pack-stock/index.html and $P/pack-candidate/index.html differ"$'\n'"Files $P/pack-stock/sw.js and $P/pack-candidate/sw.js differ" ]]
printf '%s\n' "$O"
