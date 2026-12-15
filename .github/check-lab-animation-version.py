"""Check public animation releases without touching reviews or clip identities."""
import json
import re
import subprocess
import sys
from pathlib import Path

MANIFEST = Path("animation-lab/assets/manifest.json")


def version(value):
    if not isinstance(value, str) or not re.fullmatch(r"(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*))?", value):
        raise SystemExit(f"Version Animations invalide : {value!r}")
    parts = tuple(map(int, value.split(".")))
    return parts + (0,) * (3 - len(parts))


def ids(manifest):
    return {c["id"]: (c["revision"], c["hash"]) for c in manifest["clips"]}


def verify(current, old=None):
    records = current["releases"]
    now = version(current["version"])
    if not records or records[-1]["version"] != current["version"] or records[-1]["total"] != len(current["clips"]):
        raise SystemExit("Mettre à jour l’historique des publications d’animations.")
    versions = [version(r["version"]) for r in records]
    if len(set(versions)) != len(versions) or versions != sorted(versions):
        raise SystemExit("Historique des versions non croissant.")
    if old is None:
        return
    before, after = ids(old), ids(current)
    previous = version(old["version"])
    if after == before:
        # Legacy migration: the 18 reconstructed releases all shared a hard-coded 1.0.
        migrated = (not old.get("releases") and old["version"] == "1.0" and current["version"] == "1.17"
                    and len(records) == 18 and len(after) == 41 and all("source" in r for r in records))
        if now != previous and not migrated:
            raise SystemExit("Un changement d’interface seul ne modifie pas la version Animations.")
        if old.get("releases") and records != old["releases"]:
            raise SystemExit("Ne pas réécrire l’historique des animations.")
        return
    if now <= previous:
        raise SystemExit("Une animation ajoutée, remplacée ou retirée exige une nouvelle version Animations.")
    added = set(after) - set(before)
    removed = set(before) - set(after)
    updated = {key for key in before.keys() & after.keys() if before[key] != after[key]}
    for key in updated:
        if after[key][0] <= before[key][0]:
            raise SystemExit(f"La révision de l’animation {key} doit augmenter.")
    if old.get("releases") and records[:-1] != old["releases"]:
        raise SystemExit("Ajouter une seule entrée sans réécrire l’historique.")
    if any(sorted(records[-1][label]) != sorted(values) for label, values in
           (("added", added), ("updated", updated), ("removed", removed))):
        raise SystemExit("L’historique doit lister les ajouts, remplacements et retraits de cette version.")


if __name__ == "__main__":
    current = json.loads(MANIFEST.read_text())
    before = sys.argv[1] if len(sys.argv) > 1 else ""
    if before and set(before) != {"0"}:
        old = json.loads(subprocess.check_output(["git", "show", f"{before}:{MANIFEST}"]))
    else:
        old = None
    verify(current, old)
    print(f"Animations V{current['version']} : {len(current['clips'])} animations.")
