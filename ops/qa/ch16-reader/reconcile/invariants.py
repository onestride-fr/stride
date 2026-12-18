"""Check stock invariants on both generated shells, without modifying their tests."""
from pathlib import Path
exec(compile(Path(__file__).with_name('run.py').read_text().split('sys.argv[1:]=')[0],'run.py','exec'))
for ref,name in [(oldref,'stock'),(newref,'candidate')]:
 folder=root/name
 subprocess.run(['tar','-xf','-','-C',folder],input=git('archive',ref,'demo2/tests'),check=True)
 for test in ['recovery-advisory','reset-options','end-bonus-advisory','extra-series']:
  src=folder/'demo2'
  result=subprocess.run(['node',src/'tests'/('coach-'+test+'.cjs'),src],capture_output=True,text=True)
  print(json.dumps(dict(ref=ref,test=test,status=result.returncode,out=result.stdout.strip()[-250:],error=result.stderr[:280])))
  if result.returncode:raise SystemExit(result.returncode)
