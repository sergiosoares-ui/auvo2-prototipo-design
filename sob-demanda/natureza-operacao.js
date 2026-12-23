/* sob-demanda/natureza-operacao.js · a janela da Natureza de operação (nova e editar), com os campos da produção. LOTE 1 grupo 5 da paridade, parte 2 (PM do Financeiro,
   10/12/2026; item 23 de lacunas-notas-fiscais; D-44, D-47 item 37, D-67 itens 120 e 121, D-87). Carregado só quando a janela abre (D-105 item 2), pelo 08d.
   Regra: regras/cadastro-natureza-de-operacao.feature, Esquema «Os campos da natureza de operação de produto». Produção (Auvo_Suite origin/master c17dc60b82):
   Areas/Sistema/Views/ConfiguracoesGerais/ComModulos/ModalNaturezaOperacaoProduto.cshtml (NOP) e ModalNaturezaOperacaoServico.cshtml (NOS);
   Scripts/Pages/configuracoes-gerais/naturezaOperacaoProdutoModal.js (NPM: obrigatórios, rótulo do CST, regras por UF, CFOP).
   - os dados da operação ficam sempre à vista; ICMS, PIS, COFINS, IPI, IBS/CBS e Regras por UF em abas, só na natureza de produto e só no PlugNotas (NOP:274-283;
     ?exemplo=enotas: a natureza fica com descrição, tipo, finalidade e CFOP padrão, o recorte de ConfiguracoesGerais/Index.cshtml:29-45 e NaturezaOperacaoModalNaNota.cshtml:62-74, que tira também Destino, Indicador de presença e Consumidor final); «Operação sem cobrança» e a faixa «Preencha aqui…» também só no PlugNotas;
   - «Regime tributário» só com empresas ativas das duas famílias de regime (?exemplo=duas-familias; NOP:169-181; D-67 item 120), já com a família da empresa principal
     (data-principal; ?exemplo=simples = Simples Nacional e MEI); a lista do ICMS segue o regime:
     «CSOSN» no Simples Nacional e MEI, «CST» no regime normal (NPM:283-293); sem as duas famílias vale o regime da empresa (?exemplo=simples);
   - CFOP padrão opcional, de 4 dígitos, sem curinga (D-67 item 121); a lista aqui é de exemplo;
   - abre de Configurações › Cadastro › Natureza de operação («+ Nova natureza de operação» e «Editar») e do «Editar» ao lado da natureza na nota de produto (item 22).
   De 10 a 14/12/2026 saíram da janela de antes (captura da v142) o «Ativo», a aba «Atividades» e o «Padrão da conta para este tipo de nota», que a produção não tem
   (D-87 e D-104; retorno da conferência de tela de 10/12/2026). Voltam pela D-114 (item 17 do mapa): são a mais e não tiram nada da janela da produção. A aba «Atividades»
   fica ao lado de «Dados», com o histórico do cadastro (abas-cadastro.json › natureza-de-operacao, da v142); salvar acrescenta «Cadastro alterado». O Excluir pergunta antes, como o Código fiscal (D-112, 13/12/2026, veredito C da conferência de tela; antes, sem perguntar, como a produção, CNF:2300-2335). */
(function () {
  'use strict';
  var A = window.MOTOR_EXT && window.MOTOR_EXT.natApi; if (!A) return;
  var esc = A.esc, $ = A.$;
  function ex(k) { var q = /[?&]exemplo=([^&#]*)/.exec(location.hash); return q ? decodeURIComponent(q[1]).split(',').indexOf(k) >= 0 : A.ex(k); } /* a nota guarda o exemplo no endereço; a tela de cadastro, no 08d */
  var M = 'Manter padrão do cadastro', CALC = [M, '0 - Não calcular', '1 - Percentual', '2 - Por unidade'];
  var L = {
    tipo: ['', '0 - Entrada', '1 - Saída'], fin: ['', '1 - Normal', '2 - Complementar', '3 - Ajuste', '4 - Devolução'], reg: ['Regime normal', 'Simples Nacional e MEI'],
    dest: ['1 - Operação interna', '2 - Operação interestadual', '3 - Operação com exterior'],
    pres: ['0 - Não se aplica', '1 - Presencial', '2 - Internet', '3 - Teleatendimento', '4 - Entrega a domicílio', '5 - Presencial fora do estabelecimento', '9 - Outros'],
    cfop: ['', '1202 - Devolução de venda de mercadoria adquirida ou recebida de terceiros', '5102 - Venda de mercadoria adquirida ou recebida de terceiros',
      '5405 - Venda de mercadoria adquirida ou recebida de terceiros, sujeita a substituição tributária, como contribuinte substituído', '5910 - Remessa em bonificação, doação ou brinde',
      '5915 - Remessa de mercadoria ou bem para conserto ou reparo', '5916 - Retorno de mercadoria ou bem recebido para conserto ou reparo',
      '5949 - Outra saída de mercadoria ou prestação de serviço não especificado', '6102 - Venda de mercadoria adquirida ou recebida de terceiros',
      '6949 - Outra saída de mercadoria ou prestação de serviço não especificado'],
    cst: [M, '00 - Tributada integralmente', '10 - Tributada e com cobrança do ICMS por substituição tributária', '20 - Com redução de base de cálculo',
      '30 - Isenta ou não tributada e com cobrança do ICMS por substituição tributária', '40 - Isenta', '41 - Não tributada', '50 - Suspensão', '51 - Diferimento',
      '60 - ICMS cobrado anteriormente por substituição tributária', '70 - Com redução de base de cálculo e cobrança do ICMS por substituição tributária', '90 - Outras'],
    csosn: [M, '101 - Tributada pelo Simples Nacional com permissão de crédito', '102 - Tributada pelo Simples Nacional sem permissão de crédito',
      '103 - Isenção do ICMS no Simples Nacional para faixa de receita bruta', '201 - Tributada pelo Simples Nacional com permissão de crédito e com cobrança do ICMS por substituição tributária',
      '202 - Tributada pelo Simples Nacional sem permissão de crédito e com cobrança do ICMS por substituição tributária',
      '203 - Isenção do ICMS no Simples Nacional para faixa de receita bruta e com cobrança do ICMS por substituição tributária', '300 - Imune', '400 - Não tributada pelo Simples Nacional',
      '500 - ICMS cobrado anteriormente por substituição tributária ou por antecipação', '900 - Outros'],
    modbc: [M, '0 - Margem valor agregado', '1 - Pauta', '2 - Preço tabelado ou máximo sugerido', '3 - Valor da operação'],
    modst: [M, '0 - Preço tabelado ou máximo sugerido', '1 - Lista negativa', '2 - Lista positiva', '3 - Lista neutra', '4 - Margem de valor agregado', '5 - Pauta', '6 - Valor da operação'],
    deson: [M, '1 - Táxi', '3 - Produtor agropecuário', '4 - Frotista/locadora', '5 - Diplomático/consular', '6 - Utilitários e motocicletas da Amazônia Ocidental', '7 - SUFRAMA',
      '8 - Venda a órgão público', '9 - Outros', '10 - Deficiente condutor', '11 - Deficiente não condutor', '12 - Órgão de fomento e desenvolvimento agropecuário', '16 - Olimpíadas Rio 2016',
      '90 - Solicitado pelo Fisco'],
    pis: [M, '01 - Tributável (BC = valor da operação)', '06 - Alíquota zero', '07 - Isenta', '08 - Sem incidência', '09 - Suspensão', '49 - Outras operações de saída', '99 - Outras operações'],
    cof: [M, '01 - Tributável', '06 - Alíquota zero', '07 - Isenta', '08 - Sem incidência', '09 - Suspensão', '49 - Outras operações de saída', '99 - Outras operações'],
    ipi: [M, '00 - Entrada com recuperação de crédito', '49 - Outras entradas', '50 - Saída tributada', '51 - Saída com alíquota zero', '52 - Saída isenta', '53 - Saída não tributada',
      '54 - Saída imune', '55 - Saída com suspensão', '99 - Outras saídas'],
    ibs: [M, '000 - Tributação integral', '010 - Tributação com alíquotas uniformes (setor financeiro)', '011 - Tributação com alíquotas uniformes reduzidas', '200 - Alíquota reduzida ou zero',
      '220 - Alíquota fixa', '221 - Alíquota fixa proporcional', '222 - Redução de base de cálculo', '400 - Isenção', '410 - Imunidade e não incidência', '510 - Diferimento',
      '515 - Diferimento com redução de alíquota', '550 - Suspensão', '620 - Tributação monofásica', '800 - Transferência de crédito', '810 - Ajustes de IBS na ZFM', '811 - Ajustes',
      '820 - Tributação em documento específico', '830 - Exclusão de base de cálculo'],
    uf: ['', 'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO']
  };
  var TX = {
    cfop: 'Aplica este código a todas as NF-e emitidas com esta natureza.',
    dest: 'Identifica a abrangência geográfica da operação, classificando-a como interna (mesmo estado), interestadual ou comércio exterior.',
    pres: 'Informa como a venda foi realizada (ex: presencial, internet, teleatendimento). O valor será sugerido automaticamente na emissão da nota.',
    semCob: 'Marque em operações sem contraprestação financeira — devolução, remessa, bonificação ou amostra. A nota abre com "90 - Sem pagamento" e valor zero, sem exigir forma de pagamento.',
    faixa: 'Preencha aqui a tributação desta operação: ao selecionar esta natureza na emissão, os campos da nota fiscal são <b>preenchidos automaticamente</b>. Campos em branco seguem o cadastro do produto ou podem ser preenchidos manualmente na hora da emissão.',
    cred: 'Percentual para cálculo do crédito de ICMS do Simples Nacional. Aplicável apenas para operações com CSOSN 101, 201 ou 900.',
    dif: 'Percentual do imposto cujo recolhimento será postergado. Aplicável apenas para operações com CST 51 ou 90.',
    fcp: 'Percentual destinado ao Fundo de Combate à Pobreza. Se preenchido, substitui a alíquota padrão na emissão da nota.',
    ibs: 'Campos opcionais da Reforma Tributária — valores informados aqui substituem o cadastro do produto na emissão. Com <b>NCM</b>, <b>Base de Cálculo</b>, <b>CST IBS/CBS</b> e <b>Classificação Tributária</b> preenchidos, o cálculo do IBS/CBS é feito <b>automaticamente pela SEFAZ</b>. Se alíquotas forem informadas manualmente, elas substituem o cálculo automático.',
    uf: 'Configure exceções por UF para ajustar o CFOP ou a alíquota de ICMS conforme o estado do destinatário. Caso não exista regra cadastrada para a UF do cliente, o sistema utilizará o CFOP padrão desta natureza e a alíquota informada no produto.',
    desc50: 'A descrição deve ter no máximo 50 caracteres.'
  };
  /* as abas de tributo (NOP:277-616): [rótulo, [[subtítulo, [campos]]]]; campo = [chave, rótulo, lista | 'dec' | {max, ph}, ajuda] */
  var ABAS = [
    ['ICMS', [['ICMS próprio', [['icms', 'cst', 'regime'], ['modbc', 'Modalidade da BC', L.modbc], ['aliq', 'Alíquota ICMS (%)', 'dec'], ['red', 'Redução da BC (%)', 'dec']]],
      ['ICMS - Substituição Tributária', [['modst', 'Modalidade da BC ST', L.modst], ['mva', 'MVA ST (%)', 'dec'], ['aliqst', 'Alíquota ST (%)', 'dec']]],
      ['Crédito do Simples Nacional', [['cred', 'Alíquota de Crédito (%)', 'dec', TX.cred]]], ['Diferimento', [['dif', '% Diferimento', 'dec', TX.dif]]],
      ['Desoneração', [['deson', 'Motivo da Desoneração', L.deson]]], ['FCP - Fundo de Combate a Pobreza', [['fcp', 'Alíquota FCP (%)', 'dec', TX.fcp]]]]],
    ['PIS', [['Cálculo do PIS', [['pis', 'CST PIS', L.pis], ['pisAl', 'Alíquota PIS (%)', 'dec'], ['pisCa', 'Tipo de Cálculo', CALC]]]]],
    ['COFINS', [['Cálculo do COFINS', [['cof', 'CST COFINS', L.cof], ['cofAl', 'Alíquota COFINS (%)', 'dec'], ['cofCa', 'Tipo de Cálculo', CALC]]]]],
    ['IPI', [['Cálculo do IPI', [['ipi', 'CST IPI', L.ipi], ['ipiAl', 'Alíquota IPI (%)', 'dec'], ['ipiEn', 'Código do enquadramento', { max: 3, ph: '999' }], ['ipiCa', 'Tipo de Cálculo', CALC]]]]],
    ['IBS/CBS', [['IBS/CBS', [['ibs', 'CST IBS/CBS', L.ibs], ['ibsCl', 'Classificação Tributária', { max: 20, ph: 'Ex: 000001' }]]]]],
    ['Regras por UF', null]];
  /* o que a lista do cadastro não guarda, por nome; as duas naturezas de produto do exemplo como a nota de produto as usa (nota-produto.js, NAT) */
  var EXTRA = {
    'Prestação de serviço': { padrao: 'Sim' },
    'Venda de mercadoria': { tipo: '1 - Saída', fin: '1 - Normal', dest: '1 - Operação interna', pres: '9 - Outros', padrao: 'Sim', icms: '00 - Tributada integralmente', aliq: '17,00',
      pis: '01 - Tributável (BC = valor da operação)', pisAl: '0,65', pisCa: '1 - Percentual', cof: '01 - Tributável', cofAl: '3,00', cofCa: '1 - Percentual', ufs: [['PR', '6102 - Venda de mercadoria adquirida ou recebida de terceiros', '12,00']] },
    'Remessa em garantia': { tipo: '1 - Saída', fin: '1 - Normal', dest: '1 - Operação interna', pres: '9 - Outros', padrao: 'Não', semCob: true, icms: '41 - Não tributada',
      pis: '49 - Outras operações de saída', cof: '49 - Outras operações de saída' }
  };
  var N = null; /* a janela aberta: { nome, novo, v (valores), aba, top (0 Dados, 1 Atividades), de } */
  var ATIV0 = ['Cadastro alterado · 14/10/2026 · Ana Silveira', 'Cadastro criado · 02/09/2026 · Ana Silveira']; /* D-114: o histórico das naturezas do exemplo (abas-cadastro.json, v142) */
  function hojeBr() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function lista() { var g = (A.D().ajustes || {}).cadastros; g = g && g['natureza-de-operacao']; return g && g[0] && g[0].linhas || []; }
  function simples(v) { return ex('duas-familias') ? v.reg === 'Simples Nacional e MEI' : ex('simples'); }
  function cfopCod(t) { return String(t || '').split(' - ')[0]; }
  function cfopDe(d) { var c = String(d || '').replace(/\D/g, ''); return c ? L.cfop.filter(function (x) { return cfopCod(x) === c; })[0] || c : ''; }
  function css() { if ($('#nop-css')) return; var s = document.createElement('style'); s.id = 'nop-css';
    s.textContent = '#nop-fundo{position:fixed;inset:0;z-index:9050;background:var(--veu)}#nop-aba{z-index:9051}#nop-aba [data-nop-exclui]{margin-right:auto}' +
      '#nop-aba .nop-av{margin:0;padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-body-small-size)}' +
      '#nop-aba .cr-abas{margin:0;padding:0}#nop-aba .nop-sub{margin:var(--md-sys-space-8) 0 0;font-size:var(--md-sys-typescale-label-medium-size);font-weight:700;color:var(--texto-secundario)}' +
      '#nop-aba .nop-uf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr) minmax(0,1fr) auto;gap:var(--md-sys-space-8);align-items:end}' +
      '#nop-aba .nop-uf+.nop-uf{margin-top:var(--md-sys-space-8)}';
    document.head.appendChild(s); }
  function opt(lst, v) { return lst.map(function (x) { return '<option' + (x === v ? ' selected' : '') + (x === '' ? ' value="">Escolha' : '>' + esc(x)) + '</option>'; }).join(''); }
  function ajuda(id, tx) { return tx ? '<div class="d" id="' + id + '-d">' + tx + '</div>' : ''; }
  function campo(k, rot, tp, aj, req, par) { var v = N.v[k] == null ? '' : N.v[k], id = 'nop-' + k, rq = req ? ' <i class="req" aria-hidden="true">*</i>' : '', db = aj ? ' aria-describedby="' + id + '-d"' : '',
      er = N.err && N.err[k] ? ' aria-invalid="true"' : '';
    var h = '<div class="cr-c' + (par ? ' par' : '') + (er ? ' err' : '') + '" data-cr-campo="' + esc(rot) + '"><label for="' + id + '">' + esc(rot) + rq + '</label>';
    if (Array.isArray(tp)) h += '<select id="' + id + '" data-nop="' + k + '"' + db + er + (req ? ' aria-required="true"' : '') + '>' + opt(tp, v || (tp[0] === M ? M : '')) + '</select>';
    else h += '<input id="' + id + '" type="text" autocomplete="off" data-nop="' + k + '" value="' + esc(v) + '"' + db + er + (req ? ' aria-required="true"' : '') +
      (tp === 'dec' ? ' inputmode="decimal" placeholder="0,00"' : (tp && tp.ph ? ' placeholder="' + esc(tp.ph) + '"' : '') + (tp && tp.max ? ' maxlength="' + tp.max + '"' : '')) + '>';
    return h + ajuda(id, aj) + (N.err && N.err[k] && N.err[k] !== 1 ? '<div class="m" role="alert">' + esc(N.err[k]) + '</div>' : '') + '</div>'; }
  function chk(k, rot, aj) { var id = 'nop-' + k; return '<div class="cr-c"><label class="cr-chk"><input type="checkbox" id="' + id + '" data-nop="' + k + '"' + (N.v[k] ? ' checked' : '') + '><span>' + esc(rot) +
    (aj ? '<small>' + esc(aj) + '</small>' : '') + '</span></label></div>'; }
  function seg(k, rot, ops, aj, req) { var v = N.v[k] || '', er = N.err && N.err[k]; return '<div class="cr-c' + (er ? ' err' : '') + '" data-cr-campo="' + esc(rot) + '"><span class="lb" id="nop-' + k + '-l">' + esc(rot) + (req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</span>' +
    '<div class="cr-seg" role="radiogroup" aria-labelledby="nop-' + k + '-l"' + (er ? ' aria-invalid="true"' : '') + (req ? ' aria-required="true"' : '') + '>' + ops.map(function (o) { return '<label><input type="radio" name="nop-' + k + '" value="' + esc(o) + '" data-nop="' + k + '"' + (o === v ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') +
    '</div>' + (aj ? '<div class="d">' + esc(aj) + '</div>' : '') + '</div>'; }
  function produto() { return N.v.tn === 'Produto'; }
  function plug() { return !ex('enotas'); }
  function dados() { var h = '<section class="cr-sec" data-nop-dados=""><h3>Dados da operação</h3><div class="cr-grade">' + campo('desc', 'Descrição', { ph: 'Ex.: Venda de mercadoria' }, '', true) +
      seg('tn', 'Tipo de nota', ['Serviço', 'Produto'], '', true);
    if (ex('duas-familias')) h += campo('reg', 'Regime tributário', L.reg, '', true);
    if (produto()) h += campo('tipo', 'Tipo da operação', L.tipo, '', true, true) + campo('fin', 'Finalidade da emissão', L.fin, '', true, true) + campo('cfop', 'CFOP padrão', L.cfop, TX.cfop) +
      (plug() ? campo('dest', 'Destino da operação', L.dest, TX.dest, false, true) + campo('pres', 'Indicador de presença', L.pres, TX.pres, false, true) + chk('cf', 'Consumidor final') + chk('semCob', 'Operação sem cobrança', TX.semCob) : '');
    return h + seg('padrao', 'Padrão da conta para este tipo de nota', ['Não', 'Sim'], 'Uma por tipo de nota.') + chk('ativo', 'Ativo') + '</div></section>'; } /* D-114: o padrão e o Ativo voltam */
  function topo() { var i = N.top || 0; return '<nav class="cr-abas" role="tablist" aria-label="Natureza de operação" style="margin-bottom:var(--md-sys-space-16)">' + ['Dados', 'Atividades'].map(function (a, j) {
      return '<button type="button" role="tab" aria-selected="' + (i === j) + '" data-nop-top="' + j + '">' + a + '</button>'; }).join('') + '</nav>'; }
  function ativ() { var L2 = N.v.ativ || []; return '<section class="cr-sec" role="tabpanel" aria-label="Atividades"><h3>Atividades</h3>' + (L2.length ? '<ul style="margin:0;padding-left:var(--md-sys-space-16)">' +
      L2.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="d">As atividades aparecem depois de criar a natureza.</p>') + '</section>'; }
  function trib() { if (!produto() || !plug()) return ''; var i = N.aba || 0, sn = simples(N.v);
    var h = '<p class="nop-av" role="note">' + TX.faixa + '</p><nav class="cr-abas" role="tablist" aria-label="Tributação da natureza">' + ABAS.map(function (a, j) {
      return '<button type="button" role="tab" aria-selected="' + (i === j) + '" data-nop-aba="' + j + '">' + esc(a[0]) + '</button>'; }).join('') + '</nav><section class="cr-sec" role="tabpanel" aria-label="' + esc(ABAS[i][0]) + '">';
    if (!ABAS[i][1]) return h + uf() + '</section>';
    if (i === 4) h += '<p class="nop-av" role="note">' + TX.ibs + '</p>';
    ABAS[i][1].forEach(function (g) { h += '<p class="nop-sub">' + esc(g[0]) + '</p><div class="cr-grade">' + g[1].map(function (c) {
      if (c[2] === 'regime') return campo('icms', sn ? 'CSOSN' : 'CST', sn ? L.csosn : L.cst, '', false, true);
      return campo(c[0], c[1], c[2], c[3], false, true); }).join('') + '</div>'; });
    return h + '</section>'; }
  function uf() { var R = N.v.ufs = N.v.ufs || []; return '<p class="nop-av" role="note">' + TX.uf + '</p>' + (N.err && N.err.uf ? '<div class="cr-c err"><div class="m" role="alert">' + esc(N.err.uf) + '</div></div>' : '') +
    '<div data-nop-ufs="">' + R.map(function (r, j) { return '<div class="nop-uf" role="group" aria-label="Regra ' + (j + 1) + '">' +
      '<div class="cr-c"><label for="nop-uf' + j + '">UF</label><select id="nop-uf' + j + '" data-nop-uf="' + j + '" data-i="0">' + opt(L.uf, r[0]) + '</select></div>' +
      '<div class="cr-c"><label for="nop-ufc' + j + '">CFOP</label><select id="nop-ufc' + j + '" data-nop-uf="' + j + '" data-i="1">' + opt(L.cfop, r[1]) + '</select></div>' +
      '<div class="cr-c"><label for="nop-ufa' + j + '">Alíquota ICMS (%)</label><input id="nop-ufa' + j + '" type="text" inputmode="decimal" placeholder="0,00" data-nop-uf="' + j + '" data-i="2" value="' + esc(r[2] || '') + '"></div>' +
      '<button type="button" class="cr-b2" data-nop-tira="' + j + '" aria-label="Remover a regra ' + (j + 1) + '"><span class="ms" aria-hidden="true">delete</span></button></div>'; }).join('') + '</div>' +
    '<div><button type="button" class="cr-b2" data-nop-mais="">+ Adicionar regra</button></div>'; }
  function desenha(foco) { var ab = $('#nop-aba'); if (!ab) return; var c = ab.querySelector('.cr-corpo'), y = c ? c.scrollTop : 0;
    c.innerHTML = '<div data-cr-col="principal">' + topo() + (N.top ? ativ() : dados() + trib()) + '</div>'; c.scrollTop = y; var f = foco && ab.querySelector(foco); if (f && !f.matches('input,select,button')) f = f.querySelector('input,select,button'); if (f) f.focus(); }
  function fecha() { var v = N && N.volta; ['#nop-fundo', '#nop-aba'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); N = null; if (v && v.isConnected && v.focus) v.focus(); }
  function abre(nome, de, pre) { css(); var volta = document.activeElement; fecha(); var ln = nome ? lista().filter(function (l) { return l.t === nome; })[0] : null, x = ln ? EXTRA[ln.t] || {} : {};
    N = { nome: ln ? ln.t : '', novo: !ln, aba: 0, top: 0, de: de || '', volta: volta, v: Object.assign({ desc: ln ? ln.t : '', tn: ln ? ln.s : '', tipo: '', fin: '', dest: '1 - Operação interna', pres: '0 - Não se aplica', padrao: 'Não', ativo: true, ativ: ln ? ATIV0.slice() : [],
      cfop: ln ? cfopDe((ln.d || [])[0]) : '', reg: ex('simples') ? 'Simples Nacional e MEI' : 'Regime normal' }, JSON.parse(JSON.stringify(x)), pre || {}) }; /* pre: o tipo de nota já escolhido, quando abre da NF-e da empresa (LOTE 10d) */
    var tt = N.novo ? 'Nova natureza de operação' : 'Editar natureza de operação';
    document.body.insertAdjacentHTML('beforeend', '<div id="nop-fundo" data-nop-fecha=""></div><section id="nop-aba" class="cr" role="dialog" aria-modal="true" aria-label="' + tt + '" data-ds="Aba de ação" data-cr-sobre="" tabindex="-1">' +
      '<header class="cr-topo"><div><h2>' + tt + '</h2><div class="s">' + esc(N.novo ? 'Preencha os campos com * para criar' : N.nome) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-nop-fecha="">×</button></header>' +
      '<div class="cr-corpo"></div><footer class="cr-rod" data-ds="Rodapé com botões">' + (N.novo || N.de ? '' : '<button type="button" class="cr-b0" data-nop-exclui="">Excluir</button>') + '<button type="button" class="cr-b0" data-nop-fecha="">Cancelar</button><button type="button" class="cr-b1" data-nop-ok="">' + (N.novo ? 'Criar natureza de operação' : 'Salvar') + '</button></footer></section>');
    desenha('#nop-desc'); }
  /* salvar: os obrigatórios numa mensagem só (NPM:20-56), a descrição até 50 (NOP:156-158), as regras por UF (NPM:425-445) */
  function salva() { var v = N.v, falta = [], E = {}; N.err = null;
    if (!String(v.desc || '').trim()) falta.push('Descrição'); if (!v.tn) falta.push('Tipo de nota');
    if (v.tn === 'Produto') { if (!v.tipo) falta.push('Tipo de operação'); if (!v.fin) falta.push('Finalidade'); }
    if (falta.length) { N.top = 0; falta.forEach(function (r) { E[{ 'Descrição': 'desc', 'Tipo de nota': 'tn', 'Tipo de operação': 'tipo', 'Finalidade': 'fin', 'Regime tributário': 'reg' }[r]] = 1; }); N.err = E;
      desenha('[aria-invalid=true]'); A.avisoSobre(falta.length === 1 ? 'Informe o campo obrigatório: ' + falta[0] + '.' : 'Informe os campos obrigatórios: ' + falta.join(', ') + '.'); return; }
    if (String(v.desc).trim().length > 50) { N.top = 0; N.err = { desc: TX.desc50 }; desenha('#nop-desc'); return; }
    var R = (v.tn === 'Produto' && v.ufs) || [];
    if (R.some(function (r) { return !r[0]; })) { N.aba = 5; N.err = { uf: 'Selecione a UF em todas as regras por UF antes de salvar.' }; desenha(); return; }
    var du = R.map(function (r) { return r[0]; }).filter(function (u, i, t) { return t.indexOf(u) !== i; })[0];
    if (du) { N.aba = 5; N.err = { uf: 'Existe mais de uma regra para a UF ' + du + '. Cada UF admite apenas uma regra por natureza.' }; desenha(); return; }
    var Ls = lista(), nm = String(v.desc).trim(), c = v.tn === 'Produto' ? cfopCod(v.cfop) : '', ln = N.novo ? null : Ls.filter(function (l) { return l.t === N.nome; })[0];
    if (!ln) { var mod = Ls[0] || {}; ln = { t: nm, s: v.tn, ic: mod.ic, d: [''], acao: ['Editar'], mais: true }; Ls.push(ln); }
    if (v.padrao === 'Sim') Ls.forEach(function (l) { if (l !== ln && l.s === v.tn && EXTRA[l.t]) EXTRA[l.t].padrao = 'Não'; }); /* D-114: uma padrão por tipo de nota */
    v.ativ = [(N.novo ? 'Cadastro criado · ' : 'Cadastro alterado · ') + hojeBr() + ' · Você'].concat(v.ativ || []);
    if (N.nome && N.nome !== nm) delete EXTRA[N.nome];
    ln.t = nm; ln.s = v.tn; ln.d = [c ? c.charAt(0) + '.' + c.slice(1) : '']; EXTRA[nm] = JSON.parse(JSON.stringify(v));
    var de = N.de; fecha(); A.redesenha(); (de ? A.avisoSobre : A.aviso)('Natureza operação salva com sucesso!') /* NaturezaOperacaoController.cs:135, sem «de», como a produção */; if (de && window.MOTOR_EXT.natSalva) window.MOTOR_EXT.natSalva(nm); }
  /* Excluir (configuracoesNotaFiscal.js:2300-2317: o «Excluir» da janela de produto; :2319-2335, o «remover» da linha de serviço): sai do cadastro, sem trava de
     natureza padrão, de uso em nota nem de nome repetido (D-86 item 5); só pelo cadastro, como na produção, onde a janela aberta da nota não mostra o botão.
     A produção exclui sem perguntar; aqui pergunta antes, como os outros cadastros do 2.0 */
  function exclui() { var nm = N.nome; A.dialogo({ titulo: 'Excluir a natureza de operação?', efeito: '«' + nm + '» sai da lista. Essa ação não poderá ser revertida.', rotulo: 'Excluir', risco: true, acao: function () { /* D-112 (13/12, veredito C): volta a pergunta, como no Código fiscal */
    var Ls = lista(), i = Ls.map(function (l) { return l.t; }).indexOf(nm); if (i >= 0) Ls.splice(i, 1); delete EXTRA[nm]; fecha(); A.redesenha(); A.aviso('Natureza operação excluída com sucesso!'); } }); }
  function le(x) { var k = x.getAttribute('data-nop'); if (!k || !N) return; N.v[k] = x.type === 'checkbox' ? x.checked : x.value; return k; }
  document.addEventListener('input', function (e) { var x = e.target; if (!x.closest || !x.closest('#nop-aba')) return;
    var u = x.getAttribute('data-nop-uf'); if (u != null) { N.v.ufs[+u][+x.getAttribute('data-i')] = x.value; return; }
    var k = le(x); if (k === 'desc' && N.err && N.err.desc) { N.err.desc = String(x.value).trim().length > 50 ? TX.desc50 : 0; } }, true);
  document.addEventListener('change', function (e) { var x = e.target; if (!x.closest || !x.closest('#nop-aba')) return;
    var u = x.getAttribute('data-nop-uf'); if (u != null) { N.v.ufs[+u][+x.getAttribute('data-i')] = x.value; return; }
    var k = le(x); if (k === 'tn' || k === 'reg') { if (k === 'reg') N.v.icms = M; N.aba = 0; desenha('[data-nop="' + k + '"]' + (k === 'tn' ? ':checked' : '')); } }, true);
  window.addEventListener('click', function (e) { var g = e.target; if (!g.closest || !g.closest('#nop-aba, #nop-fundo')) return; e.stopImmediatePropagation();
    if (g.closest('[data-nop-fecha]')) { fecha(); return; }
    if (g.closest('[data-nop-ok]')) { salva(); return; }
    if (g.closest('[data-nop-exclui]')) { exclui(); return; }
    var b = g.closest('[data-nop-top]'); if (b) { N.top = +b.getAttribute('data-nop-top'); if (!N.top) N.aba = 0; /* «Dados» volta à 1ª aba da tributação */ desenha('[data-nop-top="' + N.top + '"]'); return; }
    b = g.closest('[data-nop-aba]'); if (b) { N.aba = +b.getAttribute('data-nop-aba'); desenha('[data-nop-aba="' + N.aba + '"]'); return; }
    if (g.closest('[data-nop-mais]')) { N.v.ufs = N.v.ufs || []; N.v.ufs.push(['', '', '']); N.err = null; desenha('#nop-uf' + (N.v.ufs.length - 1)); return; }
    b = g.closest('[data-nop-tira]'); if (b) { N.v.ufs.splice(+b.getAttribute('data-nop-tira'), 1); N.err = null; desenha('[data-nop-mais]'); } }, true);
  /* Esc fecha só a janela; o Tab roda dentro dela (a aba de criar embaixo solta o foco com [data-cr-sobre], 12-criar) */
  window.addEventListener('keydown', function (e) { var ab = $('#nop-aba'); if (!ab || $('.ds-dialogo-veu')) return; /* com a confirmação aberta, o teclado é dela */
    if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); return; }
    if (e.key !== 'Tab') return; var f = [].filter.call(ab.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])'), function (x) { return x.getClientRects().length; }), i = f.indexOf(document.activeElement);
    if (f.length && (e.shiftKey ? i <= 0 : (i < 0 || i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }, true);
  /* cria: a natureza que o «Importar XML da última nota» da NF-e cadastra (LOTE 10d; CPA:72-144): uma por CFOP, sem repetir a que já existe */
  window.MOTOR_EXT.natureza = { abre: abre, dados: function (nome) { return EXTRA[nome] || null; },
    cria: function (nm, x, cfop) { var Ls = lista(); if (Ls.some(function (l) { return l.t === nm; })) return false; Ls.push({ t: nm, s: 'Produto', ic: (Ls[0] || {}).ic, d: [cfop], acao: ['Editar'], mais: true }); EXTRA[nm] = Object.assign({ desc: nm, tn: 'Produto' }, x); return true; } };
})();
