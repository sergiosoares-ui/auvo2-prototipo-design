/* ===== cobranca-recorrente-2 (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026). As janelas e as ações da parcela da cobrança recorrente (eram os módulos 08u e 08v
   do motor), carregadas depois de cobranca-recorrente-1.js. O conjunto e a ponte estão descritos no começo de cobranca-recorrente-1.js.
   Nos comentários, 08s a 08x são os módulos de antes, que viraram seções: 08s (financeiro-cobranca-recorrente) e 08t (-pagina) em cobranca-recorrente-1.js;
   08u (-janelas) e 08v (-parcela) em cobranca-recorrente-2.js; 08w (-nota) e 08x (-cadastro) em cobranca-recorrente-3.js. */
(function () { 'use strict'; var XM = window.MOTOR_EXT, RCX = XM && XM.crecApi; if (!RCX || XM.crec2) return;
  var NS = XM.crecNS; if (!NS) return;
  function crecEv(i, f) { NS.ev[i] = f; } /* o ouvinte fica registrado no motor, na ordem de antes; daqui vai só a função */
  var MA = RCX.api();
  var $ = MA.$, D = MA.D, DET = MA.DET, E = MA.E, FX_CONTAS = MA.FX_CONTAS, FX_FORMAS = MA.FX_FORMAS, TELAS = MA.TELAS, abreTela = MA.abreTela, acxAviso = MA.acxAviso, anxTam = MA.anxTam,
    conteudo = MA.conteudo, esc = MA.esc, finBRL = MA.finBRL, finalSemCritico = MA.finalSemCritico, fxCb0 = MA.fxCb0, fxMoeda = MA.fxMoeda, ic = MA.ic, itens = MA.itens, motorPrende = MA.motorPrende,
    pega = MA.pega, perHoje = MA.perHoje, stCampo = MA.stCampo, stCss = MA.stCss, stDialogo = MA.stDialogo;
  /* o que vem dos arquivos de antes (cobranca-recorrente-1.js) */
  var CRP = NS.CRP, CRP_OBJ = NS.CRP_OBJ, crpBr = NS.crpBr, crpDias = NS.crpDias, crpDiasTx = NS.crpDiasTx, crpDoc = NS.crpDoc, crpDocMin = NS.crpDocMin, crpIso = NS.crpIso, crpLista = NS.crpLista,
    crpMes = NS.crpMes, crpPag = NS.crpPag, crpParcelas = NS.crpParcelas, crpRec = NS.crpRec, crpSoma = NS.crpSoma, crpTudo = NS.crpTudo;
  /* o que vem dos arquivos de depois: chamado só em uso, quando os três já chegaram */
  function crxCopia() { return NS.crxCopia.apply(this, arguments); }
  /* ===== financeiro-cobranca-recorrente-janelas ===== As janelas da cobrança recorrente (D-96, entrega 3; PM do Financeiro, 09/12/2026). O que cada janela
     da produção mostra, pede e faz (Auvo_Suite origin/master, Views/Contratos: ModalSuspenderContrato, ModalReativarContrato, ModalEncerrarContrato,
     ModalRenovarContrato, ModalReajustarValor, ModalGerarCobrancas e ModalBaixarBoletos; Scripts/Pages/contratos: contratoStatus.js, contratoRenovacao.js,
     reajusteContrato.js, contratoReajuste.js e contratoCobranca.js; textos de Translate.resx), na Aba de ação do DS (t-aba-acao): o nome da ação no topo
     escuro e, logo abaixo, o cartão da cobrança recorrente; só o corpo rola; no rodapé, o motivo à esquerda, Cancelar e o botão que repete o verbo,
     apagado enquanto falta algo; × e Esc fecham, com «Descartar alterações?» se algo mudou; o foco vai ao primeiro campo e volta ao botão que abriu.
     O que só confirma vai no Diálogo de confirmação do DS, com o foco no «Voltar»: Cancelar boletos, Excluir e Não renovar (a produção confirma os três).
     Entram pelo «Mais opções» da página, pelo ⋮ do card na lista (o mesmo «mais» do dado), pelos botões do aviso no alto do Resumo (Renovar, Reativar e
     Não renovar) e pelo «Gerar documentos de cobrança» do bloco Parcelas. O efeito vale na tela até recarregar: status, parcelas removidas e geradas,
     valor, documentos e o «Mais opções» de cada status (BotoesAcao.cshtml; StatusContratoModel.cs). «Contrato», nos textos da produção, vira «cobrança
     recorrente». Regras em detalhe-contrato.feature (comentário D-96). */
  var CRJ = { w: null, volta: null };
  var CRJ_PER = { 1: ['mensal', 'mensais'], 2: ['bimestral', 'bimestrais'], 3: ['trimestral', 'trimestrais'], 6: ['semestral', 'semestrais'], 12: ['anual', 'anuais'] };
  var CRJ_MOT = ['Pedido do cliente', 'Inadimplência', 'Serviço concluído', 'Troca por outra cobrança recorrente', 'Outro']; /* ModalEncerrarContrato.cshtml: os motivos 1 a 5 */
  var CRJ_DL = ['Cancelar boletos', 'Excluir', 'Não renovar', 'Duplicar', 'Exportar', 'Exportar parcelas']; /* Duplicar: abre o cadastro com a cópia (08x, D-96 entrega 4a) */
  function crjHoje() { return perHoje(); }
  function crjR2(n) { return Math.round(n * 100) / 100; }
  /* número digitado: 1.234,56, 1234,56 ou 5,5; o sinal de menos sai (reajusteContrato.js:17-21) */
  function crjNum(s) { var x = String(s == null ? '' : s).trim().replace(/^R\$\s*/, '').replace(/[-−\s]/g, ''); if (x === '') return null;
    x = /,/.test(x) ? x.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(x) ? x.replace(/\./g, '') : x; return /^\d*\.?\d+$/.test(x) ? +x : NaN; }
  function crjAno(iso, k) { var y = +iso.slice(0, 4) + k, m = +iso.slice(5, 7); return y + '-' + iso.slice(5, 7) + '-' + ('0' + Math.min(+iso.slice(8, 10), new Date(y, m, 0).getDate())).slice(-2); }
  function crjPer(r, n) { var w = CRJ_PER[(r.cad.parc && r.cad.parc.passo) || 1] || CRJ_PER[1]; return w[n === 1 ? 0 : 1]; }
  function crjFaixa(ns) { return ns.length > 1 && ns[ns.length - 1] - ns[0] === ns.length - 1 ? ns[0] + ' a ' + ns[ns.length - 1] : crpLista(ns); }

  /* ---------- as parcelas guardadas uma a uma (vencimento e valor), para remover, gerar e reajustar ---------- */
  function crjMat(r) { var P = r.cad.parc; if (!P.venc) { P.venc = []; P.val = []; for (var i = 1; i <= P.n; i++) { P.venc.push(crpMes(P.p1, (i - 1) * (P.passo || 1))); P.val.push(r.valorN); } } return P; }
  function crjRemap(r, map) { var P = r.cad.parc, nf = r.cad.nf || {}, re = function (L) { return (L || []).map(function (x) { return map[x]; }).filter(Boolean); };
    P.rec = re(P.rec); P.semDoc = re(P.semDoc); P.emit = re(P.emit); P.cancD = re(P.cancD); P.recus = re(P.recus); if (nf.canc) nf.canc = re(nf.canc); if (nf.erro) nf.erro = re(nf.erro);
    P.conc = re(P.conc); ['recEm', 'aj', 'obsP', 'pg', 'anxR', 'fDe'].forEach(function (k) { if (!P[k]) return; var o = {}; Object.keys(P[k]).forEach(function (x) { if (map[x]) o[map[x]] = P[k][x]; }); P[k] = o; }); } /* aj, obsP, pg, anxR e fDe: o ajuste, a observação, o recebimento à mão, os anexos do recebimento de cada parcela (08v) e a forma com que a parcela recebida foi paga (08x) */
  function crjTira(r, tira) { var P = crjMat(r), map = {}, k = 0, V = [], X = [];
    P.venc.forEach(function (v, i) { if (tira.indexOf(i + 1) >= 0) return; map[i + 1] = ++k; V.push(v); X.push(P.val[i]); }); P.venc = V; P.val = X; P.n = V.length; crjRemap(r, map); }
  /* junta parcelas novas (vencimento que já tem parcela não repete) e põe tudo na ordem do vencimento */
  function crjJunta(r, novos, valor) { var P = crjMat(r), L = P.venc.map(function (v, i) { return { v: v, x: P.val[i], o: i + 1 }; }), map = {};
    (novos || []).forEach(function (v) { if (P.venc.indexOf(v) < 0) L.push({ v: v, x: valor, o: 0 }); }); L.sort(function (a, b) { return a.v < b.v ? -1 : a.v > b.v ? 1 : a.o - b.o; });
    L.forEach(function (y, i) { if (y.o) map[y.o] = i + 1; }); P.venc = L.map(function (y) { return y.v; }); P.val = L.map(function (y) { return y.x; }); P.n = L.length; crjRemap(r, map); }
  /* o calendário (contratoRenovacao.js:151-177): o dia da cobrança no mês do início e depois na periodicidade; no mês sem esse dia, o último dia do mês */
  /* 12/12 (2ª passada, volta 26): o vencimento cai no mês do início; se ficar antes do início, vai para o mês seguinte; dali soma a periodicidade até o fim, como a produção
     (CalendarioParcelasContrato.cs, VencimentosNoPeriodo; contratoRenovacao.js:151-172; a Reativação usa a mesma conta, contratoStatus.js:241-247). Antes, o que ficava antes do
     início pulava uma periodicidade inteira (trimestral: 05/01 em vez de 05/11). Na mensal e no cadastro (início no dia 1º) nada muda */
  function crjCal(r, ini, fim) { var c = r.cad, passo = (c.parc && c.parc.passo) || 1, y = +ini.slice(0, 4), mm = +ini.slice(5, 7) - 1, L = [],
      em = function (k) { var yy = y + Math.floor(k / 12), m2 = k % 12, d = Math.min(c.dia || 1, new Date(yy, m2 + 1, 0).getDate()); return yy + '-' + ('0' + (m2 + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }, iso = em(mm);
    if (iso < ini) iso = em(++mm);
    for (var k = 0; k < 240 && iso <= fim; k++) { L.push(iso); mm += passo; iso = em(mm); }
    return L; }
  function crjGeradas(r, L, valor) { var v = finBRL(valor); if (!L.length) return '';
    return L.length === 1 ? '1 parcela de ' + v + ', com vencimento em ' + crpBr(L[0]) : L.length + ' parcelas ' + crjPer(r, L.length) + ' de ' + v + ', de ' + crpBr(L[0]) + ' a ' + crpBr(L[L.length - 1]); }
  /* o novo valor da cobrança recorrente reajusta os serviços na mesma proporção */
  function crjValor(r, v1) { var k = r.valorN ? v1 / r.valorN : 1; r.valorN = v1; (r.cad.servs || []).forEach(function (s) { s[2] = crjR2(s[2] * k); });
    (r.cels || []).forEach(function (x) { if (x.r === 'Valor') x.v = finBRL(v1); }); }
  /* o «Mais opções» de cada status (BotoesAcao.cshtml; StatusContratoModel.cs:110-123): Reajustar, Suspender e Renovar só na Ativa; Reativar só na
     Suspensa; Encerrar na Ativa e na Suspensa, sem encerramento agendado; Renovar também na Encerrada por fim da vigência; Baixar boletos com
     documento; Cancelar boletos com boleto ou Pix em aberto; Excluir só sem parcela recebida e sem boleto ou Pix ativo, e o cancelado não conta (BotoesAcao.cshtml, podeExcluir) */
  function crjMais(r) { var c = r.cad, fv = c.motivo === 'Fim da vigência', T = crpTudo(r);
    var cab = r.st === 'Ativo' ? ['Reajustar valor', 'Renovar', 'Duplicar', 'Suspender', 'Encerrar'] : r.st === 'Suspenso' ? ['Duplicar', 'Reativar', 'Encerrar'] : fv ? ['Renovar', 'Duplicar'] : ['Duplicar'];
    if (c.suspAg) cab = cab.filter(function (x) { return x !== 'Suspender'; }); if (c.encAg) cab = cab.filter(function (x) { return x !== 'Encerrar' && x !== 'Suspender'; });
    var doc = T.L.some(function (p) { return p.ds && p.ds !== 'recusado' || p.cd; }), ab = T.L.some(function (p) { return p.ds === 'emitido'; }), exc = !T.L.some(function (p) { return p.rec || p.pp || p.ds && p.ds !== 'recusado'; }); /* o recusado não é documento (08t) */ /* nem recebida em parte (08v) */
    var meio = (doc ? ['Baixar boletos'] : []).concat(ab ? ['Cancelar boletos'] : []);
    cab = ['Editar'].concat(cab); /* D-124 (19/12/2026): «Editar» também no Mais opções da página, como a produção (o ⋮ do card segue sem ele: Editar e Excluir só na página, #1118-discovery-29) (BotoesAcao.cshtml:35/53/61); na encerrada fica desabilitado, com a dica (cobranca-recorrente-3.js) */
    return cab.concat(['-'], meio, meio.length ? ['-'] : [], ['Exportar', 'Exportar parcelas'], exc ? ['-', 'Excluir'] : []); }
  /* o card da lista acompanha: cor e ícone do status, a etiqueta, «Termina em» ou «Encerrada em», a vigência */
  function crjVisual(r) { var c = r.cad, V = { Ativo: ['verde', 'admin-ponta-ativo'], Suspenso: ['amarelo', 'st-aguardando'], Encerrado: ['cinza', 'st-inativo'] }[r.st], dd = crpDias(crjHoje(), crpIso(c.fim));
    if (V) { r.cor = V[0]; r.icone = V[1]; }
    r.alertas = r.st === 'Suspenso' ? ['Suspensa desde ' + c.susp] : r.st === 'Encerrado' && c.motivo === 'Fim da vigência' ? ['Fim da vigência em ' + (c.enc || c.fim)] : [];
    (r.cels || []).forEach(function (x) { if (!/^(Termina em|Encerrada em)$/.test(x.r)) return;
      if (r.st === 'Encerrado') { x.r = 'Encerrada em'; x.v = c.enc || c.fim; x.tipo = 'data'; } else { x.r = 'Termina em'; x.v = crpDiasTx(Math.max(0, dd)); x.tipo = r.st === 'Ativo' && dd <= 30 ? 'vigencia-fim' : 'texto'; } });
    r.vigTerm = r.st !== 'Encerrado' && dd >= 0 && dd <= 30; /* 12/12 (volta 31): a suspensa também conta, como a produção (CriteriosVigenciaContrato.cs:23-31) */ ((r.ab || {}).secoes || []).forEach(function (s) { if (s[0] === 'Vigência') s[2] = c.ini + ' a ' + c.fim; }); }

  /* ---------- a aba ---------- */
  function crjCss() { if (document.getElementById('crj-estilo')) return; var s = document.createElement('style'); s.id = 'crj-estilo'; s.textContent = [
    /* UI-1 (D-102), conferência de 09/12: o corpo em uma coluna. O .cr-corpo.dados (ds/criar.css) é a grade de duas colunas do Criar, feita para os dois
       [data-cr-col]; aqui cada bloco caía numa coluna e as linhas dividiam a altura (vão na esquerda, o resumo do reajuste por cima da tabela) */
    '#crj-aba .cr-corpo{display:block}',
    '#crj-aba .crj-g{display:grid;grid-template-columns:repeat(2,minmax(0,280px));gap:var(--md-sys-space-16);margin:0 0 var(--md-sys-space-16)}',
    '#crj-aba .crj-rj{display:flex;align-items:flex-end;flex-wrap:wrap;gap:var(--md-sys-space-12);margin:0 0 var(--md-sys-space-16)}#crj-aba .crj-rj .cr-c{width:200px}',
    '#crj-aba .crj-tx{margin:0 0 var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-secundario)}',
    '#crj-aba .crj-res{margin:var(--md-sys-space-16) 0 0}#crj-aba .crj-res ul,#crj-aba .crj-res ol{margin:0;padding-left:var(--md-sys-space-24)}#crj-aba .crj-res li+li{margin-top:var(--md-sys-space-4)}',
    '#crj-aba .crj-lin{display:flex;align-items:flex-end;justify-content:space-between;gap:var(--md-sys-space-16);margin:0 0 var(--md-sys-space-12)}#crj-aba .crj-lin .cr-c{width:220px}',
    '#crj-aba .crj-cont{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}',
    '#crj-aba .crj-tab .li-cab,#crj-aba .crj-tab .li-lin{gap:var(--md-sys-space-8);align-items:center}#crj-aba .crj-tab .li-in{width:100%;box-sizing:border-box}',
    '#crj-aba .crj-tab .li-tp{display:block;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}#crj-aba .crj-tab input[type=date]{margin-top:var(--md-sys-space-4)}',
    '#crj-aba .crj-ok{color:var(--sucesso-texto)}#crj-aba .crj-cz{color:var(--texto-secundario)}#crj-aba .crj-tab [aria-invalid=true]{border-color:var(--risco-texto)}',
    '.ds-dialogo .crj-dl-c{margin-top:var(--md-sys-space-12)}.ds-dialogo .crj-dl-c [aria-invalid=true]{border-color:var(--risco-texto)}',
    '#crj-aba .crv-anx{list-style:none;margin:0 0 var(--md-sys-space-8);padding:0}#crj-aba .crv-anx li{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);padding:var(--md-sys-space-4) 0}' /* os anexos do recebimento (08v) */
  ].join('\n'); document.head.appendChild(s); }
  function crjTopo(r) { var t = r.id + ' · ' + r.titulo;
    return '<div class="ag2-topo" data-ds-candidato="Topo da aba de ação" data-ds-zona="topo-objeto"><span class="ag2-topo-id"><span class="ag2-topo-ic">' + ic('financeiro') + '</span>' +
      '<span class="ag2-topo-tx"><b title="' + esc(t) + '">' + esc(t) + '</b><span>' + esc(r.cli || '') + '</span></span></span><span class="ag2-topo-dados"><span><b>' + esc(r.st) + '</b></span></span></div>'; }
  /* o resumo «O que muda com…» (amarelo na suspensão e no encerramento, como a produção; os outros no aviso neutro) */
  function crjRes(W) { var x = CRJ_J[W.k].res ? CRJ_J[W.k].res(W) : null; if (!x) return '';
    var lis = function (L) { return L.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''); };
    return '<div class="st-aviso crj-res' + (x.at ? ' st-at' : '') + '" id="crj-res"><b>' + esc(x.tit) + '</b>' + (x.p ? '<p>' + esc(x.p) + '</p>' : x.ol ? '<ol>' + lis(x.L) + '</ol>' : '<ul>' + lis(x.L) + '</ul>') + (x.pe ? '<p>' + esc(x.pe) + '</p>' : '') + '</div>'; }
  function crjHtml(W) { var J = CRJ_J[W.k];
    return '<section id="crj-aba" class="cr" data-crj-aba="' + esc(W.k) + '" role="dialog" aria-modal="true" aria-labelledby="crj-tt" data-ds="Aba de ação" tabindex="-1"><header class="cr-topo"><div><h2 id="crj-tt">' + esc(J.tit || W.k) + '</h2></div>' +
      '<button type="button" class="cr-x" aria-label="Fechar" data-crj-x="">×</button></header>' + crjTopo(W.r) + '<div class="cr-corpo" id="crj-corpo">' + J.corpo(W) + '</div>' +
      '<footer class="cr-rod" data-ds="Rodapé com botões"><span class="msg" id="crj-msg" role="status" aria-live="polite"></span><button type="button" class="cr-b0" data-crj-cancela="">Cancelar</button>' +
      '<button type="button" class="' + (J.destr ? 'ds-botao-destrutivo' : 'cr-b1') + '" data-crj-ok="" aria-describedby="crj-msg">' + esc(J.ok(W)) + '</button></footer></section>'; }
  function crjRodape() { var W = CRJ.w, J = W && CRJ_J[W.k], m = $('#crj-msg'), b = $('#crj-aba [data-crj-ok]'); if (!J || !m || !b) return; var f = J.falta(W) || '';
    m.textContent = f; m.title = f; m.classList.toggle('err', !!f && !!W.tentou); b.setAttribute('aria-disabled', String(!!f)); b.textContent = J.ok(W); if (f) b.title = f; else b.removeAttribute('title'); }
  function crjVivo() { var W = CRJ.w, a = $('#crj-aba'); if (!W || !a) return; var r0 = a.querySelector('#crj-res'); if (r0) r0.outerHTML = crjRes(W); if (CRJ_J[W.k].vivo) CRJ_J[W.k].vivo(W, a); crjRodape(); }
  function crjSel(x) { if (x.id) return '#' + x.id; var at = ['data-crj-tipo', 'data-crj-m']; for (var i = 0; i < at.length; i++) if (x.hasAttribute(at[i])) return '[' + at[i] + '="' + x.getAttribute(at[i]) + '"]'; return x.hasAttribute('data-crj-todas') ? '[data-crj-todas]' : null; }
  function crjDesenha(foco) { var W = CRJ.w; if (!W) return; var a = $('#crj-aba'), c0 = a && a.querySelector('.cr-corpo'), sc = c0 ? c0.scrollTop : 0, ae = document.activeElement, fs = foco || (ae && a && a.contains(ae) ? crjSel(ae) : null);
    if (a) a.outerHTML = crjHtml(W); else document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-crj=""></div>' + crjHtml(W));
    a = $('#crj-aba'); var c = a.querySelector('.cr-corpo'); if (c && sc) c.scrollTop = sc; var f = fs ? a.querySelector(fs) : null;
    if (!f) f = a.querySelector('.cr-corpo input:not([disabled]):not([type=checkbox]), .cr-corpo select, .cr-corpo textarea, .cr-corpo input:not([disabled]), .cr-corpo button') || a; try { f.focus({ preventScroll: !!fs }); } catch (e) { f.focus(); } crjRodape(); }
  function crjAbre(k, r, x) { if (!r || !CRJ_J[k]) return; stCss(); crjCss(); var v = $('#crj-aba'), fu = $('#cr-fundo[data-crj]'); if (v) v.remove(); if (fu) fu.remove();
    CRJ.w = Object.assign({ k: k, r: r, sujo: false, tentou: 0, err: {} }, CRJ_J[k].ini(r, x)); crjDesenha(); } /* x: a parcela, nas janelas do ⋮ da parcela (08v) */
  function crjFecha(semFoco) { var a = $('#crj-aba'), f = $('#cr-fundo[data-crj]'); if (a) a.remove(); if (f) f.remove(); CRJ.w = null; if (!semFoco) crjVolta(); }
  function crjVolta() { var x = (CRJ.volta && $(CRJ.volta)) || $('#conteudo [data-det-mais]'); if (x && x.focus) x.focus(); }
  function crjCancela() { var W = CRJ.w; if (!W) return; if (!W.sujo) return crjFecha(); /* t-aba-acao aba-26: o mesmo diálogo das abas de criar (12-criar) */
    stDialogo('Descartar alterações?', '<p class="ds-dialogo-tx">O que você mudou nesta aba não foi salvo.</p>', [['Continuar editando', 'cr-b0', null], ['Descartar', 'cr-b1', function () { crjFecha(); }]], 'alertdialog'); }
  function crjOk() { var W = CRJ.w, J = W && CRJ_J[W.k]; if (!J) return; var f = J.falta(W);
    if (f) { W.tentou = 1; if (J.marca) { J.marca(W); crjDesenha('[aria-invalid="true"]'); } else crjRodape(); return; }
    J.faz(W); }
  /* depois do efeito: a lista e a página se redesenham, o foco volta a quem abriu e vem o aviso */
  function crjDepois(r, aviso) { crjVisual(r); r.mais = crjMais(r); crjSync(r); crjFecha(true); if (typeof DET !== 'undefined') DET.mais = false; E.mais = null; conteudo(); crjVolta(); acxAviso(aviso); }
  /* a página guarda uma cópia do registro ao abrir (itensBrutos, 01-nucleo): ela recebe o status, o «Mais opções» e o resto */
  function crjSync(r) { var t = E.tela; if (!t || !t.card || !t.card.d || t.card.d.id !== r.id) return; if (t.card.d !== r) Object.keys(r).forEach(function (k) { t.card.d[k] = r[k]; });
    /* o tipo do card (status, cor, ícone, ⋮) é resolvido uma vez, ao abrir (tipoDoItem, 02-comercial e 08-financeiro): resolve de novo com o dado novo */
    var L = TELAS['cobrancas-recorrentes'], tp = L && L.tipos && L.tipos.recorrente; if (tp && window.MOTOR_EXT.tipoDoItem) t.card.tipo = finalSemCritico(window.MOTOR_EXT.tipoDoItem(tp, t.card.d)); }
  function crjCampo(W, id, rot, o) { var k = o.fk; return stCampo('crj-' + id, rot, W[k], Object.assign({ err: !!W.err[k], errTx: W.err[k] || '' }, o)); }
  function crjFalta(L) { return L.length ? 'Falta preencher: ' + (L.length > 2 ? L.slice(0, 2).join(', ') + ' e mais ' + (L.length - 2) : crpLista(L)) + '.' : ''; }
  function crjTipo(W) { return '<div class="ds-chips" role="radiogroup" aria-label="Tipo do reajuste" data-ds="Chip de escolha única">' + [['%', 'Percentual'], ['R$', 'Valor em reais']].map(function (f) { var on = W.tipo === f[0];
    return '<button type="button" class="ds-chip-filtro" role="radio" aria-checked="' + on + '" aria-label="' + f[1] + '" tabindex="' + (on ? 0 : -1) + '" data-crj-tipo="' + f[0] + '">' + f[0] + '</button>'; }).join('') + '</div>'; }
  /* trocar % e R$ converte o número sobre o valor atual, sem arredondar (reajusteContrato.js:68-83) */
  /* 12/12 (2ª passada, voltas 27 e 28): no Reajustar valor o reajuste guarda o sinal (−7 abaixa R$ 7,00), como o lerNumero da produção (contratoReajuste.js:431-438); o
     descarte do sinal (crjNum, crjCalc) segue só na Renovação (reajusteContrato.js:17-21). Reajuste vazio ou que não é número não calcula: as linhas ficam sem valor novo
     e o botão fica desabilitado (contratoReajuste.js:130 e :161) */
  function crjNumS(s) { var x = String(s == null ? '' : s).trim().replace(/^R\$\s*/, '').replace(/−/g, '-').replace(/\s/g, ''), n = crjNum(x); return n == null || isNaN(n) ? n : /^-/.test(x) ? -n : n; }
  function crjCalcRj(W, v) { var x = crjNumS(W.x); if (x == null || isNaN(x)) return null; return crjR2(W.tipo === 'R$' ? v + x : v * (1 + x / 100)); }
  function crjTipoTroca(t) { var W = CRJ.w; if (!W || W.tipo === t) return; var x = W.k === 'Reajustar valor' ? crjNumS(W.x) : crjNum(W.x), b = W.r.valorN;
    if (x != null && !isNaN(x) && b) W.x = String(+(t === 'R$' ? b * x / 100 : x / b * 100).toFixed(10)).replace('.', ','); W.tipo = t; W.sujo = true; crjDesenha('[data-crj-tipo="' + t + '"]'); }
  function crjCalc(W, v) { var x = crjNum(W.x); if (x == null || isNaN(x)) return v; return crjR2(W.tipo === 'R$' ? v + x : v * (1 + x / 100)); }
  function crjMarca(W, k, rot) { W.err[k] = 'Preencha ' + rot + '.'; }

  /* ---------- as janelas ---------- */
  var CRJ_SUSP_FIM = 'O fim da suspensão precisa ser igual ou depois do início.';
  var CRJ_J = {
    /* ModalSuspenderContrato.cshtml; contratoStatus.js:118-205 */
    'Suspender': { ok: function () { return 'Suspender'; }, ini: function () { return { de: '', ate: '' }; },
      corpo: function (W) { return '<div class="crj-g">' + crjCampo(W, 'de', 'Suspender a partir de', { fk: 'de', req: 1, tipo: 'date' }) + crjCampo(W, 'ate', 'Suspender até', { fk: 'ate', tipo: 'date', dica: 'Sem data, a cobrança recorrente fica suspensa até ser reativada' }) + '</div>' + crjRes(W); },
      /* 12/12 (2ª passada, volta 29): o fim antes do início é recusado com a frase da produção (ContratoCommandHandle.Status.cs:120-123); antes, virava «Suspensão agendada.» */
      falta: function (W) { return !W.de ? crjFalta(['Suspender a partir de']) : W.ate && W.ate < W.de ? CRJ_SUSP_FIM : ''; },
      marca: function (W) { if (!W.de) crjMarca(W, 'de', 'Suspender a partir de'); else if (W.ate && W.ate < W.de) W.err.ate = CRJ_SUSP_FIM; },
      tira: function (W) { return crpTudo(W.r).L.filter(function (p) { return !p.rec && p.venc >= W.de && (!W.ate || p.venc <= W.ate); }); },
      res: function (W) { var T = 'O que muda com a suspensão'; if (!W.de) return { tit: T, at: 1, p: 'Informe a data de início da suspensão.' }; if (W.ate && W.ate < W.de) return { tit: T, at: 1, p: CRJ_SUSP_FIM };
        var r = W.r, a = crpBr(W.de), b = W.ate ? crpBr(W.ate) : '', per = b ? 'de ' + a + ' a ' + b : 'a partir de ' + a, L = CRJ_J.Suspender.tira(W), X = [];
        X.push(!L.length ? 'Nenhuma parcela vence ' + per + '.' : L.length === 1 ? 'A parcela ' + per + ' (' + crpBr(L[0].venc) + ') é removida.' : 'As ' + L.length + ' parcelas ' + per + ' (' + crpLista(L.map(function (p) { return crpBr(p.venc); })) + ') são removidas.');
        if (L.length) X.push(crjDocs(r, L));
        X.push('Durante a suspensão, nenhuma rotina de boleto, Pix ou nota considera a cobrança recorrente.');
        X.push(b ? 'Em ' + crpBr(crpSoma(W.ate, 1)) + ', a cobrança recorrente volta ao status Ativo sozinha e segue com as parcelas seguintes, que não mudam.' : 'A cobrança recorrente fica suspensa até ser reativada. Ao reativar, as parcelas que faltam até o fim da vigência são geradas.');
        X.push('A vigência não muda.'); return { tit: T, at: 1, L: X }; },
      faz: function (W) { var r = W.r, c = r.cad, ag = W.de > crjHoje(); crjTira(r, CRJ_J.Suspender.tira(W).map(function (p) { return p.n; }));
        if (ag) c.suspAg = { de: crpBr(W.de), ate: W.ate ? crpBr(W.ate) : '' }; else { r.st = 'Suspenso'; c.susp = crpBr(W.de); c.suspAte = W.ate ? crpBr(W.ate) : ''; delete c.suspAg; }
        crjDepois(r, ag ? 'Suspensão agendada.' : 'Cobrança recorrente suspensa.'); } },
    /* ModalReativarContrato.cshtml; contratoStatus.js:211-327: a data vai até o fim da vigência ou, antes dele, até a volta já marcada */
    'Reativar': { ok: function () { return 'Reativar'; }, ini: function () { return { data: crjHoje() }; },
      corpo: function (W) { return '<div class="crj-g">' + crjCampo(W, 'data', 'Reativar a partir de', { fk: 'data', req: 1, tipo: 'date' }) + '</div>' + crjRes(W); },
      recusa: function (W) { var c = W.r.cad, fim = crpIso(c.fim), volta = c.suspAte ? crpSoma(crpIso(c.suspAte), 1) : '';
        if (W.data > fim) return 'A data da reativação precisa ser até o fim da vigência (' + c.fim + ').';
        if (volta && volta < fim && W.data > volta) return 'A cobrança recorrente já volta ao status Ativo em ' + crpBr(volta) + '. Informe uma data até essa.'; return ''; },
      gera: function (W) { var r = W.r, P = crjMat(r); return crjCal(r, W.data, crpIso(r.cad.fim)).filter(function (v) { return P.venc.indexOf(v) < 0; }); },
      falta: function (W) { return !W.data ? crjFalta(['Reativar a partir de']) : CRJ_J.Reativar.recusa(W); }, marca: function (W) { if (!W.data) crjMarca(W, 'data', 'Reativar a partir de'); },
      res: function (W) { var T = 'O que muda com a reativação'; if (!W.data) return { tit: T, p: 'Informe a data da reativação.' }; var rc = CRJ_J.Reativar.recusa(W); if (rc) return { tit: T, p: rc };
        var r = W.r, G = CRJ_J.Reativar.gera(W), g = crjGeradas(r, G, r.valorN);
        return { tit: T, L: [W.data > crjHoje() ? 'Em ' + crpBr(W.data) + ', a cobrança recorrente volta ao status Ativo sozinha. Até lá, continua suspensa.' : 'A cobrança recorrente volta ao status Ativo em ' + crpBr(W.data) + '.',
          g ? 'São geradas as parcelas que faltam até o fim da vigência (' + r.cad.fim + '): ' + g + '.' : 'Nenhuma parcela falta até o fim da vigência (' + r.cad.fim + ').', 'Boletos, Pix e notas fiscais voltam a seguir a configuração da cobrança recorrente.'] }; },
      faz: function (W) { var r = W.r, c = r.cad, G = CRJ_J.Reativar.gera(W), n = G.length, ag = W.data > crjHoje(); crjJunta(r, G, r.valorN);
        if (ag) c.suspAte = crpBr(crpSoma(W.data, -1)); else { r.st = 'Ativo'; c.susp = c.suspAte = ''; }
        crjDepois(r, (ag ? 'Reativação agendada.' : 'Cobrança recorrente reativada.') + (n === 1 ? ' 1 parcela gerada.' : n ? ' ' + n + ' parcelas geradas.' : '')); } },
    /* ModalEncerrarContrato.cshtml; contratoStatus.js:61-112 (o botão é o de perigo, como lá) */
    'Encerrar': { destr: 1, ok: function () { return 'Encerrar'; }, ini: function () { return { data: crjHoje(), mot: CRJ_MOT[0], desc: '' }; },
      corpo: function (W) { return '<div class="crj-g">' + crjCampo(W, 'data', 'Encerrar a partir de', { fk: 'data', req: 1, tipo: 'date' }) + crjCampo(W, 'mot', 'Motivo', { fk: 'mot', req: 1, ops: CRJ_MOT }) +
        (W.mot === 'Outro' ? crjCampo(W, 'desc', 'Descreva o motivo', { fk: 'desc', req: 1, max: 200 }) : '') + '</div>' + crjRes(W); },
      falta: function (W) { return crjFalta([!W.data && 'Encerrar a partir de', !W.mot && 'Motivo', W.mot === 'Outro' && !String(W.desc || '').trim() && 'Descreva o motivo'].filter(Boolean)); },
      marca: function (W) { if (!W.data) crjMarca(W, 'data', 'Encerrar a partir de'); if (!W.mot) crjMarca(W, 'mot', 'Motivo'); if (W.mot === 'Outro' && !String(W.desc || '').trim()) crjMarca(W, 'desc', 'Descreva o motivo'); },
      res: function (W) { var T = 'O que muda com o encerramento'; if (!W.data) return { tit: T, at: 1, p: 'Informe a data do encerramento.' }; var d = crpBr(W.data), fut = W.data > crjHoje();
        return { tit: T, at: 1, ol: 1, L: ['Os boletos e Pix das parcelas não pagas com vencimento a partir de ' + d + ' são cancelados no banco.', 'Essas parcelas são removidas e deixam de aparecer nos relatórios financeiros.',
          (fut ? 'Em ' + d + ', a' : 'A') + ' cobrança recorrente passa a encerrada e deixa de gerar boletos, Pix e notas fiscais. Ela não pode mais ser editada, mas pode ser duplicada.'],
          pe: 'Não mudam: parcelas pagas, notas fiscais emitidas e parcelas vencidas antes de ' + d + ', que continuam em aberto para cobrança.' }; },
      faz: function (W) { var r = W.r, c = r.cad, m = W.mot === 'Outro' ? W.desc.trim() : W.mot; crjTira(r, crpTudo(r).L.filter(function (p) { return !p.rec && p.venc >= W.data; }).map(function (p) { return p.n; }));
        if (W.data > crjHoje()) { c.encAg = { d: crpBr(W.data), m: m }; crjDepois(r, 'Encerramento agendado para ' + crpBr(W.data) + '.'); return; }
        r.st = 'Encerrado'; c.enc = crpBr(W.data); c.motivo = m; c.susp = c.suspAte = ''; delete c.suspAg; delete c.encAg; crjDepois(r, 'Cobrança recorrente encerrada.'); } },
    /* ModalRenovarContrato.cshtml; contratoRenovacao.js:52-233; reajusteContrato.js */
    'Renovar': { ok: function () { return 'Renovar'; }, ini: function (r) { var i = crpSoma(crpIso(r.cad.fim), 1); return { ini: i, fim: crpSoma(crjAno(i, 1), -1), rj: true, tipo: '%', x: '' }; },
      erro: function (W) { var lim = crpSoma(crjAno(W.ini, 5), -1); return !W.fim ? 'Informe o fim do novo período.' : W.fim <= W.ini ? 'O fim precisa ser depois do início do novo período.' : W.fim > lim ? 'O novo período pode ter no máximo 5 anos. Informe um fim até ' + crpBr(lim) + '.' : ''; },
      corpo: function (W) { var e = CRJ_J.Renovar.erro(W);
        return '<p class="crj-tx">A cobrança recorrente continua a mesma, com um período novo. Número, histórico e parcelas anteriores não mudam.</p><div class="crj-g">' + stCampo('crj-ini', 'Início do novo período', crpBr(W.ini), { lerSo: 1, dica: 'Dia seguinte ao fim da vigência atual' }) +
          stCampo('crj-fim', 'Fim do novo período', W.fim, { fk: 'fim', req: 1, tipo: 'date', err: !!e, errTx: e, dica: e ? '' : 'Até 5 anos depois do início' }) + '</div>' +
          '<label class="cr-chk"><input type="checkbox" id="crj-rjc"' + (W.rj ? ' checked' : '') + '><span>Reajustar o valor no novo período</span></label>' +
          (W.rj ? '<div class="crj-rj" style="margin-top:var(--md-sys-space-12)">' + crjCampo(W, 'x', 'Reajuste', { fk: 'x', mon: 1 }) + crjTipo(W) + '</div>' : '') + crjRes(W); },
      vivo: function (W, a) { var e = CRJ_J.Renovar.erro(W), cx = a.querySelector('[data-st-c="crj-fim"]'); if (!cx) return; cx.classList.toggle('err', !!e); var m = cx.querySelector('.m'), d = cx.querySelector('.d'), i = cx.querySelector('input');
        if (i) { if (e) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); } if (m) m.remove(); if (d) d.remove();
        cx.insertAdjacentHTML('beforeend', e ? '<p class="m" role="alert">' + esc(e) + '</p>' : '<div class="d">Até 5 anos depois do início</div>'); },
      falta: function (W) { return CRJ_J.Renovar.erro(W); }, marca: function () {},
      res: function (W) { var T = 'O que muda com a renovação'; if (CRJ_J.Renovar.erro(W)) return { tit: T, p: 'Informe um fim válido para ver o resultado.' };
        var r = W.r, v0 = r.valorN, v1 = W.rj ? crjCalc(W, v0) : v0, G = crjCal(r, W.ini, W.fim), g = crjGeradas(r, G, v1), X = ['A vigência passa a ser de ' + crpBr(W.ini) + ' a ' + crpBr(W.fim) + '.'];
        X.push(!G.length ? 'Nenhuma parcela vence no novo período.' : (G.length === 1 ? 'É gerada ' : 'São geradas ') + g + '.');
        if (v1 !== v0) X.push('O valor da cobrança recorrente passa de ' + finBRL(v0) + ' para ' + finBRL(v1) + '.', 'Os serviços da cobrança recorrente são reajustados na mesma proporção.');
        X.push('Boletos, Pix e notas fiscais seguem a configuração da cobrança recorrente.'); return { tit: T, L: X }; },
      faz: function (W) { var r = W.r, c = r.cad, v0 = r.valorN, v1 = W.rj ? crjCalc(W, v0) : v0; crjJunta(r, crjCal(r, W.ini, W.fim), v1); c.fim = crpBr(W.fim);
        if (v1 !== v0) crjValor(r, v1); if (r.st === 'Encerrado') { r.st = 'Ativo'; c.enc = ''; c.motivo = ''; } delete c.encAg; delete CRP.disp[r.id];
        crjDepois(r, 'Cobrança recorrente renovada até ' + c.fim + '.'); } },
    /* ModalReajustarValor.cshtml; contratoReajuste.js: ficam marcadas as parcelas em aberto e não vencidas; o valor novo de cada uma se troca à mão
       (trava a linha), e desmarcar e marcar de novo volta à conta; as recebidas viram uma linha só, que não muda */
    'Reajustar valor': { ok: function (W) { var n = CRJ_J['Reajustar valor'].marc(W).length; return n === 1 ? 'Reajustar 1 parcela' : n ? 'Reajustar ' + n + ' parcelas' : 'Reajustar'; },
      ini: function (r) { var mk = {}; crpTudo(r).L.forEach(function (p) { if (!p.rec && p.dd >= 0) mk[p.n] = true; }); return { x: '', tipo: '%', mk: mk, nv: {}, lock: {} }; },
      marc: function (W) { return crpTudo(W.r).L.filter(function (p) { return !p.rec && W.mk[p.n]; }); },
      nv: function (W, p) { return W.lock[p.n] ? W.nv[p.n] : crjCalcRj(W, p.v); },
      todas: function (W, on) { crpTudo(W.r).L.forEach(function (p) { if (p.rec) return; W.mk[p.n] = on; if (on) delete W.lock[p.n]; }); },
      corpo: function (W) { var J = CRJ_J['Reajustar valor'], L = crpTudo(W.r).L, n = L.length, doc = crpDoc(W.r), cols = '40px 96px 112px minmax(0,1fr) 128px 140px 120px', rec = L.filter(function (p) { return p.rec; }), ab = L.filter(function (p) { return !p.rec; });
        var c = function (x, cl) { return '<span role="' + (cl === 'h' ? 'columnheader' : 'cell') + '"' + (cl && cl !== 'h' ? ' class="' + cl + '"' : '') + '>' + x + '</span>'; }, st = ' style="grid-template-columns:' + cols + '"';
        var h = '<div class="li-cab" role="row"' + st + '>' + c('<input type="checkbox" data-crj-todas="" aria-label="Marcar todas as parcelas em aberto"' + (ab.length && ab.every(function (p) { return W.mk[p.n]; }) ? ' checked' : '') + (ab.length ? '' : ' disabled') + '>', 'h') +
          ['Parcela', 'Vencimento', 'Situação'].map(function (x) { return c(x, 'h'); }).join('') + '<span role="columnheader" class="li-n">Valor atual (R$)</span><span role="columnheader" class="li-n">Valor novo (R$)</span>' + c('Boleto / Pix', 'h') + '</div>';
        if (rec.length) { var vs = rec.map(function (p) { return p.v; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
          h += '<div class="li-lin" role="row"' + st + '>' + c('<input type="checkbox" disabled aria-label="As parcelas recebidas não mudam">') + c(esc(crjFaixa(rec.map(function (p) { return p.n; })))) + c('—') + c('<span class="crj-ok">' + (rec.length === 1 ? 'Recebida' : 'Recebidas') + '</span>') +
            c(fxMoeda(mn) + (mx !== mn ? ' a ' + fxMoeda(mx) : ''), 'li-n') + c('Não mudam', 'li-n') + c('') + '</div>'; }
        ab.forEach(function (p) { var on = !!W.mk[p.n], rot = 'parcela ' + p.n + '/' + n, v = J.nv(W, p);
          h += '<div class="li-lin" role="row"' + st + '>' + c('<input type="checkbox" data-crj-m="' + p.n + '" aria-label="Marcar a ' + rot + '"' + (on ? ' checked' : '') + '>') + c(p.n + '/' + n) + c(crpBr(p.venc)) + c('<span' + (p.dd < 0 ? ' class="crp-risco"' : '') + '>' + esc(p.sit) + '</span>') + c(fxMoeda(p.v), 'li-n') +
            c('<input class="li-in li-n" id="crj-nv-' + p.n + '" data-crj-nv="' + p.n + '" inputmode="decimal" autocomplete="off" aria-label="Valor novo da ' + rot + '" value="' + (on && v != null && !isNaN(v) ? fxMoeda(v) : '') + '"' + (on ? '' : ' disabled') + '>', 'li-n') +
            c(p.ds === 'emitido' ? esc(doc + ' emitido') : '—') + '</div>'; });
        return '<div class="crj-rj">' + crjCampo(W, 'x', 'Reajuste', { fk: 'x', mon: 1 }) + crjTipo(W) + '</div><p class="crj-tx">Marque as parcelas que recebem o reajuste. O valor novo de cada parcela pode ser alterado na tabela.</p>' +
          '<div class="st-tab crj-tab" role="table" aria-label="Parcelas da cobrança recorrente">' + h + '</div>' + crjRes(W); },
      vivo: function (W, a) { var J = CRJ_J['Reajustar valor']; crpTudo(W.r).L.forEach(function (p) { var i = a.querySelector('#crj-nv-' + p.n); if (!i || i.disabled || W.lock[p.n] || i === document.activeElement) return; var v = J.nv(W, p); i.value = v == null || isNaN(v) ? '' : fxMoeda(v); }); },
      falta: function (W) { var J = CRJ_J['Reajustar valor'], M = J.marc(W), x = crjNumS(W.x); if (!M.length) return 'Marque ao menos uma parcela.';
        if (x == null || isNaN(x)) return crjFalta(['Reajuste']);
        if (M.some(function (p) { var v = J.nv(W, p); return !(v > 0); })) return 'O valor novo de cada parcela marcada precisa ser maior que zero.';
        return crjCalcRj(W, W.r.valorN) > 0 ? '' : 'O valor da cobrança recorrente precisa ser maior que zero.'; },
      res: function (W) { var r = W.r, M = CRJ_J['Reajustar valor'].marc(W), v0 = r.valorN, v1 = crjCalcRj(W, v0), dc = M.filter(function (p) { return p.ds === 'emitido'; });
        var X = [M.length ? 'As parcelas marcadas passam a ter o valor da coluna «Valor novo».' : 'Nenhuma parcela marcada.'];
        if (dc.length) X.push('Parcela marcada com ' + crpDocMin(crpDoc(r)) + ' emitido: ao confirmar, o sistema pergunta se cancela o documento e gera um novo com o valor reajustado.');
        if (v1 != null && v1 > 0 && v1 !== v0) X.push('O valor da cobrança recorrente passa de ' + finBRL(v0) + ' para ' + finBRL(v1) + ' e vale para as próximas parcelas geradas e para a renovação.', 'Os serviços da cobrança recorrente são reajustados na mesma proporção.');
        X.push('Parcelas recebidas não mudam.'); return { tit: 'O que muda com o reajuste', L: X }; },
      faz: function (W) { var M = CRJ_J['Reajustar valor'].marc(W), dc = M.filter(function (p) { return p.ds === 'emitido'; }); if (!dc.length) return crjRjAplica(W, false, {}); crjRjPergunta(W, dc); } },
    /* ModalBaixarBoletos.cshtml; contratoCobranca.js:296-365: abre com os não cancelados marcados */
    'Baixar boletos': { ok: function (W) { var n = CRJ_J['Baixar boletos'].marc(W).length; return n === 1 ? 'Baixar 1 documento' : n ? 'Baixar ' + n + ' documentos' : 'Baixar'; },
      linhas: function (r) { return crpTudo(r).L.filter(function (p) { return p.ds && p.ds !== 'recusado' || p.cd; }); },
      ini: function (r) { var mk = {}; CRJ_J['Baixar boletos'].linhas(r).forEach(function (p) { if (!p.cd) mk[p.n] = true; }); return { mk: mk }; },
      marc: function (W) { return CRJ_J['Baixar boletos'].linhas(W.r).filter(function (p) { return W.mk[p.n]; }); },
      todas: function (W, on) { CRJ_J['Baixar boletos'].linhas(W.r).forEach(function (p) { W.mk[p.n] = on; }); },
      corpo: function (W) { var L = CRJ_J['Baixar boletos'].linhas(W.r), n = crpTudo(W.r).L.length, doc = crpDoc(W.r), cols = '40px 96px 112px 112px minmax(0,1fr)', st = ' style="grid-template-columns:' + cols + '"';
        var h = '<div class="li-cab" role="row"' + st + '><span role="columnheader"><input type="checkbox" data-crj-todas="" aria-label="Marcar todas"' + (L.every(function (p) { return W.mk[p.n]; }) ? ' checked' : '') + '></span><span role="columnheader">Parcela</span><span role="columnheader">Vencimento</span><span role="columnheader">Documento</span><span role="columnheader">Situação</span></div>';
        L.forEach(function (p) { h += '<div class="li-lin" role="row"' + st + '><span role="cell"><input type="checkbox" data-crj-m="' + p.n + '" aria-label="Marcar a parcela ' + p.n + '/' + n + '"' + (W.mk[p.n] ? ' checked' : '') + '></span><span role="cell">' + p.n + '/' + n + '</span><span role="cell">' + crpBr(p.venc) + '</span><span role="cell">' + esc(doc) + '</span>' +
          '<span role="cell">' + (p.cd ? '<span class="crj-cz">Cancelado</span>' : '<span' + (p.rec ? ' class="crj-ok"' : p.dd < 0 ? ' class="crp-risco"' : '') + '>' + esc(p.sit) + '</span>') + '</span></div>'; });
        return '<p class="crj-tx">Escolha as parcelas. Os PDFs dos boletos e dos Pix são baixados juntos, em um arquivo .zip.</p><div class="st-tab crj-tab" role="table" aria-label="Documentos da cobrança recorrente">' + h + '</div>'; },
      falta: function (W) { return CRJ_J['Baixar boletos'].marc(W).length ? '' : 'Marque ao menos uma parcela.'; },
      faz: function (W) { var n = CRJ_J['Baixar boletos'].marc(W).length; crjFecha(); acxAviso('Download iniciado: cobranca-recorrente-' + W.r.id + '-boletos.zip, com ' + (n === 1 ? '1 documento.' : n + ' documentos.')); } },
    /* ModalGerarCobrancas.cshtml; contratoCobranca.js:145-294: «Gerar até a data» marca as parcelas até ela; a vencida só entra com o novo vencimento,
       que marca a linha; a que teve o documento cancelado diz «Substitui o cancelado» */
    'Gerar documentos de cobrança': { ok: function (W) { var n = CRJ_J['Gerar documentos de cobrança'].marc(W).length, pix = crpDoc(W.r) === 'Pix'; return !n ? 'Gerar' : pix ? 'Gerar ' + n + ' Pix' : n === 1 ? 'Gerar 1 boleto' : 'Gerar ' + n + ' boletos'; },
      linhas: function (r) { var doc = crpDoc(r); return crpTudo(r).L.filter(function (p) { return doc && !p.rec && !p.pp && !p.ds; }); }, /* a recebida em parte fica fora (08v) */
      ini: function (r) { var L = CRJ_J['Gerar documentos de cobrança'].linhas(r), h = crjHoje(), fut = L.filter(function (p) { return p.venc >= h; }), ate = fut.length ? fut[fut.length - 1].venc : h, mk = {};
        L.forEach(function (p) { if (p.dd >= 0 && p.venc <= ate) mk[p.n] = true; }); return { ate: ate, mk: mk, nvv: {} }; },
      ok1: function (W, p) { return p.dd >= 0 || (W.nvv[p.n] && W.nvv[p.n] >= crjHoje()); },
      marc: function (W) { var J = CRJ_J['Gerar documentos de cobrança']; return J.linhas(W.r).filter(function (p) { return W.mk[p.n] && J.ok1(W, p); }); },
      todas: function (W, on) { var J = CRJ_J['Gerar documentos de cobrança']; J.linhas(W.r).forEach(function (p) { W.mk[p.n] = on && J.ok1(W, p); }); },
      muda: function (W, k) { if (k !== 'ate' || !W.ate) return; CRJ_J['Gerar documentos de cobrança'].linhas(W.r).forEach(function (p) { if (p.dd >= 0) W.mk[p.n] = p.venc <= W.ate; }); },
      nvv: function (W, n) { var p = crpTudo(W.r).L.filter(function (x) { return x.n === n; })[0]; if (p) W.mk[n] = CRJ_J['Gerar documentos de cobrança'].ok1(W, p); },
      corpo: function (W) { var J = CRJ_J['Gerar documentos de cobrança'], L = J.linhas(W.r), n = crpTudo(W.r).L.length, doc = crpDoc(W.r), cols = '40px 96px minmax(0,1fr) 128px 112px', st = ' style="grid-template-columns:' + cols + '"', hj = crjHoje();
        var h = '<div class="li-cab" role="row"' + st + '><span role="columnheader"><input type="checkbox" data-crj-todas="" aria-label="Marcar todas"' + (L.length && L.every(function (p) { return W.mk[p.n] && J.ok1(W, p); }) ? ' checked' : '') + '></span><span role="columnheader">Parcela</span><span role="columnheader">Vencimento</span><span role="columnheader" class="li-n">Valor (R$)</span><span role="columnheader">Documento</span></div>';
        L.forEach(function (p) { var ok = J.ok1(W, p), inv = p.dd < 0 && W.nvv[p.n] && W.nvv[p.n] < hj;
          h += '<div class="li-lin" role="row"' + st + '><span role="cell"><input type="checkbox" data-crj-m="' + p.n + '" aria-label="Marcar a parcela ' + p.n + '/' + n + '"' + (W.mk[p.n] && ok ? ' checked' : '') + (ok ? '' : ' disabled') + '></span><span role="cell">' + p.n + '/' + n + '</span>' +
            '<span role="cell">' + crpBr(p.venc) + (p.cd ? '<span class="li-tp">Substitui o cancelado</span>' : '') + (p.dd < 0 ? '<label class="li-tp" for="crj-nvv-' + p.n + '">Vencida. Novo vencimento:</label><input type="date" class="li-in" id="crj-nvv-' + p.n + '" data-crj-nvv="' + p.n + '" min="' + hj + '" value="' + esc(W.nvv[p.n] || '') + '"' + (inv ? ' aria-invalid="true"' : '') + '>' : '') + '</span>' +
            '<span role="cell" class="li-n">' + fxMoeda(p.v) + '</span><span role="cell">' + esc(doc) + '</span></div>'; });
        var mN = J.marc(W).length;
        return '<p class="crj-tx">Os documentos de cobrança são gerados para as parcelas em aberto que ainda não têm boleto ou Pix, com vencimento até a data escolhida abaixo. Parcela vencida gera o documento com um novo vencimento, informado na própria linha.</p>' +
          '<div class="crj-lin">' + crjCampo(W, 'ate', 'Gerar até a data', { fk: 'ate', tipo: 'date' }) + '<span class="crj-cont" id="crj-cont">' + mN + ' de ' + L.length + ' parcelas selecionadas</span></div>' +
          '<div class="st-tab crj-tab" role="table" aria-label="Parcelas sem documento">' + h + '</div>'; },
      vivo: function (W, a) { var J = CRJ_J['Gerar documentos de cobrança'], L = J.linhas(W.r), hj = crjHoje();
        L.forEach(function (p) { var k = a.querySelector('[data-crj-m="' + p.n + '"]'), ok = J.ok1(W, p), d = a.querySelector('#crj-nvv-' + p.n); if (k) { k.disabled = !ok; k.checked = !!W.mk[p.n] && ok; }
          if (d) { if (W.nvv[p.n] && W.nvv[p.n] < hj) d.setAttribute('aria-invalid', 'true'); else d.removeAttribute('aria-invalid'); } });
        var t = a.querySelector('[data-crj-todas]'); if (t) t.checked = L.length > 0 && L.every(function (p) { return W.mk[p.n] && J.ok1(W, p); });
        var ct = a.querySelector('#crj-cont'); if (ct) ct.textContent = J.marc(W).length + ' de ' + L.length + ' parcelas selecionadas'; },
      falta: function (W) { return CRJ_J['Gerar documentos de cobrança'].marc(W).length ? '' : 'Marque ao menos uma parcela.'; },
      faz: function (W) { var r = W.r, P = crjMat(r), M = CRJ_J['Gerar documentos de cobrança'].marc(W), nv = 0;
        M.forEach(function (p) { P.emit = (P.emit || []).concat(p.n); P.semDoc = (P.semDoc || []).filter(function (x) { return x !== p.n; }); P.cancD = (P.cancD || []).filter(function (x) { return x !== p.n; }); if (p.dd < 0) { P.venc[p.n - 1] = W.nvv[p.n]; nv++; } });
        crjJunta(r, [], 0); var n = M.length;
        crjDepois(r, (n === 1 ? '1 documento solicitado ao banco. Em instantes ele aparece na parcela.' : n + ' documentos solicitados ao banco. Em instantes eles aparecem nas parcelas.') + (nv === 1 ? ' O vencimento de 1 parcela foi alterado.' : nv ? ' O vencimento de ' + nv + ' parcelas foi alterado.' : '')); } }
  };
  /* a frase dos documentos que saem com a suspensão (contratoStatus.js:171-188, frasesDocumentos) */
  function crjDocs(r, L) { var e = L.filter(function (p) { return p.ds === 'emitido'; }).map(function (p) { return p.n; }), pix = crpDoc(r) === 'Pix';
    if (!e.length) return 'Nenhuma dessas parcelas tem boleto ou Pix emitido.';
    return pix ? (e.length === 1 ? 'O Pix da parcela ' + e[0] + ' é cancelado no banco.' : 'Os Pix das parcelas ' + crpLista(e) + ' são cancelados no banco.') : (e.length === 1 ? 'O boleto da parcela ' + e[0] + ' é cancelado no banco.' : 'Os boletos das parcelas ' + crpLista(e) + ' são cancelados no banco.'); }
  /* Reajustar valor com documento emitido (contratoReajuste.js:187-240): pergunta se cancela e gera de novo; a vencida pede o novo vencimento, de hoje em diante */
  function crjRjPergunta(W, dc) { var doc = crpDocMin(crpDoc(W.r)), V = dc.filter(function (p) { return p.dd < 0; }), hj = crjHoje();
    var corpo = '<p class="ds-dialogo-tx">Há parcela marcada com ' + esc(doc) + ' emitido com o valor atual. Para cobrar o valor reajustado, o documento é cancelado no banco e um novo é gerado. Ao manter o documento, a parcela continua com o valor atual.</p>' +
      V.map(function (p) { return '<div class="cr-c crj-dl-c"><label for="crj-dl-v' + p.n + '">Parcela ' + p.n + ', vencida em ' + crpBr(p.venc) + '. Novo vencimento:</label><input type="date" id="crj-dl-v' + p.n + '" min="' + hj + '"></div>'; }).join(''), nvv = {};
    stDialogo('Gerar documentos novos?', corpo, [['Voltar', 'cr-b0', function () { var b = $('#crj-aba [data-crj-ok]'); if (b) b.focus(); }], ['Manter os documentos', 'cr-b0', function () { crjRjAplica(W, false, {}); }],
      ['Cancelar e gerar novos', 'cr-b1', function () { crjRjAplica(W, true, nvv); }, function () { var ruim = null; V.forEach(function (p) { var i = $('#crj-dl-v' + p.n), v = i ? i.value : ''; if (!v || v < hj) { i.setAttribute('aria-invalid', 'true'); ruim = ruim || i; } else { i.removeAttribute('aria-invalid'); nvv[p.n] = v; } });
        if (ruim) { ruim.focus(); return false; } return true; }]], 'alertdialog'); }
  function crjRjAplica(W, troca, nvv) { var r = W.r, J = CRJ_J['Reajustar valor'], M = J.marc(W), P = crjMat(r), v0 = r.valorN, v1 = crjCalcRj(W, v0), man = 0, nv = 0, doc = crpDocMin(crpDoc(r));
    M.forEach(function (p) { if (p.ds === 'emitido' && !troca) { man++; return; } P.val[p.n - 1] = J.nv(W, p); if (troca && nvv[p.n]) { P.venc[p.n - 1] = nvv[p.n]; nv++; } });
    if (nv) crjJunta(r, [], 0); if (v1 !== v0) crjValor(r, v1); var t = M.length === 1 ? 'Parcela reajustada.' : 'Parcelas reajustadas.';
    if (man) t = 'Parcelas reajustadas. As parcelas com documento emitido continuam com o valor atual.';
    else if (troca) t = 'Parcelas reajustadas. As parcelas com ' + doc + ' emitido recebem o valor novo quando o banco confirmar o cancelamento.' + (nv === 1 ? ' O novo vencimento de 1 parcela vencida vale junto com o valor novo.' : nv ? ' O novo vencimento de ' + nv + ' parcelas vencidas vale junto com o valor novo.' : '');
    crjDepois(r, t); }
  /* Diálogos: Cancelar boletos (BotoesAcao.cshtml:126-131; contratoCobranca.js:369-411), Excluir (contratoDetalhe.js:2503-2534) e Não renovar (contratoStatus.js:333-353) */
  function crjCancBol(r) { var nome = crpDoc(r) === 'Pix' ? 'Pix' : 'boletos';
    stDialogo('Cancelar os ' + nome + ' da cobrança recorrente?', '<p class="ds-dialogo-tx">Os ' + esc(nome) + ' em aberto, inclusive os vencidos, são cancelados no banco e deixam de poder ser pagos. As parcelas continuam em aberto e sem documento; um novo pode ser gerado pela parcela. Os já pagos não mudam.</p>',
      [['Voltar', 'cr-b0', null], ['Cancelar ' + nome, 'ds-botao-destrutivo', function () { var P = crjMat(r); crpTudo(r).L.forEach(function (p) { if (p.ds !== 'emitido') return; P.cancD = (P.cancD || []).concat(p.n); P.emit = (P.emit || []).filter(function (x) { return x !== p.n; }); });
        crjDepois(r, 'Cancelamento dos ' + nome + ' solicitado ao banco.'); }]], 'alertdialog'); }
  function crjExcluir(r) {
    stDialogo('Excluir a cobrança recorrente ' + r.id + '?', '<p class="ds-dialogo-tx">A cobrança recorrente e as parcelas em aberto são excluídas.</p>', [['Voltar', 'cr-b0', null], ['Excluir', 'ds-botao-destrutivo', function () {
      var L = pega(D, 'financeiro.cobrancasRecorrentes') || [], i = L.indexOf(r); if (i >= 0) L.splice(i, 1); E.mais = null; if (typeof DET !== 'undefined') DET.mais = false; abreTela('cobrancas-recorrentes'); acxAviso('Cobrança recorrente excluída com sucesso'); }]], 'alertdialog'); }
  function crjNaoRenovar(r) {
    stDialogo('Não renovar a cobrança recorrente?', '<p class="ds-dialogo-tx">A cobrança recorrente será encerrada em ' + esc(r.cad.fim) + ', no fim da vigência, com o motivo «Fim da vigência». Até essa data, a renovação continua disponível em Mais opções.</p>',
      [['Voltar', 'cr-b0', null], ['Não renovar', 'cr-b1', function () { CRP.disp[r.id] = crpBr(crjHoje()); r.cad.encAg = { d: r.cad.fim, m: 'Fim da vigência' }; crjDepois(r, 'Renovação dispensada.'); }]], 'alertdialog'); }
  function crjVai(x, r) { if (CRJ_J[x]) return crjAbre(x, r); if (x === 'Cancelar boletos') return crjCancBol(r); if (x === 'Excluir') return crjExcluir(r); if (x === 'Não renovar') return crjNaoRenovar(r); if (x === 'Duplicar') return crxCopia(r); if (x === 'Exportar' || x === 'Exportar parcelas') return crjExporta(x); }
  /* D-146 parte 6 (21/12): Exportar e Exportar parcelas da página e do ⋮ do card geram a planilha só desta cobrança recorrente, como a do painel do contrato de hoje
     (BotoesAcao.cshtml:132-139; contratoPainel.js:86-92: «Gerando a planilha do contrato» e «Gerando a planilha de parcelas do contrato»; «parcelas», como a produção, pela D-146); o arquivo é o mesmo da lista */
  function crjExporta(x) { acxAviso(x === 'Exportar' ? 'Gerando a planilha da cobrança recorrente' : 'Gerando a planilha de parcelas da cobrança recorrente'); }
  function crjTrata(x) { return !!CRJ_J[x] || CRJ_DL.indexOf(x) >= 0; }

  /* ---------- entradas e teclado ---------- */
  ['input', 'change'].forEach(function (ev) { crecEv(6 + (ev === 'change' ? 1 : 0), function (e) { var x = e.target, W = CRJ.w; if (!W || !x || !x.closest || !x.closest('#crj-aba')) return; e.stopImmediatePropagation(); var J = CRJ_J[W.k], n;
    if (J.entrada && J.entrada(W, x, ev)) return; /* a janela trata o campo dela (o anexo do 08v) */
    if (x.hasAttribute('data-crj-m')) { if (ev !== 'change') return; n = +x.getAttribute('data-crj-m'); W.sujo = true; W.mk[n] = x.checked; if (W.lock && x.checked) delete W.lock[n]; return J.vivo && W.k === 'Gerar documentos de cobrança' ? crjVivo() : crjDesenha('[data-crj-m="' + n + '"]'); }
    if (x.hasAttribute('data-crj-todas')) { if (ev !== 'change') return; W.sujo = true; J.todas(W, x.checked); return crjDesenha('[data-crj-todas]'); }
    if (x.hasAttribute('data-crj-nv')) { n = +x.getAttribute('data-crj-nv'); W.sujo = true; W.lock[n] = true; W.nv[n] = crjNum(x.value); return crjVivo(); }
    if (x.hasAttribute('data-crj-nvv')) { n = +x.getAttribute('data-crj-nvv'); W.sujo = true; W.nvv[n] = x.value; J.nvv(W, n); return crjVivo(); }
    if (x.id === 'crj-rjc') { if (ev !== 'change') return; W.sujo = true; W.rj = x.checked; return crjDesenha('#crj-rjc'); }
    var k = x.getAttribute('data-st-f'); if (!k) return; if (k === 'x' && W.k === 'Renovar' && /[-−]/.test(x.value)) x.value = x.value.replace(/[-−]/g, ''); /* 12/12 (sobra da volta 28): na Renovação o sinal some ao digitar ou colar, como a produção (reajusteContrato.js:17-21); o Reajustar valor guarda o sinal */ if (W[k] === x.value) return; W[k] = x.value; W.sujo = true;
    if (W.err[k] && String(x.value).trim()) { delete W.err[k]; x.removeAttribute('aria-invalid'); var cx = x.closest('.cr-c'); if (cx) { cx.classList.remove('err'); var mm = cx.querySelector('.m'); if (mm) mm.remove(); } }
    if (J.muda) J.muda(W, k); if (k === 'mot') return crjDesenha('#crj-mot'); crjVivo(); }); });
  crecEv(8, function (e) { var g = e.target, b; if (!g || !g.closest) return; var para = function () { e.stopImmediatePropagation(); e.preventDefault(); };
    if (g.closest('#crj-aba')) { e.stopImmediatePropagation();
      if (g.closest('[data-crj-x], [data-crj-cancela]')) { e.preventDefault(); return crjCancela(); }
      if (g.closest('[data-crj-ok]')) { e.preventDefault(); return crjOk(); }
      if ((b = g.closest('[data-crj-tipo]'))) { e.preventDefault(); return crjTipoTroca(b.getAttribute('data-crj-tipo')); }
      var W0 = CRJ.w, J0 = W0 && CRJ_J[W0.k]; if (J0 && J0.clique && J0.clique(W0, g)) e.preventDefault(); return; } /* os botões próprios da janela (08v: Informar recebimento, Remover) */
    if (g.closest('#cr-fundo[data-crj]')) { para(); return; } /* aba-25: o clique no fundo não fecha */
    var r = crpPag(), x;
    if (r && (b = g.closest('#conteudo .det-menu [role=menuitem]')) && crjTrata(x = b.textContent.replace(/\s+/g, ' ').trim())) { para(); if (typeof DET !== 'undefined') DET.mais = false; conteudo(); CRJ.volta = '#conteudo [data-det-mais]'; crjVolta(); return crjVai(x, r); }
    if (r && (b = g.closest('#conteudo [data-crj]'))) { para(); x = b.getAttribute('data-crj'); CRJ.volta = '#conteudo [data-crj="' + x + '"]'; return crjVai(x, r); }
    if ((b = g.closest('#conteudo .mt-menu [role=menuitem]')) && crjTrata(x = b.textContent.replace(/\s+/g, ' ').trim())) { var cd = b.closest('[data-mt-card]'), ch = cd && cd.getAttribute('data-mt-card'), t0 = E.tela;
      var it = ch && t0 && t0.fontes ? itens(t0).filter(function (y) { return y.chave === ch; })[0] : null, rr = it && it.d && it.d.obj === CRP_OBJ ? crpRec(it.d.id) : null; /* o registro do dado, não a cópia do item */ if (!rr) return;
      para(); E.mais = null; conteudo(); CRJ.volta = '#conteudo [data-mt-card="' + ch + '"] [data-mt="mais"]'; crjVolta(); return crjVai(x, rr); }
  });
  crecEv(9, function (e) { var W = CRJ.w; if (!W || !$('#crj-aba')) return;
    if (e.key === 'Escape' && !$('.ds-dialogo-veu')) { e.stopImmediatePropagation(); e.preventDefault(); return crjCancela(); }
    if (e.key === 'Tab' && !$('.ds-dialogo-veu')) { e.stopImmediatePropagation(); return motorPrende(e, $('#crj-aba')); }
    var t = e.target; if (t && t.hasAttribute && t.hasAttribute('data-crj-tipo') && /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); crjTipoTroca(t.getAttribute('data-crj-tipo') === '%' ? 'R$' : '%'); }
  });

  /* ===== financeiro-cobranca-recorrente-parcela ===== (PM do Financeiro, 09/12/2026; D-96, entrega 3b; regra em detalhe-contrato.feature, comentário «D-96, entrega 3b»)
     As ações do ⋮ da parcela da cobrança recorrente (aba Valores, 08t › crpMenuParc), como a produção (Recebimentos.cshtml:128-238; contratoDetalhe.js;
     contratoCobranca.js:112-135; ContasReceber/ModalMarcarComoRecebido.cshtml; janelas 8 a 10 de financeiro/conferencia-tela/d96-janelas-producao.md):
     - Editar (ModalEditarRecebido.cshtml): Valor, Vencimento, Acréscimo, Desconto, Valor total (valor + acréscimo − desconto) e Observação da parcela;
       o desconto que chega ao valor da parcela bloqueia o Salvar, com a frase da produção.
     - Marcar como recebido (a janela de Contas a receber, origem contrato): o previsto, um ou mais recebimentos (Valor, Recebimento, Acréscimo, Desconto,
       Conta bancária, Forma de pagamento e Tarifa), os anexos (até 30 MB cada) e o Resumo, com a conta da produção (cada recebimento quita valor + acréscimo
       + desconto); abaixo do total, a parcela fica recebida em parte e sai da geração de boleto e Pix. Com boleto ou Pix emitido, o ⋮ não oferece
       Marcar como recebido: cancela-se o documento antes (Recebimentos.cshtml, DocumentoCobrancaCriado != Criado; D-104).
     - Desmarcar como recebido e Cancelar documento de cobrança: confirmação com a palavra digitada (desmarcar, cancelar), como a produção e o Diálogo
       do lote (05c); o recebimento conciliado não se desmarca (a mensagem de bloqueio da produção, com o nome da tela do 2.0).
     - Gerar boleto ou Pix, Gerar novo (depois do cancelado) e Gerar de novo (depois do recusado): direto, sem janela, com o aviso da produção; o novo
       vencimento da vencida fica só em Gerar documentos de cobrança (08u).
     - Enviar cobrança por e-mail: os e-mails da cobrança do cliente, sem repetição, separados por ponto e vírgula, e «Me enviar cópia do e-mail».
     Usa a aba de ação do 08u (crjAbre, CRJ_J, crjDepois) e o Diálogo do 08m (stDialogo). Estado em memória, como o resto do protótipo; exemplos fictícios. */
  function crvL(r, n) { return crpParcelas(r).filter(function (p) { return p.n === n; })[0]; }
  function crvN(v) { return finBRL(Math.abs(v || 0)).replace('R$ ', ''); }
  function crvRot(r, p) { return p.n + '/' + crpParcelas(r).length; }
  function crvCab(r, p) { return '<p class="crj-tx">Parcela ' + crvRot(r, p) + ' · vence em ' + crpBr(p.venc) + ' · ' + finBRL(p.v) + '</p>'; }
  function crvNum(s) { var x = crjNum(s); return x == null ? 0 : x; }
  function crvTira(L, n) { return (L || []).filter(function (x) { return x !== n; }); }
  function crvConta(r) { return r.cad.forma === 'Dinheiro' ? 'Caixa interno' : fxCb0(); }
  /* o erro junto do campo, sem redesenhar a aba (o cursor fica onde está) */
  function crvErro(a, id, tx) { var cx = a.querySelector('[data-st-c="' + id + '"]'), i = cx && cx.querySelector('input, select, textarea'), m = cx && cx.querySelector('.m'), d = cx && cx.querySelector('.d'); if (!cx) return;
    if (m && m.textContent === (tx || '')) return; if (m) m.remove(); cx.classList.toggle('err', !!tx); if (d) d.hidden = !!tx;
    if (i) { if (tx) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); } if (tx) cx.insertAdjacentHTML('beforeend', '<p class="m" role="alert">' + esc(tx) + '</p>'); }
  function crvCampo(W, id, rot, k, E2, o) { var e = E2[k] || ''; return stCampo('crj-' + id, rot, W[k], Object.assign({ fk: k, err: !!e, errTx: e }, o)); }

  /* ---------- Editar (a parcela que pode ser alterada: não recebida, sem boleto ou Pix emitido e não vencida, 08t › crpParcelas › ed) ---------- */
  CRJ_J['Editar parcela'] = { ok: function () { return 'Salvar'; },
    ini: function (r, n) { var P = r.cad.parc, p = crvL(r, n), aj = (P.aj || {})[n] || { a: 0, d: 0 };
      return { n: n, p: p, val: crvN(p.v - aj.a + aj.d), venc: p.venc, acr: aj.a ? crvN(aj.a) : '', desc: aj.d ? crvN(aj.d) : '', obs: (P.obsP || {})[n] || '' }; },
    erros: function (W, todos) { var v = crjNum(W.val), a = crjNum(W.acr), d = crjNum(W.desc), X = {};
      if (v == null) { if (todos) X.val = 'Preencha Valor.'; } else if (isNaN(v) || v <= 0) X.val = 'O valor deve ser maior que zero.';
      if (!W.venc && todos) X.venc = 'Preencha Vencimento.';
      if (a != null && isNaN(a)) X.acr = 'Valor inválido.';
      if (d != null && isNaN(d)) X.desc = 'Valor inválido.'; else if (d && v > 0 && d >= v + (a || 0)) X.desc = 'O desconto da parcela não pode ser maior ou igual ao valor da parcela.';
      return X; },
    /* Valor total = valor + acréscimo − desconto, em cada tecla; o desconto inválido fica fora da conta (contratoDetalhe.js:2828-2867) */
    total: function (W) { var X = CRJ_J['Editar parcela'].erros(W), v = crvNum(W.val), a = X.acr ? 0 : crvNum(W.acr), d = X.desc ? 0 : crvNum(W.desc); return isNaN(v) ? 0 : crjR2(v + a - d); },
    corpo: function (W) { var X = CRJ_J['Editar parcela'].erros(W, W.tentou);
      return crvCab(W.r, W.p) + '<div class="crj-g">' + crvCampo(W, 'val', 'Valor (R$)', 'val', X, { req: 1, mon: 1 }) + crvCampo(W, 'venc', 'Vencimento', 'venc', X, { req: 1, tipo: 'date' }) + '</div>' +
        '<section class="cr-sec"><h3>Acréscimo e desconto</h3><div class="crj-g">' + crvCampo(W, 'acr', 'Acréscimo (R$)', 'acr', X, { mon: 1 }) + crvCampo(W, 'desc', 'Desconto (R$)', 'desc', X, { mon: 1 }) +
        stCampo('crj-tot', 'Valor total (R$)', crvN(CRJ_J['Editar parcela'].total(W)), { lerSo: 1, dica: 'Valor, mais o acréscimo, menos o desconto' }).replace('id="crj-tot"', 'id="crj-tot" aria-live="polite"') + '</div></section>' +
        stCampo('crj-obs', 'Observação da parcela', W.obs, { fk: 'obs', area: 1, max: 2000 }); },
    vivo: function (W, a) { var t = a.querySelector('#crj-tot'); if (t) t.textContent = crvN(CRJ_J['Editar parcela'].total(W)); var X = CRJ_J['Editar parcela'].erros(W, W.tentou);
      ['val', 'venc', 'acr', 'desc'].forEach(function (k) { crvErro(a, 'crj-' + k, X[k]); }); },
    falta: function (W) { var X = CRJ_J['Editar parcela'].erros(W, true), L = [];
      if (X.val === 'Preencha Valor.') L.push('Valor'); if (X.venc) L.push('Vencimento'); if (L.length) return crjFalta(L);
      var k = ['val', 'acr', 'desc'].filter(function (x) { return X[x]; })[0]; return k ? X[k] : ''; },
    marca: function () {},
    faz: function (W) { var r = W.r, P = crjMat(r), n = W.n, a = crvNum(W.acr), d = crvNum(W.desc);
      P.val[n - 1] = crjR2(crjNum(W.val)); P.venc[n - 1] = W.venc;
      P.aj = P.aj || {}; if (a || d) P.aj[n] = { a: crjR2(a), d: crjR2(d) }; else delete P.aj[n];
      P.obsP = P.obsP || {}; if (W.obs.trim()) P.obsP[n] = W.obs.trim(); else delete P.obsP[n];
      crjDepois(r, 'Parcela alterada com sucesso.'); } };

  /* ---------- Marcar como recebido (ModalMarcarComoRecebido.cshtml e modalMarcarComoRecebido.js; a conta do Resumo é a do 08b, modalContaReceber.js 679-774) ---------- */
  var CRV_RC = ['v', 'dt', 'a', 'd', 'ct', 'fp', 'tf'];
  function crvRecs(W) { var L = []; for (var i = 0; i < W.nr; i++) L.push({ i: i, v: crjNum(W['v' + i]), dt: W['dt' + i], a: crjNum(W['a' + i]), d: crjNum(W['d' + i]), ct: W['ct' + i], fp: W['fp' + i], tf: crjNum(W['tf' + i]) }); return L; }
  /* os anexos do recebimento (ModalMarcarComoRecebido.cshtml:398-425): os de antes, só para ver, e os novos, com Remover */
  function crvAnexos(W, antes) { var tam = function (x) { return x.tam ? ' · ' + anxTam(x.tam) : ''; };
    var L = antes.map(function (x) { return '<li><span>' + esc(x.nome + tam(x)) + '</span></li>'; }).concat(W.anx.map(function (x, i) { return '<li><span>' + esc(x.nome + tam(x)) + '</span><button type="button" class="det-bt2" data-crv-anx="' + i + '" aria-label="' + esc('Remover o anexo ' + x.nome) + '">Remover</button></li>'; }));
    return '<section class="cr-sec"><h3>Anexos</h3>' + (L.length ? '<ul class="crv-anx">' + L.join('') + '</ul>' : '') +
      '<div class="cr-c' + (W.anxErr ? ' err' : '') + '" data-st-c="crv-arq"><label for="crv-arq">Adicionar anexo</label><input id="crv-arq" type="file" multiple aria-describedby="crv-arq-d' + (W.anxErr ? ' crv-arq-m' : '') + '"' + (W.anxErr ? ' aria-invalid="true"' : '') + '><div class="d" id="crv-arq-d">Qualquer tipo de arquivo, até 30 MB cada. Opcional.</div>' + (W.anxErr ? '<p class="m" id="crv-arq-m" role="alert">' + esc(W.anxErr) + '</p>' : '') + '</div></section>'; }
  function crvRecNovo(W, v) { var i = W.nr++; W['v' + i] = v; W['dt' + i] = crjHoje(); W['a' + i] = ''; W['d' + i] = ''; W['ct' + i] = crvConta(W.r); W['fp' + i] = W.r.cad.forma || ''; W['tf' + i] = ''; }
  CRJ_J['Marcar como recebido'] = { ok: function () { return 'Salvar'; },
    ini: function (r, n) { var P = r.cad.parc, p = crvL(r, n), W = { n: n, p: p, nr: 0, r: r, anx: [], anxErr: '', obs: (P.obsP || {})[n] || '' }; /* com boleto ou Pix emitido o ⋮ não oferece esta janela (08t, D-104) */
      crvRecNovo(W, crvN(p.ar)); delete W.r; return W; },
    erros: function (W, todos) { var X = {};
      crvRecs(W).forEach(function (q) { var i = q.i;
        if (q.v == null) { if (todos) X['v' + i] = 'Preencha Valor.'; } else if (isNaN(q.v) || q.v <= 0) X['v' + i] = 'O valor deve ser maior que zero.';
        if (!q.dt && todos) X['dt' + i] = 'Preencha Recebimento.'; if (!q.ct && todos) X['ct' + i] = 'Preencha Conta bancária.';
        ['a', 'tf'].forEach(function (k) { if (q[k] != null && isNaN(q[k])) X[k + i] = 'Valor inválido.'; });
        if (q.d != null && isNaN(q.d)) X['d' + i] = 'Valor inválido.'; else if (q.d && q.v > 0 && q.d >= q.v + (q.a || 0)) X['d' + i] = 'O desconto não pode zerar o valor a receber.'; });
      return X; },
    /* a conta da produção (modalContaReceber.js): quita = Σ(valor + acréscimo + desconto); pago pelo cliente = Σ(valor + acréscimo − desconto); em aberto = total − quitado − ISS retido; líquido = pago − tarifa. Os recebimentos de antes entram na conta */
    conta: function (W) { var p = W.p, l = 0, pc = 0, tf = 0, nv = 0, soma = function (q) { var a = q.a > 0 ? q.a : 0, d = q.d > 0 && q.d < q.v + a ? q.d : 0; l += q.v + a + d; pc += q.v + a - d; tf += q.tf > 0 ? q.tf : 0; };
      ((W.r.cad.parc.pg || {})[p.n] || []).forEach(soma); crvRecs(W).forEach(function (q) { if (q.v > 0) { nv += q.v; soma(q); } });
      return { tot: p.v, ret: p.ret, aberto: Math.max(0, crjR2(p.liq - l)), pc: crjR2(pc), tf: crjR2(tf), liq: crjR2(pc - tf), nv: nv, quita: crjR2(l) >= crjR2(p.liq) }; },
    corpo: function (W) { var r = W.r, p = W.p, P = r.cad.parc, aj = (P.aj || {})[p.n], X = CRJ_J['Marcar como recebido'].erros(W, W.tentou), ja = (P.pg || {})[p.n] || [], h = crvCab(r, p);
      h += '<section class="cr-sec"><h3>Previsto</h3><div class="crj-g">' + stCampo('crj-pv', 'Valor (R$)', crvN(p.v - (aj ? aj.a - aj.d : 0)), { lerSo: 1 }) + stCampo('crj-pvc', 'Vencimento', crpBr(p.venc), { lerSo: 1 }) +
        stCampo('crj-pa', 'Acréscimo (R$)', crvN(aj ? aj.a : 0), { lerSo: 1 }) + stCampo('crj-pd', 'Desconto (R$)', crvN(aj ? aj.d : 0), { lerSo: 1 }) +
        stCampo('crj-pct', 'Conta bancária', crvConta(r), { lerSo: 1 }) + stCampo('crj-pfp', 'Forma de pagamento', r.cad.forma || '—', { lerSo: 1 }) + '</div></section>';
      if (ja.length) h += '<section class="cr-sec"><h3>Já recebido</h3><ul class="crj-tx">' + ja.map(function (x) { return '<li>' + esc(finBRL(x.v) + (x.a ? ' + acréscimo de ' + finBRL(x.a) : '') + (x.d ? ' − desconto de ' + finBRL(x.d) : '') + ' em ' + crpBr(x.dt) + ' · ' + x.ct + (x.fp ? ' · ' + x.fp : '') + (x.tf ? ' · tarifa de ' + finBRL(x.tf) : '')) + '</li>'; }).join('') + '</ul></section>';
      h += '<section class="cr-sec"><h3>Recebido</h3>';
      for (var i = 0; i < W.nr; i++) { var f = function (k, rot, o) { return crvCampo(W, k + i, rot, k + i, X, o); };
        if (W.nr > 1) h += '<div class="crj-lin"><b id="crv-rh' + i + '">Recebimento ' + (i + 1) + '</b><button type="button" class="det-bt2" data-crv-tira="' + i + '" aria-label="Remover o recebimento ' + (i + 1) + '">Remover</button></div>';
        h += '<div class="crj-g"' + (W.nr > 1 ? ' role="group" aria-labelledby="crv-rh' + i + '"' : '') + '>' + f('v', 'Valor (R$)', { req: 1, mon: 1 }) + f('dt', 'Recebimento', { req: 1, tipo: 'date' }) + f('a', 'Acréscimo (R$)', { mon: 1 }) + f('d', 'Desconto (R$)', { mon: 1 }) +
          f('ct', 'Conta bancária', { req: 1, ops: FX_CONTAS }) + f('fp', 'Forma de pagamento', { ops: FX_FORMAS, vazio: 'Sem forma' }) + f('tf', 'Tarifa (R$)', { mon: 1 }) + '</div>'; }
      h += '<button type="button" class="cr-b0" data-crv-mais="">Informar recebimento</button></section>';
      return h + stCampo('crj-obs', 'Observação', W.obs, { fk: 'obs', area: 1, max: 2000 }) + crvAnexos(W, (P.anxR || {})[p.n] || []) + crjRes(W); },
    res: function (W) { var c = CRJ_J['Marcar como recebido'].conta(W), L = ['Valor total: ' + finBRL(c.tot), 'Valor em aberto: ' + finBRL(c.aberto)];
      if (c.ret) L.push('ISS retido: ' + finBRL(c.ret) + ' (retido na fonte pelo tomador; não entra no valor em aberto)');
      L.push('Valor pago pelo cliente: ' + finBRL(c.pc), 'Tarifa: ' + finBRL(c.tf), 'Valor líquido: ' + finBRL(c.liq));
      return { tit: 'Resumo', L: L, pe: c.quita ? 'Ao salvar, a parcela fica recebida.' : c.nv ? 'Ao salvar, a parcela fica recebida em parte, com ' + finBRL(c.aberto) + ' em aberto.' : '' }; },
    vivo: function (W, a) { var X = CRJ_J['Marcar como recebido'].erros(W, W.tentou); for (var i = 0; i < W.nr; i++) CRV_RC.forEach(function (k) { crvErro(a, 'crj-' + k + i, X[k + i]); }); },
    falta: function (W) { var X = CRJ_J['Marcar como recebido'].erros(W, true), L = [], uma = W.nr === 1;
      for (var i = 0; i < W.nr; i++) [['v', 'Valor'], ['dt', 'Recebimento'], ['ct', 'Conta bancária']].forEach(function (k) { if (/^Preencha/.test(X[k[0] + i] || '')) L.push(k[1] + (uma ? '' : ' do recebimento ' + (i + 1))); });
      if (L.length) return crjFalta(L); var k = Object.keys(X)[0]; return k ? X[k] : ''; },
    marca: function () {},
    clique: function (W, g) { var b;
      if (g.closest('[data-crv-mais]')) { crvRecNovo(W, ''); W.sujo = true; crjDesenha('#crj-v' + (W.nr - 1)); return true; }
      if ((b = g.closest('[data-crv-tira]'))) { var i = +b.getAttribute('data-crv-tira'), k; for (k = i; k < W.nr - 1; k++) CRV_RC.forEach(function (c) { W[c + k] = W[c + (k + 1)]; });
        CRV_RC.forEach(function (c) { delete W[c + (W.nr - 1)]; delete W.err[c + (W.nr - 1)]; }); W.nr--; W.sujo = true; crjDesenha(W.nr > 1 ? '[data-crv-tira="' + Math.min(i, W.nr - 1) + '"]' : '[data-crv-mais]'); return true; }
      if ((b = g.closest('[data-crv-anx]'))) { var j = +b.getAttribute('data-crv-anx'); W.anx.splice(j, 1); W.anxErr = ''; W.sujo = true; crjDesenha(W.anx.length ? '[data-crv-anx="' + Math.min(j, W.anx.length - 1) + '"]' : '#crv-arq'); return true; }
      return false; },
    /* o anexo (modalMarcarComoRecebido.js:617-660): qualquer tipo, até 30 MB cada, e não vazio */
    entrada: function (W, x, ev) { if (x.id !== 'crv-arq') return false; if (ev !== 'change') return true; var bad = [];
      [].forEach.call(x.files || [], function (f) { if (f.size > 30 * 1024 * 1024) bad.push(f.name + ': excede o tamanho máximo de 30 MB.'); else if (!f.size) bad.push(f.name + ': arquivo vazio.'); else W.anx.push({ nome: f.name, tam: f.size }); });
      W.anxErr = bad.join(' '); W.sujo = true; crjDesenha('#crv-arq'); return true; },
    faz: function (W) { var r = W.r, P = r.cad.parc, n = W.n, c = CRJ_J['Marcar como recebido'].conta(W);
      var novos = crvRecs(W).map(function (q) { return { v: crjR2(q.v), dt: q.dt, a: crjR2(q.a || 0), d: crjR2(q.d || 0), ct: q.ct, fp: q.fp, tf: crjR2(q.tf || 0) }; });
      P.pg = P.pg || {}; P.pg[n] = (P.pg[n] || []).concat(novos);
      P.obsP = P.obsP || {}; if (W.obs.trim()) P.obsP[n] = W.obs.trim(); else delete P.obsP[n];
      if (W.anx.length) { P.anxR = P.anxR || {}; P.anxR[n] = (P.anxR[n] || []).concat(W.anx); }
      if (c.quita) { P.rec = crvTira(P.rec, n).concat([n]).sort(function (x, y) { return x - y; }); P.recEm = P.recEm || {}; P.recEm[n] = P.pg[n].map(function (x) { return x.dt; }).sort().pop(); }
      crjDepois(r, c.quita ? 'Parcela recebida.' : 'Recebimento registrado. A parcela fica recebida em parte, com ' + finBRL(c.aberto) + ' em aberto.'); } };

  /* ---------- Enviar cobrança por e-mail (contratoDetalhe.js:665-738, 2691-2749) ---------- */
  /* D-115, bloco 2 (17/12/2026; US-07 do AT-8421 na parcela do contrato, AT-8625; produção 3.90.0, envioNota.js:200-222 e :259-290): o bloco «O que enviar», abaixo do e-mail,
     só com a empresa no PlugNotas: «Cobrança da parcela» («Boleto · vencimento em dd/mm/aaaa»; sem documento, «Sem boleto ou Pix: o e-mail é enviado sem botão de pagamento») e as notas
     só desta parcela (a Emitida disponível; as outras bloqueadas, no fim, com o motivo); sem nota, «Nota fiscal · Nenhuma nota disponível para envio». Nada marcado não envia */
  var CRV_MOT = { 'Cancelada': 'Nota cancelada', 'Com erro': 'Nota com erro na transmissão' };
  function crvItens(r, p) { var X = window.MOTOR_EXT; if (!X.fnePlug || !X.fnePlug()) return null; var doc = p.ds === 'emitido' ? crpDoc(r) : '';
    var N = crpTudo(r).N.filter(function (x) { return x.p === p.n; }).map(function (x) { var ok = x.st === 'Emitida';
      return { t: 'Nota fiscal de serviço' + (x.num != null ? ' nº ' + x.num : ''), d: ok ? finBRL(p.v) + ' · PDF e XML' : (CRV_MOT[x.st] || 'Nota indisponível'), ok: ok, on: ok }; });
    /* ?exemplo=parcela-com-notas: a parcela com 6 notas autorizadas, para ver a lista agrupada (mais de 3 notas, como na janela da fatura do FIN-1) */
    if (/[?&]exemplo=[^#&]*parcela-com-notas/.test(location.search + location.hash)) N = N.filter(function (x) { return !x.ok; }).concat([0, 1, 2, 3, 4, 5].map(function (i) { return { t: 'Nota fiscal de serviço nº ' + (1301 + i), d: finBRL(p.v / 6) + ' · PDF e XML', ok: true, on: true }; }));
    N.sort(function (a, b) { return (b.ok ? 1 : 0) - (a.ok ? 1 : 0); });
    return { cob: true, cobD: doc ? doc + ' · vencimento em ' + crpBr(p.venc) : 'Sem boleto ou Pix: o e-mail é enviado sem botão de pagamento', N: N }; }
  /* mais de 3 notas na parcela: cabeçalho «Notas fiscais» com «X de N marcadas», «Marcar todas»/«Desmarcar todas» e a lista com rolagem (envioNota.js:153, LIMITE_NOTAS_SEM_GRUPO; o mesmo da janela da fatura, 08z) */
  var CRV_LIM = 3;
  function crvCt(I) { var m = I.N.filter(function (x) { return x.ok && x.on; }).length; return m + ' de ' + I.N.length + ' marcadas'; }
  function crvTodasTx(I) { var d = I.N.filter(function (x) { return x.ok; }); return d.length && d.every(function (x) { return x.on; }) ? 'Desmarcar todas' : 'Marcar todas'; }
  function crvConta(W) { var a = document.getElementById('crj-aba'); if (!a || !W.oq) return; var c = a.querySelector('[data-crv-ct]'), t = a.querySelector('#crv-oq-todas'); if (c) c.textContent = crvCt(W.oq); if (t) t.textContent = crvTodasTx(W.oq); }
  function crvItensHtml(I) { if (!I) return ''; var it = function (id, t, d, on, ok) { return '<label class="cr-chk crv-oq"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + (ok ? '' : ' disabled') + '><span><b>' + esc(t) + '</b><br><span class="d">' + esc(d) + '</span></span></label>'; };
    return '<section class="cr-sec" data-crv-oq=""><h3>O que enviar</h3>' + it('crv-oq-cob', 'Cobrança da parcela', I.cobD, I.cob, true) +
      (I.N.length > CRV_LIM ? '<div class="crv-oq-cab" style="display:flex;align-items:baseline;justify-content:space-between;gap:var(--md-sys-space-8)"><b>Notas fiscais <small data-crv-ct="" style="font-weight:400;color:var(--texto-secundario)">' + esc(crvCt(I)) + '</small></b><button type="button" id="crv-oq-todas" style="background:none;border:0;padding:0;font:inherit;color:var(--texto-link);text-decoration:underline;cursor:pointer">' + crvTodasTx(I) + '</button></div>' +
        '<div data-crv-lista="" tabindex="0" aria-label="Notas fiscais" style="max-height:calc(4.5 * 40px);overflow-y:auto">' + I.N.map(function (x, i) { return it('crv-oq-n' + i, x.t, x.d, x.on, x.ok); }).join('') + '</div>' :
       I.N.length ? I.N.map(function (x, i) { return it('crv-oq-n' + i, x.t, x.d, x.on, x.ok); }).join('') : it('crv-oq-sem', 'Nota fiscal', 'Nenhuma nota disponível para envio', false, false)) + '</section>'; }
  function crvNada(W) { return !!W.oq && !W.oq.cob && !W.oq.N.some(function (x) { return x.on; }); }
  CRJ_J['Enviar cobrança por e-mail'] = { ok: function () { return 'Enviar'; },
    ini: function (r, n) { var o = {}; (r.cad.dest || []).forEach(function (x) { if (!o[x.toLowerCase()]) o[x.toLowerCase()] = x; }); return { n: n, p: crvL(r, n), em: Object.keys(o).map(function (k) { return o[k]; }).join('; '), copia: false, oq: crvItens(r, crvL(r, n)) }; },
    erro: function (W, todos) { var L = W.em.split(';').map(function (x) { return x.trim(); }).filter(Boolean);
      return !L.length ? (todos ? 'Preencha E-mail.' : '') : L.some(function (x) { return !/^[^@\s;]+@[^@\s;]+\.[^@\s;]+$/.test(x); }) ? 'Existem e-mails digitados incorretamente. Corrija para prosseguir com o envio.' : ''; },
    corpo: function (W) { var e = CRJ_J['Enviar cobrança por e-mail'].erro(W, W.tentou), dm = crpDocMin(crpDoc(W.r)) || 'boleto';
      return crvCab(W.r, W.p) + (W.p.ds === 'emitido' ? '<p class="crj-tx">O e-mail leva ao cliente o ' + esc(dm) + ' desta parcela.</p>' : '') + /* sem documento emitido, a janela da produção também não diz o que vai (contratoDetalhe.js:740-753) */
        stCampo('crj-em', 'E-mail', W.em, { fk: 'em', req: 1, err: !!e, errTx: e, dica: 'Use ponto e vírgula (;) para inserir mais de um e-mail.' }) +
        '<label class="cr-chk"><input type="checkbox" id="crv-copia"' + (W.copia ? ' checked' : '') + '><span>Me enviar cópia do e-mail</span></label>' + crvItensHtml(W.oq); },
    vivo: function (W, a) { crvErro(a, 'crj-em', CRJ_J['Enviar cobrança por e-mail'].erro(W, W.tentou)); },
    falta: function (W) { var e = CRJ_J['Enviar cobrança por e-mail'].erro(W, true); return e === 'Preencha E-mail.' ? crjFalta(['E-mail']) : e || (crvNada(W) ? 'Selecione ao menos um item para enviar.' : ''); },
    marca: function () {},
    clique: function (W, g) { if (g.id === 'crv-copia') { W.copia = g.checked; W.sujo = true; } if (W.oq && g.id === 'crv-oq-cob') { W.oq.cob = g.checked; W.sujo = true; } var m = /^crv-oq-n(\d+)$/.exec(g.id || ''); if (W.oq && m) { W.oq.N[+m[1]].on = g.checked; W.sujo = true; }
      if (W.oq && g.id === 'crv-oq-todas') { var on = g.textContent !== 'Desmarcar todas'; W.oq.N.forEach(function (x, i) { if (!x.ok) return; x.on = on; var c = document.getElementById('crv-oq-n' + i); if (c) c.checked = on; }); W.sujo = true; crvConta(W); return true; }
      crvConta(W); return false; },
    /* só notas marcadas: o e-mail «Nota fiscal emitida», sem a cobrança (US-07) */
    faz: function (W) { crjFecha(); acxAviso(W.oq && !W.oq.cob ? (W.oq.N.filter(function (x) { return x.on; }).length > 1 ? 'Notas fiscais enviadas por e-mail.' : 'Nota fiscal enviada por e-mail.') : 'E-mail enviado com sucesso.'); } };

  /* ---------- confirmação com a palavra digitada (o Diálogo do lote, 05c: «Para confirmar, digite …»; o botão só libera com a palavra) ---------- */
  function crvPalavra(pal) { return '<div class="cr-c crj-dl-c" data-st-c="crv-pal"><label for="crv-pal">Para confirmar, digite <b>' + esc(pal) + '</b></label><input id="crv-pal" autocomplete="off" data-crv-pal="' + esc(pal) + '"></div>'; }
  function crvConfere() { var i = $('#crv-pal'), ok = !!i && i.value.trim().toLowerCase() === i.getAttribute('data-crv-pal'); if (!ok && i) { var v = i.closest('.ds-dialogo'); crvErro(v, 'crv-pal', 'Digite ' + i.getAttribute('data-crv-pal') + ' para confirmar.'); i.focus(); } return ok; }
  function crvDlPalavra(tit, tx, pal, rot, fn) {
    stDialogo(tit, '<p class="ds-dialogo-tx">' + esc(tx) + '</p>' + crvPalavra(pal), [['Voltar', 'cr-b0', null], [rot, 'ds-botao-destrutivo', fn, crvConfere]], 'alertdialog', '#crv-pal');
    var b = $('.ds-dialogo-veu [data-st-dl-b="1"]'); if (b) b.setAttribute('aria-disabled', 'true'); }
  crecEv(10, function (e) { var i = e.target; if (!i || i.id !== 'crv-pal') return; var v = i.closest('.ds-dialogo'), b = v && v.querySelector('[data-st-dl-b="1"]'), ok = i.value.trim().toLowerCase() === i.getAttribute('data-crv-pal');
    if (b) b.setAttribute('aria-disabled', String(!ok)); if (ok && v) crvErro(v, 'crv-pal', ''); });

  /* Desmarcar como recebido (Recebimentos.cshtml:212-238; contratoDetalhe.js:2657-2672, 2752-2782): o conciliado não se desmarca */
  function crvDesmarca(r, p) { var P = r.cad.parc;
    if ((P.conc || []).indexOf(p.n) >= 0) return stDialogo('Recebimento conciliado', '<p class="ds-dialogo-tx">Este recebimento já foi conciliado. Para desmarcar, desfaça antes a conciliação em Conciliação bancária.</p>', [['OK', 'cr-b1', null]], 'alertdialog');
    crvDlPalavra('Desmarcar o recebimento da parcela ' + crvRot(r, p) + '?', 'Os valores já recebidos, total ou parcial, são descartados, e a parcela volta a ficar em aberto.', 'desmarcar', 'Desmarcar', function () {
      P.rec = crvTira(P.rec, p.n); if (P.recEm) delete P.recEm[p.n]; if (P.pg) delete P.pg[p.n]; crjDepois(r, 'Recebimento desmarcado. A parcela voltou a ficar em aberto.'); }); }
  /* Cancelar documento de cobrança (Recebimentos.cshtml:193-202; contratoDetalhe.js:2869-2895) */
  function crvCancDoc(r, p) { var P = r.cad.parc, dm = crpDocMin(crpDoc(r));
    crvDlPalavra('Cancelar o ' + dm + ' da parcela ' + crvRot(r, p) + '?', 'O ' + dm + ' é cancelado no banco e deixa de poder ser pago. A parcela continua em aberto, e um novo ' + dm + ' pode ser gerado pela parcela. Essa ação não pode ser desfeita.', 'cancelar', 'Cancelar ' + dm, function () {
      P.cancD = crvTira(P.cancD, p.n).concat([p.n]); P.emit = crvTira(P.emit, p.n); crjDepois(r, 'Cancelamento do ' + dm + ' solicitado ao banco.'); }); }
  /* o Gerar do ⋮ é direto, sem janela, como a produção (contratoCobranca.js:112-131, gerarDocumento); o novo vencimento da vencida fica só em Gerar documentos de cobrança (08u) */
  function crvGera(r, p) { var P = r.cad.parc, doc = crpDoc(r);
    P.emit = crvTira(P.emit, p.n).concat([p.n]); P.cancD = crvTira(P.cancD, p.n); P.semDoc = crvTira(P.semDoc, p.n); P.recus = crvTira(P.recus, p.n);
    crjDepois(r, (doc === 'Pix' ? 'Pix solicitado' : 'Boleto solicitado') + ' ao banco. Em instantes ele aparece na parcela.'); }

  /* o ⋮ da parcela (08t › [data-crp-pa]) entra por aqui; o foco volta ao ⋮ dela */
  var CRV_ABA = { 'Editar': 'Editar parcela', 'Marcar como recebido': 'Marcar como recebido', 'Enviar cobrança por e-mail': 'Enviar cobrança por e-mail' };
  function crvTrata(x) { return !!CRV_ABA[x] || x === 'Desmarcar como recebido' || x === 'Cancelar documento de cobrança' || /^Gerar (boleto|PIX|Pix|novo boleto|novo Pix|boleto de novo|Pix de novo)$/.test(x); }
  function crvVai(x, r, n) { var p = r && crvL(r, n); if (!p) return; CRJ.volta = '#conteudo [data-crp-pm="' + n + '"]'; crjVolta(); /* o Diálogo devolve o foco a quem estava com ele ao abrir (fxVeu) */
    if (CRV_ABA[x]) return crjAbre(CRV_ABA[x], r, n);
    if (x === 'Desmarcar como recebido') return crvDesmarca(r, p);
    if (x === 'Cancelar documento de cobrança') return crvCancDoc(r, p);
    return crvGera(r, p); }

  /* ===== D-109: o que os outros arquivos e o motor usam ===== */
  NS.CRJ = CRJ; NS.CRJ_J = CRJ_J; NS.crjAbre = crjAbre; NS.crjAno = crjAno; NS.crjCal = crjCal; NS.crjDepois = crjDepois; NS.crjDesenha = crjDesenha; NS.crjFalta = crjFalta; NS.crjFecha = crjFecha; NS.crjHoje = crjHoje; NS.crjJunta = crjJunta; NS.crjMais = crjMais; NS.crjMat = crjMat; NS.crjNum = crjNum; NS.crjR2 = crjR2; NS.crjRes = crjRes; NS.crjSync = crjSync; NS.crjTira = crjTira; NS.crjVisual = crjVisual; NS.crjVolta = crjVolta; NS.crvTrata = crvTrata; NS.crvVai = crvVai;
  XM.crec2 = { pinta: function () {} }; XM.sob('crec3', 'cobranca-recorrente-3');
})();
