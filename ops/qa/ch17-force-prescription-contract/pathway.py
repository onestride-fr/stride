from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1]);raw=p.read_bytes()
assert sha256(raw).hexdigest()=="68e8327d500a989cd9c573072e54ebfb6ca78d9dd86e133643a2c8d83ad7cd91"
s=raw.decode()
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
one("    const next=base+where('upperB');","""    // A future pairing must use the same authorised allocator as this slot.
    // The ordinary token is internal and the generator still rechecks
    // eligibility and per-session limits at each projected date.
    const pathway=opts.strideOrdinaryVolume===strideQaOrdinaryVolumeToken?
      {strideOrdinaryVolume:strideQaOrdinaryVolumeToken}:{};
    const next=base+where('upperB');""")
one("{forceCheck:check,eventNow:opts.eventNow}","{...pathway,forceCheck:check,eventNow:opts.eventNow}")
one("{forceCheck:check,eventNow:at}","{...pathway,forceCheck:check,eventNow:at}")
p.write_bytes(s.encode())
print(sha256(p.read_bytes()).hexdigest())
