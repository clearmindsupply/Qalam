# IV&V TO-23: recompute every ratio in addendum section 6 with the WCAG 2 relative-luminance formula.
def hx(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def lin(c):
    c = c / 255; return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def L(rgb):
    r, g, b = (lin(x) for x in rgb); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def blend(fg, a, bg):
    return tuple(round(a * f + (1 - a) * b) for f, b in zip(hx(fg), hx(bg)))
def c(a, b):
    a = a if isinstance(a, tuple) else hx(a); b = b if isinstance(b, tuple) else hx(b)
    la, lb = L(a), L(b); return (max(la, lb) + .05) / (min(la, lb) + .05)
T = dict(ink='#1c2541', ink2='#4a5578', white='#ffffff', paper='#eef3ef', sheet='#fbfcf9', saffron='#e0a526', saffronbg='#fbf0d3',
         rightink='#1c5737', rightbg='#cdeed8', wrongink='#8a2a1f', wrongbg='#fbd9d2', green='#2e7d4f', red='#c0392b', track='#d9e4de',
         tilelip='#7a8f86', saffronlip='#9a6b12', wrongedge='#f2b2a6', rightedge='#9fd8b3', rulestrong='#8fb9aa')
rule = blend(T['rulestrong'], .32, T['sheet']); rays = blend(T['saffron'], .30, T['sheet']); margin = blend(T['red'], .32, T['white'])
print('rule blend', '#%02x%02x%02x' % rule, 'rays blend', '#%02x%02x%02x' % rays, 'margin on white', '#%02x%02x%02x' % margin)
claims = [
 ('ink/white', T['ink'], T['white'], 15.10), ('ink/paper', T['ink'], T['paper'], 13.45), ('ink-2/white', T['ink2'], T['white'], 7.34),
 ('ink-2/saffron-bg', T['ink2'], T['saffronbg'], 6.47), ('right-ink/right-bg', T['rightink'], T['rightbg'], 6.81), ('ink/saffron', T['ink'], T['saffron'], 6.89),
 ('ink/sheet', T['ink'], T['sheet'], 14.67), ('ink/rule', T['ink'], rule, 11.81), ('ink/rays', T['ink'], rays, 11.79), ('ink-2/sheet', T['ink2'], T['sheet'], 7.13),
 ('ink-2/rule', T['ink2'], rule, 5.74), ('wrong-ink/wrong-bg', T['wrongink'], T['wrongbg'], 6.56), ('white/green', T['white'], T['green'], 5.05),
 ('green/white', T['green'], T['white'], 5.05), ('red/white', T['red'], T['white'], 5.44), ('ink-2 outline/white', T['ink2'], T['white'], 7.34),
 ('red/paper', T['red'], T['paper'], 4.84), ('green/right-bg', T['green'], T['rightbg'], 4.04), ('green/track', T['green'], T['track'], 3.87),
 ('tile-lip/paper', T['tilelip'], T['paper'], 3.07), ('saffron-lip/paper', T['saffronlip'], T['paper'], 4.17),
 ('NR wrong-edge/wrong-bg', T['wrongedge'], T['wrongbg'], 1.36), ('NR white/wrong-bg', T['white'], T['wrongbg'], 1.32), ('NR margin/white', margin, T['white'], 1.64),
 ('NR right-edge/paper', T['rightedge'], T['paper'], 1.44), ('NR saffron/sheet', T['saffron'], T['sheet'], 2.13),
]
bad = 0
for name, a, b, want in claims:
    got = c(a, b); ok = abs(round(got, 2) - want) < 0.005
    bad += not ok
    print(f'{name:26s} {got:6.3f} claimed {want:5.2f} {"ok" if ok else "MISMATCH"}')
print('mismatches:', bad)
# pairs the addendum's own design creates that its table does not list
extra = [('ink-2 italic tr on white (in table as ink-2/white)', T['ink2'], T['white']), ('saffron burst nuqta on white drawer face', T['saffron'], T['white']),
         ('ink on right-bg (RR detail)', T['ink'], T['rightbg']), ('ink on wrong-bg (match note in wrong bar?)', T['ink'], T['wrongbg']),
         ('saffron ring stroke on sheet (perfect mark)', T['saffron'], T['sheet']), ('green connector on sheet (unit row)', T['green'], T['sheet']),
         ('ink-2 on paper (slip-note if outside slip)', T['ink2'], T['paper']), ('ink-2 on right-bg', T['ink2'], T['rightbg'])]
for name, a, b in extra: print(f'extra {name:55s} {c(a, b):6.3f}')
