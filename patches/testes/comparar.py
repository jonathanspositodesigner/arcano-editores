import json,sys
S=(sys.argv[1] if len(sys.argv) > 1 else '.') + '/'
a=json.load(open(S+'bat-antigo.json')); n=json.load(open(S+'bat-novo.json'))
def st(x):
    if not isinstance(x,dict): return str(x)[:70]
    if not x.get('ok'): return 'ERRO-script: '+str(x.get('erro'))[:110]
    r=x.get('r')
    if isinstance(r,dict) and 'ok' in r: return 'ok' if r['ok'] else 'erro: '+str(r.get('erro'))[:110]
    return 'ok'
iguais=dif=0
for k in list(dict.fromkeys(list(a.keys())+list(n.keys()))):
    sa,sn=st(a.get(k)),st(n.get(k))
    if sa==sn: iguais+=1
    else:
        dif+=1; print('!! '+k.ljust(26), '| antigo:', sa, '| novo:', sn)
print('iguais', iguais, 'diferentes', dif, 'total antigo', len(a), 'novo', len(n))
print('erros iguais nos dois:', sum(1 for k in a if st(a.get(k))==st(n.get(k)) and st(a.get(k))!='ok' and k not in ('console',)))
