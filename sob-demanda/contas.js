/* Contas a receber e Contas a pagar · o que o Fluxo de caixa (A receber, A pagar) e a página da conta ganharam da produção
   (LOTE 3 da conferência de tela; PM do Financeiro, 10/12/2026).
   Carregado só quando a lista do Fluxo de caixa ou a página de uma conta abre (08b-financeiro-contas.js, fxSob; D-105 item 2: o primeiro
   carregamento fica no teto de 4,9 MB); usa o motor pela ponte MOTOR_EXT.nfatApi (13-aberto-fatura.js). Aqui ficam:
   - o ⋮, o card aberto e o «Mais opções»: a conta paga sem as ações da conta em aberto; a conta de Pix sem «Gerar boleto» (grupo A);
   - os quatro status da produção no card, na página e no «Agrupar por Status», e a marca «Em breve» do A pagar (grupo B, D-45);
   - o «Gerar boleto» da conta a receber, que gera só o documento daquela parcela (grupo C);
   - os cinco totais por situação do A receber e do A pagar, clicáveis (D-45 item 33);
   - os Vínculos da página da conta a receber: a fatura ou o contrato, com link, e a nota (achado da conferência);
   - o «Editar» da conta com os campos da produção e os dados da própria conta; a conta recebida (paga) só muda categoria, centro de custo e anexos (item 14). */
(function () {
  var A = window.MOTOR_EXT && window.MOTOR_EXT.nfatApi; if (!A || window.MOTOR_EXT.ctas) return;
  window.MOTOR_EXT.sob('finPag', 'pagina-fatura'); /* D-152: o que a conta grava (Editar, Nova conta, boleto) mora lá (ctaGrava) */
  function contas() { return ((A.D().financeiro || {}).contas) || []; }
  function conta(id) { return contas().filter(function (c) { return c.id === id; })[0] || null; }
  function sec(c, rot) { var s = ((c && c.ab) || {}).secoes || [], x = s.filter(function (y) { return y[0] === rot; })[0]; return x ? String(x[2] || '') : ''; }
  /* a conta do menu: o flutuante do card (#mt-flut, _chave), o botão no card aberto (a chave do card) ou o «Mais opções» da página (a conta da página) */
  function idDo(b) { var w = b.closest('#mt-flut'), k = b.closest('[data-mt-chave^="conta:"], [data-mt-card^="conta:"]'), t = A.E().tela;
    if (w && w._chave) return String(w._chave).split(':')[1];
    if (k) return (k.getAttribute('data-mt-chave') || k.getAttribute('data-mt-card')).split(':')[1];
    return t && t.detalhe && t.card && t.card.d && /^cx\d+$/.test(t.card.d.id || '') ? t.card.d.id : ''; }
  /* D-45 (PM do Financeiro, 05/12/2026), itens 31 e 32; fluxo-de-caixa.feature, «Status do A receber», «Status do A pagar», «Marca "Em breve" no card da conta a pagar» e
     «A conta parcialmente recebida e a recebida a mais, na lista»: os quatro status da produção, calculados pelo valor recebido (pago) e pelo vencimento
     (ContaPagar.cs:32-47; ContaPagarExpressions.cs:97-100). O nome aparece no card, na página e no «Agrupar por Status»; o dado guarda o status antigo
     (data-status), que dá a cor e o ícone até o pedido de tela (a-definir-FIN-6). «Erro» deixa de ser status (fica a marca crítica do card); «Em breve» vira marca. */
  var ORD = ['Recebimento em atraso', 'Pagamento em atraso', 'Aguardando recebimento', 'Aguardando pagamento', 'Recebido parcialmente', 'Pago parcialmente', 'Recebido', 'Pago'];
  function cel(c) { return ((c && c.cels) || [])[0] || {}; }
  function pago(c) { return !!c && (c.st === 'Paga' || /^(Paga em|Recebido em|Pago em)$/.test(cel(c).r || '')); }
  function sit(c) { if (!c) return ''; var r = c.lado === 'receber', pg = pago(c), pc = !pg && (+c.recebido > 0 || +c.pago > 0), at = !pg && (c.st === 'Vencida' || /^Venceu/.test(cel(c).r || ''));
    return pg ? (r ? 'Recebido' : 'Pago') : pc ? (r ? 'Recebido parcialmente' : 'Pago parcialmente') : at ? (r ? 'Recebimento em atraso' : 'Pagamento em atraso') : r ? 'Aguardando recebimento' : 'Aguardando pagamento'; }
  function breve(c) { return !!c && c.lado === 'pagar' && c.st === 'Em breve' && !pago(c); }
  var MARCA = '<span data-ctas-marca="" style="margin-left: var(--md-sys-space-8); padding: 0 var(--md-sys-space-8); border-radius: var(--md-sys-shape-corner-full); background: var(--fundo-sutil); color: var(--texto-secundario); font-size: var(--md-sys-typescale-label-small-size); font-weight: 600; white-space: nowrap;">Em breve</span>';
  function nome(n, c) { var x = sit(c); if (!n || !x) return; if (n.textContent !== x) n.textContent = x; var pt = n.closest('article'), t0; pt = pt && pt.querySelector('[data-ds-zona=ponta][title]'); if (pt && pt.title !== (t0 = pt.title.split(' · ')[0] + ' · ' + x)) pt.title = t0; /* a dica do ícone */ var m = n.parentNode.querySelector('[data-ctas-marca]'), b = breve(c); if (b && !m) n.insertAdjacentHTML('afterend', MARCA); else if (!b && m) m.remove(); porque(n.closest('article'), c); }
  /* CX2-PORQUE (/ds-codigo, 11/12; volta da Revisão W2 #1211-desenho-revisao-8): o «Erro» saiu do status pelo D-45 e a conta segue crítica (crit, do PM);
     a regra dos status da Maira (18/11) pede que o card crítico diga o porquê. Com o status «Aguardando …», o card ganha a tag pela mesma peça do motor
     ([data-ds-zona=alertas] .mt-et, 01b-nucleo-lista, etiquetasNoId); o texto é o do A receber para a mesma parcela, «Erro no documento», e a dica, a forma de
     pagamento da conta. O status em atraso já é o porquê e fica sem tag; a conta paga ou com alertas próprios não ganha esta */
  function porque(a, c) { var id = a && a.querySelector('[data-v1-org-id]'); if (!id) return; var z = id.querySelector('[data-ctas-porque]'), t = c && c.crit && c.st === 'Erro' && !pago(c) && !/em atraso$/.test(sit(c)) && !(c.alertas || []).length ? 'Erro no documento' : '';
    if (!t) { if (z) z.remove(); return; } if (z) return; id.insertAdjacentHTML('beforeend', '<span data-ds-zona="alertas" data-no-id="" data-ctas-porque=""><span class="mt-et" title="' + A.esc(sec(c, 'Forma de pagamento') || t) + '">' + A.esc(t) + '</span></span>'); }
  function rotulos() { [].forEach.call(document.querySelectorAll('#conteudo [data-mt-card^="conta:"]'), function (k) { nome(k.querySelector('[data-ds-zona=status-nome]'), conta(k.getAttribute('data-mt-card').split(':')[1])); });
    var t = A.E().tela, d = t && t.detalhe && t.card && t.card.d; if (d && /^cx\d+$/.test(d.id || '')) nome(document.querySelector('#conteudo .det-pag [data-ds-zona=status-nome]'), conta(d.id)); }
  /* o ⋮, o card aberto e o «Mais opções»: a conta paga não oferece o que é da conta em aberto; «Gerar boleto» só na parcela de boleto sem documento (grupo C, abaixo;
     a de Pix não tem boleto: o documento sai pela forma da parcela, faturaDetalhe.js; a conta a receber da produção não gera documento, ModalContaReceber.cshtml) */
  var DA_ABERTA = ['Registrar pagamento', 'Gerar boleto', 'Enviar', 'Pagar'];
  /* grupo C (achado da conferência de tela, 10/12): «Gerar boleto» da conta a receber gera só o documento daquela parcela, como o botão da linha de Recebimentos da
     fatura e do contrato na produção (Faturas/FormaDePagamento.cshtml:279-345, Contratos/Recebimentos.cshtml:82-89, faturaDetalhe.js:2639-2660): direto, sem janela, com o
     aviso «Enviando recebimento para processar documento...»; a forma da parcela passa a dizer que o documento está sendo criado. O botão só existe na parcela de
     boleto ainda sem documento ou com erro (o reenvio); a de Pix, a sem cobrança e a que já tem boleto não o têm. Antes abria a captura do contrato (CT-006). */
  var CRIANDO = 'Boleto · Estamos criando o documento de cobrança para você, atualize a página.';
  function semDoc(c) { return /^Boleto · (ainda )?não gerado/.test(sec(c, 'Forma de pagamento')); }
  function gera(c) { var f = (((c.ab || {}).secoes) || []).filter(function (y) { return y[0] === 'Forma de pagamento'; })[0]; if (f) f[2] = CRIANDO;
    A.E().mais = null; A.aviso(null); if (window.MOTOR_EXT.aviso) window.MOTOR_EXT.aviso('Enviando recebimento para processar documento...'); }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[role=menu] [role=menuitem], .det-menu button, #conteudo [data-mt-chave^="conta:"] button');
    if (!b || b.textContent.replace(/\s+/g, ' ').trim() !== 'Gerar boleto') return; var c = conta(idDo(b)); if (!c || c.lado !== 'receber') return;
    e.preventDefault(); e.stopImmediatePropagation(); var X = window.MOTOR_EXT; if (X.ctaBoleto) X.ctaBoleto(c); else if (semDoc(c)) gera(c); }, true);
  function menus() { [].forEach.call(document.querySelectorAll('[role=menu] [role=menuitem], #conteudo [data-mt-chave^="conta:"] button, #conteudo [data-mt-card^="conta:"] button'), function (b) {
      var x = b.textContent.trim(); if (DA_ABERTA.indexOf(x) < 0) return; var c = conta(idDo(b)); if (!c || !(pago(c) || (x === 'Gerar boleto' && !semDoc(c)))) return;
      var foco = document.activeElement === b, mn = b.closest('[role=menu]'); b.remove(); if (foco) { var f = mn && mn.querySelector('[role=menuitem]'); if (f) f.focus(); } }); }
  /* «Agrupar por Status»: os grupos são os status da produção, na ordem de ORD; a seta recolhe e abre aqui (o grupo do motor é o da captura) */
  var FOLD = {};
  function some(r, x) { r.toggleAttribute('data-ctas-dobra', x); vis(r); }
  function vis(r) { var x = r.hasAttribute('data-ctas-dobra') || r.hasAttribute('data-ctas-fora'); r.hidden = x; r.style.display = x ? 'none' : ''; } /* o display do card ganha do atributo hidden */
  function seta(b, ab) { b.setAttribute('aria-expanded', String(ab)); var p = b.querySelector('svg path'); if (p) p.setAttribute('d', ab ? 'm6 9 6 6 6-6' : 'm9 18 6-6-6-6'); }
  function grupos() { var sel = document.querySelector('#conteudo select[aria-label^="Agrupar por"]'), L = document.querySelector('#conteudo .mt-lista'); if (!sel || sel.value !== 'Status' || !L) return;
    var hs = [].slice.call(L.querySelectorAll(':scope > .fin-grupo.mt-agrg')), rs = [].slice.call(L.querySelectorAll(':scope > .mt-linha[data-mt-card^="conta:"]')); if (!hs.length || !rs.length) return;
    var sig = rs.map(function (r) { return r.getAttribute('data-mt-card'); }).join(); if (L.getAttribute('data-ctas-agr') === sig && !hs.some(function (h) { return !h.hasAttribute('data-ctas-g'); })) return;
    var G = {}; rs.forEach(function (r) { var n = sit(conta(r.getAttribute('data-mt-card').split(':')[1])); (G[n] = G[n] || []).push(r); });
    var tpl = hs[0].cloneNode(true), mk = document.createComment('ctas'); L.insertBefore(mk, hs[0]); hs.forEach(function (h) { h.remove(); });
    var fr = document.createDocumentFragment(); ORD.filter(function (n) { return G[n]; }).forEach(function (n, gi) { var h = tpl.cloneNode(true), b = h.querySelector('.pl-grupo'), q = G[n].length, ab = !FOLD[n];
      h.setAttribute('data-mt-agrg', gi); h.setAttribute('data-ctas-g', n); h.removeAttribute('data-mt-agrg-sem'); b.title = n + ' · ' + q + (q === 1 ? ' item' : ' itens'); h.querySelector('.pl-gn').textContent = n; h.querySelector('.pl-gc').textContent = q; seta(b, ab);
      fr.appendChild(h); G[n].forEach(function (r) { r.removeAttribute('data-mt-semgrupo'); some(r, !ab); fr.appendChild(r); }); }); /* todo card tem status da produção: nenhum fica «sem grupo» */
    mk.replaceWith(fr); L.setAttribute('data-ctas-agr', sig); }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ctas-g] > .pl-grupo'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation();
    var h = b.parentNode, n = h.getAttribute('data-ctas-g'), ab = b.getAttribute('aria-expanded') !== 'true'; FOLD[n] = !ab; seta(b, ab);
    for (var r = h.nextElementSibling; r && !r.matches('.fin-grupo'); r = r.nextElementSibling) if (r.matches('.mt-linha')) some(r, !ab); }, true);
  /* D-45 item 33 (PM do Financeiro, 05/12/2026); fluxo-de-caixa.feature, «Totais por situação, clicáveis, no A receber e no A pagar»: com o lado A receber (ou A pagar)
     ligado, a linha dos cinco totais da produção, cada um com a quantidade de contas, das contas que a lista mostra agora (ContasReceber/Index.cshtml:66-124,
     ContasPagar/Totalizadores.cshtml:11-32; a conta de cada um: ContaReceberQueries.cs:1311-1420). Clicar num total filtra a lista e mostra «Filtrando: …»; o mesmo
     de novo, ou o Total, desfaz (contasReceber.js:1890-1962). O que falta é o valor menos o já recebido; a parcial conta o que falta e o que já entrou. O componente
     é o mesmo indicador da linha de cima (08-financeiro, finBloco). */
  var SIT = { lado: '', k: '' };
  function num(s) { return Number(String(s || '').replace(/[^\d,]/g, '').replace(',', '.')) || 0; }
  function cls(c) { var r = cel(c).r || '', v = cel(c).v || '', o = window.MOTOR_EXT.fxNum(c), fa = o.fa; /* D-159 (B3): a mesma conta do alto (08b) */
    return { fa: fa, rc: o.rc, k: !fa ? '' : (c.st === 'Vencida' || /^Venceu/.test(r)) ? 'atraso' : (r === 'Vence em' && /^hoje$/i.test(v)) ? 'hoje' : 'futuro' }; }
  function lado() { var b = document.querySelector('#conteudo .fin-linha[data-fin-lados] [data-fin-ind][aria-pressed="true"] .r122-rot'), x = b ? b.textContent.trim() : ''; /* 19/12 (D-123): o lado vem do indicador ligado, não mais do seletor da barra */ return x === 'A receber' ? 'receber' : x === 'A pagar' ? 'pagar' : ''; }
  function totais() { var ld = lado(), L0 = document.querySelector('#conteudo .fin-linha:not([data-ctas-tot])'), T = document.querySelector('#conteudo [data-ctas-tot]'), rs = [].slice.call(document.querySelectorAll('#conteudo .mt-lista .mt-linha[data-mt-card^="conta:"]'));
    if (document.querySelector('#conteudo .fin-linha[data-fin-lados]') && ld !== SIT.lado) SIT = { lado: ld, k: '' };
    if (SIT.k && SIT.per != null && per() && per() !== SIT.per) SIT.k = ''; /* 18/12 (D-115, item 10): trocar o período solta o card */ /* na página da conta não há lados: o total escolhido fica para a volta */
    rs.forEach(function (r) { var c = conta(r.getAttribute('data-mt-card').split(':')[1]), o = c && cls(c), fora = !!SIT.k && SIT.k !== 'total' && !!o && !(SIT.k === 'rec' ? o.rc > 0 : o.k === SIT.k); if (fora !== r.hasAttribute('data-ctas-fora')) { r.toggleAttribute('data-ctas-fora', fora); vis(r); } });
    [].forEach.call(document.querySelectorAll('#conteudo .mt-lista > .fin-grupo'), function (g) { var v = false; for (var r = g.nextElementSibling; r && !r.matches('.fin-grupo'); r = r.nextElementSibling) if (r.matches('.mt-linha') && !r.hasAttribute('data-ctas-fora')) v = true;
      if (g.hasAttribute('data-ctas-vazio') === v) { g.toggleAttribute('data-ctas-vazio', !v); g.style.display = v ? '' : 'none'; } }); /* o grupo sem conta no filtro some */
    if (!ld || !L0) { if (T) T.remove(); var F0 = document.querySelector('#conteudo [data-ctas-filtrando]'); if (F0) F0.remove(); return; }
    var S = { atraso: [0, 0], hoje: [0, 0], futuro: [0, 0], rec: [0, 0], par: 0, acr: 0, tar: 0, des: 0, mais: 0 }; rs.forEach(function (r) { var c = conta(r.getAttribute('data-mt-card').split(':')[1]); if (!c || c.lado !== ld) return; var o = cls(c);
      if (o.k) { S[o.k][0] += o.fa; S[o.k][1]++; } if (o.rc > 0) { S.rec[0] += o.rc; S.rec[1]++; if (o.fa) S.par += o.rc; }
      (c._recs || []).forEach(function (x) { S.des += +x.d || 0; S.tar += +x.t || 0; S.acr += Math.max(0, (+x.l || 0) - (+x.v || 0) - (+x.d || 0)); }); S.mais += +c.aMais || 0; }); /* os detalhes vêm das baixas da conta (08b, fxRegistrar) */
    var R = ld === 'receber', tot = S.atraso[0] + S.hoje[0] + S.futuro[0] + S.rec[0] + S.des, nt = rs.filter(function (r) { var c = conta(r.getAttribute('data-mt-card').split(':')[1]); return c && c.lado === ld; }).length;
    var B = [['atraso', 'Em atraso', S.atraso, 'O que falta ' + (R ? 'receber' : 'pagar') + ' das contas vencidas, inclusive o que falta da parcial vencida.'], ['hoje', 'Vencem hoje', S.hoje, 'O que falta das contas que vencem hoje.'],
      ['futuro', R ? 'Futuros' : 'A vencer', S.futuro, 'O que falta das contas que vencem depois de hoje.'],
      ['rec', R ? 'Recebidos' : 'Pago no período', S.rec, R ? 'O que já entrou, antes da tarifa do banco. Detalhes: Acréscimos recebidos ' + A.brl(S.acr) + ' · Tarifas aplicadas ' + A.brl(S.tar) + ' · Descontos concedidos ' + A.brl(S.des) + ' · Recebidos a mais ' + A.brl(S.mais) + '.' : 'O que já saiu no período.'],
      ['total', 'Total no período', [tot, nt], 'A soma dos quatro' + (R ? ' e dos descontos concedidos' : '') + '. Clique para ver todas.']];
    var h = B.map(function (b) { var on = SIT.k === b[0] || (b[0] === 'total' && !SIT.k), ext = b[2][1] + (b[2][1] === 1 ? ' conta' : ' contas') + (b[0] === 'rec' && S.par > 0 ? ' · Sendo ' + A.brl(S.par) + ' em ' + (R ? 'recebimentos' : 'pagamentos') + ' parciais' : '');
      return '<button type="button" data-ctas-sit="' + b[0] + '" aria-pressed="' + on + '" data-ds="Indicador visual" class="r122k est' + (b[0] === 'atraso' && b[2][1] ? ' crit' : '') + '" title="' + A.esc(b[3]) + '"><div class="r122-in"><div class="r122-txt"><div class="r122-cab"><span class="r122-rot"><span>' + A.esc(b[1]) + '</span></span></div>' +
        '<div class="r122-nx"><div class="r122-num"><b><small>R$</small>' + A.esc(A.brl(b[2][0]).replace('R$ ', '')) + '</b></div><div class="r122-ext"><span' + (b[0] === 'atraso' && b[2][1] ? ' class="r122-crit"' : '') + '>' + A.esc(ext) + '</span></div></div></div></div></button>'; }).join('');
    var fl = SIT.k && SIT.k !== 'total' ? B.filter(function (b) { return b[0] === SIT.k; })[0] : null, ft = fl ? '<b>Filtrando: ' + A.esc(fl[1]) + '</b><span>' + fl[2][1] + (fl[2][1] === 1 ? ' conta' : ' contas') + '</span>' : '';
    if (!T) { T = document.createElement('div'); T.setAttribute('role', 'group'); T.className = 'r122l fin-linha'; T.setAttribute('data-ctas-tot', ''); T.setAttribute('data-ds', 'Linha de indicadores'); T.setAttribute('data-ds-variante', 'D3 Régua'); T.setAttribute('data-r122-sem-rod', ''); T.setAttribute('data-r122-ext', ''); T.setAttribute('data-comp', 'A'); }
    if (L0.nextElementSibling !== T) L0.after(T); T.setAttribute('aria-label', 'Totais por situação · ' + (R ? 'A receber' : 'A pagar')); if (T.innerHTML !== h) T.innerHTML = h;
    var P = document.querySelector('#conteudo [data-ctas-filtrando]'); if (!ft) { if (P) P.remove(); return; } if (!P) { P = document.createElement('p'); P.className = 'fin-tit'; P.setAttribute('data-ctas-filtrando', ''); P.setAttribute('role', 'status'); }
    var BR = document.querySelector('#conteudo .fin-barra') || T, LS = document.querySelector('#conteudo .mt-lista'); /* «Filtrando» logo acima da lista. 18/12 (D-115, item 10): só se move quando não
       está entre a barra e a lista; antes, com outro filtro ligado, a linha dos filtros ativos e o «Filtrando» disputavam o lugar logo depois da barra e a página travava */
    var ok = P.parentNode === BR.parentNode && !!(BR.compareDocumentPosition(P) & 4) && (!LS || LS.parentNode !== P.parentNode || !!(P.compareDocumentPosition(LS) & 4)); if (!ok) BR.after(P); if (P.innerHTML !== ft) P.innerHTML = ft; }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-ctas-sit]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation();
    var k = b.getAttribute('data-ctas-sit'); SIT.k = k === 'total' || SIT.k === k ? '' : k; SIT.per = per(); totais(); }, true);
  function per() { var p = document.querySelector('#conteudo .agm-per-rot'); return p ? p.textContent.trim() : ''; }
  /* 18/12 (D-115, item 10; AT-8703, PR 15874; contasReceber.js:1914-2000): mexer em Status, na Data (Vencimento ou Recebimento) ou no período solta o card escolhido; os outros
     filtros cruzam com ele. O painel de Filtros mora no #acx-pop (shadow DOM): o caminho do evento diz de onde veio; o período, o totais() vê pelo rótulo dele */
  function solta(e) { if (!SIT.k || !lado()) return; var p = e.composedPath ? e.composedPath() : [], sai = p.some(function (x) { if (!x || !x.getAttribute) return false;
      if (x.tagName === 'SELECT' && x.getAttribute('aria-label') === 'Data') return true; if (x.getAttribute('role') === 'option' && x.getRootNode && x.getRootNode().host && x.getRootNode().host.id === 'acx-pop') return true;
      return false; });
    if (sai) { SIT.k = ''; setTimeout(totais, 0); } }
  window.addEventListener('change', solta, true); window.addEventListener('click', solta, true);
  /* a página da conta a receber mostra nos Vínculos o mesmo vínculo do card aberto (antes, «0 · Nenhum item.»): «Conta vinculada a fatura» ou «ao contrato», com link,
     como o aviso da janela da conta na produção (ContasReceber/ModalContaReceber.cshtml:52-80), a nota fiscal e a origem */
  function vinculos() { var t = A.E().tela, d = t && t.detalhe && t.card && t.card.d, c = d && /^cx\d+$/.test(d.id || '') ? conta(d.id) : null; if (!c || c.lado !== 'receber') return;
    var S = document.querySelector('#conteudo [data-det-bloco="vinculos"]'); if (!S || S.hasAttribute('data-ctas-v') || !S.querySelector('.det-vz')) return; /* só o bloco vazio */
    var fa = (sec(c, 'Faturas').match(/^(F-\d+)/) || [])[1], ct = (sec(c, 'Origem').match(/Contrato (A-\d+)/) || [])[1], nf = sec(c, 'Nota fiscal'), og = sec(c, 'Origem'), li = [], lk = function (tx, tp, k) { return '<li><span>' + tx + ' </span><a class="det-link v1g-lk" href="#detalhe/' + tp + '/' + k + '">' + A.esc(k) + '</a></li>'; };
    if (fa) li.push(lk('Conta vinculada à fatura', 'fatura', fa)); else if (ct) li.push(lk('Conta vinculada ao contrato', ((A.D().financeiro || {}).cobrancasRecorrentes || []).some(function (x) { return x.id === ct; }) ? 'cobranca-recorrente' : 'contrato', ct)); /* D-96: o contrato de hoje abre a cobrança recorrente (08b, fxCt) */
    if (nf && !/^Nenhuma/.test(nf)) li.push('<li><span>Nota fiscal: </span>' + A.esc(nf) + '</li>'); if (!li.length) return;
    S.setAttribute('data-ctas-v', ''); var n = S.querySelector('.det-n'), vz = S.querySelector('.det-vz'), h = (og ? '<div class="det-cs"><span class="det-cv">Origem: ' + A.esc(og) + '</span></div>' : '') + '<ul class="det-vinc">' + li.join('') + '</ul>';
    if (n) n.textContent = li.length; if (vz) vz.outerHTML = h; else S.insertAdjacentHTML('beforeend', h); }
  /* Item 14 (fluxo-de-caixa.feature, «Conta a pagar já paga: só a categoria, o centro de custo e os anexos mudam» e «Conta a receber já recebida…»; D-53, D-87):
     o «Editar» da conta (a cópia da v142, na sombra de #acx-camada) ganha os campos da janela da produção (ModalContaReceber.cshtml:97-308; ModalContaPagar.cshtml:116-350)
     com os dados da própria conta. A cópia é guardada por status e título: a conta sem cópia própria abria com os dados de outra (cx8, cx10, cx13, todo o A pagar) e com
     «Situação», que deixava desmarcar o pagamento. Sai a Situação (a produção não tem); a conta recebida (paga) fica só com Categoria, Centro de custo e Anexos abertos,
     e «Padrão de criação» não muda depois de criada a conta. Os avisos de vínculo e de conciliação (08b, fxEditar) ficam.
     Volta da conferência (10/12, D-87): o Vencimento é o campo de data da própria janela (txt_data_vencimento_previsto), não o «Adiar vencimento» com Motivo, que a produção
     não tem (o #1124-maestro-w-32 era sugestão, não decisão); e a conta a receber de fatura trava Cliente, Valor, Vencimento e Forma de pagamento
     (FaturaIdDesabilitarAttr, ModalContaReceber.cshtml:114, 281, 300 e 323; ContaReceberModel.cs:123), que mudam na fatura.
     14/12 (D-114, item 14 do mapa): o «Adiar vencimento» com Motivo volta, ao lado do campo de data (que fica, como a produção). Abre o mesmo Diálogo do 12-criar
     (data-b="Adiar vencimento"); o novo vencimento vai para o campo. Não aparece na conta paga ou recebida nem na conta de fatura, em que o vencimento está travado */
  /* D-153 (21/12, decisoes.md D-153): a categoria e o centro de custo do «Editar» e da Nova conta leem a base do cadastro (MOTOR_EXT.finCat e finCc, 08d): receita na conta a
     receber, despesa na conta a pagar, os centros ativos. Eram listas fixas, sem «Tarifas bancárias» na conta a pagar */
  function CAT(lado) { return window.MOTOR_EXT.finCat(lado === 'pagar' ? 'despesa' : 'receita'); }
  function CCS(a) { return window.MOTOR_EXT.finCc(a); } /* a: o centro já gravado, mesmo inativo, primeiro */
  function cad(k) { return ((((A.D().ajustes || {}).cadastros || {})[k] || [])[0] || {}).linhas || []; }
  function hoje() { return String(A.D().HOJE || '2026-10-09').slice(0, 10); }
  function iso(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function venc(c) { var x = cel(c), v = String(x.v || ''), r = String(x.r || ''), h = new Date(hoje() + 'T12:00'), n = parseInt(v, 10), m = /^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/.exec(v);
    if (m) return (m[3] || h.getFullYear()) + '-' + m[2] + '-' + m[1]; if (/hoje/i.test(v + r)) return hoje();
    if (n >= 0) { h.setDate(h.getDate() + (/^Venceu/.test(r) ? -n : n)); return iso(h); } return ''; }
  function brD(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function origem(c) { var fa = (sec(c, 'Faturas').match(/^(F-\d+)/) || [])[1], ct = (sec(c, 'Origem').match(/Contrato (A-\d+)/) || [])[1], v = c.vinculo || {};
    return c.obj + (fa ? ' · Fatura ' + fa : ct ? ' · Contrato ' + ct : v.tipo === 'compra' ? ' · Compra ' + v.cod : ''); }
  function cpo(id, rot, ctl, req, dica) { return '<div class="v1ed-c"><label for="' + id + '"' + (rot.l ? ' data-ctas-rot=""' : '') + '>' + A.esc(rot.t || rot) + (req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label>' + ctl + (dica ? '<div class="d">' + A.esc(dica) + '</div>' : '') + '</div>'; }
  function inp(id, l, v, o) { o = o || {}; return '<input id="' + id + '" data-l="' + A.esc(l) + '"' + (o.req ? ' data-req="1" aria-required="true"' : '') + (o.tipo ? ' type="' + o.tipo + '"' : '') + (o.cb ? ' data-r137p-cb="' + o.cb + '"' : '') + (o.fixo ? ' disabled data-ctas-fixo=""' : '') + ' value="' + A.esc(v || '') + '">'; }
  function sel(id, l, ops, v, r) { if (v && ops.indexOf(v) < 0) ops = ops.concat([v]); return '<select id="' + id + '" data-l="' + A.esc(l) + '">' + ops.map(function (x) { return '<option' + (x === v ? ' selected' : '') + (x === '' ? ' value="">Escolha' : r ? ' value="' + A.esc(x) + '">' + A.esc(r(x)) : '>' + A.esc(x)) + '</option>'; }).join('') + '</select>'; }
  /* 20/12 (conferência da D-144, junto à D-142): o título do grupo do Editar no 16/600 da D-135, como nas outras gavetas (era caixa alta pequena) */
  function bloco(t, tr, h) { return '<section class="v1ed-sec" data-v1ed-sec="ctas-' + t.toLowerCase().replace(/[^a-z]/g, '') + '"' + (tr ? ' data-ctas-trava=""' : '') + '><h3 style="margin:0 0 var(--espaco-16);font-size:var(--texto-tamanho-16);line-height:24px;font-weight:600;color:var(--texto-principal);text-transform:none;letter-spacing:normal">' + A.esc(t) + '</h3><div class="v1ed-grade">' + h + '</div></section>'; }
  function aviso(t, at) { return '<div ' + (at || 'data-ctas-aviso=""') + ' role="note" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4);margin:0 0 var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-left:4px solid var(--borda-foco);background:var(--fundo-sutil);border-radius:var(--md-sys-shape-corner-extra-small)"><span>' + A.esc(t) + '</span></div>'; }
  function entidade(c) { var n = c.cli; return cad('colaboradores').some(function (l) { return l.t === n; }) ? 'Colaborador' : cad('clientes').some(function (l) { return l.t === n; }) ? 'Cliente' : 'Fornecedor'; }
  function edita(sr) { var ed = sr.querySelector('.v1ed[data-v1-editar]'), lg = ed && /^A (pagar|receber)$/.exec(ed.getAttribute('data-v1-editar') || ''); if (!lg || ed.hasAttribute('data-ctas-ed')) return;
    if (!ed.hasAttribute('data-fx-ed') && (ed._ctasN = (ed._ctasN || 0) + 1) < 15) { clearTimeout(ed._ctasT); ed._ctasT = setTimeout(function () { edita(sr); }, 60); return; } /* depois dos avisos do 08b */
    var t = A.E().tela, c = ed._fxD || (t && t.card && t.card.d && conta(t.card.d.id)), corpo = ed.querySelector('[data-v1ed-corpo="dados"]'); if (!c || !corpo) return; ed.setAttribute('data-ctas-ed', '');
    var rec = c.lado === 'receber', pg = pago(c), fat = rec && /^F-[0-9]+/.test(sec(c, 'Faturas')), cat = String(c.pre || '').replace(/ · $/, ''), h2 = ed.querySelector('.v1ed-topo h2'), s = ed.querySelector('.v1ed-topo .s'), ct = ed.querySelector('[data-v1ab-cartao]');
    var tt = rec ? c.titulo : c.titulo + ' · ' + c.cli, st = (rec ? [cat, c.cli, sit(c)] : [c.cli, sit(c)]).filter(Boolean).join(' · ');
    if (h2) { h2.textContent = tt; h2.title = tt; } if (s) { s.textContent = st; s.title = st; if (s.hasAttribute('data-v1-cli')) s.setAttribute('data-v1-cli', c.cli); }
    if (ct) { var ic = ct.querySelector('svg'), og = A.esc(origem(c)), sm = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--menu-texto-secundario)', co = 'display:flex;flex-direction:column;gap:var(--md-sys-space-2);min-width:0'; /* o cartão do topo, igual em toda conta (as cópias variam) */
      ct.innerHTML = '<span style="display:flex;align-items:center;gap:var(--md-sys-space-12);min-width:0;flex:1 1 280px">' + (ic ? ic.parentNode.outerHTML : '') + '<span style="' + co + '"><b style="font-size:var(--md-sys-typescale-title-small-size);line-height:1.3;color:var(--texto-sobre-acao)" title="' + og + '">' + og + '</b>' +
        '<span style="' + sm + '" data-v1-cli="' + A.esc(c.cli) + '" role="link" tabindex="0">' + A.esc(c.cli) + '</span></span></span><span style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8) var(--md-sys-space-24)">' +
        (c.cels || []).slice(0, 2).map(function (x) { return '<span style="' + co + '"><b style="font-size:var(--md-sys-typescale-label-large-size);font-weight:700;color:var(--texto-sobre-acao)">' + A.esc(x.v) + '</b><span style="' + sm + '">' + A.esc(rec && x.r === 'Paga em' ? 'Recebido em' : x.r) + '</span></span>'; }).join('') + '</span>'; }
    var vc = venc(c), cp = /^(\d{2})\/(\d{4})$/.exec(c.competencia || ''), cpv = cp ? cp[2] + '-' + cp[1] + '-01' : vc ? vc.slice(0, 8) + '01' : '', en = rec ? 'Cliente' : entidade(c), fm = window.MOTOR_EXT.fxForma(c);
    var cc = c.centroCusto || '', P = 'ctas-e-'; /* a conta rateada abre com o bloco do rateio (item 7, edRat), sem centro direto */
    var dados = (rec ? '' : cpo(P + 'en', 'Entidade', sel(P + 'en', 'Entidade', ['Fornecedor', 'Colaborador', 'Cliente'], en))) +
      cpo(P + 'cr', { t: en, l: 1 }, inp(P + 'cr', en, c.cli, { req: 1, cb: en === 'Cliente' ? 'cliente' : en === 'Fornecedor' ? 'fornecedor' : '' }), 1) +
      cpo(P + 'ds', 'Descrição', inp(P + 'ds', 'Descrição', c.titulo, { req: 1 }), 1) + cpo(P + 'cp', 'Data de competência', inp(P + 'cp', 'Data de competência', cpv, { req: 1, tipo: 'date' }), 1) +
      cpo(P + 'pc', 'Padrão de criação', inp(P + 'pc', 'Padrão de criação', c.recorrente ? 'Recorrente · ' + (c.recorrente === 'Mensal' ? 'Mensalmente' : c.recorrente) : 'Avulso', { fixo: 1 }), 0, 'Não muda depois de criada a conta.') +
      cpo(P + 'ob', 'Observação', '<textarea id="' + P + 'ob" data-l="Observação">' + A.esc(c._ob || '') + '</textarea>');
    var prev = cpo(P + 'vl', 'Valor (R$)', inp(P + 'vl', 'Valor', String((c.cels || [])[1] ? c.cels[1].v : '').replace(/^R\$\s*/, ''), { req: 1 }), 1) +
      cpo(P + 'ac', 'Acréscimo (R$)', inp(P + 'ac', 'Acréscimo (R$)', '0,00')) + cpo(P + 'de', 'Desconto (R$)', inp(P + 'de', 'Desconto (R$)', '0,00')) +
      cpo(P + 'vc', 'Vencimento', inp(P + 'vc', 'Vencimento', vc, { req: 1, tipo: 'date' }) + (pg || fat ? '' : '<div data-l="Vencimento" data-ctas-adv="" style="margin-top:var(--md-sys-space-4)"><span hidden></span><button type="button" class="cr-b0" data-b="Adiar vencimento">Adiar vencimento</button></div>'), 1) +
      cpo(P + 'cb', 'Conta bancária', sel(P + 'cb', 'Conta bancária', ativas(), c.contaBancaria || ativas()[0]), 1) +
      (rec ? cpo(P + 'fp', 'Forma de pagamento', sel(P + 'fp', 'Forma de pagamento', [''].concat(window.MOTOR_EXT.cobFormas ? window.MOTOR_EXT.cobFormas() : []), fm)) : '');
    var cls = cpo(P + 'ca', 'Categoria', sel(P + 'ca', 'Categoria', [''].concat(CAT(c.lado)), cat)) +
      cpo(P + 'cc', 'Centro de custo', sel(P + 'cc', 'Centro de custo', [''].concat(CCS(cc)), cc, window.MOTOR_EXT.finCcRot)); /* uma lista só, como a produção */
    var mais = corpo.querySelector('section[data-v1ed-sec="mais"]'); if (mais) [].forEach.call(mais.querySelectorAll('.v1ed-acc'), function (a) { var bb = a.querySelector('b'); if (!bb || bb.textContent !== 'Anexos') a.remove(); });
    if (mais) { var mh = mais.querySelector(':scope > h3'); if (mh) mh.remove(); } /* 20/12, D-142 item 2: sem «Mais dados» na conta; sobra só o bloco Anexos, como na Nova conta */
    [].forEach.call(corpo.querySelectorAll('section.v1ed-sec:not([data-v1ed-sec="mais"])'), function (x) { x.remove(); });
    var h = (pg ? aviso(rec ? 'Conta recebida: só os recebimentos, a categoria, o centro de custo e os anexos mudam.' : 'Conta paga: só a categoria, o centro de custo e os anexos mudam.') : fat ? aviso('Conta de fatura: o cliente, o valor, o vencimento e a forma de pagamento mudam na fatura.') : '') +
      bloco('Dados', 1, dados) + bloco('Previsto', 1, prev) + (rec && c.contaBancaria !== 'Conta digital' ? bloco('Recebido', 0, '<div data-ctas-rec=""></div>') : '') + bloco('Categoria e centro de custo', 0, cls);
    if (mais) mais.insertAdjacentHTML('beforebegin', h); else corpo.insertAdjacentHTML('beforeend', h);
    if (!sr.querySelector('style[data-ctas-css]')) { var sy = document.createElement('style'); sy.setAttribute('data-ctas-css', ''); sy.textContent = '.v1ed input:disabled,.v1ed textarea:disabled,.v1ed select:disabled{background:var(--fundo-sutil);color:var(--texto-secundario);cursor:not-allowed}'; sr.appendChild(sy); } /* o campo travado parece travado */
    if (pg) [].forEach.call(corpo.querySelectorAll('section[data-ctas-trava] input, section[data-ctas-trava] select, section[data-ctas-trava] textarea, section[data-ctas-trava] .v1ed-res'), function (x) { if (x.tagName === 'DIV') { x.style.background = 'var(--fundo-sutil)'; x.style.color = 'var(--texto-secundario)'; x.setAttribute('aria-disabled', 'true'); } else x.disabled = true; });
    else if (c.conciliada) { var vl = corpo.querySelector('input[data-l="Valor"]'); vl.readOnly = true; vl.setAttribute('aria-readonly', 'true'); /* como o fxTrava do 08b, que o refaz depois de desfazer a conciliação */
      vl.closest('.v1ed-c').insertAdjacentHTML('beforeend', '<span data-fx-trava="" style="color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)">Para editar, desfaça antes a conciliação desta conta, na Conciliação bancária.</span>'); }
    if (fat && !pg) { ['cr', 'vl', 'vc', 'fp'].forEach(function (k) { var x = corpo.querySelector('#' + P + k); if (x) { x.disabled = true; x.setAttribute('data-ctas-fat', ''); } }); }
    ed.addEventListener('change', function (e) { var x = e.composedPath ? e.composedPath()[0] : e.target; if (!x || x.id !== P + 'en') return; var l = ed.querySelector('label[for="' + P + 'cr"]'), i = ed.querySelector('#' + P + 'cr');
      if (l) l.innerHTML = A.esc(x.value) + ' <i class="req" aria-hidden="true">*</i>'; if (i) { i.value = ''; i.setAttribute('data-l', x.value); } });
    var adv = corpo.querySelector('[data-ctas-adv] span'); if (adv) new MutationObserver(function () { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(adv.textContent), i = corpo.querySelector('#' + P + 'vc'); if (!m || !i) return; /* D-114: o Diálogo escreve dd/mm/aaaa no span; vai para o campo */
      i.value = m[3] + '-' + m[2] + '-' + m[1]; ['input', 'change'].forEach(function (k) { i.dispatchEvent(new Event(k, { bubbles: true, composed: true })); }); }).observe(adv, { childList: true, characterData: true, subtree: true });
    edAnx(sr, ed); edRat(sr, ed, c); recPoe(sr, ed, c); ed._ctasC = c; ed._ctasVc0 = vc; [['ds', 200], ['ob', 2000]].forEach(function (x) { var i = corpo.querySelector('#' + P + x[0]); if (i) i.maxLength = x[1]; }); /* voltas 16 e 17: o vencimento de partida, a Descrição até 200 e a Observação até 2.000 */
    ed._fxSnap = [].map.call(ed.querySelectorAll('input, select, textarea'), function (i) { return i.type === 'checkbox' || i.type === 'radio' ? String(i.checked) : i.value; }).join('|'); } /* o retrato do 08b: Salvar sem mudar nada não pergunta o alcance */
  /* D-152 (achado 5): o Editar da conta a receber mostra os recebimentos como a produção (ModalContaReceber.cshtml:371-490): o gravado só sai pela lixeira; o conciliado não tem lixeira (ParcelaRecebidaCRDTO.cs:19-24). Regra: fluxo-de-caixa.feature */
  var REC_CSS = '[data-ctas-rec]{grid-column:1/-1;min-width:0;overflow-x:auto;display:grid;gap:var(--md-sys-space-8)}[data-ctas-rec] table{width:100%;border-collapse:collapse;font-size:var(--md-sys-typescale-body-medium-size)}' +
    '[data-ctas-rec] th{text-align:left;font-weight:400;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario);padding:var(--md-sys-space-4);border-bottom:1px solid var(--borda-linha);white-space:nowrap}' +
    '[data-ctas-rec] td{padding:var(--md-sys-space-4);vertical-align:middle}[data-ctas-rec] td .cr-c input,[data-ctas-rec] td .cr-c select{min-width:104px}[data-ctas-rec] .rec-vz{text-align:center;color:var(--texto-secundario)}' +
    '[data-ctas-rec] tr[data-rec-sai] td:not(:last-child){opacity:.5;text-decoration:line-through}[data-ctas-rec] .rec-err{margin:0;color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size)}[data-ctas-rec] .rec-sai{color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}';
  var TR = 'Recebimento já registrado. Para alterar o valor, a linha deve ser excluída e o recebimento lançado novamente.', TC = 'Recebimento conciliado com o extrato. Para alterar, é necessário desfazer a conciliação em Bancos e Conciliações.'; /* modalContaReceber.js:1373-1395 */
  function recBR(n) { return A.brl(n || 0).replace(/^R\$\s*/, ''); }
  function recN(s) { s = String(s || '').trim(); return /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(s) ? Number(s.replace(/\./g, '').replace(',', '.')) : s ? NaN : 0; }
  function recHoje() { var h = hoje().split('-'); return h[2] + '/' + h[1] + '/' + h[0]; }
  function recs0(c) { if (c._recs) return c._recs.slice(); var t = num(((c.cels || [])[1] || {}).v), x = cel(c), v = String(x.v || ''), fm = window.MOTOR_EXT.fxForma(c) || 'Pix', cb = 'Banco do Brasil · 12345-6'; /* a mesma conta de exemplo do fxRecs (08b) */
    var dt = v === 'hoje' ? recHoje() : /^\d{2}\/\d{2}\/\d{4}$/.test(v) ? v : /^\d{2}\/\d{2}$/.test(v) ? v + '/2026' : '06/10/2026';
    return pago(c) ? [{ v: t, l: t, data: dt, conta: cb, forma: fm }] : +c.recebido > 0 ? [{ v: +c.recebido, l: +c.recebido, data: '06/10/2026', conta: cb, forma: fm }] : []; }
  function recPoe(sr, ed, c) { var bx = sr.querySelector('[data-ctas-rec]'); if (!bx) return; if (!sr.querySelector('style[data-ctas-rec-css]')) { var y = document.createElement('style'); y.setAttribute('data-ctas-rec-css', ''); y.textContent = REC_CSS; sr.appendChild(y); }
    ed._rec = { c: c, L: recs0(c), sai: {}, nv: [] }; recHtml(bx, ed._rec); }
  function recHtml(bx, R) { var ops = ativas(), fms = [''].concat(window.MOTOR_EXT.cobFormas ? window.MOTOR_EXT.cobFormas() : ['Pix', 'Boleto']), cx = function (h) { return '<div class="cr-c">' + h + '</div>'; };
    var cel1 = function (k, v, i, dis, tipo) { return cx('<input data-rec="' + k + '"' + (tipo ? ' type="' + tipo + '"' : ' inputmode="decimal" placeholder="0,00"') + ' aria-label="' + A.esc(k + ' do recebimento ' + (i + 1)) + '" value="' + A.esc(v) + '"' + (dis ? ' disabled' : '') + '>'); };
    var sl = function (k, l, v, i, dis) { if (v && l.indexOf(v) < 0) l = l.concat([v]); return cx('<select data-rec="' + k + '" aria-label="' + A.esc(k + ' do recebimento ' + (i + 1)) + '"' + (dis ? ' disabled' : '') + '>' + l.map(function (o) { return '<option' + (o === v ? ' selected' : '') + (o === '' ? ' value="">Escolha' : '>' + A.esc(o)) + '</option>'; }).join('') + '</select>'); };
    var iso = function (d) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }, n = 0;
    var gr = R.L.map(function (r, i) { var s = R.sai[i]; n++; return '<tr data-rec-i="' + i + '" title="' + (R.c.conciliada ? TC : TR) + '"' + (s ? ' data-rec-sai=""' : '') + '>' + cel1('Valor', recBR(r.v), n - 1, 1) + cel1('Acréscimo', recBR(Math.max(0, (+r.l || 0) - (+r.v || 0) - (+r.d || 0))), n - 1, 1) + cel1('Desconto', recBR(r.d), n - 1, 1) +
      cel1('Recebimento', iso(r.data), n - 1, 1, 'date') + sl('Conta bancária', ops, r.conta, n - 1, 1) + sl('Forma de pagamento', fms, r.forma || '', n - 1, 1) + cel1('Tarifa', recBR(r.t), n - 1, 1) +
      (R.c.conciliada ? '<td></td>' : '<td><button type="button" class="rt-lk" data-rec-x="' + i + '" aria-label="' + A.esc((s ? 'Manter o recebimento de R$ ' : 'Excluir o recebimento de R$ ') + recBR(r.v) + ' de ' + r.data) + '">' + (s ? 'Desfazer' : 'Excluir') + '</button></td>') + '</tr>'; }).join('').replace(/<div class="cr-c">/g, '<td><div class="cr-c">').replace(/<\/div>(?=<td|<\/tr>)/g, '</div></td>');
    var nv = R.nv.map(function (r, j) { n++; return '<tr data-rec-n="' + j + '">' + cel1('Valor', r.v, n - 1) + cel1('Acréscimo', r.a, n - 1) + cel1('Desconto', r.d, n - 1) + cel1('Recebimento', r.data, n - 1, 0, 'date') + sl('Conta bancária', ops, r.conta, n - 1) + sl('Forma de pagamento', fms, r.forma, n - 1) + cel1('Tarifa', r.t, n - 1) +
      '<td><button type="button" class="rt-lk" data-rec-tira="' + j + '" aria-label="Tirar o recebimento ' + n + '">Tirar</button></td></tr>'; }).join('').replace(/<div class="cr-c">/g, '<td><div class="cr-c">').replace(/<\/div>(?=<td|<\/tr>)/g, '</div></td>');
    var ns = Object.keys(R.sai).length;
    bx.innerHTML = '<div><button type="button" class="cr-b2" data-rec-mais="">Informar recebimento</button></div><table><thead><tr><th scope="col">Valor (R$)</th><th scope="col">Acréscimo (R$)</th><th scope="col">Desconto (R$)</th><th scope="col">Recebimento <i class="req" aria-hidden="true">*</i></th><th scope="col">Conta bancária <i class="req" aria-hidden="true">*</i></th><th scope="col">Forma de pagamento</th><th scope="col">Tarifa (R$)</th><th scope="col"><span hidden>Ações</span></th></tr></thead><tbody>' +
      (gr + nv || '<tr><td colspan="8" class="rec-vz">Nenhum recebimento informado</td></tr>') + '</tbody></table>' + (ns ? '<span class="rec-sai" data-rec-aviso="">' + (ns === 1 ? '1 recebimento sai' : ns + ' recebimentos saem') + ' quando você salvar.</span>' : '') + '<p class="rec-err" role="alert" data-rec-err="" hidden></p>'; }
  function recLe(bx, R) { [].forEach.call(bx.querySelectorAll('tr[data-rec-n]'), function (tr) { var r = R.nv[+tr.getAttribute('data-rec-n')], q = function (k) { return tr.querySelector('[data-rec="' + k + '"]').value; };
    r.v = q('Valor'); r.a = q('Acréscimo'); r.d = q('Desconto'); r.data = q('Recebimento'); r.conta = q('Conta bancária'); r.forma = q('Forma de pagamento'); r.t = q('Tarifa'); }); }
  function recAberto(R) { var t = num(((R.c.cels || [])[1] || {}).v), s = 0; R.L.forEach(function (r, i) { if (!R.sai[i]) s += +r.l || 0; }); R.nv.forEach(function (r) { s += (recN(r.v) || 0) + (recN(r.a) || 0) + (recN(r.d) || 0); }); return Math.max(0, Math.round((t - s) * 100) / 100); }
  window.addEventListener('click', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target, b = g && g.closest && g.closest('[data-rec-mais],[data-rec-x],[data-rec-tira]'), bx = b && b.closest('[data-ctas-rec]'), ed = bx && bx.closest('.v1ed'), R = ed && ed._rec; if (!R) return;
    e.stopImmediatePropagation(); e.preventDefault(); recLe(bx, R); var f;
    if (b.hasAttribute('data-rec-mais')) { R.nv.push({ v: recBR(recAberto(R)), a: '', d: '', data: hoje(), conta: R.c.contaBancaria || ativas()[0] || '', forma: window.MOTOR_EXT.fxForma(R.c), t: '' }); f = 'tr[data-rec-n="' + (R.nv.length - 1) + '"] input'; }
    else if (b.hasAttribute('data-rec-x')) { var i = b.getAttribute('data-rec-x'); if (R.sai[i]) delete R.sai[i]; else R.sai[i] = 1; f = '[data-rec-x="' + i + '"]'; }
    else { R.nv.splice(+b.getAttribute('data-rec-tira'), 1); f = '[data-rec-mais]'; }
    recHtml(bx, R); var x = bx.querySelector(f); if (x) x.focus();
    var ms = ed.querySelector('.v1ed-rod .msg'); if (ms) { ms.textContent = 'Alterações não salvas'; ms.title = ms.textContent; } }, true);
  function recTrava(r) { var bx = r.querySelector('[data-ctas-rec]'), R = r._rec; if (!bx || !R) return false; recLe(bx, R); var er = bx.querySelector('[data-rec-err]'), mal = null;
    [].some.call(bx.querySelectorAll('tr[data-rec-n]'), function (tr) { var q = function (k) { return tr.querySelector('[data-rec="' + k + '"]'); }, v = q('Valor');
      mal = !(recN(v.value) > 0) ? [v, String(v.value).trim() ? 'O valor deve ser maior que zero, só com números, como 1.234,56.' : 'Informe o valor recebido.'] : !q('Recebimento').value ? [q('Recebimento'), 'Informe a data do recebimento.'] : !q('Conta bancária').value ? [q('Conta bancária'), 'Informe a conta bancária.'] :
        [q('Acréscimo'), q('Desconto'), q('Tarifa')].filter(function (i) { return isNaN(recN(i.value)); }).map(function (i) { return [i, 'Use só números, como 1.234,56.']; })[0] || null; return !!mal; });
    er.hidden = !mal; er.textContent = mal ? mal[1] : ''; if (mal) { mal[0].focus(); return true; } return false; } /* MarcarRecebidoRecebimentoValidator.cs 14-16, como no Registrar pagamento (08b) */
  /* D-159, C3: o vencimento de antes do recebimento fica na conta (_venc), por qualquer caminho; sem ele, a conta que perdia o recebimento passava a vencer hoje. Devolve se já estava recebida */
  function vencG(c) { var P = window.MOTOR_EXT.pfat; if (pago(c)) return true; if (P) P.vencIso(c, {}); return false; }
  function recGrava(r) { var R = r._rec, bx = r.querySelector('[data-ctas-rec]'); if (!R || !bx || (!R.nv.length && !Object.keys(R.sai).length)) return; var c = R.c, t = num(((c.cels || [])[1] || {}).v), era = vencG(c), lq = 0, br = function (d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); return m ? m[3] + '/' + m[2] + '/' + m[1] : d; };
    var L = R.L.filter(function (x, i) { return !R.sai[i]; }).concat(R.nv.map(function (x) { var v = recN(x.v), a = recN(x.a), d = recN(x.d); return { v: v, d: d, l: v + a + d, t: recN(x.t), data: br(x.data), conta: x.conta, forma: x.forma }; }));
    L.forEach(function (x) { lq += +x.l || 0; }); c._recs = L; c.recebido = Math.min(t, lq);
    if (lq >= t && t > 0) { if (!era) { c.st = 'Em dia'; c.cor = 'verde'; c.icone = 'st-concluida'; c.crit = false; c.cels = [{ v: 'hoje', r: 'Recebido em', w: 96, tipo: 'data' }, c.cels[1]]; c.cob = 0; } }
    else if (era) { var vi = (r.querySelector('#ctas-e-vc') || {}).value || hoje(), at = vi < hoje(); c.st = at ? 'Vencida' : 'Em dia'; c.cor = at ? 'vermelho' : 'verde'; c.icone = at ? 'fin-alerta' : 'st-concluida'; c.crit = at; var n = Math.round((Date.parse(hoje()) - Date.parse(vi)) / 864e5); c.cels = [at ? { v: n + (n === 1 ? ' dia' : ' dias'), r: 'Venceu há', w: 96, tipo: 'data' } : { v: br(vi).slice(0, 5), r: 'Vence em', w: 96, tipo: 'data' }, c.cels[1]]; } /* D-159, C3: «Venceu há», o rótulo que o card e o alto da página mostram; «Venceu em» deixava o lugar vazio */
    R.L = L.slice(); R.sai = {}; R.nv = []; recHtml(bx, R); setTimeout(function () { A.aviso(null); }, 0); /* a página e a lista atrás da janela se refazem com o status novo */
    setTimeout(function () { var X = window.MOTOR_EXT, p = A.E().tela; if (p && p.detalhe && p.card && X.detNova && X.crecApi) { X.detNova(); X.crecApi.api().abreTela(p.id); } }, 90); } /* D-159, C3: o alto da página da conta, que é cópia do card de antes, também (como o finAtualiza do Registrar pagamento) */
  /* 2d (validação da 2c pelo QA, 10/12): o «Registrar pagamento» é a cópia da v142 guardada por status, e o alto mostrava outra conta (na cx12, a parcela 11/12 do
     Colégio Santa Inês, R$ 800,00). O alto passa a ser o da própria conta, como o modal «Marcar como recebido» da produção (ModalContaReceber.cshtml): título, cliente,
     status da produção, prazo e valor. Sai o «Para resolver», que a produção não tem e trazia o vencimento, o documento e as cobranças de outra conta */
  function idAb() { var t = A.E().tela, m, x; if (t && t.detalhe && t.card && t.card.d && /^cx\d+$/.test(t.card.d.id || '')) return t.card.d.id;
    if ((m = /#detalhe\/[^/]+\/(cx\d+)/.exec(location.hash))) return m[1]; x = window.MOTOR_EXT.cbx && window.MOTOR_EXT.cbx(); return x && x.FX.cur; }
  function cab(sr) { var a = sr.querySelector('aside[aria-label="Registrar pagamento"]:not([data-ctas-cab])'), c = a && conta(idAb()), z = a && a.querySelector('[data-ds-zona="topo-objeto"]'); if (!c || !z) return;
    a.setAttribute('data-ctas-cab', ''); vencG(c); var q = function (s1) { return z.querySelector(s1); }, tt = q('[data-dc-tpl="3500"]'), cl = q('[data-dc-tpl="3502"] [data-v1-cli]'), st = q('[data-dc-tpl="3504"] .sc-interp');
    if (tt) { tt.title = c.titulo; (tt.querySelector('.sc-interp') || tt).textContent = c.titulo; } if (cl) { cl.textContent = c.cli || ''; cl.setAttribute('data-v1-cli', c.cli || ''); } if (st) st.textContent = sit(c);
    [].forEach.call(z.querySelectorAll('[data-dc-tpl="3507"]'), function (k, i) { var v = (c.cels || [])[i], b = k.querySelector('[data-dc-tpl="3508"] .sc-interp'), r = k.querySelector('[data-dc-tpl="3509"] .sc-interp');
      if (!v) { k.hidden = true; return; } if (b) b.textContent = v.v; if (r) r.textContent = v.r; });
    var pr = a.querySelector('[data-dc-tpl="3534"]'); if (pr) { pr.hidden = true; pr.style.display = 'none'; } }
  /* D-159 (B2): o alto do «Pagar conta» era o da captura (a conta do Posto Rota 116, «Vencida · 4 dias»), e o capTroca só troca título, cliente e valor. Passa a ser o da própria conta, por qualquer
     caminho (lista, página e Compras); sai o «Multa e juros», que a janela da produção não tem (ModalContaPagar.cshtml:301-480). Regra: fluxo-de-caixa.feature */
  function pgCab(sr) { var a = sr.querySelector('section[data-fpg]:not([data-ctas-cab])'), c = a && a._fpgD, z = a && a.querySelector('[data-ds-zona="topo-objeto"]'); if (!c || !z) return; a.setAttribute('data-ctas-cab', '');
    var x = a.querySelector('.fn-ctx'), t = z.querySelector('b[title]'), i = t && t.parentNode, v = z.lastElementChild; if (x) x.remove(); if (!i || v.contains(t)) return;
    t.title = t.textContent = c.titulo; while (t.nextSibling) t.nextSibling.remove(); var s = sit(c), l = function (h, k) { return '<span style="font-size:var(--md-sys-typescale-body-small-size);color:' + (k || 'var(--menu-texto-secundario)') + '">' + A.esc(h) + '</span>'; };
    i.insertAdjacentHTML('beforeend', l(c.cli || '') + l(s, /atraso/.test(s) && 'var(--risco-sobre-escuro)'));
    [].forEach.call(v.children, function (k, n) { var q = (c.cels || [])[n]; if (!q) k.remove(); else { k.firstElementChild.textContent = q.v; k.lastElementChild.textContent = q.r; } }); }
  function camada() { var hs = document.querySelector('#acx-camada .acx-host'), sr = hs && hs.shadowRoot; if (!sr) return;
    if (!sr._ctasObs) { sr._ctasObs = new MutationObserver(function () { edita(sr); inat(sr); cab(sr); pgCab(sr); }); sr._ctasObs.observe(sr, { childList: true, subtree: true });
      sr.addEventListener('change', function (e) { var c = e.target; if (c && c.matches && c.matches('select[data-ctas-inat]')) inatAviso(c); }); } edita(sr); inat(sr); cab(sr); pgCab(sr); }
  /* Item 11: o código da conta, que na produção é a primeira coluna da lista (ContasReceber/Index.cshtml e ContasPagar/Index.cshtml, «Código») e que o filtro por
     código pede (filtros.json › fluxo-de-caixa › «Código»): no card da lista e no cabeçalho da página, antes da categoria e do cliente */
  function codigos() { var t = A.E().tela, pg = t && t.detalhe && t.card && t.card.d && conta(t.card.d.id);
    [].forEach.call(document.querySelectorAll('#conteudo [data-mt-chave^="conta:"] [data-ds-zona="cliente"]:not([data-ctas-cod])' + (pg ? ', #conteudo .det-cab [data-ds-zona="cliente"]:not([data-ctas-cod])' : '')), function (z) {
      var k = z.closest('[data-mt-chave^="conta:"]'), c = k ? conta(k.getAttribute('data-mt-chave').split(':')[1]) : pg; z.setAttribute('data-ctas-cod', ''); if (!c || !c.codigo) return;
      z.insertAdjacentHTML('afterbegin', '<span data-ctas-codigo="">Código ' + A.esc(c.codigo) + ' · </span>'); }); }
  /* Item 13 (fluxo-de-caixa.feature, «Anexos da conta a receber» e «… a pagar»; ModalContaReceber.cshtml:537-562 e modalContaReceber.js:450-470; ModalContaPagar.cshtml:481-507
     e modalContaPagar.js:560-575): na Nova conta e no Editar, «Anexos» é a seção da janela da produção: «Adicionar anexo» (qualquer tipo, vários; o arquivo acima de 30 MB
     fica de fora, com «Arquivos rejeitados: <nome> (excede o tamanho máximo de 30 MB)») e a tabela Arquivo, Anexado por e Anexado em, com «Tirar». Só tela: o que se
     anexa fica na janela aberta (criar só avisa, como as outras criações do Financeiro). Antes: na Nova conta, um campo de texto; no Editar, a sanfona não abria. */
  function quem() { var b = document.querySelector('[aria-label*="abrir o menu do usu"]'); return b ? b.getAttribute('aria-label').split(',')[0].trim() : 'Você'; }
  function anxPinta(box) { var L = box._L || (box._L = []), res = box._res;
    box.innerHTML = (L.length ? '<table class="ds-anx" aria-label="Anexos"><thead><tr><th scope="col">Arquivo</th><th scope="col">Anexado por</th><th scope="col">Anexado em</th><th scope="col"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Ações</span></th></tr></thead><tbody>' +
      L.map(function (x, i) { return '<tr><td class="ds-anx-nome">' + A.esc(x.n) + '</td><td>' + A.esc(x.p) + '</td><td>' + A.esc(x.e) + '</td><td class="ds-anx-acao"><button type="button" class="ds-anx-tira" data-ctas-anx-tira="' + i + '" aria-label="Tirar ' + A.esc(x.n) + '">Tirar</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="d">Nenhum anexo.</p>') +
      (box._rej ? '<p class="m" role="alert" style="color:var(--texto-erro)">Arquivos rejeitados: ' + A.esc(box._rej) + '</p>' : '') + '<div><button type="button" class="cr-b2" data-ctas-anx-add="">Adicionar anexo</button></div>';
    if (res) res.textContent = res.title = L.length ? L.length + (L.length === 1 ? ' anexo' : ' anexos') : 'nenhum anexo'; }
  window.addEventListener('click', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target, b = g && g.closest && g.closest('[data-ctas-anx-add], [data-ctas-anx-tira]'), box = b && b.closest('[data-ctas-anx-box]'); if (!box) return;
    e.stopImmediatePropagation(); e.preventDefault(); var L = box._L || (box._L = []);
    if (b.hasAttribute('data-ctas-anx-tira')) { L.splice(+b.getAttribute('data-ctas-anx-tira'), 1); box._rej = ''; anxPinta(box); return; }
    var fi = document.createElement('input'); fi.type = 'file'; fi.multiple = true; fi.setAttribute('data-ctas-anx-input', '');
    fi.onchange = function () { var rj = [], em = brD(hoje()); [].forEach.call(fi.files || [], function (f) { if (f.size > 31457280) rj.push(f.name + ' (excede o tamanho máximo de 30 MB)'); else L.push({ n: f.name, p: quem(), e: em }); }); box._rej = rj.join(', '); anxPinta(box); };
    fi.hidden = true; box.appendChild(fi); fi.click(); }, true); /* o campo fica na seção até escolher (o navegador e o robô entregam o arquivo nele) */
  /* Item 10 (fluxo-de-caixa.feature, «As planilhas do A receber, do A pagar e dos recebimentos das faturas»; D-53; ContasReceberController.cs:483-545, ContasPagarController.cs:464-526,
     FaturasController.cs:1503-1541): no A receber, o «Exportar» do Mais opções pergunta o que levar, as contas a receber ou os recebimentos das faturas (o diálogo do Exportar de
     Faturas, 08-financeiro.js); no A pagar baixa direto a planilha das contas a pagar, como o botão da produção. Em Tudo segue o «Exportar o fluxo de caixa». Só tela: o arquivo não sai */
  function expFecha() { var v = document.querySelector('.ds-dialogo-veu[data-ctas-exp]'); if (v) v.remove(); }
  function expBaixa() { var av = window.MOTOR_EXT.aviso; if (!av) return; av('Gerando arquivo para download'); setTimeout(function () { av('Download Completo'); }, 900); }
  window.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return; var t0 = A.E().tela, ld = t0 && t0.id === 'fluxo-de-caixa' && lado(), bx = ld && t.closest('[data-acx-barra="barra||Exportar"]');
    if (bx) { e.stopImmediatePropagation(); e.preventDefault(); var mm = bx.closest('.acx-menu'); if (mm) mm.remove(); expFecha(); if (ld === 'pagar') { expBaixa(); return; }
      var op = function (v, rot, ap, on) { return '<label class="cr-chk"><input type="radio" style="accent-color:var(--acao-primaria)" name="ctas-exp" value="' + v + '"' + (on ? ' checked' : '') + '><span>' + A.esc(rot) + '<small>' + A.esc(ap) + '</small></span></label>'; };
      document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-ctas-exp=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="ctas-exp-tt" data-ds="Diálogo de confirmação">' +
        '<h2 class="ds-dialogo-tt" id="ctas-exp-tt">Exportar em planilha</h2><fieldset class="ds-grupo"><legend>O que levar</legend>' + op('contas', 'Contas a receber', 'Uma linha por conta, com os filtros de agora', true) + op('recebimentos', 'Recebimentos das faturas', 'Uma linha por recebimento de fatura', false) + '</fieldset>' +
        '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-ctas-exp-x="">Cancelar</button><button type="button" class="cr-b1" data-ctas-exp-ok="">Exportar</button></footer></section></div>');
      var r0 = document.querySelector('[data-ctas-exp] input:checked'); if (r0) r0.focus(); return; }
    if (!t.closest('[data-ctas-exp]')) return; e.stopImmediatePropagation();
    if (t.closest('[data-ctas-exp-ok]')) { expFecha(); expBaixa(); return; }
    if (t.closest('[data-ctas-exp-x]') || t.classList.contains('ds-dialogo-veu')) expFecha(); }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('[data-ctas-exp]')) { e.stopImmediatePropagation(); expFecha(); } }, true);
  var NOVA = null; /* a aba de criar se redesenha inteira (12-criar.js, crDesenha): a lista fica aqui até a aba fechar ou trocar de objeto */
  function novaAnx() { var ab = document.getElementById('cr-aba'), h = ab && ab.querySelector('h2'), tt = h ? h.textContent.trim() : '', sf = ab && /^Nova conta a (receber|pagar)$/.test(tt) && ab.querySelector('.cr-acc[data-cr-sanf="Anexos"], section[data-cr-grupo="Anexos"]'); /* D-142 item 2 (20/12): Categoria, Observação e Anexos são grupos do corpo, não mais sanfonas */
    if (!sf) { if (!ab || !/^Nova conta a /.test(tt)) NOVA = null; return; } if (!NOVA || NOVA.t !== tt) NOVA = { t: tt, L: [], rej: '' };
    var L = NOVA.L, bx = sf.querySelector('[data-ctas-anx-box]'), res = sf.querySelector('button[data-cr-acc] > span[title]'), ci = sf.querySelector('.cr-in, .cr-grade');
    if (!bx && ci) { bx = document.createElement('div'); bx.setAttribute('data-ctas-anx-box', ''); bx.style.cssText = 'display:grid;gap:var(--md-sys-space-8)'; bx._L = L; bx._rej = NOVA.rej; ci.appendChild(bx); bx._res = res; anxPinta(bx); }
    else if (bx && res && res.textContent !== (L.length ? L.length + (L.length === 1 ? ' anexo' : ' anexos') : 'nenhum anexo')) { bx._res = res; anxPinta(bx); }
    if (bx) NOVA.rej = bx._rej; }
  function edAnx(sr, ed) { var ac = [].filter.call(ed.querySelectorAll('.v1ed-acc'), function (a) { var bb = a.querySelector('b'); return bb && bb.textContent === 'Anexos'; })[0], bt = ac && ac.querySelector('button'); if (!bt || ac.querySelector('[data-ctas-anx-box]')) return;
    var lk = document.querySelector('link[href*="ds/anexos.css"]'), cb = document.querySelector('link[href*="criar.css"]'); [lk, cb].forEach(function (l) { if (l && !sr.querySelector('link[href="' + l.getAttribute('href') + '"]')) sr.insertBefore(l.cloneNode(), sr.firstChild); });
    var bx = document.createElement('div'); bx.id = bt.getAttribute('aria-controls') || 'ctas-anx'; bx.setAttribute('data-ctas-anx-box', ''); bx.hidden = true; bx.style.cssText = 'display:grid;gap:var(--md-sys-space-8);padding:0 var(--md-sys-space-12) var(--md-sys-space-12)';
    bx._res = bt.querySelector('span'); ac.appendChild(bx); anxPinta(bx);
    bt.addEventListener('click', function (e) { e.stopPropagation(); var on = bt.getAttribute('aria-expanded') !== 'true'; bt.setAttribute('aria-expanded', String(on)); bx.hidden = !on; bx.style.display = on ? 'grid' : 'none'; }); bx.style.display = 'none'; }
  /* Item 7 (fluxo-de-caixa.feature, «Rateio entre centros de custo: as cinco ações, as recusas e o resumo» e «Competência e rateio…»; D-53): na Nova conta e no Editar,
     «Ratear entre múltiplos centros», embaixo do Centro de custo, troca o campo pelo bloco da produção (_RateioCentroCusto.cshtml:8-69; rateioCentroCusto.js): o centro
     escolhido vai para a 1ª de 2 linhas; «Voltar ao vínculo direto» o devolve ao campo. O percentual guarda 4 casas e mostra 2; o valor sai do percentual, com a sobra de
     centavos na última linha; sem valor na conta, o rateio vai só por percentual. Ao salvar, as quatro recusas da produção, nesta ordem, junto do bloco (:636-662), depois
     dos campos obrigatórios (modalContaReceber.js:402-403). O centro usado numa linha some das outras (por isso o «mesmo centro em duas linhas» do servidor não acontece).
     A conta já rateada (cx5) abre com o bloco. O rateio salvo fica na conta (D-159, B7). */
  var RT_DICA = 'Ações disponíveis por linha:\nRatear saldo: preenche automaticamente com o valor restante para fechar 100%.\nLimpar: zera os valores da linha mantendo o centro de custo selecionado.\nRemover: exclui a linha por completo (mínimo de 2 linhas).';
  var RT_CSS = '[data-ctas-rt]{grid-column:1/-1;display:grid;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-superficie);min-width:0}' +
    '[data-ctas-rt] .rt-cab{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);flex-wrap:wrap}[data-ctas-rt] h4{margin:0;font-size:var(--md-sys-typescale-title-small-size);font-weight:600;color:var(--texto-principal)}' +
    '.rt-lk{all:unset;position:relative;cursor:pointer;color:var(--acao-primaria);font-size:var(--md-sys-typescale-body-small-size);font-weight:600;border-radius:var(--md-sys-shape-corner-small)}.rt-lk:hover{text-decoration:underline}.rt-lk:focus-visible,.rt-info:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}' +
    '.rt-lk[hidden]{display:none}.rt-lk[aria-disabled=true]{color:var(--texto-secundario);cursor:not-allowed;text-decoration:none}[data-ctas-rt] .rt-ac{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-8)}' +
    '[data-ctas-rt] table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:var(--md-sys-typescale-body-medium-size)}[data-ctas-rt] th{text-align:left;font-weight:400;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario);padding:var(--md-sys-space-4);border-bottom:1px solid var(--borda-linha)}' +
    '[data-ctas-rt] th:nth-child(1){width:38%}[data-ctas-rt] th:nth-child(2){width:16%}[data-ctas-rt] th:nth-child(3){width:20%}[data-ctas-rt] td{padding:var(--md-sys-space-4);vertical-align:middle}' +
    '.rt-info{display:inline-flex;vertical-align:middle;color:var(--texto-secundario);cursor:help;border-radius:var(--md-sys-shape-corner-full)}.rt-info svg{width:var(--md-sys-space-16);height:var(--md-sys-space-16);fill:currentColor}' +
    '[data-ctas-rt] .rt-falta{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}[data-ctas-rt] .rt-falta.ok{color:var(--sucesso-texto)}[data-ctas-rt] .rt-falta.exc,[data-ctas-rt] .rt-err{color:var(--risco-texto)}[data-ctas-rt] .rt-err{margin:0;font-size:var(--md-sys-typescale-body-small-size)}';
  function rtCss(r) { if (r.querySelector('style[data-ctas-rt-css]')) return; var y = document.createElement('style'); y.setAttribute('data-ctas-rt-css', ''); y.textContent = RT_CSS; (r.head || r).appendChild(y); }
  function rtN(t) { var n = parseFloat(String(t || '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : n; }
  function rtR(n, k) { var f = Math.pow(10, k); return Math.round(n * f + (n >= 0 ? 1e-9 : -1e-9)) / f; }
  function rtF(n, a, b) { return n.toLocaleString('pt-BR', { minimumFractionDigits: a, maximumFractionDigits: b }); }
  function rtV(n) { return rtF(n, 2, 2); }
  function rtP(n) { var d = rtR(n, 2); return rtF(n, 2, (d === 0 || d === 100) && rtR(n, 4) !== d ? 4 : 2); } /* 99,9966% não aparece como 100,00% */
  function rtMasc(v) { var d = String(v).replace(/[^0-9]/g, '').replace(/^0+/, ''); while (d.length <= 2) d = '0' + d; return d.slice(0, -2).replace(/(?=(?:[0-9]{3})+$)(?!^)/g, '.') + ',' + d.slice(-2); } /* a máscara do valor da produção, da direita */
  function rtTot(bx) { var x = bx._vel(); return x ? rtN(x.value) : 0; }
  function rtFecha(st, o, t) { var L = st.L, n = L.length, sp = 0, sv = 0, op = 0, ov = 0; if (t <= 0 || n < 2) return;
    L.forEach(function (l, i) { sp += l.p; sv += l.v; if (i < n - 1) { op += l.p; ov += l.v; } });
    if (o === 'valor') { if (Math.abs(sv - t) < 0.005) L[n - 1].p = rtR(100 - op, 4); } else if (Math.abs(rtR(sp, 4) - 100) < 0.00005) L[n - 1].v = rtR(t - ov, 2); }
  function rtCalc(st, t) { st.L.forEach(function (l) { l.v = rtR(t * l.p / 100, 2); }); rtFecha(st, 'pct', t); }
  function rtValida(st) { var L = st.L, s = 0, sc = false, sp = false; L.forEach(function (l) { s += l.p; if (!l.c) sc = true; if (!(rtR(l.p, 4) > 0)) sp = true; });
    return L.length < 2 ? 'O rateio precisa de pelo menos 2 centros' : sc ? 'Selecione o centro de custo em todas as linhas do rateio.' : sp ? 'Informe um percentual maior que zero em todas as linhas do rateio.' : Math.abs(rtR(s, 4) - 100) >= 0.00005 ? 'A soma dos percentuais deve ser 100%.' : ''; }
  function rtDes(b, d, t) { if (!b) return; b.setAttribute('aria-disabled', String(d)); if (d) b.title = t; else b.removeAttribute('title'); }
  function rtSinc(bx) { var st = bx._st, L = st.L, t = rtTot(bx), sv = t <= 0, at = bx.getRootNode().activeElement, sp = 0, sV = 0, q = function (s) { return bx.querySelector(s); };
    L.forEach(function (l) { if (sv) l.v = 0; sp += l.p; sV += l.v; }); var spr = rtR(sp, 4); sV = rtR(sV, 2);
    q('[data-rt-tot]').textContent = sv ? 'não informado' : 'R$ ' + rtV(t); q('[data-rt-a="inf"]').hidden = !sv;
    L.forEach(function (l, i) { var tr = q('tr[data-rt-i="' + i + '"]'); if (!tr) return; var pi = tr.querySelector('[data-rt-p]'), vi = tr.querySelector('[data-rt-v]');
      if (pi !== at) pi.value = rtV(l.p); vi.disabled = sv; vi.placeholder = sv ? '—' : ''; if (vi !== at) vi.value = sv ? '' : rtV(l.v);
      rtDes(tr.querySelector('[data-rt-a="saldo"]'), rtR(100 - (sp - l.p), 4) <= 0, 'Sem saldo restante para ratear'); rtDes(tr.querySelector('[data-rt-a="tira"]'), L.length <= 2, 'O rateio precisa de pelo menos 2 centros'); });
    var fa = sv ? rtR(100 - spr, 4) : rtR(t - sV, 2), ok = Math.abs(spr - 100) < 0.00005 && Math.abs(fa) < 0.005, tx = function (x) { return sv ? rtP(x) + '%' : 'R$ ' + rtV(x); }, f = q('[data-rt-falta]'), e = q('[data-rt-err]');
    q('[data-rt-pct]').textContent = rtP(spr) + '%'; f.className = 'rt-falta' + (ok ? ' ok' : fa > 0 ? '' : ' exc'); f.textContent = ok ? 'Rateio completo' : fa > 0 ? 'Falta ratear: ' + tx(fa) : 'Excedeu em: ' + tx(Math.abs(fa));
    e.textContent = st.err || ''; e.hidden = !st.err; }
  function rtHtml(bx) { var st = bx._st, cs = cad('centros-de-custo').map(function (l) { return l.t; }).sort(), lk = function (a, t) { return '<button type="button" class="rt-lk" data-rt-a="' + a + '">' + t + '</button>'; };
    bx.innerHTML = '<div class="rt-cab"><h4>Rateio entre centros de custo</h4>' + lk('volta', 'Voltar ao vínculo direto') + '</div><div class="rt-cab"><span>Valor total a ratear: <b data-rt-tot=""></b> ' + lk('inf', 'Informar valor') + '</span>' +
      '<span class="rt-ac"><button type="button" class="cr-b2" data-rt-a="div">Dividir igualmente</button><button type="button" class="cr-b2" data-rt-a="zera">Limpar tudo</button></span></div>' +
      '<table><thead><tr><th scope="col">Centro de custo</th><th scope="col">%</th><th scope="col">Valor (R$)</th><th scope="col">Ações <span class="rt-info" tabindex="0" role="img" aria-label="' + A.esc(RT_DICA) + '" title="' + A.esc(RT_DICA) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 17h2v-6h-2v6zm1-15C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM11 9h2V7h-2v2z"/></svg></span></th></tr></thead><tbody>' +
      st.L.map(function (l, i) { var us = st.L.filter(function (o, j) { return j !== i && o.c; }).map(function (o) { return o.c; }), op = cs.filter(function (x) { return us.indexOf(x) < 0; }); if (l.c && op.indexOf(l.c) < 0) op.push(l.c); /* o centro de uma linha some das outras (RN-24k) */
        return '<tr data-rt-i="' + i + '"><td><div class="cr-c"><select data-rt-c="" aria-label="Centro de custo da linha ' + (i + 1) + '"><option value="">Escolha</option>' + op.map(function (x) { return '<option' + (x === l.c ? ' selected' : '') + '>' + A.esc(x) + '</option>'; }).join('') + '</select></div></td>' +
          '<td><div class="cr-c"><input data-rt-p="" inputmode="decimal" maxlength="6" aria-label="Percentual da linha ' + (i + 1) + '"></div></td><td><div class="cr-c"><input data-rt-v="" inputmode="decimal" aria-label="Valor da linha ' + (i + 1) + '"></div></td>' +
          '<td><span class="rt-ac">' + lk('saldo', 'Ratear saldo') + lk('limpa', 'Limpar') + lk('tira', 'Remover') + '</span></td></tr>'; }).join('') + '</tbody></table>' +
      '<div><button type="button" class="cr-b2" data-rt-a="mais">Adicionar centro</button></div><div class="rt-cab"><span>Total <b data-rt-pct=""></b></span><span class="rt-falta" data-rt-falta=""></span></div><p class="rt-err" role="alert" data-rt-err="" hidden></p>';
    rtSinc(bx); }
  function rtPoe(cx, st, vel) { var bx = cx.parentNode.querySelector('[data-ctas-rt]'); if (!st || !st.on) { if (bx) bx.remove(); cx.style.display = ''; return; }
    cx.style.display = 'none'; if (bx && bx._st === st) return; if (bx) bx.remove();
    bx = document.createElement('div'); bx.setAttribute('data-ctas-rt', ''); bx._st = st; bx._vel = vel; cx.after(bx); rtHtml(bx); }
  function rtCx(b) { var c = b.closest('#cr-aba'); return c ? { st: function (s) { if (s !== undefined && NOVA) NOVA.rt = s; return NOVA ? NOVA.rt : null; }, poe: novaRt } : (function (ed) { return { st: function (s) { if (s !== undefined) ed._rt = s; return ed._rt; }, poe: ed._rtPoe }; })(b.closest('.v1ed')); }
  function rtLiga(b) { var cx = b.closest('.cr-c, .v1ed-c'), s = cx && cx.querySelector('select'), d = s ? s.value : '', k = rtCx(b); if (!s || (k.poe === novaRt && !NOVA)) return;
    if (d) { s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); } k.st({ on: true, err: '', L: [{ c: d, p: 0, v: 0 }, { c: '', p: 0, v: 0 }] }); k.poe();
    var bx = cx.parentNode.querySelector('[data-ctas-rt]'), f = bx && bx.querySelector('select'); if (f) f.focus(); }
  function rtVolta(bx) { var cx = bx.previousElementSibling, s = cx && cx.querySelector('select'), c = bx._st.L[0] && bx._st.L[0].c, k = rtCx(bx); k.st(null); k.poe(); if (!s) return;
    if (c && ![].some.call(s.options, function (o) { return o.value === c; })) s.insertAdjacentHTML('beforeend', '<option>' + A.esc(c) + '</option>'); s.value = c || ''; ['input', 'change'].forEach(function (v) { s.dispatchEvent(new Event(v, { bubbles: true, composed: true })); }); s.focus(); }
  function rtAcao(bx, a, tr) { var st = bx._st, L = st.L, i = tr ? +tr.getAttribute('data-rt-i') : -1, t = rtTot(bx), n = L.length, op = 0, ov = 0;
    if (a === 'volta') { rtVolta(bx); return; }
    if (a === 'inf') { var x = bx._vel(); if (x) { x.scrollIntoView({ block: 'center' }); x.focus(); } return; }
    if (a === 'mais') { L.push({ c: '', p: 0, v: 0 }); rtHtml(bx); bx.querySelector('tr[data-rt-i="' + n + '"] select').focus(); return; }
    if (a === 'tira') { if (n <= 2) return; L.splice(i, 1); rtHtml(bx); bx.querySelector('[data-rt-a="mais"]').focus(); return; }
    if (a === 'limpa') { L[i].p = 0; L[i].v = 0; }
    if (a === 'zera') L.forEach(function (l) { l.p = 0; l.v = 0; });
    if (a === 'saldo') { L.forEach(function (l, j) { if (j !== i) { op += l.p; ov += l.v; } }); L[i].p = rtR(Math.max(0, 100 - op), 4); L[i].v = rtR(Math.max(0, t - ov), 2); }
    if (a === 'div') { var bs = Math.floor(100 / n * 10000) / 10000; L.forEach(function (l, j) { l.p = j < n - 1 ? bs : rtR(100 - bs * (n - 1), 4); }); rtCalc(st, t); st.err = ''; } /* 100/N com 4 casas, a sobra na última */
    rtSinc(bx); }
  function rtBox(g) { return g.closest('#cr-aba') ? document.querySelector('#cr-aba [data-ctas-rt]') : g.closest('.v1ed') && g.closest('.v1ed').querySelector('[data-ctas-rt]'); }
  window.addEventListener('click', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target; if (!g || !g.closest) return;
    var on = g.closest('[data-ctas-rt-on]'), b = !on && g.closest('[data-rt-a]'), bx = b && b.closest('[data-ctas-rt]'), sv = !on && !bx && g.closest('#cr-aba [data-cr-criar], #cr-aba [data-fx-outra]');
    if (on || bx) { e.preventDefault(); e.stopImmediatePropagation(); if (on) rtLiga(on); else if (b.getAttribute('aria-disabled') !== 'true') rtAcao(bx, b.getAttribute('data-rt-a'), b.closest('tr'));
      var ev = bx && bx.isConnected ? bx : on && rtBox(on); ev = ev && ev.querySelector('select'); if (ev) { var ie = new Event('input', { bubbles: true, composed: true }); ie.ctasRt = 1; ev.dispatchEvent(ie); } return; } /* o rodapé do Editar passa a «Alterações não salvas» (05g) */
    if (!sv) return; var cr = sv.closest('#cr-aba'), k = rtCx(sv), st = k.st(), m;
    if (cr.querySelector('[data-cr-criar]').getAttribute('aria-disabled') === 'true') return; /* primeiro os obrigatórios (modalContaReceber.js:402-403) */
    if (!st || !st.on || !(m = rtValida(st))) { window.MOTOR_EXT.ctaRt = st && st.on ? st.L : null; NOVA = null; return; } /* criou: a próxima Nova conta começa sem anexo e sem rateio */
    e.preventDefault(); e.stopImmediatePropagation(); st.err = m;
    var ac = cr.querySelector('.cr-acc[data-cr-sanf="Categoria e centro de custo"] > button[data-cr-acc]'); if (ac && ac.getAttribute('aria-expanded') !== 'true') ac.click();
    var x = rtBox(sv); if (x) { rtSinc(x); x.querySelector('[data-rt-err]').scrollIntoView({ block: 'center' }); } }, true);
  window.addEventListener('input', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target, bx, st, l, t, pc; if (!g || !g.closest || !g.hasAttribute || e.ctasRt) return;
    if (g.hasAttribute('data-rt-c')) { bx = g.closest('[data-ctas-rt]'); var i = g.closest('tr').getAttribute('data-rt-i'); bx._st.L[+i].c = g.value; bx._st.err = ''; rtHtml(bx); bx.querySelector('tr[data-rt-i="' + i + '"] select').focus(); return; } /* o «change» não sai da sombra do Editar; o «input» sai */
    if (g.hasAttribute('data-rt-p') || g.hasAttribute('data-rt-v')) { bx = g.closest('[data-ctas-rt]'); st = bx._st; l = st.L[+g.closest('tr').getAttribute('data-rt-i')]; t = rtTot(bx); pc = g.hasAttribute('data-rt-p');
      g.value = rtMasc(g.value); var x = rtN(g.value); if (pc) { l.p = x; l.v = rtR(t * x / 100, 2); } else { l.v = x; l.p = t > 0 ? rtR(x / t * 100, 4) : 0; }
      rtFecha(st, pc ? 'pct' : 'valor', t); st.err = ''; rtSinc(bx); return; }
    if (g.id === 'ctas-e-vl' || (g.getAttribute('data-cr-v') === 'Valor (R$)' && g.closest('#cr-aba'))) setTimeout(function () { var b2 = rtBox(g); if (b2) { rtCalc(b2._st, rtTot(b2)); rtSinc(b2); } }, 0); }, true); /* o valor da conta muda: os percentuais ficam e os valores se refazem (RN-28) */
  window.addEventListener('focusin', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target; if (g && g.hasAttribute && (g.hasAttribute('data-rt-p') || g.hasAttribute('data-rt-v'))) setTimeout(function () { try { g.select(); } catch (x) { /* sem seleção */ } }, 0); }, true);
  var ctT0 = window.MOTOR_EXT.edTrava; window.MOTOR_EXT.edTrava = function (r) { var st = r._rt, m = st && st.on && rtValida(st), bx = st && r.querySelector('[data-ctas-rt]'); if (!m) { if (bx && st.err) { st.err = ''; rtSinc(bx); } return ctT0 ? ctT0(r) : false; } /* o Salvar do Editar (05g) pergunta depois dos obrigatórios. 22/12 (regressão do PR #106): guarda a trava que já estava (ctT0, a do fornecedor.js): este arquivo pode chegar com a janela do fornecedor aberta (08b, fxCbBase) e, sem isso, o primeiro «Criar fornecedor» fechava sem criar */
    st.err = m; if (bx) { rtSinc(bx); bx.querySelector('[data-rt-err]').scrollIntoView({ block: 'center' }); } return true; };
  var recT0 = window.MOTOR_EXT.edTrava; window.MOTOR_EXT.edTrava = function (r) { if (recTrava(r) || recT0(r)) return true; recGrava(r); if (window.MOTOR_EXT.ctaGrava) window.MOTOR_EXT.ctaGrava(r); return false; }; /* D-152 (achado 5): o recebimento informado é conferido e gravado com o Salvar */
  function rtLink(cx) { if (!cx.querySelector('[data-ctas-rt-on]')) cx.insertAdjacentHTML('beforeend', '<div><button type="button" class="rt-lk" data-ctas-rt-on="">Ratear entre múltiplos centros</button></div>'); }
  function novaRt() { var ab = document.getElementById('cr-aba'), cx = ab && NOVA && ab.querySelector(':is(.cr-acc[data-cr-sanf="Categoria e centro de custo"], section[data-cr-grupo="Categoria e centro de custo"]) .cr-c[data-cr-campo="Centro de custo"]'); if (!cx) return;
    rtCss(document); rtLink(cx); rtPoe(cx, NOVA.rt, function () { return ab.querySelector('[data-cr-v="Valor (R$)"]'); }); }
  function edRat(sr, ed, c) { var s = sr.getElementById('ctas-e-cc'), cx = s && s.closest('.v1ed-c'), vel = function () { return sr.getElementById('ctas-e-vl'); }; if (!cx) return;
    var cb = document.querySelector('link[href*="criar.css"]'); if (cb && !sr.querySelector('link[href="' + cb.getAttribute('href') + '"]')) sr.insertBefore(cb.cloneNode(), sr.firstChild); /* .cr-c e .cr-b2 */
    rtCss(sr); rtLink(cx); ed._rtPoe = function () { rtPoe(cx, ed._rt, vel); };
    if (c.rateio && c.rateio.length) { ed._rt = { on: true, err: '', L: c.rateio.map(function (r) { return { c: r.c, p: +r.p || 0, v: 0 }; }) }; rtCalc(ed._rt, rtTot({ _vel: vel })); ed._rtPoe(); } }
  /* 10/12 (volta da conferência do LOTE 4, item 2): a escolha de conta da Nova conta (a receber e a pagar) e do Editar é a das contas ativas da Conciliação (MOTOR_EXT.cbx().FC),
     que o cadastro de contas (sob-demanda/bancos.js) atualiza: entra a conta criada, sai a inativa («deixará de aparecer … nos novos lançamentos», cadastro-contas-bancarias.feature) e a conta
     do AuvoPay aparece como «Conta digital» (CB-11) */
  function ativas() { var x = window.MOTOR_EXT.cbx && window.MOTOR_EXT.cbx(); return x ? x.FC.slice() : cad('contas-bancarias').map(function (l) { return l.t; }); }
  function novaCb() { var CR = A.CR, J = CR && CR.j, L = [''].concat(ativas()), mud = false, k = L.join('|'), BASE = {};
    function anda(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(anda); return; }
      if (o.rotulo === 'Conta bancária' && o.tipo === 'escolha' && Array.isArray(o.opcoes)) { if (o.opcoes.join('|') !== k) { o.opcoes = L.slice(); mud = true; } return; }
      var B = o.tipo === 'escolha' && Array.isArray(o.opcoes) && BASE[o.rotulo]; if (B) { B = [''].concat(B); if (o.opcoes.join('|') !== B.join('|')) { o.opcoes = B; mud = true; } return; } /* D-153: a categoria e o centro */
      Object.keys(o).forEach(function (q) { anda(o[q]); }); }
    if (J && J.objetos) ['receber', 'pagar'].forEach(function (lado) { BASE = { 'Categoria': CAT(lado), 'Centro de custo': CCS() }; anda(J.objetos['conta-a-' + lado]); });
    if (mud && /^conta-a-/.test(CR.ab || '') && document.getElementById('cr-aba')) { if (CR.val && CR.val['Conta bancária'] && L.indexOf(CR.val['Conta bancária']) < 0) CR.val['Conta bancária'] = ''; A.crDesenha(); } }
  /* D-153: as janelas capturadas do Financeiro (acoes-FI.json: o «Pagar conta», FI-016 e FI-017, e as outras com conta, FI-003, -010, -011, -013, -015, -027 e -036; fora da
     sombra) traziam a escolha de conta fixa, com «Auvobank». Passam a ler a base de contas bancárias, a mesma da Conciliação e de Configurações › Contas bancárias (ativas()),
     com a conta escolhida quando ela está na base e o «Não mudar» do lote no alto */
  /* 22/12 (defeito da conferência, D-153): vale também na sombra da janela capturada (o «Pagar» de Compras e serviços, capturas-compras.json), que o 08b passa aqui (fxCbBase);
     «De *» e «Para *» da transferência só quando trazem a lista fixa («Auvobank»); a conta gravada como «Auvobank» é a Conta digital (bancos.js, NOMES) */
  function pagarCb(r) { var L = ativas(); [].forEach.call((r || document).querySelectorAll('select[data-v1r113-pes-nao]'), function (s) { var l = s.previousElementSibling, os = [].map.call(s.options, function (o) { return o.text; }), t = l && l.tagName === 'LABEL' ? l.textContent.trim() : '';
    if (!/^Conta (bancária|que recebe)/.test(t) && !(/^(De|Para) \*/.test(t) && os.indexOf('Auvobank') >= 0)) return; var nm = /^Não mudar/.test(os[0] || '') ? [os[0]] : [], M = nm.concat(L);
    if (os.join('|') === M.join('|')) return; var v0 = s.value === 'Auvobank' ? 'Conta digital' : s.value, v = M.indexOf(v0) >= 0 ? v0 : M[0];
    s.innerHTML = M.map(function (n) { return '<option' + (n === v ? ' selected' : '') + '>' + A.esc(n) + '</option>'; }).join(''); }); }
  /* 2c (LOTE 4 grupo 2, contradição 4 da conferência): a conta nova lista só as contas ativas (ContasReceberController.cs:252, AdicionarModal; a regra «deixará de aparecer … nos
     novos lançamentos»); a conta que já existe lista também a conta bancária que ela usa, mesmo inativa, com «(inativa)» (ContasReceberController.cs:331-344; App_Code/ContaBancaria.cshtml:22-35),
     e, enquanto ela estiver escolhida, o aviso «Esta conta está inativa. Escolha uma conta ativa para os próximos recebimentos.» («… pagamentos.» na conta a pagar;
     ModalContaReceber.cshtml:309-313 e :432-438, ModalContaPagar.cshtml:344-348; modalContaReceber.js:558, modalContaPagar.js:196). Vale no «Editar» e nas linhas do «Registrar
     pagamento» (as parcelas recebidas da produção). No protótipo, toda conta usa a conta corrente principal (a 1ª da Conciliação); a Transferência segue só com as ativas
     (TransferenciasBancariasController.cs:115 e :153). */
  var INAT = ' (inativa)';
  function usada() { var x = window.MOTOR_EXT.cbx && window.MOTOR_EXT.cbx(), k = x && x.cs[0], n = k && (k.nome || k.t); return n && x.FC.indexOf(n) < 0 ? n : ''; }
  function recDe(c) { var ed = c.closest('.v1ed[data-v1-editar]'), t = c.closest('[data-fx-linha]'); t = t && t.querySelector('[data-fx-linha-t]'); return ed ? /receber/i.test(ed.getAttribute('data-v1-editar')) : !t || /^Receb/.test(t.textContent); }
  function inatAviso(c) { var w = c.closest('[data-fx-campo], .v1ed-c'), av = w && w.querySelector('[data-ctas-inat-av]'), o = c.options[c.selectedIndex], on = !!(o && o.hasAttribute('data-inativa')); if (!w) return;
    if (on && !av) w.insertAdjacentHTML('beforeend', '<div class="d" role="status" data-ctas-inat-av="" style="color:var(--atencao-texto)">Esta conta está inativa. Escolha uma conta ativa para os próximos ' + (recDe(c) ? 'recebimentos.' : 'pagamentos.') + '</div>');
    else if (!on && av) av.remove(); }
  function inat(sr) { [].forEach.call(sr.querySelectorAll('select[data-fx-r="conta"]:not([data-ctas-inat]), select#ctas-e-cb:not([data-ctas-inat])'), function (c) { var u = usada(); c.setAttribute('data-ctas-inat', ''); if (!u) return;
      var o = document.createElement('option'); o.text = u + INAT; o.setAttribute('data-inativa', ''); c.add(o); c.value = o.text; inatAviso(c); }); }
  /* 12/12 (2ª passada da conferência de tela, voltas 14 a 18): a janela da conta (a Nova conta a receber e a pagar e o «Editar» da conta) com as travas e os valores de partida
     da produção. Valor, Acréscimo e Desconto só aceitam dígitos, vírgula e ponto (a máscara de moeda; a formatação ao digitar não entra). Na conta a receber: o Valor maior que zero
     («O valor deve ser maior que zero.», parsley naozerado; ModalContaReceber.cshtml:281, modalContaReceber.js:1363-1371); o desconto que iguala ou passa o valor mais o acréscimo
     volta a zero na hora, com «Desconto ajustado: ele não pode zerar o valor a receber.» (modalContaReceber.js:616-658; aqui só com desconto maior que zero, para o aviso não sair
     ao apagar o valor); e o total zero ou negativo não grava («O valor total não pode ser negativo ou igual a zero. Verifique o desconto aplicado.», :660-675). A conta a pagar não
     tem essas três (ModalContaPagar.cshtml:323; modalContaPagar.js): só recusa o total negativo, no servidor («O valor total não pode ser negativo.», AdicionarContaPagarValidator.cs:58-60; AtualizarContaPagarValidator.cs:36). Nas duas, o Vencimento entre 01/01/2000 e hoje mais 6 anos, conferido quando a data é informada ou muda
     (VencimentoContaHelper.cs:14-34; ContaReceberCommandHandler.cs:416 e :670; ContaPagarCommandHandler.cs:187 e :408), a Descrição até 200 e a Observação até 2.000 (ModalContaReceber.cshtml:97 e :237;
     ModalContaPagar.cshtml:117 e :285). A conta nova abre com a conta bancária padrão ativa (ContasReceberController.cs:246-266; ContasPagarController.cs:181-195; a padrão é a do cadastro,
     sob-demanda/bancos.js) e a conta a pagar nova, com a competência de hoje (ContasPagarController.cs:197). O erro fica embaixo do campo, com o foco no primeiro, como na Nova
     fatura (na produção, o aviso some sozinho); as travas rodam depois do «Falta preencher» */
  var CV = { v: 'Valor (R$)', a: 'Acréscimo (R$)', d: 'Desconto (R$)' }, DAJ = 'Desconto ajustado: ele não pode zerar o valor a receber.', TOT = 'O valor total não pode ser negativo ou igual a zero. Verifique o desconto aplicado.', NEG = 'O valor total não pode ser negativo.';
  function nrC(s) { s = String(s == null ? '' : s).replace(/R\$|\s/g, ''); if (s.indexOf(',') >= 0 || /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); var n = parseFloat(s); return isNaN(n) ? 0 : n; }
  function vcMax() { var h = hoje(); return (+h.slice(0, 4) + 6) + h.slice(4); }
  function vcErro(v) { return v && (v < '2000-01-01' || v > vcMax()) ? 'Data de vencimento fora do permitido. Informe uma data entre 01/01/2000 e ' + brD(vcMax()) + '.' : ''; }
  function padrao() { var b = window.MOTOR_EXT.banc, p = b && b.pad ? b.pad() : 'Banco do Brasil · 12345-6', L = ativas(); return L.indexOf(p) >= 0 ? p : ''; } /* sem bancos.js carregado, a padrão do exemplo */
  function ehNova() { var CR = A.CR; return !!(CR && /^conta-a-/.test(CR.ab || '') && document.getElementById('cr-aba')); }
  function novaPad() { var CR = A.CR; if (!ehNova() || CR.ed || CR.val['§ctasPad']) return; var limpo = A.retrato() === CR.ini, p = padrao(); CR.val['§ctasPad'] = 1;
    if (p && !CR.val['Conta bancária']) CR.val['Conta bancária'] = p; if (CR.ab === 'conta-a-pagar' && !CR.val['Data de competência']) CR.val['Data de competência'] = hoje();
    A.crDesenha(); if (limpo) CR.ini = A.retrato(); }
  /* D-114 (item 14 do mapa): na Nova conta, o «Adiar vencimento» com Motivo volta ao lado do Vencimento, que fica campo de data, como a produção. Abre o Diálogo do 12-criar
     (data-b, o span escondido recebe o dd/mm/aaaa) e o novo vencimento vai para o campo */
  function novaAdv() { if (!ehNova()) return; var i = A.$('#cr-aba input[data-cr-v="Vencimento"]'), c = i && i.closest('.cr-c'); if (!c || c.querySelector('[data-ctas-adv]')) return;
    c.insertAdjacentHTML('beforeend', '<div data-l="Vencimento" data-ctas-adv="" style="margin-top:var(--md-sys-space-4)"><span hidden></span><button type="button" class="cr-b2" data-b="Adiar vencimento">Adiar vencimento</button></div>');
    var sp = c.querySelector('[data-ctas-adv] span'); new MutationObserver(function () { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(sp.textContent), x = A.$('#cr-aba input[data-cr-v="Vencimento"]'); if (!m || !x) return;
      x.value = m[3] + '-' + m[2] + '-' + m[1]; ['input', 'change'].forEach(function (k) { x.dispatchEvent(new Event(k, { bubbles: true })); }); }).observe(sp, { childList: true, characterData: true, subtree: true }); }
  function novaLim() { if (!ehNova()) return; [['Descrição', 200], ['Observação', 2000]].forEach(function (x) { var i = A.$('#cr-aba [data-cr-v="' + x[0] + '"]'); if (i && i.maxLength !== x[1]) i.maxLength = x[1]; }); }
  function faltaC() { var CR = A.CR, o = CR.j && CR.j.objetos[CR.ab], L = [], cs = []; if (!o) return L; o.grupos.forEach(function (g) { cs = cs.concat(g.campos); });
    var dv = function (k) { var c = cs.filter(function (x) { return x.rotulo === k; })[0]; return (c && c.valor) || ''; };
    cs.forEach(function (c) { var vis = !c.se || Object.keys(c.se).every(function (k) { return (CR.val[k] || dv(k)) === c.se[k]; }); if (c.req && vis && !String(CR.val[c.rotulo] || '').trim()) L.push(c.rotulo); }); return L; }
  function regrasN() { var CR = A.CR, v = CR.val, E = [], rec = CR.ab === 'conta-a-receber', vl = nrC(v[CV.v]), ve = vcErro(v['Vencimento']);
    var tot = vl + nrC(v[CV.a]) - nrC(v[CV.d]); if (rec && !(vl > 0)) E.push([CV.v, 'O valor deve ser maior que zero.']); else if (rec ? !(tot > 0) : tot < 0) E.push([CV.d, rec ? TOT : NEG]);
    if (ve) E.push(['Vencimento', ve]); return E; }
  /* o erro embaixo do campo: .err no contêiner, a frase ligada por aria-describedby, aria-invalid e o foco no primeiro */
  function erro(cx, inp, t, id, i) { var m = cx.querySelector('[data-ctas-er-m]'); cx.classList.add('err'); cx.setAttribute('data-ctas-er', '');
    if (!m) { m = document.createElement('div'); m.className = cx.classList.contains('v1ed-c') ? 'ds-campo-erro' : 'm'; m.setAttribute('role', 'alert'); m.setAttribute('data-ctas-er-m', ''); if (cx.classList.contains('v1ed-c')) m.setAttribute('data-req-m', ''); m.id = id; if (inp && cx.contains(inp)) inp.insertAdjacentElement('afterend', m); else cx.appendChild(m); }
    m.textContent = t; if (inp) { inp.setAttribute('aria-invalid', 'true'); var db = (inp.getAttribute('aria-describedby') || '').split(' ').filter(Boolean); if (db.indexOf(m.id) < 0) inp.setAttribute('aria-describedby', db.concat(m.id).join(' '));
      if (!i) { inp.focus(); if (inp.scrollIntoView) inp.scrollIntoView({ block: 'center' }); } } }
  function tira(cx, x) { var m = cx.querySelector('[data-ctas-er-m]'); cx.removeAttribute('data-ctas-er'); cx.classList.remove('err'); if (x) x.removeAttribute('aria-invalid'); if (!m) return;
    if (x) { var db = (x.getAttribute('aria-describedby') || '').split(' ').filter(function (y) { return y && y !== m.id; }); if (db.length) x.setAttribute('aria-describedby', db.join(' ')); else x.removeAttribute('aria-describedby'); } m.remove(); }
  function marcaN(E) { var CR = A.CR; CR.aba = 0; A.crDesenha(); novaJa(); E.forEach(function (x, i) { var cx = A.$('#cr-aba [data-cr-campo="' + x[0] + '"]'); if (cx) erro(cx, cx.querySelector('[data-cr-v]'), x[1], 'ctas-er-' + i, i); }); }
  window.addEventListener('click', function (e) { var t = e.target; if (!ehNova() || !t.closest || !t.closest('#cr-aba [data-cr-criar], #cr-aba [data-fx-outra]') || faltaC().length) return;
    var E = regrasN().concat(regrasJa()); if (E.length) { e.preventDefault(); e.stopImmediatePropagation(); marcaN(E); return; }
    if (A.CR.val['§ja']) { var m = jaMsg(); setTimeout(function () { A.crAviso(m); }, 0); } }, true); /* Lote 5 item 1: o aviso diz que a conta nasceu baixada */
  /* o «Editar» da conta (05g pergunta ao edTrava depois dos obrigatórios); o campo travado (conta paga, de fatura ou conciliada) não conta, e o vencimento só se mudou */
  function regrasE(r) { if (!r.hasAttribute('data-ctas-ed')) return []; var q = function (k) { return r.querySelector('#ctas-e-' + k); }, on = function (x) { return x && !x.disabled && !x.readOnly; };
    var rec = /receber/i.test(r.getAttribute('data-v1-editar') || ''), vl = q('vl'), de = q('de'), vc = q('vc'), v = nrC(vl && vl.value), E = [];
    var tot = v + nrC(q('ac') && q('ac').value) - nrC(de && de.value); if (rec && on(vl) && !(v > 0)) E.push([vl, 'O valor deve ser maior que zero.']); else if (on(de) && (rec ? !(tot > 0) : tot < 0)) E.push([de, rec ? TOT : NEG]);
    if (on(vc) && vc.value !== r._ctasVc0) { var m = vcErro(vc.value); if (m) E.push([vc, m]); } return E; }
  (function (T0) { window.MOTOR_EXT.edTrava = function (r) { var E = regrasE(r); if (!E.length) return T0 ? T0(r) : false; E.forEach(function (x, i) { var cx = x[0].closest('.v1ed-c'); if (cx) erro(cx, x[0], x[1], x[0].id + '-m', i); }); return true; }; })(window.MOTOR_EXT.edTrava);
  /* ao digitar: a máscara de moeda, o desconto ajustado (conta a receber) e o erro do campo sai */
  function ajusta(get, rec, deI, cx) { var d = nrC(deI.value); if (!rec || !(d > 0) || d < nrC(get('v')) + nrC(get('a'))) return false; deI.value = '0,00';
    var av = cx && cx.querySelector('[data-ctas-daj]'); if (cx && !av) cx.insertAdjacentHTML('beforeend', '<div class="d" role="status" data-ctas-daj="" style="font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario);margin-top:var(--md-sys-space-4)">' + A.esc(DAJ) + '</div>'); return true; }
  window.addEventListener('input', function (e) { var x = e.composedPath ? e.composedPath()[0] : e.target; if (!x || !x.matches) return; var c = x.closest('[data-ctas-er]'); if (c) tira(c, x);
    if (ehNova() && x.matches('#cr-aba [data-cr-v="' + CV.v + '"], #cr-aba [data-cr-v="' + CV.a + '"], #cr-aba [data-cr-v="' + CV.d + '"]')) { var CR = A.CR, w = x.value.replace(/[^\d,.]/g, ''); if (w !== x.value) x.value = w;
      var g = function (k) { var i = A.$('#cr-aba [data-cr-v="' + CV[k] + '"]'); return i === x ? x.value : i ? i.value : CR.val[CV[k]]; }, deI = A.$('#cr-aba [data-cr-v="' + CV.d + '"]'), dc = deI && deI.closest('[data-cr-campo]'), dv = dc && dc.querySelector('[data-ctas-daj]');
      if (dv && x === deI) dv.remove(); if (deI && ajusta(g, CR.ab === 'conta-a-receber', deI, dc)) CR.val[CV.d] = '0,00'; return; }
    var r = x.closest('.v1ed[data-ctas-ed]'); if (!r || !/^ctas-e-(vl|ac|de)$/.test(x.id)) return; var w2 = x.value.replace(/[^\d,.]/g, ''); if (w2 !== x.value) x.value = w2;
    var de2 = r.querySelector('#ctas-e-de'), c2 = de2 && de2.closest('.v1ed-c'), d2 = c2 && c2.querySelector('[data-ctas-daj]'); if (d2 && x === de2) d2.remove();
    if (de2 && !de2.disabled) ajusta(function (k) { var i = r.querySelector('#ctas-e-' + { v: 'vl', a: 'ac' }[k]); return i ? i.value : ''; }, /receber/i.test(r.getAttribute('data-v1-editar') || ''), de2, c2); }, true);
  /* volta 19: «Ordenar: Padrão» é o vencimento do mais novo para o mais antigo, no A receber e no A pagar (ContasReceberController.cs:178-182; ContasPagarController.cs:112-116),
     dentro de cada grupo do «Agrupar por»; empate fica na ordem da lista. O vencimento é o do card e da «Editar» (venc) */
  function ordem() { var s = document.querySelector('#conteudo select[data-mt-ordsel]'), L = document.querySelector('#conteudo .mt-lista'); if (!L || (s && s.value !== 'Padrão') || A.E().tela.id !== 'fluxo-de-caixa') return;
    var run = [], runs = []; [].forEach.call(L.children, function (k) { if (k.matches('.mt-linha[data-mt-card^="conta:"]')) run.push(k); else { if (run.length) runs.push(run); run = []; } }); if (run.length) runs.push(run);
    runs.forEach(function (R) { var S = R.map(function (r, i) { return { r: r, i: i, v: venc(conta(r.getAttribute('data-mt-card').split(':')[1])) || '' }; }).sort(function (a, b) { return a.v < b.v ? 1 : a.v > b.v ? -1 : a.i - b.i; });
      if (S.every(function (x, i) { return x.i === i; })) return; var mk = R.map(function (r) { var c = document.createComment(''); r.replaceWith(c); return c; }); mk.forEach(function (c, i) { c.replaceWith(S[i].r); }); }); }
  /* 20/12 (Lote 5 da melhoria das telas, item 1; D-131): a Nova conta informa o recebimento (ou o pagamento) já na criação, no fim de «Previsto», e a conta nasce baixada.
     20/12 (varredura do Financeiro, frente 2, correção da D-131 pela sessão de conferência): as colunas e as linhas são as da produção. ModalContaReceber.cshtml:388-397
     (Valor, Acréscimo, Desconto, Recebimento *, Conta bancária *, Forma de pagamento, Tarifa) e ModalContaPagar.cshtml:376-385 (Valor, Acréscimo, Desconto, Data pagamento *,
     Conta bancária *); «Informar recebimento» («Informar pagamento») acrescenta uma linha. A «Situação» continua fora (D-87): a conta só fica paga pela baixa, que aqui vem junto.
     As recusas são as da baixa (08b e 08f): valor maior que zero, a data e, como na produção, a conta bancária. Cada linha guarda em CR.val['§ja-<campo>-<n>'] */
  function jaK() { var r = A.CR.ab === 'conta-a-receber'; return { r: r, on: r ? 'Já recebido' : 'Já pago', v: r ? 'Valor recebido (R$)' : 'Valor pago (R$)', d: r ? 'Data do recebimento' : 'Data de pagamento', t: 'Tarifa (R$)',
    lin: r ? 'Recebimento' : 'Pagamento', mais: r ? 'Informar recebimento' : 'Informar pagamento',
    sv: r ? 'Informe o valor recebido.' : 'Informe o valor pago.', sd: r ? 'Informe a data do recebimento.' : 'Informe a data de pagamento.', sc: 'Informe a conta bancária.' }; }
  function jaN() { return Math.max(1, +A.CR.val['§jaN'] || 1); }
  function jaC(k, n) { return '§ja-' + k + '-' + n; }
  function jaTot() { var v = A.CR.val; return nrC(v[CV.v]) + nrC(v[CV.a]) - nrC(v[CV.d]); }
  /* o que cada linha abate da conta: valor + acréscimo + desconto, como a baixa (08b, fxRegistrar: l = valor + acréscimo + desconto) */
  function jaAbat(ate) { var s = 0; for (var n = 1; n <= (ate || jaN()); n++) s += nrC(A.CR.val[jaC('v', n)]) + nrC(A.CR.val[jaC('a', n)]) + nrC(A.CR.val[jaC('dc', n)]); return s; }
  function jaOps() { var C = (window.MOTOR_EXT.ffApi && window.MOTOR_EXT.ffApi.FX_CONTAS) || [], F = typeof window.FIN_FORMAS_ATIVAS === 'function' ? window.FIN_FORMAS_ATIVAS() : []; return { c: C, f: F }; }
  /* a linha nova nasce com a data de hoje e a conta bancária e a forma da própria conta; o valor é o que ainda falta */
  function jaNova(n) { var CR = A.CR, v = CR.val; if (!v[jaC('d', n)]) v[jaC('d', n)] = hoje(); if (!v[jaC('c', n)] && v['Conta bancária']) v[jaC('c', n)] = v['Conta bancária'];
    if (!v[jaC('f', n)] && v['Forma de pagamento'] && jaK().r) v[jaC('f', n)] = v['Forma de pagamento'];
    if (n > 1 && !v[jaC('v', n)]) { var f = jaTot() - jaAbat(n - 1); if (f > 0) v[jaC('v', n)] = A.brl(f).replace(/^R\$\s*/, ''); } }
  function novaJa() { if (!ehNova() || A.CR.ed) return; var CR = A.CR, K = jaK(), g = A.$('#cr-aba section.cr-sec[data-cr-grupo="Previsto"]'); if (!g || g.querySelector('[data-ctas-ja]')) return;
    var on = !!CR.val['§ja'], O = jaOps(), N = jaN(), h = '';
    var cp = function (tp, n, rot, o) { var k = jaC(tp, n), id = n === 1 && (tp === 'v' || tp === 'd') ? 'ctas-ja-' + tp : 'ctas-ja-' + tp + '-' + n, x = CR.val[k] || '', req = o.req ? ' <i class="req" aria-hidden="true">*</i>' : '';
      var at = ' id="' + id + '" data-cr-v="' + A.esc(k) + '" data-ctas-ja-k="' + tp + '" data-ctas-ja-n="' + n + '"' + (o.req ? ' aria-required="true"' : '');
      var ctl = o.ops ? '<select' + at + '><option value="">' + (o.req ? 'Escolha' : 'Sem forma') + '</option>' + o.ops.map(function (y) { return '<option' + (y === x ? ' selected' : '') + '>' + A.esc(y) + '</option>'; }).join('') + '</select>'
        : '<input' + at + ' type="' + (tp === 'd' ? 'date' : 'text') + '" autocomplete="off" value="' + A.esc(x) + '"' + (tp === 'd' ? '' : ' placeholder="0,00"') + '>';
      return '<div class="cr-c par" data-cr-campo="' + A.esc(k) + '"><label for="' + id + '">' + A.esc(rot) + req + '</label>' + ctl + '</div>'; };
    for (var n = 1; n <= N; n++) {
      /* 20/12 (conferência da D-144, junto à D-142): cada recebimento (pagamento) é um sub-bloco, com fundo sutil, borda e raio, o título «Recebimento 1» em 14/600 e o «Remover» à direita a partir do 2º */
      h += '<div data-ctas-ja-bloco="' + n + '" role="group" aria-labelledby="ctas-ja-h' + n + '" style="display:grid;gap:var(--espaco-12);padding:var(--espaco-16);background:var(--fundo-sutil);border:1px solid var(--borda-linha);border-radius:var(--canto-card)">';
      h += '<div data-ctas-ja-cab="' + n + '" style="display:flex;align-items:center;justify-content:space-between;gap:var(--espaco-8);min-height:32px"><b id="ctas-ja-h' + n + '" style="font-size:var(--texto-tamanho-14);font-weight:600;color:var(--texto-principal)">' + K.lin + ' ' + n + '</b>' +
        (n > 1 ? '<button type="button" class="cr-b2" data-ctas-ja-tira="' + n + '" aria-label="Remover o ' + K.lin.toLowerCase() + ' ' + n + '">Remover</button>' : '') + '</div>';
      h += '<div class="cr-grade" data-ctas-ja-lin="' + n + '">' + cp('v', n, K.v, { req: 1 }) + cp('a', n, 'Acréscimo (R$)', {}) + cp('dc', n, 'Desconto (R$)', {}) + cp('d', n, K.d, { req: 1 }) +
        cp('c', n, 'Conta bancária', { req: 1, ops: O.c }) + (K.r ? cp('f', n, 'Forma de pagamento', { ops: O.f }) + cp('t', n, K.t, {}) : '') + '</div></div>'; }
    g.insertAdjacentHTML('beforeend', '<div data-ctas-ja="" style="display:grid;gap:var(--espaco-16);margin-top:var(--espaco-16)"><label class="cr-chk"><input type="checkbox" data-ctas-ja-on=""' + (on ? ' checked' : '') + '><span>' + K.on + '</span></label>' +
      '<div data-ctas-ja-c="" style="display:grid;gap:var(--espaco-16)"' + (on ? '' : ' hidden') + '>' + h + '<div><button type="button" class="cr-b0" data-ctas-ja-mais="">+ ' + K.mais + '</button></div></div></div>'); }
  function jaRefaz() { var b = A.$('#cr-aba [data-ctas-ja]'); if (b) b.remove(); novaJa(); }
  function regrasJa() { var CR = A.CR, K = jaK(), E = []; if (!CR.val['§ja']) return E;
    for (var n = 1; n <= jaN(); n++) { var x = String(CR.val[jaC('v', n)] || '').trim();
      if (!x) E.push([jaC('v', n), K.sv]); else if (!(nrC(x) > 0)) E.push([jaC('v', n), 'O valor deve ser maior que zero.']);
      if (!CR.val[jaC('d', n)]) E.push([jaC('d', n), K.sd]); if (!CR.val[jaC('c', n)]) E.push([jaC('c', n), K.sc]); }
    return E; }
  function jaMsg() { var CR = A.CR, K = jaK(), v = 0, t = jaTot(), ab = jaAbat(), o = K.r ? 'Conta a receber criada' : 'Conta a pagar criada'; for (var n = 1; n <= jaN(); n++) v += nrC(CR.val[jaC('v', n)]);
    return ab >= t ? o + (K.r ? ' e recebida.' : ' e paga.') : o + ', com R$ ' + A.brl(v).replace(/^R\$\s*/, '') + (K.r ? ' recebidos' : ' pagos') + '. Fica em aberto R$ ' + A.brl(t - ab).replace(/^R\$\s*/, '') + '.'; }
  document.addEventListener('change', function (e) { var k = e.target; if (!k.matches || !k.matches('#cr-aba [data-ctas-ja-on]')) return; var CR = A.CR, c = A.$('#cr-aba [data-ctas-ja-c]'); CR.val['§ja'] = k.checked ? 1 : 0;
    if (k.checked) { jaNova(1); jaSegue(); [].forEach.call(document.querySelectorAll('#cr-aba [data-ctas-ja-lin="1"] [data-cr-v]'), function (i) { var y = CR.val[i.getAttribute('data-cr-v')] || ''; if (!i.value && y) i.value = y; }); }
    if (c) c.hidden = !k.checked; }, true);
  window.addEventListener('click', function (e) { var t = e.target, b; if (!t.closest || !t.closest('#cr-aba [data-ctas-ja]')) return; var CR = A.CR; /* na janela: um gancho do criar para a propagação antes do document */
    if (t.closest('[data-ctas-ja-mais]')) { e.preventDefault(); var n = jaN() + 1; CR.val['§jaN'] = n; jaNova(n); jaRefaz(); var f = A.$('#ctas-ja-v-' + n); if (f) f.focus(); return; }
    if ((b = t.closest('[data-ctas-ja-tira]'))) { e.preventDefault(); var m = +b.getAttribute('data-ctas-ja-tira'), N = jaN(), ks = ['v', 'a', 'dc', 'd', 'c', 'f', 't'];
      for (var i = m; i < N; i++) ks.forEach(function (k) { CR.val[jaC(k, i)] = CR.val[jaC(k, i + 1)]; }); ks.forEach(function (k) { delete CR.val[jaC(k, N)]; }); CR.val['§jaN'] = N - 1; jaRefaz();
      var x = A.$('#cr-aba [data-ctas-ja-tira="' + Math.min(m, N - 1) + '"]') || A.$('#cr-aba [data-ctas-ja-mais]'); if (x) x.focus(); } }, true);
  /* conferência de 20/12: o valor recebido (ou pago) da primeira linha acompanha o total enquanto a pessoa não mexer nele; com o total vazio, fica vazio, com o «0,00» de exemplo */
  function jaSegue() { var CR = A.CR; if (!CR.val['§ja'] || CR.val['§jaMx'] || jaN() > 1) return; var t = jaTot(); CR.val[jaC('v', 1)] = t > 0 ? A.brl(t).replace(/^R\$\s*/, '') : '';
    var i = A.$('#ctas-ja-v'); if (i) i.value = CR.val[jaC('v', 1)]; }
  document.addEventListener('input', function (e) { var k = e.target; if (!k.matches || !k.matches('#cr-aba input, #cr-aba select')) return;
    if (k.hasAttribute('data-ctas-ja-k')) { A.CR.val[k.getAttribute('data-cr-v')] = k.value; if (k.id === 'ctas-ja-v') A.CR.val['§jaMx'] = 1; return; }
    if (!ehNova() || A.CR.ed) return; setTimeout(jaSegue, 0); });
  document.addEventListener('change', function (e) { var k = e.target; if (k.matches && k.matches('#cr-aba [data-ctas-ja-k]')) A.CR.val[k.getAttribute('data-cr-v')] = k.value; });
  /* D-159, C2 (22/12/2026; fluxo-de-caixa.feature «Ações em lote de contas»): «Alterar categoria e centro de custo» em lote lê o cadastro a cada abertura e grava nas contas.
     Produção (Auvo_Suite 2e1dd657e1 e auvo.internal 60e105f3b), onde são duas ações, «Definir categoria» e «Definir centro de custo»: a categoria é a do tipo da conta
     (ClassificacaoEmMassa.cs, CategoriaPodeVincular); os centros ativos vêm por grupo e nome, os sem grupo no fim (OpcaoCentroCustoModel.cs:28-35); a primeira opção do centro,
     «Sem centro de custo», tira o centro e o rateio (classificacaoEmMassa.js:53-64); o centro escolhido substitui o centro e o rateio da conta, e a categoria sozinha não mexe
     neles (ClassificacaoEmMassaContaPagarCommandHandler.cs e o par do receber); vale também para a conta paga ou recebida. Como aqui os dois campos estão juntos, o campo que fica
     em «Não alterar» mantém o de cada conta, e os dois assim avisam e não aplicam (classificacaoEmMassa.js:129-136) */
  var CLS_N = 'Não alterar', CLS_S = 'Sem centro de custo', CLS_R = 'Alterar categoria e centro de custo';
  window.MOTOR_EXT.ctaCls = function (rot, a, it) { var c = it && conta(it.chave.split(':')[1]), o = function (x, y) { return x.localeCompare(y, 'pt'); }; if (!c || rot !== CLS_R) return;
    a.aplica = clsGrava; a.campos[0].op = [CLS_N].concat(CAT(c.lado)); a.campos[1].op = [CLS_N, CLS_S].concat(window.MOTOR_EXT.finCad().centros.slice().sort(function (x, y) { return !x.grupo - !y.grupo || o(x.grupo, y.grupo) || o(x.nome, y.nome); }).map(function (x) { return (x.grupo ? x.grupo + ' · ' : '') + x.nome; })); };
  function clsGrava(K, v) { var L = K.entra.map(function (it) { return conta(it.chave.split(':')[1]); }).filter(Boolean), ks = ['pre', 'centroCusto', 'rateio'], ca = v[0] !== CLS_N, cc = v[1] !== CLS_N, d = function () { window.MOTOR_EXT.cbx().desenha(); };
    var an = L.map(function (c) { return ks.map(function (k) { return c[k]; }); }); K.valor = v.filter(function (x) { return x !== CLS_N; }).join(', ');
    L.forEach(function (c) { if (ca) c.pre = v[0] + ' · '; if (cc) { c.centroCusto = v[1] === CLS_S ? '' : v[1]; delete c.rateio; } }); d();
    return function () { L.forEach(function (c, i) { ks.forEach(function (k, j) { if (an[i][j] === undefined) delete c[k]; else c[k] = an[i][j]; }); }); d(); }; }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lote-painelok="' + CLS_R + '"]'), s = b && b.parentNode.querySelectorAll('[data-lp-c]'); if (!s || [].some.call(s, function (x) { return x.value !== CLS_N; })) return;
    e.preventDefault(); e.stopImmediatePropagation(); window.MOTOR_EXT.aviso('Selecione uma categoria ou um centro de custo.'); s[0].focus(); }, true);
  /* D-159, C3 (22/12/2026; faturas.feature «Receber pela fatura ou pelo Fluxo de caixa dá o mesmo resultado»): a fatura que perde o recebimento sai de «Recebida em», na página, na lista e
     no filtro, por qualquer caminho. Sem recebimento nenhum, volta ao status e ao prazo que tinha antes de receber; com parte ainda recebida, fica como a recebida em parte (a «Sem cobrança»
     passa a «Em aberto», X.fatParcial). O retrato de antes (S) é tirado enquanto não há recebimento. Só o status que o recebimento pôs é desfeito: o que mudou depois (cancelada, enviada) fica.
     Produção (auvo.internal 60e105f3b): ContaReceberCommandHandler.cs:1089-1100 e FaturaCommandHandler.cs:1155-1181 (o status da fatura se refaz pelas parcelas a cada recebimento posto ou
     tirado: «Paga» só com todas, senão «Aguardando pagamento»), FaturaMapper.cs:636-645 (vencida, «Pagamento em atraso») */
  var VLT = { k: null, S: {} };
  function fatVolta() { var X = window.MOTOR_EXT, D = A.D(), F = (D.financeiro || {}).faturas || [], T = (D.tabelas || {}).faturas || [], C = contas().filter(function (c) { return c.lado === 'receber'; }), tem = function (c) { return pago(c) || +c.recebido > 0 || (c._recs || []).length > 0; };
    var k = JSON.stringify([C.map(function (c) { return [c.id, +c.recebido || 0, (c._recs || []).length, pago(c)]; }), F.map(function (f) { return [f.id, f.st, cel(f), f._quita]; })]); if (k === VLT.k) return; VLT.k = k;
    var cit = {}; C.forEach(function (c) { (JSON.stringify(c).match(/\bF-\d+\b/g) || []).forEach(function (id) { var l = cit[id] = cit[id] || []; if (l.indexOf(c) < 0) l.push(c); }); });
    F.forEach(function (f) { var L = cit[f.id] || [], al = L.some(tem), td = al && L.every(pago), s = VLT.S[f.id], r = T.filter(function (x) { return x.n === f.id; })[0];
      if (r && L.length && (r.st === 'Paga') !== td) { r.st = td ? 'Paga' : s && s.r ? s.r[0] : 'Enviada'; r.sit = td ? 'Paga' : s && s.r ? s.r[1] : 'Aguardando pagamento'; }
      if (!al && !(s && s.m)) { VLT.S[f.id] = { u: { st: f.st, cor: f.cor, icone: f.icone, crit: f.crit }, c0: cel(f), r: r && [r.st, r.sit] }; return; }
      if (!s) return; if (al) s.m = 1; else s.m = 0; if (td || (al && !f._quita)) return;
      var t = A.E().tela || {}, cd = t.card && t.card.d, P = (D.detalhe || {}).paginas || {}, c0 = s.c0; if (f._quita ? f.st === 'Cobrança Enviada' : f.st === 'Em aberto') Object.assign(f, s.u);
      if (cel(f).r === 'Recebida em') f.cels[0] = c0; delete f._quita;
      Object.keys(P).forEach(function (q) { var c = P[q].cartao; if (!c || String(q.split('|')[2]).indexOf(f.id + ' ') !== 0) return; c.status = f.st; if (((c.celulas || [])[0] || [])[1] === 'Recebida em') c.celulas[0] = [c0.v || '', c0.r || '']; });
      if (cd && cd.id === f.id) { if (cd !== f) Object.assign(cd, { st: f.st, cor: f.cor, icone: f.icone, crit: f.crit, cels: f.cels }); if (t.card.tipo) t.card.tipo = Object.assign({}, t.card.tipo, { cor: f.cor, icone: f.icone, status: f.st }); } else X.detNova();
      if (al && X.fatParcial) X.fatParcial(f.id); if (t.detalhe || t.id === 'faturas') setTimeout(function () { X.cbx().desenha(); }, 0); }); }
  function pinta() { fatVolta(); rotulos(); menus(); ordem(); grupos(); totais(); vinculos(); codigos(); camada(); novaCb(); pagarCb(); novaPad(); novaLim(); novaAnx(); novaRt(); novaAdv(); novaJa(); }
  new MutationObserver(pinta).observe(document.body, { childList: true, subtree: true });
  window.MOTOR_EXT.ctas = { pinta: pinta, sit: sit, cb: pagarCb }; /* sit: D-134 (20/12/2026), o bloco «Cobrança» da página da fatura usa os mesmos quatro status do A receber */
  pinta();
})();
