#!/usr/bin/env bash
# Independent, read-only rebase of the archived ordinary-set QA patch.
set -euo pipefail
STOCK="$(realpath "$1")"
ARCHIVED="$(realpath "$2")"
export CHROME_BIN="$(realpath "$3")"
HERE="$(dirname "$(realpath "$0")")"
export TZ=Europe/Paris
H=908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed
W=73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f
C=86cd8b65e704dde3ee24c8fdb46dcf5aeec3d67f84f3a4094e769cbfcebcfa27
CW=8dba03df63b0dfe0752f59d41855884caa6a19fc6428c36c02311b1e83783a6b
OLD=7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8
OLD_C=96ce48d0d4151e4e0dce8050f786a8b74c6152e2522f1e6131c864cc3a23afec
printf '%s  %s\n' "$H" "$STOCK/index.html" "$W" "$STOCK/sw.js"|sha256sum --check
[[ -z "$(find "$STOCK" -type l -print -quit)" ]]
export QA_TMP_ROOT="$(mktemp -d)"
cd "$QA_TMP_ROOT"
mkdir -p archived/packaged
cp -a "$STOCK" pack-stock
cp -a pack-stock pack-candidate
for f in draft.cjs primary-button.cjs classic-gate.cjs compare.cjs; do
  sed "s/$OLD/$H/g; s/$OLD_C/$C/g; s/exact packaged Demo r238/exact packaged Demo r240/g" "$ARCHIVED/$f" > "archived/$f"
done
sed 's/v1\.0\.185-r238/v1.0.187-r240/g;s/local-only-quality-r238/local-only-quality-r240/g' "$ARCHIVED/packaged/cache-rehearsal.cjs" > archived/packaged/cache-rehearsal.cjs
node archived/draft.cjs pack-stock/index.html --emit-index > pack-candidate/index.html
sed -i '1s|stride-demo-current-|stride-demo-current-local-only-quality-r240-|' pack-candidate/sw.js
printf '%s  %s\n' "$H" pack-stock/index.html "$W" pack-stock/sw.js "$C" pack-candidate/index.html "$CW" pack-candidate/sw.js|sha256sum --check
set +e
DELTA="$(diff -qr pack-stock pack-candidate)"
STATUS=$?
set -e
[[ "$STATUS" == 1 && "$DELTA" == $'Files pack-stock/index.html and pack-candidate/index.html differ\nFiles pack-stock/sw.js and pack-candidate/sw.js differ' ]]
node archived/draft.cjs pack-stock/index.html > vm.json
node archived/primary-button.cjs pack-stock base "$H" > stock-primary.json
node archived/primary-button.cjs pack-candidate candidate "$C" > candidate-primary.json
node archived/classic-gate.cjs pack-stock base "$H" > stock-classic.json
node archived/classic-gate.cjs pack-candidate candidate "$C" > candidate-classic.json
node archived/compare.cjs stock-classic.json candidate-classic.json
node archived/packaged/cache-rehearsal.cjs "$QA_TMP_ROOT" > cache-rehearsal.json
node "$HERE/actual-quota-extra.cjs" pack-stock base > actual-quota-base.json
node "$HERE/actual-quota-extra.cjs" pack-candidate candidate > actual-quota-candidate.json
printf '%s  %s\n' "$H" "$STOCK/index.html" "$W" "$STOCK/sw.js"|sha256sum --check
printf 'QA_PASS %s\n' "$QA_TMP_ROOT"
