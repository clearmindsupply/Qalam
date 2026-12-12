def lin(c):
    c=c/255
    return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def L(h):
    h=h.lstrip('#'); r,g,b=(int(h[i:i+2],16) for i in (0,2,4))
    return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b)
def cr(a,b):
    la,lb=L(a),L(b); hi,lo=max(la,lb),min(la,lb); return (hi+0.05)/(lo+0.05)
def over(fg,alpha,bg):
    f=[int(fg.lstrip('#')[i:i+2],16) for i in (0,2,4)]; b=[int(bg.lstrip('#')[i:i+2],16) for i in (0,2,4)]
    return '#'+''.join('%02x'%round(alpha*x+(1-alpha)*y) for x,y in zip(f,b))
T=dict(paper='#eef3ef',sheet='#fbfcf9',white='#ffffff',ink='#1c2541',ink2='#4a5578',ink3='#7c86a2',green='#2e7d4f',red='#c0392b',
 saffron='#e0a526',saffronbg='#fbf0d3',tileedge='#cbd8d1',slot='#e1e9e4',tilelip='#7a8f86',inklip='#0c1228',greenlip='#1c5737',
 redlip='#8a2a1f',saffronlip='#9a6b12',slate='#4a5578',slatelip='#333b57',track='#d9e4de',rightbg='#cdeed8',rightink='#1c5737',
 rightedge='#9fd8b3',wrongbg='#fbd9d2',wrongink='#8a2a1f',wrongedge='#f2b2a6',label='#7a5a10',greenbg='#ddefe3',redbg='#f8e3df')
claims=[
 ('ink','sheet',14.67),('ink','paper',13.45),('ink','white',15.10),
 ('ink2','sheet',7.13),('ink2','paper',6.54),('ink2','white',7.34),
 ('rightink','rightbg',6.81),('ink','rightbg',12.10),('ink2','rightbg',5.88),
 ('wrongink','wrongbg',6.56),('ink','wrongbg',11.48),('ink','saffron',6.89),
 ('white','green',5.05),('white','ink',15.10),('white','slate',7.34),('green','sheet',4.90),
 ('label','saffronbg',5.61),('ink','saffronbg',13.31),
 ('tilelip','paper',3.07),('tilelip','sheet',3.34),('tilelip','white',3.44),
 ('saffronlip','paper',4.17),('saffronlip','sheet',4.55),('saffron','paper',1.95),('saffron','sheet',2.13),
 ('inklip','paper',16.51),('greenlip','rightbg',6.81),('redlip','wrongbg',6.56),
 ('green','rightbg',4.04),('red','wrongbg',4.13),('green','track',3.87),('green','white',5.05),
 ('ink3','white',3.63),('ink3','sheet',3.52),('track','paper',1.16),('red','white',5.44),('ink','white',15.10),
 ('white','green',5.05),
]
print("CLAIMED PAIRS")
bad=0
for a,b,c in claims:
    r=cr(T[a],T[b]); ok=abs(round(r,2)-c)<=0.01
    bad+= not ok
    print(f"{a:10s} {T[a]} on {b:9s} {T[b]}  computed {r:6.2f}  claimed {c:6.2f}  {'OK' if ok else 'MISMATCH'}")
print("mismatches:",bad)
print("\nUNLISTED / EXTRA PAIRS")
extra=[('white','red','primary btn wrong state label'),('greenlip','rightbg','xp float'),
 ('ink','track','?'),('green','slot','goal ring fill vs ring track #e1e9e4'),('ink3','slot','locked glyph on locked face'),
 ('tilelip','slot','missed day circle edge vs its face'),('tilelip','track','rhombus off inset vs its fill'),
 ('saffronlip','sheet','rest day border on page'),('ink2','paper','quiet buttons in done-foot'),
 ('white','greenlip','?'),('saffron','white','saffron disc on white pill'),('ink','saffron','level plate'),
 ('tileedge','white','pill border'),('green','rightbg','right button face on correct checkbar'),
 ('red','wrongbg','wrong btn face on wrong checkbar'),('greenlip','rightbg','correct btn lip on checkbar'),
 ('redlip','wrongbg','wrong btn lip on checkbar'),('ink','sheet','focus'),('ink3','paper','node border on paper'),
 ('saffron','ink','tier rhombus reached vs ink'),('tilelip','sheet','locked seal lip'),
 ('white','saffron','?'),('ink2','sheet','weekday letters'),('green','paper','?'),('ink','greenbg','old'),('ink','ink','')]
for a,b,w in extra:
    print(f"{a:10s} on {b:10s} {cr(T[a],T[b]):6.2f}  {w}")
line=over('#8fb9aa',0.32,'#fbfcf9'); print("\nruled line colour on sheet:",line)
for a in ('ink','ink2','green'):
    print(f"{a} on ruled line {cr(T[a],line):.2f}")
margin=over('#c0392b',0.32,'#fbfcf9'); print("margin line:",margin, f"{cr(margin,T['sheet']):.2f} vs sheet")
# hover brightness on primary
def bright(h,k):
    v=[min(255,round(int(h.lstrip('#')[i:i+2],16)*k)) for i in (0,2,4)]; return '#'+''.join('%02x'%x for x in v)
print("primary hover", bright(T['ink'],1.18), f"white on it {cr('#ffffff',bright(T['ink'],1.18)):.2f}")
print("saffron hover", bright(T['saffron'],1.06), f"ink on it {cr(T['ink'],bright(T['saffron'],1.06)):.2f}")
print("disabled white on #c5cfca", f"{cr('#ffffff','#c5cfca'):.2f}")
# Gloss/ring white 45% on green etc
for face in ('green','slate'):
    ring=over('#ffffff',0.45,T[face]); print(face,'ring',ring,f"{cr(ring,T[face]):.2f}")
