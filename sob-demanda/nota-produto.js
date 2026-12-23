/* sob-demanda/nota-produto.js · a nota fiscal de produto (NF-e) avulsa, «+ Novo › Nova nota fiscal». Grupo 3 das Notas fiscais (10/12/2026, PM do Financeiro).
   O formulário está em telas/criar.json › objetos › nota-fiscal; aqui fica o que ele não diz sozinho. O motor (13b-criar-nota-servico.js, nfeCarrega) carrega
   este arquivo só quando a nota abre, para não pesar no primeiro carregamento (D-105 item 2 do PM do Financeiro: carregar sob demanda o que dá). Ele usa o
   motor pela ponte window.MOTOR_EXT.nfeApi. Regras: notas-fiscais.feature, cenários da nota de produto. Produção (Auvo_Suite origin/master c17dc60b82):
   NotaFiscal/ProdutoModal.cshtml (PM), Scripts/Pages/nota-fiscal/notaFiscalProduto.js (NP), formasPagamentoNFe.js (FPJ), faturas/pagamentosNFeProduto.js (PG),
   notafiscalTributacaoProduto.js (TRJ), descontoGlobalNFe.js (DG), descontoItemNFe.js e outrasDespesasNFe.js.
   - destinatário: o cliente traz CPF/CNPJ e telefone (NP:117-159); Contribuinte «Isento» desliga a inscrição estadual (NP:92-103); Data de cadastro = hoje (NP:76);
   - natureza: preenche tipo, finalidade e indicador de presença e recalcula a tributação dos produtos; a natureza sem cobrança sugere «90 - Sem pagamento» (FPJ:441-454);
     indicador «Não se aplica» com finalidade que não é Complementar nem Ajuste passa a «Outros» (NP:1144-1151);
   - produtos: só produtos, sem item avulso; sem dado fiscal, «Indisponível» (TC:669-671); a tributação de cada produto fica nas seções «Tributação do produto»,
     com «Produto anterior», «Próximo produto» e «Produto X de N» (TB:169-188); os grupos do ICMS aparecem pelo código (TRJ); DIFAL e II como a produção;
   - totais, outras despesas, desconto global, formas de pagamento, parcelas e troco (PM:594-860; FPJ; PG:589-726);
   - bloqueios ao criar e, só em «Criar e transmitir», regime, presença e e-mail (NP:282-427); «Pré-visualizar DANFE» (PM:884; previaDanfeNFe.js). */
(function () {
  'use strict';
  var A = window.MOTOR_EXT && window.MOTOR_EXT.nfeApi; if (!A) return;
  var CR = A.CR, $ = A.$, esc = A.esc, crT = A.crT, brl = A.LI.brl, AB = 'nota-fiscal', UF_EMP = 'SC';
  function eh() { return CR.ab === AB && (!CR.ed || !!CR.ed.nota) && !CR.pilha; } /* 10/12: também no «Editar» da nota (sob-demanda/nota-detalhe.js), que abre esta aba preenchida */
  function sn() { return A.ex('simples'); }
  function num(v) { var t = String(v == null ? '' : v).replace(/[^\d,.-]/g, ''); if (!t) return 0; if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isFinite(n) ? n : 0; }
  function r2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function dec(n) { return brl(n).replace('R$ ', ''); }
  function cod(v) { return crT(v).split(' - ')[0]; }
  function ob() { return CR.j && CR.j.objetos[AB]; }
  function campos() { var o = ob(), l = []; if (!o) return l; o.grupos.forEach(function (g) { l = l.concat(g.campos); }); (o.mais || []).forEach(function (m) { l = l.concat(m.campos || []); }); return l; }
  function campo(r) { return campos().filter(function (c) { return c.rotulo === r; })[0]; }
  function opt(r, c) { var f = campo(r); return f ? (f.opcoes || []).filter(function (x) { return cod(x) === String(c); })[0] || '' : ''; }
  function sanfs() { return ((ob() || {}).mais || []).filter(function (m) { return /^Tributação do produto/.test(m.titulo); }); }
  var TRIBC = [], TRIB = [];
  function tribs() { if (!TRIB.length) sanfs().forEach(function (m) { (m.campos || []).forEach(function (c) { if (c.rotulo) { TRIBC.push(c); TRIB.push(c.rotulo); } }); }); return TRIB; }

  /* dado fiscal do produto (cadastro do produto, aba Tributação): NCM e origem; o produto sem NCM aparece «Indisponível».
     D-150, complemento (21/12): o produto é o da base da D-147 (motor 10r, catItens) e o dado fiscal é o do cadastro: falta, se a linha de Configurações › Produtos diz
     «Falta …» e o Editar não completou (MOTOR_EXT.pjFalta, o mesmo da etiqueta da fatura, 13-aberto-fatura.js); NCM e origem vêm da aba «Dados fiscais» do cadastro
     (telas/acoes/abas-cadastro.json › produtos). Era uma tabela fixa pelos produtos de catalogoItens, que saíram */
  var FAB = null; try { window.MOTOR_EXT.plApi.pj.abJ().then(function (j) { FAB = j; }); } catch (e) {}
  function fisV(nm, r) { var it = FAB && FAB.itens && FAB.itens[nm], ks = FAB ? FAB.campos.map(function (c, i) { return c.k === r ? i : -1; }).filter(function (i) { return i >= 0; }) : [], v = '';
    if (it) Object.keys(it).forEach(function (tb) { (it[tb] || []).forEach(function (s) { (s.c || []).forEach(function (y) { if (ks.indexOf(y[0]) >= 0 && y[1] && !v) v = y[1]; }); }); }); return v; }
  function fisDe(id) { var X = window.MOTOR_EXT, c = id && X.catItens(0, 1).filter(function (x) { return x.id === id && x.tipo === 'Produto'; })[0], l = c && c._l; if (!l) return null;
    var f = (l.d || []).filter(function (x) { return /^Falta /.test(x); })[0]; if (f && X.pjFalta) f = X.pjFalta(l, f); if (f) return null;
    var nm = l._t0 != null ? l._t0 : String(l.t); return [fisV(nm, 'NCM').replace(/\D/g, ''), +(fisV(nm, 'Origem').match(/^\d+/) || [0])[0]]; }
  var NAT = { 'Venda de mercadoria': { cfop: '102', cst: '00', csosn: '102', icms: 17, pc: '01', pis: 0.65, cof: 3 },
    'Remessa em garantia': { cfop: '949', cst: '41', csosn: '400', icms: 0, pc: '49', pis: 0, cof: 0, semCob: 1 } };
  var MAN = 'Valor editado manualmente — não será recalculado. Limpe o campo para voltar ao cálculo automático.';
  var MSG = { 'Cliente': 'Informe o nome cliente', 'CPF/CNPJ': 'Informe o cpf ou cnpj', 'E-mail': 'Informe um email válido', 'Logradouro': 'Informe o endereço', 'Número': 'Informe o número',
    'Bairro': 'Informe o bairro', 'CEP': 'Informe um cep válido', 'UF': 'Informe o estado', 'Município': 'Informe o município', 'Contribuinte ICMS': 'Informe o contribuinte do ICMS',
    'Natureza da operação': 'Informe a natureza da operação', 'Tipo da operação': 'Informe o tipo da operação', 'Finalidade': 'Informe a finalidade' };

  /* estado de cada nota aberta: T = tributação por produto (chave do item), M = valores editados à mão, P = formas de pagamento, E = erros por campo, G = aviso geral */
  var T = {}, M = {}, P = [], E = {}, G = '', sel = null, imp = false;
  /* a lista de itens não guarda chave (LI.limpa tira o _k): a chave do produto é o cadastro e a ordem dele entre os iguais («p1#1», «p1#2») */
  function itens() { var c = {}; return (CR.itens || []).map(function (it) { var b = it.ref || it.nome; c[b] = (c[b] || 0) + 1; return Object.assign({}, it, { _k: b + '#' + c[b] }); }); }
  function itTot(it) { var b = (+it.q || 0) * (+it.u || 0); return r2(Math.max(0, b - (+it.d || 0))); } /* 12/12 (volta 42): desconto do item em R$ (descontoItemNFe.js) */
  function get(k, r) { return k === sel ? CR.val[r] : (T[k] || {})[r]; }
  function put(k, r, v) { if (k === sel) { CR.val[r] = v; var x = $('#cr-aba [data-cr-v="' + r + '"]'); if (x && x.type !== 'radio') x.value = v; } else (T[k] = T[k] || {})[r] = v; }
  function padrao(it) {
    var n = NAT[CR.val['Natureza da operação']] || {}, f = fisDe(it.ref) || ['', 0], tot = itTot(it), p = {};
    tribs(); TRIBC.forEach(function (c) { p[c.rotulo] = c.valor != null ? c.valor : ''; });
    p['Origem'] = opt('Origem', f[1]); p['Unidade'] = it.un || 'un'; p['NCM'] = f[0]; p['Código do produto (SKU)'] = String(it.ref || '').toUpperCase();
    if (n.cfop) p['Código CFOP'] = opt('Código CFOP', ((CR.val['UF'] || UF_EMP) === UF_EMP ? '5.' : '6.') + n.cfop); /* D-145: o CFOP é uma opção da lista («5.102 - …»), como na produção */
    if (sn()) { if (n.csosn) p['CSOSN do ICMS'] = opt('CSOSN do ICMS', n.csosn); }
    else if (n.cst) { p['CST do ICMS'] = opt('CST do ICMS', n.cst); if (n.icms) p['Alíquota do ICMS (%)'] = dec(n.icms); }
    if (n.pc) { var pc = sn() ? '49' : n.pc; p['CST do PIS'] = opt('CST do PIS', pc); p['CST do COFINS'] = opt('CST do COFINS', pc);
      if (!sn() && n.pis) { p['Alíquota do PIS (%)'] = dec(n.pis); p['Alíquota do COFINS (%)'] = dec(n.cof); } }
    p.__tot = tot; p.__bru = r2((+it.q || 0) * (+it.u || 0)); p.__q = +it.q || 0; return p; } /* as bases saem do item em calcula() */
  /* 20/12 (D-145, conferência da parte 1, ajuste 1; produção: Auvo_Suite 3880a5fbad, Scripts/Pages/nota-fiscal/notafiscalTributacaoProduto.js, compoeBasesDaTributacao
     :3314, compoeBaseDoIcmsSt :3516, calculeValorIcmsSt :3504, apliqueReducaoECalculeValorIcms :3564, calcularValor :3699): as bases saem do item e os valores da alíquota.
     - IPI: base = valor bruto do item (sem o desconto); no tipo «Em valor», a base é digitada e o valor é quantidade × valor unitário.
     - ICMS: base = valor líquido (+ IPI quando consumidor final); não se compõe no Simples Nacional e no MEI (B-68). Valor = base × (1 − % redução) × alíquota.
     - ICMS-ST: só com CST de ST, fora do Simples, e com modalidade escolhida que não seja 0 ou 5 (informada); base = líquido + IPI, × (1 + MVA), × (1 − redução ST);
       valor = base ST × alíquota ST − valor do ICMS, nunca negativo.
     - FCP: base = base do ICMS já reduzida, quando a alíquota do FCP é maior que zero.
     - PIS e COFINS: base = líquido, fora do tipo «Em valor» (aí valor = quantidade × valor unitário).
     - IBS/CBS: base = líquido, sem CST ou com CST que calcula (000, 010, 011, 200, 220, 221, 222, 510, 515); IS ad valorem: base = líquido.
     - Alíquota em branco deixa o valor em branco; alíquota 0 digitada vale zero. Base ou valor digitado à mão fica (M) até a pessoa limpar o campo.
     O frete, o seguro e as outras despesas rateados não entram: o protótipo não rateia esses valores por item. */
  var MANUAL = ['Base de cálculo do IPI', 'Base de cálculo do ICMS', 'Base de cálculo ST', 'Base de cálculo FCP', 'Base de cálculo do PIS', 'Base de cálculo do COFINS', 'Base de cálculo do IBS/CBS', 'Base de cálculo do Imposto Seletivo',
    'Valor do IPI', 'Valor do ICMS', 'Valor ICMS-ST', 'Valor FCP', 'Valor do PIS', 'Valor do COFINS', 'Valor IBS-UF', 'Valor IBS-Mun', 'Valor CBS', 'Valor total IBS', 'Valor do Imposto Seletivo', 'Valor crédito SN'];
  var CALC_GATILHO = /^(Alíquota|% Redução|% MVA|Modalidade da BC ST|Tipo de cálculo|Valor unitário)/;
  var CALC_IBS = /^(000|010|011|200|220|221|222|510|515)$/;
  function calcula(k) { var t = T[k] || {}, mm = M[k] || {}, liq = t.__tot || 0, bru = t.__bru != null ? t.__bru : liq, q = t.__q || 0, s = function (r) { return String(get(k, r) == null ? '' : get(k, r)).trim(); };
    function base(r, v) { if (mm[r]) return num(s(r)); put(k, r, dec(r2(v))); return r2(v); }
    function val(al, b, r) { if (mm[r]) return num(s(r)); if (!s(al)) { put(k, r, ''); return 0; } var v = r2(b * num(s(al)) / 100); put(k, r, dec(v)); return v; }
    function porQ(u, r) { if (mm[r]) return num(s(r)); if (!s(u)) { put(k, r, ''); return 0; } var v = r2(q * num(s(u))); put(k, r, dec(v)); return v; }
    var cIc = cod(s(sn() ? 'CSOSN do ICMS' : 'CST do ICMS'));
    var vIpi = s('Tipo de cálculo do IPI') === 'Em valor' ? porQ('Valor unitário do IPI', 'Valor do IPI') : val('Alíquota do IPI (%)', base('Base de cálculo do IPI', bru), 'Valor do IPI');
    var bIc = sn() ? num(s('Base de cálculo do ICMS')) : base('Base de cálculo do ICMS', liq + (CR.val['Consumidor final'] === 'Sim' ? vIpi : 0)), red = num(s('% Redução da BC')), bRed = red > 0 ? r2(bIc * (1 - red / 100)) : bIc;
    var vIc = val('Alíquota do ICMS (%)', bRed, 'Valor do ICMS');
    var mSt = cod(s('Modalidade da BC ST'));
    if (!sn() && /^(10|30|60|70|90|201|202|203|500|900)$/.test(cIc) && mSt && !/^(0|5)$/.test(mSt)) { var bs = liq + vIpi, mva = num(s('% MVA ST')), rs = num(s('% Redução BC ST')); if (mva > 0) bs *= 1 + mva / 100; if (rs > 0) bs *= 1 - rs / 100; base('Base de cálculo ST', bs); }
    if (!mm['Valor ICMS-ST']) { var aSt = num(s('Alíquota ICMS ST (%)')); if (!s('Alíquota ICMS ST (%)')) put(k, 'Valor ICMS-ST', ''); else if (aSt > 0) put(k, 'Valor ICMS-ST', dec(r2(Math.max(0, num(s('Base de cálculo ST')) * aSt / 100 - vIc)))); }
    if (num(s('Alíquota FCP (%)')) > 0) base('Base de cálculo FCP', bRed); val('Alíquota FCP (%)', num(s('Base de cálculo FCP')), 'Valor FCP');
    [['PIS', 'do PIS'], ['COFINS', 'do COFINS']].forEach(function (x) { if (s('Tipo de cálculo ' + x[1]) === 'Em valor') porQ('Valor unitário ' + x[1], 'Valor ' + x[1]); else val('Alíquota ' + x[1] + ' (%)', base('Base de cálculo ' + x[1], liq), 'Valor ' + x[1]); });
    var cIb = cod(s('CST do IBS/CBS')), bIb = !cIb || CALC_IBS.test(cIb) ? base('Base de cálculo do IBS/CBS', liq) : num(s('Base de cálculo do IBS/CBS'));
    var iu = val('Alíquota IBS-UF (%)', bIb, 'Valor IBS-UF'), im = val('Alíquota IBS-Mun (%)', bIb, 'Valor IBS-Mun'); val('Alíquota CBS (%)', bIb, 'Valor CBS');
    if (!mm['Valor total IBS']) put(k, 'Valor total IBS', s('Valor IBS-UF') || s('Valor IBS-Mun') ? dec(r2(iu + im)) : '');
    if (CR.val['Tipo de cálculo do IS'] !== 'Ad rem' || k !== sel) val('Alíquota do Imposto Seletivo (%)', base('Base de cálculo do Imposto Seletivo', liq), 'Valor do Imposto Seletivo');
    val('Alíquota de crédito (%)', liq, 'Valor crédito SN'); }
  function guarda() { if (sel == null || !T[sel]) return; tribs().forEach(function (r) { T[sel][r] = CR.val[r] == null ? '' : CR.val[r]; }); }
  function carrega(k) { sel = k; tribs().forEach(function (r) { CR.val[r] = (T[k] || {})[r] == null ? '' : T[k][r]; }); CR.ajuda = CR.ajuda || {};
    MANUAL.forEach(function (r) { if ((M[k] || {})[r]) CR.ajuda[r] = MAN; else delete CR.ajuda[r]; }); }
  function recalcula() { guarda(); M = {}; var s0 = sel; sel = null; /* o item aberto também calcula pela tabela T, não pelo formulário (antes os valores dele ficavam vazios) */
    itens().forEach(function (it) { T[it._k] = padrao(it); calcula(it._k); }); if (s0 != null) carrega(s0); }
  /* acompanha a lista de produtos: produto novo recebe a tributação da natureza e do cadastro; mudou o valor do produto, as bases que seguiam o valor acompanham */
  function sinc() { var L = itens(), ks = L.map(function (it) { return it._k; }), mudou = false;
    L.forEach(function (it) { var k = it._k, nt = itTot(it);
      if (!T[k]) { T[k] = padrao(it); if (k === sel) carrega(k); calcula(k); mudou = true; return; }
      var nb = r2((+it.q || 0) * (+it.u || 0)), nq = +it.q || 0; if (T[k].__tot !== nt || T[k].__bru !== nb || T[k].__q !== nq) { T[k].__tot = nt; T[k].__bru = nb; T[k].__q = nq; calcula(k); } }); /* as bases que não foram digitadas acompanham o item (calcula) */
    Object.keys(T).forEach(function (k) { if (ks.indexOf(k) < 0) { delete T[k]; delete M[k]; } });
    if (sel != null && ks.indexOf(sel) < 0) { sel = null; tribAb = false; }
    if (sel == null && ks.length) { carrega(ks[0]); mudou = true; }
    return mudou; }
  /* os grupos do ICMS aparecem pelo código (TRJ); o II só com origem estrangeira, fora do Simples e do MEI (TRJ:2552-2570) */
  function marcas() { var s = sn(), c = cod(CR.val[s ? 'CSOSN do ICMS' : 'CST do ICMS']), o = cod(CR.val['Origem']), F = {
      '§Simples Nacional': s, '§Crédito SN': s && /^(101|201|900)$/.test(c), '§ICMS próprio': s ? c === '900' : /^(00|10|20|51|70|90)$/.test(c),
      '§ICMS ST': s ? /^(201|202|203|900)$/.test(c) : /^(10|30|70|90)$/.test(c), '§Desoneração': !s && /^(20|30|40|41|50|70|90)$/.test(c), '§Diferimento': !s && c === '51', '§ICMS retido': s ? c === '500' : c === '60' }, ib = cod(CR.val['CST do IBS/CBS']), CALC = /^(000|010|011|200|220|221|222|510|515)$/.test(ib);
    /* D-145: os blocos do IBS/CBS por CST, como a matriz da produção (notafiscalTributacaoProduto.js:3937-3965 e apliqueMatrizIbsCbs): sem CST, tudo à vista */
    F['§IBS devolução'] = !ib || CALC; F['§IBS redução'] = !ib || /^(011|200|222|515)$/.test(ib); F['§IBS diferimento'] = !ib || /^(510|515)$/.test(ib);
    F['§IBS monofásico'] = /^(220|221|620)$/.test(ib); F['§IBS transferência'] = ib === '800'; F['§IBS ajuste'] = ib === '811'; F['§IS ad rem'] = CR.val['Tipo de cálculo do IS'] === 'Ad rem'; F['§IS ad valorem'] = !F['§IS ad rem'];
    var mud = false; Object.keys(F).forEach(function (k) { var v = F[k] ? 'Sim' : ''; if ((CR.val[k] || '') !== v) mud = true; CR.val[k] = v; }); imp = !s && /^(1|2|6|7)$/.test(o); return mud; }
  function difal() { if ((CR.val['UF'] || UF_EMP) === UF_EMP) return 'DIFAL não aplicável — a operação é dentro do mesmo estado.';
    if (CR.val['Consumidor final'] !== 'Sim') return 'DIFAL não aplicável — o destinatário não é consumidor final.';
    if (CR.val['Contribuinte ICMS'] !== '1 - Não contribuinte') return 'DIFAL não aplicável — destinatário é contribuinte do ICMS.'; return ''; }

  /* ----- formas de pagamento (_FormasPagamentoNFeSection.cshtml; FPJ; PG) ----- */
  var FORMAS = ['01 - Dinheiro', '02 - Cheque', '03 - Cartão de Crédito', '04 - Cartão de Débito', '05 - Cartão da Loja (Private Label), Crediário Digital, Outros Crediários', '10 - Vale Alimentação', '11 - Vale Refeição',
    '12 - Vale Presente', '13 - Vale Combustível', '14 - Duplicata Mercantil', '15 - Boleto Bancário', '16 - Depósito Bancário', '17 - Pagamento Instantâneo (PIX) - Dinâmico', '18 - Transferência bancária, Carteira Digital',
    '19 - Programa de fidelidade, Cashback, Crédito Virtual', '20 - Pagamento Instantâneo (PIX) - Estático', '21 - Crédito em Loja', '22 - Pagamento Eletrônico não Informado - falha de hardware do sistema emissor',
    '23 - Pagamento Instantâneo (PIX) - Automático', '24 - TEF - (Book Transfer)', '90 - Sem pagamento', '99 - Outros'];
  var BAND = ['01 - Visa', '02 - Mastercard', '03 - American Express', '04 - Sorocred', '05 - Diners Club', '06 - Elo', '07 - Hipercard', '08 - Aura', '09 - Cabal', '10 - Alelo', '11 - Banes Card', '12 - CalCard',
    '13 - Credz', '14 - Discover', '15 - GoodCard', '16 - GreenCard', '17 - Hiper', '18 - JCB', '19 - Mais', '20 - MaxVan', '21 - Policard', '22 - RedeCompras', '23 - Sodexo', '24 - ValeCard', '25 - Verocheque',
    '26 - VR', '27 - Ticket', '99 - Outros'];
  var IND = ['À vista', 'A prazo', 'Sem Pagamento'], INST = /^(01|04|10|11|12|13|16|17|18|20|23)$/, GEN = /^(outros?|pagamentos?|diversos|outra forma|n\/?a)$/i;
  function pgNovo(f, v) { return { f: f || '01 - Dinheiro', v: v || '', ind: cod(f) === '90' ? 'Sem Pagamento' : 'À vista', ti: '', b: '', cnpj: '', aut: '', desc: '', n: '1', parc: [] }; }
  function pgVis() { var f = CR.val['Finalidade'] || ''; return f === '' || f === '1 - Normal'; }
  function semPg() { return P.length && P.every(function (p) { return cod(p.f) === '90'; }); }
  function soma() { return r2(P.reduce(function (a, p) { return a + num(p.v); }, 0)); }
  function somaParc(p) { return r2(p.parc.reduce(function (a, q) { return a + num(q.v); }, 0)); }
  function sel1(id, rot, L, v, at, dis) { return '<div class="cr-c"><label for="' + id + '">' + esc(rot) + '</label><select id="' + id + '" ' + at + '>' + L.map(function (x) {
    return '<option' + (x === v ? ' selected' : '') + (dis && dis(x) ? ' disabled' : '') + (x === '' ? ' value="">Escolha' : '>' + esc(x)) + '</option>'; }).join('') + '</select></div>'; }
  function inp1(id, rot, v, at, x) { return '<div class="cr-c"><label for="' + id + '">' + esc(rot) + '</label><input id="' + id + '" type="' + (x && x.date ? 'date' : 'text') + '" autocomplete="off" value="' + esc(v) + '" ' + at + (x && x.ro ? ' readonly' : '') + (x && x.max ? ' maxlength="' + x.max + '"' : '') + (x && x.ph ? ' placeholder="' + esc(x.ph) + '"' : '') + '></div>'; }
  function pgLinha(p, i) { var c = cod(p.f), id = 'nfe-p' + i, a = function (k) { return 'data-nfe-p="' + i + '" data-nfe-k="' + k + '"'; }, h = '<div class="nfe-pl" role="group" aria-label="Pagamento ' + (i + 1) + '"><div class="nfe-lin">';
    h += sel1(id + 'f', 'Forma de pagamento', [''].concat(FORMAS), p.f, a('f')) + inp1(id + 'v', 'Valor (R$)', p.v, a('v') + ' inputmode="decimal"', { ro: c === '90', ph: '0,00' }) +
      sel1(id + 'i', 'Indicador de pagamento', IND, p.ind, a('ind'), function (x) { return x === 'A prazo' && INST.test(c); }) +
      (i ? '<button type="button" class="cr-b2 nfe-x" data-nfe-x="' + i + '" aria-label="Remover o pagamento ' + (i + 1) + '"><span class="ms" aria-hidden="true">delete</span></button>' : '<span></span>') + '</div>';
    if (c === '03' || c === '04') h += '<div class="nfe-sub">' + sel1(id + 'ti', 'Tipo de integração', ['', '1 - TEF integrado', '2 - Não integrado (POS)'], p.ti, a('ti')) + sel1(id + 'b', 'Bandeira', [''].concat(BAND), p.b, a('b')) +
      inp1(id + 'c', 'CNPJ credenciadora', p.cnpj, a('cnpj') + ' inputmode="numeric"', { max: 14 }) + inp1(id + 'a', 'Nº autorização', p.aut, a('aut'), { max: 20 }) +
      (cod(p.ti) === '1' ? '<div class="d nfe-larga">CNPJ da Credenciadora e Nº de Autorização são obrigatórios quando Tipo de Integração = TEF integrado.</div>' : '') + '</div>';
    if (c === '99') h += '<div class="nfe-sub">' + inp1(id + 'd', 'Descrição do meio', p.desc, a('desc'), { max: 60 }) + '<div class="d nfe-larga">Descreva o meio específico usado (ex.: \'Ticket Car\', \'Sodexo Gourmet\'). Não use termos genéricos como \'Outros\' ou \'Pagamento\' - a SEFAZ rejeita descrições pouco específicas.</div></div>';
    if (p.ind === 'A prazo') { h += '<div class="nfe-parc"><span class="lb">Parcelas do pagamento</span><div class="nfe-ger">Gerar <input class="nfe-n" ' + a('n') + ' inputmode="numeric" maxlength="2" value="' + esc(p.n) + '" aria-label="Quantidade de parcelas"> parcelas iguais <button type="button" class="cr-b2" data-nfe-gerar="' + i + '">Gerar</button></div>';
      p.parc.forEach(function (q, j) { var b = 'data-nfe-p="' + i + '" data-nfe-q="' + j + '" data-nfe-k="'; h += '<div class="nfe-lin nfe-pq"><span class="nfe-nq">' + (j + 1) + '</span>' + inp1(id + 'q' + j + 'd', 'Data de vencimento', q.d, b + 'd"', { date: 1 }) + inp1(id + 'q' + j + 'v', 'Valor (R$)', q.v, b + 'v" inputmode="decimal"', { ph: '0,00' }) +
        '<button type="button" class="cr-b2 nfe-x" data-nfe-xq="' + i + ':' + j + '" aria-label="Remover a parcela ' + (j + 1) + '"><span class="ms" aria-hidden="true">delete</span></button></div>'; });
      h += '<div><button type="button" class="cr-b2" data-nfe-addq="' + i + '">Adicionar parcela</button></div><div class="d" role="alert" data-nfe-palerta="' + i + '"></div></div>'; }
    return h + '</div>'; }
  function pgHtml() { return '<div class="nfe-acoes"><button type="button" class="cr-b2" data-nfe-dividir>Dividir igualmente</button><button type="button" class="cr-b2" data-nfe-addp>Adicionar pagamento</button></div>' + P.map(pgLinha).join(''); }
  function pgPinta(foco) { var cx = $('#cr-aba [data-nfe-pg]'); if (!cx) return; cx.innerHTML = pgHtml(); alertas(); if (foco) { var f = $('#cr-aba ' + foco); if (f) f.focus(); } }
  function alertas() { P.forEach(function (p, i) { var al = $('#cr-aba [data-nfe-palerta="' + i + '"]'); if (!al) return; var s = somaParc(p), v = num(p.v);
    al.textContent = p.parc.length && s !== r2(v) ? 'A soma das parcelas (' + brl(s) + ') difere do valor do pagamento a prazo (' + brl(v) + ').' : ''; }); }
  /* Gerar: vencimentos mensais a partir de hoje + 1 mês, a última parcela fica com os centavos (FPJ:683-707) */
  function gerar(p) { var n = Math.min(Math.max(parseInt(p.n, 10) || 1, 1), 60), v = num(p.v), base = Math.floor(v / n * 100) / 100, h = A.perHoje().split('-'), L = [];
    for (var j = 0; j < n; j++) { var d = new Date(+h[0], +h[1] - 1 + j + 1, +h[2], 12); L.push({ d: d.toISOString().slice(0, 10), v: dec(j === n - 1 ? r2(v - base * (n - 1)) : base) }); } p.n = String(n); p.parc = L; }

  /* ----- totais (PM:782-860): o total soma frete, seguro e outras despesas e tira o desconto global, nessa ordem ----- */
  function conta() { var L = itens(), sub = 0, di = 0, ibs = 0, cbs = 0;
    L.forEach(function (it) { var b = (+it.q || 0) * (+it.u || 0); sub += b; di += Math.min(b, +it.d || 0); ibs += num(get(it._k, 'Valor IBS-UF')) + num(get(it._k, 'Valor IBS-Mun')); cbs += num(get(it._k, 'Valor CBS')); });
    var od = CR.val['Outras despesas acessórias'] === 'Sim' ? (CR.val['Distribuir outras despesas'] === 'Por item' ? L.reduce(function (a, it) { return a + num(get(it._k, 'Outras despesas do produto (R$)')); }, 0) : num(CR.val['Valor total de outras despesas (R$)'])) : 0;
    var t = { sub: r2(sub), di: r2(di), fr: CR.val['Informar frete'] === 'Sim' ? num(CR.val['Valor do frete (R$)']) : 0, sg: CR.val['Informar seguro'] === 'Sim' ? num(CR.val['Valor do seguro (R$)']) : 0, od: r2(od), dg: num(CR.val['Desconto global (R$)']), ibs: r2(ibs), cbs: r2(cbs) };
    t.tot = r2(Math.max(t.sub - t.di + t.fr + t.sg + t.od - t.dg, 0)); t.pg = pgVis(); t.soma = soma(); t.dif = r2(t.soma - t.tot);
    t.din = P.some(function (p) { return cod(p.f) === '01'; }); t.troco = t.din && t.soma > t.tot ? r2(t.soma - t.tot) : 0; return t; }
  /* D-140 (20/12/2026): os totais numa faixa no fim, «Resumo da nota», como a produção (ProdutoModal.cshtml:779-860): a Diferença verde quando fecha e vermelha quando não fecha; o Valor total em destaque à direita */
  function caixa(t) { var cel = function (r, v, x, c) { return '<div class="nfe-rc' + (c ? ' ' + c : '') + '"' + (x ? ' title="' + esc(x) + '"' : '') + '><span>' + esc(r) + '</span><b>' + brl(v) + '</b></div>'; };
    var inf = 'Informativo durante a transição da Reforma Tributária — não compõe o Valor Total da nota.';
    var h = '<div class="nfe-faixa" role="group" aria-label="Totais da nota fiscal">' + cel('Subtotal dos produtos', t.sub) + cel('Descontos', r2(t.di + t.dg)) +
      (t.fr ? cel('Frete', t.fr) : '') + (t.od ? cel('Outras despesas', t.od) : '') + (t.sg ? cel('Seguro', t.sg) : '') + (t.ibs || t.cbs ? cel('Total IBS', t.ibs, inf) + cel('Total CBS', t.cbs, inf) : '');
    if (t.pg) h += cel('Soma dos pagamentos', t.soma) + cel('Diferença', t.dif, '', t.dif === 0 ? 'nfe-ok' : 'nfe-dif') + (t.troco ? cel('Troco', t.troco, 'Troco só é calculado quando há pagamento em Dinheiro (01) e o valor pago excede o total da NF-e.') : '');
    h += cel('Valor total da NF-e', t.tot, '', 'nfe-total') + '</div>';
    if (t.pg && !semPg() && t.dif !== 0 && !(t.dif > 0 && t.din)) h += '<div class="d nfe-erro" role="alert">A soma das formas de pagamento (' + brl(t.soma) + ') não fecha com o valor total da NF-e (' + brl(t.tot) + '). Ajuste os valores ou adicione troco em Dinheiro.</div>';
    if (G) h += '<div class="d nfe-erro" role="alert" tabindex="-1" data-nfe-erro>' + G + '</div>';
    return h; }
  function totais() { if (!eh()) return; var t = conta(); if (P.length === 1 && P[0].auto && cod(P[0].f) !== '90') { var v = dec(t.tot); if (P[0].v !== v) { P[0].v = v; var x = $('#cr-aba [data-nfe-p="0"][data-nfe-k="v"]'); if (x) x.value = v; t = conta(); } }
    var cx = $('#cr-aba [data-nfe-totais]'); if (cx) cx.innerHTML = caixa(t); alertas(); rodape();
    var od = $('#cr-aba [data-cr-v="Valor total de outras despesas (R$)"]'); if (od) { var pi = CR.val['Distribuir outras despesas'] === 'Por item'; od.readOnly = pi; if (pi) { od.value = dec(t.od); CR.val['Valor total de outras despesas (R$)'] = od.value; } var dd = od.closest('.cr-c').querySelector('.d'); if (dd) dd.textContent = pi ? '(soma dos itens)' : campo('Valor total de outras despesas (R$)').ajuda; }
    resumos(t); }
  function resumo(tit, txt) { CR.val['§' + tit] = txt; var sp = $('#cr-aba [data-cr-sanf="' + tit + '"] > button > span'); if (sp) { sp.textContent = txt; sp.title = txt; } }
  function resumos(t) { var L = itens(), i = L.map(function (it) { return it._k; }).indexOf(sel), pre = L.length > 1 && i >= 0 ? 'Produto ' + (i + 1) + ' de ' + L.length + ': ' : '', s = sn();
    if (L.length) { resumo('Tributação do produto · Identificação', pre + ['NCM ' + (CR.val['NCM'] || '—'), 'CFOP ' + (cod(CR.val['Código CFOP']) || '—')].join(', '));
      var ic = cod(CR.val[s ? 'CSOSN do ICMS' : 'CST do ICMS']); resumo('Tributação do produto · ICMS', pre + (ic ? (s ? 'CSOSN ' : 'CST ') + ic : 'sem situação tributária'));
      resumo('Tributação do produto · PIS e COFINS', pre + 'PIS ' + (cod(CR.val['CST do PIS']) || '—') + ', COFINS ' + (cod(CR.val['CST do COFINS']) || '—'));
      resumo('Tributação do produto · IPI', pre + (cod(CR.val['CST do IPI']) ? 'CST ' + cod(CR.val['CST do IPI']) : 'nenhum informado'));
      resumo('Tributação do produto · IBS/CBS (Reforma Tributária)', pre + (cod(CR.val['CST do IBS/CBS']) ? 'CST ' + cod(CR.val['CST do IBS/CBS']) : 'nenhum informado')); }
  }

  /* ----- desenho: o que o formulário comum não tem, posto depois de cada desenho ----- */
  function css() { if (document.getElementById('nfe-css')) return; var st = document.createElement('style'); st.id = 'nfe-css'; st.textContent =
    '#cr-aba[data-cr="nota-fiscal"] .li-busca .li-in{padding-left:36px}#cr-aba [data-cr-campo="Natureza da operação"]{position:relative}#cr-aba [data-nfe-nat]{position:absolute;top:0;right:0}#cr-aba [data-nfe-pg]{grid-column:1/-1;display:grid;gap:var(--md-sys-space-12)}' +
    '#cr-aba .nfe-acoes{display:flex;gap:var(--md-sys-space-8);flex-wrap:wrap}#cr-aba .nfe-pl{display:grid;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-campo);border-radius:8px}' +
    '#cr-aba .nfe-lin{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto;gap:var(--md-sys-space-8);align-items:end}' +
    '#cr-aba .nfe-sub{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-8)}#cr-aba .nfe-larga{grid-column:1/-1}' +
    '#cr-aba .nfe-parc{display:grid;gap:var(--md-sys-space-8)}#cr-aba .nfe-ger{display:flex;gap:var(--md-sys-space-8);align-items:center;flex-wrap:wrap}#cr-aba .nfe-n{width:56px}' +
    '#cr-aba .nfe-pq{grid-template-columns:32px minmax(0,1fr) minmax(0,1fr) auto}#cr-aba .nfe-nq{align-self:center;color:var(--texto-secundario)}' +
    '#cr-aba .nfe-x{min-width:var(--altura-32);padding:0 var(--md-sys-space-8)}#cr-aba .nfe-tot{font-size:var(--md-sys-typescale-title-medium-size);font-weight:600}' +
    '#cr-aba .nfe-erro{color:var(--risco-texto);font-weight:600}#cr-aba [data-nfe-sel-cx]{margin-bottom:var(--md-sys-space-8)}#cr-aba .nfe-nav{display:flex;gap:var(--md-sys-space-8);align-items:center;flex-wrap:wrap}' +
    /* D-140: selo do status, «Incluir na nota», tabela de produtos, tributação abaixo da linha e a faixa do Resumo */
    /* o selo do status e a linha dos vínculos têm o estilo em sob-demanda/nota-campos.js, comum às duas notas */
    '#cr-aba [data-nfe-oculto]{display:none!important}#cr-aba .nfe-sub-tt{grid-column:1/-1;margin:var(--espaco-24) 0 var(--espaco-16);font-size:var(--texto-tamanho-13);line-height:20px;font-weight:600;color:var(--texto-principal)}' +
    '#cr-aba .nfe-incl{grid-column:1/-1;margin:0;padding:0;border:0;min-width:0}#cr-aba .nfe-incl>legend{padding:0;margin-bottom:var(--espaco-8);font-size:var(--texto-tamanho-13);font-weight:500;color:var(--texto-secundario)}' +
    '#cr-aba .nfe-incl-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--espaco-8) var(--espaco-16)}@media (max-width:760px){#cr-aba .nfe-incl-g{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '#cr-aba[data-cr="nota-fiscal"] .li-nome b{font-size:var(--texto-tamanho-14);font-weight:600}#cr-aba[data-cr="nota-fiscal"] .li-nome .li-tp{font-size:var(--texto-tamanho-12);color:var(--texto-secundario)}' +
    '#cr-aba[data-cr="nota-fiscal"] .li-lin{align-items:center}#cr-aba[data-cr="nota-fiscal"] .li-cab>.li-n,#cr-aba[data-cr="nota-fiscal"] .li-tot{text-align:right}#cr-aba .li-c-acoes{position:relative;display:flex;gap:var(--md-sys-space-4);align-items:center;justify-content:flex-end}' +
    '#cr-aba .nfe-tb{box-sizing:border-box;min-height:var(--altura-32);height:var(--altura-32);padding:0 var(--md-sys-space-12);border:1px solid var(--borda-secundaria);border-radius:var(--canto-botao);background:var(--fundo-superficie);color:var(--acao-primaria);font-weight:600}#cr-aba .nfe-tb[aria-expanded=true]{background:var(--fundo-selecionado)}#cr-aba .nfe-menu{position:absolute;right:0;top:calc(100% + var(--md-sys-space-4));z-index:40}' +
    '#cr-aba .nfe-trib{margin:var(--md-sys-space-8) 0 var(--md-sys-space-16);padding:var(--espaco-16);border:1px solid var(--borda-linha);border-radius:var(--canto-card);background:var(--fundo-app)}' +
    '#cr-aba .nfe-faixa{overflow:hidden;display:flex;flex-wrap:wrap;align-items:stretch;border:1px solid var(--borda-linha);border-radius:var(--canto-card)}#cr-aba .nfe-rc{flex:1 1 120px;display:flex;flex-direction:column;gap:var(--md-sys-space-4);padding:var(--espaco-12) var(--espaco-16);border-right:1px solid var(--borda-linha)}' +
    '#cr-aba .nfe-rc>span{font-size:var(--texto-tamanho-12);color:var(--texto-secundario)}#cr-aba .nfe-rc>b{font-size:var(--texto-tamanho-14);font-weight:600;font-variant-numeric:tabular-nums}#cr-aba .nfe-rc.nfe-ok>b{color:var(--sucesso-texto)}#cr-aba .nfe-rc.nfe-dif>b{color:var(--risco-texto)}' +
    '#cr-aba .nfe-rc.nfe-total{border-right:0;align-items:flex-end;text-align:right;background:var(--fundo-faixa)}#cr-aba .nfe-rc.nfe-total>b{font-size:var(--md-sys-typescale-title-medium-size);font-weight:700}'; document.head.appendChild(st); }
  function selHtml() { var L = itens(); if (!L.length) return '<div class="d">Adicione um produto para informar a tributação.</div>';
    var i = L.map(function (it) { return it._k; }).indexOf(sel), it = L[i] || L[0], h = '<span class="lb">Tributação de <b>' + esc(it.nome) + '</b> · ' + brl(itTot(it)) + '</span>';
    if (L.length > 1) h += '<div class="nfe-nav"><label class="cr-sr" for="nfe-sel">Produto</label><select id="nfe-sel" data-nfe-sel>' + L.map(function (x, j) { return '<option value="' + esc(x._k) + '"' + (j === i ? ' selected' : '') + '>' + (j + 1) + ' · ' + esc(x.nome) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="cr-b2" data-nfe-nav="-1"' + (i <= 0 ? ' aria-disabled="true"' : '') + '>Produto anterior</button><button type="button" class="cr-b2" data-nfe-nav="1"' + (i >= L.length - 1 ? ' aria-disabled="true"' : '') + '>Próximo produto</button><span>Produto ' + (i + 1) + ' de ' + L.length + '</span></div>';
    return h; }
  function vis() { var ab = $('#cr-aba'); if (!ab) return; var tem = itens().length > 0;
    sanfs().forEach(function (m) { var s = ab.querySelector('[data-cr-sanf="' + m.titulo + '"]'); if (s) s.hidden = !tem || (/Importação$/.test(m.titulo) && !imp); });
    var pg = ab.querySelector('section[data-cr-grupo="Formas de pagamento"]'); if (pg) pg.hidden = !pgVis();
    var ie = ab.querySelector('[data-cr-v="Inscrição estadual"]'); if (ie) { var is = CR.val['Contribuinte ICMS'] === '3 - Isento'; ie.disabled = is; ie.placeholder = is ? 'ISENTO' : ''; if (is && ie.value) { ie.value = ''; CR.val['Inscrição estadual'] = ''; } }
    var df = difal(); ab.querySelectorAll('[data-cr-v="Informar DIFAL"]').forEach(function (r) { r.disabled = !!df; }); if (df && CR.val['Informar DIFAL'] === 'Sim') CR.val['Informar DIFAL'] = 'Não';
    var dc = ab.querySelector('[data-cr-campo="Informar DIFAL"] .d'); if (dc) dc.textContent = df; else if (df) { var cxd = ab.querySelector('[data-cr-campo="Informar DIFAL"]'); if (cxd) cxd.insertAdjacentHTML('beforeend', '<div class="d">' + esc(df) + '</div>'); }
    var ta = ab.querySelector('textarea[data-cr-v="Observação"]'); if (ta) { ta.setAttribute('maxlength', '2000'); var d = ta.closest('.cr-c').querySelector('.d'); if (d) d.textContent = ta.value.length + ' / 2000 caracteres'; }
    Object.keys(LIGA).forEach(function (t) { var x = ab.querySelector('section[data-cr-grupo="' + t + '"]'); if (x) x.hidden = CR.val[LIGA[t]] !== 'Sim'; }); }
  function erros() { var ab = $('#cr-aba'); if (!ab) return;
    if (CR.err) Object.keys(MSG).forEach(function (k) { var m = ab.querySelector('[data-cr-campo="' + k + '"] .m'); if (m) m.textContent = MSG[k]; });
    Object.keys(E).forEach(function (k) { var cx = ab.querySelector('[data-cr-campo="' + k + '"]') || (k === 'Produtos' ? ab.querySelector('section[data-cr-grupo="Produtos"] .cr-c') : null); if (!cx) return; var m = cx.querySelector('.m');
      if (m) m.textContent = E[k]; else cx.insertAdjacentHTML('beforeend', '<div class="m" role="alert">' + esc(E[k]) + '</div>'); cx.classList.add('err'); var i = cx.querySelector('[data-cr-v]'); if (i) i.setAttribute('aria-invalid', 'true'); }); }
  function rodape() { var ab = $('#cr-aba'), c = ab && ab.querySelector('[data-cr-criar]'); if (!c) return; var b = ab.querySelector('[data-nfe-danfe]');
    if (!b) { (ab.querySelector('[data-nsv-transmitir]') || c).insertAdjacentHTML('beforebegin', '<button type="button" class="cr-b2" data-nfe-danfe>Pré-visualizar DANFE</button>'); b = ab.querySelector('[data-nfe-danfe]'); }
    var ok = c.getAttribute('aria-disabled') !== 'true' && itens().length > 0; b.setAttribute('aria-disabled', String(!ok)); if (ok) b.removeAttribute('title'); else b.title = 'Preencha os campos obrigatórios da nota para pré-visualizar o DANFE.'; }
  function cliPoe(nome) { var cl = ((A.D().tabelas || {}).clientes) || {}, id = Object.keys(cl).filter(function (q) { return cl[q].nome === crT(nome); })[0];
    if (id) { if (cl[id].doc) A.crAuto('CPF/CNPJ', cl[id].doc); if (cl[id].ct && cl[id].ct[2]) A.crAuto('Telefone', cl[id].ct[2]); } }
  function zera() { if (crT(CR.val['Cliente'])) cliPoe(CR.val['Cliente']); T = {}; M = {}; E = {}; G = ''; sel = null; P = [pgNovo()]; P[0].auto = true; CR.val['§nfe'] = '1'; CR.val['Data de cadastro'] = A.perHoje();
    if (sn() && !crT(CR.val['Observação'])) CR.val['Observação'] = 'I - Documento emitido por ME ou EPP optante pelo Simples Nacional. II - Não gera direito a crédito fiscal de ICMS, de ISS e de IPI.'; }
  var pintando = false;
  function pinta() { var ab = $('#cr-aba'); if (!ab || !eh() || pintando) return; css();
    if (CR.val['§nfe'] !== '1') { zera(); sinc(); marcas(); pintando = true; A.crDesenha(); pintando = false; pinta(); return; }
    var nI = (CR.itens || []).length, nova = nI > (pinta.n || 0); pinta.n = nI; var m1 = sinc(), m2 = marcas(); if (m1 || m2) { pintando = true; A.crDesenha(document.activeElement && document.activeElement.matches('[data-li-busca]') ? (nova ? 'section[data-cr-grupo="Produtos"] input[data-k="q"][data-i="' + (nI - 1) + '"]' : '[data-li-busca]') : null); /* D-145: a linha nova à vista, com o foco na Qtd */ pintando = false; pinta(); return; }
    var sg = ab.querySelector('section[data-cr-grupo="Formas de pagamento"]'); if (sg && !sg.querySelector('[data-nfe-pg]')) { var gr = sg.querySelector('.cr-grade') || sg; gr.insertAdjacentHTML('beforeend', '<div data-nfe-pg></div>'); pgPinta(); }
    var s0 = ab.querySelector('[data-cr-sanf="Tributação do produto · Identificação"]'); if (s0 && !ab.querySelector('[data-nfe-sel-cx]')) s0.insertAdjacentHTML('beforebegin', '<div class="cr-c" data-nfe-sel-cx></div>');
    var sx = ab.querySelector('[data-nfe-sel-cx]'); if (sx) sx.innerHTML = selHtml() + (E['§trib'] ? '<div class="m" role="alert">' + esc(E['§trib']) + '</div>' : '');
    var hP = ab.querySelector('section[data-cr-grupo="Produtos"] > h3'); if (hP && !hP.querySelector('.ds-trico-bt')) hP.insertAdjacentHTML('beforeend', ' ' + A.triBt({ titulo: 'Produtos', texto: 'Produtos sem os dados fiscais obrigatórios aparecem desabilitados e não podem ser selecionados.' }, 'Produtos'));
    layout(ab); natEd(ab); vis(); erros(); totais(); tabela(); tdPinta(ab);
    if (CR.ed && CR.ed.rr && (CR.itens || []).length && A.retrato) { CR.ed.rr = 0; A.retrato(); } /* 10/12: no «Editar» da nota, a tributação que esta aba põe sozinha não conta como mudança (Cancelar sem perguntar) */ }

  /* o «Editar» da natureza (ProdutoModal.cshtml:471-478, NaturezaOperacaoModalNaNota.cshtml, AT-5529): só o Administrador e o Administrador principal (?exemplo=nao-admin
     esconde), com natureza escolhida; abre a janela da natureza por cima da nota (sob-demanda/natureza-operacao.js). Ao salvar, os itens são recompostos com a natureza
     atualizada (notaFiscalProdutoModal.js:324-338); com valor ajustado à mão, pergunta antes (notafiscalTributacaoProduto.js:5188-5200 e :5229-5231) */
  function natEd(ab) { var c = ab.querySelector('[data-cr-campo="Natureza da operação"]'), b = c && c.querySelector('[data-nfe-nat]'), quer = !A.ex('nao-admin') && !!CR.val['Natureza da operação'];
    if (quer && c && !b) c.insertAdjacentHTML('beforeend', '<button type="button" class="cr-link" data-nfe-nat="" aria-label="Editar a natureza de operação">Editar</button>'); else if (!quer && b) b.remove(); }
  window.MOTOR_EXT.natSalva = function (nm) { var x = window.MOTOR_EXT.natureza && window.MOTOR_EXT.natureza.dados(nm); if (!x || !eh() || !$('#cr-aba') || CR.val['Natureza da operação'] !== nm) return;
    var m = function (v) { return /^Manter/.test(v || '') ? '' : cod(v); }, c = m(x.cfop), ic = m(x.icms), pc = m(x.pis), s = /^d{3}$/.test(ic);
    NAT[nm] = { cfop: c ? c.slice(1) : '', cst: s ? '' : ic, csosn: s ? ic : '', icms: num(x.aliq), pc: pc, pis: num(x.pisAl), cof: num(x.cofAl), semCob: x.semCob ? 1 : 0 };
    if (!(CR.itens || []).length) return; var faz = function (av) { recalcula(); marcas(); pintando = true; A.crDesenha(); pintando = false; pinta(); var b = $('#cr-aba [data-nfe-nat]'); if (b) b.focus();
      if (av) A.crAviso('Os tributos dos itens foram recalculados com a natureza atualizada.'); };
    if (!Object.keys(M).some(function (k) { return Object.keys(M[k] || {}).length; })) { faz(false); return; }
    A.dialogo({ titulo: 'A natureza alterada irá recalcular os tributos', efeito: 'Os tributos dos itens já adicionados serão recalculados com a natureza atualizada. Deseja continuar?', rotulo: 'Recalcular', acao: function () { faz(true); } });
    var v = $('[data-cfd-volta]'); if (v) v.textContent = 'Manter'; };

  /* ----- ao criar: bloqueios de todos os botões; regime, presença e e-mail só em «Criar e transmitir» ----- */
  var REQ = ['Origem', 'Unidade', 'NCM', 'Código CFOP', 'CST do PIS', 'CST do COFINS'];
  function vaiCampo(k) { var i = campos().filter(function (c) { return c.rotulo === k; })[0], o = ob(); (o.mais || []).forEach(function (m, j) { if ((m.campos || []).indexOf(i) < 0) return;
      if (/^Tributação do produto/.test(m.titulo)) { var t = tdTab(m.titulo, k); if (!DLG) DLG = tdNovo(sel, t < 0 ? 0 : t); else if (t >= 0 && !DLG.tabFix) { DLG.tab = t; DLG.tabFix = 1; } } else CR.sanf['m' + j] = true; }); } /* D-145: o erro de tributo abre a janela na aba do campo */
  function falha(msg, foco) { G = msg; pintando = true; A.crDesenha(foco || null); pintando = false; pinta(); if (!foco) { var e = $('#cr-aba [data-nfe-erro]'); if (e) e.focus(); } return false; }
  function confere(tx) { E = {}; G = ''; guarda(); var v = CR.val, L = itens();
    var doc = crT(v['CPF/CNPJ']).replace(/[^0-9A-Za-z]/g, ''); if (doc.length !== 11 && doc.length !== 14) E['CPF/CNPJ'] = 'Informe o cpf ou cnpj';
    if (crT(v['CEP']).replace(/\D/g, '').length !== 8) E['CEP'] = 'Informe um cep válido';
    if (v['Contribuinte ICMS'] === '2 - Contribuinte' && !crT(v['Inscrição estadual'])) E['Inscrição estadual'] = 'Inscrição Estadual obrigatória para o Tipo de Contribuinte ICMS.';
    if (!L.length) E['Produtos'] = 'Insira pelo menos um produto';
    var ks = Object.keys(E); if (ks.length) return falha('', '[data-cr-campo="' + ks[0] + '"] [data-cr-v], section[data-cr-grupo="Produtos"] [data-li-busca]');
    var fr = num(v['Valor do frete (R$)']); if (v['Informar frete'] === 'Sim' && fr < 0) { E['Valor do frete (R$)'] = 'O frete não pode ser negativo.'; vaiCampo('Valor do frete (R$)'); return falha('', '[data-cr-v="Valor do frete (R$)"]'); }
    if (v['Informar seguro'] === 'Sim' && !(num(v['Valor do seguro (R$)']) > 0)) { E['Valor do seguro (R$)'] = 'Informe um valor de Seguro maior que zero ou desmarque "Informar Seguro".'; vaiCampo('Valor do seguro (R$)'); return falha('', '[data-cr-v="Valor do seguro (R$)"]'); }
    var t = conta(), dg = num(v['Desconto global (R$)']), dgm = dg < 0 ? 'O desconto global não pode ser negativo.' : dg > 0 && dg > r2(t.sub - t.di) ? 'O desconto global não pode ser maior que a soma dos itens.' : '';
    if (!dgm && dg > 0 && v['Distribuir desconto global'] === 'Por item') { var sd = r2(L.reduce(function (a, it) { return a + num(get(it._k, 'Desconto global do produto (R$)')); }, 0)); if (sd !== r2(dg)) dgm = 'A soma dos descontos por item (' + brl(sd) + ') não fecha com o desconto global (' + brl(dg) + ').'; }
    if (dgm) { E['Desconto global (R$)'] = dgm; vaiCampo('Desconto global (R$)'); return falha('', '[data-cr-v="Desconto global (R$)"]'); }
    /* a tributação de cada produto (TRJ:1715-1830: «Campo obrigatório.» em cada campo e «Erro ao salvar a tributação. Preencha: …») */
    var dev = v['Possui NF-e referenciada'] === 'Sim' && v['Finalidade'] === '4 - Devolução';
    for (var i = 0; i < L.length; i++) { var k = L[i]._k, g = function (r) { return crT(get(k, r)); }, fal = REQ.filter(function (r) { return !g(r); }), msg = '';
      if (dev && !g('Nº do item na NF-e referenciada')) fal.push('Nº do item na NF-e referenciada');
      if (fal.length) msg = 'Erro ao salvar a tributação. Preencha: ' + fal.join(', ') + '.';
      else if (g('CEST') && g('CEST').replace(/\D/g, '').length !== 7) { fal = ['CEST']; msg = 'O CEST deve ter 7 dígitos.'; }
      else if (g('Item do pedido de compra') && !g('Número do pedido de compra')) { fal = ['Número do pedido de compra']; msg = 'Informe o número do pedido de compra quando o item for preenchido.'; }
      else if (sn() && cod(g('CSOSN do ICMS')) === '101' && !num(g('Alíquota de crédito (%)'))) { fal = ['Alíquota de crédito (%)']; msg = 'Há produto com CSOSN 101 sem a alíquota de Crédito do Simples Nacional. Escolha o produto em «Tributação do produto» e preencha a alíquota.'; }
      if (msg) { if (k !== sel) carrega(k); marcas(); fal.forEach(function (r) { E[r] = r === 'CEST' || r === 'Número do pedido de compra' ? msg : 'Campo obrigatório.'; vaiCampo(r); }); E['§trib'] = msg; return falha('', '[data-cr-v="' + fal[0] + '"]'); } }
    /* formas de pagamento (PG:589-726), só com a seção à vista (finalidade Normal) */
    if (t.pg) { if (!P.length) return falha('Informe ao menos uma forma de pagamento.');
      for (var j = 0; j < P.length; j++) { var p = P[j], c = cod(p.f), n = j + 1, m = '';
        if (!c) m = 'Selecione a forma de pagamento na linha ' + n + '.';
        else if ((c === '03' || c === '04') && !p.ti) m = 'Tipo de integração obrigatório para cartão (linha ' + n + ').';
        else if ((c === '03' || c === '04') && !p.b) m = 'Bandeira obrigatória para cartão (linha ' + n + ').';
        else if ((c === '03' || c === '04') && cod(p.ti) === '1' && !crT(p.cnpj)) m = 'CNPJ da credenciadora obrigatório para TEF integrado (linha ' + n + ').';
        else if ((c === '03' || c === '04') && cod(p.ti) === '1' && !crT(p.aut)) m = 'Nº de autorização obrigatório para TEF integrado (linha ' + n + ').';
        else if (c === '99' && (!crT(p.desc) || GEN.test(crT(p.desc)))) m = 'Descrição obrigatória e não pode ser genérica (linha ' + n + ').';
        else if (p.ind === 'A prazo' && INST.test(c)) m = 'Pagamento "A prazo" não é permitido em meio de liquidação instantânea (linha ' + n + ').';
        else if (p.ind === 'A prazo' && !p.parc.length) m = 'Pagamento a prazo precisa de ao menos uma parcela (linha ' + n + ').';
        else if (p.ind === 'A prazo' && somaParc(p) !== r2(num(p.v))) m = 'Soma das parcelas difere do valor a prazo (linha ' + n + ').';
        if (m) return falha(esc(m)); }
      if (!semPg()) { if (t.soma < t.tot) return falha(esc('Soma dos pagamentos (' + brl(t.soma) + ') menor que o total da NF-e (' + brl(t.tot) + ').'));
        if (t.soma > t.tot && !t.din) return falha(esc('Soma dos pagamentos excede o total da NF-e mas não há pagamento em Dinheiro para gerar troco.')); } }
    if (!tx) return true;
    /* só ao transmitir (NP:282-427; FPJ:947-982) */
    var s = sn(), ruins = L.filter(function (it) { return !cod(get(it._k, s ? 'CSOSN do ICMS' : 'CST do ICMS')); });
    if (ruins.length) return falha('<b>Tributação incompatível com o regime atual</b><br>A nota fiscal não pôde ser transmitida porque o regime da empresa exige o preenchimento do ' + (s ? 'CSOSN' : 'CST de ICMS') + ' nos itens.<br>' +
      (ruins.length > 1 ? 'Itens com inconsistência:' : 'Item com inconsistência:') + '<br>' + ruins.map(function (it) { return '• ' + esc(it.nome) + ': Situação tributária do ICMS não informada.'; }).join('<br>') +
      '<br>Como resolver: escolha o produto em «Tributação do produto» para corrigir o código, ou atualize o preenchimento no cadastro do produto.');
    if (cod(v['Indicador de presença']) === '0' && ['2 - Complementar', '3 - Ajuste'].indexOf(v['Finalidade']) < 0) return falha(esc('O Indicador de presença "Não se aplica" só é aceito quando a Finalidade for Complementar ou de Ajuste. Escolha outro indicador para emitir esta nota.'));
    var mal = crT(v['E-mail']).split(';').map(crT).filter(function (x) { return x && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); })[0];
    if (mal) return falha(esc('O e-mail "' + mal + '" não é válido. Corrija-o para emitir a nota.'), '[data-cr-v="E-mail"]');
    return true; }

  /* ----- o que muda enquanto se preenche ----- */
  function mudou(e) { var x = e.target; if (!eh() || !x || !x.closest || !x.closest('#cr-aba')) return; var r = x.getAttribute('data-cr-v');
    if (x.matches('[data-nfe-cx]')) { if (e.type !== 'change') return; var rc = x.getAttribute('data-nfe-cx'); CR.val[rc] = x.checked ? 'Sim' : 'Não'; G = ''; /* D-140: a caixa liga a seção dela, logo abaixo da Operação */
      pintando = true; A.crDesenha(); pintando = false; pinta(); var fc = $('#cr-aba [data-nfe-cx="' + rc + '"]'); if (fc) fc.focus(); return; }
    if (G && !x.matches('[data-nfe-sel]')) G = ''; /* o aviso geral sai quando a pessoa mexe na nota */
    if (r) { if (E[r]) { delete E[r]; var cx = x.closest('.cr-c'), mm = cx && cx.querySelector('.m'); if (mm) mm.remove(); if (cx) cx.classList.remove('err'); x.removeAttribute('aria-invalid'); }
      if (r === 'Cliente' && e.type === 'change') { cliPoe(x.value); A.crAtualiza(); }
      if (r === 'Natureza da operação' && e.type === 'change') { var n = NAT[x.value]; if (n) { CR.val['Tipo da operação'] = '1 - Saída'; CR.val['Finalidade'] = '1 - Normal'; CR.val['Indicador de presença'] = '9 - Operação não presencial, outros';
          if (n.semCob) { P = [pgNovo('90 - Sem pagamento', '0,00')]; } else if (semPg()) { P = [pgNovo()]; P[0].auto = true; } }
        recalcula(); marcas(); pintando = true; A.crDesenha('[data-cr-v="Natureza da operação"]'); pintando = false; pinta(); return; }
      if (r === 'UF' && e.type === 'change') { recalcula(); marcas(); pintando = true; A.crDesenha('[data-cr-v="UF"]'); pintando = false; pinta(); return; }
      if (r === 'Finalidade' && e.type === 'change' && cod(CR.val['Indicador de presença']) === '0' && ['2 - Complementar', '3 - Ajuste'].indexOf(x.value) < 0) { CR.val['Indicador de presença'] = '9 - Operação não presencial, outros'; var ip = $('#cr-aba [data-cr-v="Indicador de presença"]'); if (ip) ip.value = CR.val['Indicador de presença']; }
      if ((r === 'CST do ICMS' || r === 'CSOSN do ICMS' || r === 'Origem' || r === 'CST do IBS/CBS' || r === 'Tipo de cálculo do IS') && e.type === 'change') { CR.val[r] = x.value; if (sel != null) { guarda(); calcula(sel); } if (marcas() || r === 'Origem') { pintando = true; A.crDesenha('[data-cr-v="' + r + '"]'); pintando = false; pinta(); } return; }
      if (sel != null && (MANUAL.indexOf(r) >= 0 || CALC_GATILHO.test(r))) { CR.val[r] = x.value; /* 20/12 (D-145, ajuste 1): base ou valor digitado fica; limpo, volta ao cálculo */
        if (MANUAL.indexOf(r) >= 0) { M[sel] = M[sel] || {}; var cxv = x.closest('.cr-c'), d = cxv && cxv.querySelector('.d'); CR.ajuda = CR.ajuda || {};
          if (crT(x.value)) { M[sel][r] = 1; CR.ajuda[r] = MAN; if (d) d.textContent = MAN; else if (cxv) cxv.insertAdjacentHTML('beforeend', '<div class="d">' + MAN + '</div>'); }
          else { delete M[sel][r]; delete CR.ajuda[r]; if (d) d.remove(); } }
        guarda(); calcula(sel); }
      if (r === 'Valor do frete (R$)' && num(x.value) < 0) { x.value = '0,00'; CR.val[r] = '0,00'; var cf = x.closest('.cr-c'); if (cf && !cf.querySelector('.m')) cf.insertAdjacentHTML('beforeend', '<div class="m" role="alert">O frete não pode ser negativo.</div>'); }
      if (['Contribuinte ICMS', 'Consumidor final', 'Possui NF-e referenciada', 'Finalidade'].indexOf(r) >= 0 && e.type === 'change') { CR.val[r] = x.value; vis(); }
      if (r === 'Observação') vis(); }
    var k = x.getAttribute('data-nfe-k'), i = x.getAttribute('data-nfe-p');
    if (k && i != null) { var p = P[+i], q = x.getAttribute('data-nfe-q'); if (!p) return;
      if (q != null) { if (p.parc[+q]) p.parc[+q][k] = x.value; alertas(); return; }
      p[k] = x.value; if (k === 'v') p.auto = false;
      if (e.type === 'change' && (k === 'f' || k === 'ind' || k === 'ti')) { if (k === 'f') { var c = cod(p.f); if (c === '90') { p.v = '0,00'; p.ind = 'Sem Pagamento'; p.auto = false; } else if (p.ind === 'Sem Pagamento') p.ind = 'À vista'; if (INST.test(c) && p.ind === 'A prazo') p.ind = 'À vista'; }
        if (k === 'ind' && p.ind === 'A prazo' && !p.parc.length) gerar(p); pgPinta('[data-nfe-p="' + i + '"][data-nfe-k="' + k + '"]'); } }
    if (x.matches('[data-nfe-sel]') && e.type === 'change') { troca(x.value, '[data-nfe-sel]'); return; }
    totais(); }
  /* 18/12 (D-115, item 8; AT-8726, PR 15913; produção 3.90.0, Auvo_Suite 4b9e2da21e: previaDanfeNFe.js:329-372): as pendências que o provedor devolve na prévia do DANFE
     abrem numa janela que fica até o OK, uma por linha e com rolagem; a prévia não abre e o «Rascunho salvo…» não aparece. O aviso verde só vem quando a prévia abre.
     ?exemplo=danfe-pendencias: pendências de exemplo, fictícias */
  var PEND = ['Item 1: o NCM informado não existe na tabela vigente.', 'Item 1: o CFOP não combina com a natureza da operação.', 'Destinatário: a inscrição estadual não confere com a UF.',
    'Pagamento: a soma das formas de pagamento é diferente do total da nota.', 'Transporte: informe a modalidade do frete.'];
  function danfePend() { var v0 = $('.ds-dialogo-veu[data-nfe-pend]'); if (v0) v0.remove();
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-nfe-pend=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="nfe-pend-tt">' +
      '<h2 class="ds-dialogo-tt" id="nfe-pend-tt">Não foi possível gerar a prévia do DANFE</h2><ul style="margin:0;padding:0;list-style:none;max-height:50vh;overflow-y:auto">' +
      PEND.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><footer class="ds-dialogo-rod"><button type="button" class="cr-b1" data-nfe-pend-ok="">OK</button></footer></section></div>');
    var b = $('[data-nfe-pend-ok]'); if (b) b.focus(); }
  function danfePendFecha() { var v = $('.ds-dialogo-veu[data-nfe-pend]'); if (v) v.remove(); var d = $('#cr-aba [data-nfe-danfe]'); if (d) d.focus(); }
  window.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('[data-nfe-pend-ok]')) { e.stopImmediatePropagation(); danfePendFecha(); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.ds-dialogo-veu[data-nfe-pend]')) { e.stopImmediatePropagation(); danfePendFecha(); } }, true);
  /* ----- D-140 (20/12/2026, pedido do PO; conferência D-113; decisoes.md D-140): a nota na ordem da produção e sem a coluna lateral -----
     o status vai ao cabeçalho, como selo; os dados fiscais ficam dentro do Destinatário; «Incluir na nota» (as cinco caixas da produção, ProdutoModal.cshtml) liga a
     seção de cada uma; «Mais dados» sai; os produtos viram tabela com «Tributos» (a tributação abre abaixo da linha) e ⋮ (mover, observação do produto e remover);
     totais e vínculos vão ao «Resumo da nota», antes da Observação. Nenhum campo, validação, texto de ajuda ou capacidade sai (D-114). */
  var INCL = [['Informar frete', 'Transporte (frete)'], ['Informar seguro', 'Seguro'], ['Possui NF-e referenciada', 'NF-e referenciada'], ['Endereço de entrega diferente', 'Endereço de entrega diferente'], ['Outras despesas acessórias', 'Outras despesas acessórias']];
  var LIGA = { 'Outras despesas acessórias': 'Outras despesas acessórias', 'NF-e referenciada': 'Possui NF-e referenciada', 'Seguro': 'Informar seguro', 'Transporte': 'Informar frete', 'Endereço de entrega': 'Endereço de entrega diferente' };
  var tribAb = false, TRIBCX = null, focoTb = null;
  function tom(st) { return /erro|rejeit|denegad|cancelad/i.test(st) ? 'erro' : /transmiss|pendente|processa/i.test(st) ? 'espera' : /^(emitida|enviada|autorizada)/i.test(st) ? 'ok' : 'neutro'; }
  function layout(ab) { var pr = ab.querySelector('[data-cr-col="principal"]'); if (!pr) return;
    var s = ab.querySelector('.cr-topo .s') || ab.querySelector('.cr-topo > div'), st = (CR.ed && CR.ed.st) || crT(CR.val['Status']) || 'Não emitida', se = s && s.querySelector('[data-nfe-st]');
    if (s && !se) { s.insertAdjacentHTML('beforeend', ' <span class="nfe-selo" data-nfe-st></span>'); se = s.querySelector('[data-nfe-st]'); } if (se) { se.textContent = st; se.setAttribute('data-tom', tom(st)); }
    var de = pr.querySelector('section[data-cr-grupo="Destinatário"]'), df = pr.querySelector('section[data-cr-grupo="Dados fiscais do destinatário"]'), gd = df && df.querySelector('.cr-grade');
    if (de && gd) { de.insertAdjacentHTML('beforeend', '<h4 class="nfe-sub-tt" id="nfe-df-tt">Dados fiscais do destinatário</h4>'); gd.setAttribute('role', 'group'); gd.setAttribute('aria-labelledby', 'nfe-df-tt'); de.appendChild(gd); df.remove(); }
    var go = pr.querySelector('section[data-cr-grupo="Operação e emissão"] .cr-grade');
    if (go && !go.querySelector('[data-nfe-incl]')) { INCL.forEach(function (x) { var c = go.querySelector('[data-cr-campo="' + x[0] + '"]'); if (c) c.setAttribute('data-nfe-oculto', ''); });
      go.insertAdjacentHTML('beforeend', '<fieldset class="nfe-incl" data-nfe-incl><legend>Incluir na nota</legend><div class="nfe-incl-g">' + INCL.map(function (x) { return '<label class="cr-chk"><input type="checkbox" data-nfe-cx="' + esc(x[0]) + '"' + (CR.val[x[0]] === 'Sim' ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div></fieldset>'); }
    var rs = pr.querySelector('section[data-cr-grupo="Responsável e vínculos"]');
    if (rs && !rs.hasAttribute('data-nfe-resumo')) { rs.setAttribute('data-nfe-resumo', ''); rs.setAttribute('aria-labelledby', 'nfe-res-tt'); rs.insertAdjacentHTML('afterbegin', '<h3 id="nfe-res-tt">Resumo da nota</h3><div data-nfe-totais></div>');
      var sc = rs.querySelector('[data-cr-campo="Status"]'); if (sc) sc.setAttribute('data-nfe-oculto', '');
      var vl = rs.querySelector('[data-cr-ctx="vinculos"]'), vb = vl && vl.querySelector('[data-cr-vincular]'); if (vl) vl.classList.add('nfe-vinc'); if (vb) vb.insertAdjacentHTML('beforebegin', '<span aria-hidden="true">·</span>'); }
    var ob = pr.querySelector('section[data-cr-grupo="Observação"]'); if (ob && ob.nextElementSibling) pr.appendChild(ob);
    var md = pr.querySelector('section[data-cr-grupo="Mais dados"]');
    if (md) { md.hidden = true; if (md.querySelector(':scope > [data-cr-sanf]')) { md.insertAdjacentHTML('beforeend', '<div class="nfe-trib" data-nfe-trib-cx role="region" aria-label="Tributação do produto"></div>'); TRIBCX = md.lastElementChild;
      [].slice.call(md.querySelectorAll(':scope > [data-nfe-sel-cx], :scope > [data-cr-sanf]')).forEach(function (n) { TRIBCX.appendChild(n); }); } } }
  /* a lista de itens é o componente comum (13-aberto.js, LI): aqui ela ganha a forma da tabela de produtos da produção, sem mudar o componente; o LI se redesenha sozinho
     (mover, remover, a observação do item), e o observador refaz a forma e põe a tributação de volta abaixo da linha */
  var REN = { 'Item': 'Produto', 'Valor unitário': 'Valor unitário (R$)', 'Total': 'Total (R$)' };
  function tabela() { var ab = $('#cr-aba'), al = ab && ab.querySelector('section[data-cr-grupo="Produtos"] [data-li-alvo]'); if (!al) return;
    if (!al._nfe) { al._nfe = new MutationObserver(function () { if (eh()) { decora(al); poe(); } }); al._nfe.observe(al, { childList: true }); } decora(al); poe(); }
  function decora(al) { var li = al.querySelector('.li'), cab = li && li.querySelector('.li-cab'); if (!li || li.hasAttribute('data-nfe-tab')) return; li.setAttribute('data-nfe-tab', '');
    if (cab) { var ch = [].slice.call(cab.children), cols = ['minmax(160px,1fr)'].concat(ch.slice(2, ch.length - 2).map(function (x) { return x.textContent === 'Qtd.' ? '88px' : '136px'; }), ['128px', '128px']).join(' ');
      ch[0].setAttribute('data-nfe-oculto', ''); ch.forEach(function (x) { if (REN[x.textContent]) x.textContent = REN[x.textContent]; }); cab.style.gridTemplateColumns = cols;
      [].forEach.call(li.querySelectorAll('.li-lin'), function (r) { r.style.gridTemplateColumns = cols; var o = r.querySelector('.li-c-ord'), ac = r.querySelector('.li-c-acoes'), i = r.getAttribute('data-li-item'), nm = esc(((r.querySelector('.li-nome b') || {}).textContent) || '');
        if (o) o.setAttribute('data-nfe-oculto', ''); tdResumo(r, +i); if (!ac) return; [].forEach.call(ac.querySelectorAll('[data-li-acao]'), function (b) { b.setAttribute('data-nfe-oculto', ''); });
        ac.insertAdjacentHTML('beforeend', '<button type="button" class="cr-b2 nfe-tb" data-nfe-trib="' + i + '" aria-haspopup="dialog" aria-label="Tributos de ' + nm + '">Tributos</button><button type="button" class="li-bt nfe-kb" data-nfe-menu="' + i + '" aria-haspopup="menu" aria-expanded="false" aria-label="Mais ações de ' + nm + '"><span class="li-ms" aria-hidden="true">more_vert</span></button>'); }); }
    if (focoTb) { var f = li.querySelector(focoTb) || ($('#cr-aba ' + focoTb)); focoTb = null; if (f) f.focus(); } }
  function poe() { var ab = $('#cr-aba'); if (!ab || !TRIBCX) return; var i = itens().map(function (it) { return it._k; }).indexOf(sel), lin = tribAb && i >= 0 ? ab.querySelector('section[data-cr-grupo="Produtos"] .li-lin[data-li-item="' + i + '"]') : null;
    lin = null; /* D-145: a tributação abre na janela, nunca abaixo da linha */ if (lin) { if (lin.nextElementSibling !== TRIBCX) lin.after(TRIBCX); } else { var md = ab.querySelector('section[data-cr-grupo="Mais dados"]'); if (md && TRIBCX.parentNode !== md) md.appendChild(TRIBCX); }
  }
  function trib(i) { var k = (itens()[i] || {})._k; if (!k) return; guarda(); DLG = tdNovo(k, 0); if (sel !== k) { troca(k, null); return; } tdPinta($('#cr-aba')); }
  var MI = [['sobe', 'Mover para cima'], ['desce', 'Mover para baixo'], ['abre', 'Observação do produto'], ['-'], ['remove', 'Remover produto']];
  function menuAbre(b) { menuFecha(); var r = b.closest('.li-lin'), i = b.getAttribute('data-nfe-menu'); if (!r) return;
    b.insertAdjacentHTML('afterend', '<div class="mt-menu nfe-menu" data-ds="Menu ⋮ do card" role="menu" aria-label="Mais ações" data-nfe-pop="' + i + '">' + MI.map(function (m) { if (m[0] === '-') return '<hr>'; var x = r.querySelector('[data-li-acao="' + m[0] + '"]');
      return '<button type="button" role="menuitem" data-nfe-mi="' + m[0] + '"' + (!x || x.disabled ? ' aria-disabled="true"' : '') + (m[0] === 'remove' ? ' class="risco"' : '') + '>' + m[1] + '</button>'; }).join('') + '</div>');
    b.setAttribute('aria-expanded', 'true'); var f = r.querySelector('[data-nfe-mi]:not([aria-disabled="true"])'); if (f) f.focus(); }
  function menuFecha(foco) { var p = $('#cr-aba [data-nfe-pop]'); if (!p) return; var b = $('#cr-aba [data-nfe-menu="' + p.getAttribute('data-nfe-pop') + '"]'); p.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function menuFaz(m) { if (m.getAttribute('aria-disabled') === 'true') return; var p = m.closest('[data-nfe-pop]'), i = +p.getAttribute('data-nfe-pop'), a = m.getAttribute('data-nfe-mi'), r = p.closest('.li-lin'), x = r && r.querySelector('[data-li-acao="' + a + '"]');
    menuFecha(); if (!x) return; focoTb = a === 'sobe' ? '[data-nfe-menu="' + (i - 1) + '"]' : a === 'desce' ? '[data-nfe-menu="' + (i + 1) + '"]' : a === 'remove' ? '[data-li-busca]' : '[data-nfe-menu="' + i + '"]'; x.click(); }
  window.addEventListener('keydown', function (e) { var p = $('#cr-aba [data-nfe-pop]'); if (!p) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); menuFecha(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var L = [].slice.call(p.querySelectorAll('[data-nfe-mi]:not([aria-disabled="true"])')), j = L.indexOf(document.activeElement); if (!L.length) return; e.preventDefault(); L[(j + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus(); }
    if (e.key === 'Tab') menuFecha(); }, true);
  function troca(k, foco) { guarda(); carrega(k); E = {}; marcas(); pintando = true; A.crDesenha(foco); pintando = false; pinta(); }
  document.addEventListener('input', mudou); document.addEventListener('change', mudou);
  /* na captura da janela, como o 13b: o formulário segura o clique dentro da aba */
  window.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target : null, b; if (!t || !eh() || !t.closest('#cr-aba')) return;
    if ($('#cr-aba [data-nfe-pop]') && !t.closest('[data-nfe-pop]') && !t.closest('[data-nfe-menu]')) menuFecha();
    if ((b = t.closest('[data-nfe-trib]'))) { e.preventDefault(); e.stopImmediatePropagation(); trib(+b.getAttribute('data-nfe-trib')); return; }
    if ((b = t.closest('[data-nfe-menu]'))) { e.preventDefault(); e.stopImmediatePropagation(); if (b.getAttribute('aria-expanded') === 'true') menuFecha(true); else menuAbre(b); return; }
    if ((b = t.closest('[data-nfe-mi]'))) { e.preventDefault(); e.stopImmediatePropagation(); menuFaz(b); return; }
    if (t.closest('[data-nfe-nat]')) { e.preventDefault(); window.MOTOR_EXT.natAbre(CR.val['Natureza da operação'], 'nfe'); return; }
    if ((b = t.closest('[data-nfe-danfe]'))) { e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') { CR.err = true; pintando = true; A.crDesenha('[aria-invalid=true]'); pintando = false; pinta(); return; }
      if (confere(false)) { if (A.ex('danfe-pendencias')) danfePend(); else A.crAviso('Rascunho salvo. A prévia do DANFE será aberta em uma nova guia.'); } return; }
    if ((b = t.closest('[data-nfe-nav]'))) { e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') return; var L = itens().map(function (it) { return it._k; }), j = L.indexOf(sel) + +b.getAttribute('data-nfe-nav'); if (L[j]) troca(L[j], '[data-nfe-nav="' + b.getAttribute('data-nfe-nav') + '"]'); return; }
    if (t.closest('[data-nfe-addp]')) { var tt = conta(); P.forEach(function (p) { p.auto = false; }); P.push(pgNovo('01 - Dinheiro', dec(Math.max(r2(tt.tot - tt.soma), 0)))); pgPinta('[data-nfe-p="' + (P.length - 1) + '"][data-nfe-k="f"]'); totais(); return; }
    if (t.closest('[data-nfe-dividir]')) { var ct = conta(), V = P.filter(function (p) { return cod(p.f) !== '90'; }), n = V.length, base = n ? Math.floor(ct.tot / n * 100) / 100 : 0;
      V.forEach(function (p, j) { p.auto = false; p.v = dec(j === n - 1 ? r2(ct.tot - base * (n - 1)) : base); }); pgPinta('[data-nfe-dividir]'); totais(); return; }
    if ((b = t.closest('[data-nfe-x]'))) { P.splice(+b.getAttribute('data-nfe-x'), 1); pgPinta('[data-nfe-addp]'); totais(); return; }
    if ((b = t.closest('[data-nfe-gerar]'))) { var pg = P[+b.getAttribute('data-nfe-gerar')]; if (pg) { gerar(pg); pgPinta('[data-nfe-gerar="' + b.getAttribute('data-nfe-gerar') + '"]'); } return; }
    if ((b = t.closest('[data-nfe-addq]'))) { var pa = P[+b.getAttribute('data-nfe-addq')]; if (pa) { pa.parc.push({ d: '', v: '' }); pgPinta('[data-nfe-addq="' + b.getAttribute('data-nfe-addq') + '"]'); } return; }
    if ((b = t.closest('[data-nfe-xq]'))) { var xs = b.getAttribute('data-nfe-xq').split(':'), px = P[+xs[0]]; if (px) { px.parc.splice(+xs[1], 1); pgPinta('[data-nfe-addq="' + xs[0] + '"]'); } return; } }, true);
  /* ----- D-145 (20/12/2026, pedido do PO; conferência D-113; decisoes.md D-145): a tributação de cada produto numa janela, como o «Editar Tributação» da produção -----
     Produção (Auvo_Suite 3880a5fbad): NotaFiscal/Tributacao/TributacaoProdutoNotaFiscal.cshtml, com os campos do alto (Origem, Unidade, NCM, CEST, CFOP, SKU, Descrição, cBenef,
     pedido de compra e item) e as abas ICMS, PIS, COFINS, IPI, IBS/CBS e II (Partials/_NFe*.cshtml); Cancelar e Salvar. A linha da tabela fica compacta, com um resumo.
     Os campos são os mesmos da nota (telas/criar.json, «Tributação do produto · …»), com as mesmas regras de mostrar e esconder por CST: a janela só os mostra fora das sanfonas.
     Salvar guarda o que mudou no produto; Cancelar e Esc voltam ao que era. A rolagem da gaveta não muda (12-criar, crDesenha). */
  var DLG = null, TD = [['ICMS', 'ICMS'], ['PIS', 'PIS e COFINS', /^(?!.*COFINS)/], ['COFINS', 'PIS e COFINS', /COFINS/], ['IPI', 'IPI'], ['IBS/CBS', 'IBS/CBS (Reforma Tributária)'], ['II', 'Imposto de Importação']];
  function tdTab(tit, rot) { var t = tit.replace(/^Tributação do produto · /, ''); for (var j = 0; j < TD.length; j++) if (TD[j][1] === t && (!TD[j][2] || TD[j][2].test(rot))) return j; return -1; }
  function tdNovo(k, tab) { return { k: k, tab: tab, sT: JSON.stringify(T[k] || {}), sM: JSON.stringify(M[k] || {}), bs: 0 }; }
  function tdFalta(k) { var s = sn(), L = REQ.concat([s ? 'CSOSN do ICMS' : 'CST do ICMS']).filter(function (r) { return !crT(get(k, r)); }); return L; }
  function tdResumo(r, i) { var it = itens()[i], nm = r.querySelector('.li-nome'); if (!it || !nm || nm.querySelector('[data-nfe-tres]')) return; var f = tdFalta(it._k);
    nm.insertAdjacentHTML('beforeend', '<span class="nfe-tres' + (f.length ? ' falta' : '') + '" data-nfe-tres="' + i + '">' + (f.length ? 'Falta ' + esc(f.slice(0, 2).join(', ')) + (f.length > 2 ? ' e mais ' + (f.length - 2) : '') : 'Tributação completa') + '</span>'); }
  function tdCss() { if (document.getElementById('nfe-td-css')) return; var st = document.createElement('style'); st.id = 'nfe-td-css';
    st.textContent = '#cr-aba .nfe-tres{display:block;font-size:var(--texto-tamanho-12);line-height:16px;color:var(--texto-secundario)}#cr-aba .nfe-tres.falta{color:var(--atencao-texto)}' +
      '.ds-dialogo.nfe-td{width:960px;max-height:calc(100vh - 32px);padding:0;gap:0}.nfe-td>header{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--espaco-16);padding:var(--espaco-24) var(--espaco-24) var(--espaco-16)}' +
      '.nfe-td>header h2{margin:0;font-size:var(--texto-tamanho-18);line-height:28px;font-weight:600}.nfe-td>header .d{margin-top:var(--espaco-4);color:var(--texto-secundario);font-size:var(--texto-tamanho-13)}' +
      '.nfe-td-corpo{flex:1 1 auto;min-height:0;overflow-y:auto;padding:0 var(--espaco-24) var(--espaco-24)}.nfe-td .cr-in{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--espaco-16) var(--espaco-16);padding:0;border:0}' +
      '.nfe-td .cr-in>*{grid-column:auto;min-width:0}.nfe-td .cr-in>:is(.d,.nfe-larga),.nfe-td .cr-in>.cr-c:not(:has([data-cr-v])){grid-column:1/-1}.nfe-td .cr-in .cr-c{margin:0}' +
      '.nfe-td [role=tablist]{display:flex;gap:var(--espaco-4);margin:var(--espaco-24) 0 var(--espaco-16);border-bottom:1px solid var(--borda-linha);position:sticky;top:0;z-index:1;background:var(--fundo-superficie)}' /* ajuste 3 da conferência: a linha das abas fica no alto quando o corpo rola */ +
      '.nfe-td [role=tab]{display:inline-flex;align-items:center;min-height:40px;padding:0 var(--espaco-16);border:0;border-bottom:2px solid transparent;background:none;color:var(--texto-secundario);font:inherit;font-weight:600;cursor:pointer}' +
      '.nfe-td [role=tab][aria-selected=true]{color:var(--acao-primaria);border-bottom-color:var(--acao-primaria)}.nfe-td .nfe-td-pt{display:inline-block;width:8px;height:8px;margin-left:var(--espaco-4);border-radius:50%;background:var(--risco-texto);vertical-align:middle}' +
      '.nfe-td>footer{display:flex;justify-content:flex-end;gap:var(--espaco-8);padding:var(--espaco-16) var(--espaco-24);border-top:1px solid var(--borda-linha)}' +
      '@media (max-width:1100px){.nfe-td .cr-in{grid-template-columns:repeat(2,minmax(0,1fr))}}'; document.head.appendChild(st); }
  function tdPinta(ab) { var v0 = ab && ab.querySelector('[data-nfe-td]'); if (v0) v0.remove(); if (!ab || !DLG) return; var L = itens(), i = L.map(function (it) { return it._k; }).indexOf(DLG.k);
    if (i < 0 || DLG.k !== sel) { DLG = null; return; } tdCss(); var it = L[i], ae = document.activeElement, fv = DLG.foco || (ae && ae.getAttribute && ae.getAttribute('data-cr-v')); DLG.foco = null;
    ab.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-nfe-td=""><section class="ds-dialogo nfe-td" role="dialog" aria-modal="true" aria-labelledby="nfe-td-tt">' +
      '<header><div><h2 id="nfe-td-tt">Tributação de ' + esc(it.nome) + '</h2><div class="d">' + (L.length > 1 ? 'Produto ' + (i + 1) + ' de ' + L.length + ' · ' : '') + esc(brl(itTot(it))) + '</div></div>' +
      '<button type="button" class="cr-x" aria-label="Fechar" data-nfe-td-x="">×</button></header><div class="nfe-td-corpo" data-nfe-td-corpo="">' + (E['§trib'] ? '<div class="m" role="alert" style="margin-bottom:var(--espaco-16);color:var(--risco-texto);font-weight:600">' + esc(E['§trib']) + '</div>' : '') + '<div data-nfe-td-alto=""></div>' +
      '<div role="tablist" aria-label="Tributos">' + TD.map(function (t, j) { return '<button type="button" role="tab" id="nfe-td-t' + j + '" aria-controls="nfe-td-p' + j + '" aria-selected="' + (j === DLG.tab) + '" tabindex="' + (j === DLG.tab ? 0 : -1) + '" data-nfe-td-tab="' + j + '">' + t[0] + '</button>'; }).join('') + '</div>' +
      TD.map(function (t, j) { return '<div role="tabpanel" id="nfe-td-p' + j + '" aria-labelledby="nfe-td-t' + j + '" data-nfe-td-p="' + j + '"' + (j === DLG.tab ? '' : ' hidden') + '></div>'; }).join('') +
      '</div><footer><button type="button" class="cr-b0" data-nfe-td-cancela="">Cancelar</button><button type="button" class="cr-b1" data-nfe-td-salva="">Salvar</button></footer></section></div>');
    var v = ab.querySelector('[data-nfe-td]'), mv = function (tit) { var s = ab.querySelector('[data-cr-sanf="Tributação do produto · ' + tit + '"]'), c = s && s.querySelector('.cr-in'); if (c) c.hidden = false; return s && !s.hidden ? c : null; };
    var c0 = mv('Identificação'); if (c0) v.querySelector('[data-nfe-td-alto]').appendChild(c0);
    var pc = mv('PIS e COFINS'), co = null; if (pc) { co = document.createElement('div'); co.className = 'cr-in'; [].slice.call(pc.children).forEach(function (x) { if (/COFINS/.test(x.getAttribute('data-cr-campo') || '')) co.appendChild(x); }); }
    TD.forEach(function (t, j) { var p = v.querySelector('[data-nfe-td-p="' + j + '"]'), c = j === 1 ? pc : j === 2 ? co : mv(t[1]); if (c) p.appendChild(c); else { p.innerHTML = '<p class="d">Não se aplica a este produto.</p>'; } });
    [].forEach.call(v.querySelectorAll('[data-nfe-td-p]'), function (p) { if (p.querySelector('.err, [aria-invalid=true]')) { var b = v.querySelector('[data-nfe-td-tab="' + p.getAttribute('data-nfe-td-p') + '"]'); b.setAttribute('data-td-err', ''); b.setAttribute('aria-description', 'Tem campo com erro'); b.insertAdjacentHTML('beforeend', '<span class="nfe-td-pt" aria-hidden="true"></span>'); } });
    var cp = v.querySelector('[data-nfe-td-corpo]'); cp.scrollTop = DLG.bs || 0; cp.addEventListener('scroll', function () { if (DLG) DLG.bs = cp.scrollTop; });
    var f = (fv && v.querySelector('[data-cr-v="' + fv + '"]')) || v.querySelector('.err [data-cr-v]') || v.querySelector('[data-nfe-td-alto] [data-cr-v]:not([disabled])') || v.querySelector('[data-nfe-td-x]'); if (f) f.focus({ preventScroll: !!fv }); }
  function tdFecha(salva) { if (!DLG) return; var k = DLG.k, i = itens().map(function (it) { return it._k; }).indexOf(k);
    if (salva) guarda(); else { T[k] = JSON.parse(DLG.sT); M[k] = JSON.parse(DLG.sM); if (sel === k) carrega(k); } DLG = null; E = {}; marcas();
    pintando = true; A.crDesenha('[data-nfe-trib="' + i + '"]'); pintando = false; pinta(); }
  window.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target : null, b; if (!t || !DLG || !t.closest('[data-nfe-td]')) return;
    if (t.closest('[data-nfe-td-salva]')) { e.stopImmediatePropagation(); tdFecha(true); return; }
    if (t.closest('[data-nfe-td-cancela], [data-nfe-td-x]')) { e.stopImmediatePropagation(); tdFecha(false); return; }
    if ((b = t.closest('[data-nfe-td-tab]'))) { e.stopImmediatePropagation(); DLG.tab = +b.getAttribute('data-nfe-td-tab'); DLG.bs = 0; var v = b.closest('[data-nfe-td]');
      [].forEach.call(v.querySelectorAll('[data-nfe-td-tab]'), function (x) { var on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
      [].forEach.call(v.querySelectorAll('[data-nfe-td-p]'), function (p) { p.hidden = +p.getAttribute('data-nfe-td-p') !== DLG.tab; }); b.focus(); return; }
    if (t === t.closest('[data-nfe-td]')) e.stopImmediatePropagation(); /* o clique no véu não fecha: só Cancelar, × ou Esc */ }, true);
  window.addEventListener('keydown', function (e) { var v = DLG && $('#cr-aba [data-nfe-td]'); if (!v) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tdFecha(false); return; }
    var tb = e.target.closest && e.target.closest('[data-nfe-td-tab]'); if (tb && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); var n = (+tb.getAttribute('data-nfe-td-tab') + (e.key === 'ArrowRight' ? 1 : TD.length - 1)) % TD.length; v.querySelector('[data-nfe-td-tab="' + n + '"]').click(); return; }
    if (e.key === 'Tab') { var F = [].filter.call(v.querySelectorAll('button,input,select,textarea,[tabindex="0"]'), function (x) { return !x.disabled && x.offsetParent !== null; }); if (!F.length) return;
      if (e.shiftKey && document.activeElement === F[0]) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === F[F.length - 1]) { e.preventDefault(); F[0].focus(); } } }, true);
  window.MOTOR_EXT.nfe = { pinta: pinta, confere: confere, indisp: function (c) { return fisDe(c.id) ? '' : 'Este produto não pode ser selecionado pois não possui todos os dados fiscais obrigatórios preenchidos.'; } };
})();
