import json,sys
for fn in sys.argv[1:]:
    print('#####',fn)
    for l in open(fn):
        e=json.loads(l); g=e.get; k=e['kind']
        if k in ('pad-skipped','line-skipped'): print(e['i'],k,g('aria'),'|',g('prompt','')[:100],'| model',g('model'),'| said',g('said',[])[-2:])
        elif k=='run': print('RUN',g('u0'),g('u1'),g('log')[:5],g('claude'))
        else: print(e['i'],k,json.dumps({x:y for x,y in e.items() if x not in ('tag','i','item','kind')},ensure_ascii=False)[:420])
