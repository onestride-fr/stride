"""Apply after cc1c6e9d CH13+14+15+17 composition, before packaging."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
old="  if(rankedAccessory)warnings.push((E[rankedAccessory.key][0]||'Cet exercice')+"
new="""  // The athlete may have saved the order while the original movement was
  // shown. Do not silently invalidate that exact collection by varying it.
  const athleteOrder=d.strideSessionOrders?.[strideRouteProgramKey(p,mins)];
  if(rankedAccessory&&Array.isArray(athleteOrder)&&athleteOrder.includes(rankedAccessory.replaces)){
   const originalKeys=prescribedRows.map(r=>r.k).filter(k=>!strideRouteFixed(k));
   if(athleteOrder.length===originalKeys.length&&new Set(athleteOrder).size===originalKeys.length&&
      originalKeys.every(k=>athleteOrder.includes(k)))rankedAccessory=null;
  }
  if(rankedAccessory)warnings.push((E[rankedAccessory.key][0]||'Cet exercice')+"""
assert s.count(old)==1 and "const athleteOrder=d.strideSessionOrders" not in s
p.write_text(s.replace(old,new,1))
