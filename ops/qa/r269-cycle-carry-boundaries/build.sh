#!/usr/bin/env bash
set -euo pipefail
repo=$(realpath "${1:?git checkout required}")
build=$(realpath -m "${2:?empty build path required}")
here=$(cd "$(dirname "$0")" && pwd)
[[ ! -e "$build" ]]
mkdir -p "$build"/{stock,baseline,candidate,tools}
base=be390d5e9b5de5eb9afde8d5d1847ebf3c4be8bf
recipe=281dbad621947697a53c414491eec4405c553ceb
art=7c7d6c8927b1a9d5de08840bef3ecc8cd08254a5
git -C "$repo" archive "$base" demo2 | tar -x -C "$build/stock"
git -C "$repo" archive "$recipe" ops | tar -x -C "$build"
c="$build/ops/qa/r269-ch14-complement-dose-admission"
for e in baseline candidate; do
  cp -a "$build/stock/demo2" "$build/$e/"
  for f in stage rotate hinge dose calendar_patch;do python "$build/ops/qa/r269-ch14-ch17-joint-admission/$f.py" "$build/$e/demo2/index.html";done
done
python "$c/stage.py" "$build/candidate/demo2/index.html"
git -C "$repo" show 4fcf6086029e9e6e1cc6d25f110af16996b53412:ops/qa/r269-ch15-variant-manual-admission/manual.py > "$build/manual.py"
python "$build/manual.py" "$build/candidate/demo2/index.html"
sed -i "s/r269'/r269-qa-ch14-complement-dose'/g" "$build/candidate/demo2/index.html"
rm -rf "$build/baseline/demo2"
cp -a "$build/candidate/demo2" "$build/baseline/"
python "$here/stage.py" "$build/candidate/demo2/index.html"
sed -i "s/r269-qa-ch14-complement-dose/r269-qa-ch14-ch15-ch17-admission/g" "$build/candidate/demo2/index.html"
for e in stock baseline candidate;do
  python "$build/ops/build-stride-demo-catalogue.py" "$build/$e/demo2"
  node "$build/ops/build-stride-home-card-art.cjs" "$repo" "$build/$e" "$art"
  sed -i 's/coach-demo2-/stride-demo-current-/g' "$build/$e/demo2/sw.js"
  if [[ "$e" != stock ]]; then python "$here/inline-build.py" "$build/$e/demo2";fi
done

mv "$build/stock" "$build/exact"
mv "$build/baseline" "$build/stock"
sha256sum "$build/"{exact,stock,candidate}/demo2/{index.html,sw.js}
export TZ=UTC
for e in exact stock candidate;do
  for t in coach-safety coach-recovery-advisory coach-reset-options coach-end-bonus-advisory coach-series-target;do echo "=== $e / $t"; node "$build/$e/demo2/tests/$t.cjs";done
done > "$build/regression.txt"
npm_config_cache="$build/npmcache" npm --prefix "$build/tools" install --no-audit --no-fund @sparticuz/chromium@158.0.1 puppeteer-core@26.3.0
node "$here/native.cjs" "$build" > "$build/result.json"
