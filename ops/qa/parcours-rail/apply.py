import hashlib,json,pathlib,sys
path=pathlib.Path(sys.argv[1])
raw=path.read_bytes()
assert hashlib.sha256(raw).hexdigest() in ('75f73510312d53977d95f8273a82a6d422a5b4ed3094d6ecfd1ce0175bd4add6','d743a0c594a3e8a3915dece44f5fdf4b2ac8837e51daa8a3650dde11f2a92a8c')
s=raw.decode()
for a,b in json.loads((pathlib.Path(__file__).with_name('delta.json')).read_text()):
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
path.write_bytes(s.encode())
