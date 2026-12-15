import sys, json
def preenche(tpl, dados, out, a, b, titulo=None):
    h = open(tpl, encoding='utf-8').read(); i, j = h.index(a), h.index(b)
    h = h[:i+len(a)] + json.dumps(dados, ensure_ascii=False).replace('</', '<\\/') + h[j:]
    if titulo: h = h.replace('<title>Demonstração do sistema</title>', '<title>' + titulo + '</title>')
    open(out, 'w', encoding='utf-8').write(h)
def valida(c):
    e = []; d = c['dados']; ids = {x['id'] for x in d['cli']}; et = [x[0] for x in c['etapas']]
    if len(c['etapas']) != 6: e.append('etapas: precisa de 6')
    for x in d['cli']:
        if x['etapa'] not in et: e.append('cli %s: etapa desconhecida' % x['nome'])
    for w in d['wa']:
        if w['cli'] not in ids: e.append('wa %s: cliente nao existe' % w['id'])
        elif w['col'] != next(x for x in d['cli'] if x['id'] == w['cli'])['etapa']: e.append('wa %s: col diferente da etapa do cliente' % w['id'])
        if w['ia'] not in ('ia', 'voce', 'pede'): e.append('wa %s: ia invalido' % w['id'])
    was = {w['id'] for w in d['wa']}
    for p in d['perg']:
        if p['cli'] not in ids: e.append('perg %s: cliente nao existe' % p['id'])
        if p.get('wa') and p['wa'] not in was: e.append('perg %s: conversa nao existe' % p['id'])
    if c.get('urgente') and not any(p.get('urg') for p in d['perg']): e.append('urgente sem pergunta urg')
    for k in ('modulo', 'ag'):
        for x in d[k]:
            if x['cli'] not in ids: e.append('%s: cliente %s nao existe' % (k, x['cli']))
    if any(len(x) > 3 and x[3] == 'R$' for x in c['stats']): e.append('stats: sem valor em dinheiro (o sistema nao tem financeiro)')
    if not isinstance(c.get('agenda'), bool): e.append('agenda: true ou false')
    if c.get('agenda') is False and c.get('dados', {}).get('agenda'): e.append('agenda false: dados.agenda tem que ser []')
    for g in c.get('metas', []):
        if len(g) != 3 or g[0] not in ('seguidores','alcance','visualizacoes','interacoes','cliques','visitas') or not isinstance(g[1], (int, float)): e.append('metas: [metrica, alvo, aaaa-mm-dd]')
    st = c.get('site')
    if not st: e.append('site: falta a landing page (titulo, sub, cta, msg, servicos, avaliacoes, endereco)')
    else:
        for k in ('titulo', 'sub', 'cta', 'msg', 'servicos', 'avaliacoes', 'endereco', 'dominio'):
            if not st.get(k): e.append('site.%s: obrigatorio' % k)
        for x in st.get('servicos', []):
            if len(x) != 2: e.append('site.servicos: [nome, frase curta]')
        for x in st.get('avaliacoes', []):
            if len(x) != 3 or not isinstance(x[1], int): e.append('site.avaliacoes: [nome, nota 1-5, texto REAL do Google]')
    if c.get('etapaCliente') not in et: e.append('etapaCliente: tem que ser uma das etapas (a partir de qual a pessoa conta como cliente)')
    m = c.get('mkt', {})
    for p in m.get('posts', []):
        if p.get('tipo') not in ('arte', 'carrossel', 'stories'): e.append('mkt.posts: tipo invalido')
    for a in m.get('automacoes', []):
        if a.get('gatilho') not in ('post', 'story', 'dm') or not a.get('palavras') or not a.get('dm'): e.append('mkt.automacoes %s: gatilho, palavras e dm' % a.get('nome'))
        if not isinstance(a.get('seg'), bool): e.append('mkt.automacoes %s: seg tem que ser true/false' % a.get('nome'))
    for x in m.get('concorrentes', []):
        if len(x) != 5: e.append('mkt.concorrentes: [perfil, seguidores, posts por semana, o que deu certo, ideia]')
    D = c['docs']
    if D['clientePadrao'] not in [x['nome'] for x in d['cli']]: e.append('docs.clientePadrao nao e um cliente')
    if D['etapaPago'] not in et or any(x not in et for x in D['etapasCom']): e.append('docs: etapa desconhecida')
    for n in [D['proposta']] + D['gerados']:
        if n not in D['corpo']: e.append('docs.corpo sem "%s"' % n)
    if len(c['stats']) != 5: e.append('stats: precisa de 5')
    if len(c['modulo']['colunas']) != 3 or len(c['modulo']['ficha']) != 5: e.append('modulo: colunas 3 e ficha 5')
    if not any(len(a) > 3 and a[3] == 'robo' for a in c['ajustes']): e.append('ajustes sem a chave robo')
    if c['cal']['hoje'] not in [x[0] for x in c['cal']['dias']]: e.append('cal.dias nao contem hoje')
    return e
if __name__ == '__main__':
    modo, tpl, dados, out = sys.argv[1:5]; c = json.load(open(dados, encoding='utf-8'))
    if modo == 'demo':
        er = valida(c)
        if er: print('\n'.join(er)); sys.exit(1)
        preenche(tpl, c, out, '/*__CFG_INICIO__*/', '/*__CFG_FIM__*/', c['marca']['nome'] + ' · Demonstração do sistema')
    else:
        preenche(tpl, c, out, '/*__PROP_INICIO__*/', '/*__PROP_FIM__*/')
    print('ok')
