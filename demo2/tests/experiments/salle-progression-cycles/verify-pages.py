"""Replay the three local Pages shell checks in an empty staging directory."""
from pathlib import Path
import os
import subprocess
import sys
import yaml

source = Path(sys.argv[1]).resolve()
stage = Path(sys.argv[2]).resolve()
stage.mkdir(parents=True, exist_ok=False)
(stage/'source').symlink_to(source, target_is_directory=True)
workflow = yaml.safe_load((source/'.github/workflows/pages.yml').read_text())
actions = {step['name']:step for step in workflow['jobs']['deploy']['steps']}
env = {**os.environ, 'PYTHONDONTWRITEBYTECODE':'1', 'BEFORE':'078c83c813df43d396d6bcfd073520912c6c78e9'}
for name in ['Vérifier la version du catalogue d’animations',
             'Copier uniquement les fichiers du site en production',
             'Tests rapides du Coach Démo']:
    if name=='Tests rapides du Coach Démo':
        env['BEFORE']=''
    subprocess.run(['bash','-ec',actions[name]['run']], cwd=stage, env=env, check=True)
