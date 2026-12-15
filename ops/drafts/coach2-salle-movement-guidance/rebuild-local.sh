#!/usr/bin/env bash
# rebuild-local.sh SOURCE_9AAE4F6_TARBALL INITIAL_C784A38D_PATCH WORKDIR CHROMIUM
set -euo pipefail
in="$(realpath "$1")"
basepatch="$(realpath "$2")"
work="$(realpath -m "$3")"
browser="$(realpath "$4")"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$work"
cd "$work"
mkdir base candidate
tar xf "$in" --strip-components=1 -C base
(cd base && git apply "$basepatch")
cp -a base/. candidate/
(cd candidate && git apply --check "$here/coach-salle-movement-guidance.patch" && git apply "$here/coach-salle-movement-guidance.patch")
node candidate/demo2/tests/coach-salle-paired.cjs
node candidate/demo2/tests/coach-salle-movement-guidance.cjs
node --test candidate/demo2/tests/coach-resistance-experience.cjs
for build in base candidate; do
 mkdir "site-$build"
 cp -a "$build/demo2" "site-$build/"
 python3 "$build/ops/build-stride-demo-catalogue.py" "site-$build/demo2"
done
sha256sum site-*/demo2/index.html
python "$here/native-guide.py" "$PWD/site-candidate" "$browser" "$PWD/site-base/demo2/index.html"
