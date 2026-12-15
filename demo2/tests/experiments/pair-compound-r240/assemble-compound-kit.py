#!/usr/bin/env python3
"""Materialize immutable archived files from an existing authorized git checkout."""
from argparse import ArgumentParser
import json
from pathlib import Path
import subprocess
def main():
 p=ArgumentParser(description=__doc__);p.add_argument('repository',type=Path);p.add_argument('target',type=Path)
 a=p.parse_args()
 manifest=json.loads(Path(__file__).with_name('kit-r240-dependencies.json').read_text())
 assert not a.target.exists()
 buffers={}
 for name,item in manifest.items():
  assert Path(name).name==name
  r=subprocess.run(['git','--no-lazy-fetch','-C',str(a.repository),'show',item['ref']+':'+item['path']],capture_output=True)
  if r.returncode:raise SystemExit('Missing exact archive in local checkout: '+item['ref']+' '+item['path'])
  buffers[name]=r.stdout
 a.target.mkdir()
 for name,value in buffers.items():(a.target/name).write_bytes(value)
 target=a.target.resolve()
 print(f'{len(buffers)} exact archived files staged in {target}')
if __name__=='__main__':main()
