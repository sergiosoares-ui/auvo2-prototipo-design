/* ===== compras (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026): o primeiro carregamento volta ao teto de 4,63 MB (régua do time de produto,
   #1112-discovery-7 e #1112-discovery-8). A Nova compra (até 12/12 no módulo 08o do motor) e o Importar XML da NF-e para a compra (08p) moram aqui e só carregam quando a
   pessoa abre uma delas: o gancho fica em motor/08o-financeiro-compras-ganchos.js, que segura o pedido (Nova compra pelo + Novo, «Importar XML da NF-e» do Serviço tomado e
   «Lançar entrada» de uma NF-e recebida), carrega este arquivo e refaz o pedido. O código é o mesmo dos dois módulos, na mesma ordem; o que ele usa do motor chega pela ponte
   window.MOTOR_EXT.cpnApi (CPX): o que nunca muda vem copiado aqui embaixo; o que o motor troca depois de carregar (D, abreTela, acxAviso, stNovo, nrEntrada, nrVerLanc) é lido
   sempre por CPX, e o gancho do crAbre, que ficava na posição do 08o, é o crAbreGancho da ponte. Regras: compras.feature e notas-recebidas.feature. */
(function () { 'use strict'; var X = window.MOTOR_EXT, CPX = X && X.cpnApi; if (!CPX || X.cpn) return;
  var $ = CPX.$, CR = CPX.CR, NR = CPX.NR, ST_EMP = CPX.ST_EMP, ST_FORA = CPX.ST_FORA, ST_FORN = CPX.ST_FORN, crJ = CPX.crJ, crMenu = CPX.crMenu, esc = CPX.esc, fxBR = CPX.fxBR, nrCompraFeita = CPX.nrCompraFeita, nrDlJa = CPX.nrDlJa, nrNfe = CPX.nrNfe, nrNota = CPX.nrNota, pega = CPX.pega, stBr = CPX.stBr, stCad = CPX.stCad, stCampo = CPX.stCampo, stCats = CPX.stCats, stCcs = CPX.stCcs, stContasB = CPX.stContasB, stCss = CPX.stCss, stD84 = CPX.stD84, stDialogo = CPX.stDialogo, stDig = CPX.stDig, stDoc = CPX.stDoc, stDv = CPX.stDv, stEmps = CPX.stEmps, stFornDe = CPX.stFornDe, stFornDoc = CPX.stFornDoc, stHoje = CPX.stHoje, stM = CPX.stM, stMais = CPX.stMais, stN = CPX.stN, stNovoForn = CPX.stNovoForn, stPoe = CPX.stPoe, stPronto = CPX.stPronto, stProxCod = CPX.stProxCod, stR = CPX.stR, stRod = CPX.stRod;
  /* ===== financeiro-compra-nova ===== (LOTE 7 itens 2 a 4 da conferência de tela, 09/12/2026, PM do Financeiro; compras.feature: «Campos do lançamento da compra»,
     «Parcelamento de 1 a 16 parcelas, com conta bancária por parcela», «Na Nova compra a situação é só leitura», «Produtos da compra e estoque (lado da compra)»,
     «A Nova compra tem "Responsável", "Nota de entrada" e "Adiar vencimento"» e «Compra: mensagens de validação do lançamento»; D-43 itens 2, 7, 8, 17 e 18; D-84; D-114).
     14/12 (D-114, que corrige a D-84 neste ponto): voltam o «Responsável» (ao lado, depois da Situação), o bloco «Nota de entrada» (depois das Observações) e o «Adiar vencimento»
     com Motivo da próxima parcela em aberto (no Pagamento; o Diálogo é o do 12-criar, data-b="Adiar vencimento"). São a mais: nada da compra da produção sai.
     «+ Novo › Compra sem nota», e todo «Nova compra» das telas, abre a compra da produção (Views/Compras/Compra.cshtml, SecaoLateral, Produtos, ModalIncluirProduto,
     Observacoes e Pagamento; comprasDetalhe.js:184-300 e 595-640; textos de App_GlobalResources/Translate.resx, tcoreCompras*):
     - Informações da compra ao lado: Código (sugere o próximo), Descrição, Empresa (só com mais de uma), Fornecedor e CPF/CNPJ, Categoria, Centro de custo, Data da compra
       e a situação só leitura («A pagar»);
     - Produtos com «Incluir» (janela «Incluir produto»: Pesquisar, Produto, Valor unitário, Em estoque, marcar vários) e «Cadastrar produto»; Quantidade, Custo unitário,
       Preço de venda e Valor total por produto;
     - Valores: Subtotal, Desconto em R$ ou %, Frete, Outras despesas e Valor total; Observações;
     - Pagamento de 1x a 16x com vencimento e conta bancária por parcela (a mesma parcial Pagamento.cshtml do serviço tomado sem nota, 08m, de quem vêm as peças);
     - Salvar pergunta «Você tem certeza que deseja salvar as alterações?» e diz «Compra criada com sucesso!»; a compra entra na lista, com as contas a pagar e a página.
     O «Dar entrada» (Notas recebidas, 08l) e o «XML de NF-e (produto)» abrem a importação em 3 passos (08p), que usa daqui os valores, as parcelas e a gravação. */
  var CPN = { w: null, seq: 1, L: [], de: null };
  var CPN_ROT = { cod: 'código da compra', desc: 'descrição da compra', emp: 'empresa', forn: 'fornecedor', doc: 'CPF/CNPJ' };
  function cpnProds() { return (pega(CPX.D, 'admin.produtos') || []).map(function (p) { var ab = p.ab || {}, e = (p.cel || []).filter(function (c) { return c[1] === 'Em estoque'; })[0],
      pv = (ab.curtos || []).filter(function (c) { return c[1] === 'Preço de venda'; })[0], ul = /último preço (R\$\s?[\d.,]+)/.exec(ab.ultima || '');
    return { nome: p.titulo, est: e ? (/^[\d.,]+/.exec(e[0]) || ['0'])[0] : '0', preco: pv ? fxBR(pv[0]) : 0, custo: ul ? fxBR(ul[1]) : 0 }; }); }
  function cpnForns() { var a = (pega(CPX.D, 'admin.fornecedores') || []).map(function (f) { return f.titulo; }); /* D-149 (21/12/2026; decisoes.md D-149, achado 4): só a base de fornecedores, todos, inativos inclusive, como a produção (ComprasController.cs:107, ObterFornecedoresIdTitulo, que só tira os removidos: FornecedorQueries.cs:103-105; D-149, complemento 2 (3)); a lista da nota recebida (ST_FORN) tinha nomes fora dela */
    return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(function (x, y) { return x.localeCompare(y, 'pt-BR'); }); }
  /* o CPF/CNPJ vem do cadastro do fornecedor (admin.fornecedores › doc), como a produção (SecaoLateral.cshtml:80-152); a lista da nota recebida (ST_FORN, 08m) fica para quem não está no
     cadastro. Volta 2 do LOTE 9c (11/12): o fornecedor novo (Uniformes Litoral) abria sem o documento */
  function cpnDocDe(nome) { var c = stCad(nome), f = stFornDe(nome); return c && c.doc ? stDoc(c.doc) : f ? stDoc(f.doc) : ''; }
  function cpnProxCod() { var m = (+stProxCod() || 1) - 1; CPN.L.forEach(function (c) { if (/^\d{1,9}$/.test(c.cod)) m = Math.max(m, +c.cod); }); return String(m + 1); }
  function cpnNovaW(pre) { var es = stEmps(), f = (pre && pre.val && pre.val['Fornecedor']) || '';
    return { cod: cpnProxCod(), desc: '', emp: es[0].nome, forn: f, doc: f ? cpnDocDe(f) : '', cat: '', cc: '', data: stHoje(), obs: '', prods: [], dscT: 'R$', dsc: '', frete: '', outras: '', parc: [], err: {}, sujo: false, tentou: 0 }; }
  /* valores (comprasDetalhe.js:780-821: desconto em R$ ou em %, e o % incide sobre produtos + frete + outras despesas (:781-803); o total soma frete e outras despesas) */
  function cpnSub(W) { return stR(W.prods.reduce(function (a, p) { return a + (+p.q || 0) * (+p.custo || 0); }, 0)); }
  function cpnDsc(W) { var v = +W.dsc || 0; return stR(W.dscT === '%' ? (cpnSub(W) + (+W.frete || 0) + (+W.outras || 0)) * v / 100 : v); }
  function cpnTot(W) { return stR(cpnSub(W) - cpnDsc(W) + (+W.frete || 0) + (+W.outras || 0)); }
  /* as parcelas (comprasPagamentos.js:152-282): o total dividido, a última com o resto; o valor de cada uma se troca à mão e volta à divisão quando o total ou a
     condição mudam; a 1ª vence na data da compra e as novas mês a mês a partir da 1ª; a conta nasce com a conta padrão (comprasDetalhe.js:595-600).
     Na importação (08p) as parcelas da NF-e levam a descrição da compra; refeitas pela condição, voltam a «Parcela N» */
  function cpnMes(iso, k) { var p = String(iso || '').split('-'); if (p.length < 3) return ''; var d = new Date(Date.UTC(+p[0], +p[1] - 1 + k, 1)), u = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(+p[2], u)); return d.toISOString().slice(0, 10); }
  function cpnSyncParc(W, n) { if (W.pago) return false; var t = cpnTot(W), c0 = stContasB()[0], k = n || W.parc.length || 1;
    if (!(n || !W.parc.length || Math.abs((W.totParc || 0) - t) > 0.004)) return false;
    var cm = stR(+(t / k).toFixed(2)), P0 = W.parc, b = (P0[0] && P0[0].venc) || W.data || stHoje(); W.parc = [];
    for (var i = 0; i < k; i++) { var o = P0[i] || {}; W.parc.push({ v: k === 1 ? stR(t) : i === k - 1 ? stR(t - cm * (k - 1)) : cm, venc: n ? cpnMes(b, i) : o.venc || cpnMes(b, i), /* 12/12 (volta 52): trocar a condição refaz todas as datas a partir do 1º vencimento atual, um mês a mais em cada (comprasPagamentos.js:92-111 e :152-175) */ conta: o.conta != null && (o.conta !== '' || o.limpou) ? o.conta : c0, limpou: o.limpou }); }
    W.totParc = t; return true; }
  /* 12/12 (volta 51): o vencimento da parcela tem de ser maior que o da anterior; senão o aviso da produção e a data volta (comprasPagamentos.js:284-306, _validarAlteracaoDataParcela) */
  function cpnVencRuim(W, k, v, x) { var m = /^parc\.(\d+)\.venc$/.exec(k), i = m ? +m[1] : 0; if (!m || x._v0 !== undefined) return false;
    /* o campo de data dispara input e change a cada tecla (o ano passa por 0002, 0020, 0202): a data se grava como vem e se confere quando o foco sai do campo, como o change do campo de texto da produção; inválida, volta à de antes da edição */
    x._v0 = (W.parc[i] || {}).venc || ''; x.addEventListener('focusout', function () { var a = i > 0 && W.parc[i - 1], v0 = x._v0, nv = x.value; delete x._v0; if (!a || !a.venc || !nv || nv > a.venc || !W.parc[i]) return;
      W.parc[i].venc = v0; x.value = v0; x.dispatchEvent(new Event('change', { bubbles: true })); CPX.acxAviso('Data inválida! Selecione uma Data maior do que a Data da parcela anterior'); }, { once: true }); return false; }
  function cpnDescParc(W, i) { var p = W.parc[i]; return p && p.xml ? String(W.desc || '') : 'Parcela ' + (i + 1); }
  /* o que falta, na ordem da produção: data (cliente), produtos (cliente), depois o servidor (código, descrição, empresa, fornecedor, pagamentos) */
  function cpnFalta(W) { var N = [], K = [], ok = function (v) { return String(v == null ? '' : v).trim() !== ''; }, poe = function (nm, k) { N.push(nm); K.push(k); }, n = W.parc.length;
    if (!ok(W.data)) return { txt: 'Data da compra não selecionada.', k: ['data'] };
    if (!W.prods.length) return { txt: 'Adicione produtos.', k: ['prods'] };
    ['cod', 'desc'].concat(stEmps().length > 1 ? ['emp'] : [], W.ed ? ['forn'] : ['forn', 'doc']) /* na edição o servidor não confere o CPF/CNPJ (auvo.internal AtualizarCompraValidator.cs:16-53) */.forEach(function (k) { if (!ok(W[k])) poe(CPN_ROT[k], k); });
    W.prods.forEach(function (p, i) { if (W === CI.w ? String(p.q).trim() === '' : !(+p.q > 0)) /* 12/12 (volta 55): na importação, quantidade 0 salva; só o vazio barra (comprasImportacao.js:378-420, Conclusao.cshtml:298-342; o servidor da compra não confere) */ poe('quantidade ' + (W.prods.length > 1 ? 'do ' + (i + 1) + 'º produto' : 'do produto'), 'prods.' + i + '.q'); });
    W.parc.forEach(function (x, i) { var q = n > 1 ? ' ' + (i + 1) : ''; if (!ok(x.venc)) poe('vencimento da parcela' + q, 'parc.' + i + '.venc'); if (!ok(x.conta)) poe('conta bancária da parcela' + q, 'parc.' + i + '.conta'); });
    if (N.length) return { txt: 'Para salvar, preencha: ' + N.join(', ') + '.', k: K };
    var t = cpnTot(W); if (t < 0) return { txt: 'O valor da compra não pode ser inferior a zero.', k: ['dsc'] };
    if (!(t > 0)) return { txt: 'Não é possível faturar valores com o total de R$ 0,00 (zero Reais)', k: ['prods.0.custo'] };
    for (var i = 0; i < n; i++) if (!(+W.parc[i].v > 0)) return { txt: 'O valor do pagamento não pode ser inferior ou igual a zero.', k: ['parc.' + i + '.v'] };
    for (i = 1; i < n; i++) if (W.parc[i].venc <= W.parc[i - 1].venc) return { txt: 'Data inválida! Selecione uma Data maior do que a Data da parcela anterior', k: ['parc.' + i + '.venc'] };
    var cod = String(W.cod).trim(); if (CPN.L.some(function (c) { return c.cod === cod && c.id !== W.ed; })) return { txt: 'Já existe uma compra com o mesmo código externo.', k: ['cod'] };
    return { txt: '', k: [] }; }
  /* ---------- a aba ---------- */
  function cpnBt(i, d, rot, dis) { return '<button type="button" class="li-bt" data-cpn-q="' + d + '" data-cpn-i="' + i + '" aria-label="' + esc(rot) + '"' + (dis ? ' disabled' : '') + '><span aria-hidden="true" class="cpn-sinal">' + (d < 0 ? '−' : '+') + '</span></button>'; }
  function cpnProdTab(W) { var cols = 'minmax(0,1fr) 132px 124px 116px 112px 40px', N = W.prods.length, er = function (k) { return W.err[k] ? ' aria-invalid="true"' : ''; };
    var bts = '<div class="st-bts"><button type="button" class="cr-b0" data-cpn-cad="">Cadastrar produto</button><button type="button" class="cr-b0" data-cpn-incluir=""' + (W.err.prods ? ' aria-invalid="true"' : '') + '>Incluir</button></div>';
    if (!N) return '<p class="li-vazio" data-cpn-vazio="">Nenhum produto selecionado</p>' + bts;
    return '<div class="st-tab"><div class="li-cab" style="grid-template-columns:' + cols + '"><span>Produto</span><span>Quantidade</span><span class="li-n" title="Valor pago ao fornecedor.">Custo unitário (R$)</span>' +
      '<span class="li-n" title="Preço de venda ao cliente.">Preço de venda</span><span class="li-n">Valor total (R$)</span><span></span></div>' +
      W.prods.map(function (p, i) { var nm = p.nome;
        return '<div class="li-lin" data-cpn-pr="' + i + '" style="grid-template-columns:' + cols + '"><span>' + esc(nm) + '</span>' +
          '<span class="st-qtd">' + cpnBt(i, -1, 'Diminuir a quantidade de ' + nm, (+p.q || 0) <= 1) + '<input class="li-in li-n" id="cpn-q-' + i + '" data-st-f="prods.' + i + '.q" inputmode="decimal" value="' + esc(String(p.q).replace('.', ',')) + '" aria-label="Quantidade de ' + esc(nm) + '"' + er('prods.' + i + '.q') + ' autocomplete="off">' + cpnBt(i, 1, 'Aumentar a quantidade de ' + nm) + '</span>' +
          '<span><input class="li-in li-n" id="cpn-c-' + i + '" data-st-f="prods.' + i + '.custo" inputmode="decimal" value="' + esc(stN(p.custo)) + '" aria-label="Custo unitário de ' + esc(nm) + '"' + er('prods.' + i + '.custo') + ' autocomplete="off"></span>' +
          '<span><input class="li-in li-n" id="cpn-v-' + i + '" data-st-f="prods.' + i + '.preco" inputmode="decimal" value="' + esc(stN(p.preco)) + '" aria-label="Preço de venda de ' + esc(nm) + '" autocomplete="off"></span>' +
          '<span class="li-tot" data-cpn-tot="' + i + '">' + esc(stM((+p.q || 0) * (+p.custo || 0))) + '</span><span class="li-acoes"><button type="button" class="li-bt" data-cpn-rm="' + i + '" aria-label="Remover ' + esc(nm) + '"><span class="li-ms" aria-hidden="true">delete</span></button></span></div>'; }).join('') + '</div>' + bts; }
  function cpnRes(W) { var L = [['Subtotal', cpnSub(W)]], d = cpnDsc(W);
    if (d) L.push([W.dscT === '%' ? '(−) Desconto (' + stN(+W.dsc) + '%)' : '(−) Desconto', d]); if (+W.frete) L.push(['(+) Frete', +W.frete]); if (+W.outras) L.push(['(+) Outras despesas', +W.outras]);
    L.push(['Valor total', cpnTot(W), 1, 'data-cpn-total=""']); return stRod(L); }
  function cpnValores(W) { var e = W.err.dsc;
    return '<div class="cr-grade"><div class="cr-c' + (e ? ' err' : '') + '" data-st-c="cpn-dsc"><label for="cpn-dsc">Desconto</label><div class="cpn-dsc"><select id="cpn-dsc-t" data-st-f="dscT" aria-label="Desconto em R$ ou em %">' +
      ['R$', '%'].map(function (x) { return '<option' + (W.dscT === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select><input id="cpn-dsc" data-st-f="dsc" inputmode="decimal" value="' + esc(stN(W.dsc)) + '"' + (e ? ' aria-invalid="true"' : '') + ' autocomplete="off"></div></div>' +
      stCampo('cpn-frete', 'Frete', stN(W.frete), { fk: 'frete', mon: 1 }) + stCampo('cpn-outras', 'Outras despesas', stN(W.outras), { fk: 'outras', mon: 1, dica: 'Despesas com impostos, seguro e outros valores somados ao valor da compra.' }) +
      '</div><div class="st-res" id="cpn-res">' + cpnRes(W) + '</div>'; }
  /* 09/12 (conferência de tela UI-2, item 6): a gaveta tem 583 px e cinco colunas cortavam a conta bancária e quebravam a descrição; cada parcela tem a linha «n/N · descrição» e, embaixo, valor, vencimento e a conta com o resto da largura (financeiro.css, .fin-parc-rot) */
  function cpnParcTab(W) { var cs = stContasB(), n = W.parc.length, cols = '124px 148px minmax(0,1fr)', ops = []; for (var k = 1; k <= 16; k++) ops.push([k, k + 'x']);
    return '<div style="max-width:200px">' + stCampo('cpn-cond', 'Condição de pagamento', n, { fk: 'n', ops: ops, vazio: false }) + '</div><div class="st-tab" style="margin-top:var(--md-sys-space-12)"><div class="li-cab" style="grid-template-columns:' + cols + '">' +
      '<span class="fin-parc-rot"><span>Parcela</span><span>Descrição</span></span><span class="li-n">Valor (R$)</span><span>Vencimento <i class="req" aria-hidden="true">*</i></span><span>Conta bancária <i class="req" aria-hidden="true">*</i></span></div>' +
      W.parc.map(function (p, i) { return '<div class="li-lin" data-cpn-parc="' + i + '" style="grid-template-columns:' + cols + '"><span class="fin-parc-rot"><span>' + (i + 1) + '/' + n + '</span><span data-cpn-pdesc="' + i + '">' + esc(cpnDescParc(W, i)) + '</span></span>' +
        '<span><input class="li-in li-n" id="cpn-pvl' + i + '" data-st-f="parc.' + i + '.v" inputmode="decimal" value="' + esc(stN(p.v)) + '" aria-label="Valor da parcela ' + (i + 1) + '"' + (W.err['parc.' + i + '.v'] ? ' aria-invalid="true"' : '') + ' autocomplete="off"></span>' +
        '<span><input type="date" class="li-in" id="cpn-pv' + i + '" data-st-f="parc.' + i + '.venc" value="' + esc(p.venc) + '" aria-label="Vencimento da parcela ' + (i + 1) + '" aria-required="true"' + (W.err['parc.' + i + '.venc'] ? ' aria-invalid="true"' : '') + '></span>' +
        '<span><select class="li-sel" id="cpn-pc' + i + '" data-st-f="parc.' + i + '.conta" aria-label="Conta bancária da parcela ' + (i + 1) + '" aria-required="true"' + (W.err['parc.' + i + '.conta'] ? ' aria-invalid="true"' : '') + '><option value="">Selecione</option>' +
        cs.map(function (c) { return '<option' + (c === p.conta ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></span></div>'; }).join('') + '</div>'; }
  /* SecaoLateral.cshtml: o fornecedor sai da lista de cadastrados (o nome novo só existe na importação da NF-e) e o CPF/CNPJ vem do cadastro, travado (:80-152);
     a empresa é uma lista das ativas, sem «Selecione», e já vem com a primeira (:51-75) */
  /* 20/12 (Lote 5 da melhoria das telas, item 2; D-131): os campos que eram da coluna lateral vão às abas 1 (Fornecedor) e 4 (Mais dados); q = a aba */
  function cpnLado(W, q) { var es = stEmps(), c = function (k, rot, o) { return stCampo('cpn-' + k, rot, W[k], Object.assign({ fk: k, err: W.err[k] }, o || {})); };
    if (q === 3) return c('cat', 'Categoria', { ops: stCats(), vazio: 'Sem categoria' }) + c('cc', 'Centro de custo', { ops: stCcs(W.cc), vazio: 'Sem centro de custo' });
    if (q === 4) return c('resp', 'Responsável', { ops: cpnColabs().concat(W.resp && cpnColabs().indexOf(W.resp) < 0 ? [W.resp] : []), vazio: 'Buscar colaborador' }); /* D-114 */
    return c('forn', 'Fornecedor', { req: 1, ops: cpnForns().concat(W.ed && W.forn && cpnForns().indexOf(W.forn) < 0 ? [W.forn] : []) /* a compra de exemplo com fornecedor fora do cadastro */ }) + c('doc', 'CPF/CNPJ', { req: 1, ro: 1 }) +
      c('cod', 'Código da compra', { req: 1, max: 50 }) + c('data', 'Data da compra', { req: 1, tipo: 'date' }) + c('desc', 'Descrição da compra', { req: 1, max: 200 }) + /* item 5 da conferência (D-135): pares na ordem da tela */
      (es.length > 1 ? c('emp', 'Empresa', W.ed && (W.chave || W.imp) ? { req: 1, ro: 1 } : { req: 1, vazio: false, ops: es.map(function (e) { return e.nome; }) }) : ''); } /* 20/12 (conferência da D-142, ajuste 2): a Situação sai do corpo e vai como selo no cabeçalho (cpnHtml), como nas outras gavetas (D-144) */
  function cpnColabs() { var g = pega(CPX.D, 'ajustes.cadastros.colaboradores') || []; return ((g[0] || {}).linhas || []).map(function (l) { return l.t; }).filter(Boolean); }
  /* D-114: a próxima parcela em aberto; o «Adiar vencimento» escreve dd/mm/aaaa no span escondido (12-criar) e o vencimento dela muda */
  function cpnAdvI(W) { if (W.pago) return -1; for (var i = 0; i < W.parc.length; i++) if (!W.parc[i].paga) return i; return -1; }
  function cpnAdv(W) { var i = cpnAdvI(W); return i < 0 ? '' : '<div data-l="Vencimento" data-cpn-adv="' + i + '" style="margin-top:var(--md-sys-space-8)"><span hidden></span><button type="button" class="cr-b2" data-b="Adiar vencimento">Adiar vencimento</button>' +
      (W.parc.length > 1 ? ' <span class="d">da parcela ' + (i + 1) + '</span>' : '') + '</div>'; }
  function cpnAdvLiga(a) { var w = a && a.querySelector('[data-cpn-adv]'), sp = w && w.querySelector('span[hidden]'); if (!sp) return; new MutationObserver(function () { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(sp.textContent), W = CPN.w, p = W && W.parc[+w.getAttribute('data-cpn-adv')];
      if (!m || !p) return; p.venc = m[3] + '-' + m[2] + '-' + m[1]; W.sujo = true; cpnDesenha(false); }).observe(sp, { childList: true, characterData: true, subtree: true }); }
  /* 20/12 (Lote 5, item 2; D-131): a compra na ordem do trabalho, como a fatura: abas 1 Fornecedor · 2 Produtos e valores · 3 Pagamento · 4 Mais dados, sem a coluna lateral.
     As quatro abas ficam no DOM (só a escolhida à vista): os campos, as regras e as recusas não mudam (compras.feature); o erro leva à aba dele (cpnMarca) e a aba com erro ganha o ponto */
  /* 20/12, D-142 item 3: «Mais dados» deixa de ser aba; os campos dela ficam à vista na 1ª aba, abaixo do Fornecedor, como na produção (a forma da D-131 muda, o conteúdo não) */
  var CPN_ABAS = ['Dados da compra', 'Produtos e valores', 'Pagamento'];
  function cpnAbaDe(k) { k = String(k || ''); return /^(prods|dsc|frete|outras)/.test(k) ? 1 : /^parc/.test(k) ? 2 : 0; }
  function cpnHtml(W) { var q = W.aba || 0, pend = {}; Object.keys(W.err || {}).forEach(function (k) { if (W.err[k]) pend[cpnAbaDe(k)] = 1; });
    var pn = function (i, h) { return '<div role="tabpanel" id="cpn-p' + i + '" aria-labelledby="cpn-t' + i + '" data-cpn-p="' + i + '"' + (i === q ? '' : ' hidden') + '>' + h + '</div>'; };
    return '<section id="cp-aba" class="cr" data-cpn-aba="" role="dialog" aria-modal="true" aria-labelledby="cpn-tt" data-ds="Aba de ação" tabindex="-1"><header class="cr-topo"><div><h2 id="cpn-tt">' + (W.ed ? 'Editar compra' : 'Nova compra') + '</h2><span class="cr-selo" data-cr-selo="" data-tom="' + (/^(Pag|Receb|Conclu)/i.test(W.sit || '') ? 'ok' : 'neutro') + '" title="Situação">' + esc(W.sit || 'A pagar') + '</span></div>' +
      '<button type="button" class="cr-x" aria-label="Fechar" data-cpn-x="">×</button></header>' +
      '<nav class="cr-abas" role="tablist">' + CPN_ABAS.map(function (t, i) { return '<button type="button" role="tab" id="cpn-t' + i + '" aria-controls="cpn-p' + i + '" aria-selected="' + (i === q) + '" data-cpn-tab="' + i + '"' + (pend[i] ? ' data-cr-pend="" aria-description="Falta preencher nesta aba"' : '') + '>' + t + '</button>'; }).join('') + '</nav>' +
      '<div class="cr-corpo dados" id="cpn-corpo"><div data-cr-col="principal">' +
      pn(0, '<section class="cr-sec"><h3>Fornecedor</h3><div class="cr-grade">' + cpnLado(W, 0) + '</div></section>' +
        '<section class="cr-sec" data-cpn-mais=""><h3>Classificação e observações</h3><div class="cr-grade">' + cpnLado(W, 3) + cpnLado(W, 4) + /* D-114: Responsável, Nota de entrada */
        stCampo('cpn-nfe', 'Nota de entrada', W.nfe, { fk: 'nfe', max: 60, ph: 'Número ou chave da nota' }) + '</div>' +
        stCampo('cpn-obs', 'Observações', W.obs, { fk: 'obs', area: 1, max: 10000, ph: 'Escreva aqui' }) + '</section>') +
      pn(1, '<section class="cr-sec"><h3>Produtos</h3>' + cpnProdTab(W) + '</section><section class="cr-sec" data-cpn-val=""><h3>Valores</h3>' + cpnValores(W) + '</section>') +
      pn(2, '<section class="cr-sec"><h3>Pagamento</h3>' + cpnParcTab(W) + cpnAdv(W) + '</section>') +
      '</div></div>' +
      '<footer class="cr-rod" data-ds="Rodapé com botões"><span class="msg" id="cpn-msg" role="status" aria-live="polite"></span><button type="button" class="cr-b0" data-cpn-cancela="">Cancelar</button>' +
      '<button type="button" class="cr-b1" data-cpn-salva="" aria-describedby="cpn-msg">Salvar</button></footer></section>'; }
  function cpnCss() { stCss(); if (document.getElementById('cpn-estilo')) return; var s = document.createElement('style'); s.id = 'cpn-estilo';
    s.textContent = '#cp-aba .cr-c input[readonly],#cp-aba .cr-c select[disabled],#cp-aba :is(.li-in,.li-sel):disabled{background:var(--fundo-sutil);color:var(--texto-secundario)}' +
      '.cpn-dsc{display:flex;gap:var(--md-sys-space-8)}.cpn-dsc select{flex:0 0 auto;width:auto}.cpn-dsc input{flex:1 1 auto;min-width:0}.cpn-sinal{font-size:var(--texto-tamanho-18);line-height:1}' +
      '.cpn-ip{max-height:320px;overflow:auto;margin-top:var(--md-sys-space-8)}.cpn-ip .li-lin{cursor:pointer}.ds-dialogo .cpn-ip-q{margin-top:var(--md-sys-space-4)}' +
      /* 12/12 (conferência de tela UI-2, item 14): Subtotal e Valor total em linha, rótulo à esquerda e valor à direita, com o fio do total contínuo e 16 px depois da ajuda de «Outras despesas» */
      '#cp-aba .cr-corpo.dados{grid-template-columns:minmax(0,1fr)}#cp-aba [data-cpn-val] > .cr-grade{grid-template-columns:repeat(3,minmax(0,180px));justify-content:end}#cp-aba [data-cpn-val] > .cr-grade > .cr-c{grid-column:auto}#cp-aba [data-cpn-mais] .cr-grade + .cr-c{margin-top:var(--md-sys-space-16)}#cp-aba .cr-abas [role=tab][data-cr-pend]::after{content:"";display:inline-block;width:var(--md-sys-space-8);height:var(--md-sys-space-8);margin-left:var(--md-sys-space-4);border-radius:50%;background:var(--risco-texto);vertical-align:middle}#cp-aba [role=tabpanel][hidden]{display:none}' +
      /* item 5 da conferência de 20/12 (D-135, como a fatura): título de grupo 16/600, 24 px entre grupos; Fornecedor e CPF/CNPJ 2 para 1, Código e Data, Empresa e Situação lado a lado,
         Descrição inteira; Categoria e Centro de custo (e Responsável e Nota de entrada) lado a lado; abaixo de 720 px da gaveta, uma coluna (a regra do 4309ab638) */
      '#cp-aba{container-type:inline-size}#cp-aba .cr-sec>h3{margin-bottom:var(--espaco-16);font-size:var(--texto-tamanho-16);line-height:24px}#cp-aba [role=tabpanel]>.cr-sec+.cr-sec{margin-top:var(--md-sys-space-24)}' +
      '#cp-aba [data-cpn-p="0"] .cr-grade{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}#cp-aba [data-cpn-p="0"] .cr-grade>:is([data-st-c=cpn-forn],[data-st-c=cpn-doc],[data-st-c=cpn-cod],[data-st-c=cpn-data],[data-st-c=cpn-emp],[data-st-c=cpn-sit]){grid-column:auto}#cp-aba [data-cpn-mais] .cr-grade{grid-template-columns:repeat(2,minmax(0,1fr))}#cp-aba [data-cpn-mais] .cr-grade>.cr-c{grid-column:auto}' +
      '@container (max-width:719px){#cp-aba [data-cpn-p="0"] .cr-grade>:is([data-st-c=cpn-forn],[data-st-c=cpn-doc],[data-st-c=cpn-cod],[data-st-c=cpn-data],[data-st-c=cpn-emp],[data-st-c=cpn-sit]),#cp-aba [data-cpn-mais] .cr-grade>.cr-c{grid-column:1/-1}}' + /* Lote 5, item 2: os valores curtos à direita, como a produção; o ponto da aba com erro, como na fatura */
      ':is(#cp-aba,#ci-aba) .st-res{margin-top:var(--md-sys-space-16)}:is(#cp-aba,#ci-aba) .st-res .li-rod dl{grid-template-columns:minmax(0,1fr) auto;column-gap:0}:is(#cp-aba,#ci-aba) .st-res .li-rod dt{text-align:left}'; document.head.appendChild(s); }
  function cpnFoco(sel) { var a = $('#cp-aba'); if (!a) return; var x = sel ? a.querySelector(sel) : a.querySelector('#cpn-forn') || a.querySelector('#cpn-desc'); /* Lote 5: o fornecedor primeiro */ if (x && x.focus) x.focus(); }
  function cpnRodape(extra) { var W = CPN.w, m = $('#cpn-msg'), b = $('#cp-aba [data-cpn-salva]'); if (!W || !m || !b) return; var F = cpnFalta(W), t = extra || F.txt;
    m.textContent = t; m.title = t; m.classList.toggle('err', !!extra || (!!t && !!W.tentou)); b.setAttribute('aria-disabled', String(!!F.txt)); if (F.txt) b.title = F.txt; else b.removeAttribute('title'); }
  /* trocar a aba tira o foco do campo, e o «change» que o navegador dispara nessa hora pediria outro redesenho no meio deste: ele espera e vem logo depois */
  function cpnDesenha(foco) { if (CPN.des) { CPN.mais = true; return; } CPN.des = true; try { cpnDesenha1(foco); } finally { CPN.des = false; } if (CPN.mais) { CPN.mais = false; cpnDesenha(); } }
  function cpnDesenha1(foco) { var W = CPN.w; if (!W) return; var a = $('#cp-aba'), c0 = a && a.querySelector('.cr-corpo'), sc = c0 ? c0.scrollTop : 0, ae = document.activeElement, fid = !foco && ae && ae.id && a && a.contains(ae) ? '#' + ae.id : null;
    cpnSyncParc(W); if (a) a.outerHTML = cpnHtml(W); else document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-cpn=""></div>' + cpnHtml(W));
    a = $('#cp-aba'); if (W.pago) cpnTrava(a); cpnAdvLiga(a); var c = a.querySelector('.cr-corpo'); if (c && sc && foco !== true) c.scrollTop = sc; if (foco !== false) cpnFoco(foco || fid); cpnRodape(); }
  /* 12/12 (volta 49): na edição da compra com parcela paga, a condição, o valor, o vencimento e a conta de todas as parcelas e o desconto ficam travados (Pagamento.cshtml:49-126,
     Observacoes.cshtml:48-50, ViewBag.PossuiRecebimentosPagos); produtos, frete e outras despesas seguem editáveis e as parcelas não se refazem */
  function cpnTrava(a) { [].forEach.call(a.querySelectorAll('#cpn-cond, [id^="cpn-pv"], [id^="cpn-pc"], #cpn-dsc, #cpn-dsc-t'), function (x) { x.disabled = true; }); }
  function cpnAtualiza() { var W = CPN.w, a = $('#cp-aba'); if (!W || !a) return; var n0 = W.parc.length, mud = cpnSyncParc(W); if (W.parc.length !== n0) return cpnDesenha();
    W.prods.forEach(function (p, i) { var t = a.querySelector('[data-cpn-tot="' + i + '"]'); if (t) t.textContent = stM((+p.q || 0) * (+p.custo || 0)); });
    var r = a.querySelector('#cpn-res'); if (r) r.innerHTML = cpnRes(W);
    W.parc.forEach(function (p, i) { var v = a.querySelector('#cpn-pvl' + i), d = a.querySelector('[data-cpn-pdesc="' + i + '"]'); if (v && mud && v !== document.activeElement) v.value = stN(p.v); if (d) d.textContent = cpnDescParc(W, i); }); cpnRodape(); }
  function cpnMarca(F) { var W = CPN.w; W.tentou = 1; W.err = {}; F.k.forEach(function (k) { W.err[k] = 1; }); var k0 = F.k[0] || '', m = /^(prods|parc)\.(\d+)\.(\w+)$/.exec(k0);
    var id = k0 === 'prods' ? '[data-cpn-incluir]' : m && m[1] === 'prods' ? '#cpn-' + ({ q: 'q', custo: 'c', preco: 'v' })[m[3]] + '-' + m[2] : m ? (({ venc: '#cpn-pv', v: '#cpn-pvl' })[m[3]] || '#cpn-pc') + m[2] : '#cpn-' + k0;
    W.aba = cpnAbaDe(k0); cpnDesenha(id); }
  function cpnAbre(pre, W0) { cpnCss(); stPronto(); var v = $('#cp-aba'); if (v) v.remove(); CPN.de = document.activeElement; CPN.w = W0 || cpnNovaW(pre); cpnDesenha(); cpnFoco(); }
  function cpnFecha() { var a = $('#cp-aba'), f = $('#cr-fundo[data-cpn]'), de = CPN.de; if (a) a.remove(); if (f) f.remove(); CPN.w = null; CPN.de = null; if (de && de.isConnected && de.focus) de.focus(); }
  /* a produção sempre pergunta, mesmo sem alteração (comprasDetalhe.js:125-129) */
  function cpnCancela() { var W = CPN.w; if (!W) return;
    stDialogo('Você tem certeza?', '<p class="ds-dialogo-tx">Você tem certeza que deseja cancelar a edição? Todas as alterações serão perdidas.</p>', [['Continuar editando', 'cr-b0', function () { cpnFoco('[data-cpn-cancela]'); }], ['Descartar', 'ds-botao-destrutivo', cpnFecha]]); }
  /* «Incluir produto» (ModalIncluirProduto.cshtml; comprasDetalhe.js:860-960): Pesquisar, marcar vários; sem marcar, «Selecione ao menos um produto para incluir» */
  function cpnIncluir() { var W = CPN.w, P = cpnProds(), cols = '32px minmax(0,1fr) 112px 88px', ja = W.prods.map(function (p) { return p.nome; });
    var corpo = '<div class="cr-c cpn-ip-q"><label for="cpn-ip-q">Pesquisar</label><input id="cpn-ip-q" data-cpn-ip-q="" placeholder="Pesquisar produto" autocomplete="off"></div>' +
      '<div class="st-tab cpn-ip"><div class="li-cab" style="grid-template-columns:' + cols + '"><span></span><span>Produto</span><span class="li-n">Valor unitário</span><span class="li-n">Em estoque</span></div>' +
      P.map(function (p, i) { var tem = ja.indexOf(p.nome) >= 0; return '<label class="li-lin" data-cpn-ip-l="' + esc(p.nome.toLowerCase()) + '" style="grid-template-columns:' + cols + '"><input type="checkbox" data-cpn-ip="' + i + '"' + (tem ? ' checked disabled' : '') + ' aria-label="' + esc(p.nome) + (tem ? ' (já na compra)' : '') + '">' +
        '<span>' + esc(p.nome) + '</span><span class="li-n">' + esc(stM(p.preco)) + '</span><span class="li-n">' + esc(p.est) + '</span></label>'; }).join('') + '</div>' +
      '<p class="m" role="alert" data-cpn-ip-er="" hidden>Selecione ao menos um produto para incluir</p>';
    stDialogo('Incluir produto', corpo, [['Cancelar', 'cr-b0', function () { cpnFoco('[data-cpn-incluir]'); }], ['Cadastrar produto', 'cr-b0', cpnCadProd],
      ['Incluir', 'cr-b1', function () { var W2 = CPN.w; if (!W2) return; cpnIncluir.sel.forEach(function (i) { var p = P[i]; if (p && !W2.prods.some(function (x) { return x.nome === p.nome; })) W2.prods.push({ nome: p.nome, q: 1, custo: p.custo, preco: p.preco }); });
        W2.sujo = true; delete W2.err.prods; cpnDesenha('#cpn-q-' + (W2.prods.length - 1)); },
        function () { cpnIncluir.sel = [].map.call(document.querySelectorAll('[data-cpn-ip]:checked:not([disabled])'), function (x) { return +x.getAttribute('data-cpn-ip'); });
          var er = $('[data-cpn-ip-er]'); if (cpnIncluir.sel.length) return true; if (er) er.hidden = false; return false; }]], 'dialog', '#cpn-ip-q');
    cpnIpEstado(); }
  function cpnIpEstado() { var b = $('.ds-dialogo-veu[data-st-dl] [data-st-dl-b="2"]'); if (!b) return; var n = document.querySelectorAll('[data-cpn-ip]:checked:not([disabled])').length;
    b.setAttribute('aria-disabled', String(!n)); if (n) { b.removeAttribute('title'); var er = $('[data-cpn-ip-er]'); if (er) er.hidden = true; } else b.title = 'Selecione ao menos um produto para incluir'; }
  /* «Cadastrar produto» dentro da compra (Compra.cshtml:14 carrega GerenciarProdutos/Shared/ModalCadastroProduto.cshtml:18-45; comprasDetalhe.js:871, 881):
     Nome *, Valor unitário * (o «Preço de venda» do 2.0), Custo unitário, Estoque mínimo e Estoque total *, os mesmos da produção; o produto entra na compra e na lista de produtos */
  function cpnNum(v) { v = String(v == null ? '' : v).trim(); return v === '' ? null : fxBR(v); }
  function cpnQt(n) { return String(+n || 0).replace('.', ','); }
  function cpnCadProd() { var cp = function (id, rot, val, o) { o = o || {}; return '<div class="cr-c" data-st-c="' + id + '"><label for="' + id + '">' + rot + (o.req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label><input id="' + id + '"' + (o.dec ? ' inputmode="decimal"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.req ? ' aria-required="true"' : '') + ' value="' + val + '" autocomplete="off"></div>'; };
    stDialogo('Cadastrar produto', cp('cpn-np-nome', 'Nome', '', { req: 1, max: 100, ph: 'Nome do produto' }) +
      '<div class="cr-grade">' + cp('cpn-np-pv', 'Preço de venda', '0,00', { req: 1, dec: 1 }) + cp('cpn-np-cu', 'Custo unitário', '0,00', { dec: 1 }) + cp('cpn-np-emin', 'Estoque mínimo', '0', { dec: 1 }) + cp('cpn-np-etot', 'Estoque total', '0', { req: 1, dec: 1 }) + '</div>' +
      '<p class="m" data-cpn-np-er="" role="alert" hidden style="margin:0;color:var(--risco-texto)"></p>',
      [['Cancelar', 'cr-b0', function () { cpnFoco('[data-cpn-cad]'); }], ['Salvar', 'cr-b1', function () { var W = CPN.w, N = cpnCadProd.n; if (!W || !N) return; cpnNovoProd(N, 'Produto cadastrado na compra');
        W.prods.push({ nome: N.nm, q: 1, custo: N.cu, preco: N.pv }); W.sujo = true; delete W.err.prods; cpnDesenha('#cpn-q-' + (W.prods.length - 1)); },
        function () { var g = function (id) { return $('#' + id); }, nm = g('cpn-np-nome').value.trim(), pv = cpnNum(g('cpn-np-pv').value), tot = cpnNum(g('cpn-np-etot').value), er = $('[data-cpn-np-er]'), fal = [];
          [['cpn-np-nome', !nm, 'nome'], ['cpn-np-pv', pv == null, 'preço de venda'], ['cpn-np-etot', tot == null, 'estoque total']].forEach(function (x) { var c = g(x[0]); c.closest('.cr-c').classList.toggle('err', x[1]); if (x[1]) { c.setAttribute('aria-invalid', 'true'); fal.push(x[2]); } else c.removeAttribute('aria-invalid'); });
          if (!fal.length) { cpnCadProd.n = { nm: nm, pv: pv, cu: cpnNum(g('cpn-np-cu').value) || 0, min: cpnNum(g('cpn-np-emin').value) || 0, tot: tot }; return true; }
          er.textContent = 'Para salvar, preencha: ' + fal.join(', ') + '.'; er.hidden = false; g(fal[0] === 'nome' ? 'cpn-np-nome' : fal[0] === 'preço de venda' ? 'cpn-np-pv' : 'cpn-np-etot').focus(); return false; }]], 'dialog', '#cpn-np-nome'); }
  /* o produto novo na lista de produtos e no card aberto (o «Cadastrar produto» daqui e o «Novo» da importação, 08p) */
  function cpnNovoProd(N, orig) { var L = pega(CPX.D, 'admin.produtos'), A = CPX.D.aberto = CPX.D.aberto || {}, h = stBr(stHoje());
        var ab = N.min > 0 && N.tot < N.min, ul = orig + (N.cu ? ' · último preço ' + stM(N.cu) : '');
        var cur = [[N.pv ? stM(N.pv) : 'Sem preço', 'Preço de venda'], [N.min > 0 ? cpnQt(N.min) + ' un.' : 'Sem mínimo definido', 'Estoque mínimo']];
        if (L && !L.some(function (x) { return x.titulo === N.nm; })) {
          L.push({ id: 'produtos-cpn' + L.length, st: ab ? 'Abaixo do mínimo' : 'Ativo', cor: ab ? 'vermelho' : 'azul', icone: ab ? 'admin-ponta-abaixo-do-minimo' : 'admin-ponta-ativo', critico: ab, titulo: N.nm, sub: 'Sem categoria',
            cel: [N.min > 0 ? [cpnQt(N.tot) + ' de ' + cpnQt(N.min) + ' un.', 'Em estoque', 'contagem'] : [cpnQt(N.tot) + ' un.', 'Em estoque', 'data']].concat(N.sku ? [[N.sku, 'Código', 'curto']] : []), celCrit: ab,
            ab: { curtos: cur, secoes: [['Descrição', 'esq', N.nm]], ultima: ul + ' Você · ' + h }, abaixoMin: ab, grupo: ab ? 'abaixo do mínimo' : 'em dia', menu: 'm0' });
          A.itens = A.itens || {}; A.itens['Produto|' + N.nm] = { curtos: cur, larga: 1, esq: [{ b: 'Descrição', it: [{ p: N.nm }] }], dir: [], verdet: ['Ver todos os detalhes'], rod: { txt: ul, meta: 'Você · ' + h, ver: 'Ver tudo' }, w: 'b' }; }
        return N; }
  /* ---------- salvar: a compra na lista (D.admin.compras), o card aberto, a página e as contas a pagar ---------- */
  function cpnSalvaClique() { var W = CPN.w, F = cpnFalta(W); if (F.txt) return cpnMarca(F);
    stDialogo('Você tem certeza?', '<p class="ds-dialogo-tx">Você tem certeza que deseja salvar as alterações?</p>', [['Cancelar', 'cr-b0', function () { cpnFoco('[data-cpn-salva]'); }], ['Confirmar', 'cr-b1', cpnSalva]]); }
  function cpnG(L, cols, w, dy) { var F = []; L.forEach(function (x, i) { var l = 17 + (i % cols) * (w + 3), y = Math.floor(i / cols) * dy; F.push({ x: x[0], k: 'r', l: l, w: w, y: y, fw: 0 }, { x: String(x[1] == null || x[1] === '' ? '—' : x[1]), k: 'v', l: l, w: w, y: y + 16, fw: 0 }); }); return F; }
  function cpnSalva() { var W = CPN.w; if (!W) return; if (W.ed) return X.cpe.salva(W); var id = cpnGrava(W); CPN.de = null; cpnFecha(); CPX.acxAviso('Compra criada com sucesso!'); CPX.abreTela('detalhe/compra/' + id); }
  /* grava a compra (também a da importação, 08p, com W.origem e W.chave) e devolve o id */
  function cpnGrava(W) { var h = stHoje(), forn = String(W.forn).trim(), doc = stDig(W.doc), es = stEmps(), id = 'compras-n' + (CPN.seq++);
    var P = W.parc.map(function (p) { return { v: p.v, venc: p.venc, conta: p.conta }; }), n = P.length, tot = cpnTot(W), sub = cpnSub(W), dsc = cpnDsc(W), venc = P.some(function (p) { return p.venc < h; });
    var st = venc ? 'Vencida' : 'A pagar', lin = P.map(function (p, i) { return (i + 1) + ' de ' + n + ' · vence ' + stBr(p.venc) + ' · ' + stM(p.v) + ' · ' + (p.venc < h ? 'Vencida' : 'A pagar'); });
    var c = { id: id, cod: String(W.cod).trim(), desc: String(W.desc).trim(), forn: forn, doc: doc, emp: W.emp || es[0].nome, cat: W.cat, cc: W.cc, data: W.data, obs: W.obs, resp: W.resp || '', nfe: W.nfe || '', prods: W.prods.map(function (p) { return { nome: p.nome, q: +p.q || 0, custo: +p.custo || 0, preco: +p.preco || 0, manter: !!p.manter }; }), parc: P, tot: tot, dscT: W.dscT, dsc: W.dsc, frete: W.frete, outras: W.outras, origem: W.origem || 'Lançamento manual' };
    if (W.chave) c.chave = W.chave; CPN.L.push(c);
    var it = { id: id, novaCompra: true, cod: c.cod, dataC: stBr(c.data), origemCompra: W.origem || 'Lançamento manual', st: st, cor: venc ? 'vermelho' : 'amarelo', icone: venc ? 'admin-ponta-vencida' : 'admin-ponta-a-pagar', critico: venc, titulo: c.desc, sub: forn,
      cel: [[stBr(P[0].venc).slice(0, 5), 'Próximo vencimento', 'contagem'], [stM(tot), 'Valor', 'moeda']],
      ab: { curtos: [[c.cod, 'Código'], [W.origem || 'Lançamento manual', 'Origem'], [c.cat || '—', 'Categoria'], [P[0].conta, 'Conta bancária']], secoes: [['Descrição', 'esq', c.desc + ' · PARCELAS · ' + lin.join(' · ')], ['Contato', 'dir', forn + ' · Fornecedor · — · WhatsApp']],
        ultima: 'Compra em ' + stBr(c.data).slice(0, 5) + ' · “—” ' + forn + ' · Ver tudo' }, menu: 'm0' };
    var L = pega(CPX.D, 'admin.compras'); if (L) L.unshift(it);
    var A = CPX.D.aberto = CPX.D.aberto || {}; A.itens = A.itens || {};
    A.itens['Compra|' + c.desc] = { curtos: it.ab.curtos, larga: 1, esq: [{ b: 'Descrição', it: [{ p: c.desc }] }, { b: 'Parcelas', it: [{ cx: lin.map(function (t) { return { t: t }; }) }] }],
      dir: [{ b: 'Contato', it: [{ pes: [{ nome: forn, sm: ['Fornecedor', '—'], wa: true }] }] }], verdet: ['Ver todos os detalhes'], rod: { txt: 'Compra em ' + stBr(c.data).slice(0, 5) + ' · “—”', meta: forn, ver: 'Ver tudo' }, w: 'a' };
    var dd = CPX.D.detalhe = CPX.D.detalhe || {}; dd.paginas = dd.paginas || {};
    dd.paginas['Compra|' + st + '|' + c.desc + '|' + forn] = { alerta: [], nome: 'Compra ' + c.desc, cartao: { letra: null, objeto: 'Compra', status: st, alertas: [], titulo: c.desc, sub: forn, /* 09/12 (conferência de tela UI-2, item 4): título = descrição e fornecedor embaixo, como no card da lista */ celulas: [[stBr(P[0].venc).slice(0, 5), 'Próximo vencimento'], [stM(tot), 'Valor']] },
      abas: [['Resumo', ''], ['Produtos', ''], ['Anexos', ''], ['Atividades', '']], mais: ['Pagar', 'Editar', 'Adicionar lembrete', 'Excluir'],
      blocos: [{ lado: 'principal', t: 'Vínculos', n: '0', acoes: [{ x: 'Vincular', k: 'b' }], folhas: [{ x: 'Nenhum item.', k: 'v', l: 17, w: 919, y: 0, fw: 0 }] },
        { lado: 'principal', t: 'Parcelas', n: '', acoes: [], folhas: lin.map(function (t, i) { return { x: t + '\nVer conta a pagar', k: 'b', l: 17, w: 919, y: i * 42 }; }) },
        { lado: 'principal', t: 'Produtos', n: String(c.prods.length), acoes: [], folhas: c.prods.map(function (p, i) { return { x: p.nome + ' · ' + String(p.q).replace('.', ',') + ' un. · custo ' + stM(p.custo) + ' · preço de venda ' + stM(p.preco) + ' · ' + stM(p.q * p.custo), k: 'v', l: 17, w: 919, y: i * 24, fw: 0 }; }) },
        { lado: 'principal', t: 'Cadastro da compra', n: '', acoes: [], folhas: cpnG([['Código', c.cod], ['Descrição', c.desc], ['Fornecedor', forn], ['CPF/CNPJ', stDoc(doc)], ['Categoria', c.cat], ['Centro de custo', c.cc], ['Observação', c.obs], ['Responsável', c.resp], ['Nota de entrada', c.nfe]].concat(es.length > 1 ? [['Empresa', c.emp]] : []), 4, 226, 50) },
        { lado: 'principal', t: 'Valores', n: '', acoes: [], folhas: cpnG([['Subtotal', stM(sub)], ['Desconto', dsc ? stM(dsc) + (W.dscT === '%' ? ' (' + stN(+W.dsc) + '%)' : '') : ''], ['Frete', +W.frete ? stM(+W.frete) : ''], ['Outras despesas', +W.outras ? stM(+W.outras) : ''], ['Valor total', stM(tot)]], 4, 226, 50) },
        { lado: 'apoio', t: 'Situação e números', n: '', acoes: [], folhas: cpnG([['Data da compra', stBr(c.data)], ['Conta bancária', P[0].conta], ['Próximo vencimento', stBr(P[0].venc).slice(0, 5)], ['Parcelas', '0 de ' + n + ' paga']], 1, 286, 46) },
        { lado: 'apoio', t: 'Contato', n: '', acoes: [], folhas: [{ x: 'Fornecedor', k: 'r', l: 17, w: 286, y: 0, fw: 0 }, { x: forn + ' · —', k: 'v', l: 17, w: 286, y: 16, fw: 0 }] },
        { lado: 'apoio', t: 'Últimas atividades', n: '', acoes: [{ x: 'Ver todas as atividades', k: 'a' }], folhas: [{ x: 'Compra criada · Você · ' + stBr(h), k: 'v', l: 17, w: 286, y: 0, fw: 0 }] }] };
    cpnContas(c); cpnGravaProd(c); return id; }
  /* ao criar, o custo (último preço) e o preço de venda voltam ao cadastro do produto (compras.feature, «Produtos da compra e estoque»; CCH 485-517); a quantidade em estoque é do CAD-4.
     Na importação (08p), o produto existente sem margem mantém o preço do cadastro (manter) */
  function cpnGravaProd(c) { var L = pega(CPX.D, 'admin.produtos') || [], A = (CPX.D.aberto && CPX.D.aberto.itens) || {};
    c.prods.forEach(function (p) { var x = L.filter(function (y) { return y.titulo === p.nome; })[0]; if (!x) return; var ab = x.ab = x.ab || {}, ao = A['Produto|' + p.nome];
      var poe = function (cs) { if (p.manter) return; var pv = (cs || []).filter(function (k) { return k[1] === 'Preço de venda'; })[0]; if (pv) pv[0] = stM(p.preco); else if (cs) cs.unshift([stM(p.preco), 'Preço de venda']); };
      var ul = function (t) { t = String(t || ''); var u = 'último preço ' + stM(p.custo); return /último preço R\$\s?[\d.,]+/.test(t) ? t.replace(/último preço R\$\s?[\d.,]+/, u).replace(/^Compra de [^·]+·/, 'Compra de ' + c.forn + ' ·') : 'Compra de ' + c.forn + ' · ' + u; };
      ab.curtos = ab.curtos || []; poe(ab.curtos); ab.ultima = ul(ab.ultima);
      if (ao) { if (ao.curtos !== ab.curtos) poe(ao.curtos); if (ao.rod) ao.rod.txt = ul(ao.rod.txt); } }); }
  /* as contas a pagar da compra (Fluxo de caixa › A pagar), ligadas a ela: «Conta vinculada à compra {código}» (08b) */
  function cpnContas(c) { var L = pega(CPX.D, 'financeiro.contas'), h = stHoje(), n = c.parc.length; if (!L) return;
    c.parc.forEach(function (p, i) { var vc = p.venc < h, d = c.desc + (n > 1 ? ' (' + (i + 1) + '/' + n + ')' : ''), c0 = vc ? [Math.round((Date.parse(h) - Date.parse(p.venc)) / 864e5) + ' dias', 'Venceu há'] : [stBr(p.venc).slice(0, 5), 'Vence em'];
      L.push({ obj: 'Compra a pagar', st: vc ? 'Vencida' : 'Em dia', cor: vc ? 'vermelho' : 'verde', icone: vc ? 'fin-alerta' : 'st-concluida', crit: vc, titulo: d, pre: c.cat ? c.cat + ' · ' : '', cli: c.forn, link: true,
        cels: [{ v: c0[0], r: c0[1], w: 96, tipo: 'data' }, { v: stM(p.v), r: 'Valor', w: 96, tipo: 'moeda' }], alertas: [], mais: ['Pagar', 'Editar', 'Adicionar lembrete', 'Excluir'],
        id: 'cpn-' + c.id + '-' + (i + 1), codigo: c.cod + '.' + (i + 1), vinculo: { tipo: 'compra', cod: c.cod }, pago: 0, lado: 'pagar', centroCusto: c.cc || '', /* D-159, B7: ComprasCommandHandler.cs:256 */
        ab: { curtos: [[c0[0], c0[1]], [stM(p.v), 'Valor']], secoes: [['Descrição', 'esq', d], ['Onde', 'dir', 'Compra a pagar · ' + c.forn]] }, objAttr: 'A pagar' }); }); }
  /* ---------- entradas: «Nova compra» abre esta aba; o «Dar entrada» (aba de criar com os itens da nota) segue no 12-criar, sem os três da D-84 e com a situação só leitura ---------- */
  function cpnCrCompra() { if (typeof stD84 === 'function') stD84(); var o = CR.j && CR.j.objetos && CR.j.objetos.compra; if (!o || o._cpn) return; o._cpn = 1;
    o.dir = (o.dir || []).map(function (c) { return c.rotulo === 'Status' && c.tipo === 'escolha' ? { tipo: 'cartao', rotulo: 'Situação', valor: 'A pagar' } : c; }); }
  var cpnCrAbreAntes = CPX.crAbreGancho; CPX.crAbreGancho = function (chave, pre) { /* o gancho do crAbre na posição do antigo 08o (motor/08o-financeiro-compras-ganchos.js) */
    if (chave === 'compra' && !(pre && (pre.editar || (pre.val && pre.val['Itens'])))) { CR.menu = false; crMenu(); cpnAbre(pre); return Promise.resolve(); }
    if (chave === 'compra') crJ().then(cpnCrCompra); return cpnCrAbreAntes(chave, pre); };
  ['input', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { var x = e.target, W = CPN.w; if (!W || !x || !x.closest) return;
    if (x.hasAttribute('data-cpn-ip-q')) { var q = x.value.trim().toLowerCase(); [].forEach.call(document.querySelectorAll('[data-cpn-ip-l]'), function (l) { l.hidden = !!q && l.getAttribute('data-cpn-ip-l').indexOf(q) < 0; }); return; }
    if (x.hasAttribute('data-cpn-ip')) return cpnIpEstado();
    if (!x.closest('#cp-aba')) return; var k = x.getAttribute('data-st-f'); if (!k) return; e.stopImmediatePropagation(); var v = x.value;
    cpnVencRuim(W, k, v, x);
    if (k === 'n') { if (ev !== 'change') return; if (cpnTot(W) === 0) { x.value = String(W.parc.length); return cpnRodape('Você ainda não possui produtos e valores associados a esta compra'); } W.sujo = true; cpnSyncParc(W, +v); return cpnDesenha('#cpn-cond'); }
    if (/^prods\.\d+\.(custo|preco)$|^parc\.\d+\.v$|^(dsc|frete|outras)$/.test(k)) v = v.trim() === '' ? '' : fxBR(v); else if (/^prods\.\d+\.q$/.test(k)) v = parseFloat(String(v).replace(',', '.')) || 0;
    if (/^parc\.\d+\.conta$/.test(k)) W.parc[+k.split('.')[1]].limpou = v === '';
    stPoe(W, k, v); W.sujo = true;
    if (W.err[k] && String(x.value).trim()) { delete W.err[k]; x.removeAttribute('aria-invalid'); var cx = x.closest('.cr-c'); if (cx) { cx.classList.remove('err'); var mm = cx.querySelector('.m'); if (mm) mm.remove(); } }
    if (k === 'forn') { if (ev !== 'change') return; W.doc = cpnDocDe(v); delete W.err.doc; return cpnDesenha('#cpn-forn'); }
    if (k === 'dscT' || (k === 'dsc' && ev === 'change')) delete W.err.dsc;
    cpnAtualiza(); }, true); });
  window.addEventListener('click', function (e) { var g = e.target, b, W = CPN.w; if (!W || !g || !g.closest || !g.closest('#cp-aba')) return;
    var pega1 = function (s) { return (b = g.closest(s)); }, para = function () { e.stopImmediatePropagation(); e.preventDefault(); };
    if (pega1('[data-cpn-x], [data-cpn-cancela]')) { para(); return cpnCancela(); }
    if (pega1('[data-cpn-tab]')) { para(); W.aba = +b.getAttribute('data-cpn-tab'); return cpnDesenha('#cpn-t' + W.aba); } /* Lote 5, item 2 */
    if (pega1('[data-cpn-salva]')) { para(); return cpnSalvaClique(); }
    if (pega1('[data-cpn-incluir]')) { para(); return cpnIncluir(); }
    if (pega1('[data-cpn-cad]')) { para(); return cpnCadProd(); }
    if (pega1('[data-cpn-q]')) { para(); var i = +b.getAttribute('data-cpn-i'), p = W.prods[i]; if (!p) return; p.q = Math.max(1, (+p.q || 0) + (+b.getAttribute('data-cpn-q'))); W.sujo = true; return cpnDesenha('[data-cpn-q="' + b.getAttribute('data-cpn-q') + '"][data-cpn-i="' + i + '"]'); }
    if (pega1('[data-cpn-rm]')) { para(); W.prods.splice(+b.getAttribute('data-cpn-rm'), 1); W.sujo = true; return cpnDesenha(W.prods.length ? '[data-cpn-rm="0"]' : '[data-cpn-incluir]'); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && CPN.w && $('#cp-aba') && !$('.ds-dialogo-veu')) { e.stopImmediatePropagation(); e.preventDefault(); cpnCancela(); } }, true);
  /* ===== financeiro-compra-importa ===== (LOTE 7 itens 5 e 6 da conferência de tela, 09/12/2026, PM do Financeiro; compras.feature: «Importar a nota XML (NF-e)»,
     «Importar a NF-e: passo Importação do XML», «… passo Produtos», «… passo Resumo e conclusão» e «Importar nota já lançada»; D-44).
     A importação da NF-e de compra em 3 passos, como a produção (Views/ComprasImportacao/Importacao.cshtml, Produtos.cshtml e Conclusao.cshtml; Scripts/Pages/compras-importacao/
     comprasImportacao.js; ComprasImportacaoController.cs; ImportacaoDeComprasXmlCommandHandler.cs; textos tcoreComprasCompraImportacao_* e comprasImportacaoAvisoDivergenciaValorNfe):
     - entra por «+ Novo › XML de NF-e (produto)» (08m) e pelo «Dar entrada» da NF-e em Notas fiscais › Recebidas (08l), que pula a escolha do arquivo («Captura automática»);
     - 1. Importação do XML: o arquivo .xml é lido na hora; o protótipo lê a NF-e de verdade e confere o destinatário com as empresas da base e a chave com as compras;
     - 2. Produtos: cada item da nota com «Novo» ou «Pesquisar» (abre em «Pesquisar» quando o produto já existe: SKU e nome, só SKU ou só nome), margem por linha e para todos;
     - 3. Resumo e conclusão: a lateral, os produtos, o aviso de diferença com o total da NF-e, observações, valores e parcelas (as peças da Nova compra, 08o);
     - Salvar cria a compra, as contas a pagar, os produtos novos e o fornecedor novo; nos existentes grava custo, preço (só com margem), ICMS e CFOP.
     A lista de CFOP é reduzida no protótipo (a produção lista a tabela do banco). A entrada no estoque é do CAD-4, como na Nova compra. */
  var CI = { w: null, de: null, trib: {} };
  var CI_ICMS = [['00', 'Tributada integralmente'], ['10', 'Tributada e com cobrança do ICMS por substituição tributária'], ['20', 'Com redução de base de cálculo'],
    ['30', 'Isenta ou não tributada e com cobrança do ICMS por substituição tributária'], ['40', 'Isenta'], ['41', 'Não tributada'], ['50', 'Suspensão'], ['51', 'Diferimento'],
    ['60', 'ICMS cobrado anteriormente por substituição tributária'], ['70', 'Com redução de base de cálculo e cobrança do ICMS por substituição tributária'], ['90', 'Outras'],
    ['101', 'Tributada pelo Simples Nacional com permissão de crédito'], ['102', 'Tributada pelo Simples Nacional sem permissão de crédito'], ['103', 'Isenção do ICMS no Simples Nacional para faixa de receita bruta'],
    ['201', 'Tributada pelo Simples Nacional com permissão de crédito e com cobrança do ICMS por substituição tributária'], ['202', 'Tributada pelo Simples Nacional sem permissão de crédito e com cobrança do ICMS por substituição tributária'],
    ['203', 'Isenção do ICMS no Simples Nacional para faixa de receita bruta e com cobrança do ICMS por substituição tributária'], ['300', 'Imune'], ['400', 'Não tributada pelo Simples Nacional'],
    ['500', 'ICMS cobrado anteriormente por substituição tributária (substituído) ou por antecipação'], ['900', 'Outros']].map(function (x) { return [x[0], x[0] + ' - ' + x[1]]; });
  var CI_ST = 'Venda de mercadoria adquirida ou recebida de terceiros em operação com mercadoria sujeita ao regime de substituição tributária, na condição de contribuinte ';
  var CI_CFOP = [['5101', 'Venda de produção do estabelecimento'], ['5102', 'Venda de mercadoria adquirida ou recebida de terceiros'], ['5403', CI_ST + 'substituto'], ['5405', CI_ST + 'substituído'],
    ['6101', 'Venda de produção do estabelecimento'], ['6102', 'Venda de mercadoria adquirida ou recebida de terceiros'], ['6108', 'Venda de mercadoria adquirida ou recebida de terceiros, destinada a não contribuinte'],
    ['6403', CI_ST + 'substituto']].map(function (x) { return [x[0], x[0] + ' - ' + x[1]]; });
  var CI_TX = { semArq: 'Selecione o XML da Nota Fiscal para avançar.', vazio: 'Houve um problema ao carregar o arquivo. Por favor, tente novamente', tipo: 'Tipo de arquivo inválido.',
    leitura: 'Erro ao carregar o arquivo, tente novamente', naoNfe: 'O arquivo XML não é uma NFE ou sua formatação está fora do padrão.', deser: 'Ocorreu um erro ao desserializar o arquivo:',
    ja: 'Compra já importada para essa chave nfe: ', destVazio: 'O CNPJ do destinatário deve ser informado.', dest: 'O destinatário deste XML (CNPJ {CNPJ}) não é uma empresa desta base. CNPJs aceitos: {lista}.',
    falta2: 'Para avançar, preencha todos os dados obrigatórios.', mg: 'A margem de lucro precisa ser menor que 100%.', vinc: 'Selecione a qual fornecedor vincular esta nota.', jaNota: 'Esta nota já foi lançada em Compras.' };
  /* «Para conferir no protótipo»: casos de leitura (PADRÃO NOVO, apoio de protótipo, como o do serviço tomado) */
  var CI_CASOS = [['ok', 'NF-e com produto já cadastrado e produto novo, fornecedor cadastrado'], ['forn-novo', 'Fornecedor sem cadastro (criado ao salvar)'], ['dois', 'Fornecedor com dois cadastros no mesmo CNPJ'],
    ['diverge', 'Total da NF-e diferente do total da compra (aviso de diferença)'], ['sem-parc', 'NF-e sem parcelas (1x, vence em 30 dias)'], ['dest-fora', 'Recusa: destinatário fora da base'],
    ['dest-vazio', 'Recusa: sem o CNPJ do destinatário'], ['ja', 'Recusa: chave já importada (compra 1018)'], ['nao-nfe', 'Recusa: XML que não é NF-e'], ['deser', 'Recusa: XML com erro de formato'],
    ['tipo', 'Recusa: arquivo que não é XML'], ['vazio', 'Recusa: arquivo vazio']];
  /* as chaves já importadas de Notas recebidas: NF-e 48090 (compra 1018) e 10774 (compra 1027) */
  var CI_JA = ['42260900000123000145550010000480901000480903', '42261000000456000178550010000107741000107745'];
  function ciJa(ch) { ch = stDig(ch); if (!ch) return false; var R = typeof NR !== 'undefined' && NR && NR.dados && NR.dados.notas || [];
    return CI_JA.indexOf(ch) >= 0 || CPN.L.some(function (c) { return stDig(c.chave) === ch; }) || R.some(function (n) { return n.mod === 'nfe' && n.compra && stDig(n.chave) === ch; }); }
  function ciAmostra(caso) { var it = function (nome, sku, un, q, u, ic, cf) { return { nome: nome, sku: sku, un: un, q: q, u: u, t: stR(q * u), icms: ic, cfop: cf }; };
    var n = { num: '58213', serie: '1', chave: '42261034567890000180550010000582131000582137', emissao: '2026-10-08', forn: 'Refrigás Distribuidora Ltda', doc: stFornDe('Refrigás Distribuidora').doc, dest: ST_EMP[0].doc,
      itens: [it('Compressor 18k', 'CMP-18K', 'UN', 2, 1890, '102', '5102'), it('Válvula de expansão TXV 3 TR', 'TXV-3TR', 'UN', 4, 206, '102', '5102')], frete: 80, dsc: 0, outras: 0, ipi: 0,
      parc: [{ venc: '2026-11-07', v: 2342 }, { venc: '2026-12-07', v: 2342 }] };
    if (caso === 'forn-novo') Object.assign(n, { num: '3412', chave: '42261032100099000162550010000034121000034128', forn: 'Distribuidora Polar Peças Ltda', doc: stDv('321000990001'), frete: 0, parc: [{ venc: '2026-11-08', v: 1875 }],
      itens: [it('Motor ventilador condensadora 1/3 cv', 'MVC-13', 'UN', 3, 465, '500', '5405'), it('Capacitor 35µF', 'CAP-35', 'UN', 10, 48, '500', '5405')] });
    if (caso === 'dois') Object.assign(n, { num: '33190', chave: '42261056789012000150550010000331901000331905', forn: 'Cobre Forte Comércio Ltda', doc: stFornDe('Cobre Forte').doc, frete: 0, parc: [{ venc: '2026-11-09', v: 447 }],
      itens: [it('Tubo de cobre 1/4 pol. (m)', 'TUB-014', 'M', 30, 14.9, '102', '5102')] });
    if (caso === 'diverge') Object.assign(n, { ipi: 37.4, parc: [{ venc: '2026-11-07', v: 2360.7 }, { venc: '2026-12-07', v: 2360.7 }] });
    if (caso === 'sem-parc') n.parc = [];
    if (caso === 'dest-fora') n.dest = ST_FORA; if (caso === 'dest-vazio') n.dest = ''; if (caso === 'ja') n.chave = CI_JA[0];
    n.total = stR(n.itens.reduce(function (a, x) { return a + x.t; }, 0) - n.dsc + n.frete + n.outras + n.ipi); return n; }
  function ciCaso(caso) { if (caso === 'nao-nfe') return { erro: CI_TX.naoNfe }; if (caso === 'deser') return { erro: CI_TX.deser + ' Data at the root level is invalid. Line 1, position 1.' }; return ciAmostra(caso); }
  /* o arquivo de verdade: a NF-e (infNFe) lida no navegador; no sistema quem lê é o servidor */
  function ciArquivo(f, cb) { var r = new FileReader(); r.onload = function () { cb(ciLeXml(String(r.result || ''))); }; r.onerror = function () { cb({ erro: CI_TX.leitura }); }; r.readAsText(f); }
  function ciLeXml(tx) { var d; try { d = new DOMParser().parseFromString(tx, 'application/xml'); } catch (e) { return { erro: CI_TX.deser + ' ' + e.message }; }
    var pe = d.getElementsByTagName('parsererror')[0]; if (pe) return { erro: CI_TX.deser + ' ' + String(pe.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160) };
    var g = function (el, t) { var x = el && el.getElementsByTagName(t)[0]; return x ? String(x.textContent || '').trim() : ''; }, nb = function (el, t) { return parseFloat(g(el, t)) || 0; };
    var inf = d.getElementsByTagName('infNFe')[0], ide = inf && inf.getElementsByTagName('ide')[0]; if (!inf || !ide) return { erro: CI_TX.naoNfe };
    var em = inf.getElementsByTagName('emit')[0], de = inf.getElementsByTagName('dest')[0], tot = inf.getElementsByTagName('ICMSTot')[0];
    var it = [].map.call(inf.getElementsByTagName('det'), function (x) { var p = x.getElementsByTagName('prod')[0], ic = x.getElementsByTagName('ICMS')[0];
      return { nome: g(p, 'xProd'), sku: g(p, 'cProd'), un: g(p, 'uCom'), q: nb(p, 'qCom'), u: nb(p, 'vUnCom'), t: nb(p, 'vProd'), icms: g(ic, 'CSOSN') || g(ic, 'CST'), cfop: g(p, 'CFOP'), ncm: g(p, 'NCM'), ean: /^\d+$/.test(g(p, 'cEAN')) ? g(p, 'cEAN') : '', orig: g(ic, 'orig') }; }); /* ncm, ean e orig: para a importação de produtos (produto-editar.js) */
    if (!it.length) return { erro: CI_TX.naoNfe };
    return { num: g(ide, 'nNF'), serie: g(ide, 'serie'), chave: String(inf.getAttribute('Id') || '').replace(/^NFe/i, ''), emissao: (g(ide, 'dhEmi') || g(ide, 'dEmi')).slice(0, 10), forn: g(em, 'xNome'),
      doc: g(em, 'CNPJ') || g(em, 'CPF'), dest: g(de, 'CNPJ') || g(de, 'CPF'), itens: it, frete: nb(tot, 'vFrete'), dsc: nb(tot, 'vDesc'), outras: nb(tot, 'vOutro'), total: nb(tot, 'vNF'),
      parc: [].map.call(inf.getElementsByTagName('dup'), function (x) { return { venc: g(x, 'dVenc'), v: nb(x, 'vDup') }; }) }; }
  /* o destinatário é comparado com todas as empresas da base; a chave, com as compras (EmpresaDaCompra.cs:18-27; ImportarNFeComprasValidator.cs:29-42) */
  function ciValida(n) { var d = stDig(n.dest); if (!d) return CI_TX.destVazio;
    if (!ST_EMP.some(function (e) { return e.doc === d; })) return CI_TX.dest.replace('{CNPJ}', stDoc(d)).replace('{lista}', ST_EMP.map(function (e) { return stDoc(e.doc); }).join(', '));
    return ciJa(n.chave) ? CI_TX.ja + n.chave + '.' : ''; }
  /* a NF-e da nota recebida («Dar entrada»): { num, serie, chave, forn, doc, valor, emissao, emp, itens: [[nome, quantidade, valor total]] } */
  function ciDeNota(n) { var it = (n.itens || []).map(function (i) { var q = +i[1] || 1; return { nome: i[0], sku: '', un: 'UN', q: q, u: stR((+i[2] || 0) / q), t: +i[2] || 0, icms: '102', cfop: '5102' }; });
    if (!it.length) it = [{ nome: 'Produtos da NF-e ' + n.num, sku: '', un: 'UN', q: 1, u: +n.valor || 0, t: +n.valor || 0, icms: '102', cfop: '5102' }];
    return { num: String(n.num), serie: String(n.serie || ''), chave: String(n.chave || ''), emissao: String(n.emissao || '').slice(0, 10), forn: n.forn, doc: stDig(n.doc), dest: (ST_EMP[(+n.emp || 1) - 1] || ST_EMP[0]).doc,
      itens: it, frete: 0, dsc: 0, outras: 0, total: +n.valor || 0, parc: [] }; }
  /* ---------- os produtos: o cadastro, a busca e o preço ---------- */
  function ciCad() { return (pega(CPX.D, 'admin.produtos') || []).map(function (p) { var ab = p.ab || {}, sk = (p.cel || []).filter(function (c) { return c[1] === 'Código'; })[0], pv = (ab.curtos || []).filter(function (c) { return c[1] === 'Preço de venda'; })[0];
    return { nome: p.titulo, sku: sk ? sk[0] : '', preco: pv && /R\$/.test(pv[0]) ? fxBR(pv[0]) : 0 }; }); }
  function ciNorm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function ciAcha(x) { var C = ciCad(), nm = ciNorm(x.nome), sk = ciNorm(x.sku), a = null;
    if (sk) a = C.filter(function (c) { return ciNorm(c.sku) === sk && ciNorm(c.nome) === nm; })[0] || C.filter(function (c) { return ciNorm(c.sku) === sk; })[0];
    if (a) return { c: a, nome: false }; a = C.filter(function (c) { return ciNorm(c.nome) === nm; })[0]; return a ? { c: a, nome: true } : null; }
  /* achado sozinho, o ICMS vem da nota e o CFOP do cadastro; o SKU é o do cadastro, ou o da nota quando achou só pelo nome (compras-importacao-produto-existente) */
  function ciLinha(x) { var a = ciAcha(x), t = a ? CI.trib[a.c.nome] || {} : {};
    return { x: x, tab: a ? 'pesq' : 'novo', n: { nome: x.nome, sku: x.sku, icms: x.icms, cfop: x.cfop }, ref: a ? a.c.nome : '', s: a ? { sku: a.nome ? x.sku : a.c.sku, icms: x.icms, cfop: t.cfop || '', pv0: a.c.preco } : null,
      q: x.q, custo: x.u, mg: '', busca: '' }; }
  function ciMgOk(p) { var m = String(p.mg).trim() === '' ? 0 : +p.mg; return m > 0 && m < 100; }
  function ciPv(p) { if (String(p.mg).trim() !== '' && +p.mg >= 100) return null; /* 12/12 (volta 54): margem de 100% ou mais não tem preço de venda: «—» (Produtos.cshtml; AT-3162) */ return ciMgOk(p) ? stR((+p.custo || 0) / (1 - p.mg / 100)) : p.tab === 'pesq' && p.ref ? p.s.pv0 : null; }
  function ciPreco(p) { var v = ciPv(p); return v == null ? stR(+p.custo || 0) : v; }
  function ciNome(p) { return p.tab === 'pesq' ? p.ref : String(p.n.nome).trim(); }
  /* ---------- o que falta em cada passo ---------- */
  function ciFalta2(W) { for (var i = 0; i < W.prods.length; i++) if (+W.prods[i].mg >= 100) return { txt: CI_TX.mg, k: ['prods.' + i + '.mg'] };
    var K = []; W.prods.forEach(function (p, i) { var b = 'prods.' + i + '.'; if (p.tab === 'novo' && !String(p.n.nome).trim()) K.push(b + 'n.nome'); if (p.tab === 'pesq' && !p.ref) K.push(b + 'ref');
      if (String(p.q).trim() === '') K.push(b + 'q'); /* 12/12 (volta 55): só o campo vazio barra; quantidade 0 passa (comprasImportacao.js:378-420) */ if (String(p.custo).trim() === '') K.push(b + 'custo'); });
    return { txt: K.length ? CI_TX.falta2 : '', k: K }; }
  function ciFalta(W) { if (W.lendo) return { txt: W.lendo === 1 ? 'Realizando a leitura do arquivo...' : W.lendo === 2 ? 'Capturando os produtos do arquivo...' : 'Carregando o resumo da compra...', k: [] };
    if (W.passo === 1) return W.nota ? { txt: '', k: [] } : { txt: CI_TX.semArq, k: ['arq'] };
    if (W.passo === 2) return ciFalta2(W);
    return W.fst === 'dois' && !String(W.forn).trim() ? { txt: CI_TX.vinc, k: ['forn'] } : cpnFalta(W); }
  /* ---------- passo 1 ---------- */
  function ciP1(W) { var e = W.err.arq;
    if (W.orig === 'auto') return '<p class="d ci-lendo" role="status" data-ci-lendo="">Capturando os produtos do arquivo...</p>';
    return '<p class="d cr-nota"><b>Realize a importação do arquivo XML da sua Nota Fiscal de compra</b><br>Selecione o arquivo no formato XML referente a Nota Fiscal de compra, a partir disso você poderá registrar sua compra, atualizar seu estoque de produtos e gerar contas a pagar.</p>' +
      '<section class="cr-sec"><div class="cr-c' + (e || W.recusa ? ' err' : '') + '" data-st-c="ci-arq"><span class="lb" id="ci-arq-lb">Arquivo XML da NF-e <i class="req" aria-hidden="true">*</i></span><div class="st-arq">' +
      '<button type="button" class="cr-b0" data-ci-escolhe="" aria-describedby="ci-arq-lb ci-arq-n"' + (W.lendo ? ' aria-disabled="true"' : '') + '>Selecione o arquivo XML</button><span class="d" id="ci-arq-n">' + esc(W.arq ? W.arq.nome : 'Nenhum arquivo selecionado') + '</span></div>' +
      '<input type="file" id="ci-arq" accept=".xml,application/xml,text/xml" hidden tabindex="-1">' + (W.recusa ? '<p class="m" role="alert" data-ci-recusa="">' + esc(W.recusa) + '</p>' : e ? '<p class="m" role="alert">' + esc(CI_TX.semArq) + '</p>' : '') + '</div>' +
      (W.lendo ? '<p class="d ci-lendo" role="status" data-ci-lendo="">' + (W.lendo === 1 ? 'Realizando a leitura do arquivo...' : 'Capturando os produtos do arquivo...') + '</p>' : '') + '</section>' +
      '<details class="st-sim"' + (W.simAb ? ' open' : '') + '><summary>Para conferir no protótipo: simular a leitura de um arquivo</summary><div class="cr-c" style="margin-top:var(--md-sys-space-8)"><label for="ci-caso">Arquivo de exemplo</label><select id="ci-caso" data-ci-caso=""><option value="">Escolha um caso</option>' +
      CI_CASOS.map(function (c) { return '<option value="' + c[0] + '"' + (W.caso === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select><div class="d">Só no protótipo: no sistema, o que vale é o arquivo escolhido.</div></div></details>'; }
  /* ---------- passo 2 ---------- */
  function ciP2(W) {
    return '<p class="d cr-nota"><b>Concilie os produtos da Nota Fiscal</b><br>Confira se os produtos da Nota Fiscal estão corretamente associados, caso necessário altere manualmente ou cadastre um novo produto na Auvo. O estoque, valores de compra e venda e informações de tributação (CSOSN e CFOP) dos produtos existentes serão atualizadas para os produtos existentes e cadastradas junto aos novos.</p>' +
      '<section class="cr-sec"><div class="cr-c" data-st-c="ci-mgl"><label for="ci-mgl">Margem de lucro para todos os produtos</label><div class="ci-mgl"><span class="ds-campo-un"><input id="ci-mgl" data-ci-mgl="" inputmode="decimal" placeholder="Ex.: 30,00" value="' + esc(W.mgl) + '" autocomplete="off" aria-describedby="ci-mgl-d">' +
      '<span class="un" aria-hidden="true">%</span></span><button type="button" class="cr-b0" data-ci-mgl-ap="">Aplicar a todos os produtos</button></div><div class="d" id="ci-mgl-d">Preço de venda = custo ÷ (1 − margem%)</div></div></section>' +
      W.prods.map(function (p, i) { return ciItem(W, p, i); }).join(''); }
  function ciItem(W, p, i) { var x = p.x, dl = [['Nome', x.nome], ['Código (SKU)', x.sku || '—'], ['Unidade', x.un || '—'], ['Quantidade', cpnQt(x.q)], ['Valor unitário', stM(x.u)], ['Valor total', stM(x.t || x.q * x.u)]];
    var ab = [['novo', 'Novo'], ['pesq', 'Pesquisar']].map(function (t) { var at = p.tab === t[0];
      return '<button type="button" role="tab" id="ci-tb-' + t[0] + '-' + i + '" aria-selected="' + at + '" aria-controls="ci-tp-' + i + '"' + (at ? '' : ' tabindex="-1"') + ' data-ci-tab="' + t[0] + '" data-ci-i="' + i + '">' + t[1] + '</button>'; }).join('');
    return '<section class="cr-sec" data-ci-it="' + i + '"><h3>Produto ' + (i + 1) + ' de ' + W.prods.length + '</h3><div class="ci-par"><div class="ci-car"><h4>Produtos da Nota Fiscal</h4><dl class="ci-dl">' +
      dl.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl></div><div class="ci-car"><h4>Produtos a serem lançados no Auvo</h4>' +
      '<div class="cr-abas ci-abas" role="tablist" aria-label="Produto ' + (i + 1) + ': cadastrar novo ou pesquisar o existente">' + ab + '</div><div id="ci-tp-' + i + '" role="tabpanel" aria-labelledby="ci-tb-' + p.tab + '-' + i + '">' +
      (p.tab === 'novo' ? ciCampos(W, p, i) : ciPesq(W, p, i)) + '</div></div></div></section>'; }
  function ciPar(h) { return h.replace('<div class="cr-c', '<div class="cr-c par'); }
  function ciCampos(W, p, i) { var b = 'prods.' + i + '.', nv = p.tab === 'novo', o = nv ? p.n : p.s, k = b + (nv ? 'n.' : 's.'), er = function (f) { return W.err[b + f]; }, pv = ciPv(p), cf = CI_CFOP.slice();
    if (o.cfop && !cf.some(function (c) { return c[0] === o.cfop; })) cf.unshift([o.cfop, o.cfop]);
    return '<div class="cr-grade">' + (nv ? stCampo('ci-nome-' + i, 'Nome', o.nome, { fk: b + 'n.nome', req: 1, max: 100, err: er('n.nome') }) + ciPar(stCampo('ci-sku-' + i, 'Código (SKU)', o.sku, { fk: b + 'n.sku', max: 50 }))
        : stCampo('ci-nome-' + i, 'Nome', p.ref, { lerSo: 1 }) + ciPar(stCampo('ci-sku-' + i, 'Código (SKU)', o.sku, { lerSo: 1 }))) +
      stCampo('ci-icms-' + i, 'Situação tributária do ICMS', o.icms, { fk: k + 'icms', ops: CI_ICMS }) + stCampo('ci-cfop-' + i, 'CFOP', o.cfop, { fk: k + 'cfop', ops: cf }) +
      ciPar(stCampo('ci-q-' + i, 'Quantidade de entrada', cpnQt(p.q), { fk: b + 'q', req: 1, mon: 1, err: er('q') })) + ciPar(stCampo('ci-custo-' + i, 'Custo unitário', stN(p.custo), { fk: b + 'custo', req: 1, mon: 1, err: er('custo') })) +
      ciPar(stCampo('ci-mg-' + i, 'Margem de lucro (%)', p.mg === '' ? '' : stN(p.mg), { fk: b + 'mg', mon: 1, err: er('mg') }).replace('autocomplete="off">', 'placeholder="0,00" autocomplete="off">')) +
      ciPar(stCampo('ci-pv-' + i, 'Preço de venda', pv == null ? '' : stM(pv), { lerSo: 1 })) + '</div>'; }
  function ciPesq(W, p, i) { var e = W.err['prods.' + i + '.ref'];
    return '<div class="cr-c' + (e ? ' err' : '') + '" data-st-c="ci-b-' + i + '"><label for="ci-b-' + i + '">Pesquisar por nome ou SKU' + (p.ref ? '' : ' <i class="req" aria-hidden="true">*</i>') + '</label><div class="ci-bx"><input id="ci-b-' + i + '" data-ci-busca="' + i + '" value="' + esc(p.busca) + '" role="combobox" aria-autocomplete="list" aria-expanded="' + !!p.busca + '" aria-controls="ci-lb-' + i + '" autocomplete="off"' + (e ? ' aria-invalid="true"' : '') + '>' +
      '<ul class="ds-busca-lista" role="listbox" id="ci-lb-' + i + '" aria-label="Produtos do cadastro"' + (p.busca ? '' : ' hidden') + '>' + ciRes(p, i) + '</ul></div></div>' + (p.ref ? ciCampos(W, p, i) : ''); }
  function ciRes(p, i) { var q = ciNorm(p.busca); if (!q) return '';
    var L = ciCad().filter(function (c) { return ciNorm(c.nome).indexOf(q) >= 0 || ciNorm(c.sku).indexOf(q) >= 0; }).slice(0, 6);
    if (!L.length) return '<li class="ds-busca-vazio">Produto não encontrado</li>';
    return L.map(function (c, k) { return '<li class="ds-busca-op" role="option" id="ci-op-' + i + '-' + k + '" aria-selected="false" data-ci-esc="' + i + '" data-ci-nome="' + esc(c.nome) + '"><b>' + esc(c.nome) + '</b><span>' + esc(c.sku || 'Sem código') + '</span></li>'; }).join(''); }
  function ciLista(i, abre) { var lb = $('#ci-lb-' + i), x = $('#ci-b-' + i); if (lb) lb.hidden = !abre; if (x) { x.setAttribute('aria-expanded', String(!!abre)); x.removeAttribute('aria-activedescendant'); } }
  /* ---------- passo 3 ---------- */
  function ciDif(W) { var d = stR(W.nota.total - cpnTot(W)); if (!(Math.abs(d) > 0.1)) return '';
    return '<div class="st-aviso st-at" role="note" data-ci-dif=""><p><b>Atenção</b>: O valor total da NF-e importada é de ' + esc(stM(W.nota.total)) + ', gerando uma diferença de ' + esc(stM(Math.abs(d))) + ' em relação ao valor atual da compra. Essa diferença pode ocorrer devido a alterações na quantidade e/ou valor dos produtos, ou mesmo em casos de arredondamentos no valor dos produtos da NF-e. Caso deseje, utilize os campos de Desconto ou Outras Despesas para igualar o valor da compra ao valor original da NF-e.</p></div>'; }
  function ciP3(W) { var cols = 'minmax(0,1.4fr) repeat(4,minmax(0,1fr))'; /* UI-2 item 15 (12/12): os valores todos com R$ e os cabeçalhos sem «(R$)», em uma linha */
    return '<div data-cr-col="principal"><p class="d cr-nota"><b>Visualize o resumo de sua compra e confira os produtos e contas a pagar a serem lançados</b><br>Confira os produtos, valores e pagamentos para a compra e clique em salvar para salvar o cadastro da compra. Caso necessário, realize as alterações manuais.</p>' +
      '<section class="cr-sec"><h3>Produtos</h3><div class="st-tab"><div class="li-cab" style="grid-template-columns:' + cols + '"><span>Produto</span><span class="li-n">Quantidade</span><span class="li-n">Custo unitário</span><span class="li-n">Preço de venda</span><span class="li-n">Valor total</span></div>' +
      W.prods.map(function (p) { return '<div class="li-lin" style="grid-template-columns:' + cols + '"><span>' + esc(ciNome(p)) + '</span><span class="li-n">' + esc(cpnQt(p.q)) + '</span><span class="li-n">' + esc(stM(+p.custo || 0)) + '</span><span class="li-n">' + esc(stM(ciPreco(p))) + '</span><span class="li-tot">' + esc(stM((+p.q || 0) * (+p.custo || 0))) + '</span></div>'; }).join('') +
      '</div><div id="ci-dif" style="margin-top:var(--md-sys-space-12)">' + ciDif(W) + '</div></section>' +
      '<section class="cr-sec"><h3>Observações</h3>' + stCampo('cpn-obs', 'Observações', W.obs, { fk: 'obs', area: 1, max: 10000, ph: 'Escreva aqui' }) + '</section>' +
      '<section class="cr-sec"><h3>Valores</h3>' + cpnValores(W) + '</section><section class="cr-sec"><h3>Pagamento</h3>' + cpnParcTab(W) + '</section></div><div data-cr-col="contexto">' + ciLado(W) + '</div>'; }
  /* SecaoLateral.cshtml:75-181: fornecedor cadastrado (escolhido, CPF/CNPJ travado), sem cadastro (nome e CPF/CNPJ da nota, editáveis) ou em dois cadastros (escolher a qual vincular) */
  function ciLado(W) { var es = stEmps(), c = function (k, rot, o) { return stCampo('ci-' + k, rot, W[k], Object.assign({ fk: k, err: W.err[k] }, o || {})); }, f;
    if (W.fst === 'dois') { var L = stFornDoc(W.doc); f = '<p class="d" data-ci-fst="dois">Há ' + L.length + ' fornecedores com este CPF/CNPJ. Selecione abaixo a qual vincular esta nota</p>' +
      c('forn', 'Vincular ao fornecedor', { req: 1, vazio: 'Selecione o fornecedor', ops: L.map(function (x) { return [x.nome, x.nome + ' · ' + x.ext + ' · cadastrado em ' + stBr(x.em)]; }), dica: 'Estão listados só os cadastros com este CPF/CNPJ.' }) + c('doc', 'CPF/CNPJ', { req: 1, ro: 1 }); }
    else if (W.fst === 'novo') f = c('forn', 'Fornecedor', { req: 1, max: 200 }) + c('doc', 'CPF/CNPJ', { req: 1, max: 18 });
    else f = c('forn', 'Fornecedor', { req: 1, ops: cpnForns() }) + '<p class="ci-ok" data-ci-fst="um"><span class="li-ms" aria-hidden="true">check_circle</span>Fornecedor cadastrado</p>' + c('doc', 'CPF/CNPJ', { req: 1, ro: 1 });
    return c('cod', 'Código da compra', { req: 1, max: 50 }) + c('desc', 'Descrição da compra', { req: 1, max: 200 }) + (es.length > 1 ? stCampo('ci-emp', 'Empresa', W.emp, { lerSo: 1 }) : '') + f +
      c('cat', 'Categoria', { ops: stCats(), vazio: 'Sem categoria' }) + c('cc', 'Centro de custo', { ops: stCcs(W.cc), vazio: 'Sem centro de custo' }) + c('data', 'Data da compra', { req: 1, tipo: 'date' }); }
  /* ao chegar no resumo (a 1ª vez): código «NF-e n», descrição «Compra referente a NF-e n», a empresa do destinatário, o fornecedor pelo CPF/CNPJ, frete, desconto e outras da nota,
     e as parcelas da nota (com a descrição da compra e a conta padrão) ou 1x vencendo em 30 dias (comprasImportacao.js:555-562, 606-620) */
  function ciIniP3(W) { if (W.p3ok) return; W.p3ok = true; var N = W.nota, d = stDig(N.doc), L = stFornDoc(d), e = ST_EMP.filter(function (x) { return x.doc === stDig(N.dest); })[0] || ST_EMP[0], c0 = stContasB()[0];
    Object.assign(W, { cod: 'NF-e ' + N.num, desc: 'Compra referente a NF-e ' + N.num, emp: e.nome, fst: L.length > 1 ? 'dois' : L.length ? 'um' : 'novo', forn: L.length > 1 ? '' : L.length ? L[0].nome : N.forn, doc: stDoc(d),
      cat: '', cc: '', data: N.emissao || stHoje(), obs: '', dscT: 'R$', dsc: N.dsc || '', frete: N.frete || '', outras: N.outras || '', chave: N.chave, origem: W.orig === 'auto' ? 'Captura automática' : 'Importação de XML' });
    W.parc = N.parc.length ? N.parc.slice(0, 16).map(function (p) { return { v: stR(p.v), venc: p.venc, conta: c0, xml: 1 }; }) : [{ v: cpnTot(W), venc: stMais(stHoje(), 30), conta: c0 }]; W.totParc = cpnTot(W); }
  /* ---------- a aba ---------- */
  function ciHtml(W) { var P = ['Importação do XML', 'Produtos', 'Resumo e conclusão'], cap = W.orig === 'auto', p3 = W.passo === 3 && W.lendo !== 3;
    var abas = '<div class="cr-abas" role="tablist" aria-label="Passos da importação">' + P.map(function (t, i) { var n = i + 1, at = W.passo === n, pode = n < W.passo && !(cap && n === 1) && !W.lendo;
      return '<button type="button" role="tab" id="ci-tab' + n + '" aria-selected="' + at + '" aria-controls="ci-corpo"' + (at ? '' : ' tabindex="-1"') + (at || pode ? '' : ' disabled title="' + (n > W.passo ? 'Conclua o passo atual para seguir' : cap && n === 1 ? 'A nota veio de Notas fiscais › Recebidas' : 'Aguarde a leitura') + '"') + (pode ? ' data-ci-ir="' + n + '"' : '') + '>' + n + '. ' + esc(t) + '</button>'; }).join('') + '</div>';
    var corpo = W.lendo === 3 ? '<p class="d ci-lendo" role="status" data-ci-lendo="">Carregando o resumo da compra...</p>' : W.passo === 1 ? ciP1(W) : W.passo === 2 ? ciP2(W) : (window.MOTOR_EXT.stSemLado ? window.MOTOR_EXT.stSemLado(ciP3(W), 'Dados da compra') : ciP3(W)); /* D-144 (20/12): sem coluna lateral; o que ela tinha vira o grupo do alto (08m, stSemLado) */
    var rod = '<span class="msg" id="ci-msg" role="status" aria-live="polite"></span><button type="button" class="cr-b0" data-ci-cancela="">Cancelar</button>' + (W.passo > 1 && !(cap && W.passo === 2) ? '<button type="button" class="cr-b0" data-ci-volta="">Voltar</button>' : '') +
      (W.passo === 3 ? '<button type="button" class="cr-b1" data-ci-salva="" aria-describedby="ci-msg">Salvar</button>' : '<button type="button" class="cr-b1" data-ci-avanca="" aria-describedby="ci-msg">Avançar</button>');
    return '<section id="ci-aba" class="cr" data-ci-aba="" data-ci-passo="' + W.passo + '" role="dialog" aria-modal="true" aria-labelledby="ci-tt" data-ds="Aba de ação" tabindex="-1"><header class="cr-topo"><div><h2 id="ci-tt">Nova compra</h2>' +
      (W.deNota ? '<div class="s">' + esc(W.deNota) + '</div>' : '') + '</div><button type="button" class="cr-x" aria-label="Fechar" data-ci-x="">×</button></header>' + abas +
      '<div class="cr-corpo' + (p3 ? ' dados' : '') + '" id="ci-corpo" role="tabpanel" aria-labelledby="ci-tab' + W.passo + '">' + corpo + '</div><footer class="cr-rod" data-ds="Rodapé com botões">' + rod + '</footer></section>'; }
  function ciCss() { cpnCss(); if (document.getElementById('ci-estilo')) return; var s = document.createElement('style'); s.id = 'ci-estilo';
    s.textContent = '#ci-aba .cr-c input[readonly],#ci-aba .cr-c select[disabled]{background:var(--fundo-sutil);color:var(--texto-secundario)}' +
      '.ci-par{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:var(--md-sys-space-16);align-items:start}@media (max-width:760px){.ci-par{grid-template-columns:minmax(0,1fr)}}' +
      '.ci-car{border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-small);padding:var(--md-sys-space-12);min-width:0}.ci-car>h4{margin:0 0 var(--md-sys-space-8);font-size:var(--md-sys-typescale-title-small-size);color:var(--texto-principal)}' +
      '.ci-dl{margin:0;display:grid;gap:var(--md-sys-space-8)}.ci-dl dt{font-size:var(--md-sys-typescale-body-medium-size);font-weight:600;color:var(--texto-principal)}.ci-dl dd{margin:0;overflow-wrap:anywhere}' +
      '#ci-aba .ci-abas{padding:0;margin:0 0 var(--md-sys-space-12)}.ci-mgl{display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap}.ci-mgl .ds-campo-un{flex:0 1 160px;min-width:0}' +
      '.ci-bx{position:relative}.ci-bx .ds-busca-lista{top:100%;left:0;right:0;min-width:0}.ci-lendo{font-weight:600;margin-top:var(--md-sys-space-12)}' +
      '.ci-ok{display:flex;align-items:center;gap:var(--md-sys-space-4);margin:0;color:var(--sucesso-texto);font-size:var(--md-sys-typescale-body-small-size);font-weight:600}.ci-ok .li-ms{font-size:var(--texto-tamanho-18)}' +
      /* 12/12 (conferência de tela UI-2, itens 15, 16 e 17): o título do passo em 14/600 e o apoio em 13, com 16 px até a seção (o título da seção fica mais perto da tabela que do texto);
         os passos com o texto sempre em 600, para não andarem ao trocar de passo; os cabeçalhos da tabela do passo 3 em uma linha */
      '#ci-aba .cr-nota{font-size:var(--md-sys-typescale-body-medium-size);margin-bottom:var(--md-sys-space-16)}#ci-aba .cr-nota b{font-size:var(--md-sys-typescale-title-small-size);font-weight:600}' +
      '#ci-aba>.cr-abas [role=tab]{font-weight:600}#ci-aba .st-tab .li-cab>span{white-space:nowrap}'; document.head.appendChild(s); }
  function ciFoco(sel) { var a = $('#ci-aba'); if (!a) return; var x = sel ? a.querySelector(sel) : a.querySelector('[data-ci-escolhe], .cr-corpo input:not([readonly]):not([type=file]):not([disabled]), .cr-corpo select:not([disabled]), .cr-corpo textarea, [data-ci-cancela]'); if (x && x.focus) x.focus(); }
  function ciRodape(extra) { var W = CI.w, m = $('#ci-msg'), b = $('#ci-aba [data-ci-avanca], #ci-aba [data-ci-salva]'); if (!W || !m || !b) return; var F = ciFalta(W), t = extra || F.txt;
    m.textContent = t; m.title = t; m.classList.toggle('err', !!extra || (!!t && !!W.tentou)); var tr = !!F.txt && F.txt !== CI_TX.mg; b.setAttribute('aria-disabled', String(tr)); if (tr) b.title = F.txt; else b.removeAttribute('title'); } /* 12/12 (volta 54): com a margem de 100% ou mais, o Avançar segue clicável e o clique mostra o aviso e marca a margem (comprasImportacao.js:96-110, AT-6542) */
  function ciDesenha(foco) { if (CI.des) { CI.mais = true; return; } CI.des = true; try { ciDesenha1(foco); } finally { CI.des = false; } if (CI.mais) { CI.mais = false; ciDesenha(); } }
  function ciDesenha1(foco) { var W = CI.w; if (!W) return; var a = $('#ci-aba'), c0 = a && a.querySelector('.cr-corpo'), sc = c0 ? c0.scrollTop : 0, ae = document.activeElement, fid = !foco && ae && ae.id && a && a.contains(ae) ? '#' + ae.id : null;
    if (W.passo === 3) cpnSyncParc(W); if (a) a.outerHTML = ciHtml(W); else document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-ci=""></div>' + ciHtml(W));
    a = $('#ci-aba'); var c = a.querySelector('.cr-corpo'); if (c && sc && foco !== true) c.scrollTop = sc; if (foco !== false) ciFoco(foco || fid); ciRodape(); }
  function ciAtualiza() { var W = CI.w, a = $('#ci-aba'); if (!W || !a) return;
    if (W.passo === 2) W.prods.forEach(function (p, i) { var e = a.querySelector('#ci-pv-' + i), v = ciPv(p); if (e) e.textContent = v == null ? '—' : stM(v); });
    if (W.passo === 3) { var n0 = W.parc.length, mud = cpnSyncParc(W); if (W.parc.length !== n0) return ciDesenha(); var r = a.querySelector('#cpn-res'), df = a.querySelector('#ci-dif'); if (r) r.innerHTML = cpnRes(W); if (df) df.innerHTML = ciDif(W);
      W.parc.forEach(function (p, i) { var v = a.querySelector('#cpn-pvl' + i), d = a.querySelector('[data-cpn-pdesc="' + i + '"]'); if (v && mud && v !== document.activeElement) v.value = stN(p.v); if (d) d.textContent = cpnDescParc(W, i); }); }
    ciRodape(); }
  function ciMarca(F) { var W = CI.w; W.tentou = 1; W.err = {}; F.k.forEach(function (k) { W.err[k] = 1; }); var k0 = F.k[0] || '', m = /^(prods|parc)\.(\d+)\.(.+)$/.exec(k0), id;
    if (k0 === 'arq') id = '[data-ci-escolhe]';
    else if (m && m[1] === 'prods') id = W.passo === 3 ? '[data-ci-volta]' : m[3] === 'ref' ? '#ci-b-' + m[2] : '#ci-' + ({ 'n.nome': 'nome', q: 'q', custo: 'custo', mg: 'mg' }[m[3]] || 'q') + '-' + m[2];
    else if (m) id = ({ venc: '#cpn-pv', v: '#cpn-pvl' }[m[3]] || '#cpn-pc') + m[2];
    else id = k0 === 'dsc' ? '#cpn-dsc' : '#ci-' + k0;
    ciDesenha(id); }
  /* ---------- abrir, ler, andar, cancelar e salvar ---------- */
  function ciNovaW(o) { return Object.assign({ passo: 1, orig: 'xml', arq: null, caso: '', lendo: 0, recusa: '', nota: null, prods: [], err: {}, tentou: 0, sujo: false, mgl: '' }, o || {}); }
  function ciAbre(W) { ciCss(); stPronto(); var v = $('#ci-aba'); if (v) v.remove(); CI.de = document.activeElement; CI.w = W; ciDesenha(); ciFoco(); }
  function ciFecha() { var a = $('#ci-aba'), f = $('#cr-fundo[data-ci]'), de = CI.de; if (a) a.remove(); if (f) f.remove(); CI.w = null; CI.de = null; if (de && de.isConnected && de.focus) de.focus(); }
  function ciCarrega(W, r) { W.nota = r; W.prods = r.itens.map(ciLinha); W.p3ok = false; W.mgl = ''; W.err = {}; W.tentou = 0; }
  function ciRecusa(W, t) { W.lendo = 0; W.recusa = t; W.arq = null; W.caso = ''; W.nota = null; ciDesenha('[data-ci-escolhe]'); }
  /* o arquivo escolhido é lido na hora, e o passo 2 abre sozinho (comprasImportacao.js:60-110) */
  function ciLe(W, fonte) { W.lendo = 1; W.recusa = ''; W.err = {}; W.nota = null; ciDesenha('[data-ci-escolhe]');
    var fim = function (r) { if (CI.w !== W) return; W.lendo = 2; ciDesenha(false); setTimeout(function () { if (CI.w !== W) return; var e = r.erro || ciValida(r); if (e) return ciRecusa(W, e);
      W.lendo = 0; ciCarrega(W, r); W.passo = 2; ciDesenha(); ciFoco(); }, 600); };
    setTimeout(function () { if (CI.w !== W) return; if (fonte.caso) fim(ciCaso(fonte.caso)); else ciArquivo(fonte.file, fim); }, 600); }
  function ciAvanca() { var W = CI.w; if (!W || W.lendo) return; var F = ciFalta(W); if (F.txt) return ciMarca(F);
    if (W.passo === 1) { W.passo = 2; W.tentou = 0; W.err = {}; ciDesenha(); return ciFoco(); }
    W.lendo = 3; W.tentou = 0; W.err = {}; ciDesenha(false); setTimeout(function () { if (CI.w !== W) return; W.lendo = 0; ciIniP3(W); W.passo = 3; ciDesenha('#ci-cod'); }, 500); }
  function ciIr(n) { var W = CI.w; if (!W || W.lendo || n < 1 || n >= W.passo || (W.orig === 'auto' && n === 1)) return; W.passo = n; W.tentou = 0; W.err = {}; ciDesenha(n === 3 ? '#ci-cod' : null); }
  function ciCancela() { if (!CI.w) return; stDialogo('Descartar alterações?', '<p class="ds-dialogo-tx">Todos os dados serão perdidos, deseja cancelar?</p>', [['Continuar editando', 'cr-b0', function () { ciFoco('[data-ci-cancela]'); }], ['Descartar', 'ds-botao-destrutivo', ciFecha]]); }
  function ciMgLote() { var W = CI.w, v = String(W.mgl || '').trim(); if (v === '') return; var m = fxBR(v); if (m >= 100) return ciRodape(CI_TX.mg); W.prods.forEach(function (p) { p.mg = m; }); W.sujo = true; ciDesenha('[data-ci-mgl-ap]'); }
  function ciEscolhe(i, nome) { var W = CI.w, p = W.prods[i], c = ciCad().filter(function (k) { return k.nome === nome; })[0]; if (!p || !c) return; var t = CI.trib[c.nome] || {};
    p.ref = c.nome; p.s = { sku: c.sku, icms: t.icms || '', cfop: t.cfop || '', pv0: c.preco }; p.busca = ''; W.sujo = true; delete W.err['prods.' + i + '.ref']; ciDesenha('#ci-q-' + i); }
  function ciSalvaClique() { var W = CI.w, F = ciFalta(W); if (F.txt) return ciMarca(F);
    stDialogo('Você tem certeza?', '<p class="ds-dialogo-tx">Você tem certeza que deseja salvar as alterações?</p>', [['Cancelar', 'cr-b0', function () { ciFoco('[data-ci-salva]'); }], ['Confirmar', 'cr-b1', ciSalva]]); }
  /* o SKU do produto existente vem da tela (AdicionarProdutos grava Nome, Sku, Icms, Cfop e Custo) */
  function ciSku(nome, sku) { var x = (pega(CPX.D, 'admin.produtos') || []).filter(function (y) { return y.titulo === nome; })[0]; if (!x || !sku) return; x.cel = x.cel || [];
    var c = x.cel.filter(function (k) { return k[1] === 'Código'; })[0]; if (c) c[0] = sku; else x.cel.push([sku, 'Código', 'curto']); }
  function ciSalva() { var W = CI.w; if (!W) return; if (W.fst === 'novo') stNovoForn(String(W.forn).trim(), W.doc);
    var P = W.prods.map(function (p) { var nv = p.tab === 'novo', nm = ciNome(p), pr = ciPreco(p), o = nv ? p.n : p.s;
      if (nv) cpnNovoProd({ nm: nm, pv: pr, cu: +p.custo || 0, min: 0, tot: +p.q || 0, sku: String(o.sku || '').trim() }, 'Produto cadastrado na importação da NF-e ' + W.nota.num); else ciSku(nm, o.sku);
      CI.trib[nm] = { icms: o.icms, cfop: o.cfop }; return { nome: nm, q: +p.q || 0, custo: +p.custo || 0, preco: pr, manter: !nv && !ciMgOk(p) }; });
    var G = Object.assign({}, W, { prods: P, forn: String(W.forn).trim() }), id = cpnGrava(G), nid = W.nrId, cg = CPN.L[CPN.L.length - 1]; if (cg && cg.id === id) cg.origem = W.orig === 'auto' ? 'Captura automática' : 'XML'; CI.de = null; ciFecha();
    if (nid && typeof nrCompraFeita === 'function') { nrCompraFeita(nid); var n = nrNota(nid); if (n) { n.compra = id; n.compraCod = String(G.cod).trim(); } }
    CPX.acxAviso('Compra criada com sucesso!'); CPX.abreTela('detalhe/compra/' + id); }
  /* ---------- entradas ---------- */
  function ciDaNota(n) { if (ciJa(n.chave)) { var c = CPN.L.filter(function (x) { return stDig(x.chave) === stDig(n.chave); })[0];
      if (c && typeof nrDlJa === 'function') { n.depois = { compra: c.id, cod: c.cod, em: stHoje(), origem: c.origem || 'XML' }; return nrDlJa(n); } CPX.acxAviso(CI_TX.jaNota); return; }
    var W = ciNovaW({ orig: 'auto', nrId: n.id, lendo: 2, arq: { nome: 'NFe-' + n.num + '.xml' }, deNota: 'Da NF-e nº ' + n.num + ' · Notas fiscais › Recebidas' }); ciAbre(W);
    setTimeout(function () { if (CI.w !== W) return; W.lendo = 0; ciCarrega(W, ciDeNota(n)); W.passo = 2; ciDesenha(); ciFoco(); }, 700); }
  var ciStNovo0 = CPX.stNovo; CPX.stNovo = function (k) { if (k !== 'st-nfe') return ciStNovo0(k);
    if (typeof CR !== 'undefined' && CR) { CR.menu = false; var mn = $('#topo .cr-novo'); if (mn) mn.remove(); var bt = $('#topo .novo'); if (bt) bt.setAttribute('aria-expanded', 'false'); } ciAbre(ciNovaW()); };
  var ciNrEntrada0 = CPX.nrEntrada; CPX.nrEntrada = function (n) { if (!n || n.depois || !nrNfe(n)) return ciNrEntrada0(n); ciDaNota(n); };
  var ciNrVer0 = CPX.nrVerLanc; CPX.nrVerLanc = function (nfe, id, cod) { if (id && /^compras-n\d+$/.test(id)) return CPX.abreTela('detalhe/compra/' + id); return ciNrVer0(nfe, id, cod); };
  /* ---------- digitação e cliques ---------- */
  ['input', 'change'].forEach(function (ev) { document.addEventListener(ev, function (e) { var x = e.target, W = CI.w; if (!W || !x || !x.closest || !x.closest('#ci-aba')) return;
    if (x.id === 'ci-arq') { if (ev !== 'change') return; var f = x.files && x.files[0]; if (!f) return; W.sujo = true; W.caso = '';
      if (!/\.xml$/i.test(f.name)) return ciRecusa(W, CI_TX.tipo); if (!f.size) return ciRecusa(W, CI_TX.vazio); W.arq = { nome: f.name }; return ciLe(W, { file: f }); }
    if (x.hasAttribute('data-ci-caso')) { if (ev !== 'change') return; var cs = x.value; if (!cs) return; W.sujo = true; W.caso = cs; W.arq = { nome: cs === 'tipo' ? 'nfe-exemplo.pdf' : 'nfe-exemplo.xml' };
      if (cs === 'tipo') return ciRecusa(W, CI_TX.tipo); if (cs === 'vazio') return ciRecusa(W, CI_TX.vazio); return ciLe(W, { caso: cs }); }
    if (x.hasAttribute('data-ci-busca')) { var bi = +x.getAttribute('data-ci-busca'), bp = W.prods[bi], lb = $('#ci-lb-' + bi); if (!bp) return; bp.busca = x.value; if (lb) lb.innerHTML = ciRes(bp, bi); ciLista(bi, !!x.value.trim()); return; }
    if (x.hasAttribute('data-ci-mgl')) { W.mgl = x.value; return; }
    var k = x.getAttribute('data-st-f'); if (!k) return; e.stopImmediatePropagation(); var v = x.value;
    cpnVencRuim(W, k, v, x);
    if (k === 'n') { if (ev !== 'change') return; if (cpnTot(W) === 0) { x.value = String(W.parc.length); return ciRodape('Você ainda não possui produtos e valores associados a esta compra'); } W.sujo = true; cpnSyncParc(W, +v); return ciDesenha('#cpn-cond'); }
    if (/^prods\.\d+\.(custo|mg)$|^parc\.\d+\.v$|^(dsc|frete|outras)$/.test(k)) v = v.trim() === '' ? '' : fxBR(v); else if (/^prods\.\d+\.q$/.test(k)) v = String(v).trim() === '' ? '' : parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0;
    if (/^parc\.\d+\.conta$/.test(k)) W.parc[+k.split('.')[1]].limpou = v === '';
    stPoe(W, k, v); W.sujo = true;
    if (W.err[k] && String(x.value).trim()) { delete W.err[k]; x.removeAttribute('aria-invalid'); var cx = x.closest('.cr-c'); if (cx) { cx.classList.remove('err'); var mm = cx.querySelector('.m'); if (mm) mm.remove(); } }
    if (k === 'forn' && W.fst === 'um') { if (ev !== 'change') return; W.doc = cpnDocDe(v); return ciDesenha('#ci-forn'); }
    if (k === 'dscT' || (k === 'dsc' && ev === 'change')) delete W.err.dsc;
    ciAtualiza(); }, true); });
  document.addEventListener('toggle', function (e) { if (CI.w && e.target && e.target.classList && e.target.classList.contains('st-sim') && e.target.closest('#ci-aba')) CI.w.simAb = e.target.open; }, true);
  window.addEventListener('click', function (e) { var g = e.target, b, W = CI.w; if (!W || !g || !g.closest || !g.closest('#ci-aba')) return;
    var pega1 = function (s) { return (b = g.closest(s)); }, para = function () { e.stopImmediatePropagation(); e.preventDefault(); };
    [].forEach.call(document.querySelectorAll('#ci-aba .ci-bx'), function (x) { if (!x.contains(g)) ciLista(+x.querySelector('[data-ci-busca]').getAttribute('data-ci-busca'), false); });
    if (pega1('[data-ci-x], [data-ci-cancela]')) { para(); return ciCancela(); }
    if (pega1('[data-ci-escolhe]')) { para(); if (!W.lendo) { var fi = $('#ci-arq'); if (fi) { fi.value = ''; fi.click(); } } return; }
    if (pega1('[data-ci-avanca]')) { para(); return ciAvanca(); }
    if (pega1('[data-ci-volta]')) { para(); return ciIr(W.passo - 1); }
    if (pega1('[data-ci-ir]')) { para(); return ciIr(+b.getAttribute('data-ci-ir')); }
    if (pega1('[data-ci-salva]')) { para(); return ciSalvaClique(); }
    if (pega1('[data-ci-tab]')) { para(); var i = +b.getAttribute('data-ci-i'), t = b.getAttribute('data-ci-tab'); if (W.prods[i] && W.prods[i].tab !== t) { W.prods[i].tab = t; W.sujo = true; } return ciDesenha('#ci-tb-' + t + '-' + i); }
    if (pega1('[data-ci-esc]')) { para(); return ciEscolhe(+b.getAttribute('data-ci-esc'), b.getAttribute('data-ci-nome')); }
    if (pega1('[data-ci-mgl-ap]')) { para(); return ciMgLote(); } }, true);
  window.addEventListener('keydown', function (e) { var x = e.target; if (!CI.w || !$('#ci-aba')) return;
    if (x && x.hasAttribute && x.hasAttribute('data-ci-busca')) { var i = +x.getAttribute('data-ci-busca'), lb = $('#ci-lb-' + i); if (lb && !lb.hidden) { var O = [].slice.call(lb.querySelectorAll('.ds-busca-op')), k = -1;
      O.forEach(function (o, j) { if (o.getAttribute('aria-selected') === 'true') k = j; });
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); return ciLista(i, false); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && O.length) { e.preventDefault(); k = e.key === 'ArrowDown' ? (k + 1) % O.length : (k <= 0 ? O.length : k) - 1;
        O.forEach(function (o, j) { o.setAttribute('aria-selected', String(j === k)); }); x.setAttribute('aria-activedescendant', O[k].id); O[k].scrollIntoView({ block: 'nearest' }); return; }
      if (e.key === 'Enter' && k >= 0) { e.preventDefault(); return ciEscolhe(i, O[k].getAttribute('data-ci-nome')); } } }
    if (e.key === 'Escape' && !$('.ds-dialogo-veu')) { e.stopImmediatePropagation(); e.preventDefault(); ciCancela(); } }, true);
  X.cpnInt = { CPN: CPN, abre: cpnAbre, fecha: cpnFecha, tot: cpnTot, sub: cpnSub, dsc: cpnDsc, contas: cpnContas, G: cpnG, docDe: cpnDocDe }; /* 12/12 (volta 49): o que a «Editar compra» (sob-demanda/compras-editar.js) usa daqui */
  X.cpnCi = { css: ciCss, casos: CI_CASOS, caso: ciCaso, arquivo: ciArquivo, cad: ciCad, acha: ciAcha, tx: CI_TX }; /* 21/12 (D-146): a importação de produtos por XML (produto-editar.js) usa a leitura e o visual daqui */
  X.cpn = { pinta: function () {} };
  CPX.solta(); /* os pedidos que esperaram este arquivo */
})();
