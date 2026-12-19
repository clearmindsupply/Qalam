import sys
def lin(c):
    c/=255
    return c/12.92 if c<=0.03928 else ((c+0.055)/1.055)**2.4
def L(h):
    h=h.lstrip('#'); r,g,b=(int(h[i:i+2],16) for i in (0,2,4))
    return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b)
def cr(a,b):
    la,lb=L(a),L(b); hi,lo=max(la,lb),min(la,lb); return (hi+0.05)/(lo+0.05)
def blend(fg,bg,a):
    f=fg.lstrip('#'); b=bg.lstrip('#')
    return '#'+''.join('%02x'%round(int(f[i:i+2],16)*a+int(b[i:i+2],16)*(1-a)) for i in (0,2,4))
T=dict(paper='#eef3ef',sheet='#fbfcf9',white='#ffffff',ink='#1c2541',ink2='#4a5578',ink3='#7c86a2',red='#c0392b',green='#2e7d4f',saffron='#e0a526',
 saffronbg='#fbf0d3',tileedge='#cbd8d1',slot='#e1e9e4',tilelip='#7a8f86',inklip='#0c1228',greenlip='#1c5737',redlip='#8a2a1f',saffronlip='#9a6b12',
 slate='#4a5578',slatelip='#333b57',track='#d9e4de',rightbg='#cdeed8',rightink='#1c5737',rightedge='#9fd8b3',wrongbg='#fbd9d2',wrongink='#8a2a1f',wrongedge='#f2b2a6',
 cardlabel='#7a5a10',ruled=None)
T['ruled']=blend('#8fb9aa',T['sheet'],0.32)
T['ray']=blend('#e0a526',T['sheet'],0.30)
claims=[
# MER-02 section 10 text
('ink','sheet',14.67),('ink','paper',13.45),('ink','white',15.10),('ink2','sheet',7.13),('ink2','paper',6.54),('ink2','white',7.34),
('rightink','rightbg',6.81),('ink','rightbg',12.10),('ink2','rightbg',5.88),('wrongink','wrongbg',6.56),('ink','wrongbg',11.48),('ink','saffron',6.89),
('white','green',5.05),('white','ink',15.10),('white','slate',7.34),('green','sheet',4.90),('cardlabel','saffronbg',5.61),('ink','saffronbg',13.31),
# non-text
('tilelip','paper',3.07),('tilelip','sheet',3.34),('tilelip','white',3.44),('saffronlip','paper',4.17),('saffronlip','sheet',4.55),('inklip','paper',16.51),
('greenlip','rightbg',6.81),('redlip','wrongbg',6.56),('green','rightbg',4.04),('red','wrongbg',4.13),('green','track',3.87),('green','white',5.05),('ink3','white',3.63),
('ink3','sheet',3.52),('saffron','paper',1.95),('saffron','sheet',2.13),
# 4.4 seal glyphs
('white','green',5.05),('white','slate',7.34),('white','ink',15.10),('ink','saffron',6.89),
# addendum 6
('ink2','saffronbg',6.47),('ink','ruled',11.81),('ink','ray',11.79),('ink2','ruled',5.74),('red','white',5.44),('red','paper',4.84),
]
bad=0
for a,b,c in claims:
    v=cr(T[a],T[b]); ok=abs(round(v,2)-c)<=0.011
    if not ok: bad+=1
    print(f'{a:10s} on {b:10s} {v:6.2f} claimed {c:6.2f} {"ok" if ok else "MISMATCH"}')
print('ruled',T['ruled'],'ray',T['ray'])
print('mismatches',bad)
extra=[('white','red'),('ink2','track'),('ink3','paper'),('ink2','slot'),('ink','track'),('white','green'),('rightink','white'),('greenlip','white'),('saffronlip','white'),
('ink','tileedge'),('ink2','saffron'),('ink3','slot'),('white','inklip'),('ink','slot'),('white','saffron'),('green','paper'),('green','sheet'),('ink3','track'),('wrongedge','wrongbg'),('ink2','wrongbg'),('ink2','sheet')]
for a,b in extra: print('extra',a,'on',b,round(cr(T[a],T[b]),2))
