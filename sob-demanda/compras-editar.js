/* ===== compras-editar (sob demanda) ===== 12/12/2026, 2ª passada da conferência, volta 49 (PM do Financeiro; compras.feature, «Editar a compra»; D-43, D-44, D-109).
   O «Editar» da compra («Mais opções» da página e o «Editar» do bloco «Cadastro da compra») abre a compra inteira na janela da Nova compra (compras.js), como a produção
   (Views/Compras/Compra.cshtml em modo edição, comprasDetalhe.js:595-609 ConfigurarTelaEdicaoCompras; ComprasController.cs; AtualizarCompraValidator.cs):
   - código, descrição, data, fornecedor, categoria, centro de custo, observações, produtos, desconto, frete, outras despesas e parcelas editáveis; o CPF/CNPJ vem do cadastro
     do fornecedor, travado (SecaoLateral.cshtml:152), e a empresa fica fixa na compra que veio de NF-e (:6 e :54-64). Fornecedor, categoria e centro: os três <select> só têm
     a classe que a edição esconde, mas o select2 (comprasPagamentos.js:307-308; campoCentroCusto.js:24-56) deixa a caixa à vista e o servidor grava os três
     (auvo.internal ComprasMapperRoutines.cs:89-94); D-44 e item 23 de a-definir-CAD-3.md;
   - com parcela paga (ViewBag.PossuiRecebimentosPagos), a condição, o valor, o vencimento e a conta de todas as parcelas e o desconto travam (Pagamento.cshtml:49-126,
     Observacoes.cshtml:48-50); produtos, frete e outras despesas seguem editáveis;
   - Salvar pergunta «Você tem certeza que deseja salvar as alterações?» e diz «Compra atualizada com sucesso!»; Cancelar pergunta «Você tem certeza?» · «Você tem certeza que deseja cancelar a edição? Todas as alterações serão perdidas.» (comprasDetalhe.js:125-128).
   A compra de exemplo não traz a lista de produtos: a janela abre com um produto só, o da descrição, com a quantidade dela («· 4 un.») e o valor da compra.
   O gancho (carrega este arquivo e o compras.js) fica em motor/08o-financeiro-compras-ganchos.js. */
(function () { 'use strict'; var X = window.MOTOR_EXT, CPX = X && X.cpnApi, I = X && X.cpnInt; if (!CPX || !I || X.cpe) return;
  var CPN = I.CPN, pega = CPX.pega, stBr = CPX.stBr, stM = CPX.stM, stN = CPX.stN, stR = CPX.stR, stHoje = CPX.stHoje, stContasB = CPX.stContasB, stEmps = CPX.stEmps, stDoc = CPX.stDoc, stDig = CPX.stDig;
  function iso(br) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(br || '').trim()); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function item(id) { return (pega(CPX.D, 'admin.compras') || []).filter(function (x) { return x.id === id; })[0]; }
  function pagK(it) { return 'Compra|' + it.st + '|' + it.titulo; }
  function pagina(it) { var P = pega(CPX.D, 'detalhe.paginas') || {}; return P[pagK(it) + '|' + it.sub] || P[pagK(it)] || null; }
  function folha(pg, bloco, rot) { var b = pg && (pg.blocos || []).filter(function (x) { return x.t === bloco; })[0], F = (b && b.folhas) || [];
    for (var i = 0; i < F.length - 1; i++) if (F[i].k === 'r' && F[i].x === rot) { var v = F[i + 1].x; return v === '—' ? '' : v; } return ''; }
  function curto(it, rot) { var x = ((it.ab || {}).curtos || []).filter(function (k) { return k[1] === rot; })[0]; return x && x[0] !== '—' ? x[0] : ''; }
  /* as parcelas da compra, do texto do card: «1 de 2 · vence 05/09/2026 · R$ 490,00 · Paga em 05/09/2026 · 2 de 2 · …» */
  function parcelas(it) { var t = String((((it.ab || {}).secoes || [])[0] || [])[2] || '').split(' · PARCELAS · ')[1] || '', R = /\d+ de \d+ · vence (\d{2}\/\d{2}\/\d{4}) · R\$\s?([\d.,]+)(?: · Paga em (\d{2}\/\d{2}\/\d{4}))?/g, m, L = [];
    while ((m = R.exec(t))) L.push({ v: CPX.fxBR(m[2]), venc: iso(m[1]), paga: m[3] || '' }); return L; }
  function monta(id) { var it = item(id); if (!it) return null; var c = CPN.L.filter(function (x) { return x.id === id; })[0], pp = parcelas(it), pg = pagina(it), cs = stContasB(), W;
    var pago = pp.some(function (p) { return p.paga; }) || it.st === 'Quitada' || it.st === 'Em dia';
    if (c) W = { cod: c.cod, desc: c.desc, emp: c.emp, forn: c.forn, doc: stDoc(c.doc), cat: c.cat || '', cc: c.cc || '', data: c.data, obs: c.obs || '', resp: c.resp || '', nfe: c.nfe || '', chave: c.chave, origem: c.origem, /* D-114 */
      prods: c.prods.map(function (p) { return Object.assign({}, p); }), dscT: c.dscT || 'R$', dsc: c.dsc || '', frete: c.frete || '', outras: c.outras || '',
      parc: c.parc.map(function (p, i) { return { v: p.v, venc: p.venc, conta: p.conta, paga: (pp[i] || {}).paga || '' }; }) };
    else { var tot = stR(pp.reduce(function (a, p) { return a + p.v; }, 0)) || CPX.fxBR(String(((it.cel || [])[1] || [])[0] || '').replace(/R\$\s?/, '')) || 0, nm = it.titulo, q = 1,
        mq = /^(.*?) · (\d+) (?:un\.|caixas?|cilindros?|rolos?)$/.exec(nm), co = curto(it, 'Conta bancária'); if (cs.indexOf(co) < 0) co = cs[0] || '';
      if (mq && Math.abs(stR(tot / +mq[2]) * +mq[2] - tot) < 0.005) { nm = mq[1]; q = +mq[2]; }
      W = { cod: it.cod, desc: it.titulo, emp: stEmps()[0].nome, forn: it.sub, doc: I.docDe(it.sub), cat: curto(it, 'Categoria') || folha(pg, 'Cadastro da compra', 'Categoria'),
        cc: folha(pg, 'Cadastro da compra', 'Centro de custo'), data: iso(it.dataC), obs: folha(pg, 'Cadastro da compra', 'Observação'), amostra: 1, imp: !!it.origemCompra && it.origemCompra !== 'Lançamento manual', /* a compra que veio de NF-e (Importação de XML ou Captura automática) é a que, na produção, tem ChaveNFe (SecaoLateral.cshtml:6 e :54-64) */
        prods: [{ nome: nm, q: q, custo: stR(tot / q), preco: stR(tot / q), manter: true }], dscT: 'R$', dsc: '', frete: '', outras: '',
        parc: (pp.length ? pp : [{ v: tot, venc: iso(it.dataC), paga: '' }]).map(function (p) { return { v: p.v, venc: p.venc, conta: co, paga: p.paga }; }) }; }
    return Object.assign(W, { ed: id, sit: it.st, pago: pago, totParc: I.tot(W), err: {}, sujo: false, tentou: 0 }); }
  function abre(id) { var W = monta(id); if (W) I.abre(null, W); }
  /* ---------- salvar: a lista, o card aberto, a página, a compra da sessão e as contas a pagar dela ---------- */
  function salva(W) { var D = CPX.D, id = W.ed, it = item(id); if (!it) return; var h = stHoje(), cod0 = it.cod, t0 = it.titulo, k0 = pagK(it), forn0 = it.sub, forn = String(W.forn).trim(), es = stEmps();
    var cod = String(W.cod).trim(), desc = String(W.desc).trim(), tot = I.tot(W), sub = I.sub(W), dsc = I.dsc(W), n = W.parc.length;
    var P = W.parc.map(function (p) { return { v: p.v, venc: p.venc, conta: p.conta, paga: p.paga }; }), pr = P.filter(function (p) { return !p.paga; })[0], cb = (pr || P[0]).conta;
    /* D-112 (13/12/2026, veredito A da conferência de tela, por delegação do PM do Financeiro; corrige lacuna da produção, precisa de desenvolvimento): com parcela paga,
       a diferença do novo total vai só às parcelas em aberto, em partes iguais; a paga fica com o valor pago. Recusa quando todas estão pagas e o total muda, e quando as
       abertas ficariam com zero ou menos. Na produção o novo total se divide por todas, inclusive a paga (ComprasCommandHandler.cs:225-245; comprasDetalhe.js:317-334) */
    if (W.pago) { var r2 = function (x) { return Math.round(x * 100) / 100; }, soma = r2(P.reduce(function (a, p) { return a + (+p.v || 0); }, 0));
      if (Math.abs(r2(tot - soma)) >= 0.01) { var Ab = P.filter(function (p) { return !p.paga; }), pagoV = r2(soma - Ab.reduce(function (a, p) { return a + (+p.v || 0); }, 0)), resto = r2(tot - pagoV);
        if (!Ab.length) { CPX.acxAviso('Todas as parcelas estão pagas: o valor total da compra não pode mudar.'); return; }
        var cada = Math.floor(resto * 100 / Ab.length) / 100; if (cada <= 0) { CPX.acxAviso('O novo total (' + stM(tot) + ') não cobre o que já foi pago (' + stM(pagoV) + '). Ajuste os valores da compra.'); return; }
        Ab.forEach(function (p, i) { p.v = i === Ab.length - 1 ? r2(resto - cada * (Ab.length - 1)) : cada; }); } }
    var c = CPN.L.filter(function (x) { return x.id === id; })[0], ses = c && !c.amostra, st = it.st, cc0 = (c ? c.cc : folha(pagina(it), 'Cadastro da compra', 'Centro de custo')) || '';
    if (ses && !W.pago) { var vc = P.some(function (p) { return p.venc < h; }); st = vc ? 'Vencida' : 'A pagar'; Object.assign(it, { st: st, cor: vc ? 'vermelho' : 'amarelo', icone: vc ? 'admin-ponta-vencida' : 'admin-ponta-a-pagar', critico: vc }); }
    var lin = P.map(function (p, i) { return (i + 1) + ' de ' + n + ' · vence ' + stBr(p.venc) + ' · ' + stM(p.v) + ' · ' + (p.paga ? 'Paga em ' + p.paga : p.venc < h ? 'Vencida' : 'A pagar'); });
    var prods = W.prods.map(function (p) { return { nome: p.nome, q: +p.q || 0, custo: +p.custo || 0, preco: +p.preco || 0, manter: !!p.manter }; });
    var nc = { id: id, cod: cod, desc: desc, forn: forn, doc: stDig(W.doc), emp: W.emp || es[0].nome, cat: W.cat, cc: W.cc, data: W.data, obs: W.obs, resp: W.resp || '', nfe: W.nfe || '', prods: prods, parc: P.map(function (p) { return { v: p.v, venc: p.venc, conta: p.conta }; }),
      tot: tot, dscT: W.dscT, dsc: W.dsc, frete: W.frete, outras: W.outras, origem: W.origem || (c && c.origem) || 'Lançamento manual' };
    if (c) Object.assign(c, nc); else CPN.L.push(Object.assign(nc, { amostra: 1 }));
    /* a lista */
    Object.assign(it, { cod: cod, titulo: desc, sub: forn, dataC: stBr(W.data), cel: [pr ? [stBr(pr.venc).slice(0, 5), 'Próximo vencimento', 'contagem'] : ['', '', ''], [stM(tot), 'Valor', 'moeda']] });
    var ab = it.ab = it.ab || {}; ab.curtos = (ab.curtos || []).map(function (k) { return k[1] === 'Código' ? [cod, k[1]] : k[1] === 'Categoria' ? [W.cat || '—', k[1]] : k[1] === 'Conta bancária' ? [cb, k[1]] : k; });
    ab.secoes = ab.secoes || [['Descrição', 'esq', '']]; ab.secoes[0] = [ab.secoes[0][0], ab.secoes[0][1], desc + ' · PARCELAS · ' + lin.join(' · ')];
    if (forn !== forn0) (ab.secoes || []).forEach(function (x) { if (x[0] === 'Contato') x[2] = String(x[2]).split(forn0).join(forn); });
    if (ab.ultima) ab.ultima = ab.ultima.replace(/^Compra em \d{2}\/\d{2}/, 'Compra em ' + stBr(W.data).slice(0, 5));
    /* o card aberto */
    var A = (D.aberto && D.aberto.itens) || {}, o = A['Compra|' + t0];
    if (o) { delete A['Compra|' + t0]; A['Compra|' + desc] = o; o.curtos = ab.curtos; (o.esq || []).forEach(function (b) { if (b.b === 'Descrição') b.it = [{ p: desc }]; if (b.b === 'Parcelas') b.it = [{ cx: lin.map(function (t) { return { t: t }; }) }]; });
      if (forn !== forn0) { (o.dir || []).forEach(function (b) { (b.it || []).forEach(function (x) { (x.pes || []).forEach(function (p) { if (p.nome === forn0) p.nome = forn; }); }); }); if (o.rod && o.rod.meta === forn0) o.rod.meta = forn; }
      if (o.rod && o.rod.txt) o.rod.txt = o.rod.txt.replace(/^Compra em \d{2}\/\d{2}/, 'Compra em ' + stBr(W.data).slice(0, 5)); }
    /* a página */
    var PG = pega(D, 'detalhe.paginas') || {}, pg = PG[k0 + '|' + forn0] || PG[k0];
    if (pg) { var k1 = 'Compra|' + st + '|' + desc, al = !!PG[k0]; delete PG[k0 + '|' + forn0]; if (PG[k0] === pg) delete PG[k0]; PG[k1 + '|' + forn] = pg; if (al) PG[k1] = pg;
      pg.nome = 'Compra ' + desc; Object.assign(pg.cartao || {}, { titulo: desc, sub: forn, status: st, celulas: it.cel.map(function (x) { return [x[0], x[1]]; }) });
      var B = pg.blocos = pg.blocos || [], bl = function (t) { return B.filter(function (x) { return x.t === t; })[0]; }, poe = function (t, folhas, n1, depois) { var b = bl(t);
        if (b) { b.folhas = folhas; if (n1 != null) b.n = n1; return; } var j = B.indexOf(bl(depois)); B.splice(j < 0 ? B.length : j + 1, 0, { lado: 'principal', t: t, n: n1 == null ? '' : n1, acoes: [], folhas: folhas }); };
      poe('Parcelas', lin.map(function (t, i) { return { x: t + '\nVer conta a pagar', k: 'b', l: 17, w: 919, y: i * 42 }; }), null, 'Vínculos');
      poe('Produtos', prods.map(function (p, i) { return { x: p.nome + ' · ' + String(p.q).replace('.', ',') + ' un. · custo ' + stM(p.custo) + ' · preço de venda ' + stM(p.preco) + ' · ' + stM(p.q * p.custo), k: 'v', l: 17, w: 919, y: i * 24, fw: 0 }; }), String(prods.length), 'Parcelas');
      poe('Cadastro da compra', I.G([['Código', cod], ['Descrição', desc], ['Fornecedor', forn], ['CPF/CNPJ', W.doc], ['Categoria', W.cat], ['Centro de custo', W.cc], ['Observação', W.obs]].concat(es.length > 1 ? [['Empresa', nc.emp]] : []), 4, 226, 50), null, 'Produtos');
      poe('Valores', I.G([['Subtotal', stM(sub)], ['Desconto', dsc ? stM(dsc) + (W.dscT === '%' ? ' (' + stN(+W.dsc) + '%)' : '') : ''], ['Frete', +W.frete ? stM(+W.frete) : ''], ['Outras despesas', +W.outras ? stM(+W.outras) : ''], ['Valor total', stM(tot)]], 4, 226, 50), null, 'Cadastro da compra');
      if (forn !== forn0) [bl('Contato')].forEach(function (b) { (b && b.folhas || []).forEach(function (x) { x.x = String(x.x).split(forn0).join(forn); }); });
      var sn = bl('Situação e números'), F = (sn && sn.folhas) || []; for (var i = 0; i < F.length - 1; i++) { if (F[i].k !== 'r') continue; if (F[i].x === 'Data da compra') F[i + 1].x = stBr(W.data); if (F[i].x === 'Conta bancária') F[i + 1].x = cb; if (F[i].x === 'Parcelas') F[i + 1].x = P.filter(function (p) { return p.paga; }).length + ' de ' + n + (n > 1 ? ' pagas' : ' paga'); } }
    /* as contas a pagar ligadas à compra (Fluxo de caixa › A pagar): sem parcela paga, a compra da sessão refaz as dela; senão, só o código, a descrição, a categoria e o fornecedor */
    var CT = pega(D, 'financeiro.contas'), lig = (CT || []).filter(function (x) { return x.vinculo && x.vinculo.tipo === 'compra' && x.vinculo.cod === cod0; });
    if (ses && !W.pago && CT) { lig.forEach(function (x) { CT.splice(CT.indexOf(x), 1); }); I.contas(c); }
    else lig.forEach(function (x, i) { x.vinculo.cod = cod; x.titulo = desc + (lig.length > 1 ? ' (' + (i + 1) + '/' + lig.length + ')' : ''); if (/^cpn-/.test(x.id || '')) x.codigo = cod + '.' + (i + 1);
      if (!(x.rateio || []).length && (!x.centroCusto || x.centroCusto === cc0)) x.centroCusto = W.cc || ''; /* D-159, B7: a conta que acompanhava o centro da compra muda com ela, em aberto ou paga (ComprasCommandHandler.cs:439-464) */
      /* D-112 (veredito A): a conta em aberto acompanha o fornecedor, a categoria e o valor novos; a paga fica como foi paga (na produção nenhuma conta já criada muda de fornecedor nem de categoria, ComprasCommandHandler.cs:253 e :255) */
      var pgx = (P[i] && P[i].paga) || x.st === 'Paga' || (((x.cels || [])[0] || {}).r === 'Paga em'); if (pgx) return; x.pre = W.cat ? W.cat + ' · ' : ''; x.cli = forn; if (forn0 && forn !== forn0) { var tr = function (o) { Object.keys(o).forEach(function (k) { var v = o[k]; if (typeof v === 'string') o[k] = v.split(forn0).join(forn); else if (v && typeof v === 'object') tr(v); }); }; tr(x); (pega(D, 'areas.Financeiro.cards') || []).forEach(function (cd) { var im = String(cd.item || ''); if (t0 && im.indexOf(t0) === 0 && im.indexOf(forn0) >= 0) tr(cd); }); var PGc = pega(D, 'detalhe.paginas') || {}; Object.keys(PGc).forEach(function (k) { if (k.indexOf('Compra a pagar|') === 0 && t0 && k.indexOf(t0) >= 0 && PGc[k] && typeof PGc[k] === 'object') tr(PGc[k]); }); } /* o fornecedor antigo sai também da seção «Onde», das outras linhas do card e da página da conta (areas.Financeiro.cards e detalhe.paginas «Compra a pagar|…»: linha do alto e «Fornecedor» do Cadastro da conta; conferência, 13/12) */
      if (W.pago && P[i]) { var vm = stM(P[i].v); ((x.cels || [])[1] || {}).v = vm; if (x.ab && x.ab.curtos && x.ab.curtos[1]) x.ab.curtos[1][0] = vm; } });
    /* a página guarda uma cópia do card de quando foi aberta (E.tela.card, o mesmo do DET.origem): recebe o que mudou */
    var tc = CPX.tela && CPX.tela.card; if (tc && tc.d && tc.d !== it && tc.d.id === id) Object.assign(tc.d, it);
    CPN.de = null; I.fecha(); CPX.acxAviso('Compra atualizada com sucesso!'); CPX.abreTela('detalhe/compra/' + id); }
  /* D-152 (22/12/2026, item a): o «Pagar» da compra é o do Fluxo de caixa (ganchos em motor/08o-financeiro-compras-ganchos.js, cpgPaga). cur(id): a primeira conta a pagar em aberto
     da compra vira a conta da janela (FX.cur); a compra do exemplo sem conta ganha a conta de cada parcela em aberto (a produção lança uma por parcela ao criar a compra).
     sync(): a lista, o card aberto e a página da compra mostram as parcelas e a situação das contas (paga, paga em parte com o que falta, em aberto; tudo pago, Quitada) */
  var PCR = /(\d+) de (\d+) · vence (\d\d\/\d\d\/\d{4}) · (R\$ [\d.,]+) · ([^·]+)/g;
  function quit(c) { return c.st === 'Paga' || /^(Paga em|Recebido em)$/.test(((c.cels || [])[0] || {}).r || ''); }
  function pcs(it) { var t = ((it.ab && it.ab.secoes && it.ab.secoes[0]) || [])[2] || '', m, o = []; PCR.lastIndex = 0; while ((m = PCR.exec(t))) o.push({ i: +m[1], n: +m[2], venc: m[3], v: m[4], s: m[5].trim() }); return o; }
  function cts(it) { return (pega(CPX.D, 'financeiro.contas') || []).filter(function (x) { return x.vinculo && x.vinculo.tipo === 'compra' && String(x.vinculo.cod) === String(it.cod); }); }
  function liga(it) { var cs = cts(it), P = pcs(it), L = pega(CPX.D, 'financeiro.contas'), h = stHoje(), cat = curto(it, 'Categoria');
    if (!cs.length && L && !it._cpg && !/Quitada/.test(it.st)) { it._cpg = 1; P.forEach(function (p) { if (/^Paga em/.test(p.s)) return; var vi = iso(p.venc), vc = vi < h, dd = Math.round(Math.abs(new Date(vi + 'T12:00') - new Date(h + 'T12:00')) / 864e5), ti = it.titulo + (p.n > 1 ? ' (' + p.i + '/' + p.n + ')' : ''), c0 = vc ? [dd + ' dias', 'Venceu há'] : [p.venc.slice(0, 5), 'Vence em'];
      L.push({ obj: 'Compra a pagar', st: vc ? 'Vencida' : 'Em dia', cor: vc ? 'vermelho' : 'verde', icone: vc ? 'fin-alerta' : 'st-concluida', crit: vc, titulo: ti, pre: cat ? cat + ' · ' : '', cli: it.sub, link: true,
        cels: [{ v: c0[0], r: c0[1], w: 96, tipo: 'data' }, { v: p.v, r: 'Valor', w: 96, tipo: 'moeda' }], alertas: [], mais: ['Pagar', 'Editar', 'Adicionar lembrete', 'Excluir'], id: 'cpg-' + it.id + '-' + p.i, codigo: it.cod + '.' + p.i,
        vinculo: { tipo: 'compra', cod: String(it.cod) }, pago: 0, lado: 'pagar', centroCusto: folha(pagina(it), 'Cadastro da compra', 'Centro de custo'), _venc: vi, _pc: p.i, ab: { curtos: [c0, [p.v, 'Valor']], secoes: [['Descrição', 'esq', ti], ['Onde', 'dir', 'Compra a pagar · ' + it.sub]] }, objAttr: 'A pagar' }); }); cs = cts(it); }
    var ab = P.filter(function (p) { return !/^Paga em/.test(p.s); }); cs.forEach(function (c, j) { if (c._pc == null && ab[j]) c._pc = ab[j].i; }); return cs; }
  function cur(id) { var it = item(id), c = it && liga(it).filter(function (x) { return !quit(x); })[0]; if (c) X.cbx().FX.cur = c.id; X.ctas || X.sob('ctas', 'contas'); /* D-159 (B2): o alto do Pagar */ return c ? c.id : null; }
  function stP(c) { if (quit(c)) { var g = c._pags || []; return 'Paga em ' + (g.length ? g[g.length - 1].data : ''); }
    var P = c._prev, f = Math.max(0, stR((P ? P.v + P.a - P.ds : CPX.fxBR(((c.cels || [])[1] || {}).v)) - (+c.pago || 0)));
    return +c.pago > 0 ? 'Paga parcialmente, falta ' + stM(f) : c.st === 'Vencida' ? 'Vencida' : 'A pagar'; }
  function sync() { var h = stHoje(), D = CPX.D; (pega(D, 'admin.compras') || []).forEach(function (it) { var c0 = cts(it); if (!c0.some(function (c) { return c._pags; })) return; var cs = liga(it).filter(function (c) { return c._pc != null; });
    var P = pcs(it), t = it.ab.secoes[0][2].split(' · PARCELAS · ')[0], st0 = it.st; P.forEach(function (p) { var c = cs.filter(function (x) { return x._pc === p.i; })[0]; if (c) p.s = stP(c); });
    var lin = P.map(function (p) { return p.i + ' de ' + p.n + ' · vence ' + p.venc + ' · ' + p.v + ' · ' + p.s; }), ab = P.filter(function (p) { return !/^Paga em/.test(p.s); }), nx = ab[0], k = P.length - ab.length;
    var S = !nx ? ['Quitada', 'cinza', 'st-concluida', false] : iso(nx.venc) < h ? ['Vencida', 'vermelho', 'admin-ponta-vencida', true] : k || /parcial/.test(nx.s) ? ['Em dia', 'verde', 'st-concluida', false] : ['A pagar', 'amarelo', 'admin-ponta-a-pagar', false];
    it.st = S[0]; it.cor = S[1]; it.icone = S[2]; it.critico = S[3]; it.cel[0] = nx ? [nx.venc.slice(0, 5), 'Próximo vencimento', 'contagem'] : ['', '', '']; if (!nx) it.menu = 'm2'; it.ab.secoes[0][2] = t + ' · PARCELAS · ' + lin.join(' · ');
    var o = ((D.aberto || {}).itens || {})['Compra|' + it.titulo]; if (o) (o.esq || []).forEach(function (b) { if (b.b === 'Parcelas') b.it = [{ cx: lin.map(function (x) { return { t: x }; }) }]; });
    var tc = CPX.tela && CPX.tela.card; if (tc && tc.d && tc.d !== it && tc.d.id === it.id) Object.assign(tc.d, it);
    var PG = pega(D, 'detalhe.paginas') || {}, ks = Object.keys(PG).filter(function (x) { var y = x.split('|'); return y[0] === 'Compra' && y[2] === it.titulo && (!y[3] || y[3] === it.sub); }), pg = PG[ks.filter(function (x) { return x.split('|')[1] === st0; })[0] || ks[0]];
    if (!pg) return; ks.forEach(function (x) { delete PG[x]; }); PG['Compra|' + it.st + '|' + it.titulo] = PG['Compra|' + it.st + '|' + it.titulo + '|' + it.sub] = pg;
    Object.assign(pg.cartao || {}, { status: it.st, celulas: it.cel.map(function (x) { return [x[0], x[1]]; }) }); if (!nx && pg.mais) pg.mais = pg.mais.filter(function (x) { return x !== 'Pagar'; });
    (pg.blocos || []).forEach(function (b) { var F = b.folhas || []; if (b.t === 'Parcelas') b.folhas = lin.map(function (x, i) { return { x: x + '\nVer conta a pagar', k: 'b', l: 17, w: 919, y: i * 42 }; });
      if (b.t === 'Situação e números') for (var i = 0; i < F.length - 1; i++) { if (F[i].k !== 'r') continue; if (F[i].x === 'Parcelas') F[i + 1].x = k + ' de ' + P.length + (P.length > 1 ? ' pagas' : ' paga'); if (F[i].x === 'Próximo vencimento') F[i + 1].x = nx ? nx.venc.slice(0, 5) : '—';
        if (/^(Vence em|Venceu há|Paga em)$/.test(F[i].x)) { var q = nx ? Math.round((new Date(iso(nx.venc) + 'T12:00') - new Date(h + 'T12:00')) / 864e5) : 0; F[i].x = !nx ? 'Paga em' : q < 0 ? 'Venceu há' : 'Vence em'; F[i + 1].x = nx ? Math.abs(q) + (Math.abs(q) === 1 ? ' dia' : ' dias') : P[P.length - 1].s.slice(8, 13); } } }); }); }
  X.cpe = { abre: abre, salva: salva, cur: cur, sync: sync, pinta: function () { var id = X.cpeFila; X.cpeFila = null; if (id) abre(id); } };
  X.cpe.pinta(); sync(); /* o pedido que esperou este arquivo */
})();
