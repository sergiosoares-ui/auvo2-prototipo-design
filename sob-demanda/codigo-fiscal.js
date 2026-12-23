/* sob-demanda/codigo-fiscal.js · a janela do item de Serviços e produtos fiscais (o Código fiscal de hoje), nova e editar, com os campos da produção. LOTE 1 grupo 5
   da paridade, parte 3 (PM do Financeiro, 10/12/2026; item 24 de lacunas-notas-fiscais; D-40, D-44, D-47 itens 34 a 36 e 39). Carregada só quando abre (D-105 item 2), pelo 08d.
   Regra: regras/cadastro-servicos-e-produtos-fiscais.feature. Produção (Auvo_Suite origin/master): Areas/Sistema/Views/ConfiguracoesGerais/ComModulos/ModalCodigoFiscal.cshtml
   (MCF) e Scripts/Pages/configuracoes-gerais/configuracoesNotaFiscal.js (CNF).
   - título «Inserir código fiscal» e botão «Adicionar»; na edição, «Editar código fiscal» e «Salvar» (MCF:548-552); abas «Dados fiscais» e «Serviços vinculados» (MCF:104-107);
   - «Empresa emitente» só com mais de uma empresa ativa (?exemplo=varias-empresas), travada na edição; o código de outra empresa grava nela (MCF:472-514);
   - nomes do modelo nacional com ?exemplo=modelo-nacional ou ?exemplo=portal-nacional (CNF:2925-2941); o Código Tributação Nacional é obrigatório nos dois e a LC116 some
     só no Portal Nacional (CNF:2997-3012); «Não enviar alíquota sem ISSQN retido» só no PlugNotas com o Portal Nacional;
   - Tipo de tributação do ISS, IBS/CBS e Alíquotas de Retenção Padrão só no PlugNotas (?exemplo=enotas tira); no Simples (?exemplo=simples) IR, PIS, COFINS e CSLL travam;
   - grava em dados.json › financeiro.cadastroFiscal, que a Nova nota de serviço lê (13b, nsvPadrao).
   Lista de CNAE de exemplo (a produção busca em /ConfiguracoesGerais/ObterCnaes). Os serviços vinculados são os de Configurações › Serviços, com o vínculo de cada um por empresa (D-150). */
(function () {
  'use strict';
  var A = window.MOTOR_EXT && window.MOTOR_EXT.cfiApi; if (!A) return;
  var esc = A.esc, $ = A.$;
  function ex(k) { return A.ex(k); }
  function nacional() { return ex('modelo-nacional') || ex('portal-nacional'); }
  function portal() { return ex('portal-nacional'); }
  function plug() { return !ex('enotas'); }
  function sn() { return ex('simples'); }
  var EMP = A.emps, IC = null; /* as empresas ativas do exemplo, a principal primeiro (08d); IC: o ícone das linhas da lista */
  var CNAES = ['3314-7/07 - Manutenção e reparação de máquinas e aparelhos de refrigeração e ventilação para uso industrial e comercial',
    '3314-7/10 - Manutenção e reparação de máquinas e equipamentos para uso geral não especificados anteriormente', '4321-5/00 - Instalação e manutenção elétrica',
    '4322-3/01 - Instalações hidráulicas, sanitárias e de gás', '4322-3/02 - Instalação e manutenção de sistemas centrais de ar condicionado, de ventilação e refrigeração',
    '6204-0/00 - Consultoria em tecnologia da informação', '7020-4/00 - Atividades de consultoria em gestão empresarial, exceto consultoria técnica específica',
    '7112-0/00 - Serviços de engenharia', '8121-4/00 - Limpeza em prédios e em domicílios', '9521-5/00 - Reparação e manutenção de equipamentos eletroeletrônicos de uso pessoal e doméstico'];
  var TRIB = ['', '0 - Não definido', '1 - Isento de ISS', '2 - Imune', '3 - Não incidência no município', '4 - Não tributável', '5 - Retido', '6 - Tributável dentro do município',
    '7 - Tributável fora do município', '8 - Tributável dentro do município pelo tomador', '9 - Exportação de serviço'];
  var CST_IBS = ['', '000 - Tributação integral', '010 - Tributação com alíquotas uniformes (setor financeiro)', '011 - Tributação com alíquotas uniformes reduzidas',
    '200 - Alíquota reduzida ou zero', '220 - Alíquota fixa', '221 - Alíquota fixa proporcional', '222 - Redução de base de cálculo', '400 - Isenção', '410 - Imunidade e não incidência',
    '510 - Diferimento', '515 - Diferimento com redução de alíquota', '550 - Suspensão', '620 - Tributação monofásica', '800 - Transferência de crédito', '810 - Ajustes de IBS na ZFM',
    '811 - Ajustes', '820 - Tributação em documento específico', '830 - Exclusão de base de cálculo'];
  var CST_PC = ['', '01 - Tributável', '02 - Alíquota diferenciada', '06 - Alíquota zero', '07 - Isenta', '08 - Sem incidência', '09 - Suspensão', '49 - Outras operações de saída', '99 - Outras operações'];
  var RET = [['IR (%)', 'IR'], ['PIS (%)', 'PIS'], ['COFINS (%)', 'COFINS'], ['CSLL (%)', 'CSLL'], ['INSS (%)', 'INSS']], RET_SN = ['IR (%)', 'PIS (%)', 'COFINS (%)', 'CSLL (%)'];
  var IBS = ['Código de Situação Tributária (CST)', 'Classificação Tributária (CCT)', 'Indicador da Operação'];
  /* o que vai ao cadastro fiscal que a nota de serviço lê (13b, NSV_TRIB) */
  var GRAVA = ['Alíquota ISS (%)', 'ISS retido na fonte', 'Tipo de tributação do ISS'].concat(IBS, RET.map(function (r) { return r[0]; }), ['Situação Tributária do PIS', 'Situação Tributária do COFINS']);
  var OBR = 'Este campo é obrigatório.'; /* o parsley da produção, pt-BR */
  var TX = {
    mun: 'Código do serviço conforme legislação do município.',
    munPortal: 'No Portal Nacional, é o código de 3 dígitos da tabela de tributação do município. Opcional: preencher só quando o município usar esse código.',
    mun3: 'No Portal Nacional, este código tem 3 dígitos. Com mais de 3, ele não é enviado na transmissão da nota.',
    desc: 'Descrição do item de serviço conforme cadastro municipal.',
    descPlug: 'Descrição que identifica este código fiscal no Auvo, como na importação de serviços por planilha. Ela não é enviada na nota fiscal.',
    lc: 'Item da lista de serviços da Lei Complementar nº 116/2003, utilizado para determinar a competência e a retenção do ISS.',
    nbs: 'Código da Nomenclatura Brasileira de Serviços (NBS). Identifica e padroniza a classificação de serviços para fins fiscais.',
    ctn: 'Código padronizado nacionalmente para classificar o serviço no padrão da NFS-e nacional.',
    ret: 'Define se a responsabilidade pelo recolhimento do ISS é do tomador (cliente), configurando a retenção do imposto na fonte.',
    naoEnv: 'Quando a nota não tiver ISSQN retido, a alíquota não é enviada ao Portal Nacional. Com ISSQN retido, ela é enviada normalmente. A alíquota continua salva no código fiscal.',
    contrib: 'Preencha apenas quando a prefeitura exigir um código específico do contribuinte. Deixe em branco para o comportamento padrão.',
    aliqRet: 'Com o ISSQN retido, informe uma alíquota maior que 0.',
    ibs: 'Campos da Reforma Tributária (EC 132/2023 e LC 214/2025) aplicados automaticamente na NFS-e. As alíquotas não são editáveis neste cadastro; o cálculo é realizado pelo Portal Nacional com base na Classificação Tributária informada. Os três campos funcionam em conjunto: preenchendo um, os outros dois passam a ser obrigatórios.',
    ibsCst: 'Código de Situação Tributária do IBS e da CBS padrão para este código fiscal. O valor será sugerido automaticamente na nota.',
    ibsCct: 'Código que define o regime de tributação do serviço (integral, reduzido ou isento). Utilizado pela calculadora do Portal Nacional para determinar as alíquotas.',
    ibsInd: 'Código Indicador da Operação (cIndOp). Informação obrigatória na Reforma Tributária para validar as regras de CST e Classificação Tributária.',
    ibsTres: 'Preenchendo um destes campos, os três se tornam obrigatórios.', ibsSeis: 'O indicador da operação deve ter 6 dígitos numéricos.',
    retG: 'As alíquotas de retenção federal configuradas neste grupo serão sugeridas automaticamente como padrão na emissão da NFS-e.',
    retSn: 'Neste regime, as retenções de IR, PIS, COFINS e CSLL não se aplicam: os campos ficam bloqueados e os valores serão desconsiderados na emissão da NFS-e. O INSS continua sendo retido normalmente.'
  };
  /* a identificação dos três itens do exemplo (a lista e o cadastro fiscal do dados.json guardam o resto) */
  var EXTRA = {
    '14.01 · Manutenção e conservação de máquinas': { cnae: CNAES[1], lc: '14.01', mun: '14.01', desc: 'Manutenção e conservação de máquinas', ctn: '140101', 'Tipo de tributação do ISS': '6 - Tributável dentro do município' },
    '7.02 · Instalação': { cnae: CNAES[4], lc: '7.02', mun: '7.02', desc: 'Instalação', ctn: '070201', 'Tipo de tributação do ISS': '6 - Tributável dentro do município' },
    '17.01 · Assessoria ou consultoria': { cnae: CNAES[6], lc: '17.01', mun: '17.01', desc: 'Assessoria ou consultoria', ctn: '170101', 'Tipo de tributação do ISS': '6 - Tributável dentro do município' }
  };
  var N = null; /* a janela aberta: { nome, novo, v, err, aba, sel (vínculos marcados, por id do serviço), busca, sug } */
  function lista() { var g = (A.D().ajustes || {}).cadastros; g = g && g['servicos-e-produtos-fiscais']; return g && g[0] && g[0].linhas || []; }
  function fiscal() { var f = A.D().financeiro = A.D().financeiro || {}; return f.cadastroFiscal = f.cadastroFiscal || {}; }
  /* D-150 (21/12): os serviços são os de Configurações › Serviços (a base única, motor 10r › catItens), e o «cf» de cada um é o vínculo dele nesta empresa emitente
     (l.cf[empresa]): o mesmo que o Editar serviço › Dados fiscais mostra e grava e que a Nova nota de serviço usa (nsvCf). Um vínculo só, por empresa, como a produção
     (Servico/Editar.cshtml:220-230; ModalCodigoFiscal.cshtml:425-445 e :560-683). todos: com os inativos, para trocar ou tirar o código de todo serviço ligado */
  function servicos(todos) { var e = (N && N.v && N.v.emp) || A.emp(); return window.MOTOR_EXT.catItens(e, todos).filter(function (c) { return c.tipo === 'Serviço'; }).map(function (c) { var l = c._l;
    return { id: c.id, nome: c.nome, get cf() { return (l.cf || {})[e] || ''; }, set cf(v) { l.cf = l.cf || {}; if (v) l.cf[e] = v; else delete l.cf[e]; } }; }); }
  function cod(t) { return String(t || '').split(' · ')[0]; }
  function num(v) { var t = String(v == null ? '' : v).trim().replace(/\./g, '').replace(',', '.'); return t === '' ? NaN : +t; }
  function css() { if ($('#cfi-css')) return; var s = document.createElement('style'); s.id = 'cfi-css';
    s.textContent = '#cfi-fundo{position:fixed;inset:0;z-index:9050;background:var(--veu)}#cfi-aba{z-index:9051}#cfi-aba [data-cfi-exclui]{margin-right:auto}' +
      '#cfi-aba .cfi-av{margin:0;padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-body-small-size)}' +
      '#cfi-aba .cr-abas{margin:0;padding:0}#cfi-aba .cfi-cnae{position:relative}' +
      '#cfi-aba .cfi-sug{position:absolute;left:0;right:0;top:100%;z-index:2;margin:var(--md-sys-space-4) 0 0;padding:var(--md-sys-space-4) 0;list-style:none;background:var(--fundo-superficie);border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-small);box-shadow:var(--sombra-2);max-height:240px;overflow:auto}' +
      '#cfi-aba .cfi-sug li{padding:var(--md-sys-space-8) var(--md-sys-space-12);cursor:pointer;font-size:var(--md-sys-typescale-body-medium-size)}' +
      '#cfi-aba .cfi-sug li[aria-selected=true],#cfi-aba .cfi-sug li:hover{background:var(--fundo-sutil)}#cfi-aba .cfi-sug li.vazio{cursor:default;color:var(--texto-secundario)}' +
      '#cfi-aba .cfi-sv{display:flex;flex-direction:column;gap:var(--md-sys-space-12)}#cfi-aba .cfi-svac{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-12);align-items:center}' +
      '#cfi-aba .cfi-svl{display:flex;flex-direction:column;border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-small)}' +
      '#cfi-aba .cfi-svl label{padding:var(--md-sys-space-8) var(--md-sys-space-12);border-top:1px solid var(--borda-linha)}#cfi-aba .cfi-svl label:first-child{border-top:0}' +
      '#cfi-aba .cfi-ct{margin-left:auto;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)}';
    document.head.appendChild(s); }
  function opt(lst, v) { return lst.map(function (x) { return '<option' + (x === v ? ' selected' : '') + (x === '' ? ' value="">Selecione' : '>' + esc(x)) + '</option>'; }).join(''); }
  function campo(k, rot, tp, aj, req, par, extra) { var v = N.v[k] == null ? '' : N.v[k], id = 'cfi-' + idk(k), e = N.err && N.err[k], dis = extra && extra.dis;
    var h = '<div class="cr-c' + (par ? ' par' : '') + (e ? ' err' : '') + '" data-cr-campo="' + esc(rot) + '"><label for="' + id + '">' + esc(rot) + (req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label>';
    var at = ' id="' + id + '" data-cfi="' + esc(k) + '"' + (aj ? ' aria-describedby="' + id + '-d"' : '') + (e ? ' aria-invalid="true"' : '') + (req ? ' aria-required="true"' : '') + (dis ? ' disabled' : '');
    if (Array.isArray(tp)) h += '<select' + at + '>' + opt(tp, v) + '</select>';
    else h += '<input type="text" autocomplete="off"' + at + ' value="' + esc(v) + '"' + (tp && tp.max ? ' maxlength="' + tp.max + '"' : '') + (tp && tp.ph ? ' placeholder="' + esc(tp.ph) + '"' : '') + (tp && tp.dec ? ' inputmode="decimal"' : '') + '>';
    return h + (aj ? '<div class="d" id="' + id + '-d">' + esc(aj) + '</div>' : '') + (extra && extra.aviso ? '<div class="d" role="status">' + esc(extra.aviso) + '</div>' : '') +
      (e && e !== 1 ? '<div class="m" role="alert">' + esc(e) + '</div>' : '') + '</div>'; }
  function idk(k) { return String(k).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function chk(k, rot, aj) { var id = 'cfi-' + idk(k); return '<div class="cr-c par"><label class="cr-chk"><input type="checkbox" id="' + id + '" data-cfi="' + esc(k) + '"' + (N.v[k] === 'Sim' || N.v[k] === true ? ' checked' : '') + '><span>' + esc(rot) +
    (aj ? '<small>' + esc(aj) + '</small>' : '') + '</span></label></div>'; }
  function cnae() { var e = N.err && N.err.cnae, aberta = N.sug != null, L = aberta ? filtra(N.busca) : [];
    return '<div class="cr-c cfi-cnae' + (e ? ' err' : '') + '" data-cr-campo="CNAE"><label for="cfi-cnae">CNAE <i class="req" aria-hidden="true">*</i></label>' +
      '<input type="text" id="cfi-cnae" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="cfi-sug" aria-required="true" aria-expanded="' + aberta + '"' + (e ? ' aria-invalid="true"' : '') +
      (aberta && L.length ? ' aria-activedescendant="cfi-sug-' + N.sug + '"' : '') + ' placeholder="Pesquisar cnae..." value="' + esc(aberta ? N.busca : N.v.cnae || '') + '">' +
      (aberta ? '<ul class="cfi-sug" id="cfi-sug" role="listbox" aria-label="CNAE">' + (L.length ? L.map(function (c, i) { return '<li role="option" id="cfi-sug-' + i + '" data-cfi-cnae="' + esc(c) + '" aria-selected="' + (i === N.sug) + '">' + esc(c) + '</li>'; }).join('')
        : '<li class="vazio" role="option" aria-disabled="true">Cnae não encontrado</li>') + '</ul>' : '') +
      (e && e !== 1 ? '<div class="m" role="alert">' + esc(e) + '</div>' : '') + '</div>'; }
  function filtra(q) { q = String(q || '').toLowerCase().replace(/[-/.]/g, ''); return CNAES.filter(function (c) { return !q || c.toLowerCase().replace(/[-/.]/g, '').indexOf(q) >= 0; }).slice(0, 8); }
  function dados() { var nac = nacional(), pt = portal(), mun = String(N.v.mun || '').replace(/\D/g, '');
    var h = '<section class="cr-sec"><h3>Identificação do Serviço e ISS</h3><div class="cr-grade">' + cnae() +
      campo('mun', nac ? 'Código de tributação municipal' : 'Código de serviço municipal', { max: 50 }, pt ? TX.munPortal : TX.mun, false, true, { aviso: plug() && pt && mun.length > 3 ? TX.mun3 : '' }) +
      (pt ? '' : campo('lc', 'Código LC116', { max: 8 }, TX.lc, false, true)) + campo('nbs', 'Código NBS', { max: 50 }, TX.nbs, false, true) +
      campo('ctn', 'Código Tributação Nacional', { max: 50 }, TX.ctn, nac, true) +
      campo('desc', nac ? 'Descrição da tributação municipal' : 'Descrição do item de serviço municipal', { max: 255 }, plug() ? TX.descPlug : TX.desc) +
      campo('Alíquota ISS (%)', 'Alíquota ISSQN (%)', { dec: true }, '', true, true) + chk('ISS retido na fonte', nac ? 'ISSQN retido' : 'ISS retido', TX.ret) +
      (plug() && pt ? chk('naoEnv', 'Não enviar alíquota sem ISSQN retido', TX.naoEnv) : '') +
      (plug() ? campo('Tipo de tributação do ISS', 'Tipo de tributação do ISS', TRIB, '', false, true) : '') +
      campo('contrib', 'Código do contribuinte', { max: 20, ph: 'Preencher somente se exigido pela prefeitura' }, TX.contrib, false, true) + '</div></section>';
    if (!plug()) return h;
    var um = IBS.some(function (k) { return String(N.v[k] || '').trim(); });
    h += '<section class="cr-sec"><h3>IBS/CBS - Reforma Tributária</h3><div class="cr-grade"><p class="cfi-av" role="note">' + esc(TX.ibs) + '</p>' +
      campo(IBS[0], IBS[0], CST_IBS, TX.ibsCst, um) + campo(IBS[1], IBS[1], { max: 50, ph: 'Ex: 000001' }, TX.ibsCct, um, true) + campo(IBS[2], IBS[2], { max: 6, ph: 'Ex: 050101' }, TX.ibsInd, um, true) + '</div></section>';
    h += '<section class="cr-sec"><h3>Alíquotas de Retenção Padrão</h3><div class="cr-grade"><p class="cfi-av" role="note">' + esc(TX.retG) + '</p>' + (sn() ? '<p class="cfi-av" role="note">' + esc(TX.retSn) + '</p>' : '') +
      RET.map(function (r) { return campo(r[0], r[0], { dec: true, ph: '0,00' }, '', false, true, { dis: sn() && RET_SN.indexOf(r[0]) >= 0 }); }).join('') +
      campo('Situação Tributária do PIS', 'Situação Tributária do PIS', CST_PC, '', false, true) + campo('Situação Tributária do COFINS', 'Situação Tributária do COFINS', CST_PC, '', false, true) + '</div></section>';
    return h; }
  /* Serviços vinculados (MCF:425-448, :560-683): o item ainda não salvo só diz que precisa salvar (D-47 item 35) */
  function filtrados() { var q = String(N.busca2 || '').toLowerCase(); return servicos().filter(function (s) { return !q || (s.nome + ' ' + s.id).toLowerCase().indexOf(q) >= 0; }); }
  function vinc() { if (N.novo) return '<p>Salve este código fiscal para vincular serviços.</p>';
    var F = filtrados(), n = Object.keys(N.sel).filter(function (s) { return N.sel[s]; }).length, todos = F.length && F.every(function (s) { return N.sel[s.id]; });
    return '<div class="cfi-sv"><p>Selecione os serviços que usam este código fiscal nesta empresa.</p>' +
      '<div class="cr-c"><label for="cfi-sv-busca" class="cr-sr">Pesquisar serviço</label><input type="text" id="cfi-sv-busca" autocomplete="off" placeholder="Pesquisar por nome ou código do serviço" value="' + esc(N.busca2 || '') + '"></div>' +
      '<div class="cfi-svac"><label class="cr-chk"><input type="checkbox" data-cfi-todos=""' + (todos ? ' checked' : '') + '><span>Todos</span></label><button type="button" class="cr-link" data-cfi-marca="1">Marcar todos os filtrados</button>' +
      '<button type="button" class="cr-link" data-cfi-marca="0">Desmarcar todos os filtrados</button><span class="cfi-ct" role="status">' + (n === 1 ? '1 serviço vinculado' : n + ' serviços vinculados') + '</span></div>' +
      '<div class="cfi-svl" role="group" aria-label="Serviços">' + (F.length ? F.map(function (s) { var outro = s.cf && s.cf !== N.nome;
        return '<label class="cr-chk"><input type="checkbox" data-cfi-sv="' + esc(s.id) + '"' + (N.sel[s.id] ? ' checked' : '') + '><span>' + esc(s.nome) + (outro ? '<small>' + esc((N.sel[s.id] ? 'Será alterado de ' : 'Vinculado a ') + cod(s.cf)) + '</small>' : '') + '</span></label>'; }).join('')
        : '<p class="cfi-av">Nenhum serviço encontrado.</p>') + '</div><div><button type="button" class="cr-b1" data-cfi-vsalva="">Salvar vínculos</button></div></div>'; }
  function corpo() { var h = '';
    if (ex('varias-empresas')) h += '<div class="cr-c" data-cr-campo="Empresa emitente"><label for="cfi-emp">Empresa emitente</label><select id="cfi-emp" data-cfi="emp"' + (N.novo ? '' : ' disabled') + '>' + EMP.map(function (e) { return '<option' + (e === N.v.emp ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select></div>';
    h += '<nav class="cr-abas" role="tablist" aria-label="Código fiscal">' + ['Dados fiscais', 'Serviços vinculados'].map(function (t, j) { return '<button type="button" role="tab" id="cfi-tab' + j + '" aria-controls="cfi-painel" aria-selected="' + (N.aba === j) + '" data-cfi-aba="' + j + '">' + t + '</button>'; }).join('') + '</nav>';
    return h + '<div id="cfi-painel" role="tabpanel" aria-labelledby="cfi-tab' + N.aba + '">' + (N.aba ? vinc() : dados()) + '</div>'; }
  function desenha(foco) { var ab = $('#cfi-aba'); if (!ab) return; var c = ab.querySelector('.cr-corpo'), y = c.scrollTop;
    c.innerHTML = corpo(); c.scrollTop = y; var ok = ab.querySelector('[data-cfi-ok]'); if (ok) ok.hidden = !!N.aba; /* o «Adicionar»/«Salvar» é da aba Dados fiscais (MCF:79) */
    var f = foco && ab.querySelector(foco); if (f && !f.matches('input,select,button')) f = f.querySelector('input,select,button'); if (f) { f.focus(); if (f.setSelectionRange && f.type === 'text' && foco === '#cfi-cnae') f.setSelectionRange(f.value.length, f.value.length); } }
  function fecha() { var v = N && N.volta; ['#cfi-fundo', '#cfi-aba'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); N = null; if (v && v.isConnected && v.focus) v.focus(); }
  function abre(nome) { css(); var volta = document.activeElement; fecha(); var ln = nome ? lista().filter(function (l) { return l.t === nome; })[0] : null, f = ln ? fiscal()[ln.t] || {} : {}, x = ln ? EXTRA[ln.t] || {} : {};
    if (lista()[0]) IC = lista()[0].ic;
    var v = Object.assign({ emp: A.emp(), 'Alíquota ISS (%)': '0', 'ISS retido na fonte': 'Não' }, JSON.parse(JSON.stringify(f)), JSON.parse(JSON.stringify(x)));
    if (ln && !x.desc) v.desc = String(ln.t).split(' · ').slice(1).join(' · ');
    var sel = {}; if (ln) servicos().forEach(function (s) { if (s.cf === ln.t) sel[s.id] = true; });
    N = { nome: ln ? ln.t : '', novo: !ln, aba: 0, v: v, sel: sel, sug: null, busca: '', volta: volta, tipo0: v['Tipo de tributação do ISS'] };
    var tt = N.novo ? 'Inserir código fiscal' : 'Editar código fiscal';
    document.body.insertAdjacentHTML('beforeend', '<div id="cfi-fundo" data-cfi-fecha=""></div><section id="cfi-aba" class="cr" role="dialog" aria-modal="true" aria-label="' + tt + '" data-ds="Aba de ação" data-cr-sobre="" tabindex="-1">' +
      '<header class="cr-topo"><div><h2>' + tt + '</h2><div class="s">' + esc(N.novo ? 'Preencha os campos com * para criar' : N.nome) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-cfi-fecha="">×</button></header>' +
      '<div class="cr-corpo"></div><footer class="cr-rod" data-ds="Rodapé com botões">' + (N.novo ? '' : '<button type="button" class="cr-b0" data-cfi-exclui="">Excluir</button>') + '<button type="button" class="cr-b0" data-cfi-fecha="">Cancelar</button>' +
      '<button type="button" class="cr-b1" data-cfi-ok="">' + (N.novo ? 'Adicionar' : 'Salvar') + '</button></footer></section>');
    desenha('#cfi-cnae'); }
  /* salvar (CNF:1486-1600): obrigatórios no campo, retenções de 0 a 100, alíquota com ISSQN retido no Portal Nacional, IBS/CBS em conjunto; cada item grava sozinho (D-47 item 35) */
  function salva() { var v = N.v, E = {}; N.err = null;
    if (CNAES.indexOf(v.cnae) < 0) E.cnae = OBR; if (!String(v['Alíquota ISS (%)'] || '').trim()) E['Alíquota ISS (%)'] = OBR; if (nacional() && !String(v.ctn || '').trim()) E.ctn = OBR;
    if (Object.keys(E).length) { N.err = E; desenha('[aria-invalid=true]'); return; }
    if (plug()) for (var i = 0; i < RET.length; i++) { var t = String(v[RET[i][0]] || '').trim(), n = num(t); if (t && (isNaN(n) || n < 0 || n > 100)) {
      A.avisoSobre('A alíquota de retenção de ' + RET[i][1] + ' deve estar entre 0% e 100%.'); var r = $('#cfi-' + idk(RET[i][0])); if (r) r.focus(); return; } }
    if (plug() && portal() && v['ISS retido na fonte'] === 'Sim' && !(num(v['Alíquota ISS (%)']) > 0)) { N.err = { 'Alíquota ISS (%)': TX.aliqRet }; desenha('[aria-invalid=true]'); return; }
    if (plug()) { var w = IBS.map(function (k) { return String(v[k] || '').trim(); }); if (w.some(Boolean)) { IBS.forEach(function (k, j) { if (!w[j]) E[k] = TX.ibsTres; });
      if (w[2] && !/^\d{6}$/.test(w[2])) E[IBS[2]] = TX.ibsSeis; if (Object.keys(E).length) { N.err = E; desenha('[aria-invalid=true]'); return; } } }
    var outra = ex('varias-empresas') && N.novo && v.emp !== A.emp() ? v.emp : ''; /* o código de outra empresa grava na lista dela, que «Códigos fiscais da empresa» mostra (MCF:472-514 e :722-735) */
    var Ls = lista(), c = String(v.lc || v.mun || v.cnae.split(' - ')[0]).trim(), d = String(v.desc || v.cnae.split(' - ').slice(1).join(' - ')).trim(), t = c + ' · ' + d, ln = N.novo ? null : Ls.filter(function (l) { return l.t === N.nome; })[0];
    if (!ln) { ln = { t: t, s: 'Serviço', ic: (Ls[0] || {}).ic || IC, d: [''], acao: ['Editar'], mais: true }; if (outra) A.salvaEm(outra, ln); else Ls.push(ln); }
    else if (ln.t !== t) { /* o código ou a descrição mudou: o nome novo vale também nos serviços ligados e no cadastro que a nota lê */
      servicos(1).forEach(function (s) { if (s.cf === ln.t) s.cf = t; }); delete fiscal()[ln.t]; delete EXTRA[ln.t]; ln.t = t; }
    if (N.novo || v['Tipo de tributação do ISS'] !== N.tipo0) ln.d = [String(v['Tipo de tributação do ISS'] || '').replace(/^\d+ - /, '')]; /* a coluna Tributação do ISS só muda se o tipo mudou */
    var F = fiscal(), g = {}; GRAVA.forEach(function (k) { if (v[k] != null && v[k] !== '') g[k] = v[k]; }); F[ln.t] = g;
    var x = {}; ['cnae', 'lc', 'mun', 'desc', 'ctn', 'nbs', 'contrib', 'naoEnv', 'Tipo de tributação do ISS'].forEach(function (k) { if (v[k] != null && v[k] !== '') x[k] = v[k]; }); EXTRA[ln.t] = x;
    fecha(); A.redesenha(); if (outra) A.avisoSobre('Código fiscal salvo na empresa ' + outra + '.'); else A.aviso('Código fiscal salvo.'); }
  /* Excluir: pergunta antes (D-40 item 13), sai na hora, sem Lixeira e sem Desfazer (D-47 itens 35 e 39) */
  function exclui() { var nm = N.nome; A.dialogo({ titulo: 'Excluir o código fiscal?', efeito: '«' + nm + '» sai da lista. Essa ação não poderá ser revertida.', rotulo: 'Excluir', risco: true, acao: function () {
    var Ls = lista(), i = Ls.map(function (l) { return l.t; }).indexOf(nm); if (i >= 0) Ls.splice(i, 1); delete fiscal()[nm]; delete EXTRA[nm];
    servicos(1).forEach(function (s) { if (s.cf === nm) s.cf = ''; }); /* o serviço ligado fica sem código fiscal */ fecha(); A.redesenha(); A.aviso('Código fiscal excluído.'); } }); }
  /* Salvar vínculos: o serviço ligado a outro código pergunta antes de trocar (MCF:659-677; D-47 item 36) */
  function vSalva() { var nm = N.nome, troca = servicos().filter(function (s) { return N.sel[s.id] && s.cf && s.cf !== nm; }), faz = function () {
      servicos(1).forEach(function (s) { if (N.sel[s.id]) s.cf = nm; else if (s.cf === nm) s.cf = ''; });
      desenha('[data-cfi-vsalva]'); A.avisoSobre('Vínculos de serviços salvos.'); };
    if (!troca.length) { faz(); return; }
    A.dialogo({ titulo: 'Deseja trocar o código fiscal desses serviços?', efeito: troca.length === 1 ? '1 serviço terá o código fiscal trocado.' : troca.length + ' serviços terão o código fiscal trocado.', rotulo: 'Trocar código', acao: faz }); }
  function le(x) { var k = x.getAttribute('data-cfi'); if (!k || !N) return null; N.v[k] = x.type === 'checkbox' ? (k === 'naoEnv' ? x.checked : x.checked ? 'Sim' : 'Não') : x.value; return k; }
  function limpa(k) { if (!N.err || !N.err[k]) return; delete N.err[k]; var c = $('#cfi-aba [data-cfi="' + k + '"]'), cx = c && c.closest('.cr-c'); if (!cx) return; cx.classList.remove('err'); c.removeAttribute('aria-invalid'); var m = cx.querySelector('.m'); if (m) m.remove(); }
  document.addEventListener('input', function (e) { var x = e.target; if (!N || !x.closest || !x.closest('#cfi-aba')) return;
    if (x.id === 'cfi-cnae') { N.busca = x.value; N.sug = 0; N.v.cnae = ''; desenha('#cfi-cnae'); return; }
    if (x.id === 'cfi-sv-busca') { N.busca2 = x.value; desenha('#cfi-sv-busca'); var b = $('#cfi-sv-busca'); if (b) b.setSelectionRange(b.value.length, b.value.length); return; }
    /* 12/12 (volta 24): a máscara da Alíquota ISSQN é a da produção (configuracoesNotaFiscal.js:5915-5938): o primeiro ponto vira vírgula, só dígitos e vírgula, até 2 inteiros e 10 decimais */
    if (x.getAttribute('data-cfi') === 'Alíquota ISS (%)') { var p = x.value.replace('.', ',').replace(/[^0-9,]/g, '').split(','), v0 = p.length > 2 ? p[0] + ',' + p[1] : [p[0].slice(0, 2)].concat(p.length > 1 ? [p[1].slice(0, 10)] : []).join(','); if (v0 !== x.value) x.value = v0; }
    var k = le(x); if (!k) return; limpa(k);
    if (k === 'mun' && portal()) { var cx = x.closest('.cr-c'), av = cx.querySelector('.d[role=status]'), mais = plug() && String(x.value).replace(/\D/g, '').length > 3;
      if (mais && !av) cx.insertAdjacentHTML('beforeend', '<div class="d" role="status">' + esc(TX.mun3) + '</div>'); else if (!mais && av) av.remove(); }
    if (k === 'Alíquota ISS (%)' && N.err && N.err[k]) limpa(k);
    if (IBS.indexOf(k) >= 0) { var um = IBS.some(function (j) { return String(N.v[j] || '').trim(); }); [].forEach.call(document.querySelectorAll('#cfi-aba [data-cfi]'), function (el) { var kk = el.getAttribute('data-cfi'); if (IBS.indexOf(kk) < 0) return;
      var lb = el.closest('.cr-c').querySelector('label'), r = lb.querySelector('i.req'); if (um && !r) lb.insertAdjacentHTML('beforeend', ' <i class="req" aria-hidden="true">*</i>'); else if (!um && r) r.remove(); el.setAttribute('aria-required', String(um)); }); } }, true);
  document.addEventListener('change', function (e) { var x = e.target; if (!N || !x.closest || !x.closest('#cfi-aba')) return;
    var s = x.getAttribute('data-cfi-sv'); if (s != null) { N.sel[s] = x.checked; desenha('[data-cfi-sv="' + s.replace(/"/g, '\\"') + '"]'); return; }
    if (x.hasAttribute('data-cfi-todos')) { marca(x.checked, '[data-cfi-todos]'); return; }
    var k = le(x); if (k === 'ISS retido na fonte') limpa('Alíquota ISS (%)'); if (IBS.indexOf(k) >= 0) IBS.forEach(limpa); }, true);
  function marca(on, foco) { filtrados().forEach(function (s) { N.sel[s.id] = on; }); desenha(foco); }
  function poeCnae(c) { N.v.cnae = c; N.busca = ''; N.sug = null; limpa('cnae'); desenha('#cfi-cnae'); }
  window.addEventListener('click', function (e) { var g = e.target; if (!N || !g.closest || !g.closest('#cfi-aba, #cfi-fundo')) return; e.stopImmediatePropagation();
    if (g.closest('[data-cfi-fecha]')) { fecha(); return; }
    var b = g.closest('[data-cfi-cnae]'); if (b) { poeCnae(b.getAttribute('data-cfi-cnae')); return; }
    if (N.sug != null && !g.closest('.cfi-cnae')) { N.sug = null; N.busca = ''; desenha(); }
    if (g.closest('[data-cfi-ok]')) { salva(); return; }
    if (g.closest('[data-cfi-exclui]')) { exclui(); return; }
    if (g.closest('[data-cfi-vsalva]')) { vSalva(); return; }
    b = g.closest('[data-cfi-marca]'); if (b) { marca(b.getAttribute('data-cfi-marca') === '1', '[data-cfi-marca="' + b.getAttribute('data-cfi-marca') + '"]'); return; }
    b = g.closest('[data-cfi-aba]'); if (b) { N.aba = +b.getAttribute('data-cfi-aba'); N.err = null; desenha('[data-cfi-aba="' + N.aba + '"]'); return; }
    if (g.id === 'cfi-cnae' && N.sug == null) { N.busca = N.v.cnae || ''; N.sug = 0; desenha('#cfi-cnae'); } }, true);
  /* o teclado: na busca do CNAE, setas, Enter e Esc da lista; fora dela, o Esc fecha só a janela e o Tab roda dentro dela (12-criar solta com [data-cr-sobre]) */
  window.addEventListener('keydown', function (e) { var ab = $('#cfi-aba'); if (!ab || !N || $('.ds-dialogo-veu')) return;
    if (e.target && e.target.id === 'cfi-cnae') { var L = filtra(N.busca);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); if (N.sug == null) { N.busca = N.v.cnae || ''; N.sug = 0; } else if (L.length) N.sug = (N.sug + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length; desenha('#cfi-cnae'); return; }
      if (e.key === 'Enter' && N.sug != null) { e.preventDefault(); e.stopImmediatePropagation(); if (L[N.sug]) poeCnae(L[N.sug]); return; }
      if (e.key === 'Escape' && N.sug != null) { e.preventDefault(); e.stopImmediatePropagation(); N.sug = null; N.busca = ''; desenha('#cfi-cnae'); return; } }
    if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); return; }
    if (e.key !== 'Tab') return; var f = [].filter.call(ab.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])'), function (x) { return x.getClientRects().length; }), i = f.indexOf(document.activeElement);
    if (f.length && (e.shiftKey ? i <= 0 : (i < 0 || i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }, true);
  window.MOTOR_EXT.codigoFiscal = { abre: abre, extra: EXTRA }; /* extra: o CNAE de cada código, que a tabela «Códigos de serviço e alíquotas» do passo 2 mostra (nota-servico.js) */
})();
