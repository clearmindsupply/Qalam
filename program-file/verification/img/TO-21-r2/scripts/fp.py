import hashlib, subprocess, sys, tarfile, io
repo = '/home/claude/wt/TO-21'
for c in sys.argv[1:]:
    data = subprocess.run(['git', '-C', repo, 'archive', c], capture_output=True, check=True).stdout
    t = tarfile.open(fileobj=io.BytesIO(data))
    files = {}
    for m in t.getmembers():
        if m.isfile() and (m.name.startswith('src/') or m.name == 'package.json'):
            files[m.name] = t.extractfile(m).read().decode('utf8').replace('\r\n', '\n')
    h = hashlib.sha256()
    for f in sorted(files):
        h.update((f + '\n').encode()); h.update(files[f].encode()); h.update(b'\n')
    fp = h.hexdigest()[:7]
    dist = subprocess.run(['git', '-C', repo, 'show', f'{c}:dist/index.html'], capture_output=True, check=True).stdout
    print(c, fp, 'in-dist' if fp.encode() in dist else 'NOT-in-dist', len(dist))
