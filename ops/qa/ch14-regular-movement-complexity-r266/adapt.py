from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
s=s.replace("layout=''","layout='lowerfocus' if focus=='glutes' and freq==3 else ''")
s=s.replace("'eq_kettlebell','eq_box'","'eq_kettlebell','eq_box','eq_dumbbell','eq_barbell','eq_rack','eq_bench','eq_doublepulley','eq_handle','kbgoblet','hack','belt','cablepress','barbench','rdl','glutebridge','stepup','legext','cablekick','ham','incline','decline'")
# The same optional preferences and actual receipt of the same devices in both profiles.
s=s.replace("   if focus=='glutes'", "   if focus=='glutes'")
Path(sys.argv[2]).write_text(s)
