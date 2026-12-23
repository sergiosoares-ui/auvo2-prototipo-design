/* ===== dashboard-financeira (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026): o primeiro carregamento volta ao teto de 4,63 MB (régua do time de produto,
   #1112-discovery-7 e #1112-discovery-8). A Dashboard financeira inteira (núcleo, aba Caixa, aba Operacional e aba Indicadores; até 12/12 nos módulos 08h, 08h2, 08i e 08j do
   motor) mora aqui e só carrega quando a tela abre: o gancho fica em motor/08h-financeiro-dashboard-ganchos.js, que segura o pedido do abreTela, carrega este arquivo e refaz o
   pedido. O código é o mesmo dos quatro módulos, na mesma ordem; o que ele usa do motor chega pela ponte window.MOTOR_EXT.dfinApi (DFX): o que nunca muda vem copiado
   aqui embaixo; o que o motor troca depois de carregar (AP, D, FILJ, acxAviso, fxCbSaldo) é lido sempre por DFX; o gancho do abreTela,
   que ficava na posição do 08h, é o abreTelaGancho da ponte. A API da DRE e dos Centros de custo (dreApi) não é da dashboard e ficou no motor.
   Regra: regras/dashboard-financeira.feature. */
(function () { 'use strict'; var X = window.MOTOR_EXT, DFX = X && X.dfinApi; if (!DFX || X.dfin) return;
  var $ = DFX.$, histTroca = DFX.histTroca, ACX = DFX.ACX, ADM = DFX.ADM, AP_REP = DFX.AP_REP, AP_TELA = DFX.AP_TELA, AP_VANT = DFX.AP_VANT, CR = DFX.CR, E = DFX.E, acxFatDe = DFX.acxFatDe, apISO = DFX.apISO, apVal = DFX.apVal, conteudo = DFX.conteudo, esc = DFX.esc, finBRL = DFX.finBRL, finConcFeito = DFX.finConcFeito, finNum = DFX.finNum, flAbreConta = DFX.flAbreConta, fpgVenc = DFX.fpgVenc, fxCategoria = DFX.fxCategoria, fxCbContas = DFX.fxCbContas, fxCbPend = DFX.fxCbPend, fxConta = DFX.fxConta, fxContaBanc = DFX.fxContaBanc, fxContas = DFX.fxContas, fxD51Aplica = DFX.fxD51Aplica, fxNomeConc = DFX.fxNomeConc, fxParcela = DFX.fxParcela, fxQuitada = DFX.fxQuitada, fxRecs = DFX.fxRecs, fxSec = DFX.fxSec, fxValor = DFX.fxValor, fxVinc = DFX.fxVinc, pega = DFX.pega, perHoje = DFX.perHoje, pgDias = DFX.pgDias;
  /* ===== financeiro-dashboard ===== (FIN-8, AT-8872; D-72, D-78, D-79 e D-81 do PM do Financeiro, 07/12/2026; regra: regras/dashboard-financeira.feature)
     Dashboard financeira nova, como a produção (Relatórios › Dashboard financeira, AT-6718, versão 3.83.0). Este bloco é o NÚCLEO da tela (fase 1 de 3): endereço
     (#dashboard-financeira?aba=acoes|analise&exemplo=…), barra (Abas Primárias, período da aba, Filtros), avisos de escopo e de centro de custo, Personalizar, estados,
     máscara dos valores, as opções do «+ Novo» (D-81) e a API das abas. A aba Caixa mora no 08h2; a Operacional (fase 2) e a Indicadores (fase 3) entram pela mesma API.
     Catálogo dos cards, perfis de exemplo e dado de exemplo: telas/dashboard-financeira.json (uma fonte só: nome, aba, permissões, escopo, centro, fileira e peso).
     API (window.DashFin):
       DashFin.registra({ id, corpo(ctx) → html, liga?(el, ctx), cab?(ctx) → html do canto do cabeçalho (some no Personalizar), sub?(ctx) → html da linha de apoio, embaixo do título (largura toda),
         titulo?(ctx), dica?(ctx) → texto do ícone de informação, critico?(ctx) → card em alerta, config?(ctx) → abre a janela da engrenagem (Configurar),
         oculto?(ctx) → html no lugar do card oculto (aviso discreto) })
       DashFin.grade(aba, fn(cards, ctx, cardHtml) → html): grade própria da aba; sem ela, as fileiras do catálogo (ou a grade do Painel, 3 por linha)
       DashFin.barra(aba, fn(ctx) → html): botões a mais à direita da barra (ex.: «Mais opções» da Indicadores, fase 3)
       DashFin.recarrega('esmaecida' | 'discreta'), DashFin.ctx(), DashFin.tip.mostra(html, x, y, rect?) e .esconde(), DashFin.dialogo({ titulo, corpo, aplicar(veu) → false mantém aberta, volta }),
       DashFin.redesenha(), DashFin.estado() → { aba, estado, editando, filtros, ocultos, mascara }. O corpo do card é uma coluna flexível (.df-corpo).
       DashFin.resumo(id, fn(chave, ctx, el) → html): quadro de resumo da linha (fase 2): o elemento com data-df-res="<id>:<chave>" abre o quadro ao parar o mouse 500 ms
         ou ao receber o foco; some 80 ms depois que o mouse sai; nada dentro dele é clicável; fica dentro da janela (8 px). DashFin.resumo.fecha() fecha.
       ctx = { aba, hoje (ISO), periodo ({ dias, de, ate } na Caixa; { modo, ano, mes, de, ate, ateParcial } na Indicadores), filtros { conta, centro }, perfil { tipo, nome, equipes },
         restrito, pode(perm), mascara, editando, ex (o ?exemplo=), dado (bloco «exemplo» do JSON), cfg(id), gravaCfg(id, obj, nomeDoCard), R(n), Rs(n) com sinal,
         Rc(n) eixo, pct(x), br(iso), dm(iso), dias(iso, n), vai(destino, html, extra) → <a> com o destino (#tela?…), ico(glifo), esc }
     Fora da fase 1: cards da Operacional e da Indicadores (aparecem como molde, para o Personalizar e os estados), «Mais opções › Exportar», quadro de resumo das linhas. */
  var DF = { t: null, aba: 'caixa', ex: '', per: { caixa: 30, analise: null }, fil: { conta: '', centro: '' }, vis: null, pers: null, ed: null, estado: 'pronto', esq: false,
    rec: null, seq: 0, filAb: false, mesAb: false, regs: {}, grades: {}, barras: {}, cardErro: {}, criando: null, entra: true, pedido: null, perErro: null, perTx: null };
  var DF_DE = '&de=dashboard-financeira'; /* D-88 (OA-76): todo atalho com recorte (?so=) diz que veio da dashboard; o núcleo troca o «Do Painel» por «Da Dashboard financeira» (01b, SO_DE) */
  var DF_ID = 'dashboard-financeira', DF_LT = 'dashfin:pers', DF_MASK = 'R$ •••••', DF_MASK_C = 'R$ •••';
  var DF_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function dfIco(g, st) { return '<span class="ms" aria-hidden="true"' + (st ? ' style="' + st + '"' : '') + '>' + g + '</span>'; }
  function dfNaTela() { return !!(E.tela && E.tela.id === DF_ID && document.querySelector('#conteudo [data-df-pag]')); }
  function dfDash() { return (DF.t && DF.t.dashboard) || {}; }
  function dfEx() { return (dfDash().exemplos || {})[DF.ex] || {}; }
  function dfCat() { return dfDash().catalogo || []; }
  function dfCmp(a, b) { return String(a).localeCompare(String(b), 'pt-BR', { sensitivity: 'base' }); }
  function dfLista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function dfCopia(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- quem abre (perfil de exemplo pelo ?exemplo=; o protótipo não tem permissão por card: pedido na entrega do FIN-8) ---------- */
  function dfPerfil() { var P = dfDash().perfis || {}; return P[dfEx().perfil] || P.padrao || { tipo: 'Administrador', nome: 'Administrador', pode: 'tudo' }; }
  function dfPode(k) { var p = dfPerfil().pode; return p === 'tudo' || (p || []).indexOf(k) >= 0; }
  function dfRestrito() { var t = dfPerfil().tipo; return t === 'Gestor' || t === 'Usuário'; }
  function dfLiberado(c) { var P = dfPerfil();
    if ((c.pede || []).some(function (k) { return !dfPode(k); })) return false;
    if (c.algumaDe && !c.algumaDe.some(dfPode)) return false;
    if (c.so && c.so.indexOf(P.tipo) < 0) return false;
    if (dfEx().semBanco && /^(saldo|previsto|folego|fluxo|contas|pesa)$/.test(c.id)) return false; /* sem conta bancária ativa (com contas a receber ou a pagar): os cards que pedem conta ficam indisponíveis e a aba Caixa sai (feature, «A aba Caixa sem conta bancária…»; produção dashFin.card.saldoAtual.js:35-39, projecao.js:307-310, nucleo.js:556-564) */
    return !(dfRestrito() && !c.escopo); }
  /* com centro de custo no filtro, só os cards que se dividem por centro (feature:415-426); o Resultado do centro só existe com ele */
  function dfNaVisao(c) { var ce = !!(DF.vis && DF.vis.fil.centro); return c.soCentro ? ce : (ce ? !!c.centro : true); }
  function dfOculto(c) { return !c.fixo && DF.pers.ocultos.indexOf(c.id) >= 0; }
  function dfCardsDa(aba) { return dfCat().filter(function (c) { return c.aba === aba && dfLiberado(c) && dfNaVisao(c) && !dfOculto(c); }); }
  function dfAbas() { return (dfDash().abas || []).filter(function (a) { return dfCardsDa(a.id).length; }); }
  function dfNenhum() { return !dfCat().some(function (c) { return !c.soCentro && dfLiberado(c); }); }

  /* ---------- Personalizar: o que o usuário guardou (LembraTela, por pessoa; o exemplo do endereço guarda à parte, para não sujar a tela normal) ---------- */
  function dfPersChave() { return DF_LT + (DF.ex ? ':' + DF.ex : ''); }
  function dfPersLe() { var o = window.LembraTela ? window.LembraTela.le(dfPersChave()) : null, ok = !!(o && o.v === 1), ids = {};
    dfCat().forEach(function (c) { if (!c.fixo) ids[c.id] = 1; });
    DF.pers = { ocultos: ok && Array.isArray(o.ocultos) ? o.ocultos.filter(function (x) { return ids[x]; }) : [], ocultar: !!(ok && o.ocultarValores === true), cards: ok && o.cards && typeof o.cards === 'object' ? o.cards : {} };
    if (!ok && dfEx().ocultos === 'todos') DF.pers.ocultos = Object.keys(ids); } /* «tudo-oculto»: como se o usuário tivesse salvo tudo oculto (feature:1230) */
  function dfPersGrava() { return !!(window.LembraTela && window.LembraTela.grava(dfPersChave(), { v: 1, ocultos: DF.pers.ocultos.slice(), ocultarValores: DF.pers.ocultar, cards: DF.pers.cards })); }
  function dfCfg(id) { return (DF.pers && DF.pers.cards[id]) || {}; }
  /* engrenagem do card: fora do Personalizar grava na hora e avisa; dentro, só muda a tela (o «Salvar» grava, o «Cancelar» volta) (feature:1104-1131) */
  function dfGravaCfg(id, obj, nome) {
    if (DF.ed) { DF.pers.cards[id] = obj; dfDesenha(); return true; }
    var ant = DF.pers.cards[id]; DF.pers.cards[id] = obj;
    if (!dfPersGrava()) { if (ant === undefined) delete DF.pers.cards[id]; else DF.pers.cards[id] = ant; dfDesenha(); DFX.acxAviso('Não foi possível salvar a configuração do ' + nome + '.'); return false; }
    DFX.acxAviso('Configuração do ' + nome + ' salva.'); dfRecarga('discreta'); return true; }

  /* ---------- dinheiro, datas, percentuais (a máscara vale em card, lista, gráfico, dica e janela: feature:1062-1075) ---------- */
  function dfMask() { return !!(DF.pers && DF.pers.ocultar); }
  function dfR(n) { return dfMask() ? DF_MASK : finBRL(n); }
  function dfRs(n) { return dfMask() ? DF_MASK : (n < 0 ? '−' : '+') + finBRL(Math.abs(n)); }
  function dfNum1(x) { return (Math.round(x * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); }
  function dfRc(n) { if (dfMask()) return DF_MASK_C; var a = Math.abs(n), s = n < 0 ? '−' : '';
    if (a >= 1e6) return s + 'R$ ' + dfNum1(a / 1e6) + ' mi'; if (a >= 1e4) return s + 'R$ ' + Math.round(a / 1000) + 'k'; if (a >= 1000) return s + 'R$ ' + dfNum1(a / 1000) + 'k'; return s + 'R$ ' + Math.round(a); }
  function dfPct(x) { if (x == null || !isFinite(x)) return '—'; var v = Math.round(x * 1000) / 10; return (v < 0 ? '−' : '+') + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }
  function dfBR(iso) { var a = String(iso).split('-'); return a[2] + '/' + a[1] + '/' + a[0]; }
  function dfDM(iso) { var a = String(iso).split('-'); return a[2] + '/' + a[1]; }
  function dfPad(n) { return ('0' + n).slice(-2); }
  function dfUltimo(a, m) { return new Date(a, m, 0).getDate(); }
  function dfDeBR(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '').trim()); if (!m) return ''; var d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getFullYear() === +m[3] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function dfDif(a, b) { return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5); }

  /* ---------- período de cada aba (feature:486-587): a Caixa, 30, 60 ou 90 dias a partir de hoje; a Operacional, nenhum; a Indicadores, Mês ou Período ---------- */
  function dfPerA(P) { var h = perHoje(); if (!P.analise) P.analise = { modo: 'mes', ano: +h.slice(0, 4), mes: +h.slice(5, 7) }; return P.analise; }
  function dfPeriodo(aba, P) { var h = perHoje();
    if (aba === 'caixa') return { dias: P.caixa, de: h, ate: pgDias(h, P.caixa) };
    if (aba !== 'analise') return null;
    var A = dfPerA(P);
    if (A.modo === 'periodo') return { modo: 'periodo', de: A.de, ate: A.ate, ateParcial: A.ate };
    var de = A.ano + '-' + dfPad(A.mes) + '-01', fim = A.ano + '-' + dfPad(A.mes) + '-' + dfPad(dfUltimo(A.ano, A.mes));
    return { modo: 'mes', ano: A.ano, mes: A.mes, de: de, ate: fim, ateParcial: fim > h ? h : fim, nome: DF_MESES[A.mes - 1] }; }
  function dfCaixaTemPer() { return dfCardsDa('caixa').some(function (c) { return c.id === 'previsto' || c.id === 'fluxo' || c.id === 'contas'; }); } /* periodo.js:238-253 */

  /* ---------- contexto que cada card recebe ---------- */
  function dfVai(destino, html, extra) { return '<a href="#' + esc(destino) + '" data-df-vai=""' + (extra || '') + '>' + html + '</a>'; }
  function dfCtx() { var V = DF.vis || { fil: DF.fil, per: DF.per };
    return { aba: DF.aba, hoje: perHoje(), periodo: dfPeriodo(DF.aba, V.per), periodoDe: function (aba) { return dfPeriodo(aba, V.per); }, filtros: { conta: V.fil.conta, centro: V.fil.centro },
      perfil: dfPerfil(), restrito: dfRestrito(), pode: dfPode, mascara: dfMask(), editando: !!DF.ed, ex: dfEx(), dado: dfDash().exemplo || {}, cfg: dfCfg, gravaCfg: dfGravaCfg,
      R: dfR, Rs: dfRs, Rc: dfRc, pct: dfPct, br: dfBR, dm: dfDM, dias: pgDias, dif: dfDif, vai: dfVai, ico: dfIco, esc: esc, tip: DF_TIPAPI, dialogo: dfDialogo, recarrega: dfRecarga }; }

  /* ---------- a barra: Abas Primárias (D-81 item 5), período, Filtros ou a etiqueta travada ---------- */
  function dfAbasHtml(abas) {
    return '<div class="cr-abas df-abas" role="tablist" aria-label="Abas da Dashboard financeira">' + abas.map(function (a) { var s = a.id === DF.aba;
      return '<button type="button" role="tab" id="df-aba-' + a.id + '" aria-selected="' + s + '" aria-controls="df-painel" tabindex="' + (s ? 0 : -1) + '" data-df-aba="' + a.id + '" data-rot="' + esc(a.rotulo) + '">' + esc(a.rotulo) + '</button>'; }).join('') + '</div>'; }
  function dfPerCaixaHtml() { var p = dfPeriodo('caixa', DF.per);
    return '<span class="df-per" data-df-per="caixa"><span class="df-per-et" title="Próximos ' + p.dias + ' dias (de hoje até ' + dfBR(p.ate) + ')">' + dfIco('calendar_today') + 'Hoje até ' + dfBR(p.ate) + '</span>' +
      '<span class="ds-seg" role="radiogroup" aria-label="Período da aba Caixa">' + [30, 60, 90].map(function (n) { return '<button type="button" role="radio" aria-checked="' + (n === p.dias) + '" data-df-dias="' + n + '">' + n + ' dias</button>'; }).join('') + '</span></span>'; }
  /* Indicadores (feature:524-565). O controle fica pronto na fase 1; os cards que seguem o período são da fase 3 */
  function dfPerAnaliseHtml() { var A = dfPerA(DF.per), h = perHoje(), ah = +h.slice(0, 4), mh = +h.slice(5, 7), p0 = (dfDash().exemplo || {}).primeiroAnoComDados || ah;
    var seg = '<span class="ds-seg" role="radiogroup" aria-label="Tipo de período"><button type="button" role="radio" aria-checked="' + (A.modo === 'mes') + '" data-df-amodo="mes">Mês</button><button type="button" role="radio" aria-checked="' + (A.modo === 'periodo') + '" data-df-amodo="periodo">Período</button></span>';
    if (A.modo === 'mes') { var atual = A.ano === ah && A.mes === mh, prim = A.ano === p0 && A.mes === 1, lista = '';
      if (DF.mesAb) { var l = [], a = ah, m = mh; while (a > p0 || (a === p0 && m >= 1)) { l.push([a, m]); m--; if (!m) { m = 12; a--; } }
        lista = '<div class="mt-menu df-meses" role="listbox" aria-label="Meses">' + l.map(function (x) { var s = x[0] === A.ano && x[1] === A.mes;
          return '<button type="button" role="option" aria-selected="' + s + '" data-df-mesv="' + x[0] + '-' + x[1] + '"' + (s ? ' class="dest"' : '') + '>' + DF_MESES[x[1] - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' de ' + x[0] + '</button>'; }).join('') + '</div>'; }
      return '<span class="df-per" data-df-per="analise">' + seg + '<button type="button" class="cr-b0 ds-compacto" data-df-mes="hoje" aria-pressed="' + atual + '"' + (atual ? ' style="background:var(--fundo-selecionado)"' : '') + '>Este mês</button>' +
        '<button type="button" class="ds-botao-icone ds-compacto" data-df-mes="-1" aria-label="Mês anterior" title="Mês anterior"' + (prim ? ' aria-disabled="true"' : '') + '>' + dfIco('chevron_left') + '</button>' +
        '<span class="df-mesw"><button type="button" class="cr-b0 ds-compacto" data-df-mes="lista" aria-haspopup="listbox" aria-expanded="' + DF.mesAb + '"' + (atual ? ' title="Parcial, até ' + dfBR(h) + '"' : '') + '>' + dfIco('calendar_today') +
        DF_MESES[A.mes - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' de ' + A.ano + '</button>' + lista + '</span>' +
        '<button type="button" class="ds-botao-icone ds-compacto" data-df-mes="+1" aria-label="Próximo mês" title="Próximo mês"' + (atual ? ' aria-disabled="true"' : '') + '>' + dfIco('chevron_right') + '</button></span>'; }
    var T = DF.perTx || { de: dfBR(A.de), ate: dfBR(A.ate) }, nd = dfDif(A.de, A.ate) + 1, er = DF.perErro;
    return '<span class="df-per" data-df-per="analise">' + seg + '<span class="df-perde" title="' + nd + (nd === 1 ? ' dia' : ' dias') + '"><label>De <input type="text" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" aria-label="Data inicial" data-df-data="de" value="' + esc(T.de) + '"' + (er && er.campo === 'de' ? ' aria-invalid="true" aria-describedby="df-per-erro"' : '') + '>' + dfCalBt('de') + '</label>' +
      '<label>até <input type="text" inputmode="numeric" placeholder="dd/mm/aaaa" maxlength="10" aria-label="Data final" data-df-data="ate" value="' + esc(T.ate) + '"' + (er && er.campo === 'ate' ? ' aria-invalid="true" aria-describedby="df-per-erro"' : '') + '>' + dfCalBt('ate') + '</label></span>' +
      (er ? '<span class="df-per-erro" id="df-per-erro" role="alert">' + esc(er.tx) + '</span>' : '') + '</span>'; }
  /* as 6 mensagens, na ordem da tabela (feature:550-565; periodo.js:181-195) */
  function dfPerValida(deTx, ateTx) { var h = perHoje(), de = dfDeBR(deTx), ate = dfDeBR(ateTx);
    if (!de) return { campo: 'de', tx: 'Informe uma data inicial válida, no formato dd/mm/aaaa.' };
    if (!ate) return { campo: 'ate', tx: 'Informe uma data final válida, no formato dd/mm/aaaa.' };
    if (de > ate) return { campo: 'de', tx: 'A data inicial não pode ser depois da data final.' };
    if (ate > h) return { campo: 'ate', tx: 'A data final não pode ser depois de hoje.' };
    var lim = new Date(h + 'T12:00'); lim.setMonth(lim.getMonth() - 24); if (de < apISO(lim)) return { campo: 'de', tx: 'A data inicial pode ser de até 24 meses atrás.' };
    var d12 = new Date(de + 'T12:00'); d12.setMonth(d12.getMonth() + 12); if (ate >= apISO(d12)) return { campo: 'ate', tx: 'O período não pode ser maior que 12 meses.' };
    return { de: de, ate: ate }; }
  function dfFiltrosHtml() { var n = (DF.fil.conta ? 1 : 0) + (DF.fil.centro ? 1 : 0), pop = '';
    if (DF.filAb) { fxD51Aplica(); var contas = fxCbContas().map(fxNomeConc).sort(dfCmp), centros = window.MOTOR_EXT.finCc().slice().sort(dfCmp); /* resposta 1 do a-definir-D153 (22/12): os centros ativos do cadastro (08d), como a produção (DashBoardFinanceiraController.Classificacao.cs:74-90); os números não mudam */
      var col = function (rot, k, todos, ops) { return '<fieldset class="ds-grupo"><legend>' + rot + '</legend><div role="radiogroup" aria-label="' + rot + '" class="df-filops">' +
        [['', todos]].concat(ops.map(function (o) { return [o, o]; })).map(function (p) { return '<button type="button" role="radio" class="df-filop" aria-checked="' + (DF.fil[k] === p[0]) + '" data-df-filk="' + k + '" data-df-filv="' + esc(p[0]) + '">' + esc(p[1]) + '</button>'; }).join('') + '</div></fieldset>'; };
      pop = '<div class="df-filpop" role="dialog" aria-label="Filtros" data-df-filpop=""><div class="df-filcols">' + col('Conta bancária', 'conta', 'Todas as contas', contas) + col('Centro de custo', 'centro', 'Todos os centros de custo', centros) + '</div>' +
        (n ? '<div class="df-filrod"><button type="button" class="ds-botao-texto ds-compacto" data-df-fil-limpa="">Limpar filtros</button></div>' : '') + '</div>'; }
    return '<span class="df-filw"><button type="button" class="cr-b0 ds-compacto df-filbt" data-df-fil="" aria-haspopup="dialog" aria-expanded="' + DF.filAb + '"' + (n ? ' data-df-filn="' + n + '"' : '') + '>' + dfIco('filter_alt') + 'Filtros' + (n ? '<span class="df-filn">' + n + '</span>' : '') + '</button>' + pop + '</span>'; }
  function dfEtiquetasHtml() { var h = '';
    [['conta', 'Conta bancária', 'account_balance'], ['centro', 'Centro de custo', 'account_tree']].forEach(function (p) { var v = DF.fil[p[0]]; if (!v) return;
      h += '<span class="ds-chip-filtro df-chip" title="' + p[1] + '" data-df-etq="' + p[0] + '">' + dfIco(p[2]) + '<b>' + esc(v) + '</b><button type="button" class="df-chip-x" data-df-fil-x="' + p[0] + '" title="Limpar filtro" aria-label="' + esc('Limpar filtro ' + p[1] + ': ' + v) + '">×</button></span>'; });
    return h ? '<div class="ds-filtros-ativos df-etqs" role="status"' + (DF.ed ? ' inert=""' : '') + '>' + h + '</div>' : ''; }
  /* Gestor e Usuário: no lugar do «Filtros», a etiqueta travada (feature:90-122); perfil com ícone de pessoa, nunca com cor */
  function dfTravaHtml() { var P = dfPerfil(), eq = (P.equipes || []).slice().sort(dfCmp);
    if (P.tipo === 'Gestor' && eq.length) return '<span class="ds-chip-filtro df-chip" aria-disabled="true" data-df-trava="" title="' + esc(eq.length === 1 ? 'Equipe vinculada no cadastro do gestor' : dfLista(eq)) + '">' + dfIco('lock') + '<b>' + esc(eq.length === 1 ? eq[0] : eq.length + ' equipes') + '</b></span>';
    return '<span class="ds-chip-filtro df-chip" aria-disabled="true" data-df-trava="">' + dfIco('person') + '<b>' + esc(P.nome || '') + '</b>' + dfIco('lock') + '</span>'; }
  function dfBarraHtml(abas, pers) { var ctx = dfCtx(), dir = '';
    if (DF.estado === 'pronto') { if (DF.aba === 'caixa' && !DF.fil.centro && dfCaixaTemPer()) dir += dfPerCaixaHtml(); else if (DF.aba === 'analise') dir += dfPerAnaliseHtml(); }
    dir += (dfRestrito() ? dfTravaHtml() : dfFiltrosHtml()) + (pers || '');
    if (DF.estado === 'pronto' && DF.barras[DF.aba]) dir += DF.barras[DF.aba](ctx) || '';
    return '<div class="df-barra" data-df-barra="">' + dfAbasHtml(abas) + '<div class="df-barra-d"' + (DF.ed ? ' inert=""' : '') + '>' + dir + '</div></div>' + (dfRestrito() ? '' : dfEtiquetasHtml()) +
      '<div class="df-prog" data-df-prog=""' + (DF.rec ? '' : ' hidden') + ' role="progressbar" aria-label="Carregando"></div>'; }

  /* ---------- avisos acima das abas: escopo do Gestor e do Usuário, e o centro de custo (feature:89-133 e :415-426). «falta no DS»: faixa de aviso informativa ---------- */
  function dfFaixa(g, html, k) { return '<div class="df-faixa" role="note" data-df-aviso="' + k + '">' + dfIco(g) + '<p>' + html + '</p></div>'; }
  function dfAvisoEscopo() { if (!dfRestrito()) return ''; var P = dfPerfil(), eq = (P.equipes || []).slice().sort(dfCmp), g = P.tipo === 'Gestor' && eq.length, b;
    b = !g ? 'Exibindo só os lançamentos do próprio usuário.' : eq.length === 1 ? 'Exibindo dados da equipe ' + eq[0] + '.' : eq.length === 2 ? 'Exibindo dados das equipes ' + eq[0] + ' e ' + eq[1] + '.' : 'Exibindo dados de ' + eq.length + ' equipes.';
    var meio = dfPode('contratos') || dfPode('notas') || dfPode('faturas') ? ' Contratos, notas fiscais e projetos mostram a empresa inteira.' : '';
    return dfFaixa(g ? 'group' : 'person', '<b>' + esc(b) + '</b>' + esc(meio) + ' Saldo bancário, conciliação e AuvoPay não aparecem neste perfil.', 'escopo'); }
  function dfAvisoCentro() { var ce = DF.vis && DF.vis.fil.centro; if (!ce) return '';
    return dfFaixa('account_tree', '<b>' + esc('Exibindo o centro de custo ' + ce + '.') + '</b> Saldo bancário, projeção de caixa, conciliação, cobranças, contratos, receita recorrente, maiores clientes, notas fiscais, AuvoPay, itens a faturar e lançamentos sem classificação não se dividem por centro de custo e ficam fora desta visão.', 'centro'); }

  /* ---------- barra do Personalizar (feature:967-1075). «falta no DS»: barra do modo de edição e moldura do card em edição ---------- */
  function dfEdHtml() { var nomes = {}, todos = DF.pers.ocultos, vis = todos.filter(function (id) { var c = dfCat().filter(function (x) { return x.id === id; })[0]; if (c) nomes[id] = c.nome; return c && dfLiberado(c); });
    var bl = vis.length ? vis.map(function (id) { return '<button type="button" class="cr-b0 ds-compacto" data-df-ed-mostra="' + id + '">+ ' + esc(nomes[id]) + '</button>'; }).join('') + '<button type="button" class="ds-botao-texto ds-compacto" data-df-ed-todos="">Mostrar todos</button>'
      : '<span class="df-cinza">' + (todos.length ? 'Os cards ocultos estão em outra aba.' : 'Nenhum card oculto.') + '</span>';
    var m = DF.pers.ocultar;
    return '<section class="df-ed" data-df-edbar="" aria-label="Personalizando a dashboard"><div class="df-ed-l1"><div class="df-ed-tx"><b>Personalizando a dashboard</b><span>Em cada card, Ocultar tira o card da tela e Configurar ajusta o que ele mostra. As escolhas valem só para este usuário.</span></div>' +
      '<div class="ds-botoes"><button type="button" class="cr-b0 ds-compacto" data-df-ed-cancela=""' + (DF.edGrava ? ' aria-disabled="true"' : '') + '>Cancelar</button><button type="button" class="cr-b1 ds-compacto" data-df-ed-salva=""' + (DF.edGrava ? ' aria-disabled="true"' : '') + '>Salvar</button></div></div>' +
      '<div class="df-ed-l2"><div class="df-ed-bl" data-df-ocultos=""><span class="df-ed-rot">Cards ocultos</span><span class="ds-botoes">' + bl + '</span></div>' +
      '<div class="df-ed-bl"><span class="df-ed-rot" id="df-val-rot">Valores em dinheiro</span><span class="ds-seg" role="radiogroup" aria-labelledby="df-val-rot"><button type="button" role="radio" aria-checked="' + !m + '" data-df-valores="mostrar">' + dfIco('visibility') + 'Mostrar</button>' +
      '<button type="button" role="radio" aria-checked="' + m + '" data-df-valores="ocultar">Ocultar</button></span></div></div></section>'; }
  function dfEdEntra() { if (DF.ed || DF.estado === 'carregando' || DF.estado === 'erro') return; if (DF.estado === 'base-nova') { DFX.acxAviso('A personalização fica disponível depois dos primeiros lançamentos.'); return; }
    DF.ed = dfCopia(DF.pers); DF.filAb = DF.mesAb = false; DF_TIPAPI.esconde(); dfDesenha(); var b = document.querySelector('#conteudo [data-df-edbar] [data-df-ed-salva]'); if (b) b.focus(); }
  function dfEdSai(salva) { if (!DF.ed || DF.edGrava) return;
    if (!salva) { DF.pers = DF.ed; DF.ed = null; dfDesenha(); dfFocaPers(); return; }
    DF.edGrava = true; dfDesenha();
    setTimeout(function () { DF.edGrava = false; if (!dfPersGrava()) { dfDesenha(); DFX.acxAviso('Não foi possível salvar a personalização. Tente de novo.'); return; }
      DF.ed = null; dfDesenha(); dfFocaPers(); DFX.acxAviso('Personalização salva.'); }, 150); }
  function dfFocaPers() { var b = document.querySelector('#conteudo [data-df-pag] .df-persbt'); if (b) b.focus(); }
  function dfAbaValida() { var abas = dfAbas(); if (abas.length && !abas.some(function (a) { return a.id === DF.aba; })) DF.aba = abas[0].id; }

  /* ---------- cards: a casca (título, informação, canto do cabeçalho, Ocultar e Configurar no Personalizar); o miolo é do bloco de cada aba ---------- */
  function dfCardHtml(c, ctx) { var d = DF.regs[c.id], er = !!DF.cardErro[c.id], tit = d && d.titulo ? d.titulo(ctx) : c.nome, dica = d && d.dica ? d.dica(ctx) : '', crit = !er && d && d.critico ? d.critico(ctx) : false;
    var bts = DF.ed ? '<span class="df-ed-bts">' + (c.config && d && d.config ? '<button type="button" class="ds-botao-texto ds-compacto" data-df-cfg="' + c.id + '">' + dfIco('settings') + 'Configurar</button>' : '') +
      (c.fixo ? '' : '<button type="button" class="ds-botao-texto ds-compacto" data-df-ocultar="' + c.id + '" aria-label="' + esc('Ocultar ' + c.nome) + '">Ocultar</button>') + '</span>' : '';
    var corpo = er ? '<div class="df-cerr" role="alert">' + dfIco('warning') + '<p>Não foi possível carregar este card.</p><button type="button" class="cr-b0 ds-compacto" data-df-card-tenta="' + c.id + '">Tentar novamente</button></div>'
      : d ? d.corpo(ctx) : '<p class="df-cinza" data-df-molde="">Este card entra na fase ' + (c.aba === 'acoes' ? 2 : 3) + ' do FIN-8 (ainda não montado no protótipo).</p>';
    return '<section data-ds="Indicador visual" data-ds-variante="card do painel" data-df-card="' + c.id + '"' + (crit ? ' class="r122-crit" data-df-crit=""' : '') + ' aria-label="' + esc(tit) + '">' +
      '<div class="df-cab"><div class="df-cab-t"><h3>' + esc(tit) + '</h3>' + (dica ? '<button type="button" class="df-info" data-df-dica="' + esc(dica) + '" aria-label="' + esc('Sobre ' + tit + ': ' + dica) + '">' + dfIco('info') + '</button>' : '') + '</div>' +
      (!DF.ed && !er && d && d.cab ? '<div class="df-cab-d">' + d.cab(ctx) + '</div>' : '') + bts + (d && d.sub && !er ? '<div class="df-cab-s">' + d.sub(ctx) + '</div>' : '') + '</div><div class="df-corpo">' + corpo + '</div></section>'; }
  /* a grade: as fileiras do catálogo, na ordem (a fileira some quando os cards dela estão ocultos, feature:1211-1217); o aviso de um card oculto entra no lugar da fileira dele */
  function dfGradeHtml(aba, ctx) { var vis = dfCardsDa(aba);
    if (DF.grades[aba]) return DF.grades[aba](vis, ctx, dfCardHtml);
    var ord = [], por = {}, av = {};
    dfCat().forEach(function (c) { if (c.aba !== aba || !dfLiberado(c) || !dfNaVisao(c)) return; var k = c.fileira || '_'; if (!por[k]) { por[k] = []; ord.push(k); }
      if (dfOculto(c)) { var d = DF.regs[c.id]; if (d && d.oculto) av[k] = (av[k] || '') + (d.oculto(ctx) || ''); } else por[k].push(c); });
    /* 09/12 (UI-1 item 12, PM do Financeiro; t-painel: mesmas colunas nas fileiras): a fileira tem tantas colunas iguais quanto a soma dos pesos, e o card de peso 2 ocupa duas;
       antes «2fr 1fr» com o vão de 16 punha a divisa 5 a 6 px fora da das três colunas de cima */
    return ord.map(function (k) { var cs = por[k], soma = cs.reduce(function (n, c) { return n + (c.peso || 1); }, 0), col = k === '_' ? '' : ' style="grid-template-columns:' + (cs.length < 2 ? 'minmax(0,1fr)' : 'repeat(' + soma + ',minmax(0,1fr))') + '"';
      return (av[k] || '') + (cs.length ? '<div data-r122-painel="" class="df-fileira" data-df-fileira="' + esc(k) + '"' + col + '>' + cs.map(function (c) { var h = dfCardHtml(c, ctx); return cs.length > 1 && (c.peso || 1) > 1 ? h.replace('<section ', '<section data-df-span="' + c.peso + '" ') : h; }).join('') + '</div>' : ''); }).join(''); }
  /* esqueleto de 6 cards, 3 por linha, só depois de 120 ms (feature:594-606). «falta no DS»: esqueleto de carregamento */
  function dfEsqHtml() { var l = '<div class="df-esq-l"><i class="df-b" style="width:28%"></i><i class="df-b" style="width:18%"></i><i class="df-b" style="width:16%;margin-left:auto"></i></div>';
    return '<div class="df-esq" aria-busy="true" aria-label="Carregando a dashboard">' + [0, 1, 2, 3, 4, 5].map(function () { return '<div class="df-esq-c"><i class="df-b" style="width:45%;height:12px"></i>' + l + l + l + l + '</div>'; }).join('') + '</div>'; }
  function dfErroHtml() { return '<section class="ds-vazio df-erro" data-df-erro="" role="alert">' + dfIco('warning', 'font-size:var(--texto-tamanho-20);color:var(--risco-texto)') + '<p class="ds-vazio-tx">Não foi possível carregar a dashboard.</p><button type="button" class="cr-b0" data-df-tenta="">Tentar novamente</button></section>'; }
  /* Base nova (feature:652-697): sem a barra; Caixa (sem conta bancária), Operacional com 3 cards e o aviso */
  function dfBnCard(tit, g, cha, tx, bt) { return '<section data-ds="Indicador visual" data-ds-variante="card do painel" data-df-bn="">' + (tit ? '<div class="df-cab"><div class="df-cab-t"><h3>' + esc(tit) + '</h3></div></div>' : '') +
    '<div class="df-bn">' + (g ? dfIco(g, 'font-size:var(--texto-tamanho-20);color:var(--texto-secundario)') : '') + '<b>' + esc(cha) + '</b><p>' + esc(tx) + '</p>' + (bt || '') + '</div></section>'; }
  function dfBaseNovaHtml() { var e = dfEx(), P = dfPerfil(), h = '';
    if (!e.temBanco) h += '<section class="df-sec" aria-label="Caixa"><h2 class="df-sec-t">Caixa <span>Todas as contas</span></h2><div data-r122-painel="" class="df-fileira" style="grid-template-columns:minmax(0,1fr)">' +
      dfBnCard('', 'account_balance', 'Cadastre uma conta bancária', 'Saldo atual, saldo projetado e saldo por conta aparecem depois que a primeira conta bancária é cadastrada em Bancos e Conciliações.', dfPode('cadastrarBanco') && /^(Administrador|Financeiro)$/.test(P.tipo) ? '<a class="cr-b0 ds-compacto df-bt-link" href="#conciliacao" data-df-vai="">+ Adicionar conta</a>' : '') + '</div></section>';
    h += '<section class="df-sec" aria-label="Operacional"><h2 class="df-sec-t">Operacional</h2><div data-r122-painel="" class="df-fileira" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
      dfBnCard('A receber', '', 'Cadastre a primeira conta a receber', 'As contas em atraso, as que vencem hoje, nesta semana e nas próximas semanas aparecem aqui.', dfPode('criarReceber') ? '<button type="button" class="cr-b0 ds-compacto" data-df-criar="conta-a-receber">+ Adicionar recebimento</button>' : '') +
      dfBnCard('A pagar', '', 'Cadastre a primeira conta a pagar', 'Fornecedores, impostos e despesas fixas entram na projeção do caixa.', dfPode('criarPagar') ? '<button type="button" class="cr-b0 ds-compacto" data-df-criar="conta-a-pagar">+ Adicionar pagamento</button>' : '') +
      dfBnCard('A faturar', '', 'Nada a faturar', 'Tarefas finalizadas, orçamentos aprovados e projetos concluídos sem fatura aparecem aqui.', '') + '</div></section>';
    return h + '<div class="df-faixa" role="note" data-df-aviso="base-nova">' + dfIco('info') + '<p><b>Indicadores</b> aparecem depois do primeiro mês com lançamentos. Conciliação, cobranças e notas fiscais entram quando houver contas bancárias, contratos e notas emitidas.</p>' +
      '<a class="ds-botao-texto ds-compacto df-bt-link" href="#onboarding" data-df-vai="">Ver Primeiros passos</a></div>'; }

  /* ---------- a página ---------- */
  function dfInicia(t) { var P = DF.pedido; DF.pedido = null;
    if (P && (P.novo || DF.t !== t)) { DF.t = t; DF.ex = P.ex; var e = dfEx();
      DF.fil = { conta: '', centro: e.centro || '' }; DF.per = { caixa: 30, analise: null }; DF.vis = { fil: dfCopia(DF.fil), per: dfCopia(DF.per) }; DF.ed = null; DF.edGrava = false; DF.cardErro = {}; DF.filAb = DF.mesAb = false; DF.perErro = DF.perTx = null; DF.rec = null; DF.seq++;
      dfPersLe(); DF.estado = e.estado === 'base-nova' ? 'base-nova' : e.estado === 'erro' ? 'erro' : e.estado === 'carregando' ? 'carregando' : 'pronto'; DF.esq = false; DF.entra = true;
      if (e.estado === 'erro-card' && e.card) DF.cardErro[e.card] = 1;
      if (DF.estado === 'carregando') dfEsqDepois(DF.seq);
      if (e.estado === 'recarga') DF.rec = 'esmaecida'; } /* «recarga»: a tela esmaecida com a barra de progresso fica parada, para ver */
    else if (!DF.t) { DF.t = t; DF.vis = { fil: dfCopia(DF.fil), per: dfCopia(DF.per) }; dfPersLe(); }
    if (P) DF.aba = { caixa: 1, acoes: 1, analise: 1 }[P.aba] ? P.aba : 'caixa'; /* valor que não existe cai em Caixa (feature:234-246) */
    if (!t._novo0) t._novo0 = (t.novo || []).slice(); }
  function dfEsqDepois(s) { setTimeout(function () { if (s === DF.seq && DF.estado === 'carregando' && dfNaTela()) { DF.esq = true; dfDesenha(); } }, 120); }
  /* «+ Novo» (D-81 item 1): só as opções com a permissão de criar daquilo; sem nenhuma, a tela não acrescenta nada (o 09-admin lê E.tela.novo) */
  function dfNovoLista() { var N = dfDash().novo || {}, l = (DF.t._novo0 || []).filter(function (x) { var n = N[x[0]]; return n && (n.pede || []).every(dfPode); }); return l.length ? l : null; }
  function dfHash() { var q = []; if (DF.aba !== 'caixa' && DF.estado !== 'base-nova') q.push('aba=' + DF.aba); if (DF.ex) q.push('exemplo=' + encodeURIComponent(DF.ex));
    var h = '#' + DF_ID + (q.length ? '?' + q.join('&') : ''); histTroca(h); } /* a troca de aba não cria entrada no histórico (feature:219-231) */
  function dfMonta(t, m) { dfInicia(t); t.novo = dfNovoLista();
    var nenhum = dfNenhum(), h = '<div class="df-pag" data-df-pag="' + DF.aba + '"' + (DF.ed ? ' data-df-ed=""' : '') + ' data-df-estado="' + DF.estado + '">';
    /* 09/12 (D-102, conferência de tela UI-1, item 13): sai o segundo título («Dashboard financeira» abaixo do topo «Painel | Financeiro»; DS tpai-04) e o
       «Personalizar» vai para a barra, depois dos Filtros; sem barra (base nova, todos os cards ocultos), fica sozinho numa linha, à direita */
    var pers = DF.estado === 'erro' || nenhum ? '' : '<button type="button" class="cr-b0 ds-compacto df-persbt" data-df-pers=""' + (DF.ed ? ' aria-disabled="true"' : '') + '>' + dfIco('edit') + 'Personalizar</button>';
    var abas0 = nenhum || DF.estado === 'base-nova' ? [] : (dfAbaValida(), dfAbas());
    if (pers && !abas0.length) h += '<div class="df-tit">' + pers + '</div>';
    if (nenhum) h += '<section class="ds-vazio" data-df-vazio="perfil"><p class="ds-vazio-tx">Nenhum card disponível para este perfil. As permissões ficam no cadastro do colaborador.</p></section>';
    else if (DF.estado === 'base-nova') h += dfBaseNovaHtml();
    else { var abas = abas0, tudo = !abas.length, ctx = dfCtx();
      h += dfAvisoEscopo() + dfAvisoCentro();
      if (!tudo) h += dfBarraHtml(abas, pers);
      if (DF.ed) h += dfEdHtml();
      h += '<div id="df-painel"' + (tudo ? '' : ' role="tabpanel" aria-labelledby="df-aba-' + DF.aba + '"') + ' class="df-cards' + (DF.rec === 'esmaecida' ? ' df-esm' : '') + (DF.entra && DF.estado === 'pronto' ? ' df-entra' : '') + '"' + (DF.rec === 'esmaecida' ? ' aria-busy="true"' : '') + '>';
      if (tudo) h += DF.ed ? '<section class="ds-vazio" data-df-vazio="oculto-edicao"><p class="ds-vazio-tx">Todos os cards estão ocultos. Clique num item de Cards ocultos, na barra acima, para trazê-lo de volta.</p></section>'
        : '<section class="ds-vazio" data-df-vazio="oculto"><p class="ds-vazio-tx">Nenhum card na tela. Use Personalizar para escolher o que aparece.</p><button type="button" class="ds-botao-texto ds-compacto" data-df-pers="">Personalizar</button></section>';
      else if (DF.estado === 'carregando') h += DF.esq ? dfEsqHtml() : '';
      else if (DF.estado === 'erro') h += dfErroHtml();
      else h += dfGradeHtml(DF.aba, ctx);
      h += '</div>'; }
    m.innerHTML = h + '</div>'; DF.entra = false;
    if (DF.estado === 'pronto') { var cx = dfCtx(); [].forEach.call(m.querySelectorAll('[data-df-card]'), function (el) { var d = DF.regs[el.getAttribute('data-df-card')]; if (d && d.liga && !DF.cardErro[el.getAttribute('data-df-card')]) d.liga(el, cx); }); }
    dfHash(); return true; }
  function dfDesenha(foco) { if (!dfNaTela()) return; var a = document.activeElement, sel = foco || dfSeletor(a); conteudo(); if (sel) { var n = document.querySelector('#conteudo ' + sel); if (n && n.focus) n.focus({ preventScroll: true }); } }
  /* o foco volta ao mesmo controle depois do redesenho */
  function dfSeletor(a) { if (!a || !a.closest || !a.closest('#conteudo [data-df-pag]')) return '';
    var at = ['data-df-aba', 'data-df-dias', 'data-df-amodo', 'data-df-mes', 'data-df-fil', 'data-df-filk', 'data-df-valores', 'data-df-pers', 'data-df-data', 'data-df-ed-salva', 'data-df-ed-cancela', 'data-df-engr', 'data-df-cfg'];
    for (var i = 0; i < at.length; i++) if (a.hasAttribute(at[i])) { var v = a.getAttribute(at[i]); return '[' + at[i] + (v ? '="' + v + '"' : '') + ']' + (at[i] === 'data-df-filk' ? '[data-df-filv="' + a.getAttribute('data-df-filv') + '"]' : ''); }
    return ''; }
  /* recarga (feature:620-650): esmaecida ao trocar filtro ou período (os números antigos ficam até «chegar» o pedido novo; só vale o último); discreta depois de uma ação */
  function dfRecarga(modo) { var s = ++DF.seq; DF.rec = modo || 'esmaecida'; dfDesenha();
    setTimeout(function () { if (s !== DF.seq) return; DF.vis = { fil: dfCopia(DF.fil), per: dfCopia(DF.per) }; DF.rec = null; DF.entra = modo !== 'discreta'; dfAbaValida(); dfDesenha(); }, modo === 'discreta' ? 300 : 450); }
  function dfTrocaAba(id, foco) { if (id === DF.aba) return; DF.aba = id; DF.filAb = DF.mesAb = false; DF.entra = true; DF_TIPAPI.esconde(); dfDesenha(foco ? '[data-df-aba="' + id + '"]' : ''); }

  var dfAbre0 = DFX.abreTelaGancho; /* o gancho do abreTela na posição do antigo 08h (motor/08h-financeiro-dashboard-ganchos.js) */
  DFX.abreTelaGancho = function (id, painel) { var s = String(id || ''), i = s.indexOf('?');
    if ((i < 0 ? s : s.slice(0, i)) !== DF_ID) return dfAbre0.apply(this, arguments);
    if (i < 0 && DF.pedido) return dfAbre0.call(this, DF_ID, painel); /* o núcleo chama de novo, com o nome puro, quando termina de carregar o telas/*.json: o pedido do endereço continua valendo */
    var q = new URLSearchParams(i < 0 ? '' : s.slice(i + 1)), ex = q.get('exemplo') || '';
    DF.pedido = { aba: q.get('aba') || '', ex: ex, novo: !E.tela || E.tela.id !== DF_ID || ex !== DF.ex };
    return dfAbre0.call(this, DF_ID, painel); };
  var dfPagAntes = window.MOTOR_EXT.pagina;
  window.MOTOR_EXT.pagina = function (t, m) { if (t && t.id === DF_ID && t.dashboard) return dfMonta(t, m); return dfPagAntes ? dfPagAntes(t, m) : false; };

  /* ---------- dica do ícone de informação e dica dos gráficos (500 ms com o mouse parado, some em 80 ms; feature:308-317). «falta no DS»: dica com espera ---------- */
  var DF_TIP = { t: null, h: null };
  function dfTipEl() { var d = document.getElementById('df-dica'); if (!d) { d = document.createElement('div'); d.id = 'df-dica'; d.className = 'ds-trico'; d.setAttribute('role', 'tooltip'); d.style.cssText = 'pointer-events:none;max-width:340px;display:none;text-align:left'; document.body.appendChild(d); } return d; }
  var DF_TIPAPI = {
    mostra: function (html, x, y, r) { var d = dfTipEl(); clearTimeout(DF_TIP.h); d.innerHTML = html; d.style.display = 'flex'; var w = d.offsetWidth, hh = d.offsetHeight, vw = innerWidth, vh = innerHeight, L, T;
      if (r) { L = r.right + 8; if (L + w > vw - 8) L = r.left - w - 8; if (L < 8) L = Math.min(vw - w - 8, Math.max(8, r.left)); T = r.top; if (T + hh > vh - 8) T = Math.max(8, vh - hh - 8); }
      else { L = x + 14; if (L + w > vw - 8) L = x - w - 14; if (L < 8) L = 8; T = y + 14; if (T + hh > vh - 8) T = Math.max(8, y - hh - 14); }
      d.style.left = Math.round(L) + 'px'; d.style.top = Math.round(T) + 'px'; },
    esconde: function () { clearTimeout(DF_TIP.t); var d = document.getElementById('df-dica'); if (d) d.style.display = 'none'; } };
  function dfDicaDe(el) { var r = el.getBoundingClientRect(), d = dfTipEl(); DF_TIPAPI.mostra('<p class="ds-trico-tx">' + esc(el.getAttribute('data-df-dica')) + '</p>', 0, 0, { left: r.left, right: r.left, top: r.bottom + 4 }); d.style.left = Math.round(Math.max(8, Math.min(innerWidth - d.offsetWidth - 8, r.left - 8))) + 'px'; }
  document.addEventListener('pointerover', function (e) { var el = e.target.closest && e.target.closest('[data-df-dica]'); if (!el || !dfNaTela() || DF.ed) return; clearTimeout(DF_TIP.h); clearTimeout(DF_TIP.t); DF_TIP.t = setTimeout(function () { if (el.isConnected) dfDicaDe(el); }, 500); });
  document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest('[data-df-dica]'); if (!el) return; clearTimeout(DF_TIP.t); DF_TIP.h = setTimeout(DF_TIPAPI.esconde, 80); });
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-df-dica]'); if (el && dfNaTela() && !DF.ed) dfDicaDe(el); else if (document.getElementById('df-dica') && !(e.target.closest && e.target.closest('[data-df-ponto]'))) DF_TIPAPI.esconde(); });

  /* ---------- janela das engrenagens (Diálogo do DS; o cabeçalho roxo da produção fica no padrão do 2.0) ---------- */
  function dfDialogo(o) { var volta = document.activeElement, v = document.createElement('div'); v.className = 'ds-dialogo-veu'; v.setAttribute('data-df-dlg', '');
    v.innerHTML = '<section class="ds-dialogo df-dlg" role="dialog" aria-modal="true" aria-labelledby="df-dlg-t"><header class="df-dlg-cab"><h2 class="ds-dialogo-tt" id="df-dlg-t">' + esc(o.titulo) + '</h2><button type="button" class="ds-botao-icone ds-compacto" data-df-dlg-x="" aria-label="Fechar">' + dfIco('close') + '</button></header>' +
      '<div class="df-dlg-corpo">' + o.corpo + '</div><footer class="ds-dialogo-rod df-dlg-rod"><button type="button" class="cr-b0" data-df-dlg-x="">Cancelar</button><button type="button" class="cr-b1" data-df-dlg-ok="">Aplicar</button></footer></section>';
    document.body.appendChild(v); var f0 = v.querySelector('input:checked') || v.querySelector('input:not([disabled]),button'); if (f0) f0.focus();
    var fecha = function () { v.remove(); document.removeEventListener('keydown', tecla, true); if (volta && volta.isConnected) volta.focus(); else { var b = o.volta && document.querySelector(o.volta); if (b) b.focus(); } };
    var tecla = function (e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); } else if (e.key === 'Tab') { var fs = [].filter.call(v.querySelectorAll('button,input:not([disabled]),a[href]'), function (x) { return x.offsetParent; }); if (!fs.length) return; var i = fs.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); } } };
    document.addEventListener('keydown', tecla, true);
    v.addEventListener('click', function (e) { if (e.target === v || e.target.closest('[data-df-dlg-x]')) { fecha(); return; } if (e.target.closest('[data-df-dlg-ok]')) { if (o.aplicar(v) !== false) { volta = null; fecha(); } } });
    return v; }

  /* ---------- cliques, teclado ---------- */
  function dfMuda() { DF.filAb = DF.mesAb = false; dfRecarga('esmaecida'); }
  window.addEventListener('click', function (e) { if (!dfNaTela()) return; var t = e.target, b;
    /* Personalizar: o miolo dos cards não responde (feature:1005-1017), só Ocultar e Configurar */
    if (DF.ed && t.closest && t.closest('#df-painel') && !t.closest('.df-ed-bts') && t.closest('a,button,[role=button],[data-df-ponto],svg')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (DF.ed && t.closest && t.closest('.df-faixa a')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    /* o nome da conta abre a conciliação dela (Conciliação › a conta, 08c) */
    if ((b = t.closest && t.closest('a[data-df-conc]')) && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) { e.preventDefault(); var nome = b.getAttribute('data-df-conc');
      location.hash = '#conciliacao'; var n = 0, tenta = function () { var l = [].filter.call(document.querySelectorAll('#conteudo [data-fx-cb-abre]'), function (x) { return x.textContent.trim() === nome; })[0]; if (l) { l.click(); return; } if (++n < 30) setTimeout(tenta, 80); }; setTimeout(tenta, 120); } }, true);
  document.addEventListener('click', function (e) { if (!dfNaTela()) return; var t = e.target, b;
    if (DF.filAb && !t.closest('.df-filw')) { DF.filAb = false; dfDesenha(); }
    if (DF.mesAb && !t.closest('.df-mesw')) { DF.mesAb = false; dfDesenha(); }
    if ((b = t.closest('[role=tab][data-df-aba]'))) { dfTrocaAba(b.getAttribute('data-df-aba')); return; }
    if ((b = t.closest('[data-df-pers]'))) { if (b.getAttribute('aria-disabled') !== 'true') dfEdEntra(); return; }
    if ((b = t.closest('[data-df-ed-cancela]'))) { dfEdSai(false); return; }
    if ((b = t.closest('[data-df-ed-salva]'))) { dfEdSai(true); return; }
    if ((b = t.closest('[data-df-ed-mostra]'))) { var id = b.getAttribute('data-df-ed-mostra'), c = dfCat().filter(function (x) { return x.id === id; })[0]; DF.pers.ocultos = DF.pers.ocultos.filter(function (x) { return x !== id; }); if (c) DF.aba = c.aba; DF.entra = true; dfDesenha('[data-df-card="' + id + '"] [data-df-ocultar]'); return; }
    if ((b = t.closest('[data-df-ed-todos]'))) { DF.pers.ocultos = []; dfDesenha('[data-df-pers]'); return; }
    if ((b = t.closest('[data-df-valores]'))) { DF.pers.ocultar = b.getAttribute('data-df-valores') === 'ocultar'; dfDesenha(); return; }
    if ((b = t.closest('[data-df-ocultar]'))) { var oc = b.getAttribute('data-df-ocultar'); if (DF.pers.ocultos.indexOf(oc) < 0) DF.pers.ocultos.push(oc); dfAbaValida(); dfDesenha('[data-df-ed-mostra="' + oc + '"]'); return; }
    if ((b = t.closest('[data-df-cfg],[data-df-engr]'))) { var ci = b.getAttribute('data-df-cfg') || b.getAttribute('data-df-engr'), dc = DF.regs[ci]; if (dc && dc.config) dc.config(dfCtx()); return; }
    if ((b = t.closest('[data-df-dias]'))) { var nd = +b.getAttribute('data-df-dias'); if (nd !== DF.per.caixa) { DF.per.caixa = nd; dfMuda(); } return; }
    if ((b = t.closest('[data-df-fil]'))) { DF.filAb = !DF.filAb; DF.mesAb = false; dfDesenha('[data-df-fil]'); if (DF.filAb) { var p0 = document.querySelector('#conteudo [data-df-filpop] [aria-checked="true"]'); if (p0) p0.focus(); } return; }
    if ((b = t.closest('[data-df-filk]'))) { var k = b.getAttribute('data-df-filk'), v = b.getAttribute('data-df-filv'); DF.filAb = false; if (DF.fil[k] !== v) { DF.fil[k] = v; dfMuda(); } else dfDesenha('[data-df-fil]'); var fb = document.querySelector('#conteudo [data-df-fil]'); if (fb) fb.focus(); return; }
    if ((b = t.closest('[data-df-fil-limpa]'))) { DF.fil = { conta: '', centro: '' }; dfMuda(); var fb2 = document.querySelector('#conteudo [data-df-fil]'); if (fb2) fb2.focus(); return; }
    if ((b = t.closest('[data-df-fil-x]'))) { DF.fil[b.getAttribute('data-df-fil-x')] = ''; dfMuda(); var fb3 = document.querySelector('#conteudo [data-df-fil]'); if (fb3) fb3.focus(); return; }
    if ((b = t.closest('[data-df-tenta]'))) { DF.estado = 'carregando'; DF.esq = false; var s = ++DF.seq; dfDesenha(); dfEsqDepois(s); setTimeout(function () { if (s !== DF.seq) return; DF.estado = 'pronto'; DF.entra = true; dfDesenha(); }, 900); return; }
    if ((b = t.closest('[data-df-card-tenta]'))) { delete DF.cardErro[b.getAttribute('data-df-card-tenta')]; dfRecarga('discreta'); return; }
    if ((b = t.closest('[data-df-criar]'))) { DF.criando = b.getAttribute('data-df-criar'); window.MOTOR_EXT.criar(DF.criando); return; }
    if ((b = t.closest('[data-df-amodo]'))) { var A = dfPerA(DF.per), md = b.getAttribute('data-df-amodo'), h = perHoje(); if (md === A.modo) return; DF.perErro = DF.perTx = null;
      if (md === 'periodo') { var de = A.ano + '-' + dfPad(A.mes) + '-01', fim = A.ano + '-' + dfPad(A.mes) + '-' + dfPad(dfUltimo(A.ano, A.mes)); DF.per.analise = { modo: 'periodo', de: de, ate: fim > h ? h : fim }; }
      else DF.per.analise = { modo: 'mes', ano: +A.ate.slice(0, 4), mes: +A.ate.slice(5, 7) };
      dfMuda(); return; }
    if ((b = t.closest('[data-df-mes]'))) { if (b.getAttribute('aria-disabled') === 'true') return; var A2 = dfPerA(DF.per), op = b.getAttribute('data-df-mes'), h2 = perHoje();
      if (op === 'lista') { DF.mesAb = !DF.mesAb; DF.filAb = false; dfDesenha('[data-df-mes="lista"]'); if (DF.mesAb) { var sm = document.querySelector('#conteudo .df-meses [aria-selected="true"]'); if (sm) sm.focus(); } return; }
      var na = A2.ano, nm = A2.mes; if (op === 'hoje') { na = +h2.slice(0, 4); nm = +h2.slice(5, 7); } else { nm += +op; if (nm < 1) { nm = 12; na--; } if (nm > 12) { nm = 1; na++; } }
      if (na === A2.ano && nm === A2.mes) return; DF.per.analise = { modo: 'mes', ano: na, mes: nm }; dfMuda(); return; }
    if ((b = t.closest('[data-df-mesv]'))) { var mv = b.getAttribute('data-df-mesv').split('-'); DF.per.analise = { modo: 'mes', ano: +mv[0], mes: +mv[1] }; dfMuda(); var mb = document.querySelector('#conteudo [data-df-mes="lista"]'); if (mb) mb.focus(); return; }
  });
  /* datas do modo Período: aplicam ao sair do campo ou com Enter; data inválida deixa o campo em vermelho e não muda os dados */
  function dfAplicaDatas() { var de = document.querySelector('#conteudo [data-df-data="de"]'), ate = document.querySelector('#conteudo [data-df-data="ate"]'); if (!de || !ate) return;
    var r = dfPerValida(de.value, ate.value), A = dfPerA(DF.per); DF.perTx = { de: de.value, ate: ate.value };
    var noPar = document.activeElement && document.activeElement.matches && document.activeElement.matches('#conteudo [data-df-data]'); /* foi de um campo de data para o outro: o foco fica onde a pessoa está */
    if (r.tx) { DF.perErro = r; dfDesenha(noPar ? '' : '[data-df-data="' + r.campo + '"]'); return; }
    DF.perErro = DF.perTx = null; if (r.de === A.de && r.ate === A.ate) { dfDesenha(); return; } DF.per.analise = { modo: 'periodo', de: r.de, ate: r.ate }; dfMuda(); }
  document.addEventListener('change', function (e) { if (dfNaTela() && e.target.matches && e.target.matches('[data-df-data]')) setTimeout(dfAplicaDatas, 0); }); /* ao sair do campo (feature:543); depois do foco chegar ao destino */
  document.addEventListener('keydown', function (e) { if (!dfNaTela()) return; var t = e.target;
    if (e.key === 'Enter' && t.matches && t.matches('[data-df-data]')) { e.preventDefault(); dfAplicaDatas(); return; }
    /* abas pelo teclado: as setas abrem a vizinha e dão a volta (feature:269-279) */
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && t.matches && t.matches('[role=tab][data-df-aba]')) { e.preventDefault(); var abas = dfAbas(), i = abas.map(function (a) { return a.id; }).indexOf(DF.aba), n = abas.length;
      if (n > 1) dfTrocaAba(abas[(i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n].id, true); return; }
    if (e.key === 'Escape' && (DF.filAb || DF.mesAb)) { var qual = DF.filAb ? '[data-df-fil]' : '[data-df-mes="lista"]'; DF.filAb = DF.mesAb = false; dfDesenha(qual); return; }
    /* Personalizar: Enter e espaço dentro do card não fazem nada, só nos botões Ocultar e Configurar */
    if (DF.ed && (e.key === 'Enter' || e.key === ' ') && t.closest && t.closest('#df-painel') && !t.closest('.df-ed-bts')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* ---------- «+ Novo» da dashboard (D-81 item 1): a criação abre por cima (a aba de criar do 2.0, 12-criar); desativada no Personalizar; ao salvar, recarga discreta ---------- */
  window.addEventListener('click', function (e) { if (!E.tela || E.tela.id !== DF_ID || !DF.t) return; var t = e.target, b = t.closest && t.closest('[data-adm-novo]');
    if (b) { var x = (dfDash().novo || {})[b.getAttribute('data-adm-novo')]; if (!x) return; e.preventDefault(); e.stopImmediatePropagation(); if (DF.ed) return;
      ADM.novo = false; var mn = document.querySelector('#topo .adm-novo'); if (mn) mn.remove(); var bt = document.querySelector('#topo .novo'); if (bt) bt.setAttribute('aria-expanded', 'false');
      DF.criando = x.criar; window.MOTOR_EXT.criar(x.criar); return; }
    if (t.closest && t.closest('#topo .novo')) setTimeout(function () { if (!DF.ed) return; [].forEach.call(document.querySelectorAll('#topo .adm-novo [data-adm-novo]'), function (o) { o.setAttribute('aria-disabled', 'true'); o.setAttribute('data-df-novo-off', ''); }); }, 0);
    /* salvar pela aba de criar aberta pela dashboard: a aba fecha (ou reabre vazia no «Salvar e incluir outra») e os cards se atualizam sem esmaecer */
    if (DF.criando && t.closest && t.closest('#cr-aba [data-cr-criar], #cr-aba [data-fx-outra]')) { var outra = !!t.closest('[data-fx-outra]'), ch = DF.criando;
      setTimeout(function () { var ab = typeof CR !== 'undefined' ? CR.ab : null, err = !!document.querySelector('#cr-aba [aria-invalid="true"]');
        if ((!ab || (outra && ab === ch && !err)) && dfNaTela()) { if (!ab) DF.criando = null; dfRecarga('discreta'); } }, 80); } }, true);

  /* ---------- quadro de resumo da linha (fase 2, feature:2025-2036): abre ao parar o mouse 500 ms na linha ou com o foco do teclado, some 80 ms depois que o
     mouse sai, fica dentro da janela (8 px), nada nele é clicável e o clique sobre ele não chega ao card (é engolido). Casca: Dica rica do DS (.ds-trico) ---------- */
  var DF_RES = { fn: {}, t: null, h: null, el: null };
  function dfResumo(id, fn) { DF_RES.fn[id] = fn; }
  dfResumo.fecha = dfResFecha;
  function dfResEl() { var d = document.getElementById('df-res'); if (d) return d; d = document.createElement('div'); d.id = 'df-res'; d.className = 'ds-trico df-res'; d.setAttribute('role', 'tooltip'); d.style.display = 'none';
    var engole = function (e) { e.preventDefault(); e.stopPropagation(); }; ['click', 'auxclick', 'dblclick', 'contextmenu'].forEach(function (k) { d.addEventListener(k, engole, true); });
    d.addEventListener('mousedown', function (e) { if (e.button === 1) e.preventDefault(); });
    d.addEventListener('pointerover', function () { clearTimeout(DF_RES.h); });
    d.addEventListener('pointerout', function (e) { if (!d.contains(e.relatedTarget) && !(DF_RES.el && DF_RES.el.contains(e.relatedTarget))) { clearTimeout(DF_RES.h); DF_RES.h = setTimeout(dfResFecha, 80); } });
    document.body.appendChild(d); return d; }
  function dfResFecha() { clearTimeout(DF_RES.t); clearTimeout(DF_RES.h); var d = document.getElementById('df-res'); if (d) d.style.display = 'none'; if (DF_RES.el) DF_RES.el.removeAttribute('aria-describedby'); DF_RES.el = null; }
  function dfResAbre(el) { if (!el.isConnected || !dfNaTela() || DF.ed) return; var k = el.getAttribute('data-df-res') || '', i = k.indexOf(':'), fn = DF_RES.fn[k.slice(0, i)]; if (!fn) return;
    var html = fn(k.slice(i + 1), dfCtx(), el); if (!html) return; DF_TIPAPI.esconde();
    var d = dfResEl(); d.innerHTML = html; d.style.display = 'flex'; var r = el.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, vw = innerWidth, vh = innerHeight, L = r.right + 8, T = r.top;
    if (L + w > vw - 8) L = r.left - w - 8; /* ao lado da linha; sem espaço, do outro lado; sem nenhum, embaixo */
    if (L < 8) { L = Math.max(8, Math.min(vw - w - 8, r.left)); T = r.bottom + 4; if (T + h > vh - 8) T = r.top - h - 4; }
    if (T + h > vh - 8) T = vh - h - 8; if (T < 8) T = 8;
    d.style.left = Math.round(L) + 'px'; d.style.top = Math.round(T) + 'px'; DF_RES.el = el; el.setAttribute('aria-describedby', 'df-res'); }
  document.addEventListener('pointerover', function (e) { var el = e.target.closest && e.target.closest('[data-df-res]'); if (!el || !dfNaTela() || DF.ed) return;
    clearTimeout(DF_RES.h); if (el === DF_RES.el) return; clearTimeout(DF_RES.t); if (DF_RES.el) dfResFecha(); DF_RES.t = setTimeout(function () { dfResAbre(el); }, 500); });
  document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest('[data-df-res]'); if (!el || el.contains(e.relatedTarget)) return;
    var box = document.getElementById('df-res'); if (box && box.contains(e.relatedTarget)) return; clearTimeout(DF_RES.t); clearTimeout(DF_RES.h); DF_RES.h = setTimeout(dfResFecha, 80); });
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-df-res]'); if (el && dfNaTela() && !DF.ed) { clearTimeout(DF_RES.t); dfResAbre(el); } else if (DF_RES.el) dfResFecha(); });
  document.addEventListener('pointerdown', function (e) { if (DF_RES.el && !(e.target.closest && e.target.closest('#df-res'))) dfResFecha(); }, true);
  window.addEventListener('hashchange', dfResFecha); window.addEventListener('scroll', function () { if (DF_RES.el) dfResFecha(); }, true);

  /* ---------- calendário dos campos De e até (feature:541-543: «com calendário»; a data escolhida já aplica o período). «falta no DS»: o Seletor de data
     (411:3633) não tem código no protótipo; montado com Botão de ícone, a casca da Dica rica e botões de dia ---------- */
  var DF_CAL = { campo: '', ano: 0, mes: 0, volta: null };
  function dfCalBt(c) { return '<button type="button" class="ds-botao-icone ds-compacto df-cal-bt" data-df-cal="' + c + '" aria-haspopup="dialog" aria-expanded="' + (DF_CAL.campo === c) + '" aria-label="' + (c === 'de' ? 'Escolher a data inicial no calendário' : 'Escolher a data final no calendário') + '" title="Calendário">' + dfIco('calendar_today') + '</button>'; }
  function dfCalFecha(foco) { var p = document.getElementById('df-cal'); if (p) p.remove(); var c = DF_CAL.campo; DF_CAL.campo = ''; document.removeEventListener('keydown', dfCalTecla, true);
    var b = c && document.querySelector('#conteudo [data-df-cal="' + c + '"]'); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function dfCalTecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); dfCalFecha(true); } }
  function dfCalAbre(c) { var inp = document.querySelector('#conteudo [data-df-data="' + c + '"]'), b = document.querySelector('#conteudo [data-df-cal="' + c + '"]'); if (!inp || !b) return;
    var iso = dfDeBR(inp.value) || perHoje(); dfCalFecha(false); DF_CAL.campo = c; DF_CAL.ano = +iso.slice(0, 4); DF_CAL.mes = +iso.slice(5, 7); b.setAttribute('aria-expanded', 'true'); dfCalDesenha(iso);
    document.addEventListener('keydown', dfCalTecla, true); var s = document.querySelector('#df-cal [aria-pressed="true"]') || document.querySelector('#df-cal [data-df-cal-dia]'); if (s) s.focus(); }
  function dfCalDesenha(sel) { var p = document.getElementById('df-cal'); if (!p) { p = document.createElement('div'); p.id = 'df-cal'; p.className = 'ds-trico df-cal'; p.setAttribute('role', 'dialog'); document.body.appendChild(p); }
    var A = DF_CAL.ano, M = DF_CAL.mes, h = perHoje(), ini = new Date(A, M - 1, 1).getDay(), n = dfUltimo(A, M), dias = '', i;
    p.setAttribute('aria-label', (DF_CAL.campo === 'de' ? 'Data inicial' : 'Data final') + ': ' + DF_MESES[M - 1] + ' de ' + A);
    for (i = 0; i < ini; i++) dias += '<span></span>';
    for (i = 1; i <= n; i++) { var d = A + '-' + dfPad(M) + '-' + dfPad(i); dias += '<button type="button" data-df-cal-dia="' + d + '" aria-pressed="' + (d === sel) + '"' + (d === h ? ' aria-current="date"' : '') + ' aria-label="' + i + ' de ' + DF_MESES[M - 1] + ' de ' + A + '">' + i + '</button>'; }
    p.innerHTML = '<div class="df-cal-cab"><button type="button" class="ds-botao-icone ds-compacto" data-df-cal-mes="-1" aria-label="Mês anterior">' + dfIco('chevron_left') + '</button><b>' + DF_MESES[M - 1].replace(/^./, function (x) { return x.toUpperCase(); }) + ' de ' + A + '</b>' +
      '<button type="button" class="ds-botao-icone ds-compacto" data-df-cal-mes="1" aria-label="Próximo mês">' + dfIco('chevron_right') + '</button></div><div class="df-cal-sem" aria-hidden="true"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div><div class="df-cal-dias">' + dias + '</div>';
    var b = document.querySelector('#conteudo [data-df-cal="' + DF_CAL.campo + '"]'), r = b ? b.getBoundingClientRect() : { left: 8, bottom: 8 }, w = p.offsetWidth, hh = p.offsetHeight, L = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)), T = r.bottom + 4;
    if (T + hh > innerHeight - 8) T = Math.max(8, r.top - hh - 4); p.style.left = Math.round(L) + 'px'; p.style.top = Math.round(T) + 'px'; }
  document.addEventListener('click', function (e) { var t = e.target, b;
    if ((b = t.closest && t.closest('#conteudo [data-df-cal]'))) { if (DF.ed) return; var c = b.getAttribute('data-df-cal'); if (DF_CAL.campo === c) dfCalFecha(true); else dfCalAbre(c); return; }
    if (!DF_CAL.campo) return;
    if ((b = t.closest && t.closest('#df-cal [data-df-cal-mes]'))) { DF_CAL.mes += +b.getAttribute('data-df-cal-mes'); if (DF_CAL.mes < 1) { DF_CAL.mes = 12; DF_CAL.ano--; } if (DF_CAL.mes > 12) { DF_CAL.mes = 1; DF_CAL.ano++; }
      var inp = document.querySelector('#conteudo [data-df-data="' + DF_CAL.campo + '"]'); dfCalDesenha(inp ? dfDeBR(inp.value) : ''); var f = document.querySelector('#df-cal [data-df-cal-mes="' + b.getAttribute('data-df-cal-mes') + '"]'); if (f) f.focus(); return; }
    if ((b = t.closest && t.closest('#df-cal [data-df-cal-dia]'))) { var c2 = DF_CAL.campo, i2 = document.querySelector('#conteudo [data-df-data="' + c2 + '"]'), v = b.getAttribute('data-df-cal-dia').split('-').reverse().join('/');
      dfCalFecha(false); if (i2) { i2.value = v; dfAplicaDatas(); } return; } /* a data escolhida já aplica o período (feature:543) */
    if (!(t.closest && t.closest('#df-cal'))) dfCalFecha(false); });
  window.addEventListener('hashchange', function () { if (DF_CAL.campo) dfCalFecha(false); });

  window.DashFin = { registra: function (d) { if (d && d.id) DF.regs[d.id] = d; }, grade: function (aba, fn) { DF.grades[aba] = fn; }, barra: function (aba, fn) { DF.barras[aba] = fn; },
    recarrega: dfRecarga, ctx: dfCtx, tip: DF_TIPAPI, dialogo: dfDialogo, resumo: dfResumo, redesenha: function () { dfDesenha(); }, estado: function () { return { aba: DF.aba, estado: DF.estado, editando: !!DF.ed, filtros: dfCopia(DF.fil), ocultos: DF.pers ? DF.pers.ocultos.slice() : [], mascara: dfMask() }; } };

  /* ---------- estilo da tela: só tokens do DS; o que o DS não tem vai declarado na entrega (faltas no DS) ---------- */
  (function () { if (document.getElementById('df-estilo')) return; var s = document.createElement('style'); s.id = 'df-estilo'; s.textContent = [
    '.df-pag{display:flex;flex-direction:column;gap:var(--md-sys-space-12);min-width:0;padding:var(--md-sys-space-16) var(--md-sys-space-24) var(--md-sys-space-24);container-type:inline-size;container-name:dfpag}',
    '#conteudo>.df-pag{padding:0}#conteudo>.df-pag .df-ed{top:calc(var(--md-sys-space-24) * -1)}', /* 08/12 D-89 (PM do Financeiro): fora da coluna de Relatórios (a dashboard é a visão Financeiro do Painel), a margem é a da casca, como no Painel: 24 em volta, a 24 do topo; a barra do Personalizar segue grudada no topo (sobe os 24 da margem) */
    '.df-tit{display:flex;align-items:center;gap:var(--md-sys-space-12);min-height:var(--altura-36)}',
    '.df-tit{justify-content:flex-end}', /* D-102, UI-1 item 13: sem o 2º título, a linha só leva o Personalizar quando não há barra */
    '.df-pag .cr-b0 .ms,.df-pag .cr-b1 .ms,.df-pag .ds-botao-texto .ms{font-size:var(--texto-tamanho-18);margin-right:var(--md-sys-space-4)}',
    '.df-faixa{display:flex;align-items:flex-start;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-selecionado);color:var(--texto-principal);font-size:var(--md-sys-typescale-body-medium-size);line-height:1.45}',
    '.df-faixa p{margin:0;flex:1;min-width:0}.df-faixa>.ms{color:var(--texto-secundario);margin-top:2px}.df-faixa .df-bt-link{flex:none;align-self:center}',
    '.df-barra{display:flex;align-items:flex-end;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-16);border-bottom:1px solid var(--borda-linha)}',
    '.df-abas.cr-abas{padding:0;border-bottom:0;margin-bottom:-1px}',
    /* D-102, UI-1 item 14: a aba escolhida vai a 700 sem mudar a largura (reserva a largura do 700 num ::before invisível, de altura 0; o ::after é a área de clique do DS, ds-correcoes.css:83) e a barra tem altura fixa (36 de conteúdo), para as abas não subirem 2 px quando a direita da barra muda */
    '.df-abas.cr-abas [role=tab]{display:inline-flex;flex-direction:column;align-items:center}', '.df-abas.cr-abas [role=tab]::before{content:attr(data-rot);font-weight:700;height:0;overflow:hidden;visibility:hidden;pointer-events:none}', '.df-barra-d{min-height:calc(var(--altura-36) + var(--md-sys-space-8))}',
    '.df-barra-d{display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-8);margin-left:auto;padding-bottom:var(--md-sys-space-8)}',
    '.df-barra-d[inert],.df-etqs[inert]{opacity:.45}',
    '.df-per{display:inline-flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap}',
    '.df-per-et{display:inline-flex;align-items:center;gap:var(--md-sys-space-4);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-secundario);white-space:nowrap}',
    '.df-per-et .ms{font-size:var(--texto-tamanho-16)}',
    '.df-perde{display:inline-flex;align-items:center;gap:var(--md-sys-space-8);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-secundario)}',
    '.df-perde label{display:inline-flex;align-items:center;gap:var(--md-sys-space-4)}',
    '.df-perde input{box-sizing:border-box;width:104px;height:var(--altura-32);padding:0 var(--md-sys-space-8);border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-extra-small-increased);font:inherit;color:var(--texto-principal);background:var(--fundo-superficie)}',
    '.df-perde input[aria-invalid=true]{border-color:var(--risco-borda);color:var(--risco-texto)}',
    '.df-per-erro{flex-basis:100%;text-align:right;font-size:var(--md-sys-typescale-body-small-size);color:var(--risco-texto)}',
    '.df-mesw,.df-filw{position:relative;display:inline-flex}',
    '.df-meses{right:auto;left:0;top:calc(100% + 4px);max-height:320px;overflow:auto;width:max-content;min-width:200px}',
    /* D-102, UI-1 item 13: Personalizar e Filtros são botões secundários na barra e seguem o padrão da barra (DS barra-11 e K10-3, ds-correcoes.css): branco, contorno de campo, texto principal */
    '.df-pag :is(.df-filbt,.df-persbt):not([data-df-filn]):not([aria-expanded="true"]){background:var(--fundo-superficie);border-color:var(--borda-campo);color:var(--texto-principal)}', '.df-pag :is(.df-filbt,.df-persbt):not([data-df-filn]):not([aria-expanded="true"]):not([aria-disabled="true"]):hover{background:var(--fundo-sutil)}',
    '.df-filbt[data-df-filn]{background:var(--fundo-selecionado);color:var(--acao-primaria);border-color:var(--acao-primaria)}',
    '.df-filn{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:var(--md-sys-space-8);padding:0 var(--md-sys-space-4);box-sizing:border-box;border-radius:var(--md-sys-shape-corner-full);background:var(--acao-primaria);color:var(--texto-sobre-acao);font-size:var(--md-sys-typescale-label-small-size);font-weight:700}',
    '.df-filpop{position:absolute;right:0;top:calc(100% + 4px);z-index:50;box-sizing:border-box;width:max-content;max-width:min(560px,calc(100vw - 32px));padding:var(--md-sys-space-12);background:var(--fundo-superficie);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);box-shadow:var(--sombra-2)}',
    '.df-filcols{display:grid;grid-template-columns:repeat(2,minmax(200px,1fr));gap:var(--md-sys-space-16)}.df-filpop .ds-grupo{margin:0}',
    '.df-filops{display:flex;flex-direction:column;gap:var(--md-sys-space-2)}',
    '.df-filop{all:unset;position:relative;box-sizing:border-box;display:flex;align-items:center;min-height:var(--altura-32);padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal);cursor:pointer}',
    '.df-filop:hover{background:var(--fundo-sutil)}.df-filop[aria-checked=true]{background:var(--fundo-selecionado);font-weight:600}.df-filop:focus-visible{outline:2px solid var(--borda-foco);outline-offset:-2px}',
    '.df-filrod{display:flex;justify-content:flex-end;margin-top:var(--md-sys-space-8);border-top:1px solid var(--borda-linha);padding-top:var(--md-sys-space-8)}',
    '.df-chip{cursor:default}.df-chip .ms{font-size:var(--texto-tamanho-16);color:var(--texto-secundario)}.df-chip[aria-disabled=true]{background:var(--fundo-sutil)}',
    '.df-chip-x{all:unset;position:relative;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:var(--md-sys-shape-corner-full);cursor:pointer;font-size:var(--texto-tamanho-16)}',
    '.df-chip-x:hover{background:var(--camada-estado-hover)}.df-chip-x:focus-visible{outline:2px solid var(--borda-foco)}',
    '.df-pag .ds-filtros-ativos{margin:0}',
    '.df-prog{position:relative;height:3px;margin-top:-10px;overflow:hidden;background:var(--fundo-selecionado)}.df-prog[hidden]{display:none}',
    '.df-prog::before{content:"";position:absolute;top:0;bottom:0;left:-35%;width:35%;background:var(--acao-primaria);animation:dfProg 1.1s infinite linear}',
    '@keyframes dfProg{from{left:-35%}to{left:100%}}',
    '.df-cards{display:flex;flex-direction:column;gap:var(--md-sys-space-16);min-width:0}',
    '.df-esm{opacity:.5;pointer-events:none}',
    '.df-entra>*{animation:dfEntra .2s ease-out both}@keyframes dfEntra{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    '.df-pag [data-r122-painel].df-fileira{grid-auto-rows:auto}',
    '@container dfpag (max-width:780px){.df-pag .df-fileira{grid-template-columns:minmax(0,1fr)!important}.df-pag .df-fileira>[data-df-span]{grid-column:auto}}',
    '.df-pag .df-fileira>[data-df-span="2"]{grid-column:span 2}.df-pag .df-fileira>[data-df-span="3"]{grid-column:span 3}',
    '.df-pag [data-df-card],.df-pag [data-df-bn]{background:var(--fundo-superficie);display:flex;flex-direction:column;gap:var(--md-sys-space-12);min-width:0;color:var(--texto-principal);cursor:default;font-size:var(--md-sys-typescale-body-medium-size)}',
    '.df-pag [data-df-card].r122-crit{background:var(--risco-fundo)}',
    '.df-cab{display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-8);min-width:0}',
    '.df-cab-t{display:flex;align-items:center;gap:var(--md-sys-space-4);flex:1 0 auto;max-width:100%;min-width:0}.df-cab-s{flex:1 0 100%;min-width:0}.df-corpo{display:flex;flex-direction:column;gap:var(--md-sys-space-8);flex:1 1 auto;min-width:0}',
    '.df-cab-d{display:flex;align-items:center;gap:var(--md-sys-space-4) var(--md-sys-space-12);flex-wrap:wrap;justify-content:flex-end;margin-left:auto;font-size:var(--md-sys-typescale-body-small-size)}',
    '.df-info{all:unset;position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:var(--md-sys-shape-corner-full);color:var(--texto-terciario);cursor:default}',
    '.df-info .ms{font-size:var(--texto-tamanho-16)}.df-info:focus-visible{outline:2px solid var(--borda-foco)}',
    '.df-sub{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.df-cinza{margin:0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.df-pag a[data-df-vai],.df-link{color:var(--texto-link);text-decoration:none;cursor:pointer;border-radius:var(--md-sys-shape-corner-extra-small)}',
    '.df-pag a[data-df-vai]:hover{text-decoration:underline}.df-pag a[data-df-vai]:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}',
    '.df-pag a.df-bt-link{display:inline-flex;align-items:center;text-decoration:none}.df-pag a.cr-b0.df-bt-link{color:var(--texto-principal)}',
    '.df-pag[data-df-ed] [data-df-card]{outline:2px dashed var(--borda-campo);outline-offset:2px}',
    '.df-ed-bts{display:inline-flex;gap:var(--md-sys-space-4);flex:none;margin:calc(var(--md-sys-space-8) * -1) 0 calc(var(--md-sys-space-8) * -1) auto}',
    '.df-ed{position:sticky;top:0;z-index:7;display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12) var(--md-sys-space-16);background:var(--fundo-superficie);border:1px solid var(--acao-primaria);border-radius:var(--md-sys-shape-corner-medium);box-shadow:var(--sombra-2)}',
    '.df-ed-l1{display:flex;align-items:center;gap:var(--md-sys-space-16);flex-wrap:wrap}.df-ed-tx{flex:1;min-width:240px;display:flex;flex-direction:column;gap:var(--md-sys-space-2)}',
    '.df-ed-tx span{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.df-ed-l2{display:flex;align-items:center;gap:var(--md-sys-space-8) var(--md-sys-space-24);flex-wrap:wrap;border-top:1px solid var(--borda-linha);padding-top:var(--md-sys-space-8)}',
    '.df-ed-bl{display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap;min-width:0}',
    '.df-ed-rot{font-size:var(--md-sys-typescale-label-large-size);font-weight:600}',
    '.df-cerr{display:flex;flex-direction:column;align-items:flex-start;gap:var(--md-sys-space-8)}.df-cerr p{margin:0;color:var(--texto-secundario)}.df-cerr>.ms{color:var(--risco-texto)}',
    '.df-esq{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-16)}',
    '@container dfpag (max-width:780px){.df-esq{grid-template-columns:minmax(0,1fr)}}',
    '.df-esq-c{display:flex;flex-direction:column;gap:var(--md-sys-space-16);padding:var(--md-sys-space-16);background:var(--fundo-superficie);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);min-height:180px}',
    '.df-esq-l{display:flex;gap:var(--md-sys-space-8);align-items:center}',
    '.df-b{display:block;height:10px;border-radius:var(--md-sys-shape-corner-extra-small);background:linear-gradient(90deg,var(--fundo-sutil) 0%,var(--borda-linha) 45%,var(--fundo-sutil) 90%);background-size:300% 100%;animation:dfBrilho 1.4s infinite linear}',
    '@keyframes dfBrilho{from{background-position:0% 0}to{background-position:100% 0}}',
    '.df-erro{border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-superficie)}',
    '.df-sec{display:flex;flex-direction:column;gap:var(--md-sys-space-8)}',
    '.df-sec-t{margin:0;font-size:var(--md-sys-typescale-title-small-size);font-weight:600}.df-sec-t span{margin-left:var(--md-sys-space-8);font-weight:400;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}',
    '.df-bn{display:flex;flex-direction:column;align-items:flex-start;gap:var(--md-sys-space-8)}.df-bn p{margin:0;color:var(--texto-secundario)}',
    '.df-dlg{width:560px;padding:0;gap:0;max-height:calc(100vh - 32px);overflow:hidden}',
    '.df-dlg-cab{display:flex;align-items:center;gap:var(--md-sys-space-8);padding:var(--md-sys-space-16) var(--md-sys-space-16) var(--md-sys-space-8) var(--md-sys-space-24)}.df-dlg-cab h2{flex:1}',
    '.df-dlg-corpo{display:flex;flex-direction:column;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-24) var(--md-sys-space-16);overflow:auto;font-size:var(--md-sys-typescale-body-medium-size);line-height:1.45}',
    '.df-dlg-corpo p{margin:0}.df-dlg-rod{padding:var(--md-sys-space-12) var(--md-sys-space-24) var(--md-sys-space-24)}',
    '.df-op{display:flex;gap:var(--md-sys-space-12);align-items:flex-start;padding:var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);cursor:pointer}',
    '.df-op:has(input:checked){border-color:var(--acao-primaria);background:var(--fundo-selecionado)}.df-op[aria-disabled=true]{cursor:default;color:var(--texto-desativado)}',
    '.df-op input{margin:3px 0 0;accent-color:var(--acao-primaria)}.df-op>span{display:flex;flex-direction:column;gap:var(--md-sys-space-4);min-width:0}.df-op small{color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}',
    '.df-op b{font-weight:600}.df-nota{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '#topo .adm-novo [data-df-novo-off]{color:var(--texto-desativado);cursor:default}#topo .adm-novo [data-df-novo-off] b,#topo .adm-novo [data-df-novo-off] small{color:inherit}',
    '.df-res{pointer-events:auto;cursor:default;max-width:min(340px,calc(100vw - 16px));text-align:left;gap:var(--md-sys-space-8)}',
    '.df-res-tit{margin:0;font-size:var(--md-sys-typescale-title-small-size);font-weight:600;color:var(--texto-principal)}',
    '.df-res-ns{display:flex;gap:var(--md-sys-space-16);margin:0}.df-res-ns>div{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.df-res-ns dt{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}.df-res-ns dd{margin:0;font-weight:600;color:var(--texto-principal);white-space:nowrap}',
    '.df-res-sub{margin:0;font-size:var(--md-sys-typescale-label-small-size);font-weight:600;color:var(--texto-terciario)}',
    '.df-res-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--md-sys-space-8)}.df-res-l li{display:flex;gap:var(--md-sys-space-12);justify-content:space-between;align-items:baseline}',
    '.df-res-l li>span{display:flex;flex-direction:column;min-width:0}.df-res-l li small{color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}.df-res-l li>b{white-space:nowrap;font-weight:600}',
    '.df-res-rod{display:flex;align-items:center;gap:var(--md-sys-space-4);margin:0;padding-top:var(--md-sys-space-8);border-top:1px solid var(--borda-sutil);font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.df-cal-bt{margin-left:calc(-1 * var(--md-sys-space-4))}',
    '.df-cal{pointer-events:auto;width:auto;max-width:none;gap:var(--md-sys-space-8)}.df-cal-cab{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8)}.df-cal-cab b{font-weight:600}',
    '.df-cal-sem,.df-cal-dias{display:grid;grid-template-columns:repeat(7,var(--altura-32));gap:2px;text-align:center}.df-cal-sem span{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    '.df-cal-dias button{height:var(--altura-32);border:0;border-radius:var(--md-sys-shape-corner-full);background:none;font:inherit;color:var(--texto-principal);cursor:pointer}',
    '.df-cal-dias button:hover{background:var(--card-hover)}.df-cal-dias button[aria-current=date]{font-weight:700;color:var(--texto-link)}',
    '.df-cal-dias button[aria-pressed=true]{background:var(--acao-primaria);color:var(--texto-sobre-acao)}.df-cal-dias button:focus-visible{outline:2px solid var(--borda-foco);outline-offset:1px}',
    '@media (prefers-reduced-motion:reduce){.df-b,.df-prog::before,.df-entra>*{animation:none}}'
  ].join('\n'); document.head.appendChild(s); })();
  /* ===== fim financeiro-dashboard ===== */
  /* ===== financeiro-dashboard-caixa ===== (FIN-8, AT-8872; D-78, D-79 e D-81 do PM do Financeiro, 07/12/2026; regra: regras/dashboard-financeira.feature, grupo C)
     A aba Caixa da Dashboard financeira, pela API do núcleo (08h, window.DashFin): Saldo atual, Previsto no período, Fôlego do caixa, Fluxo projetado, Saldo por conta
     bancária e, com centro de custo no filtro, o Resultado do centro de custo. Os números saem do dados.json (financeiro.contas: as contas em aberto, o vencimento e a conta
     bancária de cada uma, pelas funções do 08b e do 08f; financeiro.conciliacao: o saldo no Auvo e a pendência de cada conta, pelo 08c), com o hoje do protótipo; o que a base
     do protótipo não tem (saldo no fim de cada mês, pagamentos dos 3 meses fechados, custo fixo, resultado do centro) é o bloco «exemplo» de telas/dashboard-financeira.json.
     Cor só para o que sinaliza (negativo, alerta); o roxo e o verde da produção ficam neutros (forma, D-44). «falta no DS»: mini gráfico de colunas com clique por coluna,
     gráfico de linha sobre colunas do Fluxo projetado, barra de participação da conta. */
  var DFC_ABR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], DFC_C = { k: null, v: null };
  function dfcAbr(ym) { return DFC_ABR[+String(ym).slice(5, 7) - 1]; }
  function dfcCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function dfcR2(n) { return Math.round(n * 100) / 100; }
  function dfcMeses(r) { return r.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + (r < 2 ? ' mês' : ' meses'); } /* abaixo de 2, «mês», pelo valor já arredondado (feature:1440) */
  /* a projeção de cada dia (feature:1554-1567): saldo de hoje + atraso a receber (se incluído) − atraso a pagar + o que vence em cada dia, de hoje até o fim do período */
  function dfcSerie(lanc, saldo0, N, h, incl) { var ent = [], sai = [], aR = 0, aP = 0, nR = 0, i, s, sd = [];
    for (i = 0; i <= N; i++) { ent.push(0); sai.push(0); }
    lanc.forEach(function (l) { var d = dfDif(h, l.venc); if (d < 0) { if (l.lado === 'receber') { aR += l.v; nR++; } else aP += l.v; return; } if (d > N) return; if (l.lado === 'receber') ent[d] += l.v; else sai[d] += l.v; });
    s = saldo0 + (incl ? aR : 0) - aP; for (i = 0; i <= N; i++) { s += ent[i] - sai[i]; sd.push(dfcR2(s)); }
    var iMen = 0; sd.forEach(function (v, k) { if (v < sd[iMen]) iMen = k; });
    return { ent: ent, sai: sai, saldo: sd, aR: dfcR2(aR), aP: dfcR2(aP), nR: nR, iMen: iMen, iNeg: sd.findIndex(function (v) { return v < 0; }) }; }
  function dfcDados(ctx) { var P = ctx.periodoDe('caixa'), fc = ctx.filtros.conta, incl = ctx.cfg('fluxo').incluirReceberEmAtraso !== false, X = ctx.dado || {};
    var k = JSON.stringify([fc, P.dias, incl, ctx.ex.extras || '', ctx.cfg('folego'), ctx.hoje]); if (DFC_C.k === k && DFC_C.v) return DFC_C.v;
    fxD51Aplica(); var h = ctx.hoje, N = P.dias;
    var contas = fxCbContas().map(function (c, i) { return { nome: fxNomeConc(c), saldo: DFX.fxCbSaldo(c), pend: fxCbPend(c) > 0, i: i }; })
      .filter(function (x) { return !fc || x.nome === fc; }).sort(function (a, b) { return dfCmp(a.nome, b.nome) || a.i - b.i; }); /* em ordem alfabética, sem diferenciar maiúscula (feature:1729) */
    var lanc = [];
    fxContas().forEach(function (d) { if (fxQuitada(d)) return; var v = dfcR2(fxValor(d) - (d.lado === 'receber' ? +d.recebido || 0 : +d.pago || 0)), venc = fpgVenc(d); if (v <= 0 || !venc) return;
      lanc.push({ chave: 'conta:' + d.id, lado: d.lado, v: v, venc: venc, conta: fxContaBanc(d) }); });
    ((ctx.ex.extras && (X.extras || {})[ctx.ex.extras]) || []).forEach(function (l) { lanc.push({ chave: '', lado: l.lado, v: l.v, venc: l.venc, conta: l.conta, ex: true }); }); /* só no exemplo «negativo» */
    if (fc) lanc = lanc.filter(function (l) { return l.conta === fc; });
    var saldo0 = dfcR2(contas.reduce(function (s, c) { return s + c.saldo; }, 0));
    contas.forEach(function (c) { c.S = dfcSerie(lanc.filter(function (l) { return l.conta === c.nome; }), c.saldo, N, h, incl); c.proj = c.S.saldo[N]; c.vr = c.saldo ? (c.proj - c.saldo) / Math.abs(c.saldo) : null; });
    var D = { h: h, N: N, ate: P.ate, incl: incl, contas: contas, lanc: lanc, saldo0: saldo0, S: dfcSerie(lanc, saldo0, N, h, incl), S2: dfcSerie(lanc, saldo0, N, h, !incl), X: X };
    DFC_C.k = k; DFC_C.v = D; if (!DFC_FORA) dfcVigia(); Promise.resolve().then(function () { DFC_C.k = null; DFC_C.v = null; }); return D; }
  /* a base do protótipo termina de se montar logo depois da primeira pintura (o 08g semeia a conta bancária de uma conta em até 50 ms depois do dados.json): se a base
     mudar logo depois de desenhar, a aba Caixa se redesenha uma vez, sem esperar outro clique */
  var DFC_SIG = '', DFC_VIG = 0, DFC_FORA = 0; /* DFC_FORA: conta feita fora da pintura dos cards (janela de configuração), que não troca a assinatura */
  function dfcFora() { DFC_FORA = 1; Promise.resolve().then(function () { DFC_FORA = 0; }); }
  function dfcSig() { return fxContas().map(function (d) { return d.id + ':' + fxContaBanc(d) + ':' + fxValor(d) + ':' + (fxQuitada(d) ? 1 : 0); }).join('|'); }
  function dfcVigia() { DFC_SIG = dfcSig(); if (DFC_VIG) return; DFC_VIG = setTimeout(function () { DFC_VIG = 0; var e = DashFin.estado();
    if (dfNaTela() && e.aba === 'caixa' && e.estado === 'pronto' && !e.editando && !document.querySelector('[data-df-dlg]') && dfcSig() !== DFC_SIG) { DFC_C.k = null; DashFin.redesenha(); } }, 250); }
  /* o atalho para a lista do Fluxo de caixa: o lado (?ind=) e as contas do número (?so=, o recorte que o núcleo já lê; o chip diz «Da Dashboard financeira», DF_DE) */
  function dfcLista(lado, chaves, rot) { return 'fluxo-de-caixa?ind=a-' + lado + (chaves.length ? '&so=' + encodeURIComponent(chaves.join(',')) + '&rot=' + encodeURIComponent(rot) + DF_DE : ''); }
  function dfcSeta(x) { if (x == null || !isFinite(x)) return '<span class="dfc-var">—</span>'; var up = Math.round(x * 1000) >= 0;
    return '<span class="dfc-var' + (up ? '' : ' dfc-neg') + '">' + dfIco('arrow_downward', up ? 'transform:rotate(180deg)' : '') + esc(dfPct(x)) + '</span>'; } /* sem arrow_upward na fonte: a mesma seta girada */
  function dfcEngr(id, nome) { return '<button type="button" class="ds-botao-icone ds-compacto dfc-engr" data-df-engr="' + id + '" aria-label="' + esc('Configurar ' + nome) + '" title="Configurar">' + dfIco('settings') + '</button>'; }
  /* colunas pequenas (Saldo atual e Fôlego): a coluna inteira é a área do clique e da dica, mesmo com valor zero (feature:1346) */
  function dfcColunas(cols, ctx, destino, rotulo) { var mx = Math.max.apply(null, cols.map(function (c) { return Math.abs(c.v); }).concat([0]));
    return '<div class="dfc-cols" role="list" aria-label="' + esc(rotulo) + '">' + cols.map(function (c) { var p = mx ? Math.max(c.v ? 3 : 0, Math.round(Math.abs(c.v) / mx * 100)) : 0, tx = c.dica + ': ' + ctx.R(c.v);
      return '<span role="listitem" class="dfc-colw">' + ctx.vai(typeof destino === 'function' ? destino(c) : destino, '<span class="dfc-colb"><i style="height:' + p + '%"' + (c.v < 0 ? ' class="dfc-neg"' : c.hoje ? ' class="dfc-hoje"' : '') + '></i></span><span class="dfc-colr">' + esc(c.rot) + '</span>',
        ' class="dfc-col" data-dfc-tip="' + esc(c.dica) + '" data-dfc-tipv="' + esc(ctx.R(c.v)) + '" aria-label="' + esc(tx) + '"') + '</span>'; }).join('') + '</div>'; }

  /* ---------- Saldo atual (feature:1327-1364) ---------- */
  DashFin.registra({ id: 'saldo',
    dica: function () { return 'Soma dos saldos no Auvo das contas bancárias filtradas, sem considerar valores a receber ou a pagar. As barras exibem o saldo no fim de cada mês; clicar em uma barra abre o Fluxo de caixa do mês.'; },
    corpo: function (ctx) { var D = dfcDados(ctx), ms = D.X.mesesFechados || [], sf = D.X.saldoFimDoMes || {};
      var cols = ms.map(function (ym, i) { return { ym: ym, rot: dfcAbr(ym), dica: 'Fim de ' + dfcAbr(ym) + '/' + ym.slice(0, 4), v: dfcR2(D.contas.reduce(function (s, c) { return s + ((sf[c.nome] || [])[i] || 0); }, 0)) }; });
      cols.push({ ym: D.h.slice(0, 7), rot: 'hoje', dica: 'Hoje', v: D.saldo0, hoje: true });
      return '<p class="dfc-v' + (D.saldo0 < 0 ? ' dfc-neg' : '') + '" data-dfc-num="saldo">' + esc(ctx.R(D.saldo0)) + '</p><span class="df-sub">hoje, ' + ctx.br(D.h) + '</span>' +
        dfcColunas(cols, ctx, function (c) { return dfcFx(ctx, { mes: +c.ym.slice(5, 7), ano: c.ym.slice(0, 4) }); }, 'Saldo no fim de cada mês'); } }); /* o mês, sem visão: o relatório abre em Realizadas */

  /* ---------- Previsto no período (feature:1371-1422) ---------- */
  DashFin.registra({ id: 'previsto',
    titulo: function (ctx) { return 'Previsto em ' + ctx.periodoDe('caixa').dias + ' dias'; },
    dica: function (ctx) { var P = ctx.periodoDe('caixa'); return 'Diferença entre entradas e saídas previstas até ' + ctx.br(P.ate) + ' (contas em aberto com vencimento até essa data e contas em atraso). Somado ao Saldo atual, resulta no Saldo em ' + P.dias + ' dias. Respeita a configuração do Fluxo projetado para contas a receber em atraso.'; },
    cab: function (ctx) { return ctx.vai(dfcFx(ctx, { periodo: ctx.periodoDe('caixa').dias, visao: 'prev' }), 'Ver no Fluxo de caixa', ' data-dfc-link="previsto"'); },
    corpo: function (ctx) { var D = dfcDados(ctx), S = D.S, en = S.ent.reduce(function (a, b) { return a + b; }, 0) + (D.incl ? S.aR : 0), sa = S.sai.reduce(function (a, b) { return a + b; }, 0) + S.aP, pv = dfcR2(en - sa), mx = Math.max(en, sa);
      var ch = function (lado) { return D.lanc.filter(function (l) { return l.lado === lado && l.chave && l.venc <= D.ate; }).map(function (l) { return l.chave; }); }; /* o link leva também as em atraso (feature:1406) */
      var linha = function (rot, v, lado) { return ctx.vai(dfcLista(lado, ch(lado), 'Em aberto até ' + ctx.dm(D.ate)), '<span class="dfc-es-r">' + rot + '</span><span class="dfc-barra"><i style="width:' + (mx ? Math.round(v / mx * 100) : 0) + '%"' + (lado === 'pagar' ? ' class="dfc-sai"' : '') + '></i></span><b>' + esc(ctx.R(dfcR2(v))) + '</b>', ' class="dfc-es" data-dfc-es="' + lado + '"'); };
      return '<p class="dfc-v' + (pv < 0 ? ' dfc-neg' : '') + '" data-dfc-num="previsto">' + esc(ctx.Rs(pv)) + '</p><span class="df-sub">entradas − saídas previstas até ' + ctx.dm(D.ate) + (!D.incl && S.aR > 0 ? ', sem as contas em atraso' : '') + '</span>' +
        '<div class="dfc-esl">' + linha('Entradas', en, 'receber') + linha('Saídas', sa, 'pagar') + '</div>'; } });

  /* ---------- Fôlego do caixa (feature:1429-1547) ---------- */
  function dfcFolego(ctx) { var D = dfcDados(ctx), X = D.X, base = ((ctx.cfg('folego').base || (ctx.ex.semCustoFixo ? 'fixo' : '')) === 'fixo') ? 'fixo' : 'todas', cats = ctx.ex.semCustoFixo ? [] : (X.categoriasCustoFixo || []); /* o exemplo «sem-custo-fixo» é o usuário com «Só custo fixo» gravado e nenhuma categoria marcada (feature:1505) */
    var mes = function (b) { return (X.mesesFolego || []).map(function (ym, i) { return dfcR2(D.contas.reduce(function (s, c) { return s + (((X.pagos || {})[c.nome] || {})[b] || [])[i] || 0; }, 0)); }); };
    var conta = function (b) { var v = mes(b), tot = v.reduce(function (a, x) { return a + x; }, 0), sem = !tot, md = dfcR2(tot / 3), r = sem ? null : D.saldo0 <= 0 ? 0 : Math.round(D.saldo0 / md * 10) / 10;
      return { v: v, sem: sem, media: md, r: r, tx: sem ? '—' : D.saldo0 <= 0 ? '0 mês' : dfcMeses(r), alerta: !sem && r < 1 }; };
    return { base: base, cats: cats, semCat: base === 'fixo' && !cats.length, todas: conta('todas'), fixo: conta('fixo'), meses: X.mesesFolego || [], D: D }; }
  DashFin.registra({ id: 'folego',
    /* os três textos são os da produção (Auvo_Suite origin/master 9b1cf4ddf0, Scripts/Pages/dashboard-financeira/cards/dashFin.card.folego.js): sem categoria de custo fixo,
       o da feature:1510; «Todas as despesas», dicaTodas (:187); «Só custo fixo», dicaCustoFixo (:185). {0} = o período dos 3 meses fechados, «jul a set» (periodoDe, :128-131,
       com os meses curtos em minúsculas do util); {1} = os nomes das categorias de Custo fixo, separados por vírgula. Fase 2 do FIN-8, acerto (b) */
    dica: function (ctx) { var F = dfcFolego(ctx), ms = F.meses, per = ms.length ? dfcAbr(ms[0]) + ' a ' + dfcAbr(ms[ms.length - 1]) : '';
      return F.semCat ? 'Indica por quantos meses o saldo atual cobre as despesas de custo fixo. Nenhuma categoria está configurada com esse comportamento. A definição é feita no cadastro da categoria principal, na tela Categorias.'
        : F.base === 'fixo' ? 'Indica por quantos meses o saldo atual cobre o custo fixo, desconsiderando entradas futuras. É o saldo atual dividido pela média mensal paga nos últimos 3 meses fechados (' + per + ') nas categorias de Custo fixo (' + F.cats.join(', ') + '). As barras mostram o valor pago por mês; clicar em uma barra abre Contas a pagar com o pago no mês. A base de cálculo pode ser alterada na engrenagem.'
        : 'Indica por quantos meses o saldo atual cobre as despesas, desconsiderando entradas futuras. É o saldo atual dividido pela média mensal paga nos últimos 3 meses fechados (' + per + '). As barras mostram o total pago por mês; clicar em uma barra abre Contas a pagar com o pago no mês. A base de cálculo pode ser alterada na engrenagem.'; },
    critico: function (ctx) { var F = dfcFolego(ctx); return !F.semCat && F[F.base].alerta; },
    cab: function (ctx) { var F = dfcFolego(ctx); return (F.semCat ? '' : ctx.vai('fluxo-de-caixa?ind=a-pagar', 'Ver em Contas a pagar', ' data-dfc-link="folego"')) + dfcEngr('folego', 'Fôlego do caixa'); },
    corpo: function (ctx) { var F = dfcFolego(ctx), B = F[F.base];
      if (F.semCat) return '<p class="dfc-v" data-dfc-num="folego">—</p><span class="df-sub">Nenhuma categoria de despesa está marcada como custo fixo</span>' + (ctx.pode('categorias') ? '<span>' + ctx.vai('config-categorias-financeiras', 'Marcar em Categorias') + '</span>' : '');
      var cols = F.meses.map(function (ym, i) { return { rot: dfcAbr(ym), dica: dfcCap(dfcAbr(ym)) + '/' + ym.slice(0, 4), v: B.v[i] }; });
      return '<p class="dfc-v' + (B.alerta ? ' dfc-neg' : '') + '" data-dfc-num="folego">' + esc(B.tx) + '</p><span class="df-sub">' + (F.base === 'fixo' ? 'de custo fixo coberto pelo saldo atual' : 'de despesas cobertas pelo saldo atual') + '</span>' +
        dfcColunas(cols, ctx, 'fluxo-de-caixa?ind=a-pagar', 'Pago em cada mês') + '<span class="df-sub dfc-rod">' + (B.sem ? 'Sem pagamentos nos últimos 3 meses' : esc((F.base === 'fixo' ? 'Custo fixo médio por mês: ' : 'Média paga por mês: ') + ctx.R(B.media))) + '</span>'; },
    config: function (ctx) { dfcFora(); var F = dfcFolego(ctx), ms = F.meses, de = ms.length ? dfcAbr(ms[0]) + ' a ' + dfcAbr(ms[ms.length - 1]) : '', sem = !F.cats.length, grav = F.base, marca = sem ? 'todas' : grav;
      var hoje = function (B) { return B.sem ? 'Hoje: sem pagamentos nos últimos 3 meses' : 'Hoje: média de ' + ctx.R(B.media) + ' por mês, fôlego de ' + B.tx; };
      var op = function (v, tit, txs, dis) { return '<label class="df-op"' + (dis ? ' aria-disabled="true"' : '') + '><input type="radio" name="df-folego" value="' + v + '"' + (marca === v ? ' checked' : '') + (dis ? ' disabled' : '') + '><span><b>' + tit + '</b>' + txs.map(function (x) { return '<small>' + x + '</small>'; }).join('') + '</span></label>'; };
      ctx.dialogo({ titulo: 'Configurar Fôlego do caixa', volta: '[data-df-engr="folego"]',
        corpo: '<p>O Fôlego do caixa mostra por quantos meses o saldo atual das contas bancárias paga as despesas, sem contar o que ainda vai entrar. A conta divide o saldo pela média paga por mês nos 3 últimos meses fechados (' + de + '). Escolha quais despesas entram nessa média. A escolha vale só para este usuário.</p>' +
          op('todas', 'Todas as despesas (padrão)', ['Todas as contas a pagar pagas no período. Mostra por quanto tempo o saldo mantém a operação inteira.', esc(hoje(F.todas))]) +
          (sem ? op('fixo', 'Só custo fixo', ['Só as contas a pagar das categorias com comportamento Custo fixo, o mesmo usado na DRE gerencial. Nenhuma categoria de despesa está marcada assim. A marcação fica na categoria principal, em Categorias.' + (ctx.pode('categorias') ? ' ' + ctx.vai('config-categorias-financeiras', 'Abrir Categorias', ' data-dfc-cat=""') : '')], true)
            : op('fixo', 'Só custo fixo', ['Só as contas a pagar das categorias com comportamento Custo fixo, o mesmo usado na DRE gerencial. Mostra por quanto tempo o saldo cobre o que a empresa paga mesmo sem faturar, como folha, aluguel e sistemas.', esc('Categorias marcadas: ' + F.cats.join(', ')), esc(hoje(F.fixo))])),
        aplicar: function (v) { var x = v.querySelector('input[name="df-folego"]:checked'), nb = x ? x.value : 'todas'; if (nb === grav) return true; /* compara com a escolha gravada (feature:1543) */
          ctx.gravaCfg('folego', { base: nb }, 'Fôlego do caixa'); return true; } });
      var cl = document.querySelector('[data-df-dlg] [data-dfc-cat]'); if (cl) cl.addEventListener('click', function () { var vv = document.querySelector('[data-df-dlg]'); if (vv) vv.remove(); }); } });

  /* ---------- Fluxo projetado (feature:1554-1709) ---------- */
  /* o recorte do link para o Relatório do Fluxo de caixa (FIN-8, 11/12/2026; DFS/dashFin.links.js:107-114; relatorio-fluxo-de-caixa.feature, «O Relatório do Fluxo
     de caixa abre…»): o período, a visão «Previstas» (o link do mês não leva visão), o dia e a conta do filtro ou a do aviso. O protótipo não tem o Guid: vai o nome */
  function dfcFx(ctx, q, dia) { if (dia) q.data = dia; if (ctx.filtros.conta && !q.contas) q.contas = ctx.filtros.conta;
    return 'relatorio-fluxo?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&'); }
  function dfcQuando(ctx, i) { var iso = ctx.dias(ctx.hoje, i); return 'em ' + ctx.dm(iso) + (i === 0 ? ', hoje' : i === 1 ? ', amanhã' : ', daqui a ' + i + ' dias'); }
  function dfcFluxoDica(ctx) { var P = ctx.periodoDe('caixa'); return 'Soma do saldo atual com as contas a receber e a pagar em aberto nos próximos ' + P.dias + ' dias, por data de vencimento. Contas em atraso entram na data de hoje, e a inclusão das contas a receber em atraso pode ser ajustada na engrenagem. Clicar em um dia abre o Fluxo de caixa nessa data.' +
    (P.dias > 30 ? ' Os gráficos agrupam por semana (menor saldo na linha e soma nas barras); clicar em uma semana abre o Fluxo de caixa nessa semana.' : ''); }
  DashFin.registra({ id: 'fluxo',
    dica: dfcFluxoDica,
    sub: function (ctx) { var P = ctx.periodoDe('caixa'); return '<span class="df-sub dfc-sublinha">' + (P.dias > 30 ? 'O saldo de cada semana e as entradas e saídas previstas, de hoje até ' : 'O saldo de cada dia e as entradas e saídas previstas, de hoje até ') + ctx.br(P.ate) + '</span>'; },
    cab: function (ctx) { var D = dfcDados(ctx), at = (D.incl && D.S.aR > 0) || D.S.aP > 0;
      return '<span class="dfc-leg"><span><i class="dfc-leg-l"></i>Saldo projetado</span><span><i class="dfc-leg-e"></i>Entradas previstas</span><span><i class="dfc-leg-s"></i>Saídas previstas</span>' + (at ? '<span><i class="dfc-leg-a"></i>Em atraso, contado hoje</span>' : '') + '</span>' + dfcEngr('fluxo', 'Fluxo projetado'); },
    corpo: function (ctx) { var D = dfcDados(ctx), S = D.S, N = D.N, s0 = D.saldo0, i7 = Math.min(7, N), men = S.saldo[S.iMen], vr = function (v) { return s0 ? (v - s0) / Math.abs(s0) : null; };
      var bloco = function (k, rot, v, baixo, neg) { return ctx.vai(dfcFx(ctx, { periodo: k === '7' ? 7 : N, visao: 'prev' }, k === 'menor' ? ctx.dias(D.h, S.iMen) : null), '<span class="dfc-num-r">' + rot + '</span><b class="dfc-num-v' + (v < 0 ? ' dfc-neg' : '') + '">' + esc(ctx.R(v)) + '</b><span class="dfc-num-b">' + baixo + '</span>', ' class="dfc-num' + (neg ? ' dfc-num-neg' : '') + '" data-dfc-bloco="' + k + '"'); };
      var h = '<div class="dfc-nums">' + bloco('7', 'Saldo em 7 dias', S.saldo[i7], '<span>em ' + ctx.dm(ctx.dias(D.h, i7)) + ' · ' + dfcSeta(vr(S.saldo[i7])) + ' vs. hoje</span>') +
        bloco('n', 'Saldo em ' + N + ' dias', S.saldo[N], '<span>em ' + ctx.dm(D.ate) + ' · ' + dfcSeta(vr(S.saldo[N])) + ' vs. hoje</span>') +
        bloco('menor', 'Menor saldo em ' + N + ' dias', men, (men < 0 ? '<span class="dfc-falta">' + esc('Faltam ' + ctx.R(Math.abs(men)) + ' para não ficar negativo') + '</span>' : '') + '<span>' + dfcQuando(ctx, S.iMen) + '</span>', men < 0) + '</div>';
      /* a frase das contas a receber em atraso (feature:1612-1629) */
      var alt = D.S2.saldo[N], ach = D.lanc.filter(function (l) { return l.lado === 'receber' && l.chave && l.venc < D.h; }).map(function (l) { return l.chave; }), lk = ctx.vai(dfcLista('receber', ach, 'Vencidas até ' + ctx.dm(ctx.dias(D.h, -1))), esc(ctx.R(S.aR) + ' de contas a receber em atraso'), ' data-dfc-link="atraso"');
      var altera = '<button type="button" class="df-link dfc-alt" data-df-engr="fluxo" title="Definir inclusão de contas a receber em atraso">Alterar</button>', fr;
      if (!S.aR) fr = '<span>Nenhuma conta a receber em atraso entra nesta projeção</span>' + dfIco('check', 'font-size:var(--texto-tamanho-16);color:var(--texto-secundario)');
      else if (D.incl) { var semNeg = men >= 0 ? D.S2.iNeg : -1;
        fr = '<span>Inclui ' + lk + ', como se entrassem hoje · sem elas, <b' + (alt < 0 ? ' class="dfc-neg"' : '') + '>' + esc(ctx.R(alt)) + '</b> em ' + N + ' dias' + (semNeg >= 0 ? '<span class="dfc-neg"> e saldo negativo em ' + ctx.dm(ctx.dias(D.h, semNeg)) + '</span>' : '') + ' · ' + altera + '</span>'; }
      else fr = '<span>Não inclui ' + lk + ' · com elas, <b' + (alt < 0 ? ' class="dfc-neg"' : '') + '>' + esc(ctx.R(alt)) + '</b> em ' + N + ' dias, como na tela Fluxo de caixa · ' + altera + '</span>';
      return h + '<p class="dfc-frase" data-dfc-frase="">' + fr + '</p><div class="dfc-graf" data-dfc-graf="" data-df-ponto=""><div class="dfc-guia" hidden></div></div>'; },
    liga: function (el, ctx) { var box = el.querySelector('[data-dfc-graf]'); if (!box) return; var lw = -1, ro = null, D0 = dfcDados(ctx); /* os números da pintura do card; redesenha só quando a largura muda, no quadro seguinte (sem laço do ResizeObserver) */
      var desenha = function () { if (!box.isConnected) { if (ro) ro.disconnect(); return; } if (box.clientWidth === lw) return; lw = box.clientWidth; dfcGraf(box, D0, ctx); };
      if (window.ResizeObserver) { ro = new ResizeObserver(function () { requestAnimationFrame(desenha); }); ro.observe(box); } else requestAnimationFrame(desenha); dfcGrafLiga(box, ctx); },
    config: function (ctx) { dfcFora(); var D = dfcDados(ctx), N = D.N, grav = ctx.cfg('fluxo').incluirReceberEmAtraso !== false, sIn = D.incl ? D.S.saldo[N] : D.S2.saldo[N], sOut = D.incl ? D.S2.saldo[N] : D.S.saldo[N];
      var op = function (v, tit, tx, s) { return '<label class="df-op"><input type="radio" name="df-fluxo" value="' + v + '"' + ((v === 'sim') === grav ? ' checked' : '') + '><span><b>' + tit + '</b><small>' + tx + '</small><small>' + esc('Saldo em ' + N + ' dias: ' + ctx.R(s)) + '</small></span></label>'; };
      ctx.dialogo({ titulo: 'Configurar Fluxo projetado', volta: '[data-df-engr="fluxo"]',
        corpo: '<p>' + esc('O Fluxo projetado soma ao saldo atual as contas a receber e a pagar em aberto dos próximos ' + N + ' dias, pela data de vencimento. As contas que já venceram e não foram pagas entram no dia de hoje, como na tela Fluxo de caixa. Escolha se as contas a receber em atraso entram na projeção. ' +
          (D.S.aR > 0 ? 'Hoje: ' + ctx.R(D.S.aR) + ' em atraso, de ' + D.S.nR + (D.S.nR === 1 ? ' conta. ' : ' contas. ') : 'Hoje não há conta a receber em atraso; as duas opções dão o mesmo saldo. ') + 'A escolha vale só para este usuário.') + '</p>' +
          op('sim', 'Incluir contas a receber em atraso (padrão)', 'Conta com o dinheiro em atraso como se entrasse hoje. É o mesmo cálculo da tela Fluxo de caixa, e os números das duas telas batem.', sIn) +
          op('nao', 'Não incluir contas a receber em atraso', 'Mostra o saldo sem contar com o dinheiro que já devia ter entrado. É a visão mais cautelosa, útil quando os clientes em atraso costumam demorar ou não pagar. A tela Fluxo de caixa continua contando com elas, então os saldos das duas telas ficam diferentes.', sOut) +
          '<p class="df-nota">As contas a pagar em atraso entram sempre no dia de hoje, nas duas opções: a dívida sai do caixa de qualquer jeito.</p>',
        aplicar: function (v) { var x = v.querySelector('input[name="df-fluxo"]:checked'), sim = !x || x.value === 'sim'; if (sim === grav) return true;
          ctx.gravaCfg('fluxo', { incluirReceberEmAtraso: sim }, 'Fluxo projetado'); return true; } }); } });
  /* os dois gráficos, com as mesmas datas na vertical (feature:1652-1699); acima de 30 dias, por semana de 7 dias a partir de hoje */
  function dfcPontos(D) { var S = D.S, N = D.N, sem = N > 30, p = [], i, j, k;
    if (!sem) for (i = 0; i <= N; i++) p.push({ i0: i, saldo: S.saldo[i], ent: S.ent[i], sai: S.sai[i] });
    else for (j = 0; j <= N; j += 7) { var k1 = Math.min(N, j + 6), mn = Infinity, e = 0, s = 0; for (k = j; k <= k1; k++) { mn = Math.min(mn, S.saldo[k]); e += S.ent[k]; s += S.sai[k]; } p.push({ i0: j, i1: k1, saldo: dfcR2(mn), ent: e, sai: s }); }
    p.forEach(function (x) { x.iso = pgDias(D.h, x.i0); x.ar = 0; x.ap = 0; }); p[0].ar = D.incl ? S.aR : 0; p[0].ap = S.aP;
    var iM = 0; p.forEach(function (x, q) { if (x.i0 <= S.iMen && S.iMen <= (x.i1 != null ? x.i1 : x.i0)) iM = q; });
    return { p: p, sem: sem, iM: iM }; }
  function dfcGraf(box, D, ctx) { var W = box.clientWidth; if (W < 160) return; var G = dfcPontos(D), p = G.p, n = p.length, L = 64, R = 8, gw = W - L - R, st = gw / n, cx = function (i) { return L + st * (i + 0.5); }, sv = [];
    /* em cima: o saldo de cada dia (linha, área clara, marca do menor saldo; linha do zero quando desce abaixo dele) */
    var H1 = 150, t1 = 22, b1 = 8, mn = Math.min(0, Math.min.apply(null, p.map(function (x) { return x.saldo; }))), mx = Math.max(0, Math.max.apply(null, p.map(function (x) { return x.saldo; }))); if (mx === mn) mx = mn + 1; mx += (mx - mn) * 0.08;
    var y1 = function (v) { return t1 + (mx - v) / (mx - mn) * (H1 - t1 - b1); };
    sv.push('<svg class="dfc-svg" width="' + W + '" height="' + H1 + '" aria-hidden="true" data-dfc-svg="saldo">');
    [mx, (mx + mn) / 2, mn].forEach(function (v) { var y = y1(v).toFixed(1); sv.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--borda-linha)"/><text x="' + (L - 6) + '" y="' + (+y + 4) + '" text-anchor="end" class="dfc-eixo">' + esc(ctx.Rc(v)) + '</text>'); });
    var pts = p.map(function (x, i) { return cx(i).toFixed(1) + ',' + y1(x.saldo).toFixed(1); });
    sv.push('<polygon points="' + cx(0).toFixed(1) + ',' + y1(mn).toFixed(1) + ' ' + pts.join(' ') + ' ' + cx(n - 1).toFixed(1) + ',' + y1(mn).toFixed(1) + '" fill="var(--acao-primaria)" opacity="0.1"/>');
    sv.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--acao-primaria)"/>');
    if (mn < 0) { var yz = y1(0).toFixed(1); sv.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yz + '" y2="' + yz + '" stroke="var(--risco-texto)" stroke-dasharray="4 3"/><text x="' + (W - R) + '" y="' + (yz - 4) + '" text-anchor="end" class="dfc-eixo" fill="var(--risco-texto)">Saldo zero</text>'); }
    var xm = cx(G.iM), ym = y1(p[G.iM].saldo), neg = p[G.iM].saldo < 0, cor = neg ? 'var(--risco-texto)' : 'var(--texto-principal)', ax = xm < L + 50 ? 'start' : xm > W - R - 50 ? 'end' : 'middle';
    sv.push('<circle cx="' + xm.toFixed(1) + '" cy="' + ym.toFixed(1) + '" r="4" fill="var(--fundo-superficie)" stroke="' + cor + '"/><text x="' + xm.toFixed(1) + '" y="' + (ym + 18 <= H1 - 2 ? ym + 18 : Math.max(12, ym - 10)).toFixed(1) + '" text-anchor="' + ax + '" class="dfc-marca" fill="' + cor + '">Menor saldo</text>');
    sv.push('</svg>');
    /* embaixo: entradas e saídas de cada dia; no dia de hoje, a parte em atraso empilhada em tom claro; a escala sem o atraso, e a coluna que passa do topo é cortada com o valor escrito (feature:1657-1661) */
    var H2 = 132, t2 = 20, b2 = 22, bm = Math.max(1, Math.max.apply(null, p.map(function (x) { return Math.max(x.ent, x.sai); }))), y2 = function (v) { return (H2 - b2) - v / bm * (H2 - b2 - t2); }, bw = Math.max(2, Math.min(12, st * 0.32)), corte = [];
    sv.push('<svg class="dfc-svg" width="' + W + '" height="' + H2 + '" aria-hidden="true" data-dfc-svg="es">');
    [bm, bm / 2, 0].forEach(function (v) { var y = y2(v).toFixed(1); sv.push('<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--borda-linha)"/><text x="' + (L - 6) + '" y="' + (+y + 4) + '" text-anchor="end" class="dfc-eixo">' + esc(ctx.Rc(v)) + '</text>'); });
    var barra = function (x, v0, v1, cls) { if (v1 <= v0) return; var ya = y2(Math.min(v1, bm)), yb = y2(v0); if (yb - ya < 1) ya = yb - 1; sv.push('<rect x="' + x.toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (yb - ya).toFixed(1) + '" class="' + cls + '"/>'); };
    p.forEach(function (x, i) { var c = cx(i); barra(c - bw - 1, 0, x.ent, 'dfc-r-e'); barra(c + 1, 0, x.sai, 'dfc-r-s');
      if (x.ar) { barra(c - bw - 1, x.ent, x.ent + x.ar, 'dfc-r-ea'); if (x.ent + x.ar > bm) corte.push(ctx.R(x.ar) + ' a receber em atraso'); }
      if (x.ap) { barra(c + 1, x.sai, x.sai + x.ap, 'dfc-r-sa'); if (x.sai + x.ap > bm) corte.push(ctx.R(x.ap) + ' a pagar em atraso'); } });
    if (corte.length) sv.push('<text x="' + (cx(0) - st / 2 + 2).toFixed(1) + '" y="12" class="dfc-eixo" data-dfc-corte="">' + esc('Hoje: ' + corte.join(' e ')) + '</text>');
    var cada = G.sem ? 1 : Math.max(1, Math.ceil(n / Math.max(2, Math.floor(gw / 46))));
    p.forEach(function (x, i) { if (i % cada) return; sv.push('<text x="' + cx(i).toFixed(1) + '" y="' + (H2 - 6) + '" text-anchor="middle" class="dfc-eixo">' + ctx.dm(x.iso) + '</text>'); });
    sv.push('</svg>');
    var gu = box.querySelector('.dfc-guia'); box.innerHTML = '<p class="dfc-gt">' + (G.sem ? 'Menor saldo projetado de cada semana' : 'Saldo projetado no fim de cada dia') + '</p>' + sv[0] + sv.slice(1, sv.indexOf('</svg>') + 1).join('') +
      '<p class="dfc-gt">' + (G.sem ? 'Entradas e saídas previstas por semana' : 'Entradas e saídas previstas por dia') + '</p>' + sv.slice(sv.indexOf('</svg>') + 1).join('');
    if (gu) box.appendChild(gu); else box.insertAdjacentHTML('beforeend', '<div class="dfc-guia" hidden></div>');
    box._dfc = { p: p, sem: G.sem, L: L, gw: gw, st: st, D: D }; }
  /* uma dica só, com a linha guia nos dois gráficos; o clique dentro da grade abre o Fluxo de caixa (nas margens, nada) (feature:1686-1699) */
  function dfcGrafLiga(box, ctx) {
    var idx = function (e) { var g = box._dfc; if (!g) return null; var r = box.getBoundingClientRect(), x = e.clientX - r.left, dentro = x >= g.L && x <= g.L + g.gw && !e.target.closest('.dfc-gt'); return { i: Math.max(0, Math.min(g.p.length - 1, Math.floor((x - g.L) / g.st))), dentro: dentro, r: r }; };
    box.addEventListener('pointermove', function (e) { if (ctx.editando) return; var q = idx(e); if (!q) return; var g = box._dfc, x = g.p[q.i], gu = box.querySelector('.dfc-guia'), cxp = g.L + g.st * (q.i + 0.5), D = g.D;
      if (gu) { gu.hidden = false; gu.style.left = Math.round(cxp) + 'px'; }
      var lin = function (r, v) { return '<span>' + esc(r + ': ' + ctx.R(v)) + '</span>'; };
      var html = '<b class="ds-trico-tit">' + esc(g.sem ? 'Semana de ' + ctx.dm(x.iso) : ctx.dm(x.iso)) + '</b><p class="ds-trico-tx dfc-tipl">' + lin(g.sem ? 'Menor saldo da semana' : 'Saldo projetado', x.saldo) + lin('Entradas previstas', x.ent) + (x.ar ? lin('A receber em atraso', x.ar) : '') + lin('Saídas previstas', x.sai) + (x.ap ? lin('A pagar em atraso', x.ap) : '') + '</p>';
      ctx.tip.mostra(html, 0, 0, { left: q.r.left + cxp - g.st / 2 - 4, right: q.r.left + cxp + g.st / 2 + 4, top: q.r.top + 24 }); box.style.cursor = q.dentro ? 'pointer' : 'default'; void D; });
    box.addEventListener('pointerleave', function () { var gu = box.querySelector('.dfc-guia'); if (gu) gu.hidden = true; ctx.tip.esconde(); });
    var vai = function (e) { if (ctx.editando) return; var q = idx(e); if (!q || !q.dentro) return; var lk = '#' + dfcFx(ctx, { periodo: ctx.periodoDe('caixa').dias, visao: 'prev' }, box._dfc.p[q.i].iso); /* o dia do ponto; na semana, o primeiro dia dela */ if (e.button === 1 || e.ctrlKey || e.metaKey) { window.open(location.pathname + location.search + lk, '_blank'); return; } if (e.button === 0) { ctx.tip.esconde(); location.hash = lk; } };
    box.addEventListener('click', vai); box.addEventListener('auxclick', function (e) { if (e.button === 1) vai(e); }); }

  /* ---------- Saldo por conta bancária (feature:1716-1799) ---------- */
  function dfcSelos(c, ctx, comFluxo) { var h = c.pend ? '<span class="dfc-selo dfc-selo-at">Conciliação pendente</span>' : '';
    if (comFluxo && c.S.iNeg >= 0) { var iso = ctx.dias(ctx.hoje, c.S.iNeg); h += '<span class="dfc-selo dfc-selo-neg" title="' + esc('Saldo projetado de ' + ctx.R(c.S.saldo[c.S.iNeg]) + ' em ' + ctx.br(iso) + ' devido às contas a pagar previstas.') + '">Negativa em ' + ctx.dm(iso) + '</span>'; }
    return h; }
  DashFin.registra({ id: 'contas',
    dica: function (ctx) { var P = ctx.periodoDe('caixa'); return ctx.pode('fluxo') ? 'Saldo atual de cada conta e saldo projetado para ' + ctx.dm(P.ate) + ' (em ' + P.dias + ' dias), pela regra do Fluxo projetado. A soma dos saldos atuais é o Saldo atual. O nome abre a conta em Bancos e conciliações.'
      : 'Saldo atual de cada conta. A soma dos saldos atuais é o Saldo atual. O nome abre a conta em Bancos e conciliações.'; },
    sub: function (ctx) { var D = dfcDados(ctx), fl = ctx.pode('fluxo'), n = D.contas.length, pe = D.contas.filter(function (c) { return c.pend; }).length, ng = fl ? D.contas.filter(function (c) { return c.S.iNeg >= 0; }).length : 0;
      return '<span class="df-sub dfc-sublinha" data-dfc-sub="contas">' + n + (n === 1 ? ' conta ativa' : ' contas ativas') + (pe ? ' · ' + pe + ' com conciliação pendente' : '') + (ng ? ' · <span class="dfc-neg">' + ng + (ng === 1 ? ' fica negativa' : ' ficam negativas') + '</span>' : '') + '</span>'; },
    cab: function (ctx) { return ctx.vai('conciliacao', 'Ver bancos', ' data-dfc-link="bancos"'); },
    corpo: function (ctx) { var D = dfcDados(ctx), fl = ctx.pode('fluxo'), mx = Math.max.apply(null, D.contas.map(function (c) { return Math.abs(c.saldo); }).concat([0])), solo = !DashFin.ctx || !dfCardsDa('caixa').some(function (c) { return c.id === 'fluxo'; });
      return '<div class="dfc-ctw' + (solo ? ' dfc-solo' : '') + '"><ul class="dfc-ctl" data-dfc-contas="">' + D.contas.map(function (c) { var w = mx ? Math.max(3, Math.round(Math.abs(c.saldo) / mx * 100)) : 3;
        /* 09/12 (D-102, conferência de tela UI-1, item 15; DS barra-progresso): o saldo vai para a linha do nome, à direita, e o trilho ocupa a largura toda
           da linha, igual em todas as contas (antes o trilho terminava onde começava o valor, e cada valor tinha uma largura). O selo fica ao lado do nome
           (feature:1752) e, quando não cabe, desce para baixo do nome, acima do trilho; o nome da conta não se corta */
        return '<li class="dfc-ct" data-dfc-conta="' + esc(c.nome) + '">' + dfIco('account_balance', 'color:var(--texto-terciario)') + '<div class="dfc-ct-m"><div class="dfc-ct-n"><span class="dfc-ct-nm"><a href="#conciliacao" data-df-vai="" data-df-conc="' + esc(c.nome) + '" title="Abrir conta em Bancos e conciliações">' + esc(c.nome) + '</a>' + dfcSelos(c, ctx, fl) + '</span><b class="dfc-ct-v' + (c.saldo < 0 ? ' dfc-neg' : '') + '">' + esc(ctx.R(c.saldo)) + '</b></div>' +
          '<span class="dfc-ct-b"><i style="width:' + w + '%"' + (c.saldo < 0 ? ' class="dfc-neg"' : '') + '></i></span>' +
          (fl ? '<span class="dfc-ct-p"><span>' + esc('Projetado em ' + ctx.dm(D.ate) + ': ' + ctx.R(c.proj)) + '</span>' + dfcSeta(c.vr) + '</span>' : '') + '</div></li>'; }).join('') + '</ul></div>'; },
    /* oculto o card, a conta que fica negativa ganha uma linha de aviso entre os três números e o Fluxo projetado (feature:1790-1799) */
    oculto: function (ctx) { if (!ctx.pode('fluxo')) return ''; var D = dfcDados(ctx), l = D.contas.filter(function (c) { return c.S.iNeg >= 0; }); if (!l.length) return '';
      return '<div class="dfc-avisos" data-dfc-avisos="">' + l.map(function (c) { return ctx.vai(dfcFx(ctx, { periodo: ctx.periodoDe('caixa').dias, visao: 'prev', contas: c.nome }, ctx.dias(D.h, c.S.iNeg)), dfIco('warning', 'font-size:var(--texto-tamanho-16)') + esc(c.nome + ' fica negativa em ' + ctx.dm(ctx.dias(D.h, c.S.iNeg)) + ' (' + ctx.R(c.S.saldo[c.S.iNeg]) + ')'), ' class="dfc-aviso"'); }).join('') + '</div>'; } });

  /* ---------- Resultado do centro de custo (feature:1806-1867): o mês corrente, até hoje; não se oculta ---------- */
  DashFin.registra({ id: 'resultado',
    sub: function (ctx) { return '<span class="df-sub">' + esc('Mês atual · ' + ctx.filtros.centro) + '</span>'; },
    corpo: function (ctx) { var R = ((ctx.dado.resultado || {})[ctx.filtros.centro]) || { recebido: 0, pago: 0, anterior: null }, h = ctx.hoje, a = +h.slice(0, 4), m = +h.slice(5, 7), d = +h.slice(8, 10), pa = m === 1 ? a - 1 : a, pm = m === 1 ? 12 : m - 1;
      var ini = '01/' + dfPad(pm), fim = dfPad(Math.min(d, dfUltimo(pa, pm))) + '/' + dfPad(pm), res = dfcR2(R.recebido - R.pago), vr = R.anterior ? (res - R.anterior) / Math.abs(R.anterior) : null; /* sem baixa no intervalo anterior, ou anterior zero: sem variação */
      var dre = ctx.pode('dre') && /^(Administrador|Financeiro)$/.test(ctx.perfil.tipo);
      var col = function (k, rot, dica, v, baixo, link) { return '<div class="dfc-rb" data-dfc-res="' + k + '"><div class="dfc-rb-c"><span class="dfc-rot">' + rot + '</span><button type="button" class="df-info" data-df-dica="' + esc(dica) + '" aria-label="' + esc('Sobre ' + rot + ': ' + dica) + '">' + dfIco('info') + '</button><span class="dfc-rb-l">' + link + '</span></div>' +
        '<p class="dfc-v' + (v < 0 ? ' dfc-neg' : '') + '">' + esc(ctx.R(v)) + '</p><span class="df-sub">' + baixo + '</span></div>'; };
      return '<div class="dfc-res">' + col('recebido', 'Recebido no mês', 'Valor recebido no mês nas contas a receber deste centro de custo (com rateio, só a parte do centro).', R.recebido, 'pela data do pagamento', ctx.vai('fluxo-de-caixa?ind=a-receber', 'Ver em Contas a receber')) +
        col('pago', 'Pago no mês', 'Valor pago no mês nas contas a pagar deste centro de custo (com rateio, só a parte do centro).', R.pago, 'pela data do pagamento', ctx.vai('fluxo-de-caixa?ind=a-pagar', 'Ver em Contas a pagar')) +
        col('resultado', 'Resultado do mês (recebido − pago)', 'Diferença entre recebido e pago no mês (pela data do pagamento) neste centro de custo, comparada ao mesmo intervalo do mês anterior (' + ini + ' a ' + fim + ').', res,
          vr != null ? dfcSeta(vr) + ' vs. ' + ini + ' a ' + fim : '', dre ? ctx.vai('relatorio-dre', 'Ver na DRE gerencial') : '') + '</div>'; } });

  /* dica das colunas pequenas: na hora, ao lado da coluna (o quadro só informa) */
  document.addEventListener('pointerover', function (e) { var c = e.target.closest && e.target.closest('[data-dfc-tip]'); if (!c || !dfNaTela() || DashFin.estado().editando) return; var r = c.getBoundingClientRect();
    DashFin.tip.mostra('<b class="ds-trico-tit">' + esc(c.getAttribute('data-dfc-tip')) + '</b><p class="ds-trico-tx">' + esc(c.getAttribute('data-dfc-tipv')) + '</p>', 0, 0, r); });
  document.addEventListener('pointerout', function (e) { var c = e.target.closest && e.target.closest('[data-dfc-tip]'); if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) DashFin.tip.esconde(); });

  (function () { if (document.getElementById('dfc-estilo')) return; var s = document.createElement('style'); s.id = 'dfc-estilo'; s.textContent = [
    '.dfc-v{margin:0;font-size:var(--texto-tamanho-20);font-weight:700;letter-spacing:-.4px;line-height:1.15;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--texto-principal)}',
    '.dfc-neg{color:var(--risco-texto)!important}',
        '.dfc-rod{margin-top:auto}',
    '.dfc-cols{display:flex;align-items:stretch;gap:var(--md-sys-space-4);height:88px;margin-top:var(--md-sys-space-4)}',
    '.dfc-colw{flex:1;min-width:0;display:flex}',
    '.df-pag a.dfc-col{flex:1;display:flex;flex-direction:column;align-items:stretch;gap:var(--md-sys-space-4);color:var(--texto-secundario);text-decoration:none!important;border-radius:var(--md-sys-shape-corner-extra-small)}',
    '.dfc-colb{flex:1;display:flex;align-items:flex-end;justify-content:center}',
    '.dfc-colb i{display:block;width:70%;max-width:28px;border-radius:2px 2px 0 0;background:var(--borda-campo)}.dfc-colb i.dfc-hoje{background:var(--acao-primaria)}.dfc-colb i.dfc-neg{background:var(--risco-texto)}',
    '.dfc-col:hover .dfc-colb i{filter:brightness(.8)}.dfc-col:hover .dfc-colb i:not(.dfc-hoje):not(.dfc-neg){background:var(--texto-terciario)}',
    '.dfc-colr{text-align:center;font-size:var(--md-sys-typescale-label-small-size);line-height:1}',
    '.dfc-esl{display:flex;flex-direction:column;gap:var(--md-sys-space-4)}',
    '.df-pag a.dfc-es{display:grid;grid-template-columns:64px minmax(0,1fr) auto;align-items:center;gap:var(--md-sys-space-8);padding:var(--md-sys-space-4) var(--md-sys-space-8);margin:0 calc(var(--md-sys-space-8) * -1);color:var(--texto-principal);text-decoration:none}',
    '.df-pag a.dfc-es:hover{background:var(--fundo-sutil)}.dfc-es b{font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.dfc-barra{height:8px;border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);overflow:hidden}.dfc-barra i{display:block;height:100%;background:var(--acao-primaria);border-radius:inherit}.dfc-barra i.dfc-sai{background:var(--texto-terciario)}',
    '.dfc-engr{color:var(--texto-terciario)}.dfc-engr:hover{color:var(--acao-primaria)}',
    '.dfc-var{display:inline-flex;align-items:center;gap:1px;white-space:nowrap;color:var(--texto-secundario)}.dfc-var .ms{font-size:var(--texto-tamanho-14)}',
    '.dfc-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-8)}',
    '@container dfpag (max-width:780px){.dfc-nums{grid-template-columns:minmax(0,1fr)}}',
    '.df-pag a.dfc-num{display:flex;flex-direction:column;gap:var(--md-sys-space-2);padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);color:var(--texto-principal);text-decoration:none;min-width:0}',
    '.df-pag a.dfc-num:hover{background:var(--fundo-sutil)}.df-pag a.dfc-num.dfc-num-neg{background:var(--risco-fundo);border-color:var(--risco-borda)}',
    '.dfc-num-r{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.dfc-num-v{font-size:var(--texto-tamanho-18);font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.dfc-num-b{display:flex;flex-direction:column;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.dfc-num-b>span{display:block}.dfc-falta{color:var(--risco-texto)}',
    '.dfc-frase{margin:0;display:flex;align-items:center;gap:var(--md-sys-space-4);flex-wrap:wrap;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.dfc-frase b{color:var(--texto-principal)}',
    'button.df-link{all:unset;position:relative;cursor:pointer;color:var(--texto-link);border-radius:var(--md-sys-shape-corner-extra-small)}button.df-link:hover{text-decoration:underline}button.df-link:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}',
    '.dfc-leg{display:inline-flex;align-items:center;gap:var(--md-sys-space-4) var(--md-sys-space-12);flex-wrap:wrap;color:var(--texto-secundario)}.dfc-leg>span{display:inline-flex;align-items:center;gap:var(--md-sys-space-4);white-space:nowrap}',
    '.dfc-leg i{display:inline-block;width:10px;height:10px;border-radius:2px}.dfc-leg-l{height:2px!important;width:14px!important;background:var(--acao-primaria)}.dfc-leg-e{background:var(--acao-primaria)}.dfc-leg-s{background:var(--texto-terciario)}.dfc-leg-a{background:var(--acao-primaria);opacity:.35}',
    '.dfc-graf{position:relative;min-width:0;user-select:none}.dfc-gt{margin:0 0 var(--md-sys-space-2) 64px;font-size:var(--md-sys-typescale-label-small-size);font-weight:600;color:var(--texto-secundario)}',
    '.dfc-svg{display:block;overflow:visible}.dfc-eixo{font-size:10px;fill:var(--texto-secundario);font-family:inherit}.dfc-marca{font-size:10px;font-weight:600;font-family:inherit}',
    '.dfc-r-e{fill:var(--acao-primaria)}.dfc-r-s{fill:var(--texto-terciario)}.dfc-r-ea{fill:var(--acao-primaria);opacity:.35}.dfc-r-sa{fill:var(--texto-terciario);opacity:.35}',
    '.dfc-guia{position:absolute;top:18px;bottom:20px;width:0;border-left:1px dashed var(--texto-terciario);pointer-events:none}.dfc-guia[hidden]{display:none}',
    '.dfc-tipl{display:flex;flex-direction:column;gap:var(--md-sys-space-2)}',
    '.df-fileira[data-df-fileira=grandes]>[data-df-card=contas]{min-height:0}',
    '.dfc-ctw{position:relative;flex:1 1 auto;min-height:200px}.dfc-ctl{position:absolute;inset:0;overflow:auto;margin:0;padding:0;list-style:none;display:flex;flex-direction:column}',
    '.dfc-ctw.dfc-solo{min-height:0}.dfc-solo .dfc-ctl{position:static;max-height:430px}',
    '@container dfpag (max-width:780px){.dfc-ctw{min-height:0}.dfc-ctl{position:static;max-height:430px}}',
    '.dfc-ct{display:flex;align-items:flex-start;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) 0;border-top:1px solid var(--borda-linha)}.dfc-ct:first-child{border-top:0}',
    '.dfc-ct-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--md-sys-space-4)}.dfc-ct-n{display:flex;align-items:flex-start;gap:var(--md-sys-space-8);min-width:0}',
    '.dfc-ct-nm{flex:1 1 auto;min-width:0;min-height:20px;display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-8)}.dfc-ct-nm a{font-weight:600;min-width:0;overflow-wrap:anywhere}.dfc-ct-n .dfc-ct-v{line-height:20px}',
    '.dfc-ct-b{display:block;height:6px;border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);overflow:hidden}.dfc-ct-b i{display:block;height:100%;background:var(--texto-terciario);border-radius:inherit}.dfc-ct-b i.dfc-neg{background:var(--risco-texto)}',
    '.dfc-ct-p{display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.dfc-ct-p>span:first-child{white-space:nowrap}',
    '.dfc-ct-v{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.dfc-selo{display:inline-flex;align-items:center;height:20px;padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);font-size:var(--md-sys-typescale-label-small-size);font-weight:600;white-space:nowrap}',
    /* FIN-VISTO (/ds-codigo, 08/12; #1208-desenho-w-50 (6)): «Conciliação pendente» e «há N dias» na etiqueta neutra do DS; eram amarelo sobre amarelo claro, 1,85:1 */
    '.dfc-selo-at{background:var(--fundo-faixa);color:var(--texto-principal)}.dfc-selo-neg{background:var(--risco-fundo);color:var(--risco-texto)}',
    '.dfc-avisos{display:flex;flex-direction:column;gap:var(--md-sys-space-4)}.df-pag a.dfc-aviso{display:inline-flex;align-items:center;gap:var(--md-sys-space-4);align-self:flex-start;font-size:var(--md-sys-typescale-body-small-size);color:var(--risco-texto)}',
    '.dfc-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-16)}@container dfpag (max-width:780px){.dfc-res{grid-template-columns:minmax(0,1fr)}}',
    '.dfc-rb{display:flex;flex-direction:column;gap:var(--md-sys-space-4);min-width:0}.dfc-rb-c{display:flex;align-items:center;gap:var(--md-sys-space-4);flex-wrap:wrap}.dfc-rb-l{margin-left:auto;font-size:var(--md-sys-typescale-body-small-size)}',
    '.dfc-rot{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.dfc-rb .df-sub{display:inline-flex;align-items:center;gap:var(--md-sys-space-4);flex-wrap:wrap}'
  ].join('\n'); document.head.appendChild(s); })();
  /* ===== fim financeiro-dashboard-caixa ===== */
  /* ===== financeiro-dashboard-operacional ===== (FIN-8, AT-8872; D-72, D-78, D-79 e D-81 do PM do Financeiro; regra: regras/dashboard-financeira.feature)
     A aba Operacional da Dashboard financeira (fase 2 de 3), pela API do núcleo (08h, window.DashFin): os 8 cards em grade reta, mesma altura por linha
     (A receber, A pagar, A faturar, Conciliação, Cobranças pendentes, Contratos, Notas fiscais, Sem categoria ou centro de custo). Os números saem do dados.json
     com o «hoje» do protótipo (perHoje), pelas mesmas funções da lista de destino (08b fxContas, fxValor, fxQuitada, fxContaBanc; 08f fpgVenc; 08c fxCbContas,
     fxCbSaldo, fxCbPend): o número clicado é o da lista que abre (atalho do núcleo «tela?so=<chaves>&rot=<nome>», 01b-nucleo-lista.js abreTela).
     O que o dados.json não guarda está em OP_EX, marcado DADO DE EXEMPLO (fictício). Ordem: card com pendência na frente, congelada até a próxima carga que
     reordena (feature:2060-2068). D-81 (2): o item do A faturar abre a Faturar do 2.0 (acxFatDe, 13-aberto-cobranca) só com a permissão de criar fatura;
     faturado, sai do card. D-81 (3): o card Sem categoria expandido pergunta «Descartar alterações?» antes de perder escolhas não salvas. */
  var OP_ORD = ['receber', 'pagar', 'faturar', 'conciliacao', 'cobrancas', 'contratos', 'notas', 'semcat'];
  var OP = { pend: null, res: {}, fat: {}, fatF: '', sc: null };
  /* DADO DE EXEMPLO, fictício (o dados.json não guarda; nunca de cliente real): o centro de custo padrão do cadastro de cada fornecedor, colaborador ou cliente
     (a sugestão do card Sem categoria, feature:3593-3604) e a data em que o orçamento entrou no status (a «desde» do A faturar). O projeto usa o fim do período */
  var OP_EX = { padrao: { 'Posto Rota 116': ['Operação', 'fornecedor'], 'Imobiliária Centro': ['Administrativo', 'fornecedor'], 'Ana Silveira': ['Operação', 'colaborador'],
      'Colégio Santa Inês': ['Operação', 'cliente'], 'Restaurante Maré Alta': ['Comercial', 'cliente'] }, desdeOrc: '2026-09-30' };
  var OP_LADO = {
    receber: { tela: 'Contas a receber', ind: 'a-receber', v: 'receber', parc: 'recebimentos parciais', st: ['Recebimento em atraso', 'Aguardando recebimento'] },
    pagar: { tela: 'Contas a pagar', ind: 'a-pagar', v: 'pagar', parc: 'pagamentos parciais', st: ['Pagamento em atraso', 'Aguardando pagamento'] } };
  function opR2(n) { return Math.round(n * 100) / 100; }
  function opQ(n, s, p) { return n + ' ' + (n === 1 ? s : p); }
  function opSo(tela, chaves, rot) { return tela + (tela.indexOf('?') < 0 ? '?' : '&') + 'so=' + encodeURIComponent(chaves.join(',')) + '&rot=' + encodeURIComponent(rot) + DF_DE; }
  function opHa(n) { return n <= 0 ? 'hoje' : 'há ' + opQ(n, 'dia', 'dias'); }
  function opFaixaTx(ctx, de, ate) { return de === ate ? ctx.br(de) : (de.slice(0, 4) === ate.slice(0, 4) ? ctx.dm(de) : ctx.br(de)) + ' a ' + ctx.br(ate); }
  function opCentro(d) { return d.centroCusto ? [d.centroCusto] : (d.rateio || []).map(function (r) { return r.c; }); }
  function opDireita(ctx) { return '<span class="op-seta">' + ctx.ico('chevron_right') + '</span>'; }
  /* a linha (feature:2004-2024): com número é um link inteiro (o clique na mesma guia; Ctrl, ⌘, o botão do meio e Enter são do navegador); zerada fica no lugar, com o check */
  function opLinha(ctx, o) {
    var marca = o.marca == null ? '' : '<i class="op-m' + (o.marca && o.n ? ' op-m-' + o.marca : '') + '" aria-hidden="true"></i>'; /* a linha zerada tem o marcador transparente (feature:2018) */
    if (!o.n) return '<div class="op-l op-zero" data-op-linha="' + o.id + '">' + marca + '<span class="op-t"><span>' + esc(o.zero) + '</span></span><span class="op-ck" role="img" aria-label="Sem pendência">' + ctx.ico('check_circle') + '</span></div>';
    var dir = o.tag ? '<span class="op-tag op-tag-' + o.tag[1] + '">' + esc(o.tag[0]) + '</span>' : '<span class="op-n"><b' + (o.marca === 'risco' ? ' class="op-risco"' : '') + '>' + o.val + '</b><small>' + esc(o.qtd) + '</small></span>';
    var miolo = marca + '<span class="op-t"><b>' + esc(o.nome) + '</b>' + (o.apoio ? '<small>' + o.apoio + '</small>' : '') + '</span>' + dir + opDireita(ctx);
    var at = ' class="op-l" data-op-linha="' + o.id + '"' + (o.res ? ' data-df-res="op:' + o.res + '"' : '') + (o.extra || '');
    return o.vai ? ctx.vai(o.vai, miolo, at) : '<button type="button"' + at + '>' + miolo + '</button>'; }
  /* o conteúdo do quadro de resumo de cada linha fica guardado no desenho (os valores já mascarados); o núcleo abre e fecha (DashFin.resumo) */
  function opRes(k, r) { OP.res[k] = r; return k; }
  function opTop3(l, val) { return l.slice().sort(function (a, b) { return val(b) - val(a) || String(a.ord || '').localeCompare(String(b.ord || '')) || String(a.cod).localeCompare(String(b.cod), 'pt-BR', { numeric: true }); }).slice(0, 3); }
  DashFin.resumo('op', function (k, ctx) { var r = OP.res[k]; if (!r) return '';
    return '<p class="df-res-tit">' + esc(r.tit) + '</p><dl class="df-res-ns">' + r.ns.map(function (n) { return '<div><dt>' + esc(n[0]) + '</dt><dd>' + n[1] + '</dd></div>'; }).join('') + '</dl>' +
      (r.itens && r.itens.length ? '<p class="df-res-sub">' + (r.n > 3 ? 'Os 3 de maior valor' : 'Por valor') + '</p><ul class="df-res-l">' + r.itens.map(function (i) { return '<li><span><b>' + esc(i.nome) + '</b><small>' + esc(i.apoio) + '</small></span>' + (i.val != null ? '<b>' + i.val + '</b>' : '') + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="df-res-rod">Clique para abrir em ' + esc(r.tela) + ', já filtrado' + ctx.ico('arrow_forward') + '</p>'; });

  /* ---------- A receber e A pagar (US-10, feature:2073-2325) ---------- */
  function opAbertas(ctx, lado) { var fc = ctx.filtros.conta, ce = ctx.filtros.centro;
    return fxContas().filter(function (d) { return d.lado === lado && !fxQuitada(d); }).map(function (d) {
      return { d: d, chave: 'conta:' + d.id, cod: d.codigo || d.id, v: opR2(fxValor(d) - (lado === 'receber' ? +d.recebido || 0 : +d.pago || 0)), venc: fpgVenc(d), nome: d.cli || d.titulo, ord: fpgVenc(d) }; })
      .filter(function (x) { return x.v > 0 && x.venc && (!fc || fxContaBanc(x.d) === fc) && (!ce || opCentro(x.d).indexOf(ce) >= 0); }); }
  function opFaixas(ctx) { var h = ctx.hoje, dw = new Date(h + 'T12:00').getDay(), fimSem = ctx.dias(h, (7 - dw) % 7), f = [{ k: 'atraso', de: '0000-00-00', ate: ctx.dias(h, -1) }, { k: 'hoje', de: h, ate: h }];
    if (dw !== 0) f.push({ k: 'semana', de: ctx.dias(h, 1), ate: fimSem }); /* no domingo não há «Nesta semana» (feature:2106) */
    f.push({ k: 'proximas', de: ctx.dias(fimSem, 1), ate: ctx.dias(h, 30) }); return f; }
  function opAR(ctx, lado) { var L = OP_LADO[lado], h = ctx.hoje, ab = opAbertas(ctx, lado), tot = 0, hoje = 0;
    var fx = opFaixas(ctx).map(function (f) { var l = ab.filter(function (x) { return x.venc >= f.de && x.venc <= f.ate; }), v = opR2(l.reduce(function (s, x) { return s + x.v; }, 0)); tot += v; if (f.k === 'atraso' || f.k === 'hoje') hoje += v; return { f: f, l: l, v: v }; });
    return { L: L, fx: fx, tot: opR2(tot), hoje: opR2(hoje), ate: ctx.dias(h, 30), pend: fx[0].l.length + fx[1].l.length > 0 }; }
  var OP_FX = { atraso: ['Em atraso', 'em atraso', 'risco'], hoje: ['Vence hoje', 'que vencem hoje', 'atencao'], semana: ['Nesta semana', 'que vencem nesta semana', ''], proximas: ['Próximas semanas', 'que vencem nas próximas semanas', ''] };
  var OP_FX0 = { atraso: 'em atraso', hoje: 'vence hoje', semana: 'vence nesta semana', proximas: 'vence nas próximas semanas' };
  ['receber', 'pagar'].forEach(function (lado) { var L = OP_LADO[lado];
    DashFin.registra({ id: lado,
      dica: function () { return 'Valor em aberto das contas a ' + L.v + ' em atraso e com vencimento nos próximos 30 dias (considera apenas o saldo restante em ' + L.parc + '). O total "Para ' + L.v + ' hoje" soma os valores em atraso e os que vencem hoje. Passar o mouse numa linha exibe o resumo; clicar abre ' + L.tela + ' filtrada.'; },
      sub: function (ctx) { var A = opAR(ctx, lado); return '<p class="df-sub">' + (A.hoje ? '<b>' + ctx.R(A.hoje) + '</b> para ' + L.v + ' hoje' : 'Nada para ' + L.v + ' hoje') + ' · ' + (A.tot ? ctx.R(A.tot) + ' em aberto até ' + ctx.dm(A.ate) : 'nada em aberto até ' + ctx.dm(A.ate)) + '</p>'; },
      corpo: function (ctx) { var A = opAR(ctx, lado), h = ctx.hoje;
        return '<div class="op-ls">' + A.fx.map(function (x) { var f = x.f, T = OP_FX[f.k], n = x.l.length, menor = n ? x.l.reduce(function (m, y) { return y.venc < m ? y.venc : m; }, x.l[0].venc) : '';
          var apoio = f.k === 'atraso' ? 'vencidas até ' + ctx.br(f.ate) : f.k === 'hoje' ? ctx.br(h) : opFaixaTx(ctx, f.de, f.ate), tit = 'Contas a ' + L.v + ' ' + T[1];
          var res = n ? opRes(lado + '|' + f.k, { tit: tit, tela: L.tela, n: n, ns: [['Contas', String(n)], ['Total', ctx.R(x.v)], f.k === 'atraso' ? ['Mais antiga', opHa(ctx.dif(menor, h))] : f.k === 'hoje' ? ['Vencimento', 'hoje'] : ['Primeiro vencimento', ctx.dm(menor)]],
            itens: opTop3(x.l, function (y) { return y.v; }).map(function (y) { var dd = ctx.dif(y.venc, h); return { nome: y.nome, apoio: '#' + y.cod + ' · ' + (y.venc < h ? 'venceu ' + opHa(dd) : y.venc === h ? 'vence hoje' : 'vence em ' + ctx.dm(y.venc)), val: ctx.R(y.v) }; }) }) : '';
          return opLinha(ctx, { id: f.k, marca: T[2], n: n, nome: T[0], apoio: esc(apoio), val: ctx.R(x.v), qtd: opQ(n, 'conta', 'contas'), zero: 'Nenhuma conta a ' + L.v + ' ' + OP_FX0[f.k],
            res: res, vai: opSo('fluxo-de-caixa?ind=' + L.ind, x.l.map(function (y) { return y.chave; }), tit) }); }).join('') + '</div>'; } }); });

  /* ---------- A faturar (US-11, feature:2331-2661) ---------- */
  var OP_ORIG = { tar: ['OS', 'Nenhuma OS a faturar', 'OS', 'Abrir OS'], orc: ['Orçamentos', 'Nenhum orçamento a faturar', 'Orçamento', 'Abrir orçamento'], proj: ['Projetos', 'Nenhum projeto a faturar', 'Projeto', 'Abrir projeto'] };
  /* status de cada origem: os do 2.0 (dados.json). Padrão do sistema, como a produção: OS; orçamentos «Aprovados» (no 2.0, «Aprovado»); projetos «Finalizada» */
  function opStOrc() { var s = []; (pega(DFX.D, 'comercial.orcamentos') || []).forEach(function (o) { if (s.indexOf(o.st) < 0) s.push(o.st); }); return s; }
  function opStProj() { var s = []; (pega(DFX.D, 'projetos') || []).forEach(function (p) { if (s.indexOf(p.st) < 0) s.push(p.st); }); return s; }
  function opFatCfg(ctx) { var c = ctx.cfg('faturar'), gr = !!(c && c.origens);
    return gr ? { gravada: true, tar: c.origens.indexOf('tar') >= 0, orc: c.origens.indexOf('orc') >= 0, proj: c.origens.indexOf('proj') >= 0, orcTodos: !!c.orcTodos, orcSt: c.orcSt || [], projTodos: !!c.projTodos, projSt: c.projSt || [] }
      : { gravada: false, tar: true, orc: true, proj: true, orcTodos: false, orcSt: ['Aprovado'], projTodos: false, projSt: ['Finalizada'] }; }
  function opFatItens(ctx) { var C = opFatCfg(ctx), CL = pega(DFX.D, 'tabelas.clientes') || {}, out = [], conv = {};
    fxContas().forEach(function (d) { var m = /Orç\. (\d+) →/.exec(fxSec(d, 'Origem')); if (m) conv[m[1]] = true; }); /* orçamento que já virou contrato ou fatura */
    var osFat = Object.assign({}, window.OS_FATURADAS); (pega(DFX.D, 'tabelas.faturas') || []).forEach(function (f) { var m = /^Tarefa (\d+)$/.exec(f.origem || ''); if (m) osFat[m[1]] = true; }); /* OS com fatura ligada, em qualquer status, não está a faturar (produção: CobrancaDaTarefa.cs:18-21, SemFaturaNoBanco, !tarefa.Faturas.Any()). D-152 (21/12): pelo vínculo (origem da fatura e as faturadas na sessão, 11-detalhe-os-ligados › OS_FATURADAS), não pelo título: a OS sem fatura da lista de Faturas (AF-9927, «OS 9927 ·») saía do A faturar */
    if (C.tar) (pega(DFX.D, 'tabelas.tarefas') || []).forEach(function (t) { if (t.sit !== 'A faturar' || osFat[t.n] || OP.fat['tar:' + t.n]) return; var cli = (CL[t.cli] || {}).nome || t.cli;
      out.push({ k: 'tar:' + t.n, o: 'tar', cod: t.n, href: 'detalhe/tarefa/g' + t.n, desde: t.fim, v: +t.valor || 0, apoio: cli + ' · finalizada em ' + ctx.br(t.fim), fat: { titulo: t.titulo, cli: t.cli, n: t.n, ct: /^A-\d+$/.test(t.origem || '') ? t.origem : '', tipo: t.tipo } }); });
    if (C.orc) (pega(DFX.D, 'comercial.orcamentos') || []).forEach(function (o) { if (conv[o.id] || OP.fat['orc:' + o.id] || !(C.orcTodos || C.orcSt.indexOf(o.st) >= 0)) return; var cv = ((o.ab && o.ab.curtos) || []).filter(function (x) { return x[1] === 'Valor'; })[0];
      out.push({ k: 'orc:' + o.id, o: 'orc', cod: o.id, href: 'detalhe/orcamento/' + o.id, desde: OP_EX.desdeOrc, v: cv ? finNum(cv[0]) || 0 : 0, apoio: o.cli + ' · no status ' + o.st + ' desde ' + ctx.br(OP_EX.desdeOrc), fat: { titulo: o.titulo, cli: o.cli, n: o.id } }); });
    if (C.proj) (pega(DFX.D, 'projetos') || []).forEach(function (p) { if (OP.fat['proj:' + p.cod] || !(C.projTodos || C.projSt.indexOf(p.st) >= 0)) return; var m = /(\d\d)\/(\d\d)\s*$/.exec(p['Período'] || ''), de = m ? '2026-' + m[2] + '-' + m[1] : ctx.hoje;
      out.push({ k: 'proj:' + p.cod, o: 'proj', cod: p.cod, href: 'detalhe/projeto/' + p.cod, desde: de, v: finNum(p['Valor total'] || '0') || 0, apoio: p.cliente + ' · no status ' + p.st + ' desde ' + ctx.br(de), fat: { titulo: p.titulo, cli: p.cliente, n: p.cod, ct: (/A-\d+/.exec(p.Contrato || '') || [''])[0] } }); });
    return out.sort(function (a, b) { return a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : String(a.cod).localeCompare(String(b.cod), 'pt-BR', { numeric: true }); }); }
  function opFatDica(ctx) { var C = opFatCfg(ctx), t = [], lst = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0]; }, n = (C.tar ? 1 : 0) + (C.orc ? 1 : 0) + (C.proj ? 1 : 0);
    if (C.tar) t.push('Tarefas finalizadas sem fatura dos tipos configurados para cobrança.');
    if (C.orc) t.push(C.orcTodos ? 'Orçamentos sem fatura em qualquer status.' : 'Orçamentos sem fatura nos status ' + lst(C.orcSt) + '.');
    if (C.proj) t.push(C.projTodos ? 'Projetos sem fatura em qualquer status.' : 'Projetos sem fatura nos status ' + lst(C.projSt) + '.');
    if (!C.gravada) t.push('Configuração padrão do sistema.');
    if (n > 1) t.push('Tarefas, orçamentos e projetos vinculados entre si são exibidos até que um deles seja faturado.');
    t.push('As origens e os status são definidos na engrenagem.', 'Itens ordenados do mais antigo para o mais novo.', 'Clicar em um item abre a Faturar preenchida.'); return t.join(' '); }
  DashFin.registra({ id: 'faturar', dica: opFatDica,
    cab: function () { return '<button type="button" class="ds-botao-icone ds-compacto op-engr" data-df-engr="faturar" aria-label="Configurar A faturar" title="Configurar">' + dfIco('settings') + '</button>'; },
    sub: function (ctx) { var tot = opR2(opFatItens(ctx).reduce(function (s, x) { return s + x.v; }, 0)), n = opFatItens(ctx).length; return '<p class="df-sub">' + (n ? '<b>' + ctx.R(tot) + '</b> sem fatura' : 'Nada pendente de fatura') + '</p>'; },
    corpo: function (ctx) { var C = opFatCfg(ctx), I = opFatItens(ctx), h = ctx.hoje, pode = ctx.pode('criarFatura'); if (OP.fatF && !C[OP.fatF]) OP.fatF = '';
      var blocos = ['tar', 'orc', 'proj'].filter(function (o) { return C[o]; }).map(function (o) { var l = I.filter(function (x) { return x.o === o; }), O = OP_ORIG[o];
        if (!l.length) return '<div class="op-bl op-zero"><span>' + esc(O[1]) + '</span><span class="op-ck" role="img" aria-label="Sem pendência">' + ctx.ico('check_circle') + '</span></div>';
        return '<button type="button" class="op-bl" data-op-fatf="' + o + '" aria-pressed="' + (OP.fatF === o) + '"><span>' + esc(O[0]) + '</span><b>' + ctx.R(opR2(l.reduce(function (s, x) { return s + x.v; }, 0))) + '</b><small>' + opQ(l.length, 'item', 'itens') + '</small></button>'; }).join('');
      var vis = I.filter(function (x) { return !OP.fatF || x.o === OP.fatF; });
      var lista = vis.map(function (x) { var O = OP_ORIG[x.o], dd = ctx.dif(x.desde, h), cod = '<a href="#' + esc(x.href) + '" data-df-vai="" class="op-cod" title="' + O[3] + '">' + O[2] + ' #' + esc(x.cod) + '</a>';
        var miolo = '<span class="op-t">' + cod + '<small>' + esc(x.apoio) + '</small></span><span class="op-n"><b>' + ctx.R(x.v) + '</b><span class="op-tag op-tag-atencao">' + opHa(dd) + '</span></span>';
        return pode ? '<div class="op-it op-it-ac" role="button" tabindex="0" data-op-fat="' + x.k + '" aria-label="' + esc('Faturar ' + O[2] + ' #' + x.cod + ', ' + x.apoio) + '">' + miolo + '</div>' : '<div class="op-it">' + miolo + '</div>'; }).join('');
      return '<div class="op-bls">' + blocos + '</div>' + (I.length ? '<p class="op-lt">' + (OP.fatF ? OP_ORIG[OP.fatF][0] : 'Todos os itens') + ' · mais antigos primeiro</p><div class="op-its">' + lista + '</div>' : ''); },
    config: function (ctx) { var C = opFatCfg(ctx), so = opStOrc(), sp = opStProj();
      var gr = function (o, tit, tx, st, todos, sel) { var on = C[o];
        return '<fieldset class="op-cfg" data-op-cfg="' + o + '"><legend><label><input type="checkbox" data-op-cfg-o="' + o + '"' + (on ? ' checked' : '') + '> ' + tit + '</label></legend><p class="df-nota">' + tx + '</p>' +
          (st ? '<div class="op-cfg-st"><label><input type="checkbox" data-op-cfg-todos=""' + (todos ? ' checked' : '') + (on ? '' : ' disabled') + '> Todos os status</label>' + st.map(function (s) { var m = todos || sel.indexOf(s) >= 0;
            return '<label><input type="checkbox" data-op-cfg-st="' + esc(s) + '" data-op-era="' + (sel.indexOf(s) >= 0) + '"' + (m ? ' checked' : '') + (on && !todos ? '' : ' disabled') + '> ' + esc(s) + '</label>'; }).join('') + '</div>' : '') + '</fieldset>'; };
      var v = ctx.dialogo({ titulo: 'Configurar A faturar', volta: '[data-df-engr="faturar"]',
        corpo: '<p>Escolha o que aparece no bloco e quais status contam como pendentes de fatura.' + (!C.gravada ? ' Já vêm marcados os status padrão do sistema; desmarque o que não for acompanhar.' : '') + ' A escolha vale só para este usuário.</p>' +
          gr('tar', 'OS', 'OS finalizadas sem fatura, dos tipos de tarefa com "Contabilizar na cobrança" ativo. Os tipos são definidos no cadastro de tipos de tarefa.') +
          gr('orc', 'Orçamentos', 'Contar os orçamentos sem fatura que estão nestes status:', so, C.orcTodos, C.orcSt) + gr('proj', 'Projetos', 'Contar os projetos sem fatura que estão nestes status:', sp, C.projTodos, C.projSt) +
          '<p class="op-cfg-err" role="alert" hidden></p>',
        aplicar: function (veu) { var q = function (s) { return [].slice.call(veu.querySelectorAll(s)); }, on = function (o) { return veu.querySelector('[data-op-cfg-o="' + o + '"]').checked; },
          st = function (o) { return q('[data-op-cfg="' + o + '"] [data-op-cfg-st]:checked').map(function (x) { return x.getAttribute('data-op-cfg-st'); }); }, todos = function (o) { return veu.querySelector('[data-op-cfg="' + o + '"] [data-op-cfg-todos]').checked; },
          er = veu.querySelector('.op-cfg-err'), msg = !on('tar') && !on('orc') && !on('proj') ? 'Marque ao menos uma opção: Tarefas, Orçamentos ou Projetos.'
            : on('orc') && !todos('orc') && !st('orc').length ? 'Escolha ao menos um status de orçamento ou marque Todos os status.' : on('proj') && !todos('proj') && !st('proj').length ? 'Escolha ao menos um status de projeto ou marque Todos os status.' : '';
          if (msg) { er.textContent = msg; er.hidden = false; return false; }
          return ctx.gravaCfg('faturar', { origens: ['tar', 'orc', 'proj'].filter(on), orcTodos: todos('orc'), orcSt: todos('orc') ? [] : st('orc'), projTodos: todos('proj'), projSt: todos('proj') ? [] : st('proj') }, 'A faturar') !== false; } });
      v.addEventListener('change', function (e) { var t = e.target, g = t.closest('[data-op-cfg]'); if (!g) return; var on = g.querySelector('[data-op-cfg-o]').checked, td = g.querySelector('[data-op-cfg-todos]');
        if (td) { td.disabled = !on; [].forEach.call(g.querySelectorAll('[data-op-cfg-st]'), function (x) { if (t === td) x.checked = td.checked || x.getAttribute('data-op-era') === 'true'; else if (t.hasAttribute('data-op-cfg-st')) x.setAttribute('data-op-era', String(x.checked)); x.disabled = !on || td.checked; }); }
        var er = v.querySelector('.op-cfg-err'); if (er) er.hidden = true; }); } });
  /* o item abre a Faturar do 2.0 por cima, preenchida com a origem (D-81 item 2); ao concluir com a fatura criada, o item sai do card (recarga discreta) */
  function opFatura(k) { var ctx = DashFin.ctx(), x = opFatItens(ctx).filter(function (y) { return y.k === k; })[0]; if (!x || !ctx.pode('criarFatura') || ctx.editando) return; if (x.o === 'tar') { /* D-152 (complemento, 21/12): a OS fatura pela Faturar da página dela, com os itens dela; antes a janela daqui vinha com os itens e o total de outra OS (R$ 4.900,00) e a fatura não entrava na lista. Como o ⋮ «Faturar» da OS em Faturas (pagina-fatura.js) */
    E.mais = null; location.hash = '#detalhe/tarefa/g' + x.cod; var q = 0, tm = setInterval(function () { var tl = E.tela || {}, cd = (tl.card || {}).d || {}, f = tl.detalhe && cd.id === 'g' + x.cod && document.querySelector('#conteudo [data-det-vez="Faturar"]'); if (f || ++q > 80) { clearInterval(tm); if (f) setTimeout(function () { f.click(); }, 400); } }, 100); return; }
    acxFatDe(x.fat);
    var viu = false, abriu = false, n = 0; (function olha() { var a = ACX.aberta; if (a) { abriu = true; if (a.fat) viu = true; } if (abriu && !a) { if (viu) { OP.fat[k] = true; DashFin.recarrega('discreta'); } return; } if (++n < 3000) setTimeout(olha, 200); })(); }

  /* ---------- Conciliação (US-12, feature:2668-2840): só o botão «Conciliar» clica; rolagem interna, o rodapé das conciliadas fica ---------- */
  function opConc(ctx) { fxD51Aplica(); var fc = ctx.filtros.conta, l = fxCbContas().map(function (c) { var s = (finConcFeito(c).saldos || []).filter(function (x) { return x[0] === 'Saldo no banco'; })[0], au = DFX.fxCbSaldo(c), bc = s ? finNum(s[1]) : au;
      return { nome: fxNomeConc(c), dif: opR2(bc - au), pend: fxCbPend(c) }; }).filter(function (x) { return !fc || x.nome === fc; });
    var abertas = l.filter(function (x) { return x.dif || x.pend; }).sort(function (a, b) { return Math.abs(b.dif) - Math.abs(a.dif) || dfCmp(a.nome, b.nome); });
    return { ab: abertas, ok: l.filter(function (x) { return !x.dif && !x.pend; }).map(function (x) { return x.nome; }).sort(dfCmp) }; }
  DashFin.registra({ id: 'conciliacao', dica: function () { return 'Contas com divergência entre o saldo do banco e o saldo no Auvo, ou com lançamentos do extrato pendentes de conciliação.'; },
    sub: function (ctx) { var n = opConc(ctx).ab.length; return '<p class="df-sub">' + (n ? opQ(n, 'conta', 'contas') + ' com conciliação pendente' : 'Nada a conciliar') + '</p>'; },
    corpo: function (ctx) { var C = opConc(ctx), pode = ctx.pode('conciliar'), lst = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0]; };
      var rows = C.ab.length ? C.ab.map(function (x) { return '<div class="op-cc" data-op-cc="' + esc(x.nome) + '">' + ctx.ico('account_balance') + '<span class="op-t"><b>' + esc(x.nome) + '</b>' +
          (x.dif ? '<small>Diferença banco × Auvo <b class="op-risco">' + ctx.R(Math.abs(x.dif)) + '</b></small>' : '') + (x.pend ? '<small>' + opQ(x.pend, 'lançamento do extrato pendente', 'lançamentos do extrato pendentes') + '</small>' : '') + '</span>' +
          (pode ? '<a href="#conciliacao" class="cr-b0 ds-compacto op-conc" data-df-conc="' + esc(x.nome) + '">' + ctx.ico('swap_vert') + 'Conciliar</a>' : '') + '</div>'; }).join('')
        : opLinha(ctx, { id: 'dif', n: 0, zero: 'Nenhuma conta com diferença entre o banco e o Auvo' }) + opLinha(ctx, { id: 'pend', n: 0, zero: 'Nenhum lançamento do extrato a conciliar' });
      return '<div class="op-ccs">' + rows + '</div>' + (C.ab.length && C.ok.length ? '<p class="op-rod">' + ctx.ico('check_circle') + esc(lst(C.ok) + (C.ok.length > 1 ? ' conciliadas' : ' conciliada')) + '</p>' : ''); } });

  /* ---------- Cobranças pendentes (US-13, feature:2847-3050): as parcelas em aberto com pendência de boleto ou Pix, lidas da forma de pagamento da conta ---------- */
  function opCob(ctx) { var g = { sem: [], erro: [], canc: [] };
    opAbertas({ filtros: {}, hoje: ctx.hoje }, 'receber').forEach(function (x) { var fp = fxSec(x.d, 'Forma de pagamento'), ct = (/Contrato (A-\d+)/.exec(fxSec(x.d, 'Origem')) || [])[1] || '';
      var y = { chave: x.chave, cod: x.cod, v: x.v, venc: x.venc, nome: x.nome, ct: ct, ord: x.venc };
      if (/cancelamento recusado/i.test(fp)) g.canc.push(y); else if (x.d.st === 'Erro' || /não gerad[oa]\s*:/i.test(fp)) g.erro.push(y); else if (/sem boleto nem Pix|^Sem cobrança/i.test(fp)) g.sem.push(y); });
    return g; }
  var OP_COB = { sem: ['Sem boleto ou Pix gerado', 'Nenhuma parcela sem boleto ou Pix gerado', 'Parcelas sem boleto ou Pix gerado'], erro: ['Erro na geração', 'Nenhum erro na geração de boleto ou Pix', 'Parcelas com erro na geração do boleto ou Pix'],
    canc: ['Cancelamento recusado pelo banco', 'Nenhum cancelamento de boleto ou Pix recusado pelo banco', 'Parcelas com o cancelamento do boleto ou Pix recusado pelo banco'] };
  DashFin.registra({ id: 'cobrancas',
    dica: function () { return 'Parcelas em aberto de contratos e faturas com pendências em boleto ou Pix, conforme exibido na tela do contrato. Sem boleto ou Pix gerado: prazo de emissão automática (vencimento menos antecedência) ultrapassado em conta vinculada ao AuvoPay ou PJBank. Erro na geração: falha na última tentativa. Cancelamento recusado: o banco recusou ou não confirmou o cancelamento, e a cobrança anterior segue ativa.'; },
    sub: function (ctx) { var g = opCob(ctx); return '<p class="df-sub">' + (g.sem.length + g.erro.length + g.canc.length ? 'Boleto e Pix de contratos e faturas em aberto' : 'Nenhuma cobrança pendente') + '</p>'; },
    corpo: function (ctx) { var g = opCob(ctx), h = ctx.hoje, ks = ['sem', 'erro', 'canc'].sort(function (a, b) { return (g[b].length ? 1 : 0) - (g[a].length ? 1 : 0); }); /* as zeradas vão para o fim (feature:2947) */
      return '<div class="op-ls">' + ks.map(function (k) { var l = g[k], T = OP_COB[k], n = l.length, v = opR2(l.reduce(function (s, y) { return s + y.v; }, 0)), ct = l.filter(function (y) { return y.ct; }).length;
        var apoio = k === 'sem' ? 'Já passou da data de gerar · Contratos ' + ct + ' · Faturas ' + (n - ct) : k === 'erro' ? 'Boleto ou Pix recusado na geração' : 'O boleto ou Pix antigo continua valendo e pode ser pago';
        var menor = n ? l.reduce(function (m, y) { return y.venc < m ? y.venc : m; }, l[0].venc) : '';
        var res = n ? opRes('cob|' + k, { tit: T[2], tela: k === 'canc' ? 'Contratos' : 'Contas a receber', n: n, ns: [['Parcelas', String(n)], ['Total', ctx.R(v)], menor < h ? ['Mais antiga', opHa(ctx.dif(menor, h))] : ['Primeiro vencimento', ctx.dm(menor)]],
          itens: opTop3(l, function (y) { return y.v; }).map(function (y) { return { nome: y.nome, apoio: '#' + y.cod + (y.ct ? ' · Contrato ' + y.ct : '') + ' · ' + (y.venc < h ? 'venceu ' + opHa(ctx.dif(y.venc, h)) : y.venc === h ? 'vence hoje' : 'vence em ' + ctx.dm(y.venc)), val: ctx.R(y.v) }; }) }) : '';
        var vai = k === 'canc' ? opSo('contratos', l.filter(function (y) { return y.ct; }).map(function (y) { return 'contrato:' + y.ct; }), 'Com pendências') : opSo('fluxo-de-caixa?ind=a-receber', l.map(function (y) { return y.chave; }), T[2]);
        return opLinha(ctx, { id: k, n: n, nome: T[0], apoio: esc(apoio), val: ctx.R(v), qtd: opQ(n, 'parcela', 'parcelas'), zero: T[1], res: res, vai: vai }); }).join('') + '</div>'; } });

  /* ---------- Contratos (US-14 e US-15, feature:3078-3335) ---------- */
  function opVigFim(c) { var v = ((c.ab && c.ab.curtos) || []).filter(function (x) { return x[1] === 'Vigência'; })[0], m = v && /(\d\d)\/(\d\d)\/(\d{4})\s*$/.exec(v[0]); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function opContratos(ctx) { var h = ctx.hoje, ate = ctx.dias(h, 30), C = (pega(DFX.D, 'comercial.contratos') || []).filter(function (c) { return c.st === 'Ativo' || c.st === 'A Vencer'; }), g = opCob(ctx), usa = {}, pend = {};
    fxContas().forEach(function (d) { var m = /Contrato (A-\d+)/.exec(fxSec(d, 'Origem') + ' ' + fxSec(d, 'Faturas')); if (m) usa[m[1]] = true; });
    g.sem.concat(g.erro, g.canc).forEach(function (y) { if (y.ct) pend[y.ct] = (pend[y.ct] || 0) + 1; });
    var vig = C.map(function (c) { return { c: c, fim: opVigFim(c), v: finNum(c.valor || '0') || 0 }; }).filter(function (x) { return x.fim && x.fim >= h && x.fim <= ate; }); /* sem decisão de renovar: o dados.json não guarda a decisão; todos contam */
    var pe = C.filter(function (c) { return pend[c.id]; }).map(function (c) { return { c: c, n: pend[c.id] }; }), fa = C.filter(function (c) { return !usa[c.id]; }).map(function (c) { return { c: c }; });
    return { vig: vig, pe: pe, fa: fa, nPe: pe.reduce(function (s, x) { return s + x.n; }, 0) }; }
  DashFin.registra({ id: 'contratos',
    dica: function () { return 'Contratos que exigem ação: ativos ou suspensos com a vigência terminando em até 30 dias, sem decisão de renovar; e ativos com pendências nas parcelas (boleto ou Pix não gerado no prazo, erro na geração, cancelamento recusado ou nota fiscal automática não emitida) ou com parcelas faltando até o fim da vigência. Clicar abre o contrato, com a ação no aviso do topo.'; },
    sub: function (ctx) { var K = opContratos(ctx), n = K.vig.length + K.pe.length + K.fa.length; return '<p class="df-sub">' + (n ? opQ(n, 'contrato precisa', 'contratos precisam') + ' de atenção' : 'Nenhum contrato precisa de atenção') + '</p>'; },
    corpo: function (ctx) { var K = opContratos(ctx), h = ctx.hoje, vm = opR2(K.vig.reduce(function (s, x) { return s + x.v; }, 0)), so = function (l) { return l.map(function (x) { return 'contrato:' + x.c.id; }); };
      var L = [
        { id: 'vig', n: K.vig.length, nome: 'Vigência terminando', apoio: 'Nos próximos 30 dias, sem decisão de renovar · <span class="op-nw">' + ctx.R(vm) + ' por mês</span>', tag: [opQ(K.vig.length, 'contrato', 'contratos'), 'atencao'], zero: 'Nenhum contrato com a vigência terminando sem decisão', vai: opSo('contratos', so(K.vig), 'Vigência terminando'),
          res: K.vig.length ? opRes('ct|vig', (function () { var p = K.vig.reduce(function (m, x) { return x.fim < m ? x.fim : m; }, K.vig[0].fim), d = ctx.dif(h, p);
            return { tit: 'Contratos com a vigência terminando, sem decisão de renovar', tela: 'Contratos', n: K.vig.length, ns: [['Contratos', String(K.vig.length)], ['Valor mensal', ctx.R(vm)], ['Termina primeiro', d === 0 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias']],
              itens: opTop3(K.vig.map(function (x) { return { x: x, cod: x.c.id, ord: x.fim }; }), function (y) { return y.x.v; }).map(function (y) { var dd = ctx.dif(h, y.x.fim); return { nome: y.x.c.cli, apoio: '#' + y.x.c.id + ' · Termina ' + (dd === 0 ? 'hoje' : dd === 1 ? 'amanhã' : 'em ' + dd + ' dias') + ', em ' + ctx.br(y.x.fim) + ', sem decisão de renovar', val: ctx.R(y.x.v) + ' por mês' }; }) }; })()) : '' },
        { id: 'pend', n: K.pe.length, nome: 'Pendências nas parcelas', apoio: 'Boleto, Pix ou nota fiscal · ' + opQ(K.nPe, 'pendência', 'pendências'), tag: [opQ(K.pe.length, 'contrato', 'contratos'), 'risco'], zero: 'Nenhuma pendência nas parcelas dos contratos', vai: opSo('contratos', so(K.pe), 'Com pendências'),
          res: K.pe.length ? opRes('ct|pend', { tit: 'Contratos com pendências nas parcelas', tela: 'Contratos', n: 0, ns: [['Contratos', String(K.pe.length)], ['Pendências', String(K.nPe)]], itens: K.pe.slice(0, 3).map(function (x) { return { nome: x.c.cli, apoio: '#' + x.c.id + ' · ' + opQ(x.n, 'pendência', 'pendências') }; }) }) : '' },
        { id: 'falta', n: K.fa.length, nome: 'Parcelas faltando', apoio: 'Sem parcelas até o fim da vigência' + (K.fa.length ? ' · ' + K.fa.length + ' sem nenhuma parcela' : ''), tag: [opQ(K.fa.length, 'contrato', 'contratos'), 'atencao'], zero: 'Nenhum contrato com parcelas faltando', vai: opSo('contratos', so(K.fa), 'Com pendências'),
          res: K.fa.length ? opRes('ct|falta', { tit: 'Contratos com parcelas faltando', tela: 'Contratos', n: 0, ns: [['Contratos', String(K.fa.length)], ['Sem nenhuma parcela', String(K.fa.length)]], itens: K.fa.slice(0, 3).map(function (x) { return { nome: x.c.cli, apoio: '#' + x.c.id + ' · sem nenhuma parcela' }; }) }) : '' }];
      return '<div class="op-ls">' + L.filter(function (o) { return o.n; }).concat(L.filter(function (o) { return !o.n; })).map(function (o) { return opLinha(ctx, o); }).join('') + '</div>'; } });

  /* ---------- Notas fiscais (US-21 e US-22, feature:3342-3462): rejeitada = status Erro; parada = Em transmissão; as linhas não mostram valor ---------- */
  function opNotas() { var N = pega(DFX.D, 'financeiro.notas') || [], dt = function (n) { var c = (n.cels || []).filter(function (x) { return /em$/.test(x.r || ''); })[0], m = c && /^(\d\d)\/(\d\d)$/.exec(c.v); return m ? '2026-' + m[2] + '-' + m[1] : ''; };
    var map = function (n) { return { n: n, chave: 'nota:' + n.id, nome: n.cli, cod: n.titulo, v: finNum(((n.cels || [])[0] || {}).v || '0') || 0, em: dt(n), ord: dt(n) }; };
    var lim = new Date(perHoje() + 'T12:00:00'); lim.setDate(lim.getDate() - 90); lim = lim.toISOString().slice(0, 10); /* rejeitada = em Erro, emitida nos últimos 90 dias (notas-fiscais.feature, «A nota rejeitada é a nota em Erro, nos últimos 90 dias»; o atalho ?situacao= do 08l usa o mesmo corte) */
    var err = function (n) { var e = dt(n); return n.st === 'Erro' && (!e || e >= lim); };
    return { nfse: N.filter(function (n) { return err(n) && /^NFS-e/.test(n.titulo); }).map(map), nfe: N.filter(function (n) { return err(n) && /^NF-e/.test(n.titulo); }).map(map), trans: N.filter(function (n) { return n.st === 'Em transmissão' && !(n.transHa != null && n.transHa <= 60); }).map(map) }; } /* parada = em transmissão há mais de 1 hora (feature:3395); a nota sem a hora no exemplo conta como antiga */
  var OP_NF_SIT = { nfse: 'nfse-rejeitadas', nfe: 'nfe-rejeitadas', trans: 'em-transmissao' }; /* o destino lê o recorte da produção (?situacao=, notas-fiscais.feature e 08l), como Contas a receber lê o ?ind= */
  var OP_NF = { nfse: ['NFS-e rejeitadas', 'Nenhuma NFS-e rejeitada', 'risco', 'NFS-e rejeitadas'], nfe: ['NF-e rejeitadas', 'Nenhuma NF-e rejeitada', 'risco', 'NF-e rejeitadas'], trans: ['Paradas em transmissão', 'Nenhuma nota parada em transmissão', 'atencao', 'Notas paradas em transmissão'] };
  DashFin.registra({ id: 'notas', dica: function () { return 'NF-e e NFS-e rejeitadas pela SEFAZ ou prefeitura e notas paradas em transmissão.'; },
    sub: function () { var G = opNotas(), n = G.nfse.length + G.nfe.length + G.trans.length; return '<p class="df-sub">' + (n ? opQ(n, 'nota precisa', 'notas precisam') + ' de atenção' : 'Nenhuma nota com problema') + '</p>'; },
    corpo: function (ctx) { var G = opNotas(), ks = ['nfse', 'nfe', 'trans'].sort(function (a, b) { return (G[b].length ? 1 : 0) - (G[a].length ? 1 : 0); });
      return '<div class="op-ls">' + ks.map(function (k) { var l = G[k], T = OP_NF[k], n = l.length, tot = opR2(l.reduce(function (s, x) { return s + x.v; }, 0)), menor = n ? l.reduce(function (m, x) { return x.em && x.em < m ? x.em : m; }, '9999') : '';
        var res = n ? opRes('nf|' + k, { tit: T[3], tela: 'Notas fiscais', n: n, ns: [['Notas', String(n)], ['Total', ctx.R(tot)], ['Mais antiga', menor !== '9999' ? ctx.dm(menor) : '—']],
          itens: opTop3(l, function (x) { return x.v; }).map(function (x) { return { nome: x.nome, apoio: x.cod + ' · ' + (k === 'trans' ? 'Enviada, sem retorno' : (x.n.motivo || 'Motivo não informado')), val: ctx.R(x.v) }; }) }) : '';
        return opLinha(ctx, { id: k, n: n, nome: T[0], tag: [String(n), T[2]], zero: T[1], res: res, vai: 'notas-fiscais?situacao=' + OP_NF_SIT[k] }); }).join('') + '</div>'; } });

  /* ---------- Sem categoria ou centro de custo (US-23, feature:3469-3733): contas do mês corrente; o clique expande o card sobre a tela ---------- */
  var OP_SC = { pcat: ['pagar', 'cat', 'Contas a pagar sem categoria', 'Nenhuma conta a pagar sem categoria'], rcat: ['receber', 'cat', 'Contas a receber sem categoria', 'Nenhuma conta a receber sem categoria'],
    pcen: ['pagar', 'cen', 'Contas a pagar sem centro de custo', 'Nenhuma conta a pagar sem centro de custo'], rcen: ['receber', 'cen', 'Contas a receber sem centro de custo', 'Nenhuma conta a receber sem centro de custo'] };
  /* o universo: contas com vencimento no mês corrente (o dados.json só guarda o vencimento das contas em aberto; as já pagas ficam fora até ele guardar) */
  function opScContas(ctx, k) { var S = OP_SC[k], mes = ctx.hoje.slice(0, 7);
    return fxContas().filter(function (d) { var v = fpgVenc(d); return d.lado === S[0] && v && v.slice(0, 7) === mes && (S[1] === 'cat' ? !fxCategoria(d) : !opCentro(d).length); })
      .sort(function (a, b) { var va = fpgVenc(a), vb = fpgVenc(b); return va < vb ? -1 : va > vb ? 1 : String(a.codigo).localeCompare(String(b.codigo), 'pt-BR', { numeric: true }); }); }
  function opScN(ctx) { var n = {}, t = 0; Object.keys(OP_SC).forEach(function (k) { n[k] = opScContas(ctx, k).length; t += n[k]; }); n.t = t; return n; }
  function opScOrdem(n) { var ks = Object.keys(OP_SC); return ks.filter(function (k) { return n[k]; }).concat(ks.filter(function (k) { return !n[k]; })); }
  function opScSub(n) { return n.t ? opQ(n.t, 'lançamento', 'lançamentos') + ' para classificar' : 'Tudo classificado'; }
  function opScLinha(ctx, k, n, aberta) { var S = OP_SC[k];
    if (!n) return opLinha(ctx, { id: k, n: 0, zero: S[3] });
    return '<button type="button" class="op-l" data-op-sc="' + k + '"' + (aberta != null ? ' aria-expanded="' + aberta + '"' : '') + '><span class="op-t"><b>' + esc(S[2]) + '</b></span><span class="op-tag op-tag-atencao">' + n + '</span><span class="op-seta">' + ctx.ico(aberta ? 'expand_more' : 'chevron_right') + '</span></button>'; }
  DashFin.registra({ id: 'semcat', sub: function (ctx) { return '<p class="df-sub">' + opScSub(opScN(ctx)) + '</p>'; },
    corpo: function (ctx) { var n = opScN(ctx); return '<div class="op-ls">' + opScOrdem(n).map(function (k) { return opScLinha(ctx, k, n[k]); }).join('') + '</div>'; } });
  /* o card expandido: até 1500 px, fundo escurecido, × com «Fechar», Esc; 6 por página; seletor na linha; centro sugerido pelo padrão do cadastro; Salvar com a contagem */
  function opScPode(lado) { return DashFin.ctx().pode(lado === 'pagar' ? 'criarPagar' : 'criarReceber'); } /* «editar a conta»: o catálogo não tem a chave de editar; vale a de criar */
  function opScCats(lado) { var s = [], add = function (c) { if (c && s.indexOf(c) < 0) s.push(c); }; window.MOTOR_EXT.finCat(lado === 'pagar' ? 'despesa' : 'receita').forEach(add); /* D-153: a base do cadastro (08d), receita ou despesa */
    fxContas().forEach(function (d) { if (d.lado === lado) add(fxCategoria(d)); }); return s.sort(dfCmp); }
  function opScAbre(k) { var ctx = DashFin.ctx(); if (ctx.editando) return; OP.sc = { k: k, pag: 1, esc: {}, desf: {}, vistos: {}, volta: k }; opScDesenha(true); }
  function opScConta() { var e = OP.sc.esc; return Object.keys(e).filter(function (id) { return e[id].cat || e[id].cen; }).length; }
  function opScDesenha(foca) { var S0 = OP.sc; if (!S0) return; var ctx = DashFin.ctx(), n = opScN(ctx), ks = opScOrdem(n), v = document.getElementById('op-sc');
    if (!v) { v = document.createElement('div'); v.id = 'op-sc'; v.className = 'op-sc-veu'; document.body.appendChild(v); }
    var k = S0.k, S = OP_SC[k], L = OP_LADO[S[0]], l = opScContas(ctx, k), np = Math.max(1, Math.ceil(l.length / 6)); if (S0.pag > np) S0.pag = np;
    var pg = l.slice((S0.pag - 1) * 6, S0.pag * 6), pode = opScPode(S[0]), cen = window.MOTOR_EXT.finCc(), /* resposta 1 do a-definir-D153: o card lê os centros do cadastro */ cats = opScCats(S[0]), h = ctx.hoje;
    if (S[1] === 'cen' && pode) pg.forEach(function (d) { var p = OP_EX.padrao[d.cli]; if (p && !S0.esc[d.id + '']) { if (!S0.desf[d.id]) S0.esc[d.id] = { cen: p[0], sug: p[0] }; } }); /* a sugestão só conta na página aberta (feature:3608-3616) */
    var sel = function (d, campo, ops, rot) { var e = S0.esc[d.id] || {}, val = e[campo] || '';
      return '<select class="op-sel' + (val ? '' : ' op-sel-v') + '" data-op-sc-sel="' + campo + '" data-op-id="' + d.id + '" aria-label="' + esc(rot + ' da conta #' + d.codigo) + '"><option value="">' + rot + '</option>' + ops.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' +
        (campo === 'cen' && e.sug && e.sug === val ? '<small class="op-sug">Padrão do ' + esc((OP_EX.padrao[d.cli] || [])[1] || 'cliente') + '</small>' : ''); };
    var cab = S[0] === 'pagar' ? ['Código', 'Credor / Descrição', 'Conta', 'Categoria', 'Centro de custo', 'Total da conta', 'Falta pagar', 'Vencimento', 'Status'] : ['Código', 'Cliente / Descrição', 'Origem', 'Conta', 'Categoria', 'Centro de custo', 'Total', 'A Receber', 'Vencimento', 'Status'];
    var linhas = pg.map(function (d) { var venc = fpgVenc(d), tot = fxValor(d), falta = Math.max(0, opR2(tot - (S[0] === 'receber' ? +d.recebido || 0 : +d.pago || 0))), vi = fxVinc(d), pa = fxParcela(d);
      var orig = vi ? '<a href="#detalhe/' + vi.tipo + '/' + esc(vi.cod) + '" data-op-sc-sai="">' + (vi.tipo === 'fatura' ? 'Fatura #' : 'Contrato #') + esc(vi.cod) + '</a>' + (pa ? '<small>Parcela ' + esc(pa.replace(' de ', '/')) + '</small>' : '') : '';
      var cel = [ '<a href="#" class="op-cod" data-op-sc-conta="' + d.id + '" title="' + (S[0] === 'pagar' ? 'Abrir conta a pagar' : 'Abrir conta a receber') + '">#' + esc(d.codigo) + '</a>', '<b>' + esc(d.cli || '') + '</b><small>' + esc(d.titulo) + '</small>' ];
      if (S[0] === 'receber') cel.push(orig);
      cel.push('<span class="op-tag">' + esc(fxContaBanc(d)) + '</span>', S[1] === 'cat' && pode ? sel(d, 'cat', cats, 'Categoria') : (fxCategoria(d) ? '<span class="op-tag">' + esc(fxCategoria(d)) + '</span>' : '—'),
        S[1] === 'cen' && pode ? sel(d, 'cen', cen, 'Centro de custo') : (opCentro(d).join(', ') || '—'), ctx.R(tot), ctx.R(falta), ctx.br(venc), '<span class="op-tag op-tag-' + (venc < h ? 'risco' : 'neutro') + '">' + esc(L.st[venc < h ? 0 : 1]) + '</span>');
      return '<tr>' + cel.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('');
    var nn = opScConta(), pags = ''; for (var i = 1; i <= np; i++) pags += '<button type="button" class="op-pg" data-op-sc-pag="' + i + '"' + (i === S0.pag ? ' aria-current="page"' : '') + '>' + i + '</button>';
    var tabela = l.length ? '<div class="op-sc-lista"><div class="op-sc-tab"><table><thead><tr>' + cab.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + linhas + '</tbody></table></div>' +
      '<div class="op-sc-rod"><span>Mostrando de ' + ((S0.pag - 1) * 6 + 1) + ' até ' + ((S0.pag - 1) * 6 + pg.length) + ' de ' + l.length + ' registros</span><a href="#' + esc(opSo('fluxo-de-caixa?ind=' + L.ind, l.map(function (d) { return 'conta:' + d.id; }), S[2])) + '" data-op-sc-sai="">Abrir em ' + L.tela + '</a>' +
      '<span class="op-pgs"' + (np < 2 ? ' style="visibility:hidden"' : '') + '><button type="button" class="op-pg" data-op-sc-pag="' + (S0.pag - 1) + '"' + (S0.pag < 2 ? ' disabled' : '') + '>Anterior</button>' + pags + '<button type="button" class="op-pg" data-op-sc-pag="' + (S0.pag + 1) + '"' + (S0.pag >= np ? ' disabled' : '') + '>Próximo</button></span>' +
      (nn && pode ? '<button type="button" class="cr-b1 ds-compacto op-sc-salva" data-op-sc-salva="">' + ctx.ico('check') + (nn > 1 ? 'Salvar ' + nn + ' contas' : 'Salvar') + '</button>' : '') + '</div></div>' : '';
    v.innerHTML = '<section class="op-sc" role="dialog" aria-modal="true" aria-labelledby="op-sc-t"><header class="op-sc-cab"><h2 id="op-sc-t">Sem categoria ou centro de custo</h2><button type="button" class="ds-botao-texto ds-compacto" data-op-sc-x="">' + ctx.ico('close') + 'Fechar</button>' +
      '<p class="df-sub">' + opScSub(n) + '</p></header><div class="op-sc-corpo">' + ks.map(function (x) { return opScLinha(ctx, x, n[x], x === k) + (x === k ? tabela : ''); }).join('') + '</div></section>';
    if (foca) { var f = v.querySelector('[data-op-sc="' + k + '"]') || v.querySelector('[data-op-sc-x]'); if (f) f.focus(); } }
  function opScFecha() { var v = document.getElementById('op-sc'), k = OP.sc && OP.sc.volta; if (v) v.remove(); OP.sc = null; var b = document.querySelector('#conteudo [data-df-card="semcat"] [data-op-sc="' + k + '"]') || document.querySelector('#conteudo [data-df-card="semcat"] .op-l'); if (b) b.focus(); }
  /* D-81 (3): fechar, clicar fora ou sair pelo link com escolhas não salvas pergunta antes; confirmar descarta, cancelar volta ao card com as escolhas */
  function opScSai(depois) { if (!OP.sc || !opScConta()) { opScFecha(); if (depois) depois(); return; }
    var volta = document.activeElement, v = document.createElement('div'); v.className = 'ds-dialogo-veu'; v.setAttribute('data-op-desc', '');
    v.innerHTML = '<section class="ds-dialogo df-dlg op-desc" role="alertdialog" aria-modal="true" aria-labelledby="op-desc-t" aria-describedby="op-desc-p"><header class="df-dlg-cab"><h2 class="ds-dialogo-tt" id="op-desc-t">Descartar alterações?</h2></header>' +
      '<div class="df-dlg-corpo"><p id="op-desc-p">O que você mudou neste card não foi salvo.</p></div><footer class="ds-dialogo-rod df-dlg-rod"><button type="button" class="cr-b0" data-op-desc-nao="">Continuar editando</button><button type="button" class="cr-b1" data-op-desc-sim="">Descartar</button></footer></section>';
    document.body.appendChild(v); v.querySelector('[data-op-desc-nao]').focus();
    var fim = function (sim) { v.remove(); document.removeEventListener('keydown', tecla, true); if (sim) { opScFecha(); if (depois) depois(); } else if (volta && volta.isConnected) volta.focus(); };
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fim(false); } else if (e.key === 'Tab') { var b = [].slice.call(v.querySelectorAll('button')), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } };
    document.addEventListener('keydown', tecla, true);
    v.addEventListener('click', function (e) { if (e.target.closest('[data-op-desc-sim]')) fim(true); else if (e.target.closest('[data-op-desc-nao]') || e.target === v) fim(false); }); }
  function opScSalva() { var e = OP.sc.esc, ids = Object.keys(e).filter(function (id) { return e[id].cat || e[id].cen; }), n = 0;
    ids.forEach(function (id) { var d = fxConta(id); if (!d) return; var feito = false; if (e[id].cat && !fxCategoria(d)) { d.pre = e[id].cat + ' · '; feito = true; } if (e[id].cen && !opCentro(d).length) { d.centroCusto = e[id].cen; feito = true; } if (feito) n++; }); /* a conta já classificada por outra pessoa não é gravada de novo */
    OP.sc.esc = {}; if (n) DFX.acxAviso(n === 1 ? '1 conta classificada.' : n + ' contas classificadas.'); opScDesenha(false); DashFin.recarrega('discreta');
    var b = document.querySelector('#op-sc [data-op-sc="' + OP.sc.k + '"]') || document.querySelector('#op-sc [data-op-sc-x]'); if (b) b.focus(); }
  /* a conta abre por cima do card expandido (a janela do Fluxo de caixa, 08g flAbreConta); ao fechar, a lista e os números se atualizam sem escurecer */
  function opScJanela(id) { flAbreConta(id); var abriu = false, n = 0; (function olha() { var a = ACX.aberta; if (a) abriu = true; if (abriu && !a) { if (OP.sc) opScDesenha(false); DashFin.recarrega('discreta'); return; } if (++n < 3000) setTimeout(olha, 200); })(); }

  /* ---------- a grade (feature:2060-2068 e 2554-2560): reta, mesma altura por linha; com pendência na frente, na ordem fixa; a pendência fica congelada até a
     próxima carga que reordena (a que anima a entrada: abrir a aba, trocar filtro); a recarga discreta (depois de uma ação) e o Personalizar não reordenam ---------- */
  function opPend(ctx) { var g = opCob(ctx), K = opContratos(ctx);
    return { receber: opAR(ctx, 'receber').pend, pagar: opAR(ctx, 'pagar').pend, faturar: opFatItens(ctx).length > 0, conciliacao: opConc(ctx).ab.length > 0,
      cobrancas: g.sem.length + g.erro.length + g.canc.length > 0, contratos: K.vig.length + K.pe.length + K.fa.length > 0, notas: false, semcat: false }; }
  DashFin.grade('acoes', function (cards, ctx, cardHtml) { if (DF.entra || !OP.pend) OP.pend = opPend(ctx); OP.res = {};
    var P = OP.pend, ord = cards.slice().sort(function (a, b) { return (P[b.id] ? 1 : 0) - (P[a.id] ? 1 : 0) || OP_ORD.indexOf(a.id) - OP_ORD.indexOf(b.id); });
    var alto = !DF.cardErro.faturar && opFatItens(ctx).length > 0; /* A faturar com itens ocupa duas linhas da grade */
    return '<div data-r122-painel="" class="df-fileira op-grade" data-op-grade="">' + ord.map(function (c) { var h = cardHtml(c, ctx); return c.id === 'faturar' && alto ? h.replace('<section ', '<section data-op-alto="" ') : h; }).join('') + '</div>'; });

  /* ---------- cliques e teclado ---------- */
  document.addEventListener('click', function (e) { var t = e.target, b; if (!t.closest) return;
    if ((b = t.closest('#conteudo [data-op-fatf]'))) { var o = b.getAttribute('data-op-fatf'); OP.fatF = OP.fatF === o ? '' : o; DashFin.redesenha(); var f = document.querySelector('#conteudo [data-op-fatf="' + o + '"]'); if (f) f.focus(); return; }
    if ((b = t.closest('#conteudo [data-op-fat]')) && !t.closest('a')) { opFatura(b.getAttribute('data-op-fat')); return; }
    if ((b = t.closest('#conteudo [data-df-card="semcat"] [data-op-sc]'))) { opScAbre(b.getAttribute('data-op-sc')); return; }
    if (!OP.sc || !t.closest('#op-sc')) return;
    if (t.id === 'op-sc' || t.closest('[data-op-sc-x]')) { opScSai(); return; }
    if ((b = t.closest('[data-op-sc]'))) { var k = b.getAttribute('data-op-sc'); if (k === OP.sc.k) { opScSai(); return; } OP.sc.k = OP.sc.volta = k; OP.sc.pag = 1; opScDesenha(false); var f2 = document.querySelector('#op-sc [data-op-sc="' + k + '"]'); if (f2) f2.focus(); return; }
    if ((b = t.closest('[data-op-sc-pag]'))) { if (b.disabled) return; OP.sc.pag = +b.getAttribute('data-op-sc-pag'); opScDesenha(false); var f3 = document.querySelector('#op-sc [data-op-sc-pag="' + OP.sc.pag + '"][aria-current]'); if (f3) f3.focus(); return; }
    if ((b = t.closest('[data-op-sc-salva]'))) { opScSalva(); return; }
    if ((b = t.closest('[data-op-sc-conta]'))) { e.preventDefault(); opScJanela(b.getAttribute('data-op-sc-conta')); return; }
    if ((b = t.closest('a[data-op-sc-sai]')) && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) { var hr = b.getAttribute('href'); e.preventDefault(); opScSai(function () { location.hash = hr; }); } });
  document.addEventListener('change', function (e) { var t = e.target; if (!OP.sc || !t.matches || !t.matches('#op-sc [data-op-sc-sel]')) return; var id = t.getAttribute('data-op-id'), c = t.getAttribute('data-op-sc-sel'), x = OP.sc.esc[id] = OP.sc.esc[id] || {};
    if (t.value) x[c] = t.value; else { delete x[c]; if (c === 'cen') { OP.sc.desf[id] = true; delete x.sug; } } /* voltar à primeira opção desfaz, e a sugestão não volta (feature:3616) */
    opScDesenha(false); var s = document.querySelector('#op-sc [data-op-sc-sel="' + c + '"][data-op-id="' + id + '"]'); if (s) s.focus(); });
  document.addEventListener('keydown', function (e) { var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('#conteudo [data-op-fat]')) { e.preventDefault(); opFatura(t.getAttribute('data-op-fat')); return; }
    if (e.key === 'Escape' && OP.sc && !document.querySelector('[data-op-desc]') && !(typeof ACX !== 'undefined' && ACX.aberta)) { e.preventDefault(); opScSai(); } }); /* com a janela da conta aberta por cima, o Esc não fecha o card */
  window.addEventListener('hashchange', function () { if (OP.sc && !/^#dashboard-financeira/.test(location.hash)) { var v = document.getElementById('op-sc'); if (v) v.remove(); OP.sc = null; } });

  /* «all:unset» tira o position:relative que o DS dá a todo controle (ds-correcoes.css:80-90, a área de toque de 24 px no ::after): as linhas e os blocos o repõem */
  (function () { if (document.getElementById('op-estilo')) return; var s = document.createElement('style'); s.id = 'op-estilo'; s.textContent = [
    '.df-pag .op-grade{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;align-items:stretch}',
    '@container dfpag (max-width:1150px){.df-pag .op-grade{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@container dfpag (max-width:780px){.df-pag .op-grade{grid-template-columns:minmax(0,1fr)!important}.df-pag .op-grade>[data-op-alto]{grid-row:auto}}',
    '.df-pag .op-grade>[data-op-alto]{grid-row:span 2}',
    '.op-ls{display:flex;flex-direction:column;gap:var(--md-sys-space-4);flex:1 1 auto;justify-content:space-between}',
    '.df-pag a.op-l,.op-l{all:unset;position:relative;box-sizing:border-box;display:flex;align-items:center;gap:var(--md-sys-space-12);min-height:48px;padding:var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-small);color:var(--texto-principal);text-decoration:none;cursor:pointer;font-size:var(--md-sys-typescale-body-medium-size)}',
    '.df-pag a.op-l:hover,.op-l:hover{background:var(--card-hover);text-decoration:none}.op-l:focus-visible{outline:2px solid var(--borda-foco);outline-offset:-2px}',
    '.op-l.op-zero{cursor:default;color:var(--texto-secundario)}.op-l.op-zero:hover{background:none}',
    '.op-m{flex:0 0 auto;width:4px;align-self:stretch;min-height:28px;border-radius:var(--md-sys-shape-corner-full);background:transparent}.op-m-risco{background:var(--status-vermelho)}.op-m-atencao{background:var(--status-amarelo)}',
    '.op-t{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}.op-t b{font-weight:600}.op-t small,.op-n small{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.op-n{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:0 0 auto;text-align:right}.op-n b{font-weight:600;white-space:nowrap}.op-risco{color:var(--risco-texto)}',
    '.op-seta{display:inline-flex;color:var(--texto-terciario)}.op-ck{display:inline-flex;margin-left:auto;color:var(--status-verde)}',
    '.op-tag{display:inline-flex;align-items:center;padding:2px var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-faixa);color:var(--texto-principal);font-size:var(--md-sys-typescale-label-small-size);font-weight:600;white-space:nowrap}',
    /* FIN-VISTO (08/12): a etiqueta de atenção fica na neutra, .op-tag; era amarelo sobre amarelo claro, 1,85:1 */
    '.op-tag-risco{background:var(--risco-fundo);color:var(--risco-texto)}',
    '.op-engr{color:var(--texto-terciario)}.op-engr:hover{color:var(--acao-primaria)}',
    '.op-bls{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:var(--md-sys-space-8)}',
    '.op-bl{all:unset;position:relative;box-sizing:border-box;display:flex;flex-direction:column;gap:2px;padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);cursor:pointer;min-width:0}',
    '.op-bl>span:not(.op-ck){font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}.op-bl b{font-weight:600;white-space:nowrap}.op-bl small{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.op-bl:hover{background:var(--card-hover)}.op-bl[aria-pressed=true]{border-color:var(--acao-primaria);background:var(--fundo-selecionado)}.op-bl:focus-visible{outline:2px solid var(--borda-foco)}',
    '.op-bl.op-zero{flex-direction:row;align-items:center;cursor:default;color:var(--texto-secundario)}.op-bl.op-zero:hover{background:none}.op-bl .op-ck{color:var(--status-verde)}',
    '.op-lt{margin:var(--md-sys-space-4) 0 0;font-size:var(--md-sys-typescale-label-small-size);font-weight:600;color:var(--texto-terciario)}',
    '.op-its{display:flex;flex-direction:column;max-height:360px;overflow:auto;flex:1 1 auto}',
    '.op-it{display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8);border-bottom:1px solid var(--borda-linha)}.op-it-ac{cursor:pointer}.op-it-ac:hover{background:var(--card-hover)}.op-it-ac:focus-visible{outline:2px solid var(--borda-foco);outline-offset:-2px}',
    '.op-it .op-n{flex-direction:column}.df-pag a.op-cod,.op-cod{color:var(--texto-link);font-weight:600;text-decoration:none;align-self:flex-start}.df-pag a.op-cod:hover,.op-cod:hover{text-decoration:underline}',
    '.op-ccs{display:flex;flex-direction:column;max-height:240px;overflow:auto;flex:1 1 auto}.op-cc{display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8);border-bottom:1px solid var(--borda-linha)}',
    '.op-cc>.ms{color:var(--texto-secundario)}.df-pag a.op-conc{margin-left:auto;display:inline-flex;align-items:center;gap:var(--md-sys-space-4);color:var(--texto-principal);text-decoration:none;white-space:nowrap}',
    '.op-rod{display:flex;align-items:center;gap:var(--md-sys-space-4);margin:0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.op-rod .ms{color:var(--status-verde)}',
    '.op-cfg{margin:0;padding:var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);display:flex;flex-direction:column;gap:var(--md-sys-space-8)}.op-cfg legend{padding:0 var(--md-sys-space-4);font-weight:600}',
    '.op-cfg label{display:inline-flex;align-items:center;gap:var(--md-sys-space-4)}.op-cfg input{accent-color:var(--acao-primaria)}.op-cfg-st{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8) var(--md-sys-space-16)}.op-cfg-err{margin:0;color:var(--risco-texto)}',
    '.op-sc-veu{position:fixed;inset:0;z-index:300;display:flex;align-items:flex-start;justify-content:center;padding:var(--md-sys-space-32) var(--md-sys-space-16);background:var(--veu)}',
    '.op-sc{box-sizing:border-box;width:min(1500px,100%);max-height:calc(100vh - 64px);display:flex;flex-direction:column;background:var(--fundo-superficie);border-radius:var(--md-sys-shape-corner-large);box-shadow:var(--sombra-2);color:var(--texto-principal);font-size:var(--md-sys-typescale-body-medium-size)}',
    '.op-sc-cab{display:grid;grid-template-columns:1fr auto;align-items:center;gap:var(--md-sys-space-4) var(--md-sys-space-12);padding:var(--md-sys-space-16) var(--md-sys-space-24) var(--md-sys-space-8)}.op-sc-cab h2{margin:0;font-size:var(--md-sys-typescale-title-medium-size);font-weight:600}.op-sc-cab .df-sub{grid-column:1/-1;margin:0}',
    '.op-sc-corpo{overflow:auto;padding:0 var(--md-sys-space-24) var(--md-sys-space-24);display:flex;flex-direction:column;gap:var(--md-sys-space-4)}',
    '.op-sc-lista{display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:0 0 var(--md-sys-space-12) var(--md-sys-space-8)}.op-sc-tab{min-height:372px;overflow-x:auto}',
    '.op-sc table{width:100%;border-collapse:collapse}.op-sc th{padding:var(--md-sys-space-8);text-align:left;font-size:var(--md-sys-typescale-label-small-size);font-weight:600;color:var(--texto-secundario);border-bottom:1px solid var(--borda-linha);white-space:nowrap}',
    '.op-sc td{padding:var(--md-sys-space-8);border-bottom:1px solid var(--borda-linha);vertical-align:middle}.op-sc td:nth-last-child(-n+4){white-space:nowrap}.op-sc td small{display:block;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}.op-sc td b{font-weight:600}',
    '.op-sc-rod{display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-8) var(--md-sys-space-16);font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.op-sc-rod a{color:var(--texto-link);text-decoration:none}',
    '.op-pgs{display:inline-flex;gap:var(--md-sys-space-4);margin-left:auto}.op-pg{min-width:32px;height:var(--altura-32);padding:0 var(--md-sys-space-8);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);background:none;font:inherit;color:var(--texto-principal);cursor:pointer}',
    '.op-pg[aria-current=page]{border-color:var(--acao-primaria);background:var(--fundo-selecionado);font-weight:600}.op-pg:disabled{color:var(--texto-desativado);cursor:default}.op-sc-salva{display:inline-flex;align-items:center;gap:var(--md-sys-space-4)}',
    '.op-sel{box-sizing:border-box;max-width:180px;height:var(--altura-32);padding:0 var(--md-sys-space-24) 0 var(--md-sys-space-8);border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-extra-small-increased);font:inherit;color:var(--texto-principal);background:var(--fundo-superficie);text-overflow:ellipsis}',
    '.op-sel-v{color:var(--texto-secundario)}.op-sug{display:block;margin-top:2px}.op-nw{white-space:nowrap}'
  ].join('\n'); document.head.appendChild(s); })();
  /* ===== fim financeiro-dashboard-operacional ===== */
  /* ===== financeiro-dashboard-indicadores ===== (FIN-8, AT-8872; D-72, D-78, D-79 e D-81 do PM do Financeiro; regra: regras/dashboard-financeira.feature)
     A aba Indicadores da Dashboard financeira (fase 3 de 3), pela API do núcleo (08h, window.DashFin): a grade de duas colunas na ordem fixa, com os rearranjos quando
     falta card (feature:4000-4053), os 8 cards (Inadimplência, Inadimplência do mês, Atraso médio de recebimento, Despesas por categoria, Receita recorrente de contratos,
     Maiores clientes, AuvoPay e O que mais pesa no caixa) e o «Mais opções › Exportar» da barra (D-81 item 4; feature:4760-4830).
     Números: dados.json (financeiro.contas e comercial.contratos), os repasses do AuvoPay (AP_REP, 08b) e a projeção da aba Caixa (dfcDados, 08h2), com o hoje do protótipo.
     O que o dado não tem fica no exemplo fixo DFI_EX, abaixo, com nomes fictícios: recebidos e pagos dos 5 meses antes do atual (os pagos fecham com o Fôlego do JSON),
     o que aguarda repasse no AuvoPay e o escopo de clientes do Gestor e do Usuário (o protótipo não tem dono por conta).
     Exemplos desta aba pelo endereço (#dashboard-financeira?aba=analise&exemplo=…): sem-auvopay, auvopay-sem-repasse, auvopay-falha, muitos-em-atraso, exportar-falha.
     Cor só no que sinaliza (atraso, falha, aumento de despesa); o roxo e o verde da produção ficam neutros (forma, D-44), como na aba Caixa. */
  var DFI = { vis: 'cat', c: { k: null, v: null }, banda: '', rz: 0, ros: [], cardHtml: null, cDesp: null, gera: 0 }, NB = ' ';
  var DFI_BB = 'Banco do Brasil · 12345-6', DFI_CD = 'Conta digital', DFI_CO = 'Condomínio Residencial Parque das Águas Claras Torre B';
  var DFI_EX = { /* exemplo: o que o dados.json não guarda */
    escopo: { 'Equipe Sul': ['Colégio Santa Inês', 'Padaria Bom Grão', 'Academia Corpo Forte', 'Mercado Central São José'], 'Equipe Oeste': ['Hospital São Lucas', 'Clínica Vida Sul'],
      'Equipe Norte': ['Restaurante Maré Alta', 'Escritório Nunes Advocacia'], 'Ana Silveira': ['Padaria Bom Grão'] },
    /* recebidos de maio a setembro: [vencimento, cliente, valor, dias entre o vencimento e o recebimento, parcela de contrato] */
    rec: [['2026-05-10', 'Hospital São Lucas', 9600, 12, 1], ['2026-05-10', 'Colégio Santa Inês', 800, 0, 1], ['2026-05-15', DFI_CO, 1150, 3, 1], ['2026-05-20', 'Lima ME', 180, 30, 1], ['2026-05-25', 'Escritório Nunes Advocacia', 1920, 0, 0],
      ['2026-06-10', 'Hospital São Lucas', 9600, 8, 1], ['2026-06-10', 'Colégio Santa Inês', 800, 0, 1], ['2026-06-12', 'Clínica Vida Sul', 1350, 0, 1], ['2026-06-15', DFI_CO, 1150, 5, 1], ['2026-06-20', 'Lima ME', 180, 20, 1], ['2026-06-22', 'Restaurante Maré Alta', 2400, 4, 0],
      ['2026-07-10', 'Hospital São Lucas', 9600, 15, 1], ['2026-07-10', 'Colégio Santa Inês', 800, 0, 1], ['2026-07-12', 'Clínica Vida Sul', 1350, 2, 1], ['2026-07-15', DFI_CO, 1150, 0, 1], ['2026-07-20', 'Academia Corpo Forte', 480, 10, 1],
      ['2026-08-10', 'Hospital São Lucas', 9600, 6, 1], ['2026-08-10', 'Colégio Santa Inês', 800, 0, 1], ['2026-08-12', 'Clínica Vida Sul', 1350, 0, 1], ['2026-08-15', DFI_CO, 1150, 4, 1], ['2026-08-20', 'Academia Corpo Forte', 480, 7, 1],
      ['2026-09-10', 'Hospital São Lucas', 9600, 9, 1], ['2026-09-10', 'Colégio Santa Inês', 800, 0, 1], ['2026-09-12', 'Clínica Vida Sul', 1350, 1, 1], ['2026-09-15', DFI_CO, 1150, 0, 1], ['2026-09-09', 'Lima ME', 89.9, 0, 0], ['2026-09-18', 'Mercado Central São José', 2750, 6, 0]],
    /* pagos de maio a setembro, pelo vencimento: [vencimento, categoria ('' = sem categoria), valor, centro de custo ('' = sem), conta bancária]; jul a set fecham com o «pagos» do Fôlego */
    pag: [['2026-05-05', 'Folha de pagamento', 1200, 'Administrativo', DFI_BB], ['2026-05-10', 'Aluguel e condomínio', 700, 'Administrativo', DFI_BB], ['2026-05-15', 'Deslocamento', 1020, 'Operação', DFI_BB], ['2026-05-20', 'Material', 480, 'Operação', DFI_BB],
      ['2026-06-05', 'Folha de pagamento', 1200, 'Administrativo', DFI_BB], ['2026-06-10', 'Aluguel e condomínio', 700, 'Administrativo', DFI_BB], ['2026-06-15', 'Deslocamento', 1095.5, 'Operação', DFI_BB], ['2026-06-20', 'Material', 630, 'Operação', DFI_BB], ['2026-06-25', 'Telefonia', 270, '', DFI_CD],
      ['2026-07-05', 'Folha de pagamento', 1200, 'Administrativo', DFI_BB], ['2026-07-10', 'Aluguel e condomínio', 700, 'Administrativo', DFI_BB], ['2026-07-15', 'Deslocamento', 1150.4, 'Operação', DFI_BB], ['2026-07-20', 'Material', 590, 'Operação', DFI_BB], ['2026-07-25', 'Telefonia', 270, '', DFI_CD],
      ['2026-08-05', 'Folha de pagamento', 1200, 'Administrativo', DFI_BB], ['2026-08-10', 'Aluguel e condomínio', 700, 'Administrativo', DFI_BB], ['2026-08-15', 'Deslocamento', 1210, 'Operação', DFI_BB], ['2026-08-20', 'Material', 750, 'Operação', DFI_BB], ['2026-08-25', 'Ferramentas', 260, '', DFI_CD],
      ['2026-09-05', 'Folha de pagamento', 1200, 'Administrativo', DFI_BB], ['2026-09-10', 'Aluguel e condomínio', 700, 'Administrativo', DFI_BB], ['2026-09-15', 'Deslocamento', 980.4, 'Operação', DFI_BB], ['2026-09-20', 'Material', 550.2, 'Operação', DFI_BB], ['2026-09-25', '', 254, '', DFI_CD]],
    /* «muitos-em-atraso»: mais contas a receber em aberto e vencidas: [vencimento, cliente, valor, descrição, código] */
    atr: [['2026-06-15', 'Lima ME', 180, 'Higienização semestral 2 splits · parcela 5/12', '1988'], ['2026-07-15', 'Lima ME', 180, 'Higienização semestral 2 splits · parcela 6/12', '2003'],
      ['2026-08-15', 'Lima ME', 180, 'Higienização semestral 2 splits · parcela 7/12', '2016'], ['2026-09-15', 'Lima ME', 180, 'Higienização semestral 2 splits · parcela 8/12', '2026'],
      ['2026-09-20', 'Mercado Central São José', 2750, 'Troca de compressor · câmara fria', '2031'], ['2026-05-10', 'Hotel Vista da Lagoa', 3400, 'Instalação 4 splits · parcela 2/2', '1962'],
      ['2026-09-28', 'Clínica Odonto Sorriso', 640, 'Manutenção corretiva', '2036'], ['2026-08-05', 'Roberto Alves', 450, '', '2012']],
    aguarda: { n: 2, v: 1438.75 }, aguardaFalha: { n: 4, v: 3583.75 }, falha: { v: 2145, n: 2 } };

  /* ---------- números e textos (milhar, número colado à unidade, «·» que não fica sozinho no fim da linha: AT-8841) ---------- */
  function dfiR2(n) { return Math.round(n * 100) / 100; }
  function dfiN(n) { return Number(n).toLocaleString('pt-BR'); }
  function dfiQ(n, um, varios) { return dfiN(n) + NB + (n === 1 ? um : varios); }
  function dfiDias(n) { return dfiQ(n, 'dia', 'dias'); }
  function dfiP1(x) { return (Math.round(x * 1000) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }
  function dfiM(ctx, n) { return '<span class="dfi-n">' + esc(ctx.R(n)) + '</span>'; }
  function dfiPt() { return NB + '· '; }
  function dfiVazio(tx, k) { return '<p class="dfi-vazio" data-dfi-vazio="' + k + '">' + esc(tx) + dfIco('check') + '</p>'; }
  function dfiSeta() { return '<span class="dfi-seta" aria-hidden="true">' + dfIco('chevron_right') + '</span>'; }
  function dfiVar(x) { if (x == null || !isFinite(x)) return ''; if (Math.abs(x) < 0.0005) return '<span class="dfc-var">igual</span>'; var up = x > 0;
    return '<span class="dfc-var' + (up ? ' dfc-neg' : '') + '">' + dfIco('arrow_downward', up ? 'transform:rotate(180deg)' : '') + esc(dfiP1(Math.abs(x))) + '</span>'; } /* subiu = vermelho; caiu fica neutro (o verde da produção é forma) */
  function dfiEx() { return (typeof DF !== 'undefined' && DF.ex) || ''; } /* o ?exemplo= que o núcleo guardou (pedido: ctx.exemplo na API) */
  function dfiIso(s, h) { var m; s = String(s || '').trim(); if (s === 'hoje') return h; if ((m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s))) return m[3] + '-' + m[2] + '-' + m[1]; if ((m = /^(\d{2})\/(\d{2})$/.exec(s))) return h.slice(0, 4) + '-' + m[2] + '-' + m[1]; return ''; }
  function dfiMes(a, m) { while (m < 1) { m += 12; a--; } while (m > 12) { m -= 12; a++; } var p = a + '-' + dfPad(m), n = DF_MESES[m - 1];
    return { a: a, m: m, ym: p, ini: p + '-01', fim: p + '-' + dfPad(dfUltimo(a, m)), nome: n, curto: n.slice(0, 3), tip: n.charAt(0).toUpperCase() + n.slice(1, 3) + '/' + String(a).slice(2) }; }
  /* os dois indicadores do mês usam o mês da barra ou, no Período, o mês em que ele termina (feature:4228-4238) */
  function dfiMesSel(ctx) { var P = ctx.periodo || {}, iso = P.modo === 'periodo' ? P.ate : P.de || ctx.hoje; return dfiMes(+iso.slice(0, 4), +iso.slice(5, 7)); }
  function dfiSufixo(ctx) { return ctx.periodo && ctx.periodo.modo === 'periodo' ? dfiPt() + 'mês em que o período termina' : ''; }
  /* o intervalo da barra e o anterior (mês anterior inteiro; no Período, os mesmos dias terminando na véspera do início: feature:4407-4418) */
  function dfiPer(ctx) { var P = ctx.periodo || {};
    if (P.modo === 'periodo') { var n = dfDif(P.de, P.ate) + 1, a2 = pgDias(P.de, -1), d2 = pgDias(a2, -(n - 1));
      return { de: P.de, ate: P.ate, mes: false, txt: 'no período', rot: dfBR(P.de) + ' a ' + dfBR(P.ate), ant: { de: d2, ate: a2, txt: 'no período anterior', vs: 'vs. anterior', vsSub: 'vs. período anterior', dica: 'De ' + dfBR(d2) + ' a ' + dfBR(a2) } }; }
    var M = dfiMes(P.ano, P.mes), Mp = dfiMes(P.ano, P.mes - 1);
    return { de: M.ini, ate: M.fim, mes: true, M: M, txt: 'no mês', rot: M.nome + '/' + M.a, ant: { de: Mp.ini, ate: Mp.fim, txt: 'em ' + Mp.nome, vs: 'vs. ' + Mp.nome, vsSub: 'vs. ' + Mp.nome, dica: 'Em ' + Mp.nome } }; }

  /* ---------- os lançamentos que a aba lê: contas do dados.json + o exemplo, com escopo, conta bancária e centro de custo (feature:4191-4213) ---------- */
  function dfiCentros(d) { if (d.centroCusto) return [{ c: d.centroCusto, p: 1 }]; if (d.rateio && d.rateio.length) return d.rateio.map(function (r) { return { c: r.c, p: (+r.p || 0) / 100 }; });
    var C = ((((DFX.FILJ || {})['fluxo-de-caixa'] || {}).f) || {})['Centro de custo'] || {}, k = 'conta:' + d.id; /* o centro que o filtro da lista de Contas usa (telas/filtros.json) */
    return Object.keys(C).filter(function (c) { return (C[c] || []).indexOf(k) >= 0; }).slice(0, 1).map(function (c) { return { c: c, p: 1 }; }); }
  function dfiEscopo(P) { var E2 = DFI_EX.escopo, l = []; if (P.tipo === 'Usuário') return E2[P.nome] || []; (P.equipes || []).forEach(function (e) { l = l.concat(E2[e] || []); }); return l; }
  function dfiLanc(ctx) { var F = ctx.filtros, P = ctx.perfil, ex = dfiEx(), h = ctx.hoje, k = JSON.stringify([F.conta, F.centro, P.tipo, P.nome, P.equipes || [], ctx.restrito, ex, h]);
    if (DFI.c.k === k && DFI.c.v) return DFI.c.v; var L = [];
    fxContas().forEach(function (d) { if (d.lado !== 'receber' && d.lado !== 'pagar') return; var q = fxQuitada(d), v = fxValor(d), pg = q ? dfiIso(((d.cels || [])[0] || {}).v, h) : '', par = q ? 0 : d.lado === 'receber' ? +d.recebido || 0 : +d.pago || 0, venc = fpgVenc(d) || pg;
      if (!venc || !(v > 0)) return; /* conta já quitada: o dado não guarda o vencimento, vale a data do pagamento */
      var vc = fxVinc(d), bx = q ? [{ d: pg || venc, v: v }] : par > 0 ? (d.lado === 'receber' ? fxRecs(d).map(function (r) { return { d: dfiIso(r.data, h) || h, v: +r.v || 0 }; }) : [{ d: h, v: par }]) : [];
      L.push({ k: 'conta:' + d.id, lado: d.lado, cli: String(d.cli || '').trim(), cod: String(d.codigo || ''), desc: d.titulo || '', v: v, ab: q ? 0 : dfiR2(Math.max(0, v - par)), venc: venc, bx: bx, cat: fxCategoria(d), ctr: dfiCentros(d), cb: fxContaBanc(d), ctt: vc && vc.tipo === 'contrato' ? vc.cod : '' }); });
    DFI_EX.rec.forEach(function (r) { var pg = pgDias(r[0], r[3]); if (pg > h) return; L.push({ k: '', ex: 1, lado: 'receber', cli: r[1], cod: '', desc: '', v: r[2], ab: 0, venc: r[0], bx: [{ d: pg, v: r[2] }], cat: r[4] ? 'Contratos' : 'Serviços', ctr: [{ c: 'Operação', p: 1 }], cb: DFI_BB, ctt: r[4] ? 'exemplo' : '' }); });
    DFI_EX.pag.forEach(function (r) { L.push({ k: '', ex: 1, lado: 'pagar', cli: '', cod: '', desc: '', v: r[2], ab: 0, venc: r[0], bx: [{ d: r[0], v: r[2] }], cat: r[1], ctr: r[3] ? [{ c: r[3], p: 1 }] : [], cb: r[4], ctt: '' }); });
    if (ex === 'muitos-em-atraso') DFI_EX.atr.forEach(function (r) { L.push({ k: '', ex: 1, lado: 'receber', cli: r[1], cod: r[4], desc: r[3], v: r[2], ab: r[2], venc: r[0], bx: [], cat: 'Contratos', ctr: [{ c: 'Operação', p: 1 }], cb: DFI_BB, ctt: '' }); });
    if (ctx.restrito) { var cl = dfiEscopo(P); L = L.filter(function (l) { return l.lado !== 'receber' || cl.indexOf(l.cli) >= 0; }); } /* Gestor e Usuário: só as contas a receber do escopo; sem escopo, nenhuma */
    if (F.conta) L = L.filter(function (l) { return l.cb === F.conta; });
    if (F.centro) L = L.map(function (l) { var p = l.ctr.reduce(function (s, c) { return s + (c.c === F.centro ? c.p : 0); }, 0); if (!p) return null; if (p === 1) return l; /* rateio: só a parte do centro */
      var o = {}, x; for (x in l) o[x] = l[x]; o.v = dfiR2(l.v * p); o.ab = dfiR2(l.ab * p); o.bx = l.bx.map(function (b) { return { d: b.d, v: dfiR2(b.v * p) }; }); return o; }).filter(Boolean);
    DFI.c.k = k; DFI.c.v = L; Promise.resolve().then(function () { DFI.c.k = null; DFI.c.v = null; }); return L; }
  /* atalho para Contas a receber ou a pagar: o lado e as contas do número (?so=, «Da Dashboard financeira»); número só de exemplo abre a lista sem recorte */
  function dfiLista(lado, ls, rot) { var ks = []; ls.forEach(function (l) { if (l.k && ks.indexOf(l.k) < 0) ks.push(l.k); });
    if (ks.length) return dfcLista(lado, ks, rot); return 'fluxo-de-caixa?ind=a-' + lado + (ls.some(function (l) { return l.ex; }) ? '' : '&so=nenhuma&rot=' + encodeURIComponent(rot) + DF_DE); }
  function dfiCols(cols, ctx, rot) { var mx = Math.max.apply(null, cols.map(function (c) { return Math.abs(c.v || 0); }).concat([0])); /* colunas como as da aba Caixa (dfc-*): a coluna inteira é a área do clique e da dica */
    return '<div class="dfc-cols dfi-cols" role="list" aria-label="' + esc(rot) + '">' + cols.map(function (c) { var p = mx && c.v ? Math.max(3, Math.round(Math.abs(c.v) / mx * 100)) : 0;
      var mi = '<span class="dfc-colb"><i style="height:' + p + '%"' + (c.cls ? ' class="' + c.cls + '"' : '') + '></i></span><span class="dfc-colr">' + esc(c.rot) + '</span>', at = ' class="dfc-col" data-dfc-tip="' + esc(c.tip) + '" data-dfc-tipv="' + esc(c.tipv) + '" aria-label="' + esc(c.tip + ': ' + c.tipv) + '"';
      return '<span role="listitem" class="dfc-colw">' + (c.href ? ctx.vai(c.href, mi, at) : '<span' + at + ' tabindex="0" data-dfi-semlink="">' + mi + '</span>') + '</span>'; }).join('') + '</div>'; }

  /* ---------- grade (feature:4000-4053): bloco 1 (Inadimplência e os dois do mês), os médios e O que mais pesa no caixa; abaixo de 1200 px, um por linha ---------- */
  function dfiBanda() { var w = window.innerWidth; return w < 1200 ? 'u' : w < 1500 ? 'n' : w < 1800 ? 'm' : 'w'; }
  DashFin.grade('analise', function (cards, ctx, cardHtml) { var by = {}, band = dfiBanda(), h = '', M1 = 'minmax(0,1fr)', M2 = 'minmax(0,1fr) minmax(0,1fr)'; DFI.cardHtml = cardHtml; DFI.banda = band;
    cards.forEach(function (c) { by[c.id] = c; }); DFI.cDesp = by.despesas || null;
    var H = function (c) { return cardHtml(c, ctx); }, lin = function (col, its, k) { return '<div data-r122-painel="" class="df-fileira dfi-lin" data-dfi-lin="' + k + '" style="grid-template-columns:' + col + '">' + its.join('') + '</div>'; };
    var pilha = function (its) { return '<div data-r122-painel="" class="dfi-pilha" style="grid-template-columns:minmax(0,1fr)">' + its.join('') + '</div>'; };
    if (band === 'u') return ['inadimplencia', 'inadmes', 'atraso', 'despesas', 'recorrente', 'clientes', 'auvopay', 'pesa'].filter(function (id) { return by[id]; }).map(function (id) { return lin(M1, [H(by[id])], id); }).join('');
    var lista = by.inadimplencia, ind = ['inadmes', 'atraso'].filter(function (id) { return by[id]; }).map(function (id) { return by[id]; }), med = ['despesas', 'recorrente', 'clientes', 'auvopay'].filter(function (id) { return by[id]; }).map(function (id) { return by[id]; }), pesa = by.pesa, junto = false;
    if (lista) { if (ind.length === 2) h += lin(M2, [H(lista), pilha(ind.map(H))], 'b1');
      else if (ind.length === 1 && med.length) h += lin(M2, [H(lista), pilha([H(ind[0]), H(med.shift())])], 'b1');
      else if (ind.length === 1) h += lin(M1, [H(lista)], 'b1') + lin(M1, [H(ind[0])], 'b1i');
      else h += lin(M1, [H(lista)], 'b1'); }
    else if (ind.length === 2) h += lin(M2, ind.map(H), 'b1'); else if (ind.length === 1) h += lin(M1, [H(ind[0])], 'b1');
    var n = med.length;
    if (n === 4) h += lin(M2, [H(med[0]), H(med[1])], 'm1') + lin(M2, [H(med[2]), H(med[3])], 'm2');
    else if (n === 3) { if (band === 'w') h += lin('repeat(3,minmax(0,1fr))', med.map(H), 'm1'); else { h += lin(M2, [H(med[0]), H(med[1])], 'm1'); if (pesa && band === 'm') { h += lin(M2, [H(med[2]), H(pesa)], 'm2'); junto = true; } else h += lin(M1, [H(med[2])], 'm2'); } }
    else if (n === 2) h += lin(M2, med.map(H), 'm1');
    else if (n === 1) { if (pesa && band !== 'n') { h += lin(M2, [H(med[0]), H(pesa)], 'm1'); junto = true; } else h += lin(M1, [H(med[0])], 'm1'); }
    if (pesa && !junto) h += lin(M1, [H(pesa)], 'pesa');
    return h; });
  window.addEventListener('resize', function () { clearTimeout(DFI.rz); DFI.rz = setTimeout(function () { if (!dfNaTela()) return; var e = DashFin.estado();
    if (e.aba === 'analise' && e.estado === 'pronto' && DFI.banda && DFI.banda !== dfiBanda()) DashFin.redesenha(); }, 150); }); /* redesenha ao passar de uma faixa de largura para outra */

  /* ---------- Inadimplência (US-17, feature:4055-4226): retrato de hoje; faixas pela idade do atraso; 5 clientes; «Ver contas» com o quadro de resumo ---------- */
  var DFI_FX = [['Até 30 dias', 1, 30], ['De 31 a 60 dias', 31, 60], ['De 61 a 90 dias', 61, 90], ['Mais de 90 dias', 91, 1e9]];
  function dfiInad(ctx) { var h = ctx.hoje, A = dfiLanc(ctx).filter(function (l) { return l.lado === 'receber' && l.ab > 0 && l.venc < h; }), por = {}, cl = [], tot = 0;
    A.forEach(function (l) { l.dias = dfDif(l.venc, h); tot += l.ab; var c = por[l.cli]; if (!c) { c = por[l.cli] = { nome: l.cli, v: 0, n: 0, dias: 0, ls: [] }; cl.push(c); } c.v = dfiR2(c.v + l.ab); c.n++; c.dias = Math.max(c.dias, l.dias); c.ls.push(l); });
    cl.sort(function (a, b) { return b.v - a.v || dfCmp(a.nome, b.nome); });
    return { A: A, tot: dfiR2(tot), cl: cl, fx: DFI_FX.map(function (f) { var ls = A.filter(function (l) { return l.dias >= f[1] && l.dias <= f[2]; }); return { rot: f[0], ls: ls, v: dfiR2(ls.reduce(function (s, l) { return s + l.ab; }, 0)) }; }) }; }
  function dfiEquipe(ctx) { var P = ctx.perfil, e = P.tipo === 'Gestor' && (P.equipes || [])[0]; return e ? dfiPt() + esc(e.charAt(0).toLowerCase() + e.slice(1)) : ''; } /* como a produção: só a primeira equipe */
  function dfiPodeCad(ctx) { return ctx.pode('criarCliente') || /^(Financeiro|Auvo Chat)$/.test(ctx.perfil.tipo); }
  function dfiCliId(nome) { var c = (pega(DFX.D, 'comercial.clientes') || []).filter(function (x) { return (x.nome || x.titulo) === nome; })[0]; return c ? c.id : ''; }
  DashFin.registra({ id: 'inadimplencia',
    dica: function () { return 'As faixas agrupam o valor em atraso pelo tempo de vencimento. Abaixo, os clientes com maior valor vencido, com os dias de atraso contados do vencimento mais antigo. Passar o mouse em "Ver contas" exibe o resumo; clicar abre Contas a receber filtrada pelo cliente. O nome abre o cadastro do cliente.'; },
    sub: function (ctx) { var I = dfiInad(ctx), n = I.cl.length;
      return '<span class="df-sub" data-dfi="inad-sub">' + (n ? '<b>' + dfiM(ctx, I.tot) + '</b> em atraso hoje, de ' + dfiQ(n, 'cliente', 'clientes') + (n > 5 ? dfiPt() + 'os 5 maiores abaixo' : '') : 'Nenhum cliente em atraso') + dfiEquipe(ctx) + '</span>'; },
    corpo: function (ctx) { var I = dfiInad(ctx); if (!I.cl.length) return dfiVazio('Nenhum cliente com conta em atraso', 'inadimplencia');
      var fx = '<div class="dfi-fxs" role="list" aria-label="Valor em atraso por tempo de vencimento">' + I.fx.map(function (f, i) { var n = f.ls.length;
        var mi = '<span class="dfi-fx-r">' + f.rot + '</span><b class="dfi-fx-v' + (i === 3 && f.v > 0 ? ' dfc-neg' : '') + '">' + esc(ctx.R(f.v)) + '</b><span class="dfi-fx-a">' + (n ? dfiP1(I.tot ? f.v / I.tot : 0) + ' do atraso' + dfiPt() + dfiQ(n, 'conta', 'contas') : 'nenhuma conta') + '</span>';
        return '<span role="listitem" class="dfi-fxw">' + (n ? ctx.vai(dfiLista('receber', f.ls, 'Em atraso, ' + f.rot.toLowerCase()), mi, ' class="dfi-fx" data-dfi-fx="' + i + '"') : '<span class="dfi-fx" data-dfi-fx="' + i + '">' + mi + '</span>') + '</span>'; }).join('') + '</div>';
      var pc = dfiPodeCad(ctx);
      return fx + '<table class="dfi-tab" data-dfi="inad-tab"><thead><tr><th scope="col">Cliente</th><th scope="col">Atraso</th><th scope="col" class="dfi-dir">Em atraso</th><th scope="col"><span class="dfi-sl">Contas</span></th></tr></thead><tbody>' +
        I.cl.slice(0, 5).map(function (c) { var id = pc && dfiCliId(c.nome), nm = id ? ctx.vai('detalhe/cliente/' + id, esc(c.nome), ' class="dfi-nm" title="Abrir cadastro do cliente"') : '<span class="dfi-nm">' + esc(c.nome) + '</span>';
          return '<tr data-dfi-cli="' + esc(c.nome) + '"><td><span class="dfi-cli">' + nm + '<small>' + dfiQ(c.n, 'conta em atraso', 'contas em atraso') + '</small></span></td><td><span class="dfc-selo dfc-selo-neg">' + dfiDias(c.dias) + '</span></td><td class="dfi-dir">' + dfiM(ctx, c.v) + '</td>' +
            '<td class="dfi-dir">' + ctx.vai(dfiLista('receber', c.ls, 'Em atraso · ' + c.nome), 'Ver contas', ' data-df-res="inadimplencia:' + esc(c.nome) + '"') + '</td></tr>'; }).join('') + '</tbody></table>'; } });
  /* quadro de resumo do «Ver contas» (o mesmo quadro da Operacional, DashFin.resumo): só informa */
  if (DashFin.resumo) DashFin.resumo('inadimplencia', function (nome, ctx) { var c = dfiInad(ctx).cl.filter(function (x) { return x.nome === nome; })[0]; if (!c) return '';
    var ls = c.ls.slice().sort(function (a, b) { return b.ab - a.ab || (a.venc < b.venc ? -1 : a.venc > b.venc ? 1 : 0); }).slice(0, 3);
    return '<b class="ds-trico-tit">Contas em atraso de ' + esc(nome) + '</b><div class="dfi-res-n"><span><small>Contas</small><b>' + dfiN(c.n) + '</b></span><span><small>Total</small><b>' + dfiM(ctx, c.v) + '</b></span><span><small>Mais antiga</small><b>há ' + dfiDias(c.dias) + '</b></span></div>' +
      '<p class="dfi-res-s">' + (c.n > 3 ? 'Os 3 de maior valor' : 'Por valor') + '</p><ul class="dfi-res-l">' + ls.map(function (l) { return '<li><span><b>' + esc(l.desc || l.cli) + '</b><small>' + (l.cod ? '#' + esc(l.cod) + dfiPt() : '') + 'venceu há ' + dfiDias(l.dias) + '</small></span>' + dfiM(ctx, l.ab) + '</li>'; }).join('') + '</ul>' +
      '<p class="dfi-res-r">Clique para abrir em Contas a receber, já filtrado</p>'; });

  /* ---------- Inadimplência do mês e Atraso médio de recebimento (US-18, feature:4228-4378): formato compacto, texto à esquerda e colunas dos 6 meses à direita ---------- */
  function dfiInMes(ctx, M) { var h = ctx.hoje, R = dfiLanc(ctx).filter(function (l) { return l.lado === 'receber' && l.venc.slice(0, 7) === M.ym; }), ab = R.filter(function (l) { return l.ab > 0 && l.venc < h; });
    return { ls: ab, v: dfiR2(ab.reduce(function (s, l) { return s + l.ab; }, 0)), venc: dfiR2(R.reduce(function (s, l) { return s + l.v; }, 0)) }; }
  DashFin.registra({ id: 'inadmes', titulo: function (ctx) { return 'Inadimplência em ' + dfiMesSel(ctx).nome; },
    dica: function () { return 'Contas a receber vencidas no mês e ainda em aberto hoje. As colunas mostram o saldo em aberto dos 6 meses até o mês escolhido (os mais antigos tiveram mais tempo de cobrança e não se comparam direto com o mês atual). Clicar em uma coluna abre Contas a receber com as contas em atraso do mês.'; },
    corpo: function (ctx) { var M = dfiMesSel(ctx), X = dfiInMes(ctx, M), n = X.ls.length, h = ctx.hoje;
      var sub = !X.v ? 'Nada em aberto do que venceu no mês' : X.venc > 0 ? dfiP1(X.v / X.venc) + ' dos vencimentos do mês' + dfiPt() + dfiQ(n, 'conta', 'contas') : dfiQ(n, 'conta', 'contas');
      var cols = [5, 4, 3, 2, 1, 0].map(function (k) { var Mk = dfiMes(M.a, M.m - k), Y = k ? dfiInMes(ctx, Mk) : X, dia1 = Mk.ym === h.slice(0, 7) && h.slice(8, 10) === '01'; /* no dia 1 a coluna do mês corrente fica sem clique */
        return { v: Y.v, rot: Mk.curto, tip: Mk.tip, tipv: ctx.R(Y.v), cls: k ? 'dfi-cl-r' : 'dfc-neg', href: dia1 ? '' : dfiLista('receber', Y.ls, 'Vencidas em ' + Mk.nome + '/' + Mk.a + ' e em aberto') }; });
      return '<div class="dfi-cmp"><div class="dfi-cmp-t"><p class="dfc-v' + (X.v > 0 ? ' dfc-neg' : '') + '" data-dfi="inadmes-v">' + esc(ctx.R(X.v)) + '</p><span class="df-sub" data-dfi="inadmes-sub">' + sub + dfiSufixo(ctx) + '</span>' +
        '<span class="df-sub">Colunas: quanto continua em aberto do que venceu em cada mês</span></div>' + dfiCols(cols, ctx, 'Inadimplência dos 6 meses até ' + M.nome) + '</div>'; } });
  /* atraso médio ponderado pelo valor; cada baixa entra com a própria data; recebido antes ou no vencimento conta zero dias (feature:4308-4321) */
  function dfiAtrMed(ctx, M) { var h = ctx.hoje, s = 0, sv = 0, ok = 0, ls = [], ex = 0;
    dfiLanc(ctx).forEach(function (l) { if (l.lado !== 'receber') return; var tem = 0;
      l.bx.forEach(function (b) { if (b.d.slice(0, 7) !== M.ym || b.d > h || !(b.v > 0)) return; var d = Math.max(0, dfDif(l.venc, b.d)); s += d * b.v; sv += b.v; if (!d) ok += b.v; tem = 1; });
      if (tem) { if (l.k) ls.push(l); else ex = 1; } });
    return { d: sv > 0 ? Math.round(s / sv) : null, ok: sv > 0 ? ok / sv : 0, ls: ls, ex: ex }; }
  DashFin.registra({ id: 'atraso',
    dica: function () { return 'Média de dias entre o vencimento e o recebimento das contas recebidas no mês, ponderada pelo valor, com o percentual recebido até o vencimento. As colunas mostram os 6 meses até o mês escolhido; clicar em uma coluna abre Contas a receber com o recebido no mês.'; },
    corpo: function (ctx) { var M = dfiMesSel(ctx), A = dfiAtrMed(ctx, M), Mp = dfiMes(M.a, M.m - 1), B = dfiAtrMed(ctx, Mp), vr = '';
      if (A.d != null && B.d != null) { var x = A.d - B.d, up = x > 0; vr = !x ? '<span class="dfc-var" data-dfi="atraso-var">igual a ' + Mp.nome + '</span>'
        : '<span class="dfc-var' + (up ? ' dfc-neg' : '') + '" data-dfi="atraso-var">' + dfIco('arrow_downward', up ? 'transform:rotate(180deg)' : '') + (up ? '+' : '−') + dfiDias(Math.abs(x)) + ' vs. ' + Mp.nome + '</span>'; }
      var cols = [5, 4, 3, 2, 1, 0].map(function (k) { var Mk = dfiMes(M.a, M.m - k), Y = k ? dfiAtrMed(ctx, Mk) : A, rot = 'Recebidas em ' + Mk.nome + '/' + Mk.a;
        return { v: Y.d || 0, rot: Mk.curto, tip: Mk.tip, tipv: Y.d == null ? '—' : dfiDias(Y.d), cls: k ? '' : 'dfc-hoje', href: Y.ls.length ? dfiLista('receber', Y.ls, rot) : 'fluxo-de-caixa?ind=a-receber' + (Y.ex ? '' : '&so=nenhuma&rot=' + encodeURIComponent(rot) + DF_DE) }; });
      return '<div class="dfi-cmp"><div class="dfi-cmp-t"><p class="dfc-v" data-dfi="atraso-v">' + (A.d == null ? '—' : dfiDias(A.d)) + '</p><span class="df-sub" data-dfi="atraso-sub">' +
        (A.d == null ? 'Nenhum recebimento no mês' : '<b>' + Math.round(A.ok * 100) + '%</b> do recebido em ' + M.nome + ' entrou até o vencimento') + dfiSufixo(ctx) + '</span>' + vr + '</div>' + dfiCols(cols, ctx, 'Atraso médio dos 6 meses até ' + M.nome) + '</div>'; } });

  /* ---------- Despesas por categoria ou centro de custo (US-19, feature:4380-4524): vencimento no intervalo, pagas ou em aberto, 5 maiores + Outras + Sem ---------- */
  function dfiVisDesp(ctx) { return ctx.filtros.centro ? 'cat' : DFI.vis; }
  function dfiDesp(ctx, vis) { var T = dfiPer(ctx), L = dfiLanc(ctx).filter(function (l) { return l.lado === 'pagar'; });
    var soma = function (de, ate) { var g = {}, ls = {}, t = 0; L.forEach(function (l) { if (l.venc < de || l.venc > ate) return; t += l.v;
      (vis === 'ctr' ? (l.ctr.length ? l.ctr.map(function (c) { return [c.c, c.p]; }) : [['', 1]]) : [[l.cat || '', 1]]).forEach(function (p) { g[p[0]] = (g[p[0]] || 0) + l.v * p[1]; (ls[p[0]] = ls[p[0]] || []).push(l); }); });
      return { g: g, ls: ls, t: dfiR2(t) }; };
    var A = soma(T.de, T.ate), B = soma(T.ant.de, T.ant.ate), nomes = Object.keys(A.g).filter(function (k) { return k && A.g[k] > 0.004; }).sort(function (a, b) { return A.g[b] - A.g[a] || dfCmp(a, b); });
    var top = nomes.slice(0, 5), resto = nomes.slice(5), linhas = top.map(function (k) { return { nome: k, v: dfiR2(A.g[k]), p: dfiR2(B.g[k] || 0), ls: A.ls[k] }; });
    if (resto.length) { var pt = top.reduce(function (s, k) { return s + (B.g[k] || 0); }, 0);
      linhas.push({ nome: vis === 'ctr' ? 'Outros (' + dfiQ(resto.length, 'centro', 'centros') + ')' : 'Outras (' + dfiQ(resto.length, 'categoria', 'categorias') + ')', v: dfiR2(resto.reduce(function (s, k) { return s + A.g[k]; }, 0)),
        p: dfiR2(Math.max(0, B.t - pt - (B.g[''] || 0))), ls: [].concat.apply([], resto.map(function (k) { return A.ls[k]; })), outras: 1 }); }
    if ((A.g[''] || 0) > 0.004) linhas.push({ nome: vis === 'ctr' ? 'Sem centro de custo' : 'Sem categoria', v: dfiR2(A.g['']), p: dfiR2(B.g[''] || 0), ls: A.ls[''], sem: 1 });
    return { T: T, t: A.t, tp: B.t, linhas: linhas }; }
  var DFI_ROXO = ['var(--acao-primaria)', 'color-mix(in srgb,var(--acao-primaria) 78%,var(--fundo-superficie))', 'color-mix(in srgb,var(--acao-primaria) 58%,var(--fundo-superficie))', 'color-mix(in srgb,var(--acao-primaria) 42%,var(--fundo-superficie))', 'color-mix(in srgb,var(--acao-primaria) 28%,var(--fundo-superficie))'];
  DashFin.registra({ id: 'despesas', titulo: function (ctx) { return dfiVisDesp(ctx) === 'ctr' ? 'Despesas por centro de custo' : 'Despesas por categoria'; },
    dica: function (ctx) { var p = dfiPer(ctx).mes ? 'no mês' : 'no período';
      return dfiVisDesp(ctx) === 'ctr' ? 'Contas a pagar pagas e em aberto com vencimento ' + p + ', agrupadas por centro de custo. Valores com rateio são divididos proporcionalmente; lançamentos sem definição aparecem em "Sem centro de custo".'
        : 'Contas a pagar pagas e em aberto com vencimento ' + p + ', agrupadas por categoria. Exibe as 5 maiores e agrupa o restante em Outras; contas sem categoria aparecem em "Sem categoria".'; },
    cab: function (ctx) { if (ctx.filtros.centro) return ''; /* com centro de custo no filtro, só a visão por categoria */
      return '<span class="ds-seg dfi-seg" role="radiogroup" aria-label="Agrupar as despesas por">' + [['cat', 'Categoria'], ['ctr', 'Centro de custo']].map(function (o) { var s = DFI.vis === o[0];
        return '<button type="button" role="radio" aria-checked="' + s + '" tabindex="' + (s ? 0 : -1) + '" data-dfi-vis="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span>'; },
    sub: function (ctx) { var X = dfiDesp(ctx, dfiVisDesp(ctx)), T = X.T; if (!X.linhas.length) return '';
      return '<span class="df-sub" data-dfi="desp-sub"><b>' + dfiM(ctx, X.t) + '</b> em contas a pagar com vencimento ' + (T.mes ? 'em ' + T.M.nome : 'no período') + ', pagas ou em aberto' +
        (X.tp > 0 ? dfiPt() + '<span data-df-dica="' + esc(T.ant.dica + ': ' + ctx.R(X.tp)) + '">' + dfiVar((X.t - X.tp) / X.tp) + ' ' + T.ant.vsSub + '</span>' : '') + '</span>'; },
    corpo: function (ctx) { var vis = dfiVisDesp(ctx), X = dfiDesp(ctx, vis), T = X.T; if (!X.linhas.length) { DFI.ros = []; return dfiVazio('Nenhuma conta a pagar no período', 'despesas'); }
      var acc = 0, segs = [], li = X.linhas.map(function (l, i) { var cor = l.sem ? 'var(--borda-campo)' : l.outras ? 'var(--texto-terciario)' : DFI_ROXO[i], hr = dfiLista('pagar', l.ls, l.nome + ' · ' + T.rot), a = acc;
        if (l.outras && hr.length > 6000) hr = ''; /* link grande demais: linha e fatia sem link (feature:4497) */
        acc += X.t ? l.v / X.t * 100 : 0; segs.push({ a: a, b: i === X.linhas.length - 1 ? 100 : acc, n: l.nome, v: ctx.R(l.v), h: hr, cor: cor });
        var vr = l.p > 0 ? '<span data-df-dica="' + esc(T.ant.dica + ': ' + ctx.R(l.p)) + '">' + dfiVar((l.v - l.p) / l.p) + '</span>' : '';
        var mi = '<i class="dfi-dot" style="background:' + cor + '"></i><span class="dfi-dl-n" title="' + esc(l.nome) + '">' + esc(l.nome) + '</span><span class="dfi-dir">' + dfiP1(X.t ? l.v / X.t : 0) + '</span><span class="dfi-dir">' + vr + '</span><b class="dfi-dir dfi-n">' + esc(ctx.R(l.v)) + '</b>';
        return '<li>' + (hr ? ctx.vai(hr, mi, ' class="dfi-dl-l" data-dfi-desp="' + i + '"') : '<span class="dfi-dl-l" data-dfi-desp="' + i + '">' + mi + '</span>') + '</li>'; });
      DFI.ros = segs;
      var ros = '<div class="dfi-ros" data-dfi="rosca"><span class="dfi-ros-a" role="img" data-df-ponto="" aria-label="' + esc('Despesas: ' + X.linhas.map(function (l) { return l.nome + ' ' + dfiP1(X.t ? l.v / X.t : 0); }).join(', ')) + '" style="background:conic-gradient(' +
        segs.map(function (s) { return s.cor + ' ' + s.a.toFixed(2) + '% ' + s.b.toFixed(2) + '%'; }).join(',') + ')"></span><span class="dfi-ros-c" aria-hidden="true"><span data-dfi-rc-r="" data-t="' + (T.mes ? 'Total no mês' : 'Total no período') + '">' + (T.mes ? 'Total no mês' : 'Total no período') + '</span>' +
        '<b data-dfi-rc-v="" class="' + dfiTam(ctx.R(X.t)) + '" data-t="' + esc(ctx.R(X.t)) + '">' + esc(ctx.R(X.t)) + '</b></span></div>';
      return '<div class="dfi-dsp">' + ros + '<div class="dfi-dl"><div class="dfi-dl-h" aria-hidden="true"><span></span><span></span><span class="dfi-dir">Do total</span><span class="dfi-dir">' + T.ant.vs + '</span><span class="dfi-dir">Valor</span></div><ul>' + li.join('') + '</ul></div></div>'; } });
  /* a rosca: o centro mostra o nome e o valor da fatia sob o mouse; a fatia leva ao mesmo lugar da linha (não há dica flutuante) */
  function dfiRosSeg(el, e) { var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy), R = r.width / 2;
    if (d > R || d < R * 0.68) return null; var p = ((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360) / 3.6; return DFI.ros.filter(function (s) { return p >= s.a && p < s.b; })[0] || null; }
  function dfiRosCentro(el, s) { var c = el.parentNode.querySelector('.dfi-ros-c'); if (!c) return; var r = c.querySelector('[data-dfi-rc-r]'), v = c.querySelector('[data-dfi-rc-v]');
    r.textContent = s ? s.n : r.getAttribute('data-t'); v.textContent = s ? s.v : v.getAttribute('data-t'); v.className = dfiTam(v.textContent); }
  function dfiTam(t) { return t.length > 13 ? 'dfi-p2' : t.length > 11 ? 'dfi-p1' : ''; } /* o texto do centro encolhe quando o total é longo (AT-8841) */
  document.addEventListener('pointermove', function (e) { var el = e.target.closest && e.target.closest('#conteudo .dfi-ros-a'); if (!el) return; var s = DashFin.estado().editando ? null : dfiRosSeg(el, e);
    dfiRosCentro(el, s); el.style.cursor = s && s.h ? 'pointer' : ''; });
  document.addEventListener('pointerout', function (e) { var el = e.target.closest && e.target.closest('#conteudo .dfi-ros-a'); if (el) { dfiRosCentro(el, null); el.style.cursor = ''; } });
  function dfiRosVai(e, nova) { var el = e.target.closest && e.target.closest('#conteudo .dfi-ros-a'); if (!el || DashFin.estado().editando) return; var s = dfiRosSeg(el, e); if (!s || !s.h) return;
    e.preventDefault(); if (nova) window.open('#' + s.h, '_blank'); else location.hash = '#' + s.h; }
  document.addEventListener('click', function (e) { dfiRosVai(e, e.ctrlKey || e.metaKey); });
  document.addEventListener('auxclick', function (e) { if (e.button === 1) dfiRosVai(e, true); });
  /* o alternador redesenha só o card, sem recarregar a tela; a escolha vale até recarregar a página (feature:4393-4405) */
  function dfiVisTroca(v) { if (v === DFI.vis || DashFin.estado().editando) return; DFI.vis = v; var el = document.querySelector('#conteudo [data-df-card="despesas"]');
    if (el && DFI.cardHtml && DFI.cDesp) el.outerHTML = DFI.cardHtml(DFI.cDesp, DashFin.ctx()); else DashFin.redesenha();
    var f = document.querySelector('#conteudo [data-dfi-vis="' + v + '"]'); if (f) f.focus(); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#conteudo [data-dfi-vis]'); if (b) dfiVisTroca(b.getAttribute('data-dfi-vis')); });
  document.addEventListener('keydown', function (e) { var b = e.target.closest && e.target.closest('#conteudo [data-dfi-vis]'); if (!b || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault(); dfiVisTroca(DFI.vis === 'cat' ? 'ctr' : 'cat'); });

  /* ---------- Receita recorrente de contratos (US-20, feature:4527-4598): ativo = Ativo ou A vencer; recebido de contratos, novos e com a vigência encerrada ---------- */
  function dfiVig(c) { var s = ((((c.ab || {}).curtos || []).filter(function (x) { return x[1] === 'Vigência'; })[0]) || [])[0] || '', m = /^(\d{2})\/(\d{2})(?:\/(\d{4}))? a (\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s).trim()); if (!m) return null;
    var fim = m[6] + '-' + m[5] + '-' + m[4], ini = (m[3] || m[6]) + '-' + m[2] + '-' + m[1]; if (!m[3] && ini >= fim) ini = (+m[6] - 1) + '-' + m[2] + '-' + m[1]; return { ini: ini, fim: fim }; }
  function dfiCtts() { return pega(DFX.D, 'comercial.contratos') || []; }
  function dfiMensal(c) { return finNum(c.valor); } /* o dado não tem periodicidade: «Valor por mês» e o contrato de valor único contam o valor inteiro (ver a entrega) */
  function dfiAtivos() { return dfiCtts().filter(function (c) { return c.st === 'Ativo' || c.st === 'A Vencer'; }); }
  function dfiCttLink(ls, rot) { return 'contratos?so=' + encodeURIComponent(ls.length ? ls.map(function (c) { return 'contrato:' + c.id; }).join(',') : 'nenhuma') + '&rot=' + encodeURIComponent(rot) + DF_DE; }
  function dfiRecCtt(ctx, de, ate) { var h = ctx.hoje, t = 0, c = 0; dfiLanc(ctx).forEach(function (l) { if (l.lado !== 'receber') return; l.bx.forEach(function (b) { if (b.d < de || b.d > ate || b.d > h) return; t += b.v; if (l.ctt) c += b.v; }); });
    return { t: dfiR2(t), c: dfiR2(c) }; }
  DashFin.registra({ id: 'recorrente',
    dica: function (ctx) { return 'Soma do valor mensal dos contratos ativos (periodicidades diferentes são convertidas para o equivalente mensal). Abaixo, exibe o total recebido de parcelas de contrato, além dos contratos cadastrados e com a vigência encerrada ' + (dfiPer(ctx).mes ? 'no mês' : 'no período') + '.'; },
    sub: function () { return '<span class="df-sub" data-dfi="rr-sub">' + dfiQ(dfiAtivos().length, 'contrato ativo', 'contratos ativos') + '</span>'; },
    cab: function (ctx) { return ctx.vai(dfiCttLink(dfiAtivos(), 'Contratos ativos'), 'Ver contratos', ' data-dfi="rr-ver"'); },
    corpo: function (ctx) { var T = dfiPer(ctx), at = dfiAtivos(), sm = at.reduce(function (s, c) { return s + dfiMensal(c); }, 0), A = dfiRecCtt(ctx, T.de, T.ate), B = dfiRecCtt(ctx, T.ant.de, T.ant.ate);
      var qd = T.mes ? 'em ' + T.M.nome : 'no período', nv = [], fe = [];
      dfiCtts().forEach(function (c) { var v = dfiVig(c); if (!v) return; if (v.ini >= T.de && v.ini <= T.ate) nv.push(c); if (v.fim >= T.de && v.fim <= T.ate) fe.push(c); }); /* «cadastrado no mês»: o dado não tem a data de cadastro; vale o início da vigência */
      var lin = function (ls, tit, vazio, verbo, k) { if (!ls.length) return '<li class="dfi-rr-l" data-dfi-rr="' + k + '"><span class="dfi-cinza">' + vazio + '</span></li>';
        return '<li>' + ctx.vai(dfiCttLink(ls, tit), '<span class="dfi-rr-t">' + tit + '</span><span class="dfi-rr-x"><b>' + dfiQ(ls.length, 'contrato', 'contratos') + '</b><small>' + verbo + ' ' + dfiM(ctx, ls.reduce(function (s, c) { return s + dfiMensal(c); }, 0)) + ' por mês</small></span>' + dfiSeta(), ' class="dfi-rr-l dfi-bl" data-dfi-rr="' + k + '"') + '</li>'; };
      return ctx.vai(dfiCttLink(at, 'Contratos ativos'), dfiM(ctx, sm) + ' por mês', ' class="dfi-rr-v" data-dfi="rr-v"') + '<ul class="dfi-lst">' +
        '<li class="dfi-rr-l" data-dfi-rr="rec"><span class="dfi-rr-t">Recebido de contratos ' + qd + '</span><span class="dfi-rr-x"><b>' + dfiM(ctx, A.c) + '</b><small>' + dfiP1(A.t ? A.c / A.t : 0) + ' do que foi recebido ' + T.txt + dfiPt() + T.ant.txt + ', ' + dfiP1(B.t ? B.c / B.t : 0) + '</small></span></li>' +
        lin(nv, 'Contratos novos ' + qd, 'Nenhum contrato novo ' + qd, 'somam', 'novos') + lin(fe, 'Vigência encerrada ' + qd, 'Nenhum contrato com a vigência encerrada ' + qd, 'somavam', 'fim') + '</ul>'; } });

  /* ---------- Maiores clientes (US-20, feature:4601-4635): pela data do recebimento, no intervalo da barra ---------- */
  function dfiReceb(ctx, de, ate) { var h = ctx.hoje, por = {}, t = 0, todos = [];
    dfiLanc(ctx).forEach(function (l) { if (l.lado !== 'receber') return; l.bx.forEach(function (b) { if (b.d < de || b.d > ate || b.d > h || !(b.v > 0)) return; t += b.v;
      var c = por[l.cli] = por[l.cli] || { nome: l.cli, v: 0, ls: [] }; c.v += b.v; if (c.ls.indexOf(l) < 0) c.ls.push(l); if (todos.indexOf(l) < 0) todos.push(l); }); });
    return { t: dfiR2(t), todos: todos, cl: Object.keys(por).map(function (k) { por[k].v = dfiR2(por[k].v); return por[k]; }).sort(function (a, b) { return b.v - a.v || dfCmp(a.nome, b.nome); }) }; }
  DashFin.registra({ id: 'clientes',
    dica: function () { return 'Clientes com maior volume pago no intervalo selecionado (pela data de recebimento) e a participação de cada um no total recebido, indicando o grau de concentração da receita.'; },
    sub: function (ctx) { var T = dfiPer(ctx), X = dfiReceb(ctx, T.de, T.ate), top = X.cl.slice(0, 5), q = T.mes ? T.M.nome : dfBR(T.de) + ' a ' + dfBR(T.ate);
      return '<span class="df-sub" data-dfi="mc-sub">' + (X.t > 0 ? '<b>' + dfiP1(top.reduce(function (s, c) { return s + c.v; }, 0) / X.t) + '</b> do recebido de ' + q + ' veio de ' + dfiQ(top.length, 'cliente', 'clientes') : 'Nenhum recebimento de ' + q) + '</span>'; },
    cab: function (ctx) { var T = dfiPer(ctx), X = dfiReceb(ctx, T.de, T.ate); return ctx.vai(dfiLista('receber', X.todos, 'Recebidas em ' + T.rot), 'Ver recebimentos', ' data-dfi="mc-ver"'); },
    corpo: function (ctx) { var T = dfiPer(ctx), X = dfiReceb(ctx, T.de, T.ate), top = X.cl.slice(0, 5); if (!top.length) return '';
      return '<ul class="dfi-lst">' + top.map(function (c) { return '<li>' + ctx.vai(dfiLista('receber', c.ls, 'Recebidas de ' + c.nome + ' · ' + T.rot), '<span class="dfi-mc-t"><b>' + esc(c.nome) + '</b><span class="dfi-bar"><i style="width:' + Math.max(2, Math.round(c.v / top[0].v * 100)) + '%"></i></span></span>' +
        '<span class="dfi-mc-v"><b>' + dfiM(ctx, c.v) + '</b><small>' + dfiP1(X.t ? c.v / X.t : 0) + ' do recebido</small></span>' + dfiSeta(), ' class="dfi-mc dfi-bl" data-dfi-mc="' + esc(c.nome) + '"') + '</li>'; }).join('') + '</ul>'; } });

  /* ---------- AuvoPay (US-21, feature:4650-4757): conta ativa com repasses, sem repasse, ou o convite (banner) para quem pode ativar ---------- */
  function dfiAP(ctx) { var ex = dfiEx(), L = ex === 'auvopay-sem-repasse' ? [] : AP_REP.slice();
    if (ex === 'auvopay-falha') { L = L.filter(function (r) { return r.d.slice(0, 10) !== ctx.hoje; }); L.unshift({ id: 'dfi-falha', d: ctx.hoje + 'T09:00', st: 'falha', v: DFI_EX.falha.v, n: DFI_EX.falha.n }); } /* o repasse de hoje falhou */
    L = L.filter(function (r) { return r.d.slice(0, 10) <= ctx.hoje; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    return { ativo: DFX.AP.st === 'ativa' && ex !== 'sem-auvopay', L: L, ag: ex === 'auvopay-sem-repasse' ? { n: 0, v: 0 } : ex === 'auvopay-falha' ? DFI_EX.aguardaFalha : DFI_EX.aguarda }; }
  function dfiHoraBR() { try { return +new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' }).format(new Date()); } catch (e) { return new Date().getHours(); } }
  DashFin.registra({ id: 'auvopay', titulo: function () { return 'AuvoPay'; },
    dica: function (ctx) { return dfiAP(ctx).ativo ? 'Mesmos valores da aba Repasses do AuvoPay. Os valores já creditados são transferidos diariamente para a conta bancária por volta das 9h.' : ''; },
    sub: function (ctx) { return '<span class="df-sub" data-dfi="ap-sub">' + (dfiAP(ctx).ativo ? 'Repasses dos boletos e Pix recebidos' : 'Solução de pagamentos integrada ao Auvo') + '</span>'; },
    cab: function (ctx) { return dfiAP(ctx).ativo ? '<a href="#' + AP_TELA + '?aba=repasses" data-df-vai="" data-dfi-ap="rep">Ver repasses</a>' : '<span class="dfc-selo dfi-selo-n" data-dfi="ap-inativa">Inativa</span>'; },
    corpo: function (ctx) { var X = dfiAP(ctx);
      if (!X.ativo) return '<div class="dfi-bn" data-dfi="ap-banner"><b class="dfi-bn-t">Comece a receber com AuvoPay</b><p>Gere cobranças via Boleto e Pix com identificação automática de pagamentos. <b>Taxas: Boleto R$ 1,99 | Pix R$ 1,25</b> por compensação.</p>' +
        '<ul class="dfi-bn-l">' + AP_VANT.map(function (x) { return '<li>' + dfIco('check') + esc(x) + '</li>'; }).join('') + '</ul><div class="dfi-bn-a"><a href="#' + AP_TELA + '" data-df-vai="" class="cr-b1 ds-compacto df-bt-link dfi-bt" data-dfi-ap="ativar">Ativar agora</a>' +
        '<span class="df-sub">A ativação é feita pelo administrador, em Configurações › Cadastro › Financeiro.</span></div></div>'; /* as taxas são preço do serviço: não se escondem com Ocultar valores */
      var T = dfiPer(ctx), ok = X.L.filter(function (r) { return r.st === 'ok' && r.d.slice(0, 10) >= T.de && r.d.slice(0, 10) <= T.ate; }), tot = dfiR2(ok.reduce(function (s, r) { return s + apVal(r); }, 0)), ult = X.L.filter(function (r) { return r.st === 'ok' || r.st === 'falha'; }).slice(0, 3);
      var hoje9 = dfiHoraBR() < 9 ? 'de hoje' : 'de amanhã';
      var nums = '<div class="dfi-ap-ns"><div><span class="dfi-ap-r">' + (T.mes ? 'Total repassado em ' + T.M.nome : 'Total repassado no período') + '</span><p class="dfc-v" data-dfi="ap-tot">' + esc(ctx.R(tot)) + '</p><span class="df-sub">' + (ok.length ? dfiQ(ok.length, 'repasse com sucesso', 'repasses com sucesso') : T.mes ? 'Nenhum repasse no mês' : 'Nenhum repasse no período') + '</span></div>' +
        '<div><span class="dfi-ap-r">Recebido e ainda não repassado, hoje</span><p class="dfc-v" data-dfi="ap-ag">' + esc(ctx.R(X.ag.v)) + '</p><span class="df-sub">' + (X.ag.n ? dfiQ(X.ag.n, 'cobrança', 'cobranças') + dfiPt() + 'vai no repasse ' + hoje9 + ', por volta das 9h' : 'Nenhuma cobrança aguardando repasse') + '</span></div></div>';
      var av = ult.length && ult[0].st === 'falha' ? '<div class="df-faixa dfi-faixa-r" role="alert" data-dfi="ap-falha">' + dfIco('warning') + '<p>O último repasse falhou. O valor continua no AuvoPay e vai na próxima rodada.</p></div>' : '';
      var lista = ult.length ? '<ul class="dfi-lst">' + ult.map(function (r) { var f = r.st === 'falha', n = r.n != null ? r.n : (r.c || []).length, v = f ? +r.v || 0 : apVal(r);
          return '<li><a href="#' + AP_TELA + '?aba=repasses&amp;repasse=' + encodeURIComponent(r.id) + '" data-df-vai="" class="dfi-ap-l dfi-bl" data-dfi-rep="' + esc(r.id) + '"><span class="dfi-ap-d"><b>' + dfBR(r.d.slice(0, 10)) + '</b><small>' + r.d.slice(11, 16) + (n ? dfiPt() + dfiQ(n, 'cobrança', 'cobranças') : '') + '</small></span>' +
            '<span class="dfc-selo ' + (f ? 'dfc-selo-neg' : 'dfi-selo-n') + '">' + (f ? 'Falha' : 'Sucesso') + '</span><b class="dfi-n">' + esc(ctx.R(v)) + '</b>' + dfiSeta() + '</a></li>'; }).join('') + '</ul>'
        : '<p class="dfi-cinza" data-dfi="ap-semrep">Nenhum repasse feito até agora. O repasse acontece todo dia, por volta das 9h, quando há boleto ou Pix já creditado.</p>';
      return nums + av + '<h4 class="dfi-h4">Últimos repasses</h4>' + lista; } });
  /* «Ver repasses» e a linha do repasse: a página do AuvoPay na aba Repasses (?aba=repasses) e, na linha, com o detalhe daquele repasse aberto (&repasse=<id>); quem lê o endereço é o 08k
     (cadastro-contas-bancarias.feature, «a página abre direto na aba "Repasses"» e «abre no detalhe de um repasse»). O link segue o endereço, e Ctrl + clique abre a página em outra guia já na aba */

  /* ---------- O que mais pesa no caixa (US-22, feature:1872-1947): os próximos 30 dias, a mesma projeção do Fluxo projetado; não segue o período da aba ---------- */
  function dfiPesa(ctx) { var c30 = {}, k; for (k in ctx) c30[k] = ctx[k]; c30.periodoDe = function () { return { dias: 30, de: ctx.hoje, ate: pgDias(ctx.hoje, 30) }; };
    var D2 = dfcDados(c30), h = ctx.hoje, iM = D2.S.iMen, lim = pgDias(h, iM > 0 ? iM : 30), por = {};
    fxContas().forEach(function (d) { por['conta:' + d.id] = d; });
    var lin = function (l) { var d = por[l.chave] || {}; return { k: l.chave, lado: l.lado, v: l.v, venc: l.venc, nome: String(d.cli || '').trim() || '-', cod: String(d.codigo || ''), desc: d.titulo || '' }; };
    var ord = function (a, b) { return b.v - a.v || (a.venc < b.venc ? -1 : a.venc > b.venc ? 1 : 0) || a.cod.localeCompare(b.cod, 'pt-BR', { numeric: true }); };
    var S = D2.lanc.filter(function (l) { return l.lado === 'pagar' && l.v > 0 && l.venc <= lim; }).map(lin).sort(ord), R = D2.lanc.filter(function (l) { return l.lado === 'receber' && l.v > 0 && l.venc < h; }).map(lin).sort(ord);
    return { lim: lim, men: iM > 0, S: S, R: R, tS: dfiR2(S.reduce(function (s, l) { return s + l.v; }, 0)) }; }
  DashFin.registra({ id: 'pesa',
    dica: function () { return 'Principais saídas previstas e contas a receber em atraso que impactam o saldo. Considera sempre os próximos 30 dias a partir de hoje (incluindo contas a pagar em atraso), independentemente do período selecionado na aba. Clicar no código abre a conta.'; },
    cab: function () { return '<span class="df-cinza">Próximos 30 dias' + dfiPt() + 'não segue o período da aba</span>'; },
    sub: function (ctx) { var P = dfiPesa(ctx); return '<span class="df-sub" data-dfi="pz-sub">As maiores saídas previstas até ' + ctx.dm(P.lim) + (P.men ? ', o dia do menor saldo,' : '') + ' e o que está em atraso a receber</span>'; },
    corpo: function (ctx) { var P = dfiPesa(ctx), h = ctx.hoje;
      var item = function (l) { var pode = l.k && ctx.pode(l.lado === 'pagar' ? 'pagar' : 'receber'), cod = l.cod ? '#' + esc(l.cod) : '', dd = dfDif(h, l.venc);
        var prazo = dd < 0 ? '<span class="dfc-selo dfc-selo-at">há ' + dfiDias(-dd) + '</span>' : !dd ? '<span class="dfi-pz-p">vence hoje</span>' : '<span class="dfi-pz-p">vence em ' + ctx.dm(l.venc) + '</span>';
        return '<li class="dfi-pz-i"><span class="dfi-pz-n"><b>' + esc(l.nome) + '</b><small>' + (cod && pode ? ctx.vai('fluxo-de-caixa?ind=a-' + l.lado + '&abre=' + encodeURIComponent(l.k), cod, ' title="' + (l.lado === 'pagar' ? 'Abrir a conta a pagar' : 'Abrir a conta a receber') + '" data-dfi-cod=""') : cod) + (l.desc ? (cod ? dfiPt() : '') + esc(l.desc) : '') + '</small></span>' +
          '<span class="dfi-pz-v"><b>' + dfiM(ctx, l.v) + '</b>' + prazo + '</span></li>'; };
      var qtd = function (n) { return n > 5 ? '5 de ' + dfiQ(n, 'conta', 'contas') : dfiQ(n, 'conta', 'contas'); }, chS = P.S.map(function (l) { return l.k; }).filter(Boolean), chR = P.R.map(function (l) { return l.k; }).filter(Boolean);
      var abreS = ctx.vai(chS.length ? dfcLista('pagar', chS, 'Saídas até ' + ctx.dm(P.lim)) : 'fluxo-de-caixa?ind=a-pagar', 'Abrir em Contas a pagar', ' data-dfi="pz-abre-pagar"'), abreR = ctx.vai(chR.length ? dfcLista('receber', chR, 'A receber em atraso') : 'fluxo-de-caixa?ind=a-receber', 'Abrir em Contas a receber', ' data-dfi="pz-abre-receber"');
      var col = function (tit, res, ls, vazio, k) { return '<section class="dfi-pz-c" aria-label="' + esc(tit) + '" data-dfi-pz="' + k + '"><div class="dfi-pz-h"><h4 class="dfi-h4">' + esc(tit) + '</h4><span class="dfi-pz-r">' + res + '</span></div>' +
        (ls.length ? '<ul class="dfi-lst dfi-lst-topo">' + ls.slice(0, 5).map(item).join('') + '</ul>' : dfiVazio(vazio, 'pesa-' + k)) + '</section>'; };
      return '<div class="dfi-pz">' + col('Maiores saídas até ' + ctx.dm(P.lim), (P.S.length ? qtd(P.S.length) + dfiPt() + dfiM(ctx, P.tS) + ' no total' + dfiPt() : '') + abreS, P.S, 'Nenhuma saída prevista até ' + ctx.dm(P.lim), 'saidas') +
        col('A receber em atraso', (P.R.length ? qtd(P.R.length) + dfiPt() : '') + abreR, P.R, 'Nenhuma conta a receber em atraso', 'atraso') + '</div>'; } });

  /* ---------- «Mais opções › Exportar» da barra (D-81 item 4; feature:4760-4830): só na Indicadores e com «Pode realizar download de relatórios financeiros» ---------- */
  DashFin.barra('analise', function (ctx) { if (!ctx.pode('download')) return '';
    return '<button type="button" class="cr-b0 ds-compacto dfi-mais" data-dfi-mais="" aria-haspopup="menu" aria-expanded="false" aria-label="Mais opções" title="Mais opções"' + (ctx.editando ? ' aria-disabled="true"' : '') + '>' + ctx.ico('more_vert') + '</button>'; });
  function dfiMenuFecha(foco) { var m = document.getElementById('dfi-menu'); if (!m) return; var b = m._volta; m.remove(); if (b && b.isConnected) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function dfiMenuAbre(bt) { dfiMenuFecha(); var M = dfiMesSel(DashFin.ctx()), m = document.createElement('div'); m.id = 'dfi-menu'; m.className = 'mt-menu dfi-menu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Mais opções');
    m.innerHTML = '<div class="dfi-menu-g" role="presentation">Exportar</div>' + [['mes', 'Inadimplência de ' + M.nome + '/' + M.a], ['ano', 'Inadimplência de ' + M.a]].map(function (o) {
      return '<button type="button" role="menuitem" data-dfi-exp="' + o[0] + '">' + dfIco('description') + '<span>' + esc(o[1]) + '</span></button>'; }).join('');
    document.body.appendChild(m); var r = bt.getBoundingClientRect(), w = m.offsetWidth, hh = m.offsetHeight, y = r.bottom + 4; if (y + hh > innerHeight - 8) y = Math.max(8, r.top - hh - 4);
    m.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.right - w))) + 'px'; m.style.top = Math.round(y) + 'px'; m._volta = bt; m._em = Date.now(); bt.setAttribute('aria-expanded', 'true'); var f = m.querySelector('button'); if (f) f.focus(); }
  /* o arquivo: as contas a receber em aberto e vencidas antes de hoje, no mês (ou no ano) do mês da barra, com os filtros e o escopo da tela; fica no sino, em Download */
  function dfiExporta(tipo) { if (DFI.gera) return; var ctx = DashFin.ctx(), M = dfiMesSel(ctx), h = ctx.hoje, m = document.getElementById('dfi-menu');
    var n = dfiLanc(ctx).filter(function (l) { return l.lado === 'receber' && l.ab > 0 && l.venc < h && (tipo === 'mes' ? l.venc.slice(0, 7) === M.ym : l.venc.slice(0, 4) === String(M.a)); }).length;
    DFI.gera = 1; if (m) [].forEach.call(m.querySelectorAll('[data-dfi-exp]'), function (b) { b.setAttribute('aria-disabled', 'true'); }); /* bloqueadas enquanto o arquivo é gerado */
    setTimeout(function () { DFI.gera = 0; dfiMenuFecha(true); var arq = 'inadimplencias_auvo_' + h.slice(8, 10) + '-' + h.slice(5, 7) + '-' + h.slice(0, 4) + '.xlsx';
      if (dfiEx() === 'exportar-falha') DFX.acxAviso('Não foi possível gerar o relatório. Tente novamente.');
      else if (!n) DFX.acxAviso('Não há contas em atraso em ' + (tipo === 'mes' ? M.nome + '/' + M.a : M.a) + '.');
      else DFX.acxAviso('Arquivo ' + arq + ' gerado. Ele fica no sino, em Download.'); }, 600); }
  window.addEventListener('click', function (e) { var t = e.target, m = document.getElementById('dfi-menu'), b;
    if (m && !m.contains(t) && !(m._volta && m._volta.isConnected && m._volta.contains(t))) dfiMenuFecha();
    if (!t.closest) return;
    if ((b = t.closest('#dfi-menu [data-dfi-exp]'))) { e.preventDefault(); e.stopImmediatePropagation(); if (b.getAttribute('aria-disabled') !== 'true') dfiExporta(b.getAttribute('data-dfi-exp')); return; }
    if (t.closest('#dfi-menu')) { e.stopImmediatePropagation(); return; } /* o menu é desta tela: os ouvintes gerais de «.mt-menu» não entram */
    if ((b = t.closest('#conteudo [data-dfi-mais]'))) { e.preventDefault(); e.stopImmediatePropagation(); if (b.getAttribute('aria-disabled') === 'true' || DashFin.estado().editando) return;
      if (document.getElementById('dfi-menu')) dfiMenuFecha(true); else dfiMenuAbre(b); } }, true);
  document.addEventListener('keydown', function (e) { var m = document.getElementById('dfi-menu'); if (!m) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); dfiMenuFecha(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var bs = [].slice.call(m.querySelectorAll('[role=menuitem]')), i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus(); return; }
    if (e.key === 'Tab') dfiMenuFecha(); }, true);
  window.addEventListener('hashchange', function () { dfiMenuFecha(); }); window.addEventListener('scroll', function () { var m = document.getElementById('dfi-menu'); if (m && Date.now() - m._em > 300) dfiMenuFecha(); }, true); /* a rolagem que trouxe o botão à vista não fecha o menu que acabou de abrir */

  /* ---------- estilo (só tokens do DS). «falta no DS»: mini colunas com clique, rosca com clique, tabela compacta do card, menu com título de grupo ---------- */
  (function () { if (document.getElementById('dfi-estilo')) return; var s = document.createElement('style'); s.id = 'dfi-estilo'; s.textContent = [
    '.df-pag .dfi-lin>section,.df-pag .dfi-pilha>section{container-type:inline-size}',
    '.df-pag .dfi-pilha{grid-auto-rows:1fr;min-width:0}',
    '.dfi-n{white-space:nowrap;font-variant-numeric:tabular-nums}.dfi-dir{text-align:right;justify-self:end}.dfi-sl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}',
    '.dfi-cinza{margin:0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.dfi-vazio{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);margin:0;padding:var(--md-sys-space-8) 0;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}.dfi-vazio .ms{font-size:var(--texto-tamanho-18)}',
    '.dfi-seta{display:inline-flex;color:var(--texto-terciario);flex:none}.dfi-seta .ms{font-size:var(--texto-tamanho-18)}',
    '.dfi-h4{margin:0;font-size:var(--md-sys-typescale-label-medium-size);font-weight:600;color:var(--texto-secundario)}',
    '.dfi-lst{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;justify-content:space-between;flex:1 1 auto;min-width:0}.dfi-lst.dfi-lst-topo{justify-content:flex-start;flex:none}',
    '.df-pag a.dfi-bl{color:var(--texto-principal);text-decoration:none!important;border-radius:var(--md-sys-shape-corner-small)}.df-pag a.dfi-bl:hover{background:var(--fundo-sutil)}',
    /* Inadimplência */
    '.dfi-fxs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--md-sys-space-8)}@container (max-width:520px){.dfi-fxs{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '.dfi-fxw{display:flex;min-width:0}.dfi-fx{flex:1;display:flex;flex-direction:column;gap:var(--md-sys-space-2);padding:var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-sutil);min-width:0}',
    '.df-pag a.dfi-fx{color:var(--texto-principal);text-decoration:none!important}.df-pag a.dfi-fx:hover{background:var(--fundo-selecionado)}',
    '.dfi-fx-r,.dfi-fx-a{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}.dfi-fx-v{font-size:var(--texto-tamanho-16);font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.dfi-tab{width:100%;border-collapse:collapse;font-size:var(--md-sys-typescale-body-small-size)}',
    '.dfi-tab th{text-align:left;font-weight:600;font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);padding:var(--md-sys-space-4) var(--md-sys-space-8);border-bottom:1px solid var(--borda-sutil)}',
    '.dfi-tab td{padding:var(--md-sys-space-4) var(--md-sys-space-8);border-bottom:1px solid var(--borda-sutil);vertical-align:middle}.dfi-tab tr:last-child td{border-bottom:0}.dfi-tab .dfi-dir{text-align:right;white-space:nowrap}',
    '.dfi-cli{display:flex;flex-direction:column;min-width:0}.dfi-nm{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}.dfi-cli small{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    '.dfi-res-n{display:grid;grid-template-columns:repeat(3,auto);gap:var(--md-sys-space-12);margin:var(--md-sys-space-4) 0}.dfi-res-n span,.dfi-res-l li>span{display:flex;flex-direction:column}',
    '.dfi-res-n small,.dfi-res-l small,.dfi-res-s,.dfi-res-r{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);margin:0}',
    '.dfi-res-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--md-sys-space-4)}.dfi-res-l li{display:flex;justify-content:space-between;align-items:center;gap:var(--md-sys-space-12)}',
    /* Inadimplência do mês e Atraso médio */
    '.dfi-cmp{display:flex;align-items:stretch;gap:var(--md-sys-space-16);flex:1 1 auto;min-height:88px}.dfi-cmp-t{flex:1 1 auto;display:flex;flex-direction:column;gap:var(--md-sys-space-4);min-width:0}',
    '.dfi-cmp .dfc-cols{flex:0 1 46%;max-width:280px;min-width:150px;height:auto;min-height:88px;margin:0}@container (max-width:400px){.dfi-cmp{flex-direction:column}.dfi-cmp .dfc-cols{flex:none;max-width:none;height:88px}}',
    '.df-pag span.dfc-col{flex:1;display:flex;flex-direction:column;align-items:stretch;gap:var(--md-sys-space-4);color:var(--texto-secundario);border-radius:var(--md-sys-shape-corner-extra-small)}',
    '.dfc-colb i.dfi-cl-r{background:color-mix(in srgb,var(--risco-texto) 35%,var(--fundo-superficie))}.dfc-col:hover .dfc-colb i.dfi-cl-r{background:color-mix(in srgb,var(--risco-texto) 55%,var(--fundo-superficie));filter:none}',
    /* Despesas */
    '.dfi-dsp{display:flex;align-items:center;gap:var(--md-sys-space-16);flex:1 1 auto;min-width:0}@container (max-width:560px){.dfi-dsp{flex-direction:column;align-items:stretch}.dfi-ros{align-self:center}}',
    '.dfi-ros{position:relative;flex:none;width:144px;height:144px}.dfi-ros-a{display:block;width:100%;height:100%;border-radius:50%;-webkit-mask:radial-gradient(closest-side,transparent 68%,#000 69%);mask:radial-gradient(closest-side,transparent 68%,#000 69%)}',
    '.dfi-ros-c{position:absolute;inset:17%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;gap:var(--md-sys-space-2);min-width:0}',
    '.dfi-ros-c span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}.dfi-ros-c b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--texto-tamanho-13);font-variant-numeric:tabular-nums}.dfi-ros-c b.dfi-p1{font-size:var(--texto-tamanho-12)}.dfi-ros-c b.dfi-p2{font-size:var(--texto-tamanho-11)}',
    '.dfi-dl{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}.dfi-dl ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}',
    '.dfi-dl-h,.dfi-dl-l{display:grid;grid-template-columns:10px minmax(0,1fr) 52px 72px 100px;align-items:center;gap:var(--md-sys-space-8);padding:var(--md-sys-space-4) var(--md-sys-space-4)}',
    '.dfi-dl-h{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);border-bottom:1px solid var(--borda-sutil)}.dfi-dl-l{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-principal);border-radius:var(--md-sys-shape-corner-small)}',
    '.df-pag a.dfi-dl-l{color:var(--texto-principal);text-decoration:none!important}.df-pag a.dfi-dl-l:hover{background:var(--fundo-sutil)}',
    '.dfi-dot{display:block;width:10px;height:10px;border-radius:50%}.dfi-dl-n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    /* Receita recorrente e Maiores clientes */
    '.df-pag a.dfi-rr-v{align-self:flex-start;font-size:var(--texto-tamanho-20);font-weight:700;color:var(--texto-principal);text-decoration:none}.df-pag a.dfi-rr-v:hover{text-decoration:underline}',
    '.dfi-rr-l{display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-4);border-top:1px solid var(--borda-sutil);min-width:0}',
    '.dfi-rr-t{flex:1 1 auto;min-width:0;font-size:var(--md-sys-typescale-body-small-size)}.dfi-rr-x{display:flex;flex-direction:column;align-items:flex-end;text-align:right}.dfi-rr-x small,.dfi-mc-v small{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    '.dfi-mc{display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-4);min-width:0}.dfi-mc-t{flex:1 1 auto;display:flex;flex-direction:column;gap:var(--md-sys-space-4);min-width:0}',
    '.dfi-mc-t b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dfi-mc-v{display:flex;flex-direction:column;align-items:flex-end;text-align:right}',
    '.dfi-bar{display:block;height:6px;border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);overflow:hidden}.dfi-bar i{display:block;height:100%;background:var(--texto-terciario);border-radius:inherit}',
    /* AuvoPay */
    '.dfi-ap-ns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-16)}.dfi-ap-ns>div{display:flex;flex-direction:column;gap:var(--md-sys-space-2);min-width:0}@container (max-width:420px){.dfi-ap-ns{grid-template-columns:minmax(0,1fr)}}',
    '.dfi-ap-r{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    '.dfi-faixa-r{background:var(--risco-fundo)}.dfi-faixa-r .ms{color:var(--risco-texto)}',
    '.dfi-ap-l{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-4)}.dfi-ap-d{display:flex;flex-direction:column}.dfi-ap-d small{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    '.dfi-selo-n{background:var(--fundo-sutil);color:var(--texto-secundario)}',
    '.dfi-bn{display:flex;flex-direction:column;align-items:flex-start;gap:var(--md-sys-space-8)}.dfi-bn-t{font-size:var(--md-sys-typescale-title-small-size)}.dfi-bn p{margin:0}',
    '.dfi-bn-l{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-16)}.dfi-bn-l li{display:inline-flex;align-items:center;gap:var(--md-sys-space-4)}.dfi-bn-l .ms{font-size:var(--texto-tamanho-16);color:var(--texto-secundario)}',
    '.dfi-bn-a{display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-8) var(--md-sys-space-12);margin-top:var(--md-sys-space-4)}.df-pag a.cr-b1.dfi-bt{color:var(--texto-sobre-acao);text-decoration:none!important}',
    /* O que mais pesa no caixa */
    '.dfi-pz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-24);flex:1 1 auto}@container (max-width:700px){.dfi-pz{grid-template-columns:minmax(0,1fr)}}',
    '.dfi-pz-c{display:flex;flex-direction:column;gap:var(--md-sys-space-4);min-width:0}.dfi-pz-h{display:flex;flex-wrap:wrap;align-items:baseline;align-content:flex-end;min-height:44px;justify-content:space-between;gap:var(--md-sys-space-4) var(--md-sys-space-12);padding-bottom:var(--md-sys-space-4);border-bottom:1px solid var(--borda-sutil)}',
    '.dfi-pz-r{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '.dfi-pz-i{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) 0;border-bottom:1px solid var(--borda-sutil);min-height:44px}.dfi-pz-i:last-child{border-bottom:0}',
    '.dfi-pz-n{display:flex;flex-direction:column;min-width:0}.dfi-pz-n b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dfi-pz-n small{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dfi-pz-v{display:flex;flex-direction:column;align-items:flex-end;gap:var(--md-sys-space-2);flex:none}.dfi-pz-p{font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)}',
    /* Mais opções › Exportar */
    '.df-pag .dfi-mais{width:var(--altura-32);min-width:var(--altura-32);padding:0;display:inline-flex;align-items:center;justify-content:center}.df-pag .dfi-mais .ms{margin:0!important}',
    '.df-pag .dfi-mais[aria-disabled="true"],[data-df-ed] .dfi-mais{opacity:.5;cursor:default}',
    '#dfi-menu{position:fixed;right:auto;z-index:60}.dfi-menu-g{padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-4);font-size:var(--md-sys-typescale-label-small-size);font-weight:700;color:var(--texto-secundario)}',
    '#dfi-menu button{gap:var(--md-sys-space-8)}#dfi-menu button .ms{font-size:var(--texto-tamanho-18);color:var(--texto-secundario)}#dfi-menu button[aria-disabled="true"]{color:var(--texto-desativado);cursor:default;background:none}'
  ].join(''); document.head.appendChild(s); })();
  /* ===== fim financeiro-dashboard-indicadores ===== */
  X.dfin = { pinta: function () { if (E.tela && E.tela.id === DF_ID) conteudo(); } };
  DFX.solta(); /* o pedido da tela que esperou este arquivo */
})();
