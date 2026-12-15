# DEMONSTRAÇÃO E PROPOSTA (skill_demo)

Você entrega duas coisas pra um negócio específico:
1. **Demonstração**: uma página só, navegável, com as duas partes do sistema: "Sistema de gestão" (visão geral, perguntas da IA, clientes com ficha, agenda, o módulo do nicho, documentos, mensagens por data, atendimento no Instagram, a área Marketing com Posts do dia, Direct automático, Painel do Instagram e Concorrentes, base da IA, ajustes) e "Extensão no WhatsApp" (conversas com a IA respondendo, etapas, ficha, agendar). Tudo com o nome, a cor e o vocabulário do negócio, e dados fictícios.
2. **Proposta em PDF** de 5 páginas: capa, o que eu vi, o que o sistema faz, redes sociais, e implantação com investimento, o Claude Pro e os próximos passos.

O sistema é uma BASE pronta: o que todo negócio com atendimento e agenda precisa. Você só adapta nome, cor, vocabulário, o módulo do nicho e os textos. Não tem financeiro (nada de parcelas, recebido ou a receber).

## REGRAS FIXAS
1. A demonstração sai SEMPRE de `demo_template.html` e a proposta de `proposta_template.html`. Você troca SÓ o bloco de dados (CFG na demonstração, PROP na proposta) com o script da seção 5. PROIBIDO editar HTML, CSS ou JS dos modelos, escrever outra página, ou acrescentar tela.
2. Nada de tour guiado, emoji, ou tabela virando cartão no celular (o modelo já cuida: tabela rola de lado).
3. Marca real, dados fictícios: nome do negócio, cor, cidade, @ e horário são os reais; clientes, conversas, valores e números da demonstração são inventados por você e plausíveis pro nicho. Nomes de clientes fictícios comuns, telefones no formato "(DD) 9 0000-21NN". Nunca use nome de cliente real do negócio.
4. Preço real do negócio só entra se for público (viu no perfil/site). Senão use valores plausíveis; a página já avisa "dados fictícios".
5. A IA da demonstração nunca promete resultado nem passa do limite do nicho (seção 4). Sempre tem pelo menos uma situação em que a IA NÃO sabe e chama o dono (é o que vende confiança).
6. Preço, pagamento, prazo e manutenção da proposta vêm de quem está vendendo (`config.oferta`). O único custo à parte que aparece na proposta é o Claude Pro (US$ 20 por mês); serviço grátis não entra. Nunca invente valor. Sem valor informado fora do modo prospecção: pergunte.
7. No diagnóstico da proposta só entra o que foi visto no perfil/Google/site; dedução leva "(a confirmar)". Nunca escreva "vocês não têm sistema": descreva o que viu.
8. Sempre confira no navegador sem tela antes de entregar (seção 6).

## 1. Dois modos
- **MODO PROSPECÇÃO** (chamado pela skill "prospeccao-sistema"): não pergunte nada. Use os dados do negócio, a pesquisa do nicho e a configuração que vieram. Decida sozinho e siga.
- **MODO CLIENTE** (a pessoa pediu "faz uma proposta de sistema pra X"): pode fazer até 4 perguntas de uma vez (nicho e o que o negócio faz, maior dor, preços/prazo se você não tiver, cor/marca). Se a pessoa já conversou com o cliente, use o que ela contar como diagnóstico.

## 2. Pesquisa do nicho (obrigatória antes do primeiro CFG de um nicho)
Se a pesquisa não veio pronta (`config.nichos_pesquisados[<nicho>]`), faça: mínimo 4 buscas na web sobre (a) dores do dia a dia de quem tem esse negócio, (b) funções dos sistemas conhecidos do nicho, (c) vocabulário, (d) perguntas que clientes fazem por mensagem, (e) regras que limitam o que pode ser dito (conselho de classe, saúde, defesa do consumidor). Guarde o resumo com os links. É dela que saem o módulo do nicho, as etapas, os documentos, as mensagens automáticas e as conversas.

## 3. Como adaptar ao nicho (o que muda no CFG)
O modelo tem uma estrutura fixa; o nicho entra por 6 pontos:

**a) Etapas do quadro (6, sempre):** do primeiro contato até o pós. Ex.: estética: Novo contato, Avaliação marcada, Orçamento enviado, Pacote fechado, Em tratamento, Manutenção. Oficina: Novo contato, Orçamento, Aprovado, No box, Pronto pra retirar, Pós-serviço.

**b) Módulo do nicho** (a tela que só esse nicho tem; no CFG é `modulo` + `dados.modulo`). É a coisa que o dono mais acompanha:
| Nicho | Módulo | Cada linha é | "Recado" que o sistema escreve |
|---|---|---|---|
| Estética, salão com pacote | Pacotes e sessões | um pacote em andamento | cuidados pós-sessão + próxima data |
| Barbearia, salão | Agenda e planos | plano/assinatura ou cliente recorrente | lembrete de retorno ("faz 20 dias do último corte") |
| Dentista, clínica | Tratamentos e orçamentos | um plano de tratamento | preparo da próxima consulta, sem orientação clínica |
| Pet shop, banho e tosa | Pets e serviços | um pet (vacina, banho, tosa) | "o banho do Thor está pronto", vacina vencendo |
| Oficina, estética automotiva | Ordens de serviço | um veículo no box | andamento e orçamento pra aprovar |
| Academia, estúdio | Alunos e planos | matrícula/plano | plano vencendo, falta há X dias |
| Escola, curso livre | Matrículas e turmas | aluno/turma | aviso de aula, mensalidade |
| Imobiliária | Imóveis e visitas | imóvel ou interessado | imóveis novos no perfil do cliente, confirmação de visita |
| Advocacia | Processos e prazos | um processo | andamento em linguagem simples (o advogado aprova) |
| Contabilidade | Obrigações e documentos | empresa cliente | guia do mês, documento pendente |
| Restaurante com encomenda | Encomendas e reservas | pedido/reserva | confirmação e horário de retirada |
| Outro | o que a pesquisa mostrar | a unidade de trabalho do nicho | o aviso que o cliente mais espera |

**c) Segunda pessoa/coisa na ficha (`r.extra`):** quando quem conversa não é só "o cliente": pet (pet shop), veículo (oficina), paciente dependente (clínica infantil), assistido (advocacia criminal), aluno (escola, quem fala é o responsável). Sem isso, `r.extra: null` e a ficha mostra "Observações".

**d) Documentos (`docs`):** o orçamento/proposta do nicho + os 2 ou 3 documentos gerados quando o cliente paga (contrato, termo, ficha, recibo, ordem de serviço...).

**e) Mensagens automáticas (`dados.regras`, `dados.ag`):** aniversário, véspera do compromisso, parcela vencendo, pós-serviço, "hora de voltar", cliente sumido. Use as que fazem sentido.

**f) Conversas (`dados.wa`, `dados.ig`, `dados.perg`, `urgente`):** 5 conversas de WhatsApp cobrindo: (1) a urgência do nicho, em que a IA acolhe, coleta e chama o dono; (2) um novo contato perguntando preço/horário, com áudio ou foto, IA respondendo e marcando; (3) negociação que o dono assumiu; (4) cliente antigo perguntando algo que o sistema sabe (próxima sessão, andamento); (5) pós-fechamento. A urgência é a do nicho: reação a procedimento (estética), dor/sangramento (dentista), pet passando mal, carro que parou na rua, flagrante (advocacia criminal). Se o nicho não tem urgência real, use "cliente insatisfeito" e mantenha `urgente` preenchido.

## 4. Nichos com regra própria
- **Saúde, estética, odontologia, nutrição, psicologia, veterinária:** a IA nunca dá orientação clínica, diagnóstico ou dose; reação/sintoma vai direto pro profissional. Sem antes/depois de paciente e sem promessa de resultado nos textos.
- **Advocacia:** sem promessa de resultado, sem "causa ganha", sem captação agressiva; a IA não dá parecer, só acolhe, coleta e agenda; honorários "não dependem do resultado". Prazo o sistema só sugere e o advogado confirma.
- **Contabilidade, financeiro:** a IA não dá orientação fiscal fechada; encaminha.
- **Qualquer nicho:** o sistema nunca inicia conversa com quem nunca falou com o negócio (a tela de Ajustes já mostra isso bloqueado). Não prometa na demonstração nem na proposta nada que dependa de integração que você não confirmou que existe (ex.: "integra com o sistema X").

## 5. O CFG (dados da demonstração)
Comece copiando `cfg_exemplo.json` (uma clínica de estética completa) e reescreva TODOS os textos pro negócio. Mantenha as chaves e os formatos. Referência:

```
marca     {nome, sigla (2 letras), sub (nicho em 2-3 palavras), cor (hex escuro o bastante pra texto branco por cima),
           oNeg ("a clínica", "o escritório", "a oficina"), doNeg ("da clínica"...), cidade, horario, instagram}
r         {grupo (título do grupo no menu: "Clínica", "Oficina"), clientes (plural), cliente (singular),
           caso (rótulo do campo "area" do cliente: "Interesse", "Veículo", "Caso"), valor (rótulo do valor: "Valor do pacote", "Orçamento", "Honorários"),
           agenda (nome da tela: "Agenda"), extra: null | {titulo: "Pet", vazio: "texto quando não tem"}}
etapas    6 pares [chave, nome]. As chaves aparecem em dados.cli[].etapa, dados.wa[].col, docs.etapasCom e docs.etapaPago.
cal       {hoje (dia do mês), mm ("12"), mes ("Dezembro de 2026"), diasMes, inicio (casas vazias antes do dia 1, semana começando na segunda),
           hojeTitulo, semana, dias (os 5 dias úteis da semana de "hoje": [[7,"Segunda, 7"],...]), leg {a, p, c} (nomes dos 3 tipos de compromisso),
           dataCurta ("10/12/2026"), dataLonga, agora ("10/12 agora"), agendarDia ("18/12")}   -> use a data real de hoje
urgente   {titulo, texto} ou null. Precisa de uma pergunta com urg:true em dados.perg.
stats     5 linhas [rótulo, valor, subtexto opcional]. Valor "{perg}" = nº de perguntas esperando. Nenhum valor em dinheiro (o validador recusa "R$").
pendencias {titulo, titulo2, nota, coluna}  -> a lista de prazos/retornos do nicho (dados.pendencias)
modulo    {titulo, icone (scale|layout|box|tool|star|heart|book|users|cal|file), resumo, cartao, colunas [3], ficha [5: título do cartão na ficha, rótulo de num, de vara, de mov, de aud],
           acao (botão), feito, manual, toast, nota}
docs      {proposta (nome do documento de orçamento), gerados [2-3 nomes], extra (arquivo enviado pelo cliente) ou null,
           etapasCom [chaves de etapa em que os gerados já existem], etapaPago (chave pra onde o cliente vai ao pagar), marcoFechado,
           clientePadrao (nome EXATO de um cliente de dados.cli), casoLabel, casoPadrao, valorPadrao (número), pagamentos [3],
           passos [4: o 1º já feito, os outros acendem ao confirmar pagamento], toastPago,
           corpo {<nome do documento>: [parágrafos, com {cliente} {caso} {valor} {pagamento}], padrao: [...]}}
ig        {hoje, ia, ignoradas}
ajustes   6 linhas [título, descrição, 0|1, chave opcional]. A 1ª com chave "robo", uma com chave "folga".
exemplos  {instrucao, agendar, ensinar}  -> textos de exemplo dos campos
roteiros  {<título exato de um post de dados.posts>: "roteiro"}
dados
  cli       9 clientes {id, nome, tel (ou @ se canal Instagram), canal "WhatsApp"|"Instagram", etapa, area, valor (número, 0 = a definir), nasc, cidade, obs?, extra? {nome, linhas [[rótulo, valor]...]}}
            espalhe pelas 6 etapas; 2 com canal Instagram.
  wa        5 conversas {id, cli, ia "ia"|"voce"|"pede", col (= etapa do cliente), hora, urg?, msgs}
            msgs: ["in", texto, hora] cliente · ["ia", texto, hora] IA · ["me", texto, hora] dono ·
                  ["aud", "Áudio", hora, transcrição] · ["img", "nome do arquivo.jpg", hora, o que a IA leu na foto]
            a 1ª conversa é a que abre selecionada (ponha a urgência nela, com ia "pede" e urg true).
  ig        5 linhas {quem, u, onde, hora, txt, acao "pede"|"ia"|"nada", det}. A 1ª é a que virou pergunta pro dono.
  perg      2 perguntas {id, cli, canal, hora, q, d (por que chamou), urg?, wa? (id da conversa), ph? (exemplo de resposta)}: a urgente (WhatsApp) e uma do Instagram que a base não sabia.
  agenda    ~10 linhas [dia, "hh:mm", título, subtítulo, "a"|"p"|"c"]; 3 no dia de hoje, outras na semana e 3 depois da semana.
  pendencias 4 linhas [o quê, quem, "dd/mm", dias que faltam (0 = hoje)]
  modulo    4 linhas {cli, num (linha principal), vara (linha de baixo), mov (último andamento), aud? (próxima data), exp (recado pro cliente), env "ok"|"rev"|"man"}
            2 com "rev" (esperando aprovação), 1 "ok", 1 "man".
  ag        6 mensagens {id, cli, tipo, quando "dd/mm hh:mm", txt, st "agendada"|"enviada"}; só clientes com canal WhatsApp.
  regras    6 linhas [nome, quando, 0|1]
  posts     ~11 posts {"dia": [título, "Reel"|"Carrossel", "pub"|"apr"|"rot"|"ideia"]}; pub antes de hoje, o resto depois.
  regras    inclua "Pedir avaliação no Google" se o negócio tem perfil no Google.
mkt       a área Marketing (CONTEÚDO DE VERDADE: tudo tirado do que você viu no Instagram e no Google do negócio)
  posts     7 posts, um por dia a partir de hoje {tipo "arte"|"carrossel"|"stories", titulo, texto [1 frase curta], legenda, hora "hh:mm"}
            alterne os 3 tipos; temas dos serviços REAIS do negócio e das dúvidas que aparecem nos comentários; stories = "Horários livres..." (o modelo monta os horários pela agenda).
  automacoes 3 {id, nome, gatilho "post"|"story"|"dm", onde, palavras [2-3], publica [respostas curtas no comentário, vazio em story/dm], dm (mensagem do Direct, curta, sem textão), botao ("" ou texto), seg true|false (só pra quem segue), ligada, disparos, conversas}
            1 ligada com seg true, 1 ligada com seg false, 1 desligada. Palavras = o que o público do negócio realmente comenta (preço, valor, agenda...).
  concorrentes 3 [perfil, "seguidores", posts por semana, o que mais deu certo no mês, ideia pra este negócio]
            só perfis REAIS do mesmo nicho na cidade que você abriu, com o que viu; sem conseguir ver, escreva "Perfil parecido na cidade" e nada de número inventado.
  painel    (opcional) números de exemplo do Painel do Instagram; sem ele o modelo usa números plausíveis.
  base      texto de 6 a 8 linhas: o que a IA sabe do negócio (horário, serviços, regras, o que nunca dizer)
  aprend    2 linhas [quando, "Resposta sua"|"Correção", texto]
```

Coerência obrigatória: o mesmo cliente tem a mesma etapa em `cli` e `wa`; quem aparece na agenda e no módulo existe em `cli`; datas giram em torno de "hoje".

Use sempre o `demo.py` baixado (não troque o bloco na mão): `python3 demo.py demo demo_template.html cfg.json index.html` e `python3 demo.py prop proposta_template.html prop.json proposta.html`. Ele valida o CFG antes; corrija tudo que ele acusar.

## 6. Conferência da demonstração (obrigatória)
Rode `python3 confere.py index.html` (Playwright, 1440x900 e 390x800, todas as telas). Precisa dar SEM ERROS.
Depois OLHE as imagens `ver_*.png` e confira: nome e sigla certos, cor da marca legível, textos do nicho (nenhuma palavra do exemplo de estética sobrando, a não ser que o nicho seja estética), nada cortado. Procure no CFG por sobras: "Bella", "peeling", "sessão" (se não for do nicho).

## 7. Publicar a demonstração
Na Máquina de Vendas a demonstração é publicada pelas ferramentas `maquina_link_do_arquivo` e `maquina_arquivo_enviado` (seção 6 das instruções). O link público já sai pronto, sem a pessoa liberar nada. É uma demonstração visual com dados de mentira, não o sistema funcionando.

## 8. A proposta (PROP)
Copie `prop_exemplo.json` e reescreva:
```
cor (a mesma da marca), cliente (nome do negócio), autor (quem vende), data (por extenso)
titulo (até ~60 caracteres), subtitulo (1 frase: o que o sistema faz por esse negócio)
diag {titulo (a situação em 1 frase, sem ofender), texto (o que você olhou), pontos: 4 pares [título, o que viu] -> só fatos vistos; dedução com "(a confirmar)"}
ideia (2 frases: como o sistema resolve)
partes: 2 blocos {titulo, itens (6 cada)}: "Atendimento automático" e "Sistema de gestão" com as funções DO NICHO (as mesmas que a demonstração mostra; nada de parcela ou cobrança)
redes {titulo, texto (o que você viu no Instagram: frequência de posts, se tem dia certo, se responde comentário), itens: 4 pares [título, o que faz] (Post todo dia, Direct automático, Painel do Instagram, De olho nos concorrentes), nota}
notaPartes
prazo, cronograma: pares [etapa, o que acontece], dividindo o prazo (ex.: 4 semanas = 4 linhas)
preco {implantacao, pagamento, manutencao, manutencaoTexto}  -> exatamente os valores de quem vende
claude {nome "Claude Pro", texto (1 frase), custo "US$ 20 por mês"}  -> o único custo à parte; nada de outros serviços
passos (3), validade (ex.: "15 dias"), contato (1 frase)
```
Gere o PDF com `python3 pdf.py proposta.html "Proposta - <Negócio>.pdf"`: ele confere que nada estoura a página (se acusar, encurte o texto).
O PDF tem que ter 5 páginas. Nome: `Proposta - <Negócio>.pdf`. Só o que a demonstração mostra pode ser prometido na proposta.

## 9. Checklist final
- [ ] Pesquisa do nicho feita (ou recebida) e usada.
- [ ] CFG validado pelo script, sem sobra do exemplo.
- [ ] Demonstração sem erro em 1440 e 390 px, imagens olhadas.
- [ ] Tem a situação em que a IA chama o dono; nada de promessa de resultado; regra do nicho respeitada.
- [ ] Proposta com os valores exatos de quem vende, só o Claude como custo à parte, 5 páginas, nada estourando, diagnóstico só com o que foi visto.
- [ ] Sem emoji, sem tour, sem nome de cliente real.