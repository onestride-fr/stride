#!/usr/bin/env bash
# Usage: build-staged-demo.sh <9aae4f6 source archive> <new work directory>
set -euo pipefail
archive="$(realpath "$1")"
out="$(realpath -m "$2")"
artifact="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$out"
cd "$out"
mkdir baseline candidate
tar xf "$archive" --strip-components=1 -C baseline
cp -a baseline/. candidate/
(cd candidate && git apply --check "$artifact/coach-salle-r237.patch" && git apply "$artifact/coach-salle-r237.patch")
for mode in baseline candidate; do
 mkdir "site-$mode"
 cp -a "$mode/demo2" "site-$mode/"
 rm -rf "site-$mode/demo2/tests"
 python3 "$mode/ops/build-stride-demo-catalogue.py" "site-$mode/demo2"
 sed -i 's|coach-demo2-|stride-demo-current-|g' "site-$mode/demo2/sw.js"
 if [[ $mode == candidate ]]; then
  sed -i 's/v1.0.184-r237/v1.0.184-r237-salle-draft-c784a38d/' "site-$mode/demo2/sw.js"
 fi
done
printf '%s\n' '87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d  site-baseline/demo2/index.html' 'a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef  site-baseline/demo2/sw.js' | sha256sum -c
sha256sum site-*/demo2/{index.html,sw.js}
