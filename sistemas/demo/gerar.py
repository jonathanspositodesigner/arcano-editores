#!/usr/bin/env python3
"""Monta o dados.js da demonstração a partir de um cfg.json curto (um por negócio).
Uso: python3 gerar.py cfg.json dados.js
O cfg tem só o que muda de negócio pra negócio; o resto (formato das tabelas do sistema) sai daqui.
Datas são relativas a hoje (dia 0), pra demo sempre parecer de hoje."""
import json, sys, datetime as dt, random, html, base64, hashlib

cfg = json.load(open(sys.argv[1], encoding='utf-8'))
saida = sys.argv[2]
import os
if cfg.get('pagina_arquivo'): cfg['pagina_html'] = open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), cfg['pagina_arquivo']), encoding='utf-8').read()
HOJE = dt.date.today()
AGORA = dt.datetime.now(dt.timezone(dt.timedelta(hours=-3)))
NEG = '00000000-0000-4000-8000-000000000001'
rnd = random.Random(hashlib.md5(cfg['marca']['nome'].encode()).hexdigest())
_id = [0]
def nid():
    _id[0] += 1; return _id[0]
def dia(n): return (HOJE + dt.timedelta(days=n)).isoformat()
def quando(dias=0, hora='10:00'):
    h, m = map(int, hora.split(':'))
    d = dt.datetime.combine(HOJE + dt.timedelta(days=dias), dt.time(h, m), tzinfo=dt.timezone(dt.timedelta(hours=-3)))
    return d.isoformat()

M = cfg['marca']; COR = M['cor']
def tile(texto, sub='', cor=None, w=480, h=600):
    """Imagem de exemplo (SVG) no lugar de foto de Instagram de terceiros."""
    c = cor or COR
    t = html.escape(texto[:28]); s = html.escape(sub[:34])
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient></defs><rect width="{w}" height="{h}" fill="url(#g)"/><circle cx="{w*0.78}" cy="{h*0.22}" r="{w*0.22}" fill="#fff" fill-opacity=".08"/><text x="32" y="{h-96}" font-family="Georgia,serif" font-size="34" fill="#fff">{t}</text><text x="32" y="{h-52}" font-family="Arial,sans-serif" font-size="20" fill="#fff" fill-opacity=".75">{s}</text></svg>'''
    return 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()

# ── negócio ──
etapas = cfg.get('etapas') or [["novo","Novo contato"],["conversa","Em conversa"],["marcado","Horário marcado"],["fechado","Cliente"],["atendido","Atendido"],["voltar","Hora de voltar"]]
neg = {
  'id': NEG, 'slug': cfg.get('slug', 'demo'), 'nome': M['nome'], 'ativo': True,
  'marca': {'cor': COR, 'sub': M.get('sub', ''), 'nome': M['nome'], 'sigla': M.get('sigla', ''.join(p[0] for p in M['nome'].split()[:2]).upper()),
            'cidade': M.get('cidade', ''), 'horario': M.get('horario', ''), 'endereco': M.get('endereco', ''), 'whatsapp': M.get('whatsapp', ''), 'instagram': M.get('instagram', ''), 'nicho': M.get('nicho', '')},
  'vocabulario': {}, 'etapas': etapas, 'etapa_cliente': cfg.get('etapa_cliente', etapas[3][0]),
  'agenda_ligada': cfg.get('agenda', True), 'tipos_agenda': cfg.get('tipos_agenda', {"a": "Atendimento", "c": "Avaliação", "p": "Retorno"}), 'fuso': 'America/Sao_Paulo',
  'ia': {'folga': True, 'grupos': False, 'ligada': True, 'instagram': True, 'espera_s': 12, 'transcrever': True},
  'redes': {'chave_salva': True, 'instagram_usuario': M.get('instagram', '').lstrip('@'), 'instagram_account_id': 'demo', 'instagram_foto': '', 'facebook_nome': M['nome']},
  'site': cfg.get('site', {}), 'dominio': None, 'limites': {'por_hora': 60}, 'criado_em': quando(-30), 'atualizado_em': quando(0)
}
T = {'negocios': [neg]}
def lin(tabela, **k):
    k.setdefault('negocio_id', NEG); T.setdefault(tabela, []).append(k); return k

# ── clientes, conversas e agenda (gestão + atendimento) ──
cli_ids = {}
for i, c in enumerate(cfg.get('clientes', [])):
    k = nid() + 100
    cli_ids[c['nome']] = k
    lin('clientes', id=k, nome=c['nome'], telefone=c.get('telefone'), instagram=c.get('instagram'), canal=c.get('canal', 'WhatsApp'), etapa=c['etapa'],
        interesse=c.get('interesse'), nascimento=(c['nascimento'].replace('TODAY', HOJE.strftime('%m-%d')) if c.get('nascimento') else None), cidade=c.get('cidade', M.get('cidade')), obs=c.get('obs'), origem=c.get('origem', {}),
        ja_falou=True, virou_cliente_em=quando(-c.get('dias', 3)) if c['etapa'] in [e[0] for e in etapas[3:]] else None,
        ultima_conversa=quando(-c.get('dias', 1), c.get('hora', '10:00')), criado_em=quando(-c.get('dias', 1) - 2), atualizado_em=quando(-c.get('dias', 1)), wa_ids=[])
    for j, t in enumerate(c.get('historico', [])):
        lin('linha_do_tempo', id=nid() + 5000, cliente_id=k, quando=quando(-c.get('dias', 1) - 1 + j * 0, '09:%02d' % (10 + j)), texto=t, origem='sistema' if j == 0 else 'ia')
for a in cfg.get('agenda_itens', []):
    ini = quando(a['dia'], a['hora']); fim = (dt.datetime.fromisoformat(ini) + dt.timedelta(minutes=a.get('min', 60))).isoformat()
    lin('agenda', id=nid() + 7000, cliente_id=cli_ids.get(a.get('cliente')), inicio=ini, fim=fim, titulo=a['titulo'], tipo=a.get('tipo', 'a'), status=a.get('status', 'marcado'), obs=None, criado_por=a.get('por', 'ia'), criado_em=quando(-1))
for d in range(1, 7):
    if d in cfg.get('dias_atende', [1, 2, 3, 4, 5]):
        lin('disponibilidade', id=nid() + 8000, dia_semana=d, inicio=cfg.get('abre', '09:00') + ':00', fim=cfg.get('fecha', '18:00') + ':00', duracao_min=cfg.get('duracao', 60))
for p in cfg.get('perguntas', []):
    lin('perguntas', id=nid() + 9000, conversa_id=None, cliente_id=cli_ids.get(p.get('cliente')), canal=p.get('canal', 'WhatsApp'), contato=p.get('contato', ''), pergunta=p['pergunta'], motivo=p.get('motivo'),
        urgente=p.get('urgente', False), resposta=None, ensinar=True, status='aberta', criado_em=quando(0, p.get('hora', '09:40')), respondido_em=None)

# ── base da atendente ──
for i, t in enumerate(cfg.get('instrucoes', [])):
    lin('instrucoes', id=nid() + 10000, texto=t, ordem=i, ativo=True, criado_em=quando(-20))
for a in cfg.get('aprendeu', []):
    lin('aprendizado', id=nid() + 11000, quando=quando(-a.get('dias', 1)), tipo='resposta', pergunta=a['pergunta'], texto=a['resposta'], ativo=True)
lin('conversa_inicial', situacao='pronta', respostas=[], anteriores={}, regras_ids=[], atualizado_em=quando(-20))
for r in cfg.get('mensagens', []):
    lin('mensagens_regras', id=nid() + 12000, nome=r['nome'], gatilho=r['gatilho'], dias=r.get('dias', 0), hora=r.get('hora', '09:00') + ':00', texto=r['texto'], ligada=True, precisa_aprovar=False)
lin('computadores', pc='demo', versao='1.0.33', visto_em=AGORA.isoformat())

# ── marketing: posts, chats, página, Instagram ──
def doc_css():
    f = cfg.get('fontes', ['Playfair Display', 'Inter'])
    fam = '&'.join('family=' + x.replace(' ', '+') + ':wght@400;600;700' for x in f)
    return f"<style>@import url('https://fonts.googleapis.com/css2?{fam}&display=swap');</style>"
def card(i, n, titulo, texto, fundo=None, claro=False):
    f = cfg.get('fontes', ['Playfair Display', 'Inter'])
    bg = fundo or (COR if i % 2 == 0 else '#f6f1ee'); fg = '#fff' if (bg == COR or claro is False and bg != '#f6f1ee') else '#1d1d1d'
    if bg == '#f6f1ee': fg = '#1d1d1d'
    return (f'<div style="position:relative;width:1080px;height:1350px;overflow:hidden;background:{bg};font-family:\'{f[1]}\',sans-serif;color:{fg}">'
            f'<div style="position:absolute;left:80px;top:80px;font-size:26px;letter-spacing:4px;text-transform:uppercase;opacity:.7">{html.escape(M["nome"])}</div>'
            f'<div style="position:absolute;right:80px;top:80px;font-size:26px;opacity:.7">{i + 1:02d} / {n:02d}</div>'
            f'<div style="position:absolute;left:80px;right:80px;top:430px;font-family:\'{f[0]}\',serif;font-size:{96 if i == 0 else 78}px;line-height:1.05;font-weight:700">{html.escape(titulo)}</div>'
            f'<div style="position:absolute;left:80px;right:140px;top:{820 if i == 0 else 760}px;font-size:38px;line-height:1.4">{html.escape(texto)}</div>'
            f'<div style="position:absolute;left:80px;bottom:80px;font-size:26px;opacity:.7">{html.escape(M.get("instagram", ""))}</div>'
            + ('<div style="position:absolute;right:80px;bottom:72px;font-size:30px;font-weight:600">arrasta &#8594;</div>' if i == 0 and n > 1 else '') + '</div>')
def montar_post(p):
    if p.get('html'): return p['html']  # cards desenhados de verdade (formato do designer do sistema)
    cs = p['cards']; return [card(i, len(cs), c[0], c[1]) for i, c in enumerate(cs)]
def css_post(p): return p.get('css') or doc_css()
dz = cfg.get('designer_chat')
lista_posts = ([dict(cfg['designer_chat']['post'], status='aprovar', dia=1)] if dz else []) + cfg.get('posts', [])
id_post_chat = None
for k, p in enumerate(lista_posts):
    lin('posts', id=nid() + 13000, dia=dia(p.get('dia', k + 1)), tipo=p.get('tipo', 'carrossel' if len(p['cards']) > 1 else 'arte'), titulo=p['titulo'], legenda=p['legenda'],
        midias=[], cards=montar_post(p), css=css_post(p), hora=p.get('hora', '18:00') + ':00', redes={'instagram': True, 'tiktok': False}, status=p.get('status', 'aprovar'),
        ajuste=None, zernio_post_id=None, erro=None, criado_em=quando(-1), atualizado_em=quando(-1), vaga=None, trabalhando_em=None, tentativas=0)
    if dz and k == 0: id_post_chat = T['posts'][-1]['id']
if dz:
    pd = dz['post']
    lin('chats_ia', id=501, agente='designer', titulo=dz['pedido'][:60], criado_em=quando(-1), atualizado_em=quando(-1), instagram=None, referencias=None, pagina_versao=None, mensagens=[
        {'de': 'eu', 'em': quando(-1, '14:02'), 'texto': dz['pedido'], 'anexos': []},
        {'de': 'ia', 'em': quando(-1, '14:03'), 'texto': dz['resposta_plano'], 'plano': {'tipo': pd.get('tipo', 'carrossel'), 'titulo': pd['titulo'], 'legenda': pd['legenda'], 'cards': [{'titulo': 'Card %d' % (i + 1), 'texto': c[0] + ': ' + c[1]} for i, c in enumerate(pd['cards'])]}},
        {'de': 'eu', 'em': quando(-1, '14:05'), 'texto': 'ROTEIRO APROVADO', 'mostrar': 'Roteiro aprovado. Pode criar.', 'anexos': []},
        {'de': 'ia', 'em': quando(-1, '14:09'), 'texto': dz['resposta_post'], 'post': {'tipo': pd.get('tipo', 'carrossel'), 'titulo': pd['titulo'], 'legenda': pd['legenda'], 'css': css_post(pd), 'cards': montar_post(pd), 'salvo': id_post_chat}},
    ])
if cfg.get('pagina_html'):
    lin('paginas_venda', id=601, titulo='Primeira página', html=cfg['pagina_html'], origem='ia', publicada=True, criado_em=quando(-2))
    lin('chats_ia', id=502, agente='pagina', titulo='Criar minha página de vendas', criado_em=quando(-2), atualizado_em=quando(-2), instagram=None, referencias=None, pagina_versao=601, mensagens=[
        {'de': 'eu', 'em': quando(-2, '10:00'), 'texto': 'Criar minha página de vendas.', 'mostrar': 'Criar minha página de vendas.', 'anexos': []},
        {'de': 'ia', 'em': quando(-2, '10:06'), 'texto': cfg.get('pagina_resposta', 'Montei a primeira página com a sua identidade visual.'), 'pagina': {'titulo': 'Primeira página', 'versao': 601}}])

# Instagram: números, posts do perfil, atendimento no Direct e comentários
seg = cfg.get('seguidores', 3200)
for d in range(30):
    lin('metricas_dia', dia=dia(-d), seguidores=seg - d * rnd.randint(1, 4), alcance=rnd.randint(250, 900), visualizacoes=rnd.randint(900, 4000), interacoes=rnd.randint(20, 90), visitas=rnd.randint(15, 60), cliques=rnd.randint(1, 9), bruto=None, lido_em=quando(0, '08:00'))
pp = []
for k, p in enumerate(cfg.get('posts_perfil', [])):
    v = rnd.randint(600, 6000)
    pp.append({'id': 'demo%d' % k, 'url': '#', 'tipo': p.get('tipo', 'reels'), 'quando': quando(-(k * 4 + 2), '18:30'), 'legenda': p['legenda'], 'thumb': tile(p['legenda'], M.get('instagram', '')),
               'n': {'views': v, 'alcance': int(v * .55), 'curtidas': int(v * .05), 'comentarios': rnd.randint(2, 30), 'salvos': rnd.randint(0, 25), 'compart': rnd.randint(0, 20), 'visitas': rnd.randint(0, 30), 'seguiram': rnd.randint(0, 12), 'taxa': round(rnd.uniform(3, 9), 1), 'atualizado': AGORA.isoformat()}})
lin('metricas_extras', chave='posts_perfil', dados={'de': dia(-29), 'ate': dia(0), 'itens': pp, 'sem_numeros': False}, lido_em=AGORA.isoformat())
lin('metricas_extras', chave='totais_30d', dados={'reach': 11800, 'views': 52300, 'deixaram': 31, 'seguiram': 142, 'profile_views': 1240, 'website_clicks': 64, 'accounts_engaged': 410, 'profile_links_taps': 58, 'total_interactions': 1630}, lido_em=AGORA.isoformat())
lin('metricas_extras', chave='por_formato', dados={'itens': [{'value': 6200, 'dimension': 'REEL'}, {'value': 3900, 'dimension': 'CAROUSEL_CONTAINER'}, {'value': 1500, 'dimension': 'POST'}, {'value': 7400, 'dimension': 'STORY'}]}, lido_em=AGORA.isoformat())
lin('metricas_extras', chave='melhor_horario', dados={'slots': [{'hour': 19, 'post_count': 3, 'day_of_week': 2, 'avg_engagement': 64}, {'hour': 12, 'post_count': 2, 'day_of_week': 4, 'avg_engagement': 51}, {'hour': 18, 'post_count': 4, 'day_of_week': 1, 'avg_engagement': 43}, {'hour': 20, 'post_count': 2, 'day_of_week': 5, 'avg_engagement': 38}]}, lido_em=AGORA.isoformat())
for e in cfg.get('instagram_entrada', []):
    lin('instagram_entrada', id=nid() + 14000, evento='demo', tipo=e.get('tipo', 'dm'), conversa_zernio=None, post_id=None, comentario_id=None, autor=e['autor'], nome=e.get('nome'), texto=e['texto'],
        status=e.get('status', 'respondida'), resposta=e.get('resposta'), erro=None, criado_em=quando(0, e.get('hora', '10:00')), tratado_em=quando(0, e.get('hora', '10:00')))
for a in cfg.get('automacoes', []):
    lin('automacoes', id=nid() + 15000, nome=a['nome'], gatilho='comment', post_plataforma=None, onde='Todos os posts', palavras=a['palavras'], respostas_publicas=a.get('publicas', ['Te mandei no Direct!']),
        mensagem_dm=a['mensagem'], botao_texto=a.get('botao', 'Quero agendar'), botao_link='#', so_seguidores=True, fluxo=None, ligada=True, sincronizar=False, zernio_id='demo', disparos=a.get('disparos', 37), conversas=a.get('conversas', 21), erro=None, atualizado_em=quando(-3), cliques=a.get('cliques', 12))
# Fluxos do WhatsApp (automação): árvore do editor do painel + o formato do motor da extensão (igual ao fxCompilar do app.js)
def fx_compilar(arv):
    blocos, lig = [{'id': 'g', 'tipo': 'gatilho'}], []
    def liga(de, para, saida='padrao'):
        if de and para: lig.append({'de': de, 'para': para, 'saida': saida})
    def lista(l, depois):
        prox = depois
        for p in reversed(l): prox = item(p, prox)
        return prox
    def item(p, depois):
        i, t = p['id'], p['tipo']
        if t == 'texto': blocos.append({'id': i, 'tipo': 'texto', 'dados': {'texto': p['texto']}}); liga(i, depois); return i
        if t == 'esperar': blocos.append({'id': i, 'tipo': 'esperar', 'minutos': p.get('min', 1)}); liga(i, depois); return i
        if t == 'mover': blocos.append({'id': i, 'tipo': 'moverColuna', 'dados': {'etapa': p['etapa']}}); liga(i, depois); return i
        if t == 'humano': blocos.append({'id': i, 'tipo': 'passarHumano', 'dados': {}}); return i
        if t == 'fim': blocos.append({'id': i, 'tipo': 'encerrar'}); return i
        if t == 'pergunta':
            qr = i + '_r'
            txt = p['texto'] + ('\n\n' + '\n'.join(f"{k + 1}. {o['rotulo']}" for k, o in enumerate(p['opcoes'])) if p.get('numerar', True) and p['opcoes'] else '')
            blocos.append({'id': i, 'tipo': 'texto', 'dados': {'texto': txt}})
            blocos.append({'id': qr, 'tipo': 'quandoResponder', 'opcoes': [{'numero': k + 1, 'palavras': [o['rotulo']] + o.get('palavras', []), 'saida': 'o%d' % k} for k, o in enumerate(p['opcoes'])]})
            liga(i, qr)
            for k, o in enumerate(p['opcoes']): liga(qr, lista(o['passos'], depois), 'o%d' % k)
            liga(qr, lista(p.get('senao', []), depois), 'outro')
            return i
        return depois
    liga('g', lista(arv['passos'], None))
    return {'gatilho': {'tipo': arv['gatilho']['tipo'], 'palavras': arv['gatilho'].get('palavras', [])}, 'blocos': blocos, 'ligacoes': lig}
def fx_ids(l, pre):
    for k, p in enumerate(l):
        p.setdefault('id', f'{pre}{k}')
        if p['tipo'] == 'pergunta':
            p.setdefault('numerar', True); p.setdefault('senao', [])
            for j, o in enumerate(p['opcoes']): o.setdefault('palavras', []); fx_ids(o['passos'], f"{p['id']}o{j}_")
            fx_ids(p['senao'], p['id'] + 's_')
for k, f in enumerate(cfg.get('fluxos', [])):
    arv = {'gatilho': f['gatilho'], 'passos': f['passos']}; fx_ids(arv['passos'], 'f%dp' % k)
    lin('fluxos', id='fx%d' % (k + 1), nome=f['nome'], ativo=f.get('ativo', True), prioridade=k, desenho={**fx_compilar(arv), 'arvore': arv},
        disparos=f.get('disparos', 64), terminaram=f.get('terminaram', 41), passaram=f.get('passaram', 12), criado_em=quando(-10), atualizado_em=quando(-3))
for l in [['Bio do Instagram', 'instagram', 'bio'], ['Link nos stories', 'instagram', 'stories'], ['Perfil no Google', 'google', 'perfil'], ['QR code impresso', 'qrcode', 'impresso']]:
    lin('links', id=nid() + 16000, nome=l[0], source=l[1], medium=l[2], campaign='', criado_em=quando(-30))

# Pesquisa de mercado (concorrentes)
cz = cfg.get('concorrentes', [])
for k, c in enumerate(cz):
    posts = [{'url': '#', 'tipo': 'reels' if j % 3 else 'carrossel', 'thumb': tile(c['nome'].split('|')[0], c['perfil']), 'views': rnd.randint(800, 9000), 'quando': quando(-(j * 6 + 1)), 'legenda': c['funciona'][:80], 'curtidas': rnd.randint(40, 400), 'comentarios': rnd.randint(3, 60)} for j in range(6)]
    melhor = max(posts, key=lambda x: x['curtidas'] + 2 * x['comentarios'])
    lin('concorrentes_ref', id=nid() + 17000, perfil=c['perfil'], nota=c.get('nota', ''), origem='ia', erro=None, lido_em=quando(-2), criado_em=quando(-2),
        dados={'bio': c.get('bio', ''), 'foto': tile(c['nome'][:2], '', '#555', 160, 160), 'nome': c['nome'], 'posts': posts, 'melhor': melhor, 'seguidores': c['seguidores'], 'posts_total': rnd.randint(150, 900),
               'media_curtidas': rnd.randint(60, 300), 'posts_por_semana': c.get('por_semana', 1), 'media_comentarios': rnd.randint(4, 30)},
        pesquisa={'nome': c['nome'], 'tipo': 'regiao', 'cidade': c.get('cidade', M.get('cidade')), 'achados': c.get('achados', [])})
    lin('concorrentes', id=nid() + 18000, semana=dia(-HOJE.weekday()), perfil=c['perfil'], nome=c['nome'], seguidores=str(c['seguidores']), posts_semana=c.get('por_semana', 1),
        post={'link': '#', 'tipo': melhor['tipo'], 'titulo': melhor['legenda'], 'curtidas': melhor['curtidas'], 'comentarios': melhor['comentarios']}, ideia=c['ideia'], criado_em=quando(-2))
an = cfg.get('analise_concorrentes', {})
lin('concorrentes_pesquisa', situacao='pronto', abertura='', perguntas=[], respostas=[], etapa=None, achados=[c['perfil'] for c in cz], erro=None, pedido=None, feito_em=quando(-2), atualizado_em=quando(-2),
    analise={'resumo': an.get('resumo', ''), 'comuns': an.get('comuns', []), 'falta': an.get('falta', []), 'fazer': an.get('fazer', []),
             'concorrentes': [{'perfil': c['perfil'], 'fazendo': c['fazendo'], 'funciona': c['funciona'], 'ideia': c['ideia']} for c in cz]})

dados = {
  'tabelas': T,
  'painel': {'sumidos': cfg.get('sumidos', 4), 'assuntos': [], 'novos_hoje': cfg.get('novos_hoje', 3), 'ia_resolveu': cfg.get('ia_resolveu', 11), 'whatsapp_hoje': cfg.get('whatsapp_hoje', 14), 'conversas_hoje': cfg.get('conversas_hoje', 17), 'aprendeu_semana': len(cfg.get('aprendeu', []))},
  'funil': cfg.get('funil', {'visitas': 186, 'cliques': 41, 'conversas': 33, 'clientes': 9, 'campanhas': [], 'origens': [
      {'source': 'instagram', 'medium': 'bio', 'visitas': 112, 'cliques': 27, 'conversas': 22, 'clientes': 6}, {'source': 'instagram', 'medium': 'stories', 'visitas': 48, 'cliques': 10, 'conversas': 8, 'clientes': 2},
      {'source': 'google', 'medium': 'perfil', 'visitas': 26, 'cliques': 4, 'conversas': 3, 'clientes': 1}]}),
  'respostas': cfg.get('respostas', {}),
  'zernio': {'metricas': {'ok': True}, 'posts_situacao': {'ok': True}, 'automacoes_numeros': {'ok': True}, 'posts_perfil': {'ok': True}, 'concorrentes_ler': {'ok': True}},
}
ap = cfg.get('analise_posts') or {}
dados['respostas'].setdefault('analise_posts', {'v': 2, 'resumo': ap.get('resumo', 'Os vídeos foram os mais vistos do mês e os carrosséis os mais salvos. Quem salva volta pra agendar: vale manter os dois formatos.'),
  'funciona': ap.get('funciona', ['Vídeos curtos mostrando o procedimento: os mais vistos do período', 'Carrosséis com dicas: os mais salvos']),
  'melhorar': ap.get('melhorar', ['Fotos paradas tiveram bem menos alcance que a média']),
  'fazer': ap.get('fazer', ['Poste 1 vídeo e 1 carrossel por semana', 'Publique perto das 19h, quando o público mais interage', 'Termine todo post chamando pro WhatsApp']),
  'ideias': ap.get('ideias', [{'tipo': 'carrossel', 'ideia': 'Os 3 erros mais comuns de quem cuida da pele em casa'}, {'tipo': 'arte', 'ideia': 'Convite pra avaliação gratuita da semana'}, {'tipo': 'stories', 'ideia': 'Bastidores de um atendimento'}])})
dados['respostas'].setdefault('automacao', {'nome': 'Direct de agendamento', 'gatilho': 'comment', 'post': None, 'palavras': ['AGENDA'], 'mensagem_dm': 'Oi {{first_name}}! Toca no botão e escolhe o melhor horário pelo WhatsApp.', 'botao_texto': 'Ver horários', 'botao_link': '#', 'respostas_publicas': ['Te mandei no Direct!', 'Corre no Direct!', 'Já te mandei!'], 'so_seguidores': True, 'explicacao': 'Quem comentar AGENDA recebe o link do WhatsApp no Direct.'})
if dz:  # o designer da demo responde com o mesmo post de exemplo
    dados['respostas'].setdefault('designer', {'texto': dz['resposta_post'], 'post': {'tipo': dz['post'].get('tipo', 'carrossel'), 'titulo': dz['post']['titulo'], 'legenda': dz['post']['legenda'], 'css': css_post(dz['post']), 'cards': montar_post(dz['post'])}})
cfg_sem_pagina = {k: v for k, v in cfg.items() if k != 'pagina_arquivo'}
open(saida, 'w', encoding='utf-8').write('window.DEMO_DADOS = ' + json.dumps(dados, ensure_ascii=False) + ';\n/* dados pro "Criar cliente" do painel: */\nwindow.DEMO_CFG = /*__CFG_INICIO__*/' + json.dumps(cfg_sem_pagina, ensure_ascii=False).replace('*/', '*\\/') + '/*__CFG_FIM__*/;\n')
print('ok', saida, sum(len(v) for v in T.values()), 'linhas')
