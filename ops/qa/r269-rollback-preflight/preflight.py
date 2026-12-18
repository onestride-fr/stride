"""OneStride rollback release check. Reads only, never installs a worker."""
import argparse, concurrent.futures, hashlib, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

def sum_bytes(b):
    return hashlib.sha256(b).hexdigest()

def required_origins(dist):
    source = (dist / 'sw.js').read_text(encoding='utf-8')
    match = re.findall(r"^const core=(\[[^\n]*?\]);", source, re.M)
    if len(match) != 1:
        raise ValueError('Le format de la liste obligatoire du cache a changé.')
    paths = json.loads(match[0].replace("'", '"'))
    if len(paths) != len(set(paths)) or not {'./', './index.html'} <= set(paths):
        raise ValueError('Liste obligatoire incomplète ou avec doublons.')
    files = []
    for item in paths + ['./sw.js']:
        u = urllib.parse.urlsplit(item)
        if (not re.fullmatch(r'\./(?:[a-zA-Z0-9._/-]+)?',u.path) or '..' in u.path.split('/')
            or u.scheme or u.netloc or u.fragment or '%' in u.path):
            raise ValueError(f'Ressource hors du paquet : {item}')
        file = dist / (u.path[2:] or 'index.html')
        if not file.resolve().is_relative_to(dist.resolve()):
            raise ValueError(f'Fichier hors du paquet : {item}')
        files.append((item,file))
    return files

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None

def verify(dist,base,phase):
    u = urllib.parse.urlsplit(base)
    if (u.username or u.password or u.fragment or u.query or not u.path.endswith('/')
        or not (u.scheme == 'https' and u.hostname or
                u.scheme == 'http' and u.hostname in ('localhost','127.0.0.1','::1'))):
        raise ValueError('Utiliser une URL de dossier HTTPS, ou HTTP uniquement en local.')
    targets = required_origins(dist)
    # Avant le rollback, la navigation et le SW peuvent encore servir le nouveau paquet.
    deferred = {'./','./index.html','./sw.js'} if phase == 'assets' else set()
    def check(entry):
        item,file=entry
        expected=sum_bytes(file.read_bytes())
        if item in deferred:
            return dict(path=item,status='deferred_shell',sha256=expected)
        opener=urllib.request.build_opener(NoRedirect())
        try:
            request=urllib.request.Request(urllib.parse.urljoin(base,item),headers={
                'Cache-Control':'no-cache','Accept-Encoding':'identity'})
            with opener.open(request,timeout=5) as response:
                if response.status != 200:
                    return dict(path=item,status=f'HTTP {response.status}',sha256=expected)
                actual=sum_bytes(response.read())
                if actual == expected:
                    return dict(path=item,status='pass',sha256=expected)
                return dict(path=item,status='byte_mismatch',sha256=expected,observed=actual)
        except urllib.error.HTTPError as error:
            return dict(path=item,status=f'HTTP {error.code}',sha256=expected)
        except OSError as error:
            return dict(path=item,status=f'network_error: {error.__class__.__name__}',sha256=expected)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        rows=list(executor.map(check,targets))
    failures=[row for row in rows if row['status'] not in {'deferred_shell','pass'}]
    return dict(ok=not failures,phase=phase,matched=sum(r['status']=='pass' for r in rows),
                deferred=len(deferred),failures=failures,resources=rows)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dist',type=Path)
    parser.add_argument('base')
    parser.add_argument('--phase',required=True,choices=('assets','complete'))
    a=parser.parse_args()
    try:
        report=verify(a.dist,a.base,a.phase)
    except (OSError,ValueError) as error:
        print(json.dumps(dict(ok=False,error=str(error)),ensure_ascii=False));return 2
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return 0 if report['ok'] else 1

if __name__=='__main__':
    sys.exit(main())
