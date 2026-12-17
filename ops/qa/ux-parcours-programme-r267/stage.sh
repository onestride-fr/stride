#!/usr/bin/env bash
set -euo pipefail
export QA_STAGED="$RUNNER_TEMP/r267-surface"
BASE=3fdaa60212b4abbc5c54cf744e1430394a2f2dea
SRC=b8172c3af03405dd8694849a77c10462b772eb07
COMPOSE=7cf7e8daab63866c6faaf557a8c5c31b8f5a8637
test "$(git rev-parse "$SRC:demo2/index.html")" = eef04a8744548fad2f32b116e5619ffc07013ebc
test "$(git rev-parse "$BASE:demo2/index.html")" = e0c4583133787f910861fc69f2d048bf52c5aa9f
for mode in base candidate compare;do mkdir -p "$QA_STAGED/$mode";done
git archive "$BASE" demo2 | tar -x -C "$QA_STAGED/base"
git archive "$SRC" demo2 | tar -x -C "$QA_STAGED/candidate"
# Build the genuine published stock and release candidate with the same Pages script.
for mode in base candidate;do
  dir="$QA_STAGED/$mode/demo2"
  rm -rf "$dir/tests"
  python ops/build-stride-demo-catalogue.py "$dir"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$dir/sw.js"
done
cp -a "$QA_STAGED/base/demo2" "$QA_STAGED/compare/demo2"
if [ "${1:-}" = visual ];then
  git archive "$COMPOSE" ops/qa/r266-parcours-integral | tar -x -C "$QA_STAGED"
  (
    cd "$QA_STAGED/ops/qa/r266-parcours-integral"
    git --git-dir="$GITHUB_WORKSPACE/.git" show "$BASE:demo2/index.html" > b.html
    git --git-dir="$GITHUB_WORKSPACE/.git" show 5aa638f7cc1e40aa4495ef3d233b292540363e9d:demo2/index.html > w.html
    git --git-dir="$GITHUB_WORKSPACE/.git" show fce7c2052f333e99152e51514dc47b3ddd9daee1:demo2/index.html > f.html
    python compose.py
    echo "8db60c2683289b7ed7fd92c45b57d3202d019a78523551d58fb18484a7527978  index.html" | sha256sum -c
  )
  # Restage source, not a second run of the builder over already-generated markup.
  rm -rf "$QA_STAGED/compare"
  mkdir -p "$QA_STAGED/compare"
  git archive "$BASE" demo2 | tar -x -C "$QA_STAGED/compare"
  dir="$QA_STAGED/compare/demo2"
  cp "$QA_STAGED/ops/qa/r266-parcours-integral/index.html" "$dir/index.html"
  rm -rf "$dir/tests"
  python ops/build-stride-demo-catalogue.py "$dir"
  sed -i 's|coach-demo2-|stride-demo-current-|g' "$dir/sw.js"
fi
python ops/qa/ux-parcours-programme-r267/package_verify.py "$QA_STAGED/base/demo2" "$QA_STAGED/candidate/demo2"
