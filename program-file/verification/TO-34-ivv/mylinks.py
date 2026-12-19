import sys, os, re, html, unicodedata
from html.parser import HTMLParser
import markdown

def gh_slug(text, seen):
    s = text.strip().lower()
    out = []
    for ch in s:
        cat = unicodedata.category(ch)
        if ch in ' -_' or cat[0] in 'LNM' or cat == 'Pc':
            out.append(ch)
    s = ''.join(out).replace(' ', '-')
    n = seen.get(s, 0); seen[s] = n + 1
    return s if n == 0 else f'{s}-{n}'

class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[]; self.heads=[]; self._h=None; self._buf=[]
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'a' and 'href' in a: self.links.append(a['href'])
        if re.fullmatch(r'h[1-6]', tag): self._h = tag; self._buf=[]
    def handle_endtag(self, tag):
        if tag == self._h: self.heads.append(''.join(self._buf)); self._h=None
    def handle_data(self, d):
        if self._h: self._buf.append(d)

def parse(path):
    md = markdown.Markdown(extensions=['fenced_code', 'tables', 'sane_lists'])
    p = P(); p.feed(md.convert(open(path, encoding='utf-8').read()))
    seen = {}
    return p.links, {gh_slug(h, seen) for h in p.heads}, p.heads

root = sys.argv[1]; files = sys.argv[2:]
cache = {}
def info(path):
    if path not in cache: cache[path] = parse(path)
    return cache[path]
bad = 0; n = 0; ext = []
for f in files:
    path = os.path.join(root, f)
    links, _, _ = info(path)
    for href in links:
        if re.match(r'^[a-z]+:', href):
            ext.append((f, href)); continue
        n += 1
        fp, _, frag = href.partition('#')
        dest = os.path.normpath(os.path.join(os.path.dirname(path), fp)) if fp else path
        if not os.path.exists(dest):
            print(f'BROKEN {f}: {href} (no file)'); bad += 1; continue
        if frag:
            if not dest.endswith('.md') or frag not in info(dest)[1]:
                print(f'BROKEN {f}: {href} (no anchor)'); bad += 1; continue
        print(f'ok {f}: {href}')
print('external:', ext)
print(f'{n} relative links, {bad} broken')
sys.exit(1 if bad else 0)
