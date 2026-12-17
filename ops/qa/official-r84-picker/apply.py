from pathlib import Path
import hashlib, sys
p=Path(sys.argv[1])
raw=p.read_bytes()
sha=hashlib.sha256(raw).hexdigest()
expected="7a5347683e6dc11c7b529140f5e6a394fb8dff2035012449fe520e81657cfc87"
assert sha==expected, f"Unexpected r84 CSS checksum: {sha}"
css=raw.decode()
old="align-content:space-evenly;"
assert css.count(old)==2
assert all(".stride-end-bonus-list" in row for row in css.splitlines() if old in row)
css=css.replace(old,"align-content:start;")
css += """
/* Keep exercise-picker muscle chips as wide as their own label, not the title. */
body :is(#strideEndBonusDialog,#strideRestInsert) .stride-exercise-picker-label>span>.stride-muscle-label{
 display:block;justify-self:start;inline-size:max-content;max-inline-size:100%;
 min-inline-size:0;box-sizing:border-box;overflow-wrap:anywhere;white-space:normal;
}
"""
Path(sys.argv[2]).write_text(css)
print(hashlib.sha256(css.encode()).hexdigest())
