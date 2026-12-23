/* Página da fatura · o que ela ganhou da página da Fatura da produção (LOTE 2 da conferência de tela; PM do Financeiro, 10/12/2026). Carregado quando a página de uma
   fatura abre (D-105 item 2), pela ponte MOTOR_EXT.nfatApi (13-aberto-fatura.js). Aqui: os «Valores da fatura» (Faturas/Valores.cshtml), «Baixar todos os documentos em
   aberto» (FormaDePagamento.cshtml:131-152), «Adicionar Nota Fiscal de Serviço» e «de Produto» (SecaoNotasFiscais.cshtml:62-151), «Emitir recibo de pagamento»
   (FormaDePagamento.cshtml:382-398) e o «Editar» com as travas da produção. Os itens das faturas do exemplo moram aqui (VAL), fora do dados.json. Regras em faturas.feature */
(function () {
  /* dado de exemplo, coerente com o valor, a origem e o bloco «Serviços na fatura» de cada fatura: o = origem dos itens (contrato, tarefa = OS,
     fatura = incluído na fatura); it = [nome, tipo, quantidade, valor unitário, desconto em %, serviço do catálogo, que dá o código fiscal na NFS-e]; cu = [custo adicional, valor]; dg = desconto da fatura em R$; obs = observação e rod = rodapé, que o cliente vê na fatura; em = data de emissão; vp = vencimento das parcelas já pagas (o card só diz «Paga em»); fp = forma de pagamento, quando a parcela não diz;
     pc = [forma, vencimento] das parcelas da fatura que não tem conta a receber no dado (F-1180, F-1181, F-1190); por = quem criou e cc = centro de custo
     (os mesmos do filtro da lista, telas/filtros.json › faturas: «Criado por» e «Centro de custo») */
  var VAL = window.FAT_VAL = { /* também lido pela página que o cliente abre pelo link (fatura-cliente.html) */
    'F-1176': { por: 'Valmir Dias', cc: 'Operação · Equipe Norte', cat: 'Contrato de manutenção', em: '20/08/2026', fp: '' /* 14/12: a fatura «Sem cobrança» do exemplo ainda não tem forma (D-113) */, o: 'contrato', it: [['PMOC · manutenção preventiva dos chillers (agosto)', 'Serviço', 1, 8900, 0, 's8']] },
    'F-1178': { por: 'Valmir Dias', cc: 'Operação · Equipe Norte', em: '05/10/2026', o: 'contrato', it: [['Instalação de ar-condicionado cassete · entrada 50%', 'Serviço', 3, 4200, 0, 's4'], ['Dreno flexível (m)', 'Produto', 100, 20, 0]] },
    'F-1190': { por: 'Valmir Dias', cc: 'Operação · Equipe Norte', cat: 'Receita de serviços', ec: 'Av. Beira-Mar Norte, 1200, sala 3 · Centro · Florianópolis/SC · CEP 88015-700' /* D-142, item 5: a cobrança vai a outro endereço que o do cliente */, em: '08/10/2026', pc: [['Boleto · ainda não gerado', '18/10/2026']], o: 'tarefa', it: [['Motor do ventilador · cassete', 'Produto', 1, 980, 0], ['Troca do motor · mão de obra', 'Serviço', 1, 440, 0, 's2']], cu: [['Taxa de deslocamento', 60]], obs: 'Troca feita em 02/10. Garantia de 90 dias para a mão de obra.', rod: 'Dúvidas sobre esta fatura: financeiro@frescor.exemplo.com · (48) 3222-4100' },
    'F-1180': { por: 'Marina Kloss', cc: 'Operação · Equipe Sul', em: '03/10/2026', pc: [['Boleto · ainda não gerado', '13/10/2026']], o: 'tarefa', it: [['OS 9906 · Preventiva lojas 1 a 6', 'Serviço', 1, 4900, 0, 's2'], ['OS 9907 · Corretiva split', 'Serviço', 1, 380, 0, 's2'], ['OS 9908 · Troca de capacitor', 'Serviço', 1, 290, 0, 's5']] },
    'F-1181': { por: 'Valmir Dias', cc: 'Sem centro de custo', em: '08/10/2026', pc: [['Pix · ainda não gerado', '18/10/2026']], o: 'tarefa', it: [['Capacitor 45 µF', 'Produto', 1, 39.9, 0], ['Troca de capacitor', 'Serviço', 1, 50, 0, 's5']] },
    'F-1172': { por: 'Marina Kloss', cc: 'Operação · Equipe Norte', em: '24/09/2026', vp: { cx13: '01/10/2026' }, o: 'fatura', it: [['Filtro G4 · 592 x 592 mm', 'Produto', 12, 47.5, 0]], dg: 30 },
    /* D-132 (19/12/2026): as faturas «Sem cobrança» que vêm da OS finalizada (NV-9) não tinham página: o item é o valor da OS */
    'AF-9927': { por: 'Valmir Dias', em: '08/10/2026', o: 'tarefa', it: [['Corretiva split da recepção · vazamento', 'Serviço', 1, 280, 0]] },
    'AF-9925': { por: 'Valmir Dias', em: '', o: 'tarefa', it: [['Corretiva cassete da cozinha · dreno entupido', 'Serviço', 1, 380, 0]] },
    /* D-133 (20/12/2026, conferência do par): a fatura em aberto FO-10 («2 serviços a juntar», parcela 1/1 de R$ 1.250,00 em 31/12/2026, dados.json) ganha os itens e a forma */
    'FO-10': { por: 'Valmir Dias', em: '', pc: [['Boleto · ainda não gerado', '31/12/2026']], o: 'tarefa', it: [['Higienização de split · bloco A', 'Serviço', 2, 350, 0, 's1'], ['Troca de filtro da casa de máquinas', 'Serviço', 1, 550, 0, 's2']] },
    'F-1170': { por: 'Valmir Dias', cc: 'Operação · Equipe Sul', em: '17/09/2026', vp: { cx8: '07/10/2026' }, o: 'tarefa', it: [['Higienização de split', 'Serviço', 8, 240, 0, 's1']] }
  };
  var A = window.MOTOR_EXT && window.MOTOR_EXT.nfatApi; if (!A || window.MOTOR_EXT.pfat) return;
  var $ = A.$, esc = A.esc, brl = A.brl;
  function r2(v) { return Math.round((v + Number.EPSILON) * 100) / 100; }
  function num(s) { s = String(s == null ? '' : s).replace(/R\$|\s/g, ''); if (!s) return 0; if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); var v = Number(s); return isFinite(v) ? v : 0; }
  function fat() { var E = A.E(), t = E && E.tela; if (!t || !t.detalhe || t.detalhe.objeto !== 'Fatura' || !t.card) return null; return t.card.d || t.card; }
  function aba() { var b = $('#conteudo [role=tab][aria-selected="true"]'); return b ? b.textContent.trim() : ''; }
  /* as parcelas a receber da fatura (as que citam o código dela, como a aba Cobranças) */
  function parcelas(d) { var D = A.D(), re = new RegExp('(^|[^\\w-])' + String(d.id).replace(/-/g, '\\-') + '(?![\\w-])');
    return (((D.financeiro || {}).contas) || []).filter(function (c) { return c.lado === 'receber' && re.test(JSON.stringify(c)); }); }
  function valorDe(c) { var m = (c.cels || []).filter(function (x) { return x.tipo === 'moeda'; })[0]; return m ? num(m.v) : 0; }
  /* paga: a situação diz, ou o card traz a data do recebimento («Paga em», «Recebido em»; ex.: cx8, na situação «Em dia» da cópia da v142) */
  function paga(c) { return /^(Paga|Recebida)$/.test(c.st || '') || (c.cels || []).some(function (x) { return /^(Paga em|Recebido em)$/.test(x.r); }); }

  /* Resumo › Valores da fatura */
  function valores(d) { var V = VAL[d.id], col = $('#conteudo .det-col'); if (!V || !col || col.querySelector('[data-pfat-val]')) return;
    var LI = window.MOTOR_EXT.itens; if (!LI) return;
    var it = V.it.map(function (x) { return { nome: x[0], tipo: x[1], q: x[2], u: x[3], d: x[4], dt: x[6], origem: V.o }; }), cu = V.cu || [], dg = V.dg || 0;
    var sub = r2(rateio(V).reduce(function (s, r) { return s + r.l; }, 0) + cu.reduce(function (s, x) { return s + x[1]; }, 0)), tot = r2(sub - dg);
    var L = parcelas(d), rec = r2(L.filter(paga).reduce(function (s, c) { return s + valorDe(c); }, 0)), resta = r2(Math.max(0, tot - rec));
    var lin = function (r, v, cls) { return '<div style="display:contents"' + (cls ? ' class="' + cls + '"' : '') + '><dt>' + r + '</dt><dd>' + v + '</dd></div>'; };
    var h = '<section class="det-bl" data-pfat-val=""><div class="det-blcab"><h3>Valores da fatura</h3></div><div class="pfat-li">' +
      LI.ler({ objeto: 'fatura', itens: it, semTitulo: true, semRodape: true }) + '</div>' +
      '<div class="det-blcab"><h3>Custos adicionais <span class="det-n">Não será lançado em nota fiscal</span></h3></div>' +
      (cu.length ? '<table class="ds-anx" aria-label="Custos adicionais"><thead><tr><th scope="col">Custo Adicional</th><th scope="col" class="ds-anx-n">Valor (R$)</th></tr></thead><tbody>' +
        cu.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td class="ds-anx-n">' + esc(brl(x[1]).replace('R$', '').trim()) + '</td></tr>'; }).join('') + '</tbody></table>'
        : '<p class="det-vz">Nenhum Custo Adicional selecionado</p>') +
      '<div class="li-rod"><dl>' + lin('Subtotal', brl(sub)) + lin('Desconto', dg ? '− ' + brl(dg) : brl(0)) + lin('Total da fatura', brl(tot), 'li-final') +
      lin('Valor restante' + A.tri({ titulo: 'Valor restante', texto: 'Valor total da fatura menos o que já foi recebido e o ISS retido das parcelas recebidas.' }, 'o valor restante'), brl(resta)) + '</dl></div></section>';
    var cad = [].filter.call(col.querySelectorAll('.det-bl'), function (s) { var t = s.querySelector('h3'); return t && /^(Cadastro|Dados) da fatura/.test(t.textContent.trim()); })[0];
    if (cad) cad.insertAdjacentHTML('afterend', h); else col.insertAdjacentHTML('beforeend', h); }

  /* Cobranças › Baixar todos os documentos em aberto: com a forma Boleto e algum documento criado; liga quando toda parcela em aberto tem documento */
  function baixar(d) { var cab = $('#conteudo [data-det-vinc="Cobranças"] .det-blcab'); if (!cab || cab.querySelector('[data-pfat-baixar]')) return;
    var docs = +d.boletos || (d.temBoleto ? 1 : 0); if (!docs) return; /* com boleto criado, a forma é Boleto */
    var abertas = parcelas(d).filter(function (c) { return !paga(c); }).length, ok = docs >= abertas; if (!abertas) return; /* sem parcela em aberto, não há documento a baixar */
    cab.insertAdjacentHTML('beforeend', '<span style="display:inline-flex;align-items:center"><button type="button" class="det-bt2" data-pfat-baixar=""' + (ok ? '' : ' disabled') + '>Baixar todos os documentos em aberto</button>' +
      (ok ? '' : A.tri({ titulo: 'Baixar todos os documentos em aberto', texto: 'Esta opção é habilitada quando todos os documentos em aberto forem gerados.' }, 'baixar todos os documentos')) + '</span>'); }

  /* Notas fiscais › Adicionar Nota Fiscal de Serviço e de Produto */
  /* D-134 (20/12/2026, faturas.feature «Item sem dado fiscal…»): enquanto um produto da fatura não tiver origem, unidade ou NCM no cadastro, a NF-e não sai: o botão fica
     desligado e o aviso diz quais são, com «Sem dado fiscal · Atualizar tributação» em cada um (13-aberto-fatura.js, fiscFalta). A NFS-e não muda. Produção: faturaNotaFiscalPendencias.js:92-115 */
  function fiscPend(d) { var V = VAL[d.id] || {}, F = window.MOTOR_EXT.fiscFalta; return F ? (V.it || []).filter(function (x) { return x[1] === 'Produto' && F(x[0]); }).map(function (x) { return [x[0], F(x[0])]; }) : []; }
  /* o desconto geral da fatura nas notas, como a produção (AT-3799; auvo.internal 60e105f3b RateioDescontoFatura.cs): a linha é o valor do item com o desconto dele; o geral em R$
     (o % sobre o subtotal) se reparte pelo valor da linha sobre o subtotal (produtos, serviços e custos), cada parte arredondada, e a sobra vai ao último item que entra em nota */
  function rateio(V) { var L = (V.it || []).map(function (x) { var b = r2(x[2] * x[3]), d = +x[4] || 0; return { x: x, b: b, l: r2(x[6] === 'R$' ? Math.max(0, b - d) : b - b * Math.min(d, 100) / 100), p: 0 }; }),
      cu = (V.cu || []).map(function (c) { return +c[1] || 0; }), sub = r2(L.reduce(function (t, r) { return t + r.l; }, 0) + cu.reduce(function (t, c) { return t + c; }, 0)),
      g = V.dgx ? (V.dgx[0] === '%' ? r2(sub * Math.min(+V.dgx[1] || 0, 100) / 100) : +V.dgx[1] || 0) : +V.dg || 0, dg = Math.min(g, sub), F = L.filter(function (r) { return r.x[1] === 'Produto'; }).concat(L.filter(function (r) { return r.x[1] !== 'Produto'; })), s = 0;
    if (dg > 0 && sub > 0) { F.forEach(function (r) { r.p = r2(dg * r.l / sub); s += r.p; }); cu.forEach(function (c) { s += r2(dg * c / sub); }); if (F.length) F[F.length - 1].p = r2(F[F.length - 1].p + dg - s); }
    return L; }
  function notas(d) { var cab = $('#conteudo [data-det-vinc="Notas fiscais"] .det-blcab'); if (!cab || cab.querySelector('[data-pfat-nf]')) return; var pd = fiscPend(d);
    cab.insertAdjacentHTML('beforeend', '<span style="display:inline-flex;gap:var(--md-sys-space-8)"><button type="button" class="det-bt2" data-pfat-nf="nota-de-servico">Adicionar Nota Fiscal de Serviço</button>' +
      '<button type="button" class="det-bt2" data-pfat-nf="nota-fiscal"' + (pd.length ? ' aria-disabled="true" aria-describedby="pfat-fisc"' : '') + '>Adicionar Nota Fiscal de Produto</button></span>');
    if (pd.length) cab.insertAdjacentHTML('afterend', '<div class="fat-aviso" role="status" id="pfat-fisc" data-pfat-fisc=""><b>Atualize a tributação dos produtos destacados para emitir a nota fiscal de produto.</b><ul style="margin:var(--md-sys-space-4) 0 0;padding-left:var(--md-sys-space-16)">' +
      pd.map(function (x) { return '<li>' + esc(x[0]) + x[1] + '</li>'; }).join('') + '</ul></div>'); }

  /* a página da parcela paga de uma fatura ganha, no «Mais opções», «Emitir recibo de pagamento»: é o item da linha paga da tabela «Recebimentos» da produção
     (Faturas/FormaDePagamento.cshtml:382-398; o recibo vem de FaturasController.ObtenhaReciboParcelaHTML). A conta a receber avulsa e a parcela de contrato não têm
     (fluxo-de-caixa.feature, «Emitir o recibo da parcela paga»). O protótipo não gera o recibo: avisa, como o da cobrança recorrente (cobranca-recorrente-1.js) */
  function parc() { var t = A.E().tela, d = t && t.detalhe && / a receber$/.test(t.detalhe.objeto) && t.card && t.card.d; return d && paga(d) && /(^|[^\w-])F-\d+/.test(JSON.stringify(d.ab || {})) ? d : null; }
  function recibo() { var m = $('#conteudo .det-menu'), f; if (!m || m.querySelector('[data-pfat-rec]') || !parc()) return; f = m.querySelector('[role=menuitem]');
    var h = '<button type="button" role="menuitem" data-pfat-rec="">Emitir recibo de pagamento</button>'; if (f) f.insertAdjacentHTML('afterend', h); else m.insertAdjacentHTML('afterbegin', h); }
  window.addEventListener('click', function (e) { var t = e.target, b; if (t.closest && t.closest('[data-pfat-rec]')) { e.preventDefault(); e.stopImmediatePropagation(); A.aviso('Gerando arquivo para download'); return; }
    if (!t.closest || !fat()) return;
    if ((b = t.closest('[data-pfat-baixar]'))) { e.preventDefault(); e.stopPropagation(); if (!b.disabled) A.aviso('Gerando arquivo para download'); return; }
    if ((b = t.closest('[data-pfat-nf]'))) { e.preventDefault(); e.stopPropagation(); if (b.getAttribute('aria-disabled') === 'true') { var av = $('#conteudo [data-pfat-fisc]'); if (av) { av.scrollIntoView({ block: 'nearest' }); var f0 = av.querySelector('[data-li-fisc]'); if (f0) f0.focus(); } return; } /* D-134: NF-e recusada com produto sem dado fiscal */ var d = fat(), k = b.getAttribute('data-pfat-nf'), V = VAL[d.id]; Promise.resolve(window.MOTOR_EXT.criarDe(k, { cli: d.cli, vinc: 'Fatura ' + d.id })).then(function () { /* a janela abre depois de ler o criar.json */
      /* a nota já vem com os itens da fatura: a de serviço, com os serviços (faturaNotaFiscalServico.js:49 e :728, ObterServicosDaFatura); a de produto, com os produtos
         (faturaNotaFiscalProdutoTableControl.js:230, popularComProdutosDaFatura); dá para tirar e incluir outros */
      /* D-152 (lista fechada, item 3): a NFS-e e a NF-e levam o desconto geral da fatura rateado (rateio abaixo), somado ao do item; antes só a NF-e, e sem o tipo */
      var R = rateio(V || {}); A.CR.itens = R.filter(function (r) { return (r.x[1] === 'Serviço') === (k === 'nota-de-servico'); }).map(function (r) { var x = r.x; return { nome: x[0], tipo: x[1], q: x[2], u: x[3], d: r2(r.b - r.l + r.p), ref: x[5], origem: 'fatura' }; });
      if (A.CR.itens.length) A.crDesenha();
      /* o cliente da fatura entra como escolhido: os dados do tomador vêm do cadastro dele (como o «Novo ticket» da página do cliente); o que veio da fatura não conta como mudança */
      setTimeout(function () { var i = $('#cr-aba [data-cr-v="Cliente"]'); if (i && i.value) ['input', 'change'].forEach(function (k2) { i.dispatchEvent(new Event(k2, { bubbles: true })); }); A.CR.ini = A.retrato(); }, 0); }); } }, true);
  /* D-152 (21/12, achado 2; faturas.feature «Emitir nota da página da fatura abre a nota completa»): o «Mais opções › Emitir nota» faz o caminho da aba Notas fiscais (o «Adicionar Nota Fiscal» de serviço ou de produto, já preenchido; Faturas/SecaoNotasFiscais.cshtml:62-151; a trava D-134 vale); antes abria uma janela fixa de outra fatura. */
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#conteudo .det-menu [data-det-msg="Emitir nota"]'), d = b && fat(); if (!d) return; e.preventDefault(); e.stopImmediatePropagation();
    var it = (VAL[d.id] || {}).it || [], sv = it.some(function (x) { return x[1] !== 'Produto'; }), pr = it.some(function (x) { return x[1] === 'Produto'; }), k = sv && pr ? '' : pr ? 'nota-fiscal' : 'nota-de-servico', n = 0;
    var bm = $('#conteudo [data-det-mais][aria-expanded="true"]'); if (bm) bm.click();
    var tb = [].filter.call(document.querySelectorAll('#conteudo [role=tab]'), function (x) { return x.textContent.trim().indexOf('Notas fiscais') === 0; })[0]; if (tb && tb.getAttribute('aria-selected') !== 'true') tb.click();
    (function vai() { var x = k && $('#conteudo [data-pfat-nf="' + k + '"]'); if (x) { x.click(); return; } if (k && ++n < 60) { setTimeout(vai, 50); return; } x = $('#conteudo [data-pfat-nf]'); if (x) x.focus(); })(); }, true);

  /* ----- Editar a fatura pela página (LOTE 2, item 13; faturas.feature «Travas da edição da fatura com recebimento ou com boleto e Pix criado»): o «Editar» do «Mais opções» (05-acoes-fluxo › editarPag) abre a Nova fatura no modo edição, com o que a fatura tem. Travas com parcela recebida ou documento criado: Valores.cshtml:10-13, :28-30, :75-106; FormaDePagamento.cshtml:8-12, :55-60, :89-93, :189-208; SecaoLateral.cshtml:48, :98-101, :127-130, :156-159; BotoesAcao.cshtml:11-15; FaturaContaReceberDTO.cs:156-177; faturaDetalhe.js:713-728, :983-1000. */
  var ED = null, FORMAS = ['Boleto', 'Pix', 'Cartão', 'Transferência', 'Dinheiro'], TX_REC = 'Não é possível editar os itens da fatura pois algum dos seus recebimentos já foi pago ou parcialmente pago.',
    TX_DOC = 'Não é possível editar os itens da fatura pois algum dos seus recebimentos possuem documento cobrança associado.', TX_DCC = 'Documento de cobrança criado.';
  function isoDe(br) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(br || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function isoD(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hoje() { var h = A.D().HOJE; return /^\d{4}-\d\d-\d\d$/.test(h || '') ? new Date(h + 'T12:00:00') : new Date(); }
  /* o vencimento da parcela: do exemplo (vp, a parcela paga) ou do card («Vence em 1 dia», «Vence em 17/11», «Venceu há 39 dias») */
  function vencIso(c, V) { var x = (c.cels || [])[0] || {}, v = String(x.v || ''), n = /(\d+)\s*dia/.exec(v), dm = /^(\d\d)\/(\d\d)(?:\/(\d{4}))?$/.exec(v), d = hoje(); /* D-152 (22/12): também «dd/mm/aaaa», o da conta criada no protótipo (ctaNova › stPor); antes caía em hoje */
    if (V.vp && V.vp[c.id]) return isoDe(V.vp[c.id]); if (c._venc) return c._venc; /* D-152: recebida, a conta diz «Recebido em hoje»; o vencimento fica o de antes */ if (dm) return (c._venc = (dm[3] || d.getFullYear()) + '-' + dm[2] + '-' + dm[1]);
    if (n) d.setDate(d.getDate() + (/^Venc(eu|ida)/.test(x.r || '') ? -1 : 1) * +n[1]); return paga(c) ? isoD(d) : (c._venc = isoD(d)); }
  function fpTx(c) { return String(((c.ab && c.ab.secoes) || []).filter(function (x) { return x[0] === 'Forma de pagamento'; }).map(function (x) { return x[2]; })[0] || ''); }
  function forma(t) { return FORMAS.filter(function (f) { return String(t).indexOf(f) === 0; })[0] || ''; }
  /* documento de cobrança criado: o boleto com número ou o Pix já gerado */
  function docCriado(t) { return /^Boleto nº/.test(t) || (/^Pix/.test(t) && !/não gerado|sem pix/i.test(t) && String(t).trim() !== 'Pix'); } /* D-152 (22/12): só «Pix» é a forma escolhida, sem o Pix gerado (a Nova fatura e o Editar gravam assim); travava o Editar da fatura recém-criada com Pix */
  /* D-134 (20/12/2026): a situação da parcela no bloco «Cobrança» são os quatro status do A receber (contas.js, sit): Aguardando recebimento, Recebimento em atraso, Recebido e Recebido parcialmente */
  function sitR(c, rc) { var S = window.MOTOR_EXT.ctas && window.MOTOR_EXT.ctas.sit; return S ? S(c) : rc ? 'Recebido' : +c.recebido > 0 ? 'Recebido parcialmente' : /^Vencida$/.test(c.st || '') ? 'Recebimento em atraso' : 'Aguardando recebimento'; }
  function valorFat(d) { return num(((d.cels || []).filter(function (x) { return x.tipo === 'moeda'; })[0] || {}).v) || (d.parcelas || []).reduce(function (s, x) { return s + num(x.v); }, 0); } /* D-133: a fatura em aberto (FO-10) não tem valor no card; vem das parcelas */
  /* as parcelas da fatura, na ordem, e as travas: recebida (o motivo é a situação), com documento, ou da conta do AuvoPay ou do PJBank (CTA-032; o motivo é o documento) */
  function estado(d) { var V = VAL[d.id] || {}, L = /Sem cobrança/i.test(d.st || '') ? [] : parcelas(d), /* D-133 (20/12/2026): a situação do cartão manda; a conta do contrato que cita a F-1176 não é cobrança dela */ o = function (c) { var m = /parcela (\d+)\//.exec(c.titulo || ''); return m ? +m[1] : 0; };
    L.sort(function (a, b) { return o(a) - o(b); });
    var p = L.map(function (c) { var t = fpTx(c), pg = paga(c), rec = pg || +c.recebido > 0 /* D-159, B4: em parte também trava (FaturaContaReceberDTO.cs:156-177) */, doc = !rec && docCriado(t), ap = /^Conta digital$|pjbank/i.test(c.contaBancaria || '');
      return { v: valorDe(c), venc: vencIso(c, V), forma: forma(t) || V.fp || '', rec: rec, doc: doc, mot: pg ? 'Recebida' : rec ? 'Recebida em parte' : doc || ap ? TX_DCC : '' }; });
    if (!p.length && V.pc) p = V.pc.map(function (x) { var dc = docCriado(x[0]); return { v: r2(valorFat(d) / V.pc.length), venc: isoDe(x[1]), obs: x[2] || '', forma: forma(x[0]), rec: false, doc: dc, mot: dc ? TX_DCC : '' }; });
    var rec = p.some(function (x) { return x.rec; }), doc = p.some(function (x) { return x.doc; });
    return { p: p, rec: rec, doc: doc, trava: rec || doc, pode: !p.length || p.some(function (x) { return !x.mot; }) }; }
  /* o «Editar» fica desabilitado quando nenhuma parcela da fatura se edita (BotoesAcao.cshtml:11-13; sem dica, como a produção) */
  function edMenu(d) { var b = [].filter.call(document.querySelectorAll('#conteudo .det-menu [role=menuitem]'), function (x) { return x.textContent.trim() === 'Editar'; })[0];
    if (b && !b.disabled && !estado(d).pode) { var f = document.activeElement === b; b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.remove('dest');
      /* a cara do item desabilitado do menu do Financeiro (financeiro.css, .fq-mn .mt-menu), sem o destaque de ação principal; o foco passa ao item seguinte */
      if (!$('#pfm-css')) document.head.insertAdjacentHTML('beforeend', '<style id="pfm-css">.det-menu [role=menuitem][aria-disabled="true"] { color: var(--texto-desativado); cursor: default; background: none; }</style>');
      if (f) { var n = b.parentNode.querySelector('[role=menuitem]:not([aria-disabled="true"])'); if (n) n.focus(); } } }
  window.MOTOR_EXT.editarPag = (function (ant) { return function (b) { var d = fat(); if (!d) return ant ? ant(b) : false; if (b.getAttribute('aria-disabled') === 'true') return true;
    var V = VAL[d.id] || {}, S = estado(d), dest = (d.destinatarios || []).map(function (x) { return x.email; }).join('; ');
    /* sem recebimento nem documento, nada da tabela trava (FormaDePagamento.cshtml:192); com recebimento, cada parcela travada, com o motivo; com documento e sem recebimento,
       todas as parcelas e o número delas */
    ED = { id: d.id, st: d.st, S: S, lk: S.trava ? S.p.map(function (x) { return x.mot; }) : [], todas: S.doc && !S.rec, ab: 1 /* abrindo: a janela ainda carrega (CR.j) e o «Mais opções» fecha antes; o observador abaixo não apaga a edição nesse meio-tempo */ };
    /* os vínculos que a página mostra (o orçamento de origem, o contrato) vão para a janela, como na «Editar OS»; «Criado por» é quem criou a fatura (por; sem ele, quem usa o protótipo, como a Nova fatura) */
    var vbl = blH('Vínculos'), vin = [].map.call(vbl ? vbl.querySelectorAll('.det-cs > .det-cv, .det-vinc > li') : [], function /* D-130, defeito 1: só o bloco «Vínculos» (antes entravam as frases das «Últimas atividades») */ (x) { return x.textContent.split(':').slice(1).join(':').trim(); }).filter(Boolean), us = A.menu();
    /* 11/12 (volta da FIN-JUNTA-2, #1210-ds-codigo-18 (3)): o «Mais opções» fecha antes de a janela abrir, como nos outros itens do menu (o motor faz DET.mais = false; aqui, pelo próprio botão) */
    var bm = $('#conteudo [data-det-mais][aria-expanded="true"]'); if (bm) bm.click();
    /* D-142, item 5 (20/12/2026; faturaDetalhe da produção abre a edição com tudo o que a fatura tem): a Nota interna, a Categoria e os endereços da fatura vão para a janela; antes, a Nota interna e a Categoria abriam em branco e os endereços vinham do cadastro do cliente */
    var dd0 = $('#conteudo [data-pfat-dados]'), ni0 = dd0 ? dd0.getAttribute('data-pfat-ni') || '' : '', en = ends(d);
    window.MOTOR_EXT.editarDaPagina({ 'Cliente': d.cli, 'CPF/CNPJ': d.cliDoc, 'Destinatários da cobrança': dest, 'Assunto': String(d.titulo || '').replace(/^F-\d+ · /, ''), 'Valor': A.brl(r2(valorFat(d) - (V.cu || []).reduce(function (a, x) { return a + x[1]; }, 0))) /* sem os custos adicionais, que somam à parte (fvTotalCr) */, 'Data de emissão': isoDe(V.em), 'Observação': V.obs, 'Rodapé': V.rod,
      'Centro de custo': V.cc, 'Categoria': V.cat, 'Nota interna': ni0 === 'Sem observação' ? '' : ni0, 'Endereço de serviço': en.es, 'Endereço de cobrança': en.ec, 'E-mail de cobrança automático': d.regraEmail || (window.MOTOR_EXT.fneOps ? window.MOTOR_EXT.fneOps('email')[0] : ''), 'Envio da nota fiscal': d.regraNota || (window.MOTOR_EXT.fneOps ? window.MOTOR_EXT.fneOps('nota')[0] : ''), 'Responsável': V.resp || '', 'Criado por': V.por || String((us && us.usuario && us.usuario.rotulo) || '').split(',')[0].trim() }, null, vin, edAtiv()); /* D-133: a aba Atividades da Editar lê as da página */
    var k = 0; (function espera() { var CR = A.CR; if (CR.ed && CR.ab === 'fatura' && $('#cr-aba') && CR.cob && CR.cob.s === CR.sanf) { if (ED) ED.ab = 0; edPreenche(V); return; } if (++k < 80) setTimeout(espera, 50); else if (ED) ED.ab = 0; })(); return true; }; })(window.MOTOR_EXT.editarPag);
  /* D-142, item 5 (20/12/2026): os endereços da fatura (os gravados nela; sem eles, os do cliente) */
  function ends(d) { var V = VAL[d.id] || {}, c = (A.cli(d.cli || '') || {}).end || ''; return { es: V.es || c, ec: V.ec || V.es || c }; }
  function edAtiv() { var at = blH('Últimas atividades'), cs = at && at.querySelector('.det-cs'), L = []; if (!cs) return L; [].forEach.call(cs.querySelectorAll('.det-cv'), function (v) { var r = v.nextElementSibling; L.push({ t: v.textContent.trim(), quem: r && r.classList.contains('det-cr') ? r.textContent.trim() : '' }); }); return L; }
  function edPreenche(V) { var CR = A.CR, Q = window.MOTOR_EXT.cobP, S = ED.S;
    CR.itens = (V.it || []).map(function (x) { return { nome: x[0], tipo: x[1], q: x[2], u: x[3], d: x[4], ref: x[5], dt: x[6], origem: V.o }; });
    CR.custos = (V.cu || []).map(function (x) { return { nome: x[0], v: x[1] }; }); if (V.dg) CR.dg = V.dgx ? { tipo: V.dgx[0], v: V.dgx[1] } : { tipo: 'R$', v: V.dg }; if (!CR.val['Criado por'] && V.por) CR.val['Criado por'] = V.por; /* D-130: «criada por» vai para a linha do título (a coluna lateral saiu) */
    var AX = (window.MOTOR_EXT.anxPor || {})['detalhe/fatura/' + ED.id] || []; CR.anex = AX.map(function (x) { return x.nome; }); CR.anexT = {}; AX.forEach(function (x) { if (x.tam) CR.anexT[x.nome] = x.tam; }); /* D-152: o Editar abre com os anexos da aba Anexos da página */
    if (CR.cob) CR.cob.semCob = !S.p.length && /Sem cobrança/i.test(ED.st || ''); /* D-133: sem cobrança, a aba abre sem parcela e não trava o Salvar */
    A.crDesenha(); var K = CR.cob, P = K.P, F = S.p.map(function (x) { return x.forma; }), mult = F.some(function (f) { return f !== F[0]; });
    if (S.p.length) { P.mult = mult; K.f = mult ? '' : F[0]; K.venc = S.p[0].venc; Q.monta(P, A.total(), S.p.length, K.venc);
      S.p.forEach(function (x, i) { P.l[i].v = x.v; P.l[i].venc = x.venc; P.l[i].obs = x.obs || ''; if (mult) P.l[i].forma = x.forma; }); P.tot = Math.round(A.total() * 100); P.mex = false; }
    if (!S.p.length && V.vn && K) K.venc = isoDe(V.vn); /* D-152: o vencimento da fatura sem cobrança, gravado no Salvar */
    window.MOTOR_EXT.cobCr(); edTrava(); setTimeout(function () { ED.snap = edSnap(); CR.ini = A.retrato(); }, 0); }
  function edSnap() { var K = A.CR.cob; return K ? JSON.stringify({ n: K.P.n, l: K.P.l, f: K.f, m: K.P.mult, v: K.venc, lk: ED.lk }) : ''; }
  function edVolta(s) { var K = A.CR.cob, o = JSON.parse(s); K.P.n = o.n; K.P.l = o.l; K.f = o.f; K.P.mult = o.m; K.venc = o.v; ED.lk = o.lk; window.MOTOR_EXT.cobCr(); }
  /* as travas na janela: aplicadas a cada desenho dela (o observador abaixo); só mexem no que ainda não está travado */
  function so(el, sim) { if (el && sim && !el.disabled) { el.disabled = true; el.setAttribute('aria-disabled', 'true'); } }
  function edTrava() { var CR = A.CR; if (!ED || !CR.ed || CR.ab !== 'fatura') return; var S = ED.S, ab = $('#cr-aba'); if (!ab) return;
    /* o campo travado com a cara do campo desabilitado do DS (ds-campos.css, .ds-campo-un com o campo desabilitado), que a janela não tinha */
    if (!$('#pfe-css')) document.head.insertAdjacentHTML('beforeend', '<style id="pfe-css">#cr-aba .cr-c :is(input, select, textarea):disabled { background: var(--fundo-sutil); color: var(--texto-desativado); cursor: default; }</style>');
    so(ab.querySelector('[data-cr-v="Cliente"]'), S.trava); var cp = ab.querySelector('[data-cr-v="CPF/CNPJ"]'); so(cp, S.trava || !!(cp && cp.value)); /* o CPF/CNPJ do cliente que já tem um não se troca (como a Nova fatura) */ so(ab.querySelector('[data-cr-v="Valor"]'), S.trava); so(ab.querySelector('[data-cr-v="Desconto"]'), S.trava);
    so(ab.querySelector('[data-cr-v="Data de emissão"]'), S.rec);
    var st = ab.querySelector('[data-cr-v="Situação"]'); if (st && st.tagName === 'OUTPUT') { if (st.textContent !== (ED.st || '')) st.textContent = ED.st || ''; } /* D-111 (item 12 de a-definir-FIN-2): a Situação é só leitura também na Nova fatura; só se escreve quando muda, senão o observador abaixo volta a chamar sem fim */ else if (st && !st.disabled) { st.innerHTML = '<option>' + esc(ED.st || '') + '</option>'; so(st, true); }
    var nf = ab.querySelector('[data-cr-sanf="Nota fiscal"]'); if (nf && !nf.hidden) nf.hidden = true; /* D-111 (item 2 de a-definir-MURAL-1208): a edição da fatura não emite nota nem tem campo fiscal (faturaDetalhe.js:309, :341, :1985); a nota se vê na página e se emite por «Emitir nota». Na Nova fatura e na Faturar a seção fica (D-22) */
    var li = ab.querySelector('[data-li-alvo]'); if (li && S.trava && !li.hasAttribute('data-pfe')) { li.setAttribute('data-pfe', ''); A.CR.li = null;
      li.innerHTML = '<p class="fat-aviso" role="status">' + (S.rec ? TX_REC : TX_DOC) + '</p>' + window.MOTOR_EXT.itens.ler({ objeto: 'fatura', itens: CR.itens, descontoGeral: CR.dg, custos: (CR.custos || []).reduce(function (t, c) { return t + (+c.v || 0); }, 0) }); }
    var cu = ab.querySelector('[data-cr-sanf="Custos adicionais"]'); if (cu && S.trava) [].forEach.call(cu.querySelectorAll('input, select, button'), function (x) { if (x.parentNode !== cu) so(x, true); }); /* o botão que abre a seção fica */
    var el = ab.querySelector('[data-cob-alvo]'); if (!el || !S.p.length) return;
    so(el.querySelector('#cr-cob-forma'), S.trava); so(el.querySelector('[data-cob-k="mult"]'), S.trava); so(el.querySelector('#cr-cob-np'), ED.todas);
    for (var i = 0, n = A.CR.cob ? A.CR.cob.P.n : 0; i < n; i++) { var m = ED.lk[i], r = el.querySelector('[data-cobp="' + i + '"]'); if (!r || !(m || ED.todas)) continue; [].forEach.call(r.querySelectorAll('input, select'), function (x) { so(x, true); });
      if (m && !r.querySelector('[data-pfe-mot]')) r.querySelector('.cob-parc-n').insertAdjacentHTML('beforeend', '<small class="fat-nota" data-pfe-mot="">' /* D-133: dentro da célula da parcela, para a linha seguir o cabeçalho */ + esc(m) + '</small>'); }
    so(el.querySelector('#cr-cob-venc'), ED.todas || !!ED.lk[0]); }
  new MutationObserver(function () { if (ED && A.CR.ed && A.CR.ab === 'fatura') edTrava(); else if (ED && !A.CR.ab && !ED.ab) ED = null; }).observe(document.body, { childList: true, subtree: true });
  /* D-115, volta 10 da C3 (16/12): o «Salvar» do Editar fatura grava a regra própria; a 1ª opção é a da configuração (fneOps), e escolhê-la volta a seguir as Configurações gerais */
  window.addEventListener('click', function (e) { if (!ED || !A.CR.ed || A.CR.ab !== 'fatura' || !e.target.closest || !e.target.closest('#cr-aba [data-cr-criar]')) return; var d = fat(), X = window.MOTOR_EXT; if (d && d.id !== ED.id) d = null; if (!d || !X.fneOps) return; if (!A.falta().length) edGrava(d);
    /* D-152 (22/12, defeito 3 da sessão condutora): lia o seletor na tela e, salvo de outra aba (a seção escondida), não gravava; agora lê o valor guardado (CR.val), como a Nova fatura (nova-fatura.js) */
    [['E-mail de cobrança automático', 'email', 'regraEmail'], ['Envio da nota fiscal', 'nota', 'regraNota']].forEach(function (r) { var o = X.fneOps(r[1]), sl = $('#cr-aba [data-cr-v="' + r[0] + '"]'), v = A.CR.val[r[0]];
      if (v == null && sl) v = sl.options[sl.selectedIndex] ? sl.options[sl.selectedIndex].text : ''; v = /^\d$/.test(String(v)) ? o[+v] : String(v || ''); if (v == null || (v && o.indexOf(v) < 0)) return; if (!v || v === o[0]) delete d[r[2]]; else d[r[2]] = v; }); setTimeout(function () { if (X.pfat) X.pfat.pinta(); }, 60); }, true);
  /* D-152 (complemento, 21/12): o «Salvar» do Editar fatura grava o que mudou (assunto, data de emissão, categoria, centro de custo, observação, nota interna, rodapé, endereços e,
     sem trava, os itens, os custos e o desconto geral), e a página e o Editar reabrem com o salvo; antes a janela dizia «Salvo às» e nada mudava. Na produção o Salvar da edição
     grava a fatura (FaturasController.cs, faturaDetalhe.js) */
  function edGrava(d) { var CR = A.CR, v = function (k) { return String(CR.val[k] == null ? '' : CR.val[k]).trim(); }, V = VAL[d.id] = VAL[d.id] || {}, as = v('Assunto'), em = v('Data de emissão'), L = (A.D().financeiro || {}).faturas || [];
    V.cat = /^Sem /.test(v('Categoria')) ? '' : v('Categoria'); V.cc = v('Centro de custo'); if (em) V.em = br(em); V.obs = v('Observação'); V.rod = v('Rodapé'); V.ni = v('Nota interna'); V.as = as;
    if (v('Endereço de serviço')) V.es = v('Endereço de serviço'); if (v('Endereço de cobrança')) V.ec = v('Endereço de cobrança');
    /* D-152 (22/12, defeito 3: todo campo de toda aba, salvo de qualquer aba): os destinatários da cobrança, o responsável, o desconto geral no tipo escolhido (% ou R$) e o vencimento da fatura sem cobrança também gravam */
    if (CR.val['Destinatários da cobrança'] != null) { var dv = v('Destinatários da cobrança').split(/[;,]\s*/).filter(Boolean), d0 = d.destinatarios || []; d.destinatarios = dv.map(function (e) { return d0.filter(function (x) { return x.email === e; })[0] || { nome: e, email: e }; }); var db = blH('Destinatários da cobrança'); if (db) db.remove(); }
    if (CR.val['Responsável'] != null) V.resp = v('Responsável');
    var XP = window.MOTOR_EXT.anxPor; if (XP && CR.anex) { var kx = 'detalhe/fatura/' + d.id, LA = XP[kx] || [], hj = new Date(), us = (A.menu() || {}).usuario || {}; XP[kx] = CR.anex.map(function (n, i) { return LA.filter(function (x) { return x.nome === n; })[0] || { id: 'fe' + Date.now() + '-' + i, nome: n, tam: (CR.anexT || {})[n] || 0, em: ('0' + hj.getDate()).slice(-2) + '/' + ('0' + (hj.getMonth() + 1)).slice(-2), por: us.nome || String(us.rotulo || '').split(',')[0].trim() || 'Você' }; }); } /* D-152: os anexos do Editar são os da aba Anexos da página */
    if (CR.cob && !CR.cob.P.l.length && CR.cob.venc && !ED.S.p.length) V.vn = br(CR.cob.venc);
    if (!ED.S.trava && CR.itens) { V.it = CR.itens.map(function (x) { return [x.nome, x.tipo || 'Serviço', +x.q || 1, +x.u || 0, +x.d || 0, x.ref, x.dt]; }); V.cu = (CR.custos || []).map(function (c) { return [c.nome, +c.v || 0]; });
      if (CR.cob && CR.cob.P.l.length && (V.pc || !ED.S.p.length)) V.pc = CR.cob.P.l.map(function (p, i) { return [p.forma || CR.cob.f || ((V.pc || [])[i] || (V.pc || [])[0] || [])[0] || '', br(p.venc), p.obs || '', p.v]; }); V._ed = 1; /* D-152: vencimento e observação da parcela da fatura sem conta; e a forma e as parcelas da fatura que nasceu sem cobrança (a Faturar da OS), senão o 2º Salvar pedia a forma de novo */
      if (V.pc && CR.cob && CR.cob.f) V.fp = CR.cob.f;
      V.dgx = CR.dg && +CR.dg.v ? [CR.dg.tipo, +CR.dg.v] : null; V.dg = CR.dg ? (CR.dg.tipo === '%' ? r2((rateio({ it: V.it }).reduce(function (t, r) { return t + r.l; }, 0) + (V.cu || []).reduce(function (t, c) { return t + c[1]; }, 0)) * Math.min(+CR.dg.v || 0, 100) / 100) : +CR.dg.v || 0) : 0; }
    var nt = d.id + ' · ' + as, o = d.titulo, P = (A.D().detalhe || {}).paginas || {}; /* a página da fatura se acha pelo título (11-detalhe › detPag0): com o assunto novo, ela segue achada */
    if (as && o !== nt) Object.keys(P).forEach(function (k) { var q = k.split('|'); if (q[2] === o) { q[2] = nt; P[q.join('|')] = Object.assign({}, P[k], { cartao: Object.assign({}, P[k].cartao, { titulo: nt }) }); } });
    L.concat([d]).forEach(function (f) { if (f.id !== d.id) return; if (as) f.titulo = nt; if (!ED.S.trava && f.cels && f.cels[2] && f.cels[2].r === 'Valor') f.cels[2].v = A.brl(A.total()); });
    /* D-159, B11: a «Sem cobrança» que ganha a forma e as parcelas no Editar fica como a do «Criar cobrança»: «A enviar», com as parcelas no A receber (antes seguia «Sem cobrança», fora do Fluxo de caixa) */
    if (/^Sem cobrança$/i.test(d.st || '') && V.pc && V.pc[0] && V.pc[0][0]) L.concat([d]).forEach(function (f) { if (f.id !== d.id || !/^Sem cobrança$/i.test(f.st || '')) return; var N = V.pc.length;
      f.forma = V.pc.map(function (p) { return p[0]; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).join(', '); f.parcelas = V.pc.map(function (p, i) { return { n: (i + 1) + '/' + N, venc: p[1], v: A.brl(p[3]), forma: p[0] }; });
      f.boletos = V.pc.filter(function (p) { return /Boleto|Pix/i.test(p[0]); }).length; f.temBoleto = f.boletos > 0; window.MOTOR_EXT.cbAdota(f); window.MOTOR_EXT.detNova(); });
    setTimeout(function () { if (window.MOTOR_EXT.cbx) window.MOTOR_EXT.cbx().desenha(); }, 80); }
  /* o número de parcelas: o estado de antes guardado no «input» (vem antes do «change», que o motor já tratou quando este código roda) */
  window.addEventListener('input', function (e) { if (ED && e.target.id === 'cr-cob-np') ED.snap = edSnap(); }, true);
  window.addEventListener('change', function (e) { if (!ED || e.target.id !== 'cr-cob-np' || !A.CR.cob) return; var K = A.CR.cob, P = K.P, n = +e.target.value || 0, o = JSON.parse(ED.snap || '{}'), n0 = o.n || 0, s0 = ED.snap;
    var tr = ED.S.p.map(function (x, i) { return { x: x, m: (ED.lk || [])[i] }; }).filter(function (y) { return y.m; }), tot = Math.round(A.total() * 100), sT = tr.reduce(function (a, y) { return a + Math.round(y.x.v * 100); }, 0), min = tr.length + (tot - sT > 1 ? 1 : 0);
    /* com parcela travada: no mínimo as travadas, mais uma se houver saldo (faturaDetalhe.js:713-728) */
    if (tr.length && n < min) { edVolta(s0); A.crAviso(tot - sT > 1 ? 'A fatura tem saldo em aberto. Informe ao menos ' + min + ' parcelas.' : 'A quantidade de parcelas não pode ser menor que a quantidade de parcelas já recebidas.'); return; }
    var faz = function () { if (tr.length) { /* as travadas ficam como estão; o saldo se reparte entre as abertas, que vencem a cada 30 dias depois da última */
        var nA = n - tr.length, r = tot - sT, q = nA ? Math.round(r / nA) : 0, l = tr.map(function (y) { return { v: y.x.v, venc: y.x.venc, forma: y.x.forma, alto: false }; }), u = new Date((l.length ? l[l.length - 1].venc : K.venc) + 'T12:00:00');
        for (var i = 0; i < nA; i++) { u.setDate(u.getDate() + 30); l.push({ v: (i < nA - 1 ? q : r - q * (nA - 1)) / 100, venc: isoD(u), forma: P.mult ? '' : K.f, alto: false }); }
        P.n = n; P.l = l; P.tot = tot; P.mex = true; ED.lk = tr.map(function (y) { return y.m; }); window.MOTOR_EXT.cobCr(); }
      ED.snap = edSnap(); };
    if (n0 && n < n0) { edVolta(s0); A.dialogo({ titulo: 'Você tem certeza?', efeito: tr.length ? 'Você tem certeza que deseja alterar a quantidade de parcelas? As parcelas em aberto excedentes serão removidas e o saldo será redistribuído entre as parcelas em aberto restantes.'
      : 'Você tem certeza que deseja alterar a quantidade de parcelas? Os valores, datas, observações de parcelas excedentes e documentos de cobrança já gerados serão perdidos.', rotulo: 'Alterar parcelas', acao: function () { var K2 = A.CR.cob; Q2(K2, n); faz(); } }); return; }
    faz(); }, false);
  function Q2(K, n) { window.MOTOR_EXT.cobP.monta(K.P, A.total(), n, K.venc); window.MOTOR_EXT.cobCr(); }

  /* 12/12 (2ª passada da conferência de tela, volta 11): o «Cadastro da fatura» (Vencimento e Forma de pagamento) e a «Data de emissão» da página leem o mesmo
     dado do «Editar» (estado e VAL), para a página e a janela não divergirem. A cópia da página trazia «Boleto e Pix», forma que saiu da Nova fatura (13-aberto-cobranca.js:12),
     e datas que o «Editar» não abria. Com uma forma por parcela, a página lista a de cada uma; sem parcela nem dado (a fatura que ainda junta OS), «—» */
  function br(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; }
  function cad(d) { var V = VAL[d.id], S = estado(d), p = S.p, F = p.map(function (x) { return x.forma || '—'; }), um = F.every(function (f) { return f === F[0]; });
    var put = function (bl, r, v) { [].forEach.call(document.querySelectorAll('#conteudo .det-bl'), function (s) { var t = s.querySelector('h3'); if (!t || t.textContent.trim().indexOf(bl)) return;
      [].forEach.call(s.querySelectorAll('.det-cr'), function (c) { var n = c.nextElementSibling; if (c.textContent.trim() === r && n && n.classList.contains('det-cv') && n.textContent !== v) n.textContent = v; }); }); };
    if (!$('#conteudo [data-pfat-dados]')) put('Cadastro da fatura', 'Forma de pagamento', !p.length ? '—' : um ? F[0] : F.map(function (f, i) { return f + ' (' + (i + 1) + 'ª)'; }).join(', '));
    if (p.length) put('Cadastro da fatura', 'Vencimento', br(p[0].venc) + (p.length > 1 ? ' (1ª de ' + p.length + ')' : ''));
    if (V && V.em) put('Situação e números', 'Data de emissão', V.em.slice(0, 5)); }

  /* D-115 (AT-8421, US-10): a regra própria da fatura, logo abaixo dos destinatários da cobrança (SecaoLateral.cshtml:149-192). Sem escolha guardada na fatura
     (d.regraEmail, d.regraNota), vale a da configuração (08z, fneOps), com «Segue as Configurações gerais»; muda-se no «Editar fatura» */
  function regra(d) { var X = window.MOTOR_EXT, s = [].filter.call(document.querySelectorAll('#conteudo .det-bl'), function (b) { var h = b.querySelector('h3'); return h && h.textContent.trim() === 'Destinatários da cobrança'; })[0];
    if (!s || !X.fneOps) return; [].forEach.call(s.querySelectorAll('[data-pfat-regra]'), function (x) { x.remove(); }); /* refeito a cada pintura: o Editar fatura pode ter mudado a regra */
    s.insertAdjacentHTML('beforeend', [['E-mail de cobrança automático', 'email', d.regraEmail], ['Envio da nota fiscal', 'nota', d.regraNota]].map(function (r) { var o = X.fneOps(r[1]), v = r[2] || o[0];
      return '<div class="det-cs" data-pfat-regra="" style="margin-top:var(--md-sys-space-8)" title="' + esc(X.fneDica[r[1]]) + '"><span class="det-cr">' + r[0] + '</span><span class="det-cv">' + esc(v) + '<small style="display:block;color:var(--texto-secundario)">' + (v === o[0] ? 'Segue as Configurações gerais' : 'Só para esta fatura') + '</small></span></div>'; }).join(''));
  }
  /* os envios da nota nas Últimas atividades do Resumo; refeito a cada pintura, para o envio da sessão entrar na hora (volta T2, 16/12) */
  function evs(d) { var X = window.MOTOR_EXT, at = [].filter.call(document.querySelectorAll('#conteudo .det-bl'), function (b) { var h = b.querySelector('h3'); return h && h.textContent.trim() === 'Últimas atividades'; })[0], cs = at && at.querySelector('.det-cs');
    if (cs && X.fneEventos) { [].forEach.call(cs.querySelectorAll('[data-pfat-ev]'), function (x) { x.remove(); });
      X.fneEventos(d.id).forEach(function (v) { cs.insertAdjacentHTML('beforeend', '<span class="det-cv" data-pfat-regra="" data-pfat-ev="">' + esc(v[0]) + '</span><span class="det-cr" data-pfat-ev="">' + esc(v[1]) + '</span>'); }); } }
  /* a aba Atividades lê a mesma fonte das Últimas atividades do Resumo (volta T1 da conferência de tela, 16/12): os envios da nota (fneEventos, 08z), no fim, do mais antigo para o mais recente */
  function ativ(d) { var X = window.MOTOR_EXT, ul = document.querySelector('#conteudo [data-det-bloco="atividades"] .det-ativ'); if (!ul || !X.fneEventos) return; [].forEach.call(ul.querySelectorAll('[data-pfat-ev]'), function (x) { x.remove(); });
    X.fneEventos(d.id).forEach(function (v) { ul.insertAdjacentHTML('beforeend', '<li data-pfat-ev=""><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></li>'); }); }

  /* ===== D-130 (19/12/2026, pedido do PM do Financeiro; como fazer pela sessão de conferência, D-113): o Resumo da página =====
     detalhe-fatura.feature, cenários @D-130: «Cobrança» logo depois dos valores; «Cadastro da fatura» vira «Dados da fatura», com «Editar»; «Observações» à parte;
     o cliente só no cartão do alto; «Contato e envio» num bloco só; «Últimas atividades» com as 3 últimas. Refeito sem duplicar a cada pintura (marcas data-pfat-*) */
  function blH(tx) { return [].filter.call(document.querySelectorAll('#conteudo .det-bl'), function (b) { var h = b.querySelector('h3'); return h && h.textContent.trim().indexOf(tx) === 0; })[0]; }
  function celV(bl, r) { var c = bl && [].filter.call(bl.querySelectorAll('.det-cr'), function (x) { return x.textContent.trim() === r; })[0], n = c && c.nextElementSibling; return n ? n.textContent.trim() : ''; }
  function par(r, v, vz) { return '<div><span class="det-cr">' + esc(r) + '</span><span class="det-cv' + (vz ? ' det-vazio' : '') + '">' + esc(v) + '</span></div>'; }
  /* D-132 (19/12/2026, Lote 0 da melhoria das telas; pedido da sessão de conferência): a fatura sem cópia em detalhe-paginas.json (as AF que vêm da OS) abria só com
     «Vínculos» e «Últimas atividades». Os blocos de dados saem do próprio registro (assunto, vencimento, vínculos, destinatários); o resto do Resumo segue o caminho das outras */
  function base(d) { if (blH('Cadastro da fatura') || $('#conteudo [data-pfat-dados]') || $('#conteudo [data-pfat-base]')) return; var vi = blH('Vínculos'), at = blH('Últimas atividades'); if (!vi) return;
    var sec = ((d.ab && d.ab.secoes) || []).filter(function (s) { return s[0] === 'Vínculos'; })[0], lk = (sec && sec[3]) || [], p0 = (d.parcelas || [])[0] || {};
    if (lk.length && !vi.querySelector('.det-vinc')) { [].forEach.call(vi.querySelectorAll('.det-vz, p'), function (x) { x.hidden = true; }); var n = vi.querySelector('.det-n'); if (n) n.textContent = lk.length;
      vi.insertAdjacentHTML('beforeend', '<ul class="det-vinc">' + lk.map(function (l) { return '<li><span>' + (/^OS /.test(l[0]) ? 'OS de origem' : 'Origem') + ': </span><a class="det-link" href="' + esc(l[1]) + '">' + esc(l[0]) + '</a></li>'; }).join('') + '</ul>'); }
    vi.insertAdjacentHTML('afterend', '<section class="det-bl" data-pfat-base=""><div class="det-blcab"><h3>Cadastro da fatura</h3></div><div class="det-cg">' + par('Assunto', d.titulo || '—') + par('Vencimento', p0.venc || '—') + par('Nota interna', 'Sem observação') + par('Rodapé', 'Sem observação') + '</div></section>');
    if (at && !blH('Destinatários da cobrança')) { var ds = d.destinatarios || [];
      at.insertAdjacentHTML('beforebegin', '<section class="det-bl"><div class="det-blcab"><h3>Destinatários da cobrança</h3></div><div class="det-cs">' + (ds.length ? ds.map(function (x) { return '<span class="det-cr">' + esc(x.nome || '') + '</span><span class="det-cv">' + esc(x.email || '') + '</span>'; }).join('') : '<span class="det-cv">Nenhum e-mail de cobrança cadastrado.</span>') + '</div></section>'); } }
  function d130(d) { var V = VAL[d.id] || {}, S = estado(d), L = parcelas(d), o = function (c) { var m = /parcela (\d+)\//.exec(c.titulo || ''); return m ? +m[1] : 0; };
    if (!$('#pfat-css')) document.head.insertAdjacentHTML('beforeend', '<style id="pfat-css">[data-pfat-val] .li{container-type:normal}[data-pfat-val] .pfat-li{overflow-x:auto}' +
      '[data-pfat-cob] .ds-anx td,[data-pfat-cob] .ds-anx th{white-space:nowrap}[data-pfat-cob] .ds-anx{width:100%}#conteudo .det-bl [hidden],#conteudo .det-bl[hidden]{display:none!important}[data-pfat-envio] .v1g-nm{min-width:0}[data-pfat-envio] .v1g-nm small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}[data-pfat-ativ] .det-cs>.det-cv{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}[data-pfat-cob] .pfat-cob-l{overflow-x:auto}</style>'); /* os itens só viram pilha no celular (a regra de 720 px do componente vale para a gaveta) */
    /* Vínculos: o cliente sai (fica no cartão do alto) */
    var vi = blH('Vínculos'); if (vi) [].forEach.call(vi.querySelectorAll('.det-clin'), function (x) { var r = x.querySelector('.det-cv'); if (r && r.textContent.trim() === 'Cliente:' && !x.hidden) x.hidden = true; });
    /* Dados da fatura */
    var ca = blH('Cadastro da fatura') || $('#conteudo [data-pfat-dados]');
    if (ca && !ca.hasAttribute('data-pfat-dados')) { var ni = V.ni != null ? V.ni || 'Sem observação' : celV(ca, 'Nota interna'), ro = V.rod != null && V.ni != null ? V.rod || 'Sem observação' : celV(ca, 'Rodapé'), as = V.as || celV(ca, 'Assunto') || String(d.titulo || '').replace(/^F-\d+ · /, ''), ve = V.vn || celV(ca, 'Vencimento');
      ca.setAttribute('data-pfat-dados', ''); ca.setAttribute('data-pfat-ni', ni); ca.setAttribute('data-pfat-ro', ro);
      ca.querySelector('h3').textContent = 'Dados da fatura'; ca.querySelector('.det-blcab').insertAdjacentHTML('beforeend', '<button type="button" class="det-bt2" data-pfat-editar="">Editar</button>');
      var g = ca.querySelector('.det-cg'); g.style.gridTemplateColumns = 'repeat(3,minmax(0,1fr))';
      g.innerHTML = par('Assunto', as || '—', !as) + par('Data de emissão', V.em || '—', !V.em) + par('Vencimento', S.p.length ? br(S.p[0].venc) + (S.p.length > 1 ? ' (1ª de ' + S.p.length + ')' : '') : ve || '—') +
        par('Categoria', V.cat || 'Sem categoria', !V.cat) + par('Centro de custo', V.cc || 'Sem centro de custo', !V.cc || /^Sem /.test(V.cc)) + par('Criado por', V.por || '—', !V.por) +
        /* D-142, item 5: o CPF/CNPJ e os endereços, como a página da produção */ (function (en) { return par('CPF/CNPJ', d.cliDoc || '—', !d.cliDoc) + par('Endereço de serviço', en.es || '—', !en.es) + par('Endereço de cobrança', en.ec || '—', !en.ec); })(ends(d)); }
    /* Cobrança, logo depois dos valores */
    var va = $('#conteudo [data-pfat-val]'), cb = $('#conteudo [data-pfat-cob]');
    var semC = /Sem cobrança/i.test(d.st || ''); /* a situação do cartão manda: a F-1176 «Sem cobrança» tem uma conta do contrato que cita o código */
    if (va && !cb && semC) { va.insertAdjacentHTML('afterend', '<section class="det-bl" data-pfat-cob=""><div class="det-blcab"><h3>Cobrança</h3><button type="button" class="det-bt2" data-pfat-criarcob="">Criar cobrança</button></div><p class="det-vz">Sem cobrança</p></section>'); cb = $('#conteudo [data-pfat-cob]'); }
    if (va && !cb) { L.sort(function (a, b) { return o(a) - o(b); });
      var F = S.p.map(function (x) { return x.forma || '—'; }), um = F.every(function (x) { return x === F[0]; }), vp = V.vp || {};
      var lin = L.length ? L.map(function (c, i) { var p = S.p[i] || {}, rc = paga(c), em = vp[c.id] || (((c.cels || []).filter(function (x) { return /^(Paga em|Recebido em)$/.test(x.r); })[0]) || {}).v || '';
          return '<tr><td><a class="det-link" href="#detalhe/parcela-a-receber/' + esc(c.id) + '">' + (i + 1) + '/' + L.length + '</a></td><td>' + br(p.venc) + '</td><td class="ds-anx-n">' + brl(valorDe(c)) + '</td><td class="ds-anx-n">' + brl(rc ? 0 : r2(valorDe(c) - (+c.recebido || 0))) /* D-152: o recebido em parte sai do «A receber» */ + '</td><td>' + esc(rc ? em || '—' : '—') + '</td><td>' + esc(p.forma || '—') + '</td><td>' + esc(sitR(c, rc)) + '</td></tr>'; }).join('')
        : S.p.map(function (p, i) { return '<tr><td>' + (i + 1) + '/' + S.p.length + '</td><td>' + br(p.venc) + '</td><td class="ds-anx-n">' + brl(p.v) + '</td><td class="ds-anx-n">' + brl(p.v) + '</td><td>—</td><td>' + esc(p.forma || '—') + '</td><td>' + (/^\d{4}-\d\d-\d\d/.test(p.venc || '') && new Date(String(p.venc).slice(0, 10) + 'T12:00:00') < hoje() ? 'Recebimento em atraso' : 'Aguardando recebimento') + '</td></tr>'; }).join(''); /* D-133 e D-134 (20/12/2026): a situação vem do vencimento e do recebido, nos status do A receber; nunca «Sem conta a receber» */
      va.insertAdjacentHTML('afterend', '<section class="det-bl" data-pfat-cob=""><div class="det-blcab"><h3>Cobrança</h3>' + (S.p.length ? '' : '<button type="button" class="det-bt2" data-pfat-criarcob="">Criar cobrança</button>') + '</div>' +
        (S.p.length ? '<div class="det-cg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + par('Forma de pagamento', um ? F[0] : 'Uma por parcela') + par('Parcelas', S.p.length + 'x') + '</div>' +
          '<div class="pfat-cob-l"><table class="ds-anx" aria-label="Parcelas da fatura"><thead><tr><th scope="col">Parcela</th><th scope="col">Vencimento</th><th scope="col" class="ds-anx-n">Valor</th><th scope="col" class="ds-anx-n">A receber</th><th scope="col">Recebido em</th><th scope="col">Forma</th><th scope="col">Situação</th></tr></thead><tbody>' + lin + '</tbody></table></div>'
          : '<p class="det-vz">Sem cobrança</p>') + '</section>'); cb = $('#conteudo [data-pfat-cob]'); }
    /* Observações, depois da Cobrança */
    if (cb && !$('#conteudo [data-pfat-obs]')) { var dd = $('#conteudo [data-pfat-dados]'), ni2 = dd ? dd.getAttribute('data-pfat-ni') : '', ro2 = (dd ? dd.getAttribute('data-pfat-ro') : '') || V.rod || '', vz = function (x) { return !x || x === 'Sem observação'; };
      cb.insertAdjacentHTML('afterend', '<section class="det-bl" data-pfat-obs=""><div class="det-blcab"><h3>Observações</h3></div><div class="det-cg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
        par('Observação', V.obs || 'Sem observação', !V.obs) + par('Nota interna', vz(ni2) ? 'Sem observação' : ni2, vz(ni2)) + par('Rodapé', vz(ro2) ? 'Sem observação' : ro2, vz(ro2)) + '</div></section>'); }
    /* Contato e envio: o contato entra no bloco dos destinatários; a mesma pessoa não repete */
    var de = blH('Destinatários da cobrança'), ct = blH('Contato');
    if (de && !de.hasAttribute('data-pfat-envio')) { de.setAttribute('data-pfat-envio', ''); de.querySelector('h3').textContent = 'Contato e envio';
      var pes = ct && ct !== de ? ct.querySelector('.v1g-pes') : null, nm = pes ? (pes.querySelector('.v1g-nm b') || {}).textContent || '' : '';
      if (pes) { de.querySelector('.det-blcab').insertAdjacentElement('afterend', pes); ct.hidden = true; }
      var cs = de.querySelector('.det-cs:not([data-pfat-regra])'); if (cs && nm) [].forEach.call(cs.querySelectorAll('.det-cr'), function (r) { if (r.textContent.trim() !== nm.trim()) return; var v = r.nextElementSibling, sm = pes.querySelector('.v1g-nm');
        if (v && sm) sm.insertAdjacentHTML('beforeend', '<small>' + esc(v.textContent) + '</small>'); r.hidden = true; if (v) v.hidden = true; });
      var so1 = pes && cs && cs.querySelector('.det-cr') && ![].some.call(cs.querySelectorAll('.det-cr'), function (r) { return !r.hidden; });
      if (cs) cs.insertAdjacentHTML('beforebegin', '<span class="det-cr" style="display:block;margin-top:var(--md-sys-space-12)">' + (so1 ? 'Destinatários da cobrança: só o contato acima' : 'Destinatários da cobrança') + '</span>'); }
    /* D-133 (20/12/2026): «Situação e números» sai da página; «Nota fiscal» vai para «Dados da fatura», com link para a aba Notas fiscais, e «Enviada em» para «Contato e envio» */
    var sn = blH('Situação e números');
    if (sn && !sn.hasAttribute('data-pfat-sn')) { sn.setAttribute('data-pfat-sn', ''); sn.hidden = true;
      var nf = celV(sn, 'Nota fiscal'), ee = [].filter.call(sn.querySelectorAll('.det-cr'), function (x) { return /^Enviad[ao] (em|há)$/.test(x.textContent.trim()); })[0], dg = $('#conteudo [data-pfat-dados] .det-cg'), en = $('#conteudo [data-pfat-envio]');
      if (dg && !dg.querySelector('[data-pfat-nfd]')) dg.insertAdjacentHTML('beforeend', '<div data-pfat-nfd=""><span class="det-cr">Nota fiscal</span>' + (nf && nf !== '—' ? '<a class="det-cv det-link" href="#" data-pfat-nfvai="">' + esc(nf) + '</a>' : '<span class="det-cv det-vazio">—</span>') + '</div>');
      if (ee && en && ee.nextElementSibling) en.insertAdjacentHTML('beforeend', '<div class="det-cg" data-pfat-ee="" style="margin-top:var(--md-sys-space-12)">' + par('Enviada em', ee.nextElementSibling.textContent.trim()) + '</div>'); }
    [].forEach.call(document.querySelectorAll('#conteudo [data-pfat-envio] .v1g-nm small'), function (s) { if (!s.title) s.title = s.textContent; });
    /* Últimas atividades: as 3 últimas */
    var at = blH('Últimas atividades'), ac = at && at.querySelector('.det-cs');
    if (ac) { at.setAttribute('data-pfat-ativ', ''); [].forEach.call(ac.querySelectorAll('.det-cv'), function (v) { if (!v.title) v.title = v.textContent; }); var it = [].filter.call(ac.children, function (x) { return x.classList.contains('det-cv'); }); it.forEach(function (v, i) { var e = i < it.length - 3, r = v.nextElementSibling; if (v.hidden !== e) v.hidden = e; if (r && r.classList.contains('det-cr') && r.hidden !== e) r.hidden = e; }); } }
  window.addEventListener('click', function (e) { var nv = e.target.closest && e.target.closest('#conteudo [data-pfat-nfvai]'); if (!nv) return; e.preventDefault(); e.stopImmediatePropagation(); var tb = [].filter.call(document.querySelectorAll('#conteudo [role=tab]'), function (x) { return x.textContent.trim() === 'Notas fiscais'; })[0]; if (tb) tb.click(); }, true);
  /* D-159, B11: o «Criar cobrança» do bloco é o do «Mais opções». Antes o clique caía no atalho genérico (05-acoes-fluxo.js), que abria uma cobrança solta, de outro valor, sem ligação com a fatura */
  window.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#conteudo [data-pfat-criarcob]')) { e.stopImmediatePropagation(); doBloco(e); } }, true);
  document.addEventListener('click', doBloco);
  function doBloco(e) { var b = e.target.closest && e.target.closest('#conteudo [data-pfat-editar], #conteudo [data-pfat-criarcob]'); if (!b) return;
    var tx = b.hasAttribute('data-pfat-editar') ? 'Editar' : 'Criar cobrança', mb = $('#conteudo [data-det-mais]'); if (!mb) return; if (mb.getAttribute('aria-expanded') !== 'true') mb.click();
    var it = [].filter.call(document.querySelectorAll('#conteudo .det-menu [role=menuitem]'), function (x) { return x.textContent.trim() === tx; })[0]; if (it && it.getAttribute('aria-disabled') !== 'true') it.click(); else if (mb.getAttribute('aria-expanded') === 'true') mb.click(); }
  /* D-152 (22/12, defeito 2): a ação pedida pela janela «Fatura criada» (motor/13-faturar-async.js, fasPag), feita pelo «Mais opções» da página, como quem clica; a fatura sem «Criar cobrança» no menu põe a cobrança no Editar, aba «Cobrança» */
  function vaiAcao(d) { var ac = window.MOTOR_EXT.pfatVai; if (!ac) return; window.MOTOR_EXT.pfatVai = '';
    setTimeout(function () { var bm = $('#conteudo [data-det-mais]'); if (!bm || (fat() || {}).id !== d.id) return; if (bm.getAttribute('aria-expanded') !== 'true') bm.click();
      setTimeout(function () { var ok = function (x) { return x && x.getAttribute('aria-disabled') !== 'true' && !x.disabled; }, mi = function (r) { return [].filter.call(document.querySelectorAll('#conteudo .det-menu [role=menuitem]'), function (x) { return x.textContent.trim() === r; })[0]; }, it = mi(ac), ed = 0;
        if (!ok(it) && ac === 'Criar cobrança') { it = mi('Editar'); ed = 1; }
        if (ok(it)) { it.click(); if (ed) setTimeout(function () { var tb = $('#cr-aba [role=tab][data-cr-tab="2"]'); if (tb) tb.click(); }, 400); } else if (bm.getAttribute('aria-expanded') === 'true') bm.click(); }, 250); }, 250); }
  function pinta() { var d = fat(); if (!d) { recibo(); return; } edMenu(d); vaiAcao(d); var a = aba(); if (a === 'Resumo') { base(d); cad(d); valores(d); regra(d); evs(d); d130(d); } else if (a === 'Cobranças') baixar(d); else if (a === 'Notas fiscais') notas(d); else if (a === 'Atividades') ativ(d); }
  window.MOTOR_EXT.pfat = { pinta: pinta, estado: estado, valorFat: valorFat, parcelas: parcelas, vencIso: vencIso };
  pinta();
})();
/* 20/12 (Lote 4 do Financeiro, D-131; D-88): as páginas do Financeiro no desenho v2 do Service (regras-gerais.feature, «Desenho comum…», SVC-1216-720 a -725).
   O 11o-os-pagina-design chama MOTOR_EXT.sob('finPag', 'pagina-fatura') nas páginas de fatura, cobrança recorrente, nota fiscal, serviço tomado, compra e fornecedor.
   Aqui ficam: o «Mais opções» da fatura em grupos e, em todas, o «Excluir» por último depois de uma linha; «Vínculos» vazio numa linha («Sem vínculos · Vincular»);
   «Últimas atividades» com até 2 linhas por atividade (o texto inteiro fica no title); e, no fornecedor, a página que o sob-demanda/fornecedor.js monta (forn.pag) */
(function () {
  var FIN = /^(Fatura|Cobrança recorrente|Nota fiscal|Serviço tomado|Compra|Fornecedor)$/;
  var GR = [['Enviar', 'Criar cobrança', 'Gerar boleto', 'Registrar pagamento'], ['Emitir nota', 'Baixar PDF', 'Copiar link'], ['Editar', 'Vincular', 'Adicionar lembrete'], ['Cancelar fatura', 'Estornar (com motivo)']];
  var CSS = '.det-pag section[data-fin-vinc0]{padding-top:var(--espaco-12);padding-bottom:var(--espaco-12)}.det-pag section[data-fin-vinc0]>.det-blcab{justify-content:flex-start;gap:var(--espaco-8);margin:0}' +
    '.det-pag section[data-fin-vinc0]>.det-cs{display:none}.det-fin-sv{color:var(--texto-secundario)}' +
    '.det-pag section[data-fin-ativ] .det-cs>.det-cv:not([hidden]){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}';
  function nome(b) { return b.getAttribute('data-det-msg') || b.textContent.trim(); }
  function vis(b) { return b.style.display !== 'none' && !b.hidden; }
  function menu(p, ob) { var m = p.querySelector('.det-cab .det-menu:not([data-v2-tmp])'); if (!m || m.hasAttribute('data-fin-grp')) return; m.setAttribute('data-fin-grp', '');
    var its = [].slice.call(m.querySelectorAll(':scope > [role=menuitem]')), ex = its.filter(function (b) { return nome(b) === 'Excluir'; })[0];
    if (ob === 'Fatura') { var gs = GR.map(function (g) { return g.map(function (k) { return its.filter(function (b) { return nome(b) === k; })[0]; }).filter(Boolean); }),
        resto = its.filter(function (b) { return b !== ex && !gs.some(function (g) { return g.indexOf(b) >= 0; }); });
      if (resto.length) gs.push(resto); [].forEach.call(m.querySelectorAll(':scope > hr'), function (h) { h.remove(); }); var n = 0;
      gs.forEach(function (g) { if (!g.length) return; if (n && g.some(vis)) m.appendChild(document.createElement('hr')); if (g.some(vis)) n++; g.forEach(function (b) { m.appendChild(b); }); });
      if (ex) { m.appendChild(document.createElement('hr')); m.appendChild(ex); } return; }
    if (ex) { var pv = ex.previousElementSibling; if (pv && pv.tagName !== 'HR') m.insertBefore(document.createElement('hr'), ex); } }
  function vinc(p) { [].forEach.call(p.querySelectorAll('.det-corpo section.det-bl[data-v2-vinc]'), function (s) { var cab = s.querySelector(':scope > .det-blcab'), h = cab && cab.querySelector('h3'); if (!h) return;
    if (!s._finVo) { s._finVo = new MutationObserver(function () { vinc(p); }); s._finVo.observe(s, { childList: true, subtree: true }); } /* D-152: a linha «Criado a partir de» que chega depois do desenho (a fatura da Faturar da OS) tira o «Sem vínculos» */
    var cs = s.querySelector(':scope > .det-cs'), t = cs ? [].filter.call(cs.children, function (x) { return !x.hidden && x.style.display !== 'none'; }).map(function (x) { return x.textContent.trim(); }).join('') : '', vz = (!t || /^Nenhum item\.?$/.test(t)) && !s.querySelector(':scope > ul.det-vinc > li'); /* D-152: a origem («Criado a partir de: OS …») também é vínculo */
    var sv = cab.querySelector('.det-fin-sv'); if (vz) { s.setAttribute('data-fin-vinc0', ''); if (!sv) { cab.insertAdjacentHTML('afterbegin', '<span class="det-fin-sv">Sem vínculos <span aria-hidden="true">·</span></span>'); } if (!h.classList.contains('det-sr')) { h.classList.add('det-sr'); h.setAttribute('data-fin-sr', ''); } }
    else { s.removeAttribute('data-fin-vinc0'); if (sv) sv.remove(); if (h.hasAttribute('data-fin-sr')) { h.classList.remove('det-sr'); h.removeAttribute('data-fin-sr'); } } }); }
  function ativ(p) { [].forEach.call(p.querySelectorAll('.det-corpo section.det-bl'), function (s) { var h = s.querySelector('h3'); if (h && /^Últimas atividades/.test(h.textContent.trim())) { s.setAttribute('data-fin-ativ', '');
    [].forEach.call(s.querySelectorAll('.det-cs > .det-cv'), function (v) { if (!v.title) v.title = v.textContent.trim(); }); } }); }
  function pinta() { var p = document.querySelector('#conteudo .det-pag'), a = p && p.querySelector('.det-cab article[data-objeto]'), ob = a && a.getAttribute('data-objeto'); if (!ob || !FIN.test(ob)) return;
    if (!document.getElementById('finpag-css')) document.head.insertAdjacentHTML('beforeend', '<style id="finpag-css">' + CSS + '</style>');
    menu(p, ob); vinc(p); ativ(p); var X = window.MOTOR_EXT; if (ob === 'Fornecedor' && X.forn && X.forn.pag) X.forn.pag(); }
  window.MOTOR_EXT.finPag = { pinta: pinta };
  pinta();
})();
/* D-152 (21/12, achado 1; decisoes.md D-152): a fatura que a «Faturar» da OS cria (11-detalhe-os-ligados › osFaturada) entra na lista de Faturas e no indicador, com os itens, a página e os Vínculos; a OS sai da lista «Sem cobrança» (NV-9). Regra: faturas.feature, «A OS tem um estado só de faturamento». A produção não gera fatura ao finalizar a tarefa (TarefaShowViewModel.cs:978-988; FaturasController.cs:238 e :724). */
(function () {
  var X = window.MOTOR_EXT, A = X && X.nfatApi, K = X && X.ftnApi; if (!A || !K || X.ftnDaOs) return;
  var dia = function (iso) { return String(iso || '').slice(0, 10).split('-').reverse().join('/'); }, pega = function (o, c) { return c.split('.').reduce(function (x, k) { return x && x[k]; }, o); };
  X.ftnDaOs = function (o) { var D = A.D(), L = pega(D, 'financeiro.faturas'), I = pega(D, 'financeiro.itensFatura'), F = K.F; if (!L || !o || !o.id) return; o.tit = o.tit || 'OS ' + o.n;
    (pega(D, 'areas.Agenda.cards') || []).forEach(function (c) { if (c.id === 'g' + o.n && c.ag && c.ag.fatura) c.ag.fatura = 'Faturada'; }); /* a OS fica «Faturada» também no ag.fatura, que o alto da página e os filtros rápidos leem */
    var af = null, i; for (i = L.length - 1; i >= 0; i--) if (L[i].id === 'AF-' + o.n) af = L.splice(i, 1)[0];
    var x = L.filter(function (f) { return f.id === o.id; })[0], val = A.brl(o.total), hj = String(D.HOJE || '2026-10-09').slice(0, 10), rt = o.itens && o.itens.getRootNode ? o.itens.getRootNode() : 0, qs = function (s) { return rt && rt.querySelector ? rt.querySelector(s) : null; }, lg = qs('[data-fat-liga="cob"]'), PC = lg && lg.checked ? (qs('[data-fat-secs]') || {})._P : 0, fo = lg && lg.checked ? (PC && PC.mult && X.cobP ? X.cobP.formas(PC) : (qs('[data-fat-v="forma"]') || {}).value || '') : '', /* item 4: a cobrança da Faturar */
      venc = dia((lg && lg.checked && (qs('[data-fat-v="venc"]') || {}).value) || (X.cobVenc ? X.cobVenc() : hj)), og = 'OS ' + o.n, u = (A.menu() || {}).usuario || {}, qm = u.nome || String(u.rotulo || '').split(',')[0].trim() || 'Você', /* o anxQuem do motor */ par = PC && PC.l && PC.l.length ? PC.l.map(function (p, i) { return { n: (i + 1) + '/' + PC.l.length, venc: dia(p.venc) || venc, v: A.brl(p.v), forma: p.forma || fo }; }) : [{ n: '1/1', venc: venc, v: val, forma: fo }];
    var nb = function (s) { return Number(String(s || '').replace(/[^\d,]/g, '').replace(',', '.')) || 0; }, it = o.itens && o.itens.rows ? [].map.call(o.itens.rows, function (tr) { var v = function (s) { var e = tr.querySelector(s); return e ? e.value : ''; }, q = nb(v('[data-r136f-q]')) || 1, u = nb(v('[data-r136f-u]')), dd = nb(v('[data-fv-d]'));
      return [v('[data-r136f2-nome]'), tr.getAttribute('data-r136f2-tipo') || 'Serviço', q, u, v('[data-fv-dt]') === '%' ? dd : q * u ? Math.round(dd / (q * u) * 1e4) / 100 : 0]; }).filter(function (r) { return r[0]; }) : []; /* a tabela de itens da Faturar; o desconto do item em %, como o FAT_VAL */
    if (!it.length) it = [[o.tit, 'Serviço', 1, o.total, 0]]; var vin = ((af && af.ab && af.ab.secoes) || []).filter(function (q) { return q[0] === 'Vínculos'; })[0] || ['Vínculos', 'esq', '', [[og + ' · ' + o.tit, '#detalhe/tarefa/g' + o.n]]];
    if (!x) { x = { obj: 'Fatura', st: 'A enviar', cor: 'amarelo', icone: 'fin-fechar', crit: false, pre: '', link: true, alertas: [], mais: ['Enviar', 'Registrar pagamento', 'Gerar boleto', 'Emitir nota', 'Editar', 'Adicionar lembrete', 'Vincular', 'Cancelar fatura'], id: o.id, /* os da fatura criada pela Nova fatura (12o › ftnCria) */
      cliDoc: (af && af.cliDoc) || ((A.cli(o.cli) || {}).doc) || '' /* D-152 (22/12): o CPF/CNPJ do cadastro; sem ele o Editar da fatura não salvava */, destinatarios: [], temPagamento: false, temBoleto: false, grupo: 'Avulsas' }; L.unshift(x); F.n++; F.ativ[o.id] = [{ t: 'Fatura ' + o.id + ' criada · ' + val, quem: qm + ' · agora' }]; }
    x.titulo = o.id + ' · ' + o.tit; x.cli = o.cli || x.cli; x.parcelas = par; x.cels = [{ v: 'Hoje', r: 'Aberta há', w: 96, tipo: 'data' }, { v: '', r: '', w: 96, tipo: '' }, { v: val, r: 'Valor', w: 96, tipo: 'moeda' }];
    x.ab = { curtos: [[venc, 'Vencimento'], [val, 'Valor']], secoes: [['Descrição', 'esq', o.tit], vin, ['Cobranças', 'esq', par.map(function (p) { return 'Parcela ' + p.n + ' · ' + p.v + ' · vence ' + p.venc; }).join('; ')], ['Última atividade', 'dir', 'Fatura criada · ' + qm + ' · hoje']] };
    if (I) I[o.id] = it.map(function (r) { return { nome: r[0], tipo: r[1], q: r[2], u: r[3], d: r[4], origem: 'Tarefa ' + o.n }; });
    F.dad[o.id] = { cli: x.cli, og: og, daOs: 1 /* a linha «Criado a partir de: OS …» vem da origem da fatura (tabelas.faturas): o molde (12o) não repete */, val: val, venc: venc, forma: fo, tit: o.tit, np: 1, dest: [], ni: '', rd: '', em: hj, qm: qm }; F.par[o.id] = par; delete F.pag[o.id];
    F.val[o.id] = { por: qm, cc: '', em: dia(hj), fp: fo, o: 'tarefa', obs: '', rod: '', pc: par.map(function (p) { return [p.forma, p.venc, '', p.v]; }), it: it, dg: Math.max(0, Math.round((it.reduce(function (t, r) { return t + r[2] * r[3] * (1 - Math.min(r[4], 100) / 100); }, 0) - o.total) * 100) / 100) }; /* D-152 item 3: o desconto geral da Faturar (subtotal − total) vai à nota */ Object.assign(window.FAT_VAL, F.val);
    var ind = function () { var t = K.T.faturas, bs = t && t.fin && t.fin.linha ? t.fin.linha.blocos : []; if (t) t._ftn = null; K.ind(); /* o «Todas» e o «Sem cobrança» se contam pela lista */
      bs.forEach(function (b) { if (b.rotulo !== 'Sem cobrança') return; var n = L.filter(function (f) { return f.st === 'Sem cobrança'; }).length; b.n = n; b.rodCrit = n + ' sem cobrança'; if (b.barra && b.barra[0]) b.barra[0][0] = n; }); };
    if (K.T.faturas) ind(); else fetch('telas/faturas.json').then(function (r) { return r.json(); }).then(function (j) { if (!K.T.faturas) K.T.faturas = j; ind(); }).catch(function () {}); }; /* a tela ainda não aberta: o motor usa esta mesma (12o › abreTela) */
  (X._ftnOs || []).splice(0).forEach(X.ftnDaOs); /* as que a OS faturou antes de este arquivo chegar */
  var poe = X._ftnOs = []; poe.push = function (o) { X.ftnDaOs(o); return 0; };
  /* D-152 (achado 1): a OS cuja fatura é do exemplo (a origem «Tarefa N» de tabelas.faturas, não a faturada na sessão, window.OS_FATURADAS) não reabre a Faturar como «Editar fatura»:
     salvar ali criava outra fatura para a mesma OS. O «Editar fatura» e o «Faturar e cobrar» dela (ação da vez, «Mais opções» e ⋮ do card) vão à página da fatura e abrem o «Editar» dela, o formulário único da fatura; com o Editar travado (paga, cancelada), fica a página.
     Desde 22/12 (resposta 4 da sessão condutora) vale também para a OS faturada na sessão: o item segue «Editar fatura», e o destino é o Editar da fatura. Este arquivo é pedido pela página da OS e pelo ⋮ da OS com fatura */
  X.osFatEd = function (e) { var g = e.target, x = g && g.closest && g.closest('[data-det-vez], .det-menu [role=menuitem], .mt-menu button'); if (!x) return; var tx = x.textContent.trim(); /* chamado pelo motor (11-detalhe-os-ligados), antes de quem trata o clique */
    if (tx !== 'Editar fatura' && tx !== 'Faturar e cobrar') return;
    var w = x.closest('[data-mt-card],#mt-flut'), k = w ? w.getAttribute('data-mt-card') || w._chave || '' : '', E = A.E(), t = E.tela || {}, d = !w && t.detalhe && t.card ? t.card.d || {} : {};
    var n = (/(\d{4,})/.exec(w ? k : [d.ag && d.ag.num, d.n, d.id].join(' ')) || [])[1]; if (!n || (w && !/^(tarefa|finalizada):/.test(k)) || (!w && !t.detalhe)) return; /* D-152 (22/12, resposta 4): também a OS faturada na sessão, e o card da Agenda (finalizada:) */
    var f = (pega(A.D(), 'tabelas.faturas') || []).filter(function (q) { return q.origem === 'Tarefa ' + n; })[0]; if (!f || !f.n) return;
    E.mais = null; location.hash = '#detalhe/fatura/' + f.n; var q = 0, $ = function (s) { return document.querySelector(s); };
    (function vai() { var bm = $('#conteudo [data-det-mais]'), tl = A.E().tela || {}; if (!bm || !tl.detalhe || ((tl.card || {}).d || {}).id !== f.n) { if (++q < 60) setTimeout(vai, 100); return; }
      setTimeout(function () { bm.click(); setTimeout(function () { var ed = $('#conteudo .det-menu [data-det-msg="Editar"]'); if (ed && !ed.disabled && ed.getAttribute('aria-disabled') !== 'true') ed.click(); else if (bm.getAttribute('aria-expanded') === 'true') bm.click(); }, 300); }, 300); })(); return true; };
  /* o endereço AF-… (a OS sem fatura na lista, NV-9) leva à página da OS: a OS não tem página de fatura */
  var ftnOs = function () { var m = /^#detalhe\/fatura\/AF-(\d+)/.exec(location.hash); if (m) location.replace('#detalhe/tarefa/g' + m[1]); }; ftnOs(); window.addEventListener('hashchange', ftnOs);
  /* o «Faturar» do ⋮ da OS sem fatura na lista de Faturas (motor/12o › maisFluxo, «AF-»): abre a página da OS e a Faturar dela, pela ação da vez */
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.mt-menu button'), w = b && b.closest('[data-mt-card],#mt-flut'), m = w && /^fatura:AF-(\d+)$/.exec(w.getAttribute('data-mt-card') || w._chave); if (!m || b.textContent.trim() !== 'Faturar') return;
    e.stopImmediatePropagation(); A.E().mais = null; location.hash = '#detalhe/tarefa/g' + m[1]; var k = 0, t = setInterval(function () { var tl = A.E().tela || {}, cd = (tl.card || {}).d || {}, x = tl.detalhe && cd.id === 'g' + m[1] && document.querySelector('#conteudo [data-det-vez="Faturar"]');
      if (x || ++k > 80) { clearInterval(t); if (x) setTimeout(function () { x.click(); }, 400); } }, 100); }, true); /* a página da OS de pé (a tela e o card dela) antes do clique: clicado cedo, a Faturar lia os itens de outra OS */
  /* D-152 (complemento, 21/12): o «Registrar pagamento» da fatura (Mais opções da página, ⋮ do card) é o da parcela a receber em aberto dela (08b › fxRegistrar, a mesma
     janela do A receber), e o recebimento grava na conta. Antes a janela era a captura sem efeito: a F-1176 seguia «Venceu há 39 dias» depois de recebida. Na produção a baixa da
     fatura é a das parcelas dela (Faturas/Recebimentos; faturaDetalhe.js:2693-2700) */
  function ctaAberta(F) { var re = new RegExp('(^|[^\\w-])' + F.replace(/-/g, '\\-') + '(?![\\w-])'); return (pega(A.D(), 'financeiro.contas') || []).filter(function (c) { return c.lado === 'receber' && re.test(JSON.stringify(c)) && !/^(Paga|Recebida)$/.test(c.st || '') && !(c.cels || []).some(function (x) { return /^(Paga em|Recebido em)$/.test(x.r); }); })[0]; }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-det-msg],.mt-menu button,[role=menuitem]'); if (!b || b.textContent.trim() !== 'Registrar pagamento') return;
    var w = b.closest('[data-mt-card],#mt-flut'), k = w ? w.getAttribute('data-mt-card') || w._chave || '' : '', t = A.E().tela || {}, d = t.card && t.card.d || {}, m = /^fatura:(F-\d+)$/.exec(k), F = m ? m[1] : !w && t.detalhe && /^F-\d+$/.test(d.id || '') ? d.id : '', c = F && (ctaAberta(F) || ctaCria(F));
    if (!c || !X.cbx) return; X.ctas || !X.sob || X.sob('ctas', 'contas'); X.cbx().FX.cur = c.id; if (X.pfat) X.pfat.vencIso(c, {}); /* guarda o vencimento de antes do recebimento */ tiraPainel(c); var n = 0, q = setInterval(function () { var h = document.querySelector('#acx-camada .acx-host'), ok = !ctaAberta(F);
      if (ok) quita(F); else if (!h && n > 5 && +c.recebido > 0) parcial(F); if (ok || (!h && n > 5) || ++n > 3000) clearInterval(q); }, 200); }, true);
  /* D-152 (22/12, falha 2): a fatura sem parcela a receber (F-1180, F-1181, as da sessão) abria a captura de outra fatura e não gravava; as parcelas viram contas a receber (faturaDetalhe.js:2693-2700) e a janela é a da parcela */
  function ctaCria(F) { var P0 = X.pfat, f = (pega(A.D(), 'financeiro.faturas') || []).filter(function (x) { return x.id === F; })[0]; if (!f || f._quita || !P0 || !X.ctaNova || P0.parcelas(f).length) return null;
    var S = P0.estado(f), V = (window.FAT_VAL || {})[F] || {}, P = S.p.length ? S.p : [{ v: P0.valorFat(f), venc: '', forma: V.fp || '' }], n = P.length, L = (A.D().financeiro || {}).contas || [], as = String(f.titulo || '').replace(/^F-\d+ · /, ''), vr = [].filter.call(document.querySelectorAll('#conteudo .det-cr'), function (x) { return x.textContent.trim() === 'Vencimento'; })[0], vf = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(V.vn || (vr && vr.nextElementSibling ? vr.nextElementSibling.textContent.trim() : '')); /* sem parcela, o vencimento da fatura (Resumo › Dados da fatura) */
    for (var i = n - 1; i >= 0; i--) { X.ctaNova({ 'Cliente': f.cli, 'Descrição': F + ' · ' + as + ' · parcela ' + (i + 1) + '/' + n, 'Valor': A.brl(P[i].v), 'Vencimento': P[i].venc || (vf ? vf[3] + '-' + vf[2] + '-' + vf[1] : ''), 'Forma de pagamento': P[i].forma || '' }, 'receber'); var c = L[0]; if (c && c.titulo.indexOf(F + ' ') === 0) { c.ab.secoes.splice(1, 0, ['Faturas', 'esq', F]); c._venc = P[i].venc || (vf ? vf[3] + '-' + vf[2] + '-' + vf[1] : ''); } }
    return ctaAberta(F); }
  function tiraPainel(c) { var n = 0, q = setInterval(function () { var h = document.querySelector('#acx-camada .acx-host'), r = h && h.shadowRoot, a = r && r.querySelector('aside[aria-label="Registrar pagamento"]'), z = a && a.querySelector('[data-ds-zona="topo-objeto"]'), x = a && a.querySelector('[data-dc-tpl="3534"]');
    if (!z) { if (++n > 40) clearInterval(q); return; } clearInterval(q); if (x) x.remove(); /* o alto é o da conta, como na janela do A receber (contas.js › cab, que só roda nas telas de contas): título, cliente, status, prazo e valor */
    var tt = z.querySelector('[data-dc-tpl="3500"]'), cl = z.querySelector('[data-dc-tpl="3502"] [data-v1-cli]'), st = z.querySelector('[data-dc-tpl="3504"] .sc-interp'); if (tt) { tt.title = c.titulo; (tt.querySelector('.sc-interp') || tt).textContent = c.titulo; } if (cl) cl.textContent = c.cli || ''; if (st) st.textContent = X.ctas ? X.ctas.sit(c) : c.st || '';
    [].forEach.call(z.querySelectorAll('[data-dc-tpl="3507"]'), function (k, i) { var v = (c.cels || [])[i], b = k.querySelector('[data-dc-tpl="3508"] .sc-interp'), w = k.querySelector('[data-dc-tpl="3509"] .sc-interp'); if (!v) { k.hidden = true; k.style.display = 'none'; return; } if (b) b.textContent = v.v; if (w) w.textContent = v.r; }); }, 100); }
  /* com todas as parcelas recebidas, a fatura fica como as pagas do exemplo (F-1170: «Cobrança Enviada», verde, sem Registrar pagamento nem Gerar boleto; o menu é o de finCabe, 08-financeiro-boleto.js, D-159) e diz quando
     foi recebida; a lista de Faturas e a página mudam juntas. O status «Paga» da produção (EnumStatusFatura) não existe no 2.0 (faturas.feature, «a Fatura não tem status de paga») */
  /* recebida em parte, a fatura «Sem cobrança» passa a ter a parcela dela (Em aberto, como a F-1181) e o bloco Cobrança mostra o que falta */
  X.fatParcial = parcial; function parcial(F) { var D = A.D(), f = (pega(D, 'financeiro.faturas') || []).filter(function (x) { return x.id === F; })[0], r = (pega(D, 'tabelas.faturas') || []).filter(function (x) { return x.n === F; })[0], t = A.E().tela || {}, cd = t.card && t.card.d;
    if (!f || !/Sem cobrança/i.test(f.st || '')) return; f._st0 = f._st0 || f.st; Object.assign(f, { st: 'Em aberto', cor: 'amarelo', icone: 'fin-aberta', crit: false }); if (!cd || cd.id !== F) X.detNova(); if (r) r.st = r.sit = 'Em aberto';
    if (cd && cd.id === F && cd !== f) Object.assign(cd, { _st0: cd._st0 || cd.st, st: f.st, cor: f.cor, icone: f.icone, crit: false }); if (cd && cd.id === F && t.card.tipo) t.card.tipo = Object.assign({}, t.card.tipo, { cor: f.cor, icone: f.icone, status: f.st });
    if (t.detalhe || t.id === 'faturas') X.cbx().desenha(); }
  X.fatQuita = quita; function quita(F) { var D = A.D(), f = (pega(D, 'financeiro.faturas') || []).filter(function (x) { return x.id === F; })[0], r = (pega(D, 'tabelas.faturas') || []).filter(function (x) { return x.n === F; })[0], t = A.E().tela || {};
    if (!f || f._quita) return; f._quita = 1; f._st0 = f._st0 || f.st; /* a página da fatura segue achada pelo status do exemplo (detPag, 11-detalhe) */ Object.assign(f, { st: 'Cobrança Enviada', cor: 'verde', icone: 'st-concluida', crit: false }); f.cels[0] = { v: 'Hoje', r: 'Recebida em', w: 96, tipo: 'data' }; if (!t.card || !t.card.d || t.card.d.id !== F) X.detNova();
    if (r) { r.st = 'Paga'; r.sit = 'Paga'; }
    var P = (D.detalhe || {}).paginas || {}, cd = t.card && t.card.d; Object.keys(P).forEach(function (k) { var c = P[k].cartao; if (k.split('|')[2] && k.split('|')[2].indexOf(F + ' ') === 0 && c) { c.status = f.st; if (c.celulas && c.celulas[0]) c.celulas[0] = ['Hoje', 'Recebida em']; } });
    if (cd && cd.id === F && cd !== f) Object.assign(cd, { _st0: cd._st0 || cd.st, st: f.st, cor: f.cor, icone: f.icone, crit: false, cels: f.cels });
    if (cd && cd.id === F && t.card.tipo) t.card.tipo = Object.assign({}, t.card.tipo, { cor: f.cor, icone: f.icone, status: f.st }); /* o cartão do alto lê a cor e o ícone do tipo do card (11-detalhe), não do dado */
    if (t.detalhe || t.id === 'faturas') X.cbx().desenha(); }
})();
/* D-152 (complemento, 21/12/2026): o que a conta do Financeiro grava (o contas.js, no teto de 100 KB, carrega este arquivo e chama ctaGrava e ctaBoleto): o Salvar do
   Editar, a Nova conta na lista, o pago em parte no card (EnumStatusContaPagar.cs:13) e o Gerar boleto com o CPF ou CNPJ do cadastro (Contratos/Recebimentos.cshtml:112-133;
   ContaReceberCommandHandler.cs:1226-1260). Regras em fluxo-de-caixa.feature (@D-152) */
(function () {
  var X = window.MOTOR_EXT, A = X && X.nfatApi; if (!A || X.ctaGrava) return;
  function contas() { return (A.D().financeiro || {}).contas || []; }
  function hojeI() { return String(A.D().HOJE || '2026-10-09').slice(0, 10); }
  function brD(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function num(s) { s = String(s || '').replace(/[^\d,.-]/g, ''); return Number(s.replace(/\./g, '').replace(',', '.')) || 0; }
  function redesenha() { if (X.cbx) X.cbx().desenha(); }
  function sec(c, rot, v) { var ab = c.ab = c.ab || {}, S = ab.secoes = ab.secoes || [], x = S.filter(function (y) { return y[0] === rot; })[0]; if (v === undefined) return x ? String(x[2] || '') : ''; if (x) x[2] = v; else S.splice(1, 0, [rot, 'esq', v]); }
  function curtos(c) { if (c.ab && c.cels) c.ab.curtos = c.cels.map(function (x) { return [x.v, x.r]; }); }
  /* o status pela data (o vocabulário de dados.json › financeiro.contas, como o 08f) */
  function stPor(c, iso) { var d = Math.round((new Date(iso + 'T12:00') - new Date(hojeI() + 'T12:00')) / 864e5), S = d < 0 ? ['Vencida', 'vermelho', 'fin-alerta', true] : d <= 7 && c.lado === 'pagar' ? ['Em breve', 'amarelo', 'st-aguardando', false] : ['Em dia', 'verde', 'st-concluida', false];
    c.st = S[0]; c.cor = S[1]; c.icone = S[2]; c.crit = S[3]; return { v: brD(iso), r: d < 0 ? 'Venceu em' : 'Vence em', w: 96, tipo: 'data' }; }
  function quitada(c) { return c.st === 'Paga' || /^(Paga em|Recebido em|Pago em)$/.test(((c.cels || [])[0] || {}).r || ''); }
  function rat(c, L) { if (L) { c.rateio = L.map(function (l) { return { c: l.c, p: l.p }; }); c.centroCusto = ''; } else delete c.rateio; } /* D-159, B7: rateada, a conta fica sem centro direto (RateioDaConta.cs) */
  X.ctaGrava = function (r) { var ed = r._ctasC ? r : r.querySelector('.v1ed[data-ctas-ed]'), c = ed && ed._ctasC, v; if (!c) return; /* r é a janela (.v1ed) que o 05g passa ao edTrava */
    var q = function (k) { var x = ed.querySelector('#ctas-e-' + k); return x && !x.disabled && !x.readOnly ? String(x.value).trim() : null; };
    var t0 = c.titulo, P = (A.D().detalhe || {}).paginas || {};
    if ((v = q('cr'))) c.cli = v; if ((v = q('ds'))) { c.titulo = v; if (sec(c, 'Descrição')) sec(c, 'Descrição', v); }
    if ((v = q('cp')) && /^\d{4}-\d\d/.test(v)) c.competencia = v.slice(5, 7) + '/' + v.slice(0, 4); if ((v = q('ob')) != null) c._ob = v;
    if ((v = q('vl')) && num(v) > 0 && c.cels && c.cels[1]) c.cels[1] = Object.assign({}, c.cels[1], { v: 'R$ ' + v });
    if ((v = q('vc')) && v !== ed._ctasVc0 && !quitada(c) && c.cels) { c.cels[0] = stPor(c, v); c._venc = v; }
    var rm = Object.keys(ed._ctaRem || {}); if (rm.length && c._pags) { c._pags = c._pags.filter(function (x, i) { return !ed._ctaRem[i]; }); var sa = 0; c._pags.forEach(function (x) { sa += (+x.v || 0) + (+x.a || 0); }); c.pago = Math.round(sa * 100) / 100; /* D-152 item 1: remover o pagamento volta a conta (modalContaPagar.js:481-498, a mesma conta do 08f) */
      if (quitada(c) && c.pago < num(((c.cels || [])[1] || {}).v || '0')) c.cels[0] = stPor(c, c._venc || hojeI()); }
    if ((v = q('cb'))) c.contaBancaria = v; if ((v = q('fp')) && sec(c, 'Forma de pagamento').indexOf(v) !== 0) sec(c, 'Forma de pagamento', v === 'Boleto' ? 'Boleto · ainda não gerado' : v);
    if ((v = q('ca')) != null) c.pre = v ? v + ' · ' : ''; if ((v = q('cc')) != null) c.centroCusto = v; if (ed._rt !== undefined) rat(c, ed._rt && ed._rt.L); curtos(c);
    /* a página da conta é a cópia achada pelo título (11-detalhe › detPag0): o cartão do alto passa a dizer o salvo, e o título novo segue achando a página */
    Object.keys(P).forEach(function (k) { var x = k.split('|'); if (x[2] !== t0 || !P[k].cartao) return; var pg = Object.assign({}, P[k], { cartao: Object.assign({}, P[k].cartao, { titulo: c.titulo, celulas: c.cels.map(function (y) { return [y.v, y.r]; }) }) }); P[k] = pg; x[2] = c.titulo; P[x.join('|')] = pg; });
    setTimeout(redesenha, 60); };
  /* a Nova conta: os valores na hora do Criar; criada, a janela fecha (ou zera, no «Salvar e criar outra») e a conta entra no começo da lista */
  window.addEventListener('click', function (e) { var CR = A.CR, t = e.target; if (!CR || CR.ed || !/^conta-a-(pagar|receber)$/.test(CR.ab || '') || !t.closest || !t.closest('#cr-aba [data-cr-criar], #cr-aba [data-fx-outra]')) return;
    var v = Object.assign({}, CR.val), lado = RegExp.$1; setTimeout(function () { if (document.getElementById('cr-aba') && A.CR.ab === 'conta-a-' + lado && A.CR.val['Descrição'] === v['Descrição']) return; var c = nova(v, lado); if (c && X.ctaRt) rat(c, X.ctaRt); }, 0); }, true);
  function nova(v, lado) { var pg = lado === 'pagar', L = contas(), cli = v[pg ? v['Entidade'] || 'Fornecedor' : 'Cliente'] || v['Fornecedor'] || v['Cliente'] || '', tit = String(v['Descrição'] || '').trim(), tot = num(v['Valor (R$)'] || v['Valor']), vc = v['Vencimento'] || hojeI();
    if (!cli || !tit || !(tot > 0)) return; var n = L.reduce(function (m, c) { return Math.max(m, +((/^cx(\d+)$/.exec(c.id) || [])[1] || 0)); }, 0) + 1, cod = L.reduce(function (m, c) { return Math.max(m, +c.codigo || 0); }, 0) + 1;
    var ja = 0, k; if (v['§ja']) for (k = 1; k <= Math.max(1, +v['§jaN'] || 1); k++) ja += num(v['§ja-v-' + k]); var fp = v['Forma de pagamento'] || '', ob = pg ? 'Compra a pagar' : 'Parcela a receber';
    var c = { obj: ob, titulo: tit, pre: v['Categoria'] && !/^Sem /.test(v['Categoria']) ? v['Categoria'] + ' · ' : '', cli: cli, link: true, alertas: [], id: 'cx' + n, codigo: String(cod), lado: lado, objAttr: pg ? 'A pagar' : 'A receber',
      mais: pg ? ['Pagar', 'Editar', 'Adicionar lembrete', 'Excluir'] : ['Registrar pagamento', 'Gerar boleto', 'Editar', 'Adicionar lembrete', 'Vincular', 'Excluir'], centroCusto: v['Centro de custo'] || '', contaBancaria: v['Conta bancária'] || '', _ob: v['Observação'] || '',
      competencia: /^\d{4}-\d\d/.test(v['Data de competência'] || '') ? v['Data de competência'].slice(5, 7) + '/' + v['Data de competência'].slice(0, 4) : '', _venc: /^\d{4}-\d\d-\d\d$/.test(vc) ? vc : '' }; /* D-152 item 1: o Pagar (08f › fpgVenc) lê o vencimento */
    c.cels = [ja >= tot ? { v: 'hoje', r: pg ? 'Paga em' : 'Recebido em', w: 96, tipo: 'data' } : stPor(c, vc), { v: A.brl(tot), r: 'Valor', w: 96, tipo: 'moeda' }]; if (ja >= tot) { c.st = 'Em dia'; c.cor = 'verde'; c.icone = 'st-concluida'; c.crit = false; } else if (ja > 0) c[pg ? 'pago' : 'recebido'] = ja;
    c.ab = { curtos: [], secoes: [['Descrição', 'esq', tit], ['Forma de pagamento', 'esq', fp === 'Boleto' ? 'Boleto · ainda não gerado' : fp || '—'], ['Onde', 'dir', ob + ' · ' + cli]] }; curtos(c);
    L.unshift(c); setTimeout(redesenha, 0); return c; }
  /* o card da conta paga em parte: «R$ pago» e «de R$ total», como o recebido em parte (08b › fxParcCard) */
  function parcPagar() { [].forEach.call(document.querySelectorAll('#conteudo [data-mt-card^="conta:"]'), function (k) { var c = contas().filter(function (x) { return 'conta:' + x.id === k.getAttribute('data-mt-card'); })[0], z = k.querySelectorAll('[data-ds-zona="celula"]')[1];
    if (!c || c.lado !== 'pagar' || !z || z.hasAttribute('data-cta-parc') || !(+c.pago > 0) || quitada(c)) return; var tot = num(((c.cels || [])[1] || {}).v), sp = [].filter.call(z.querySelectorAll('span'), function (s) { return !s.children.length; });
    var vv = sp.filter(function (s) { return s.textContent.trim() === A.brl(tot); })[0], rr = sp.filter(function (s) { return s.textContent.trim() === 'Valor'; })[0]; if (!vv) return;
    z.setAttribute('data-cta-parc', ''); vv.textContent = A.brl(+c.pago); if (rr) rr.textContent = 'de ' + A.brl(tot); z.title = 'Pago ' + A.brl(+c.pago) + ' de ' + A.brl(tot) + ' · Em aberto ' + A.brl(Math.max(0, tot - c.pago)); }); }
  /* o documento do cliente: CPF com 11 dígitos, CNPJ com 14 (o do cadastro; a parcela guarda o de quando foi criada) */
  function doc(c) { return String((A.cli(c.cli) || {}).doc || ''); }
  function docOk(c) { var n = doc(c).replace(/\D/g, '').length; return n === 11 || n === 14; }
  var ERRO = /CNPJ do cliente incompleto/;
  function docSync() { var mud = 0; contas().forEach(function (c) { if (c.lado !== 'receber' || quitada(c)) return;
    if (c.st === 'Erro' && ERRO.test(sec(c, 'Forma de pagamento')) && docOk(c)) { c._erro0 = { st: c.st, cor: c.cor, icone: c.icone, crit: c.crit, f: sec(c, 'Forma de pagamento') }; if (!c._st0) c._st0 = c.st; c.st = /^Venceu/.test(c.cels[0].r) ? 'Vencida' : 'Em dia'; c.cor = c.st === 'Em dia' ? 'verde' : 'vermelho'; c.icone = c.st === 'Em dia' ? 'st-concluida' : 'fin-alerta'; c.crit = c.st !== 'Em dia'; sec(c, 'Forma de pagamento', 'Boleto · ainda não gerado'); faixa(c, 1); mud = 1; }
    else if (c._erro0 && !docOk(c) && /^Boleto · ainda não gerado/.test(sec(c, 'Forma de pagamento'))) { var o = c._erro0; c.st = o.st; c.cor = o.cor; c.icone = o.icone; c.crit = o.crit; sec(c, 'Forma de pagamento', o.f); delete c._erro0; faixa(c, 0); mud = 1; } }); return mud; }
  /* a faixa «Erro no documento» da página vem da cópia (detalhe.paginas, achada pelo título): sai com o cadastro completo e volta se ele ficar incompleto */
  function faixa(c, tira) { var P = (A.D().detalhe || {}).paginas || {}; Object.keys(P).forEach(function (k) { var g = P[k]; if (k.split('|')[2] !== c.titulo) return; if (tira && /CNPJ/.test(JSON.stringify(g.alerta || ''))) { g._al0 = g.alerta; g.alerta = []; } else if (!tira && g._al0) { g.alerta = g._al0; delete g._al0; } }); }
  X.ctaNova = nova; /* D-152: a parcela da fatura (o Registrar pagamento abaixo; nova-fatura.js › fatCtas) e a conta da conciliação (conc-pendentes.js) */
  X.ctaVenc = function (c, v) { c.cels[0] = stPor(c, v); c._venc = v; curtos(c); }; if (!X.nfat && X.sob) X.sob('nfat', 'nova-fatura'); /* item 4: o fatCtas mora lá */
  X.ctaBoleto = function (c) { A.E().mais = null; var d = doc(c);
    if (!docOk(c)) { var cl = ((A.D().comercial || {}).clientes || []).filter(function (x) { return (x.nome || x.titulo) === c.cli; })[0];
      A.dialogo({ titulo: 'CNPJ do cadastro incompleto', efeito: 'O boleto sai com o CPF ou CNPJ do cadastro de ' + c.cli + ', e o de lá está incompleto (' + (d || 'vazio') + '). Corrija no cadastro do cliente e gere o boleto de novo.', rotulo: 'Editar cliente', acao: function () { if (cl && X.criar) X.criar('cliente', { editar: { nome: cl.nome || cl.titulo, cliente: cl }, val: {} }); } }); return; }
    var bt = !/^Boleto · (ainda )?não gerado/.test(sec(c, 'Forma de pagamento')); if (bt) return; docSync(); sec(c, 'Forma de pagamento', 'Boleto · gerado em ' + brD(hojeI()) + ' · ' + (d.replace(/\D/g, '').length === 11 ? 'CPF ' : 'CNPJ ') + d);
    if (c.st === 'Erro') { c.st = /^Venceu/.test(c.cels[0].r) ? 'Vencida' : 'Em dia'; c.crit = c.st !== 'Em dia'; c.cor = c.crit ? 'vermelho' : 'verde'; c.icone = c.crit ? 'fin-alerta' : 'st-concluida'; }
    c.temBoleto = true; if (X.aviso) X.aviso('Enviando recebimento para processar documento...'); setTimeout(function () { redesenha(); if (X.aviso) X.aviso('Boleto gerado com o ' + (d.replace(/\D/g, '').length === 11 ? 'CPF ' : 'CNPJ ') + d + '.'); }, 900); };
  /* D-152 (lista fechada, item 1): a baixa na página da conta e no Editar, como a lista «Pago» do modal (ModalContaPagar.cshtml:360-420); o Editar abre com o vencimento da conta */
  function baixas(c) { var pg = c.lado === 'pagar'; return ((pg ? c._pags : c._recs) || []).map(function (r) { var d = pg ? +r.ds || 0 : +r.d || 0; return { v: +r.v || 0, a: pg ? +r.a || 0 : Math.max(0, Math.round(((+r.l || 0) - (+r.v || 0) - d) * 100) / 100), d: d, data: r.data || '', conta: r.conta || '', forma: pg ? '' : r.forma || '', conc: !!r.conc }; }); }
  function baixasTab(c, est) { var B = baixas(c), pg = c.lado === 'pagar', th = function (t, n) { return '<th scope="col"' + (n ? ' class="ds-anx-n"' : '') + (est ? ' style="text-align:' + (n ? 'right' : 'left') + ';font-weight:400;padding:4px 8px"' : '') + '>' + t + '</th>'; }, td = function (t, n) { return '<td' + (n ? ' class="ds-anx-n"' : '') + (est ? ' style="text-align:' + (n ? 'right' : 'left') + ';padding:4px 8px"' : '') + '>' + A.esc(t) + '</td>'; };
    return B.length ? '<table class="ds-anx" aria-label="' + (pg ? 'Pagamentos' : 'Recebimentos') + ' da conta"' + (est ? ' style="width:100%;border-collapse:collapse"' : '') + '><thead><tr>' + th(pg ? 'Data de pagamento' : 'Data do recebimento') + th('Valor', 1) + th('Acréscimo', 1) + th('Desconto', 1) + th('Conta bancária') + (pg ? '' : th('Forma')) + '</tr></thead><tbody>' +
      B.map(function (x, i) { return '<tr data-cta-l="' + i + '">' + td(x.data) + td(A.brl(x.v), 1) + td(A.brl(x.a), 1) + td(A.brl(x.d), 1) + td(x.conta) + (pg ? '' : td(x.forma || '—')) + (est ? '<td style="padding:4px 8px">' + (x.conc ? 'Conciliado' : '<button type="button" class="cr-b0" data-cta-rem="' + i + '">Excluir</button>') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>' : ''; }
  function baixasPag() { var t = A.E().tela, d = t && t.detalhe && t.card && t.card.d, c = d && /^cx\d+$/.test(d.id || '') && contas().filter(function (x) { return x.id === d.id; })[0], p = document.querySelector('#conteudo .det-pag .det-corpo'); if (!c || !p) return;
    var h = baixasTab(c), S = p.querySelector('[data-cta-pags]'); if (S && S._h === h) return; if (S) S.remove(); if (!h) return;
    var ref = [].filter.call(p.querySelectorAll('section.det-bl'), function (s) { var x = s.querySelector('h3'); return x && /^Cadastro da conta/.test(x.textContent.trim()); })[0];
    var sc = document.createElement('section'); sc.className = 'det-bl'; sc.setAttribute('data-cta-pags', ''); sc._h = h; sc.innerHTML = '<div class="det-blcab"><h3>' + (c.lado === 'pagar' ? 'Pagamentos' : 'Recebimentos') + '</h3></div>' + h;
    if (ref) ref.after(sc); else p.insertBefore(sc, p.firstChild); }
  function baixasEd(n) { var hs = document.querySelector('#acx-camada .acx-host'), r = hs && hs.shadowRoot, ed = r && r.querySelector('[data-ctas-ed]'); if (!hs) return; if (!ed) { if ((n || 0) < 20) setTimeout(function () { baixasEd((n || 0) + 1); }, 100); return; }
    if (ed.hasAttribute('data-cta-pg')) return; var c0 = ed._fxD, t = A.E().tela, id = (c0 && c0.id) || (t && t.card && t.card.d && t.card.d.id), c = contas().filter(function (x) { return x.id === id; })[0]; if (!c) return; ed.setAttribute('data-cta-pg', '');
    var vc = r.querySelector('#ctas-e-vc'); if (vc && /^\d{4}-\d\d-\d\d$/.test(c._venc || '') && vc.value !== c._venc) { vc.value = c._venc; ed._ctasVc0 = c._venc; }
    if (c.lado !== 'pagar') return; /* a conta a receber já edita os recebimentos no Editar (contas.js, D-152 achado 5) */ ed._ctaRem = {};
    ed.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cta-rem]'); if (!b) return; e.preventDefault(); var i = b.getAttribute('data-cta-rem'), tr = b.closest('tr'), sai = !ed._ctaRem[i];
      if (sai) ed._ctaRem[i] = 1; else delete ed._ctaRem[i]; tr.style.textDecoration = sai ? 'line-through' : ''; tr.style.opacity = sai ? '.6' : ''; b.textContent = sai ? 'Desfazer' : 'Excluir'; var s0 = ed.querySelector('[data-v1ab-pri], [data-feito]'); if (s0) { s0.disabled = false; s0.removeAttribute('aria-disabled'); } });
    var h = baixasTab(c, 1), vl = r.querySelector('#ctas-e-vl'), g = vl && vl.closest('fieldset, section, .v1ed-g, [data-v1ed-grupo]') || (vl && vl.parentNode && vl.parentNode.parentNode); if (!h || !g) return;
    g.insertAdjacentHTML('afterend', '<div data-cta-pags="" style="margin-top:var(--md-sys-space-12)"><p style="font-weight:700;margin:0 0 var(--md-sys-space-4)">' + (c.lado === 'pagar' ? 'Pago' : 'Recebido') + '</p>' + h + '</div>'); }
  var fila = 0; new MutationObserver(function () { if (fila) return; fila = requestAnimationFrame(function () { fila = 0; parcPagar(); if (docSync()) redesenha(); baixasPag(); baixasEd(); }); }).observe(document.body, { childList: true, subtree: true });
  parcPagar(); if (docSync()) redesenha();
})();
