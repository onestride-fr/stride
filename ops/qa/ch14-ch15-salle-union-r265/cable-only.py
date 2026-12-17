from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a=" const localCable=strideLocalCablePush(p,kind,mins,now,strideLowerOptions,strideLowerRows,pool,allocateStrideLower);"
b=""" const localCable=strideLocalCablePush(p,kind,mins,now,strideLowerOptions,strideLowerRows,pool,
  (order,limits)=>strideSeriesBudget(p,order,now,limits?{...strideLowerOptions,strideBackVariantCeil:limits}:strideLowerOptions));"""
assert s.count(a)==1
p.write_text(s.replace(a,b,1).replace('strideBackVariantCeil','strideCh15LocalVariantCeil'))
