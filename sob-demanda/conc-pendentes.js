/* 19/12/2026 (robô peso: a pasta passou de 505 arquivos): este arquivo leva também conc-of4b conc-of4c conc-of4d, na ordem de carga de antes, sem mudar comportamento. Cada parte guarda a própria chave em MOTOR_EXT; o carregador (fvSob, motor/13-aberto-fatura.js) não carrega o mesmo arquivo duas vezes. */
/* ===== conciliação: a aba «Conciliações pendentes» (sob demanda): o filtro (item 6) e o «Criar lançamento» do extrato (item 7, mais abaixo) ===== LOTE 4 grupo 2 da conferência de tela, item 6 (10/12/2026; D-105; lacunas-bancos-categorias).
   Produção (Auvo_Suite origin/master): FiltroConciliacoesPendentes.cshtml:4-39 («Buscar» e «Limpar»; Descrição, Valor, Movimentação e Status); conciliacoesPendentes.js:49-50
   (os botões), :228-246 («Buscar» trava o botão, recarrega e fecha o painel; «Limpar» esvazia descrição e valor, volta os dois selects a «Todos» e recarrega) e :1325-1335
   (o que vai ao servidor). Servidor (auvo.internal origin/master, ConciliacaoBancariaExpressions.cs:155-187): a descrição procura, sem diferenciar maiúsculas, na linha do
   extrato e no lançamento do Auvo do par; o valor sem sinal tem de ser igual ao digitado (vazio ou 0 = sem filtro); Entrada = valor positivo, Saída = negativo; Status
   Conciliado ou Não conciliado. Regra: conciliacao.feature, «O filtro lateral das conciliações pendentes: Descrição, Valor, Movimentação e Status».
   No 2.0 o filtro abre no alto da aba «Conciliações pendentes» (na produção, um painel lateral aberto pelo botão da aba). O «Filtros» da barra, que abria o painel capturado
   da v142 com «Conta» e «Situação», sai da Conciliação: dentro da conciliação não há filtro de conta (D-53) e a lista das contas não tem filtro na produção.
   O botão diz «Filtros (N)» com o fundo de selecionado e os filtros aplicados aparecem em chips (o padrão do núcleo e do DS, barra.css); o chip tira o filtro dele. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc, $ = function (s) { return document.querySelector(s); };
  /* OF-3b (18/12/2026, decisão da conferência sob a D-113, 17/12, ponto 3): o filtro fica, com as capacidades da produção 3.90.0 dentro dele (CabecalhoConciliacoesPendentes.cshtml:4-24;
     conciliacaoUi.js:942-1021): situação (Todos, A conciliar, Com sugestão, Conciliado) com a quantidade de cada uma no mês, «Descrição ou valor» (à vista na linha do filtro, filtra ao
     digitar), entradas e saídas, e o dia do mês. O antigo Descrição, Valor, Movimentação e Status saiu: a produção o escondeu (:26, d-none) */
  var MOV = ['Entradas e saídas', 'Entradas', 'Saídas', 'Só repasses AuvoPay e PJBank'], STA = ['Todos', 'A conciliar', 'Com sugestão', 'Conciliado', 'Revisar']; /* «Revisar»: a revisão do Open Finance (OF-3c, conc-of3c2.js; CabecalhoConciliacoesPendentes.cshtml:8) */
  var F = { d: '', v: '', m: 0, s: 0, dia: 0 }, R = { d: '', v: '', m: 0, s: 0, dia: 0 }, P = { ab: false, conta: null, trava: false, chips: null }; /* F: o aplicado; R: o que está no painel */
  var TX = function (x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); };
  var SINI = 1; /* a situação começa em «A conciliar», como a produção (conciliacaoUi.js:1012-1021; conferência do OF-3b, 18/12/2026, D-113) */
  function zera(o) { o.d = ''; o.v = ''; o.m = 0; o.s = SINI; o.dia = 0; }
  function num(s) { var t = String(s || '').replace(/[^\d,]/g, '').replace(',', '.'); return t ? Math.round(parseFloat(t) * 100) : 0; } /* em centavos, sem sinal */
  function brl(c) { return 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function ativos() { var a = []; if (F.s !== SINI) a.push(['s', STA[F.s]]); if (F.m) a.push(['m', MOV[F.m]]); if (F.dia) a.push(['dia', 'Dia ' + ('0' + F.dia).slice(-2)]); return a; }
  function filtrando() { return ativos().length + (F.d.trim() ? 1 : 0) + (F.s && F.s === SINI ? 1 : 0); } /* a situação padrão também filtra as linhas, sem virar chip */
  function some(e, v) { if (e.hidden !== v) e.hidden = v; var d = v ? 'none' : ''; if (e.style.display !== d) e.style.display = d; }
  function texto(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  /* a linha conciliada: a seção «Conciliados» (aberta) ou a criada e conciliada aqui, com Desfazer */
  function secConc(sec) { var p = sec && sec.previousElementSibling; return !!(p && p.matches('[data-fx-concil]')) || (sec && sec.getAttribute('aria-label')) === 'Conciliados'; }
  function conciliada(l) { return secConc(l.closest('section')) || !!l.querySelector('[data-fx-criado-desf],[data-fx-desconc]') || /^conciliad/i.test(TX(l.querySelector('.fin-cl-s'))) || !!l.closest('[data-of-rev]'); } /* a revisão do Open Finance é um par conciliado (CUI:950-963) */
  function sugestao(l) { var sec = l.closest('section'); return !!sec && sec.getAttribute('aria-label') === 'Sugestões' && !conciliada(l); }
  function passa(l) { var t = TX(l.querySelector('.fin-cl-t')), vt = TX(l.querySelector('.fin-cl-v')), q = F.d.trim().toLowerCase(), qd = q.replace(/[^\d]/g, ''), ent = !!l.querySelector('.fin-cl-v.ent'), ok = conciliada(l), dd = +TX(l.querySelector('.fin-cl-d')).slice(0, 2);
    return (!q || t.toLowerCase().indexOf(q) >= 0 || vt.toLowerCase().indexOf(q) >= 0 || (qd && /^[\d.,\s]+$/.test(q) && vt.replace(/[^\d]/g, '').indexOf(qd) >= 0)) && (!F.m || (F.m === 3 ? l.hasAttribute('data-of-rep') : (F.m === 1) === ent)) && (!F.dia || dd === F.dia) &&
      (l.closest('[data-of-rev]') ? !F.s || F.s === 3 || F.s === 4 : (!F.s || (F.s === 1 && !ok) || (F.s === 2 && sugestao(l)) || (F.s === 3 && ok))); } /* o grupo «Revisar» em Todos, Conciliado e Revisar (o filtro conciliada só esconde o que não é conciliado, CUI:966) */
  /* as quantidades do mês por situação: as linhas na tela mais os Conciliados recolhidos (a contagem do grupo) */
  function conta(pn) { var ls = [].slice.call(pn.querySelectorAll('section.fin-conc-sec:not([data-fx-ocultas]) .fin-cl')), dob = pn.querySelector('[data-fx-concil]'), ds = dob && dob.nextElementSibling && dob.nextElementSibling.matches('section.fin-conc-sec') ? dob.nextElementSibling : null,
      sp = dob && dob.querySelector('span:last-child'), cc = sp ? +(sp.getAttribute('data-cpen-n') || TX(sp)) || 0 : 0, fora = ls.filter(function (l) { return !ds || !ds.contains(l); }),
      pend = fora.filter(function (l) { return !conciliada(l); }).length, sug = fora.filter(sugestao).length, conc = cc + fora.filter(conciliada).length;
    return [pend + conc, pend, sug, conc, ls.filter(function (l) { return !!l.closest('[data-of-rev]'); }).length]; }
  function diasDe(pn) { var r = []; [].forEach.call(pn.querySelectorAll('section.fin-conc-sec:not([data-fx-ocultas]) .fin-cl .fin-cl-d'), function (d) { var n = +TX(d).slice(0, 2); if (n && r.indexOf(n) < 0) r.push(n); }); return r; }
  function campo(k, rot, html, fl) { return '<div class="cr-c" style="flex:' + fl + '"><label for="cpen-' + k + '">' + rot + '</label>' + html + '</div>'; }
  function opcoes(L, i) { return L.map(function (o, j) { return '<option value="' + j + '"' + (j === i ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); }
  function painel(pn) { var q = conta(pn), ds = diasDe(pn); if (R.dia && ds.indexOf(R.dia) < 0) ds.push(R.dia);
    return '<section id="cpen-pn" data-cpen-pn="" role="region" aria-label="Filtros das conciliações pendentes" style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--md-sys-space-12);padding:var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-superficie)">' +
      campo('s', 'Situação', '<select id="cpen-s" data-cpen-c="s">' + STA.map(function (o, j) { if (j === 4 && !q[4] && R.s !== 4) return ''; return '<option value="' + j + '"' + (j === R.s ? ' selected' : '') + '>' + esc(o + ' (' + q[j] + ')') + '</option>'; }).join('') + '</select>', '1 1 180px') +
      campo('m', 'Entradas e saídas', '<select id="cpen-m" data-cpen-c="m">' + opcoes(MOV.slice(0, R.m === 3 || (M.of4b && M.of4b.tem()) ? 4 : 3), R.m) + '</select>', '1 1 160px') +
      campo('dia', 'Dia do mês', '<select id="cpen-dia" data-cpen-c="dia"><option value="0">Todos os dias</option>' + ds.sort(function (a, b) { return a - b; }).map(function (d) { return '<option value="' + d + '"' + (d === R.dia ? ' selected' : '') + '>' + ('0' + d).slice(-2) + '</option>'; }).join('') + '</select>', '1 1 140px') +
      '<span style="display:flex;gap:var(--md-sys-space-8)"><button type="button" class="fin-bt" data-cpen-limpa="">Limpar</button><button type="button" class="fin-bt pri" data-cpen-busca=""' + (P.trava ? ' aria-disabled="true"' : '') + '>Buscar</button></span></section>'; }
  function chips() { var a = ativos(); return a.length ? '<div class="ds-filtros-ativos" role="status" data-cpen-chips="" style="margin:0">' + a.map(function (x) { return '<button type="button" class="ds-chip-filtro" data-cpen-tira="' + x[0] + '" aria-label="' + esc('Tirar o filtro ' + x[1]) + '">' + esc(x[1]) + '<span aria-hidden="true">×</span></button>'; }).join('') + '</div>' : ''; }
  function pinta() {
    if ((A.E().tela || {}).id !== 'conciliacao') return;
    var bf = $('#conteudo .fin-barra button[aria-label^="Filtros"]:not([data-cpen-abre])'); if (bf) some(bf, true); /* sai o painel capturado da v142 (Conta e Situação) */
    var pn = $('#fl-pn-pend'); if (!pn) return;
    var cab = TX($('#conteudo [data-fx-cb-cab] .fin-tit') || $('#conteudo [data-fx-cb-cab]')); if (P.conta !== cab) { P.conta = cab; P.ab = false; zera(F); zera(R); } /* outra conta: o filtro começa limpo, como a página da produção (pelo título: a linha do Open Finance, que chega depois, não conta como troca) */
    var bar = pn.querySelector('[data-cpen-bar]'), na = ativos().length, n = filtrando(), rot = 'Filtros' + (na ? ' (' + na + ')' : '');
    if (!bar) { pn.insertAdjacentHTML('afterbegin', '<div data-cpen-bar="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)"><div style="display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap"><span data-cpen-ch="" style="flex:1;min-width:0"></span>' +
        '<input type="search" data-cpen-q="" aria-label="Descrição ou valor" placeholder="Descrição ou valor" autocomplete="off" style="flex:0 1 260px;min-height:var(--md-sys-space-40);padding:0 var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);font:inherit">' +
        '<button type="button" class="fin-bt" data-cpen-abre="" aria-controls="cpen-pn" aria-expanded="false" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)">' + A.ic('filtro') + '<span data-cpen-rot="">Filtros</span></button></div></div>'); bar = pn.querySelector('[data-cpen-bar]'); P.chips = null; }
    var bt = bar.querySelector('[data-cpen-abre]'); texto(bt.querySelector('[data-cpen-rot]'), rot); if (bt.getAttribute('aria-label') !== rot) { bt.setAttribute('aria-label', rot); bt.title = rot; }
    var qi = bar.querySelector('[data-cpen-q]'); if (qi && document.activeElement !== qi && qi.value !== F.d) qi.value = F.d;
    var fu = na ? 'var(--fundo-selecionado)' : ''; if (bt.style.background !== fu) bt.style.background = fu; if (bt.getAttribute('aria-expanded') !== String(P.ab)) bt.setAttribute('aria-expanded', String(P.ab));
    var ch = chips(), cx = bar.querySelector('[data-cpen-ch]'); if (P.chips !== ch || cx.innerHTML !== ch) { cx.innerHTML = ch; P.chips = ch; }
    var pp = bar.querySelector('[data-cpen-pn]'); if (P.ab && !pp) bar.insertAdjacentHTML('beforeend', painel(pn)); else if (!P.ab && pp) pp.remove();
    /* as linhas: esconde a que não passa, acerta a contagem da seção e esconde a seção vazia */
    var tot = 0, vis = 0; [].forEach.call(pn.querySelectorAll('section.fin-conc-sec:not([data-fx-ocultas])'), function (sec) { var ls = sec.querySelectorAll('.fin-cl'), k = 0;
      [].forEach.call(ls, function (l) { var ok = !n || passa(l); some(l, !ok); if (ok) k++; }); tot += ls.length; vis += k;
      var c = sec.querySelector('header > span'); if (c) { if (!c.hasAttribute('data-cpen-n')) c.setAttribute('data-cpen-n', c.textContent); texto(c, n ? String(k) : c.getAttribute('data-cpen-n')); }
      some(sec, !!n && !k); });
    var nr = pn.querySelectorAll('[data-of-rev] .fin-cl').length, rl = pn.querySelector('[data-cpen-revl]'), qr = F.s === 1 && nr ? 'Revisar (' + nr + ')' : '';
    if (!qr && rl) rl.remove(); else if (qr) { if (!rl) { bar.insertAdjacentHTML('afterend', '<p data-cpen-revl="" style="margin:0"><button type="button" class="ds-botao-texto" data-cpen-revir="" title="Mostrar os lançamentos que o banco alterou ou removeu depois da conciliação"></button></p>'); rl = pn.querySelector('[data-cpen-revl]'); } texto(rl.querySelector('button'), qr); }
    var dob = pn.querySelector('[data-fx-concil]'); if (dob) { some(dob, F.s === 1 || F.s === 2 || F.s === 4); /* «A conciliar» e «Com sugestão» tiram os Conciliados */
      var dc = dob.querySelector('span:last-child'), ds = dob.nextElementSibling, dk = ds && ds.matches('section.fin-conc-sec') ? [].filter.call(ds.querySelectorAll('.fin-cl'), function (l) { return !l.hidden; }).length : null;
      if (dc) { if (!dc.hasAttribute('data-cpen-n')) dc.setAttribute('data-cpen-n', dc.textContent); texto(dc, n && dk != null ? String(dk) : dc.getAttribute('data-cpen-n')); } }
    /* volta da 2b: com filtro, o «Conciliar N sugestões de confiança alta» conta e concilia só as de confiança alta à vista (sem o data-fin-msg, o clique é o daqui) */
    var cb = [].filter.call(pn.querySelectorAll('button[data-fin-msg], button[data-cpen-conc]'), function (b) { return /^Conciliar \d+ sugest/.test(b.getAttribute('data-fin-msg') || b.getAttribute('data-cpen-conc') || ''); })[0];
    if (cb && n) { var al = altas().length; if (cb.hasAttribute('data-fin-msg')) { cb.setAttribute('data-cpen-conc', cb.getAttribute('data-fin-msg')); cb.removeAttribute('data-fin-msg'); }
      texto(cb, 'Conciliar ' + al + (al === 1 ? ' sugestão' : ' sugestões') + ' de confiança alta'); some(cb, !al); }
    else if (cb && cb.hasAttribute('data-cpen-conc')) { var o0 = cb.getAttribute('data-cpen-conc'); cb.setAttribute('data-fin-msg', o0); cb.removeAttribute('data-cpen-conc'); texto(cb, o0); some(cb, false); }
    var vz = pn.querySelector('[data-cpen-vz]'), nada = !!n && !vis && !(dob && F.s !== 1 && F.s !== 2 && F.s !== 4 && dob.getAttribute('aria-expanded') !== 'true');
    if (nada && !vz) pn.insertAdjacentHTML('beforeend', '<p class="mt-vazio" role="status" data-cpen-vz="">Nenhum lançamento com este filtro.</p>'); else if (!nada && vz) vz.remove(); }
  function altas() { return [].filter.call(document.querySelectorAll('#fl-pn-pend .fin-cl'), function (l) { return !l.hidden && !conciliada(l) && TX(l.querySelector('.fin-cl-s')) === 'Confiança alta'; }); }
  /* CN-FOCO (19/12, #1215-ds-codigo-1 (2), FIN-6): depois do «Conciliar» a lista se redesenha e o foco caía no body; volta ao «Conciliar» que ficou na mesma posição
     das Sugestões (ou ao anterior, se era o último) e, sem nenhum, ao «Conciliados» à vista, ao primeiro botão de outra linha pendente ou ao «Filtros». Só teclado, sem regra de negócio; a produção redesenha a lista e não devolve o foco
     (conciliacoesPendentes.js:1262-1290) */
  function bts() { return [].filter.call(document.querySelectorAll('#fl-pn-pend section[aria-label="Sugestões"] .fin-cl button[data-fin-msg="Conciliar"]'), function (b) { return !b.closest('[hidden]') && !conciliada(b.closest('.fin-cl')); }); }
  function foco(i) { setTimeout(function () { var B = bts(), vis = function (x) { return x && x.offsetParent !== null ? x : null; }, b = B[Math.min(i, B.length - 1)] || vis($('#fl-pn-pend [data-fx-concil]')) || [].filter.call(document.querySelectorAll('#fl-pn-pend .fin-cl button'), function (x) { return !!vis(x); })[0] || vis($('#fl-pn-pend [data-cpen-abre]')); if (b) b.focus(); }, 60); }
  function conc(ls) { var k0 = ls.length; if (!k0 || !M.finConciliaLote) return; var i0 = Math.max(0, bts().indexOf((ls[0].querySelector('button[data-fin-msg="Conciliar"]')) || null)); /* como o do 08-financeiro: concilia, grava o histórico e devolve o Desfazer */
    var dz = M.finConciliaLote(ls.map(function (l) { return { chave: TX(l.querySelector('.fin-cl-d')) + '|' + TX(l.querySelector('.fin-cl-t b')) }; })); M.aviso(k0 + (k0 === 1 ? ' lançamento conciliado' : ' lançamentos conciliados') + ' Desfazer');
    var hs = $('#acx-aviso'), bd = hs && hs.shadowRoot && hs.shadowRoot.querySelector('button'); if (bd && dz) bd.addEventListener('click', function () { dz(); }); foco(i0); }
  function abreConc() { var dob = $('#fl-pn-pend [data-fx-concil]'); if (filtrando() && F.s !== 1 && F.s !== 2 && F.s !== 4 && dob && dob.getAttribute('aria-expanded') !== 'true') dob.click(); }
  function aplica(foco) { pinta(); if (foco) setTimeout(function () { var f = $(foco); if (f) f.focus(); }, 0); }
  /* «Buscar»: trava enquanto busca, aplica, abre os Conciliados quando eles podem entrar (fechados, as linhas não estão na tela) e fecha o painel */
  function busca() { if (P.trava) return; P.trava = true; var b = $('[data-cpen-busca]'); if (b) b.setAttribute('aria-disabled', 'true');
    setTimeout(function () { P.trava = false; F.m = R.m; F.s = R.s; F.dia = R.dia; P.ab = false; abreConc();
      aplica('#fl-pn-pend [data-cpen-abre]'); }, 300); }
  window.addEventListener('click', function (e) { if ((A.E().tela || {}).id !== 'conciliacao') return; var g = e.target, b; if (!g || !g.closest) return;
    if ((b = g.closest('[data-cpen-abre]'))) { e.stopImmediatePropagation(); e.preventDefault(); P.ab = !P.ab; if (P.ab) { R.m = F.m; R.s = F.s; R.dia = F.dia; } aplica(P.ab ? '#cpen-s' : null); return; }
    if (g.closest('#fl-pn-pend [data-cpen-conc]')) { e.stopImmediatePropagation(); e.preventDefault(); conc(altas()); return; }
    /* volta 3 da 2ª passada da conferência (12/12): o «Conciliar» de uma linha das Sugestões concilia só aquele par, como o lote para uma linha (saldo, diferença,
       contagens, a linha em Conciliados, o histórico e o Desfazer). Produção: conciliacoesPendentes.js:1104-1119 e :1262-1290; ConciliacaoBancariaCommandHandler.cs:304-362 */
    if ((b = g.closest('#fl-pn-pend section[aria-label="Sugestões"] .fin-cl button[data-fin-msg="Conciliar"]'))) { e.stopImmediatePropagation(); e.preventDefault(); conc([b.closest('.fin-cl')]); return; }
    if (g.closest('#fl-pn-pend [data-cpen-revir]')) { e.stopImmediatePropagation(); e.preventDefault(); F.s = R.s = 4; P.ab = false; aplica('#fl-pn-pend [data-cpen-abre]'); return; }
    if (g.closest('[data-cpen-busca]')) { e.stopImmediatePropagation(); e.preventDefault(); busca(); return; }
    if (g.closest('[data-cpen-limpa]')) { e.stopImmediatePropagation(); e.preventDefault(); zera(R); zera(F); var pp = $('[data-cpen-pn]'); if (pp) pp.remove(); aplica('#cpen-s'); return; }
    if ((b = g.closest('[data-cpen-tira]'))) { e.stopImmediatePropagation(); e.preventDefault(); var k = b.getAttribute('data-cpen-tira'); F[k] = k === 's' ? SINI : 0; R[k] = F[k]; aplica(ativos().length ? '#fl-pn-pend [data-cpen-tira]' : '#fl-pn-pend [data-cpen-abre]'); } }, true);
  window.addEventListener('input', function (e) { var c = e.target; if (!c || !c.matches) return;
    if (c.matches('#fl-pn-pend [data-cpen-q]')) { e.stopImmediatePropagation(); F.d = c.value; abreConc(); pinta(); return; } /* «Descrição ou valor» filtra ao digitar (conciliacaoUi.js, #cbBuscaPendentes) */
    if (!c.matches('[data-cpen-c]')) return; e.stopImmediatePropagation(); R[c.getAttribute('data-cpen-c')] = +c.value; }, true);
  window.addEventListener('change', function (e) { var c = e.target; if (!c || !c.matches || !c.matches('select[data-cpen-c]')) return; e.stopImmediatePropagation(); R[c.getAttribute('data-cpen-c')] = +c.value; }, true);
  window.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !P.ab || !e.target || !e.target.closest || !e.target.closest('[data-cpen-pn]')) return; e.stopImmediatePropagation(); P.ab = false; aplica('#fl-pn-pend [data-cpen-abre]'); }, true);
  window.addEventListener('hashchange', function () { P.conta = null; });
  /* ----- item 7: «Criar lançamento» da linha do extrato sem correspondência (o «Novo» e a «Transferência» da produção; conciliacao.feature, «Criar lançamento a partir da linha
     do extrato: os campos da entrada, da saída e da transferência», D-53). Produção: FormNovoConciliacoesPendentes.cshtml:16-131 (Valor e Data só para ler; Descrição *, já com a
     do extrato; entrada: Cliente *, Categoria de receita e Forma de pagamento; saída: Tipo de credor Fornecedor, Colaborador ou Cliente, a pessoa * e Categoria de despesa;
     «Mais campos»), FormTransferenciaConciliacoesPendentes.cshtml:18-63 (Descrição * e uma conta só: Origem na linha de entrada, Destino na de saída; o aviso «Como funcionam as
     transferências?»), conciliacoesPendentes.js:1145-1292 (a validação e «Realizando conciliação») e ClickBotaoMaisCamposFormNovo (o «Mais campos» abre o lançamento de entrada ou
     de saída completo). No 2.0 a escolha abre numa aba de ação, no lugar da janela capturada da v142 (que tinha Descrição, Categoria, Fornecedor, Valor e a soma de vários
     lançamentos); o fim é o mesmo de antes (08c, fxCriadoFeito: a linha fica criada e conciliada, com Desfazer e o histórico) */
  var CR_TR = 'A transferência é a movimentação de um valor de uma conta de origem para uma conta de destino. Ao criar uma transferência o valor definido para a mesma será acrescido/subtraído a conta de destino/origem.';
  var L = null; /* a janela aberta: { x: a linha (FX.criarDe), ent, tipo, cred, val: {d, p, cat, fp, conta}, volta } */
  function cad(k) { return ((((A.D().ajustes || {}).cadastros || {})[k] || [])[0] || {}).linhas || []; }
  function nomes(k) { var D0 = A.D(), ina = k === 'clientes' ? ((D0.comercial || {}).clientes || []).filter(function (x) { return x.situacao === 'Inativo'; }).map(function (x) { return x.nome || x.titulo; }) : k === 'fornecedores' ? ((D0.admin || {}).fornecedores || []).filter(function (x) { return x.st === 'Inativo'; }).map(function (x) { return x.titulo; }) : [];
    return cad(k).map(function (l) { return l.t; }).filter(function (n) { return ina.indexOf(n) < 0; }); } /* D-149, complemento 2 (3): só os ativos, como a produção (conta a receber: ListarClientesParaSelect2 › ObterClientesAtivos, AutoCompleteController.cs:696; conta a pagar: ContasPagarController.cs:177) */
  function sel(id, rot, L0, v, ob) { return '<div class="cr-c" data-cpl-c="' + id + '"><label for="cpl-' + id + '">' + esc(rot) + (ob ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label><select id="cpl-' + id + '"' + (ob ? ' aria-required="true"' : '') + '><option value="">Selecione</option>' +
      L0.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>'; }
  function radios(nome, rot, ops, v, ob) { return '<fieldset class="cr-c" style="border:0;padding:0;margin:0"' + (ob ? ' role="radiogroup" aria-required="true"' : '') + '><legend class="lb" style="padding:0;margin-bottom:var(--md-sys-space-4)">' + esc(rot) + (ob ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</legend><span style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-16)">' +
      ops.map(function (o) { return '<label style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8);cursor:pointer"><input type="radio" name="' + nome + '" value="' + esc(o[0]) + '"' + (o[0] === v ? ' checked' : '') + ' style="accent-color:var(--acao-primaria);width:18px;height:18px;margin:0">' + esc(o[1]) + '</label>'; }).join('') + '</span></fieldset>'; }
  function lido(rot, t) { return '<div class="cr-c"><span class="lb">' + esc(rot) + '</span><span>' + esc(t) + '</span></div>'; }
  function corpo() { var x = L.x, v = L.val, ent = L.ent;
    var h = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-12)">' + lido('Valor', x.v) + lido('Data', x.d + '/2026') + '</div>' +
      lido('Item do extrato', x.t) +
      radios('cpl-tipo', 'O que este lançamento é', [[ent ? 'receber' : 'pagar', ent ? 'Conta a receber' : 'Conta a pagar'], ['transf', 'Transferência']], L.tipo) +
      '<div class="cr-c" data-cpl-c="d"><label for="cpl-d">Descrição <i class="req" aria-hidden="true">*</i></label><input id="cpl-d" maxlength="200" aria-required="true" autocomplete="off" value="' + esc(v.d) + '"></div>';
    if (L.tipo === 'transf') { var cs = ((M.cbx && M.cbx()) || {}).FC || []; cs = cs.filter(function (n) { return n !== x.nome; });
      h += sel('conta', ent ? 'Origem' : 'Destino', cs, v.conta, 1) +
        '<div role="note" style="display:flex;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-selecionado)">' + A.ic('ajuda') +
        '<span><b style="display:block">Como funcionam as transferências?</b>' + esc(CR_TR) + '</span></div>'; }
    else if (ent) h += sel('p', 'Cliente', nomes('clientes'), v.p, 1) + sel('cat', 'Categoria', (M.cfCats ? M.cfCats('receita') : []), v.cat) + sel('fp', 'Forma de pagamento', (window.FIN_FORMAS_DA_CONTA ? window.FIN_FORMAS_DA_CONTA(x.nome) : M.cobFormas ? M.cobFormas() : nomes('formas-de-pagamento')), v.fp) /* D-131, Lote 3 item 6: só as formas da conta bancária da conciliação, como a produção (antes: todas as do cadastro) */;
    else { var CRED = [['fornecedores', 'Fornecedor'], ['colaboradores', 'Colaborador'], ['clientes', 'Cliente']], c = CRED.filter(function (k) { return k[0] === L.cred; })[0];
      h += radios('cpl-cred', 'Tipo de credor', CRED, L.cred, 1) /* «Tipo de Credor *» (FormNovoConciliacoesPendentes.cshtml:67) */ + sel('p', c[1], nomes(c[0]), v.p, 1) + sel('cat', 'Categoria', (M.cfCats ? M.cfCats('despesa') : []), v.cat); }
    if (L.nota && L.tipo !== 'transf' && L.cred === L.nota.cred && v.p === L.nota.p) h += '<p role="note" data-cpl-nota="" class="d cr-nota" style="margin:0">' + esc(L.nota.tx) + '</p>'; /* a despesa do colaborador (DespesaDoColaboradorConciliacoesPendentes.cshtml): só com ele escolhido */
    if (L.tipo !== 'transf') h += '<div><button type="button" class="det-link" data-cpl-mais="">+ Mais campos</button></div>';
    return h; }
  function desenha(foco) { var a = $('#cr-aba[data-cpl]'), s = a && a.querySelector('.cr-sec'); if (!s) return; s.innerHTML = corpo(); var f = foco && a.querySelector(foco); if (f) f.focus(); }
  function fecha(volta) { var a = $('#cr-aba[data-cpl]'); if (!a) return; ['#cr-fundo[data-la]', '#cr-aba[data-la]'].forEach(function (s) { var e = $(s); if (e) e.remove(); });
    var M0 = M.cbx && M.cbx(); if (volta !== false && M0 && M0.FX.criarDe === L.x) M0.FX.criarDe = null; var b = L.volta; L = null; if (b && document.contains(b)) b.focus(); }
  function abre(x, volta) { var ent = !/^\s*[−-]/.test(x.v); L = { x: x, ent: ent, tipo: ent ? 'receber' : 'pagar', cred: 'fornecedores', val: { d: x.t, p: '', cat: '', fp: '', conta: '' }, volta: volta };
    var pf = M.cplPre && M.cplPre(x); if (pf) { if (pf.tipo) L.tipo = pf.tipo; if (pf.cred) L.cred = pf.cred; Object.assign(L.val, pf.val || {}); L.nota = pf.nota || null; } /* OF-4c: o Novo já preenchido pela contraparte, pela tarifa ou pela etiqueta (conc-of4c.js) */
    ['#cr-fundo[data-la]', '#cr-aba[data-la]'].forEach(function (s) { var e = $(s); if (e) e.remove(); });
    document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-la="" data-cpl-x=""></div><section id="cr-aba" class="cr" data-la="" data-cr="lote" data-cpl="" role="dialog" aria-modal="true" aria-label="Criar lançamento do extrato" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2>Criar lançamento do extrato</h2><div class="s">' + esc(x.nome) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-cpl-x="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal"><section class="cr-sec" style="display:flex;flex-direction:column;gap:var(--md-sys-space-16)"></section></div></div>' +
      '<footer class="cr-rod" data-ds="Rodapé com botões"><p data-cpl-msg="" style="flex:1;margin:0"></p><button type="button" class="cr-b0" data-cpl-x="">Cancelar</button><button type="button" class="cr-b1" data-cpl-ok="">Criar e conciliar</button></footer></section>');
    desenha('#cpl-d'); }
  function le() { var g = function (id) { var e = $('#cpl-' + id); return e ? e.value : ''; }, v = L.val; v.d = g('d'); if ($('#cpl-p')) v.p = g('p'); if ($('#cpl-cat')) v.cat = g('cat'); if ($('#cpl-fp')) v.fp = g('fp'); if ($('#cpl-conta')) v.conta = g('conta'); }
  function marca(id, ruim) { var w = $('#cr-aba[data-cpl] [data-cpl-c="' + id + '"]'), i = w && w.querySelector('input, select'); if (!i) return; w.classList.toggle('err', ruim); if (ruim) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
  function ok() { le(); var v = L.val, falta = []; if (!v.d.trim()) falta.push('d'); if (L.tipo === 'transf') { if (!v.conta) falta.push('conta'); } else if (!v.p) falta.push('p');
    ['d', 'p', 'conta'].forEach(function (k) { marca(k, falta.indexOf(k) >= 0); });
    if (falta.length) { M.aviso('Preencha todos os campos obrigatórios para realizar a conciliação'); var f = $('#cpl-' + falta[0]); if (f) f.focus(); return; }
    var b = $('[data-cpl-ok]'), m = $('[data-cpl-msg]'); if (b.getAttribute('aria-disabled') === 'true') return; b.setAttribute('aria-disabled', 'true'); if (m) { m.setAttribute('role', 'status'); m.textContent = 'Realizando conciliação'; }
    var x0 = M.cbx(), tipo = L.tipo, conta = v.conta, ent = L.ent, d = v.d.trim(), Lx = L, lx = L.x;
    setTimeout(function () { fecha(false); x0.criado(tipo, conta, 1, d, ent); if (tipo !== 'transf') lanca(Lx, lx, d); }, 600); }
  /* D-152 lista fechada, item 5 (22/12): o lançamento criado pela linha do extrato entra no Fluxo de caixa pela mesma função da Nova conta (pagina-fatura.js › ctaNova), já pago
     ou recebido na data e na conta do extrato, e conciliado: a produção cria a conta com a baixa e o vínculo (conciliacoesPendentes.js:1145-1292). Desfazer a conciliação só
     desvincula e a conta fica (auvo.internal 60e105f3b ConciliacaoBancariaCommandHandler.cs:117-170). Antes só a linha do extrato mudava */
  M.sob('finPag', 'pagina-fatura');
  function iso(x) { var p = x.d.split('/'); return '2026-' + p[1] + '-' + p[0]; }
  function lanca(o, x, d) { var v = o.val, e = { 'Descrição': d, 'Valor (R$)': String(x.v).replace(/[^\d,.]/g, ''), 'Vencimento': iso(x), 'Data de competência': iso(x), 'Conta bancária': x.nome, 'Forma de pagamento': v.fp || '' };
    if (v.cat) e['Categoria'] = v.cat.split(' › ').pop(); if (o.ent) e['Cliente'] = v.p; else { e['Entidade'] = { fornecedores: 'Fornecedor', colaboradores: 'Colaborador', clientes: 'Cliente' }[o.cred]; e[e['Entidade']] = v.p; }
    quita(M.ctaNova && M.ctaNova(e, o.ent ? 'receber' : 'pagar'), x, o.ent, v.fp); }
  function quita(c, x, ent, fp) { if (!c) return; var vl = num(x.v) / 100, dt = x.d + '/2026';
    c.cels[0] = { v: x.d, r: ent ? 'Recebido em' : 'Paga em', w: 96, tipo: 'data' }; c.st = 'Em dia'; c.cor = 'verde'; c.icone = 'st-concluida'; c.crit = false; c.conciliada = x.t; c._concN = x.nome; c._concK = x.k;
    if (ent) { c.recebido = vl; c._recs = [{ v: vl, a: 0, d: 0, l: vl, data: dt, conta: x.nome, forma: fp || '' }]; } else { c.pago = vl; c._pags = [{ v: vl, a: 0, ds: 0, data: dt, conta: x.nome, conc: true }]; }
    c.mais = (c.mais || []).filter(function (m) { return !/^(Pagar|Registrar pagamento|Gerar boleto)$/.test(m); }); if (c.ab) c.ab.curtos = c.cels.map(function (y) { return [y.v, y.r]; }); }
  function nova(d) { return (((A.D().financeiro || {}).contas) || []).filter(function (c) { return c.titulo === d && !c._concK && /^cx\d/.test(c.id); })[0]; }
  var vdes = 0; new MutationObserver(function () { if (vdes) return; vdes = 1; setTimeout(function () { vdes = 0; var X0 = M.cbx && M.cbx(); if (X0) (((A.D().financeiro || {}).contas) || []).forEach(function (c) { if (!c._concK || (X0.FX.criados[c._concN] || {})[c._concK]) return;
    delete c._concK; delete c.conciliada; (c._pags || []).forEach(function (p) { p.conc = false; }); }); }, 0); }).observe(document.body, { childList: true, subtree: true }); /* o Desfazer (08c) para o clique: olha-se a tela que ele refaz */
  function mais() { le(); var v = L.val, x = L.x, ent = L.ent, vl = String(x.v).replace(/[^\d,.]/g, ''), dt = '2026-' + x.d.split('/')[1] + '-' + x.d.split('/')[0], ex = { 'Valor (R$)': vl, 'Vencimento': dt, 'Conta bancária': x.nome };
    if (v.cat) ex['Categoria'] = v.cat.split(' › ').pop(); if (v.fp) ex['Forma de pagamento'] = v.fp;
    var o = { titulo: v.d, valor: vl, extra: ex }; if (ent) o.cli = v.p; else if (v.p) { ex['Entidade'] = { fornecedores: 'Fornecedor', colaboradores: 'Colaborador', clientes: 'Cliente' }[L.cred]; o.cli = v.p; ex['Fornecedor'] = v.p; }
    /* D-131, Lote 3 item 5 (20/12; conciliacao.feature, «"Mais campos" concilia a linha»; conciliacoesPendentes.js:314-385, :949-962): a janela completa da conta vem com a baixa
       travada (valor, data e conta do extrato) e «Conciliar e salvar»; salva a conta e concilia a linha pelo mesmo fim do «Criar e conciliar» (08c, fxCriadoFeito). Antes: salvava a conta e não conciliava */
    var X0 = M.cbx && M.cbx(), lx = L.x, d = (v.d || '').trim() || x.t; fecha(false); if (X0) X0.FX.criarDe = lx;
    M.criarDe(ent ? 'conta-a-receber' : 'conta-a-pagar', o); maisTrava(X0, lx, ent, d, 0); }
  function maisTrava(X0, lx, ent, d, n) { var a = $('#cr-aba:not([data-cpl])'), col = a && a.querySelector('[data-cr-col="principal"]'), ok = a && [].filter.call(a.querySelectorAll('.cr-rod button'), function (b) { return /^(Criar|Salvar)/.test((b.textContent || '').trim()); }).pop();
    if (!col || !ok) { if (n < 40) setTimeout(function () { maisTrava(X0, lx, ent, d, n + 1); }, 50); return; }
    if (a.hasAttribute('data-cpl-mc')) return; a.setAttribute('data-cpl-mc', '');
    col.insertAdjacentHTML('afterbegin', '<section class="cr-sec" data-cpl-baixa="" aria-label="' + (ent ? 'Recebimento' : 'Pagamento') + ' do extrato"><h3 class="ds-divisor">' + (ent ? 'Recebimento' : 'Pagamento') + '</h3>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-12)">' + lido('Valor', String(lx.v).replace(/^s*[−-]s*/, '')) + lido('Data', lx.d + '/2026') + lido('Conta bancária', lx.nome) + '</div>' +
      '<p class="d cr-nota" style="margin:0">Vem da linha do extrato e concilia esta linha ao salvar. Não se edita aqui.</p></section>');
    ok.textContent = 'Conciliar e salvar'; ok.setAttribute('data-cpl-conc', '');
    var foi = false, ouve = function (e) { if (e.target && e.target.closest && e.target.closest('[data-cpl-conc]') === ok) foi = true; }; window.addEventListener('click', ouve, true); /* no window: o 12-criar para o clique no document */
    (function olha() { if (document.contains(a)) { setTimeout(olha, 100); return; } window.removeEventListener('click', ouve, true); if (!X0 || X0.FX.criarDe !== lx) return; if (foi) { X0.criado(ent ? 'receber' : 'pagar', '', 1, d, ent); quita(nova(d), lx, ent, ''); } else X0.FX.criarDe = null; })(); }
  window.addEventListener('click', function (e) { if ((A.E().tela || {}).id !== 'conciliacao') return; var g = e.target, b; if (!g || !g.closest) return;
    if ((b = g.closest('#conteudo [data-fin-msg="Criar lançamento"]'))) { var x0 = M.cbx && M.cbx(), x = x0 && x0.FX.criarDe; if (!x) return; e.stopImmediatePropagation(); e.preventDefault(); /* o 08c guardou a linha (FX.criarDe) antes */
      var mn = b.closest('[data-fq-menu]'), mb = mn && mn.parentNode.querySelector('[data-fq-mais]'); if (mn) mn.style.display = 'none'; if (mb) mb.setAttribute('aria-expanded', 'false'); abre(x, mb || b);
      if (b.hasAttribute('data-fq-transf')) { L.tipo = 'transf'; desenha('input[name="cpl-tipo"]:checked'); } return; } /* D-131, Lote 3 item 3: o botão «Transferência» da linha abre já no modo Transferência */
    if (!$('#cr-aba[data-cpl]')) return;
    if (g.closest('[data-cpl-x]')) { e.stopImmediatePropagation(); e.preventDefault(); fecha(); return; }
    if (g.closest('[data-cpl-ok]')) { e.stopImmediatePropagation(); e.preventDefault(); ok(); return; }
    if (g.closest('[data-cpl-mais]')) { e.stopImmediatePropagation(); e.preventDefault(); mais(); } }, true);
  window.addEventListener('change', function (e) { var c = e.target; if (!L || !c || !c.closest || !c.closest('#cr-aba[data-cpl]')) return;
    if (c.name === 'cpl-tipo') { le(); L.tipo = c.value; desenha('input[name="cpl-tipo"]:checked'); } else if (c.name === 'cpl-cred') { le(); L.cred = c.value; L.val.p = ''; desenha('input[name="cpl-cred"]:checked'); } else if (c.id === 'cpl-p' && L.nota) { le(); desenha('#cpl-p'); }
    else if (/^cpl-(p|conta)$/.test(c.id) && c.value) marca(c.id.slice(4), false); }, true);
  window.addEventListener('input', function (e) { var c = e.target; if (L && c && c.id === 'cpl-d' && c.value.trim()) marca('d', false); }, true);
  window.addEventListener('keydown', function (e) { var a = $('#cr-aba[data-cpl]'); if (!a) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fecha(); return; }
    if (e.key === 'Tab') { var f = [].filter.call(a.querySelectorAll('button, input, select'), function (x) { return x.offsetParent !== null && !(x.type === 'radio' && !x.checked); }), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } } }, true);
  /* ----- 2c (LOTE 4 grupo 2, contradições da conferência; lacunas-bancos-categorias, seção 3): as abas «Diferença por dia» e «Conciliações feitas» são capturas da v142
     (acoes-C2 e acoes-FI) com a conta e os números de outro exemplo («Conciliação · Banco 341», R$ 18.430,00; «Banco principal», «5 pendentes», saldo de R$ 2.104,20). Ao abrir,
     passam a ser as da conta aberta: o saldo no banco do cabeçalho; a diferença, a soma das linhas do extrato ainda sem par; o saldo no sistema, o do banco menos a diferença; e, dia a
     dia, desde a véspera da linha mais antiga sem par, o banco (o de hoje menos o que entrou no extrato depois do dia), a diferença acumulada e o sistema. Sai o «Criar conta a pagar
     de R$ 180,00», que era do exemplo: o lançamento se cria pela linha do extrato («Criar lançamento»), como na produção (o extrato do mês, D-32 item 12). */
  function sinal(t) { return (/^\s*[−-]/.test(t) ? -1 : 1) * num(t); }
  function brs(c) { return (c < 0 ? '−' : '') + brl(Math.abs(c)); }
  function extrato() { return [].map.call(document.querySelectorAll('#fl-pn-pend .fin-cl'), function (l) { return { d: TX(l.querySelector('.fin-cl-d')), t: TX(l.querySelector('.fin-cl-t b')), v: sinal(TX(l.querySelector('.fin-cl-v'))), ok: conciliada(l) }; }); }
  function todas(conta) { var c = ((((A.D().financeiro || {}).conciliacao || {}).contas) || []).filter(function (k) { return k.nome === conta; })[0], r = {}, add = function (d, t, v) { r[d + '|' + t] = { d: d, v: v }; };
    if (c) { (c.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (l) { add(l.data, l.titulo, sinal(l.valor)); }); }); (c.conciliados || []).forEach(function (l) { add(l.data, l.titulo, sinal(l.valor)); }); }
    extrato().forEach(function (l) { add(l.d, l.t, l.v); }); return Object.keys(r).map(function (k) { return r[k]; }); } /* todo o extrato: a seção «Conciliados» fechada não está na tela */
  function bancoHoje() { var r = null; [].forEach.call(document.querySelectorAll('#conteudo .fin-conc-saldos > div'), function (d) { if (/^saldo no banco$/i.test(TX(d.querySelector('span')))) r = sinal(TX(d.querySelector('b'))); }); return r; }
  function dia(d) { var p = String(d).split('/'); return new Date(2026, +p[1] - 1, +p[0]); }
  function ddmm(t) { return ('0' + t.getDate()).slice(-2) + '/' + ('0' + (t.getMonth() + 1)).slice(-2); }
  function soma(ls) { return ls.reduce(function (a, l) { return a + l.v; }, 0); }
  function tb(cab, ls) { return '<table class="nb-tb"><thead><tr>' + cab + '</tr></thead><tbody>' + ls.join('') + '</tbody></table>'; }
  function difCorpo(conta) { var P0 = extrato().filter(function (l) { return !l.ok; }), T0 = todas(conta), B = bancoHoje() || 0, D0 = soma(P0);
    var h = '<div class="nb-ctx"><b class="t">' + esc('Conciliação · ' + conta) + '</b><div class="l"><span>Saldo no sistema<b>' + brs(B - D0) + '</b></span><span>Saldo no banco<b>' + brs(B) + '</b></span><span>Diferença<b>' + brs(D0) + '</b></span></div></div>';
    var ds = P0.map(function (l) { return l.d; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort(function (a, b) { return dia(a) - dia(b); });
    if (!ds.length) return h + '<div class="nb-sec"><h3>Diferença por dia</h3><p role="status">Os saldos batem: todas as linhas do extrato têm par no sistema.</p></div>';
    var v0 = dia(ds[0]), ant = 0; v0.setDate(v0.getDate() - 1);
    var rs = [ddmm(v0)].concat(ds).map(function (d) { var td = dia(d), df = soma(P0.filter(function (l) { return dia(l.d) <= td; })), bc = B - soma(T0.filter(function (l) { return dia(l.d) > td; })), nova = df !== ant; ant = df;
      return '<tr><td>' + d + '</td><td>' + brs(bc - df) + '</td><td>' + brs(bc) + '</td><td class="n">' + (!df ? '—' : nova ? '<b style="color:var(--risco-texto)">' + brs(df) + '</b>' : brs(df)) + '</td></tr>'; });
    h += '<div class="nb-sec"><h3>Diferença por dia</h3>' + tb('<th>Dia</th><th>Sistema</th><th>Banco</th><th class="n">Diferença</th>', rs) + '</div>';
    ds.forEach(function (d) { h += '<div class="nb-sec"><h3>Lançamentos de ' + d + ' sem par</h3>' + tb('<th>Lançamento</th><th>Onde</th><th class="n">Valor</th>', P0.filter(function (l) { return l.d === d; }).map(function (l) { return '<tr><td>' + esc(l.t) + '</td><td>Só no banco</td><td class="n">' + brs(l.v) + '</td></tr>'; })) + '</div>'; });
    return h; }
  function feitas(sr, conta) { var c = sr.querySelector('.fn-ctx'), E0 = extrato(), np = E0.filter(function (l) { return !l.ok; }).length, sem = !E0.length && !$('#fl-pn-pend [data-fx-concil]'), B = bancoHoje(), ks = sr.querySelector('.fn-ks');
    texto(c.querySelector('b.t'), 'Conciliações feitas · ' + conta);
    [].forEach.call(c.querySelectorAll('.l > span'), function (s) { var b = s.querySelector('b'), r = TX(s.firstChild); if (r === 'Pendentes de conciliar') texto(b, String(np)); else if (sem && r === 'Em outubro') texto(b, '0'); });
    if (!ks) return; if (sem) { if (!ks.hasAttribute('data-cpen-vz')) { ks.setAttribute('data-cpen-vz', ''); ks.innerHTML = '<p role="status">Nenhum extrato importado nesta conta.</p>'; } return; }
    [].forEach.call(ks.querySelectorAll('small, .fn-k-c b'), function (e) { if (e.textContent.indexOf('Banco principal') >= 0) e.textContent = e.textContent.replace('Banco principal', conta); });
    var k1 = ks.querySelector('.fn-k'), st = np ? np + (np === 1 ? ' pendente' : ' pendentes') : 'Conciliada'; if (!k1) return; /* o 1º é o extrato mais novo (até 08/10): a situação e o saldo de agora */
    [].forEach.call(k1.querySelectorAll('.fn-k-r > span, .fn-k-c > span'), function (s) { var b = s.querySelector('b'), r = TX(s.firstChild);
      if (!b) { if (/pendente|^Conciliada$/.test(s.textContent)) texto(s, st); } else if (r === 'Situação') texto(b, st); else if (r === 'Saldo no banco no fim do extrato' && B != null) texto(b, brs(B)); }); }
  function abas() { if ((A.E().tela || {}).id !== 'conciliacao') return; var h = $('#acx-camada .acx-host'), sr = h && h.shadowRoot, x = M.cbx && M.cbx(), conta = x && x.conta && x.conta(); if (!sr || !conta) return;
    var t = sr.querySelector('.nb-ctx b.t'), co = t && t.closest('.v1f-corpo');
    if (co && /^Conciliação · /.test(t.textContent) && /Diferença por dia/.test(co.textContent) && !co.hasAttribute('data-cpen-dif')) { co.setAttribute('data-cpen-dif', ''); co.innerHTML = difCorpo(conta);
      var rod = co.parentNode.querySelector('.v1f-rod'), pri = rod && rod.querySelector('[data-feito], [data-v1ab-pri]'), vt = rod && rod.querySelector('[data-volta]'); if (pri) pri.remove(); if (vt) texto(vt, 'Fechar'); }
    if (sr.querySelector('.fn-ctx b.t') && /^Conciliações feitas/.test(sr.querySelector('.fn-ctx b.t').textContent)) feitas(sr, conta); }
  new MutationObserver(function () { var h = $('#acx-camada .acx-host'); if (!h) return; var k = 0; (function tenta() { if (!h.shadowRoot) { if (++k < 20) setTimeout(tenta, 50); return; }
    if (!h._cpen2c) { h._cpen2c = 1; new MutationObserver(abas).observe(h.shadowRoot, { childList: true, subtree: true }); } abas(); })(); }).observe(document.body, { childList: true });
  M.cpen = { pinta: pinta, soPendentes: function (rev) { zera(F); zera(R); F.s = R.s = rev ? 4 : 1; P.ab = false; var pp = $('[data-cpen-pn]'); if (pp) pp.remove(); } }; /* rev: o mês só com revisões abre em «Revisar» (focarPendenciasDoMes, CUI:1976-1984) */
  pinta();
})();
/* ===== conc-of4b (sob demanda) ===== OF-4b da paridade D-115 (18/12/2026; FIN-6, AT-7097 e AT-7098 na produção 3.90.0): o repasse do AuvoPay e do PJBank na conciliação.
   Regra em conciliacao.feature, cenários marcados «OF-4a» e «OF-4b». Carregado pelo bancos.js (M.banc.pinta, tela «conciliacao»). Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/):
   FBC = Areas/Sistema/Views/ConciliacaoBancaria/FormBuscarCriarVariosConciliacoesPendentes.cshtml; PAR = .../ParMovimentacaoConciliacoesPendentes.cshtml:13 (data-repasse);
   RC = Scripts/Pages/conciliacao-bancaria/repasseConciliacao.js; CUI = Scripts/Pages/conciliacao-bancaria/conciliacaoUi.js; T = App_GlobalResources/Translate.resx;
   SRM = Auvo_Web_Tests/Controllers/SugestaoRepasseModoInicialTests.cs.
   - O crédito do banco que o Auvo liga a um repasse leva o selo «Repasse {0}» (T conciliacaoBancariaRepasseSelo). Pendente, o lado do Auvo diz «Parece o repasse {0} de {1}» e traz o aviso do
     provedor (AuvoPay ou PJBank, FBC:38-140; a data do PJBank em dd/MM, FBC:13 e :17) com «Não é o repasse». Na produção o aviso fica só no par aberto (FBC:104-113); no 2.0 fica na linha e no Encontrar (forma do 2.0, aceita na conferência do OF-4b); conciliado pela regra, «Conciliado automaticamente · repasse {0} de {1}».
   - O par do repasse abre no Encontrar (na produção, Buscar/criar vários) com as baixas do repasse marcadas, mesmo sem baixa (SRM), e conta como «Com sugestão» (o motor, 08f e 08).
   - «Não é o repasse» (RC): o par perde a sugestão do repasse e volta a ser conciliado de outro jeito; não entra no histórico. Na produção exige a permissão de conciliar (AT-8846).
   - O filtro «Só repasses AuvoPay e PJBank» só aparece quando o mês tem repasse (CUI:954-985; conc-pendentes.js).
   DADO DE EXEMPLO: na Conta digital (conta recebedora do AuvoPay), um crédito de 08/10 com a sugestão do repasse de 08/10 e um repasse de 01/10 conciliado pela regra. Nomes fictícios. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function X() { return M.cbx && M.cbx(); }
  var AVISO = { AuvoPay: 'Este crédito é o repasse diário do AuvoPay. Os recebimentos abaixo já foram registrados quando os clientes pagaram; conciliar só vincula esta linha do banco a eles. Nenhum valor é alterado.',
    PJBank: 'Este crédito é o repasse do PJBank pela data de crédito de {0}. Os recebimentos abaixo já foram registrados quando os clientes pagaram; conciliar só vincula esta linha do banco a eles. Nenhum valor é alterado.' };
  function rep(l) { var a = (l.getAttribute('data-of-rep') || '').split('|'); return { p: a[0], d: a[1], r: a[2], auto: a[3] === 'auto' }; }
  function aviso(r) { return AVISO[r.p] ? AVISO[r.p].replace('{0}', r.d) : ''; }
  var NOTA = 'grid-column:2 / -1;margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-8) var(--md-sys-space-16);padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-superficie);color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)';

  function pinta() { if ((A.E().tela || {}).id !== 'conciliacao') return;
    [].forEach.call(document.querySelectorAll('#conteudo .fin-cl[data-of-rep]'), function (l) { var r = rep(l), b = l.querySelector('.fin-cl-t > b');
      if (b && !l.querySelector('[data-of4b-selo]')) b.insertAdjacentHTML('afterend', ' <span class="det-tag" data-of4b-selo="" style="align-self:flex-start">' + esc('Repasse ' + r.p) + '</span>');
      if (!r.auto && !l.querySelector('[data-of4b-av]') && !/^conciliad/i.test((l.querySelector('.fin-cl-s') || {}).textContent || ''))
        l.insertAdjacentHTML('beforeend', '<p role="note" data-of4b-av="" style="' + NOTA + '"><span style="flex:1 1 280px">' + esc(aviso(r)) + '</span><button type="button" class="ds-botao-texto" data-of4b-nao="">Não é o repasse</button></p>'); }); }

  /* o Encontrar do par do repasse: o aviso do provedor em cima da lista (FBC) */
  function enc(lc) { var r = rep(lc), a = $('#cr-aba[data-fen]'); if (!r.p || r.auto || !a || a.querySelector('[data-of4b-enc]')) return; var n = a.querySelector('.cr-nota');
    var h = '<p class="d cr-nota" role="note" data-of4b-enc=""><b>' + esc('Parece o repasse ' + r.p + ' de ' + r.d) + '</b><br>' + esc(aviso(r)) + '</p>'; if (n) n.insertAdjacentHTML('beforebegin', h); }

  /* «Não é o repasse»: a linha perde a sugestão do repasse e volta às sugestões comuns (ConciliacaoBancariaQueries.cs:834-836); sem candidato comum, como no exemplo, fica em «Sem correspondência» (RC; sem histórico) */
  function naoE(l) { var x = X(); if (!x) return; var n = x.conta(), c = (x.cs || []).filter(function (y) { return (y.nome || y.t) === n; })[0]; if (!c) return;
    var d = ((l.querySelector('.fin-cl-d') || {}).textContent || '').trim(), t = ((l.querySelector('.fin-cl-t > b') || {}).textContent || '').trim(), achou = null;
    (c.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (y, i) { if (!achou && y.repasse && y.data === d && y.titulo === t) achou = { s: s, i: i }; }); }); if (!achou) return;
    var y = achou.s.linhas.splice(achou.i, 1)[0]; delete y.repasse; Object.assign(y, { sub: 'Nenhuma parcela ou conta com este valor', sit: 'Sem correspondência', nivel: 'aten', botoes: ['Encontrar', 'Criar lançamento'] });
    var sem = (c.secoes || []).filter(function (s) { return s.titulo === 'Sem correspondência'; })[0]; if (!sem) { sem = { titulo: 'Sem correspondência', linhas: [] }; c.secoes.unshift(sem); } sem.linhas.push(y);
    if (!achou.s.linhas.length && !achou.s.acao) c.secoes.splice(c.secoes.indexOf(achou.s), 1);
    x.desenha(); setTimeout(function () { [].some.call(document.querySelectorAll('#conteudo .fin-cl'), function (e) { if (((e.querySelector('.fin-cl-t > b') || {}).textContent || '').trim() === t && !e.hasAttribute('data-of-rep')) { var f = e.querySelector('button'); if (f) f.focus(); return true; } }); }, 0); }

  /* há repasse no mês da conta (pendente ou conciliado pela regra)? O filtro «Só repasses» depende disso */
  function tem() { var x = X(); if (!x) return false; var n = x.conta(), c = (x.cs || []).filter(function (y) { return (y.nome || y.t) === n; })[0]; if (!c) return false;
    var no = function (y) { return y.repasse && (!M.cmes || !M.cmes.noMes || M.cmes.noMes(y.data, n)); };
    return (c.conciliados || []).some(no) || (c.secoes || []).some(function (s) { return (s.linhas || []).some(no); }); }

  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#conteudo [data-of4b-nao]'))) { e.preventDefault(); e.stopImmediatePropagation(); naoE(b.closest('.fin-cl')); } }, true);
  var olha = false;
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  M.of4b = { pinta: pinta, enc: enc, tem: tem };
  pinta();
})();
/* ===== conc-of4c (sob demanda) ===== OF-4c, parte 1, da paridade D-115 (18/12/2026; FIN-6, AT-7119 e AT-7120 na produção 3.90.0): a contraparte na linha do Open Finance.
   Regra em conciliacao.feature, cenários marcados «OF-4c». Carregado pelo bancos.js (M.banc.pinta, tela «conciliacao»). Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/):
   CCP = Areas/Sistema/Views/ConciliacaoBancaria/OpenFinance/ContraparteConciliacoesPendentes.cshtml; MEC = .../OpenFinance/ModalEscolherContraparte.cshtml;
   CBC = Areas/Sistema/Controllers/ConciliacaoBancariaController.cs (:986-1160); SPEC = Areas/Sistema/Views/ConciliacaoBancaria/SPEC-ConciliacaoBancaria.md (:79, :130-137);
   T = App_GlobalResources/Translate.resx (conciliacaoBancariaContraparte*, conciliacaoBancariaContaPropria).
   - Na linha do Open Finance com o CPF ou CNPJ de quem pagou ou recebeu: o documento (CPF mascarado, CNPJ inteiro) e, conforme os cadastros com esse documento, nada (um cadastro: a conta
     em aberto dele, de mesmo valor, já vem sugerida), «Sem cadastro» com a dica «Nenhum cliente com este CPF» (ou fornecedor, ou CNPJ) ou «{n} cadastros» com a dica «{n} cadastros com este
     CNPJ» e «Escolher cadastro» (CCP:7-58; CBC:986-999).
   - «Escolher cadastro» abre «Quem é esta contraparte?» (MEC): a linha do extrato, «Há mais de um cadastro com o {CPF|CNPJ} {documento}. Escolha qual usar nesta conciliação.», os cadastros
     com o detalhe («Cliente · 1 conta a receber em aberto», « · inativo») e «O sistema nunca escolhe sozinho…»; «Usar este cadastro» só com escolha. Escolhido, o aviso diz «Cliente {nome}
     selecionado. A conta em aberto de mesmo valor entrou na conciliação.» ou «… Sem conta em aberto: o lançamento novo já sai com este cadastro.» (CBC:1035-1053). Vale só nesta conciliação.
   - A conta da própria empresa (documento de um titular de conexão ou o CNPJ da conta, ou banco, agência e conta de uma só outra conta ativa): «Conta da própria empresa» ao lado do
     documento, e o par sai como Transferência, «Com sugestão»; a conta de destino só vem quando achada por banco, agência e conta (SPEC:131-134). A linha de exemplo foi achada assim.
   - O cadastro escolhido pode ser trocado: o selo e o «Escolher cadastro» continuam na linha pendente (ContraparteNoPar.cs:184-187; CCP:48-56; CBC:1055-1071).
   - Sem a permissão de conciliar, o documento não vem (a tela inteira da conciliação já pede essa permissão no protótipo).
   - Parte 2 (SPEC:134-136, :127-129): o «Criar lançamento» já preenchido. A tarifa (débito com tipo de operação de tarifa) com a categoria aprendida ou «Tarifas bancárias»; o colaborador
     no débito com ele como credor e, havendo despesa dele de mesmo valor sem conta a pagar, «Há uma despesa de {nome} em {dd/mm} no mesmo valor, sem conta a pagar. Conciliar gera a conta a
     pagar desta despesa.» (só com ele escolhido; T conciliacaoBancariaDespesaSugerida); a categoria aprendida pela etiqueta. Contam como «Com sugestão», em confiança média (D-113, ponto 9).
   - OF-4d (conc-of4d.js): «Cadastrar cliente» ou «Cadastrar fornecedor» na linha «Sem cadastro», «Escolher cadastro» com o cadastro do outro tipo, «cliente criado pela conciliação» e o cadastro automático.
   DADO DE EXEMPLO (?exemplo=of-contraparte, no Banco do Brasil): uma linha sem cadastro (CPF) e uma com CNPJ (Clima Leste), uma com o CNPJ só no cadastro de cliente (Alfa Manutenção), uma com dois cadastros, uma da própria empresa, a tarifa, um colaborador e um posto (etiqueta); o documento também nas linhas do Hospital
   São Lucas e da Frio Sul (um cadastro). Documentos e nomes fictícios e genéricos. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function X() { return M.cbx && M.cbx(); }
  function ex(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  var BB = 'Banco do Brasil · 12345-6';
  /* a contraparte de cada linha do Banco do Brasil (data|título): tp = CPF ou CNPJ; sit = um, nenhum, varios, propria; cad = os cadastros (nome, papel, contas em aberto, ativo, conta de mesmo valor) */
  var CP = {
    '08/10|PIX RECEBIDO · HOSPITAL SÃO LUCAS': { tp: 'CNPJ', doc: '11.222.333/0001-81', sit: 'um' },
    '08/10|TED FORNECEDOR FRIO SUL': { tp: 'CNPJ', doc: '44.555.666/0001-02', sit: 'um' },
    '06/10|PIX RECEBIDO · M OLIVEIRA': { tp: 'CPF', doc: '***.456.789-**', sit: 'nenhum', papel: 'Cliente' },
    '05/10|PIX RECEBIDO · GRUPO NORTE': { tp: 'CNPJ', doc: '22.333.444/0001-05', sit: 'varios', cad: [
      { k: 'c1', nome: 'Grupo Norte Serviços', papel: 'Cliente', contas: 1, ativo: true, conta: 'Manutenção mensal · outubro' },
      { k: 'c2', nome: 'Grupo Norte Filial', papel: 'Cliente', contas: 0, ativo: false }] },
    '07/10|TED ENVIADA · MESMA TITULARIDADE': { tp: 'CNPJ', doc: '12.345.678/0001-90', sit: 'propria' },
    '06/10|PIX ENVIADO · R SOUZA': { tp: 'CPF', doc: '***.321.654-**', sit: 'um' },
    '04/10|COMPRA DÉBITO · POSTO ROTA 116': { tp: 'CNPJ', doc: '55.666.777/0001-03', sit: 'um' },
    /* OF-4d (conc-of4d.js): um crédito com CNPJ sem cadastro (o «Cadastrar cliente», com a consulta do CNPJ e o cadastro automático) e um débito cujo CNPJ só está no cadastro de cliente («Criar fornecedor a partir do cadastro de cliente») */
    '03/10|PIX RECEBIDO · CLIMA LESTE': { tp: 'CNPJ', doc: '33.444.555/0001-06', sit: 'nenhum', papel: 'Cliente' },
    '02/10|PIX ENVIADO · ALFA MANUTENÇÃO': { tp: 'CNPJ', doc: '66.777.888/0001-04', sit: 'nenhum', papel: 'Fornecedor', outro: { nome: 'Alfa Manutenção', papel: 'Cliente' } } };
  /* parte 2: o Novo já preenchido (SPEC:134-136, :127-129): a tarifa com «Tarifas bancárias», o colaborador com a despesa de mesmo valor, e a categoria aprendida pela etiqueta do banco */
  var PRE = {
    '07/10|TARIFA MANUTENÇÃO DE CONTA': { tipo: 'pagar', val: { cat: 'Tarifas bancárias' } },
    '06/10|PIX ENVIADO · R SOUZA': { tipo: 'pagar', cred: 'colaboradores', val: { p: 'Rafael Souza' },
      nota: { cred: 'colaboradores', p: 'Rafael Souza', tx: 'Há uma despesa de Rafael Souza em 05/10 no mesmo valor, sem conta a pagar. Conciliar gera a conta a pagar desta despesa.' } },
    '04/10|COMPRA DÉBITO · POSTO ROTA 116': { tipo: 'pagar', cred: 'fornecedores', val: { p: 'Posto Rota 116', cat: 'Despesas de campo › Deslocamento › Combustível' } } };
  M.cplPre = function (x) { if (!x || x.nome !== BB || !ex('of-contraparte')) return null; var p = PRE[String(x.d).trim() + '|' + String(x.t).trim()]; return p ? JSON.parse(JSON.stringify(p)) : null; };
  var NOVAS = [
    { sec: 'Sem correspondência', l: { data: '06/10', titulo: 'PIX RECEBIDO · M OLIVEIRA', sub: 'Nenhuma parcela ou conta com este valor', valor: 'R$ 320,00', saida: false, sit: 'Sem correspondência', nivel: 'aten', botoes: ['Encontrar', 'Criar lançamento'] } },
    { sec: 'Sem correspondência', l: { data: '03/10', titulo: 'PIX RECEBIDO · CLIMA LESTE', sub: 'Nenhuma parcela ou conta com este valor', valor: 'R$ 640,00', saida: false, sit: 'Sem correspondência', nivel: 'aten', botoes: ['Encontrar', 'Criar lançamento'] } },
    { sec: 'Sem correspondência', l: { data: '02/10', titulo: 'PIX ENVIADO · ALFA MANUTENÇÃO', sub: 'Nenhuma parcela ou conta com este valor', valor: '−R$ 450,00', saida: true, sit: 'Sem correspondência', nivel: 'aten', botoes: ['Encontrar', 'Criar lançamento'] } },
    { sec: 'Sem correspondência', l: { data: '05/10', titulo: 'PIX RECEBIDO · GRUPO NORTE', sub: 'Nenhuma parcela ou conta selecionada', valor: 'R$ 980,00', saida: false, sit: 'Sem correspondência', nivel: 'aten', botoes: ['Encontrar', 'Criar lançamento'] } },
    { sec: 'Sugestões', l: { data: '07/10', titulo: 'TED ENVIADA · MESMA TITULARIDADE', sub: 'Transferência para Conta digital', valor: '−R$ 1.000,00', saida: true, sit: 'Confiança média', nivel: 'media', botoes: ['Conciliar'] } },
    { sec: 'Sugestões', l: { data: '06/10', titulo: 'PIX ENVIADO · R SOUZA', sub: 'Lançamento novo · Colaborador Rafael Souza · despesa de 05/10', valor: '−R$ 185,00', saida: true, sit: 'Confiança média', nivel: 'media', botoes: ['Criar lançamento'] } },
    { sec: 'Sugestões', l: { data: '04/10', titulo: 'COMPRA DÉBITO · POSTO ROTA 116', sub: 'Lançamento novo · Despesas de campo › Deslocamento › Combustível', valor: '−R$ 210,00', saida: true, sit: 'Confiança média', nivel: 'media', botoes: ['Criar lançamento'] } }];
  var feito = false;
  function semeia() { if (feito || !ex('of-contraparte')) return; var x = X(); if (!x) return; var c = (x.cs || []).filter(function (y) { return (y.nome || y.t) === BB; })[0]; if (!c) return; feito = true;
    (c.secoes || []).forEach(function (s) { if (s.titulo !== 'Sem correspondência') return; for (var i = s.linhas.length - 1; i >= 0; i--) { var y = s.linhas[i]; if (y.data === '07/10' && y.titulo === 'TARIFA MANUTENÇÃO DE CONTA') { s.linhas.splice(i, 1);
      NOVAS.push({ sec: 'Sugestões', l: Object.assign({}, y, { sub: 'Lançamento novo · Tarifas bancárias', sit: 'Confiança média', nivel: 'media', botoes: ['Criar lançamento'] }) }); } } });
    NOVAS.forEach(function (n) { var s = (c.secoes || []).filter(function (y) { return y.titulo === n.sec; })[0]; if (!s) { s = { titulo: n.sec, linhas: [] }; c.secoes.push(s); } s.linhas.push(Object.assign({}, n.l)); });
    if ((A.E().tela || {}).id === 'conciliacao') x.desenha(); }
  function chave(l) { return ((l.querySelector('.fin-cl-d') || {}).textContent || '').trim() + '|' + ((l.querySelector('.fin-cl-t > b') || {}).textContent || '').trim(); }
  function conta() { var x = X(); return x ? x.conta() : ''; }
  function dica(c) { return c.sit === 'nenhum' ? 'Nenhum ' + (c.papel === 'Fornecedor' ? 'fornecedor' : 'cliente') + ' com este ' + c.tp : c.sit === 'varios' ? c.cad.length + ' cadastros com este ' + c.tp : ''; }
  function pill(t, d) { return '<span class="det-tag" title="' + esc(d) + '">' + esc(t) + '</span>'; }
  var LEG = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';
  function pinta() { if ((A.E().tela || {}).id !== 'conciliacao') return; semeia(); if (conta() !== BB) return;
    [].forEach.call(document.querySelectorAll('#conteudo .fin-cl'), function (l) { var c = CP[chave(l)], t = l.querySelector('.fin-cl-t'); if (!c || !t || t.querySelector('[data-of4c]')) return;
      var conc = /^conciliad/i.test((l.querySelector('.fin-cl-s') || {}).textContent || ''), h = '<span data-of4c="" style="display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-4) var(--md-sys-space-8);' + LEG + '"><span>' + esc(c.doc) + '</span>'; /* o documento sem o prefixo, como a produção (CCP:21, DocumentoExibido) */
      if (c.sit === 'propria') h += pill('Conta da própria empresa', '');
      else if (c.sit === 'nenhum') h += pill('Sem cadastro', dica(c)) + (conc ? '' : c.outro ? '<button type="button" class="ds-botao-texto" data-of4d-esc="' + esc(chave(l)) + '">Escolher cadastro</button>' /* OF-4d: só no cadastro do outro tipo (CCP:26-41) */
        : '<button type="button" class="ds-botao-texto" data-of4d-cad="' + esc(chave(l)) + '">Cadastrar ' + (c.papel === 'Fornecedor' ? 'fornecedor' : 'cliente') + '</button>');
      else if (c.sit === 'um' && c.criado) h += '<span>' + esc(c.criado === 'Fornecedor' ? 'fornecedor criado pela conciliação' : 'cliente criado pela conciliação') + '</span>'; /* CCP:44-47; CBC TextoDoCadastroDaConciliacao */
      else if (c.sit === 'varios') h += pill(c.cad.length + ' cadastros', dica(c)) + (conc ? '' : '<button type="button" class="ds-botao-texto" data-of4c-esc="' + esc(chave(l)) + '">Escolher cadastro</button>');
      t.insertAdjacentHTML('beforeend', h + '</span>'); }); }

  /* «Quem é esta contraparte?» */
  var W = null;
  function janela() { var c = CP[W.k], p = W.k.split('|'), l = W.l;
    var ops = c.cad.map(function (d) { var det = d.papel + ' · ' + (d.contas === 0 ? 'sem contas a receber em aberto' : d.contas === 1 ? '1 conta a receber em aberto' : d.contas + ' contas a receber em aberto') + (d.ativo ? '' : ' · inativo');
      return '<label style="display:flex;gap:var(--md-sys-space-8);align-items:flex-start;padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);cursor:pointer"><input type="radio" name="of4c-op" value="' + d.k + '"' + (W.op === d.k ? ' checked' : '') + ' style="accent-color:var(--acao-primaria);margin-top:var(--md-sys-space-2)"><span><b>' + esc(d.nome) + '</b><span style="display:block;' + LEG + '">' + esc(det) + '</span></span></label>'; }).join('');
    var html = '<section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="of4c-tt" data-ds="Diálogo" style="max-width:560px;width:100%"><h2 class="ds-dialogo-tt" id="of4c-tt">Quem é esta contraparte?</h2>' +
      '<div style="display:flex;gap:var(--md-sys-space-12);align-items:baseline;padding:var(--md-sys-space-8) var(--md-sys-space-12);background:var(--fundo-superficie);border-radius:var(--md-sys-shape-corner-small)"><b>' + esc(p[0]) + '</b><span style="flex:1">' + esc(p[1]) + '</span><b>' + esc(l.v) + '</b></div>' +
      '<p class="ds-dialogo-tx" id="of4c-intro">' + esc('Há mais de um cadastro com o ' + c.tp + ' ' + c.doc + '. Escolha qual usar nesta conciliação.') + '</p>' +
      '<div role="radiogroup" aria-labelledby="of4c-intro" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + ops + '</div>' +
      '<p style="margin:0;' + LEG + '">O sistema nunca escolhe sozinho quando há mais de um cadastro com o mesmo documento.</p>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-of4c-x="">Cancelar</button><button type="button" class="cr-b1" data-of4c-usar=""' + (W.op ? '' : ' aria-disabled="true"') + '>Usar este cadastro</button></footer></section>';
    var v = $('.ds-dialogo-veu[data-of4c-j]'); if (v) v.innerHTML = html; else { document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of4c-j="">' + html + '</div>'); var r = $('.ds-dialogo-veu[data-of4c-j] input[type=radio]'); if (r) r.focus(); } }
  function fecha() { var v = $('.ds-dialogo-veu[data-of4c-j]'); if (v) v.remove(); if (W && W.de && W.de.isConnected) W.de.focus(); W = null; }
  /* escolhido: a linha vai às Sugestões, com a conta em aberto do cadastro (confiança alta: achada pelo documento) ou com o lançamento novo já com o cadastro (média) */
  function usa() { var c = CP[W.k], d = c.cad.filter(function (y) { return y.k === W.op; })[0], x = X(); if (!d || !x) return; var n = x.conta(), cc = (x.cs || []).filter(function (y) { return (y.nome || y.t) === n; })[0], p = W.k.split('|'); if (!cc) return;
    var achou = null; (cc.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (y, i) { if (!achou && y.data === p[0] && y.titulo === p[1]) achou = { s: s, i: i }; }); }); if (!achou) return;
    var y = achou.s.linhas.splice(achou.i, 1)[0]; if (!achou.s.linhas.length && !achou.s.acao) cc.secoes.splice(cc.secoes.indexOf(achou.s), 1);
    Object.assign(y, d.conta ? { sub: d.conta + ' · ' + d.nome, sit: 'Confiança alta', nivel: 'ok', botoes: ['Conciliar'] } : { sub: 'Lançamento novo · ' + d.papel + ' ' + d.nome, sit: 'Confiança média', nivel: 'media', botoes: ['Criar lançamento'] });
    var sg = (cc.secoes || []).filter(function (s) { return s.titulo === 'Sugestões'; })[0]; if (!sg) { sg = { titulo: 'Sugestões', linhas: [] }; cc.secoes.push(sg); } sg.linhas.push(y); c.esc = d.k; if (sg.acao) { var na = sg.linhas.filter(function (z) { return z.sit === 'Confiança alta'; }).length; sg.acao = 'Conciliar ' + na + (na === 1 ? ' sugestão' : ' sugestões') + ' de confiança alta'; } /* a conta achada pelo documento entra no lote (D-113, ponto 9) */
    var av = d.conta ? d.papel + ' ' + d.nome + ' selecionado. A conta em aberto de mesmo valor entrou na conciliação.' : d.papel + ' ' + d.nome + ' selecionado. Sem conta em aberto: o lançamento novo já sai com este cadastro.';
    W.de = null; fecha(); x.desenha(); M.aviso(av); }

  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#conteudo [data-of4c-esc]'))) { e.preventDefault(); e.stopImmediatePropagation(); var l = b.closest('.fin-cl'); W = { k: b.getAttribute('data-of4c-esc'), op: '', de: b, l: { v: ((l.querySelector('.fin-cl-v') || {}).textContent || '').trim() } }; janela(); return; }
    if (!t.closest('.ds-dialogo-veu[data-of4c-j]')) return;
    if (t.matches('.ds-dialogo-veu[data-of4c-j]') || t.closest('[data-of4c-x]')) { e.preventDefault(); fecha(); return; }
    if ((b = t.closest('[data-of4c-usar]'))) { e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') return; usa(); } }, true);
  window.addEventListener('change', function (e) { var i = e.target; if (i && i.name === 'of4c-op' && W) { W.op = i.value; var u = $('.ds-dialogo-veu[data-of4c-j] [data-of4c-usar]'); if (u) u.removeAttribute('aria-disabled'); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.ds-dialogo-veu[data-of4c-j]')) { e.stopImmediatePropagation(); fecha(); } }, true);
  var olha = false;
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  M.of4c = { pinta: pinta, CP: CP, PRE: PRE, BB: BB, chave: chave, ex: ex };
  pinta();
})();
/* ===== conc-of4d (sob demanda) ===== OF-4d da paridade D-115 (18/12/2026; FIN-6, AT-7122 na produção 3.90.0): cadastrar o cliente ou o fornecedor pela conciliação.
   Regra em conciliacao.feature, cenários marcados «OF-4d». Carregado pelo bancos.js (M.banc.pinta, tela «conciliacao»), depois do conc-of4c.js, que desenha o botão na linha. Produção
   (Auvo_Suite origin/master, Solucao/Auvo_Web/): CCP = Areas/Sistema/Views/ConciliacaoBancaria/OpenFinance/ContraparteConciliacoesPendentes.cshtml (:26-47);
   MNC e MNF = .../OpenFinance/ModalNovoClienteConciliacao.cshtml e ModalNovoFornecedorConciliacao.cshtml; ECC = .../OpenFinance/EnderecoCadastroConciliacao.cshtml;
   CCJ = Scripts/Pages/conciliacao-bancaria/contraparteConciliacao.js (:159-345); CBC = Areas/Sistema/Controllers/ConciliacaoBancariaController.cs (:1113-1155, :1397-1412, :1522-1792, :1841-1880);
   CAC = Areas/Sistema/Controllers/CadastroAutomaticoDaConciliacao.cs; T = App_GlobalResources/Translate.resx (conciliacaoBancariaCadastro*, 27827-27929).
   - «Cadastrar cliente» (crédito) ou «Cadastrar fornecedor» (débito) na linha «Sem cadastro» abre «Novo cliente» ou «Novo fornecedor» (no 2.0, na aba de ação; na produção, janela lateral):
     o topo com a data, a descrição, o documento e o valor da linha; o CPF/CNPJ travado («Informado pelo banco. …»); com CNPJ, a consulta preenche os dados («Consultando o CNPJ…» e o resultado);
     com CPF, a dica do nome; os campos do papel (MNC, MNF); o endereço recolhido com o resumo (ECC); «Ficará registrado: criado pela conciliação bancária em {data}.» (CBC:1522-1540).
   - Salvar recusa sem nome: o cliente com «Informe o nome do cadastro.» (CBC:1644), o fornecedor com «O nome do fornecedor não pode ser vazio.» (internal, AdicionarFornecedorValidator.cs:22); salvo, «Cliente {nome} cadastrado. Continue a conciliação.» (ou Fornecedor) e a linha volta com o cadastro:
     o lançamento novo já sai com ele, «Com sugestão», com «cliente criado pela conciliação» ao lado do documento (CCP:44-47).
   - Só no cadastro do outro tipo: «Escolher cadastro» abre «Quem é esta contraparte?» com «Este CNPJ está no cadastro de cliente, mas não como fornecedor.» e a opção «Criar fornecedor a partir
     do cadastro de cliente»; o botão vira «Criar fornecedor» e o formulário abre copiado, com «Copiado do cadastro de cliente {nome}.» e sem consulta (CBC:1113-1155, :1700-1755; CCJ:28-36, :254-264).
   - Cadastro automático (CAC): com «Cadastro automático de contrapartes» ligada (conc-of3c.js), ao abrir a lista, as linhas «Sem cadastro» com CNPJ e sem cadastro do outro tipo ganham o
     cadastro pela consulta e o aviso «Cadastrados pela conciliação e sugeridos nos lançamentos: {nomes}.» (T 27887). Nunca concilia. O teto de 10 consultas, o grupo de clientes obrigatório,
     a memória de 24 h e 15 min e a releitura antes de gravar são regra.
   DADO DE EXEMPLO (?exemplo=of-contraparte, no Banco do Brasil): a consulta do CNPJ da Clima Leste e o cliente Alfa Manutenção. Nomes, documentos e endereços fictícios e genéricos. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function X() { return M.cbx && M.cbx(); }
  function O() { return M.of4c; }
  /* a consulta do CNPJ (a Receita, na produção; ClienteAutoDTO): só a Clima Leste acha dados no exemplo; as demais, «não encontrou» */
  var RECEITA = { '33.444.555/0001-06': { Nome: 'Clima Leste Refrigeração', RazaoSocial: 'Clima Leste Refrigeração Ltda', Telefone: '(11) 3333-4444', Email: 'contato@climaleste.com.br',
    Cep: '01010-000', Logradouro: 'Rua das Palmeiras', Numero: '120', Complemento: '', Bairro: 'Centro', Cidade: 'São Paulo', Estado: 'SP', EmailCobranca: 'financeiro@climaleste.com.br' } };
  /* o cadastro de cliente que tem o CNPJ da Alfa Manutenção (a cópia, CBC:1716-1734: nome, razão social, telefone, e-mail e o endereço de cobrança) */
  var OUTROS = { 'Alfa Manutenção': { Nome: 'Alfa Manutenção', RazaoSocial: 'Alfa Manutenção Predial Ltda', Telefone: '(21) 2222-3333', Email: 'compras@alfamanutencao.com.br',
    Cep: '20020-000', Logradouro: 'Avenida Central', Numero: '45', Complemento: 'Sala 3', Bairro: 'Centro', Cidade: 'Rio de Janeiro', Estado: 'RJ', EmailCobranca: 'financeiro@alfamanutencao.com.br' } };
  var LEG = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';
  function cad(k) { var c = ((A.D().ajustes || {}).cadastros || {})[k]; return (c && c[0] && c[0].linhas) || null; }
  /* D-149 (21/12/2026, varredura da conferência, D-113; decisoes.md D-149, achado 5; conciliacao.feature @D-149): o que nasce aqui entra na base, e não só na lista de Configurações. O cliente
     («Cadastrar cliente» e o cadastro automático) passa pelo mesmo «Novo cliente» das outras telas (motor 12m, MOTOR_EXT.cliCria): entra na lista de Clientes, nas buscas e em Configurações;
     o fornecedor («Cadastrar fornecedor» e «Criar fornecedor a partir do cadastro de cliente») entra em Financeiro › Fornecedores (admin.fornecedores), com o que o formulário tem */
  function poeBase(k, nome, v, doc) { var D = A.D(), C = (D.comercial || {}).clientes, F = (D.admin || {}).fornecedores, dc = doc || v.doc || '', h = hoje().split('/');
    if (k === 'clientes' && C && M.cliCria && !C.some(function (c) { return c.nome === nome; })) M.cliCria({ 'Nome fantasia': nome, 'Razão social': v.RazaoSocial || '', 'CPF ou CNPJ': dc, 'Telefones': v.Telefone || '', 'E-mails': v.Email || '',
      'Grupo': v.GrupoId && v.GrupoId !== '0' ? v.GrupoId : '', 'CEP de cobrança': v.Cep || '', 'Logradouro de cobrança': v.Logradouro || '', 'Número de cobrança': v.Numero || '', 'Complemento de cobrança': v.Complemento || '',
      'Bairro de cobrança': v.Bairro || '', 'Cidade de cobrança': v.Cidade || '', 'Estado de cobrança': v.Estado || '', 'E-mails de cobrança': v.EmailCobranca || '' });
    if (k === 'fornecedores' && F && !F.some(function (f) { return f.titulo === nome; })) F.push({ id: 'fornecedores-conc-' + (F.length + 1), st: 'Ativo', cor: 'azul', icone: 'admin-ponta-ativo', critico: false, titulo: nome, doc: dc, tel: v.Telefone || '',
      email: v.Email || '', sub: 'Sem categoria', alertas: [], cel: [], ab: { curtos: [['R$ 0,00', 'Comprado no ano']], secoes: [['Descrição', 'esq', [dc ? (dc.replace(/\D/g, '').length === 11 ? 'CPF · ' : 'CNPJ · ') + dc : '', 'Razão social · ' + (v.RazaoSocial || nome)].filter(Boolean).join(' · ')],
        ['Contato', 'dir', [v.Responsavel, v.Telefone, v.Email].filter(Boolean).join(' · ') || 'Sem contato']], ultima: 'Fornecedor criado pela conciliação bancária · ' + hoje() }, aPagar: false, semCompra30: false, ext: v.CodigoExterno || '',
      end: [[v.Logradouro, v.Numero].filter(Boolean).join(', '), v.Bairro, [v.Cidade, v.Estado].filter(Boolean).join('/')].filter(Boolean).join(' · '), cc: '', obs: v.Observacao || '', cad: h[2] + '-' + h[1] + '-' + h[0], grupo: 'em dia', menu: 'm0' }); }
  function poeCad(k, nome, s, v, doc) { poeBase(k, nome, v || {}, doc); var L = cad(k); if (L && !L.some(function (l) { return l.t === nome; })) L.push({ t: nome, s: s || '', d: [k === 'clientes' ? 'Cliente' : 'Fornecedor'], acao: ['Editar'], mais: true }); }
  var semeado = false;
  function semeia() { if (semeado || !O() || !O().ex('of-contraparte')) return; semeado = true; poeCad('clientes', 'Alfa Manutenção', 'compras@alfamanutencao.com.br', OUTROS['Alfa Manutenção'], '66.777.888/0001-04'); } /* o cliente do outro tipo existe no cadastro */
  function hoje() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }

  /* a linha (data|título) da conta aberta: tira de onde está e põe nas Sugestões, com o lançamento novo já com o cadastro (confiança média, D-113, ponto 9) */
  function leva(k, papel, nome) { var x = X(); if (!x) return false; var cc = (x.cs || []).filter(function (y) { return (y.nome || y.t) === O().BB; })[0], p = k.split('|'), achou = null; if (!cc) return false;
    (cc.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (y, i) { if (!achou && y.data === p[0] && y.titulo === p[1]) achou = { s: s, i: i }; }); }); if (!achou) return false;
    var y = achou.s.linhas.splice(achou.i, 1)[0]; if (!achou.s.linhas.length && !achou.s.acao) cc.secoes.splice(cc.secoes.indexOf(achou.s), 1);
    Object.assign(y, { sub: 'Lançamento novo · ' + papel + ' ' + nome, sit: 'Confiança média', nivel: 'media', botoes: ['Criar lançamento'] });
    var sg = (cc.secoes || []).filter(function (s) { return s.titulo === 'Sugestões'; })[0]; if (!sg) { sg = { titulo: 'Sugestões', linhas: [] }; cc.secoes.push(sg); } sg.linhas.push(y); return true; }
  /* gravado (pela tela ou pelo automático): o cadastro entra na lista do papel, a contraparte passa a «um» e «criado pela conciliação», e o «Criar lançamento» já sai com ele */
  function grava(k, papel, nome, v) { var c = O().CP[k], forn = papel === 'Fornecedor'; poeCad(forn ? 'fornecedores' : 'clientes', nome, v.Email || v.Telefone || '', v, c.doc);
    c.sit = 'um'; c.criado = papel; delete c.outro; O().PRE[k] = forn ? { tipo: 'pagar', cred: 'fornecedores', val: { p: nome } } : { tipo: 'receber', val: { p: nome } };
    return leva(k, papel, nome); }

  /* «Novo cliente» ou «Novo fornecedor» (MNC, MNF), na aba de ação do 2.0 */
  var F = null; /* { k, papel, cnpj, copia, volta } */
  function campo(n, rot, tipo, max, ob) { return '<div class="cr-c" data-of4d-c="' + n + '"><label for="of4d-' + n + '">' + esc(rot) + (ob ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label>' +
    (tipo === 'area' ? '<textarea id="of4d-' + n + '" rows="2" maxlength="' + max + '"></textarea>' : '<input id="of4d-' + n + '" type="' + (tipo || 'text') + '" maxlength="' + max + '" autocomplete="off"' + (ob ? ' aria-required="true"' : '') + '>') + '</div>'; }
  function val(n) { var e = $('#of4d-' + n); return e ? e.value.trim() : ''; }
  function resumo() { var rua = [val('Logradouro'), val('Numero')].filter(Boolean).join(', '), cid = [val('Cidade'), val('Estado')].filter(Boolean).join('/'); return [rua, cid].filter(Boolean).join(' · ') || 'Não informado'; } /* ECC; CCJ:191-197 */
  function preenche(d) { Object.keys(d || {}).forEach(function (n) { var e = $('#of4d-' + n); if (e && d[n]) e.value = d[n]; }); var r = $('[data-of4d-res]'); if (r) r.textContent = resumo(); }
  function consulta(t) { var m = $('[data-of4d-cons]'); if (!m) return; m.hidden = false; m.textContent = t; }
  function abre(k, copia, volta) { var c = O().CP[k], p = k.split('|'), forn = c.papel === 'Fornecedor', l = null, x = X(), cc = x && (x.cs || []).filter(function (y) { return (y.nome || y.t) === O().BB; })[0];
    (cc ? cc.secoes : []).forEach(function (s) { (s.linhas || []).forEach(function (y) { if (y.data === p[0] && y.titulo === p[1]) l = y; }); });
    F = { k: k, papel: c.papel, cnpj: c.tp === 'CNPJ', copia: copia || null, volta: volta };
    var end = forn ? 'Endereço do fornecedor' : 'Endereço de cobrança', h = '<div role="group" aria-label="Lançamento do extrato" style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-12);align-items:baseline;padding:var(--md-sys-space-8) var(--md-sys-space-12);background:var(--fundo-superficie);border-radius:var(--md-sys-shape-corner-small)">' +
      '<b>' + esc(p[0]) + '</b><span style="flex:1">' + esc(p[1]) + '</span><span style="' + LEG + '">' + esc(c.doc) + '</span><b>' + esc(l ? l.valor : '') + '</b></div>' +
      '<div class="cr-c"><label for="of4d-doc">CPF/CNPJ</label><input id="of4d-doc" readonly value="' + esc(c.doc) + '" aria-describedby="of4d-doc-d"><span id="of4d-doc-d" style="' + LEG + '">Informado pelo banco. É o que liga o cadastro ao lançamento e não pode ser alterado aqui.</span></div>' +
      '<p data-of4d-cons="" role="status" hidden style="margin:0;' + LEG + '"></p>' +
      '<div class="cr-c" data-of4d-c="Nome"><label for="of4d-Nome">Nome <i class="req" aria-hidden="true">*</i></label><input id="of4d-Nome" maxlength="500" autocomplete="off" aria-required="true"' + (F.cnpj ? '' : ' aria-describedby="of4d-nome-d"') + '>' +
      (F.cnpj ? '' : '<span id="of4d-nome-d" style="' + LEG + '">' + (forn ? 'Preencha o nome como deve aparecer no cadastro de fornecedores.' : 'Preencha o nome como deve aparecer no cadastro de clientes.') + '</span>') + '</div>';
    if (forn) h += campo('RazaoSocial', 'Razão social', 'text', 500) + campo('CodigoExterno', 'Código Externo', 'text', 100);
    h += campo('Telefone', 'Telefone corporativo', 'text', 15) + campo('Email', 'E-mail corporativo', 'email', 200);
    if (forn) h += campo('Responsavel', 'Falar com', 'text', 200);
    else h += '<input type="hidden" id="of4d-RazaoSocial">' /* a razão social do cliente é oculta, preenchida pela consulta ou pela cópia (MNC:33) */ + '<div class="cr-c"><label for="of4d-GrupoId">Grupo de clientes</label><select id="of4d-GrupoId"><option value="0">Selecione o grupo</option>' + (cad('grupos-de-clientes') || []).map(function (l) { return '<option>' + esc(l.t) + '</option>'; }).join('') + '</select></div>' /* D-149 (achado 7): os grupos da base (Configurações › Grupos de clientes); «Hospitais e clínicas» não existia */;
    h += '<div><button type="button" class="det-link" data-of4d-end="" aria-expanded="false" aria-controls="of4d-endc">› ' + esc(end) + ': <span data-of4d-res="">Não informado</span></button>' +
      '<div id="of4d-endc" hidden style="display:none;flex-direction:column;gap:var(--md-sys-space-12);margin-top:var(--md-sys-space-12)">' + campo('Cep', 'Adicione o CEP', 'text', 9) + campo('Logradouro', 'Logradouro', 'text', 500) +
      campo('Numero', 'Número', 'text', 20) + campo('Complemento', 'Complemento', 'text', 200) + campo('Bairro', 'Bairro', 'text', 200) + campo('Cidade', 'Cidade', 'text', 200) + campo('Estado', 'Estado', 'text', 2) +
      (forn ? '' : campo('EmailCobranca', 'E-mail de cobrança', 'email', 200)) + '</div></div>';
    if (forn) h += campo('Observacao', 'Observação', 'area', 2000);
    if (copia) h += '<p style="margin:0;' + LEG + '">' + esc('Copiado do cadastro de ' + copia.papel.toLowerCase() + ' ' + copia.nome + '.') + '</p>';
    h += '<p style="margin:0;' + LEG + '">Ficará registrado: criado pela conciliação bancária em ' + hoje() + '.</p>';
    ['#cr-fundo[data-la]', '#cr-aba[data-la]'].forEach(function (s) { var e = $(s); if (e) e.remove(); });
    document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-la="" data-of4d-x=""></div><section id="cr-aba" class="cr" data-la="" data-cr="lote" data-of4d="" role="dialog" aria-modal="true" aria-labelledby="of4d-tt" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2 id="of4d-tt">' + (forn ? 'Novo fornecedor' : 'Novo cliente') + '</h2><div class="s">' + esc(O().BB) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-of4d-x="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal"><section class="cr-sec" style="display:flex;flex-direction:column;gap:var(--md-sys-space-16)">' + h + '</section></div></div>' +
      '<footer class="cr-rod" data-ds="Rodapé com botões"><span style="flex:1"></span><button type="button" class="cr-b0" data-of4d-x="">Cancelar</button><button type="button" class="cr-b1" data-of4d-ok="">Salvar</button></footer></section>');
    var n = $('#of4d-Nome'); if (n) n.focus();
    if (copia) { var d0 = OUTROS[copia.nome] || {}, d1 = {}; Object.keys(d0).forEach(function (n) { if (copia.papel === 'Cliente' || /^(Nome|RazaoSocial|Telefone|Email)$/.test(n)) d1[n] = d0[n]; }); preenche(d1); }
    /* a cópia não consulta o CNPJ (CCJ:224-228); do fornecedor vêm só nome, razão social, telefone e e-mail; do cliente, também o endereço e o e-mail de cobrança (CBC:1713-1740) */
    else if (F.cnpj) { consulta('Consultando o CNPJ…'); var f0 = F; setTimeout(function () { if (F !== f0) return; var d = RECEITA[c.doc];
      if (d) { preenche(d); consulta('Preenchido pela consulta do CNPJ. Altere o que for preciso antes de salvar.'); } else consulta('A consulta do CNPJ não encontrou dados. Preencha o cadastro para salvar.'); }, 700); } }
  function fecha() { ['#cr-fundo[data-la]', '#cr-aba[data-la]'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); var b = F && F.volta; F = null; if (b && document.contains(b)) b.focus(); }
  function salva() { var nome = val('Nome'), w = $('[data-of4d-c="Nome"]'), i = $('#of4d-Nome');
    if (!nome) { if (w) w.classList.add('err'); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } M.aviso(F.papel === 'Fornecedor' ? 'O nome do fornecedor não pode ser vazio.' : 'Informe o nome do cadastro.'); return; } /* cliente: CBC:1644; fornecedor: a recusa do internal (auvo.internal AdicionarFornecedorValidator.cs:22); o formulário fica aberto (CCJ:309-313) */
    var v = {}; [].forEach.call(document.querySelectorAll('#cr-aba[data-of4d] [id^="of4d-"]'), function (e) { v[e.id.slice(5)] = e.value; });
    var k = F.k, papel = F.papel; F.volta = null; fecha(); grava(k, papel, nome, v); var x = X(); if (x) x.desenha();
    M.aviso(papel + ' ' + nome + ' cadastrado. Continue a conciliação.'); } /* CBC:1543-1547 */

  /* «Quem é esta contraparte?» só com o cadastro do outro tipo (CBC:1113-1155): uma opção, «Criar fornecedor a partir do cadastro de cliente», e o botão troca de texto ao escolher */
  var J = null;
  function janela() { var c = O().CP[J.k], p = J.k.split('|'), o = c.outro, forn = c.papel === 'Fornecedor', nomeOp = forn ? 'Criar fornecedor a partir do cadastro de cliente' : 'Criar cliente a partir do cadastro de fornecedor',
      det = forn ? 'O cliente ' + o.nome + ' tem o mesmo documento. O cadastro de fornecedor abre preenchido com os dados dele.' : 'O fornecedor ' + o.nome + ' tem o mesmo documento. O cadastro de cliente abre preenchido com os dados dele.';
    var html = '<section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="of4d-jt" data-ds="Diálogo" style="max-width:560px;width:100%"><h2 class="ds-dialogo-tt" id="of4d-jt">Quem é esta contraparte?</h2>' +
      '<div style="display:flex;gap:var(--md-sys-space-12);align-items:baseline;padding:var(--md-sys-space-8) var(--md-sys-space-12);background:var(--fundo-superficie);border-radius:var(--md-sys-shape-corner-small)"><b>' + esc(p[0]) + '</b><span style="flex:1">' + esc(p[1]) + '</span><b>' + esc(J.v) + '</b></div>' +
      '<p class="ds-dialogo-tx" id="of4d-ji">' + esc('Este ' + c.tp + ' está no cadastro de ' + o.papel.toLowerCase() + ', mas não como ' + c.papel.toLowerCase() + '.') + '</p>' +
      '<div role="radiogroup" aria-labelledby="of4d-ji"><label style="display:flex;gap:var(--md-sys-space-8);align-items:flex-start;padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);cursor:pointer">' +
      '<input type="radio" name="of4d-op" value="copiar"' + (J.op ? ' checked' : '') + ' style="accent-color:var(--acao-primaria);margin-top:var(--md-sys-space-2)"><span><b>' + esc(nomeOp) + '</b><span style="display:block;' + LEG + '">' + esc(det) + '</span></span></label></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-of4d-jx="">Cancelar</button><button type="button" class="cr-b1" data-of4d-usar=""' + (J.op ? '' : ' aria-disabled="true"') + '>' + (J.op ? (forn ? 'Criar fornecedor' : 'Criar cliente') : 'Usar este cadastro') + '</button></footer></section>';
    var v = $('.ds-dialogo-veu[data-of4d-j]'); if (v) v.innerHTML = html; else { document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of4d-j="">' + html + '</div>'); var r = $('.ds-dialogo-veu[data-of4d-j] input[type=radio]'); if (r) r.focus(); } }
  function fechaJ(foco) { var v = $('.ds-dialogo-veu[data-of4d-j]'); if (v) v.remove(); if (foco !== false && J && J.de && J.de.isConnected) J.de.focus(); J = null; }

  /* o cadastro automático (CAC), uma vez por abertura da lista: só com a opção ligada; só CNPJ «Sem cadastro» sem cadastro do outro tipo; só com a consulta achando o nome */
  var rodou = false;
  function automatico() { var o = O(), e = M.of3c && M.of3c.empresa(); if (rodou || !o || !o.ex('of-contraparte') || !e || !e.contrapartes) return; var x = X(); if (!x || x.conta() !== o.BB) return; rodou = true;
    var nomes = [], n = 0; Object.keys(o.CP).forEach(function (k) { var c = o.CP[k], d = RECEITA[c.doc]; if (n >= 10 || c.sit !== 'nenhum' || c.tp !== 'CNPJ' || c.outro) return; n++; if (!d) return;
      if (grava(k, c.papel, d.Nome, d) && nomes.indexOf(d.Nome) < 0) nomes.push(d.Nome); });
    if (nomes.length) { x.desenha(); M.aviso('Cadastrados pela conciliação e sugeridos nos lançamentos: ' + nomes.join(', ') + '.'); } }

  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#conteudo [data-of4d-cad]'))) { e.preventDefault(); e.stopImmediatePropagation(); abre(b.getAttribute('data-of4d-cad'), null, b); return; }
    if ((b = t.closest('#conteudo [data-of4d-esc]'))) { e.preventDefault(); e.stopImmediatePropagation(); var l = b.closest('.fin-cl'); J = { k: b.getAttribute('data-of4d-esc'), op: '', de: b, v: ((l && l.querySelector('.fin-cl-v')) || {}).textContent || '' }; J.v = J.v.trim(); janela(); return; }
    if (t.closest('.ds-dialogo-veu[data-of4d-j]')) { if (t.matches('.ds-dialogo-veu[data-of4d-j]') || t.closest('[data-of4d-jx]')) { e.preventDefault(); fechaJ(); return; }
      if ((b = t.closest('[data-of4d-usar]'))) { e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') return; var k = J.k, de = J.de, o = O().CP[k].outro; fechaJ(false); abre(k, { nome: o.nome, papel: o.papel }, de); } return; }
    if (!t.closest('#cr-aba[data-of4d]') && !t.matches('#cr-fundo[data-of4d-x]')) return;
    if (t.closest('[data-of4d-x]')) { e.preventDefault(); fecha(); return; }
    if (t.closest('[data-of4d-ok]')) { e.preventDefault(); salva(); return; }
    if ((b = t.closest('[data-of4d-end]'))) { e.preventDefault(); var c = $('#of4d-endc'), ab = c.hidden; c.hidden = !ab; c.style.display = ab ? 'flex' : 'none'; b.setAttribute('aria-expanded', ab ? 'true' : 'false'); } }, true);
  window.addEventListener('change', function (e) { var i = e.target; if (i && i.name === 'of4d-op' && J) { J.op = i.value; janela(); var r = $('.ds-dialogo-veu[data-of4d-j] input[type=radio]'); if (r) r.focus(); } }, true);
  window.addEventListener('input', function (e) { var i = e.target; if (i && i.id && /^of4d-(Logradouro|Numero|Cidade|Estado)$/.test(i.id)) { var r = $('[data-of4d-res]'); if (r) r.textContent = resumo(); }
    if (i && i.id === 'of4d-Nome' && i.value.trim()) { var w = $('[data-of4d-c="Nome"]'); if (w) w.classList.remove('err'); i.removeAttribute('aria-invalid'); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if ($('.ds-dialogo-veu[data-of4d-j]')) { e.stopImmediatePropagation(); fechaJ(); } else if ($('#cr-aba[data-of4d]')) { e.stopImmediatePropagation(); fecha(); } }, true);
  var olha = false;
  function vez() { if ((A.E().tela || {}).id !== 'conciliacao') return; semeia(); automatico(); }
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; vez(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  M.of4d = { pinta: vez, abre: abre };
  vez();
})();
