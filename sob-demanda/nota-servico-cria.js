/* sob-demanda/nota-servico-cria.js · a Nova e a Editar nota fiscal (NFS-e e NF-e) · o que o formulário de telas/criar.json › nota-de-servico não diz sozinho
   20/12/2026 (D-143, conferência; peso do primeiro carregamento depois da junção da main 3cc725e48): saiu do motor/13b-criar-nota-servico.js sem mudar o que faz,
   para o primeiro carregamento voltar ao teto de 4,63 MB (D-109). No motor ficaram só o gancho (o MOTOR_EXT.cobCr, chamado no fim de cada desenho do formulário,
   carrega este arquivo na primeira vez que uma nota abre e redesenha o formulário uma vez) e a ponte MOTOR_EXT.nsvApi, que dá os nomes do motor na hora da chamada
   (crDesenha, crAviso e crFecha são trocados por outros módulos depois de carregar). Os comentários de cada trecho seguem abaixo, como estavam no motor. */
(function () {
  var X = window.MOTOR_EXT, A = X && X.nsvApi; if (!A || X.nsvc) return;
  var CR = A.CR, LI = A.LI, $ = A.$, esc = A.esc, V = A.V, D = A.D();
  function cfDialogo() { return A.cfDialogo.apply(this, arguments); }
  function crAtualiza() { return A.crAtualiza.apply(this, arguments); }
  function crAuto() { return A.crAuto.apply(this, arguments); }
  function crAviso() { return A.crAviso.apply(this, arguments); }
  function crDesenha() { return A.crDesenha.apply(this, arguments); }
  function crFalta() { return A.crFalta.apply(this, arguments); }
  function crFecha() { return A.crFecha.apply(this, arguments); }
  function crRetrato() { return A.crRetrato.apply(this, arguments); }
  function crT() { return A.crT.apply(this, arguments); }
  function crVisivel() { return A.crVisivel.apply(this, arguments); }
  function perHoje() { return A.perHoje.apply(this, arguments); }
  function triBt() { return A.triBt.apply(this, arguments); }
  /* ===== criar-nota-servico ===== (grupo 2 das Notas fiscais e D-93, 09/12/2026, PM do Financeiro). O formulário está em telas/criar.json › nota-de-servico; aqui, o que ele
     não diz sozinho: serviços sem desconto geral, Totais da nota e os bloqueios, «Criar e transmitir» (com a permissão; ?exemplo=sem-transmitir), Data de cadastro,
     CPF/CNPJ, «Copiar endereço do cliente», Observação com 255 caracteres (165 em Belo Horizonte, ServicoModal.cshtml:615-623; ?exemplo=bh), blocos e tributos
     por cadastro fiscal. Regras e fontes da produção: notas-fiscais.feature. Carrega depois do 13-aberto.js (LI) e do 13-aberto-fatura.js (MOTOR_EXT.cobCr). */
  var NSV = 'nota-de-servico', NSV_TX = { 'nota-de-servico': 1, 'nota-fiscal': 1 };
  function nsvEh() { return CR.ab === NSV && (!CR.ed || !!CR.ed.nota) && !CR.pilha; } /* 10/12: o «Editar» da nota (CR.ed.nota, sob-demanda/nota-detalhe.js) usa o mesmo formulário */
  function nsvEx(k) { var m = /[?&]exemplo=([^&]*)/.exec(location.hash || ''); return !!m && decodeURIComponent(m[1]).split(',').indexOf(k) >= 0; }
  function nsvLim() { return nsvEx('bh') ? 165 : 255; }
  var NSV_SEM_CF = 'Sem cadastro fiscal';
  /* D-150 (21/12): o código fiscal de cada serviço é o vínculo dele, na base de Configurações › Serviços, para a empresa que emite (motor 10r, catItens): o mesmo que o
     Editar serviço › Dados fiscais e os Serviços vinculados gravam (Servico/Editar.cshtml:220-230). Com uma empresa só, é o da principal */
  function nsvEmp() { return nsvEx('varias-empresas') ? String(CR.val['Empresa'] || '').split(' - ')[0] : ''; }
  function nsvCf(it) { var c = window.MOTOR_EXT.catItens(nsvEmp(), 1).filter(function (x) { return x.id === it.ref; })[0]; return (c && c.cf) || NSV_SEM_CF; }
  function nsvBlocos() { var g = {}, ord = []; (CR.itens || []).forEach(function (it) { var k = nsvCf(it); if (!g[k]) { g[k] = []; ord.push(k); } g[k].push(it); }); return ord.map(function (k) { return { cf: k, itens: g[k] }; }); }
  function nsvBlocosHtml() { var bs = nsvBlocos(); if (bs.length < 2) return ''; var tot = bs.filter(function (b) { return b.cf !== NSV_SEM_CF; }).length, n = 0;
    /* validação da D-93, (g): o aviso da tributação só com dois blocos ou mais, como o #alertaMultiplasNotas (_BlocosNfsePorCadastroFiscal.cshtml:194-197) */
    return '<div class="li-nota" role="note"><span class="li-ms" aria-hidden="true">info</span>A tributação é aplicada por nota fiscal. Serviços com regras fiscais distintas geram notas separadas, mesmo que pertençam à mesma fatura ou possuam o mesmo CNAE.</div>' +
      '<span class="lb" id="nsv-bl-l">Notas que serão geradas</span><div class="nsv-blocos" role="group" aria-labelledby="nsv-bl-l">' + bs.map(function (b) { var sem = b.cf === NSV_SEM_CF;
      var v = b.itens.reduce(function (a, it) { return a + nsvLin(it); }, 0), ns = b.itens.map(function (it) { return it.nome; }).join(', ');
      return '<div class="nsv-bloco" data-nsv-bloco><b>' + (sem ? NSV_SEM_CF : 'Nota fiscal (' + (++n) + ' de ' + tot + ')') + '</b><b class="nsv-bl-v">' + LI.brl(nsvR2(v)) + '</b>' +
        (sem ? '' : '<span>' + esc(b.cf) + '</span>') + '<span title="' + esc(ns) + '">' + esc(ns) + '</span></div>'; }).join('') + '</div>' +
      '<p class="nsv-rod" role="status">Serão geradas <b>' + bs.length + ' notas fiscais</b> de serviço (uma por cadastro fiscal).</p>'; }
  function nsvNum(v) { var t = String(v == null ? '' : v).replace(/[^\d,.-]/g, ''); if (!t) return 0; if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isFinite(n) ? n : 0; }
  function nsvR2(n) { return Math.round(n * 100) / 100; }
  function nsvLin(it) { var x = (+it.q || 0) * (+it.u || 0); return Math.max(0, x - (+it.d || 0)); } /* 12/12 (volta 42): o desconto do item é em R$ e o item não fica negativo, na NFS-e e na NF-e (blocosNfse.js:106-108; LI descRs) */
  /* a conta é nota a nota e o total soma as notas (notaFiscalServico.js:1915-1970, atualizarTotaisNfse; blocosNfse.js:214-256, calcularTotaisBloco): a base do ISS
     é o valor dos serviços da nota menos as deduções; o ISS só entra nas retenções quando retido; cada retenção federal é a alíquota sobre o valor dos serviços */
  function nsvConta() { var s = { sub: 0, desc: 0, ded: 0, ret: 0, liq: 0 }, neg = 0, fs = 0;
    nsvBlocos().forEach(function (b) { var br = 0, ds = 0; b.itens.forEach(function (it) { var v = (+it.q || 0) * (+it.u || 0); br += v; ds += v - nsvLin(it); });
      var net = br - ds, tx = b.cf === NSV_SEM_CF ? {} : nsvDe(b.cf), ded = nsvNum(tx['Deduções ISS (R$)']), base = net - ded, iss = Math.max(base, 0) * nsvNum(tx['Alíquota ISS (%)']) / 100;
      var fed = NSV_RET.reduce(function (a, k) { return a + (nsvEx('simples') && NSV_SN.indexOf(k) >= 0 ? 0 : net * nsvNum(tx[k]) / 100); }, 0), ret = fed + (tx['ISS retido na fonte'] === 'Sim' ? iss : 0);
      s.sub += br; s.desc += ds; s.ded += ded; s.ret += ret; s.liq += net - ret; if (base < 0) neg++; if (b.cf === nsvSel) fs = fed; });
    var t = { sub: nsvR2(s.sub), desc: nsvR2(s.desc), ded: nsvR2(s.ded), ret: nsvR2(s.ret), liq: nsvR2(s.liq), fedSel: nsvR2(fs) }, m = [];
    if (neg) m.push(neg === 1 ? 'A base de cálculo do ISS não pode ser negativa: as deduções superam o valor dos serviços do bloco.' : 'A base de cálculo do ISS não pode ser negativa em ' + neg + ' blocos: as deduções superam o valor dos serviços.');
    if (t.liq < 0) m.push('O valor líquido não pode ser negativo: as retenções somadas superam o valor dos serviços.');
    t.erro = m.join(' '); return t; }
  function nsvCaixa(t) {
    var lin = function (r, v, x) { return '<div class="cr-total"' + (x || '') + '>' + esc(r) + ' <b>' + LI.brl(v) + '</b></div>'; };
    return '<span class="lb" id="nsv-tot-l">Totais da nota</span><div role="group" aria-labelledby="nsv-tot-l">' + lin('Subtotal serviços', t.sub) + lin('Descontos', t.desc) +
      (t.ded > 0 ? lin('Deduções', t.ded) : '') + (t.ret > 0 ? lin('Retenções', t.ret, ' title="ISS Retido + IR + PIS + COFINS + CSLL + INSS + Outras"') : '') +
      '<div class="cr-total" style="font-size:var(--md-sys-typescale-title-medium-size);font-weight:600">Valor líquido <b>' + LI.brl(t.liq) + '</b></div></div>' +
      (t.erro || nsvCfMsg ? '<div class="d" role="alert" data-nsv-erro style="color:var(--md-sys-color-error)">' + esc(t.erro || nsvCfMsg) + '</div>' : '');
  }
  function nsvResumo(tit, txt) { CR.val['§' + tit] = txt; var sp = $('#cr-aba [data-cr-sanf="' + tit + '"] > button > span'); if (sp) { sp.textContent = txt; sp.title = txt; } }
  function nsvTotais() { if (!nsvEh()) return; if (nsvSincBlocos()) nsvPoe(); nsvMarca(); nsvVis(); if (nsvCfMsg && !nsvSemCf().length) nsvCfMsg = ''; var t = nsvConta(), cx = $('#cr-aba [data-nsv-totais]'); if (cx) cx.innerHTML = nsvCaixa(t);
    var bx = $('#cr-aba [data-nsv-blocos]'); if (bx) { var bh = nsvBlocosHtml(); bx.innerHTML = bh; bx.hidden = !bh; }
    var sx = $('#cr-aba [data-nsv-sel-cx]'); if (sx) { var sh = nsvSelHtml(); if (sx.nsvH !== sh) { sx.innerHTML = sh; sx.nsvH = sh; } sx.hidden = !sh; }
    var al = crT(CR.val['Alíquota ISS (%)']), cst = crT(CR.val['Código de Situação Tributária (CST)']), ob = crT(CR.val['Observação']), pre = nsvPre();
    nsvResumo('Tributos da nota · ISS', pre + (al ? 'alíquota ' + al + '%' + (CR.val['ISS retido na fonte'] === 'Sim' ? ', retido na fonte' : '') : 'do código fiscal do serviço'));
    nsvResumo('Tributos da nota · IBS/CBS (Reforma Tributária)', pre + (cst ? 'CST ' + cst.split(' - ')[0] : 'nenhum informado'));
    nsvResumo('Tributos da nota · Retenções federais', pre + (t.fedSel > 0 ? LI.brl(t.fedSel) : 'nenhuma'));
    nsvResumo('Observação', ob ? (ob.length > 40 ? ob.slice(0, 40) + '…' : ob) : 'nenhuma');
    var ta = $('#cr-aba textarea[data-cr-v="Observação"]'), dv = ta && ta.closest('.cr-c') && ta.closest('.cr-c').querySelector('.d');
    if (dv) dv.textContent = (ta.value.length) + ' de ' + nsvLim() + ' caracteres. O limite de caracteres aceitos na observação pode ter variação de acordo com o município.'; }
  /* 10/12 (grupo 3 das Notas fiscais, PM do Financeiro): a nota de produto (NF-e) carrega o resto só quando abre, de sob-demanda/nota-produto.js, que usa
     o motor por esta ponte. Pela D-105 item 2 do PM do Financeiro (carregar sob demanda o que dá), assim ela não pesa no primeiro carregamento. */
  function nfeEh() { return CR.ab === 'nota-fiscal' && (!CR.ed || !!CR.ed.nota) && !CR.pilha; }
  function nfeCarrega() { var f = window.MOTOR_EXT.nfe; if (f) { f.pinta(); return; } if (document.getElementById('nfe-js')) return;
    var s = document.createElement('script'); s.id = 'nfe-js'; s.src = 'sob-demanda/nota-produto.js' + V; s.onload = function () { if (window.MOTOR_EXT.nfe && nfeEh()) window.MOTOR_EXT.nfe.pinta(); }; document.head.appendChild(s); }
  /* 10/12 (retorno da conferência das Notas fiscais, NF-e pontos 1 e 2; PM do Financeiro, D-44): a Empresa emitente e o Ambiente de emissão, como a produção.
     Empresa: o grupo só aparece com mais de uma empresa ativa (?exemplo=varias-empresas), na NF-e e na NFS-e, e o título leva a empresa escolhida; trocar com itens na
     nota pede «Trocar a empresa emitente?» (_EmpresaEmitenteEmissao.cshtml; empresaEmitenteEmissao.js:86-160; AT-4976). Ambiente de emissão: só no eNotas
     (?exemplo=enotas; ProdutoModal.cshtml:505-515). As duas marcas (§) entram no CR.val antes do desenho que vale: com marca nova, redesenha */
  function nfEh2() { return CR.ab === 'nota-fiscal' || CR.ab === 'nota-de-servico'; }
  /* 12/12 (voltas 38 a 45, 47 e 48): os campos do destinatário e dos itens, comuns à NFS-e e à NF-e (máscaras, limites, o que o cliente preenche, o que o servidor recusa ao salvar),
     moram em sob-demanda/nota-campos.js (D-109); aqui só o carregamento e o gancho do salvar */
  function nfcCarrega() { var f = window.MOTOR_EXT.nfCampos; if (f) { f.pinta(); return; } if (document.getElementById('nfc-js')) return;
    var s = document.createElement('script'); s.id = 'nfc-js'; s.src = 'sob-demanda/nota-campos.js' + V; s.onload = function () { if (window.MOTOR_EXT.nfCampos && nfEh2()) window.MOTOR_EXT.nfCampos.pinta(); }; document.head.appendChild(s); }
  function nfEmp() { var ab = $('#cr-aba'); if (!ab || !nfEh2()) return false; var v = nsvEx('varias-empresas') ? 'Sim' : '', en = nsvEx('enotas') ? 'Sim' : '';
    if ((CR.val['§Várias empresas'] || '') !== v || (CR.val['§eNotas'] || '') !== en) { CR.val['§Várias empresas'] = v; CR.val['§eNotas'] = en; crDesenha(); return true; }
    var g = ab.querySelector('[data-cr-grupo="Empresa emitente"]'); if (g) g.style.display = v ? '' : 'none';
    var h = ab.querySelector('.cr-topo h2'), e = h && h.querySelector('[data-nf-eco]'), x = v ? String(CR.val['Empresa'] || '').split(' - ') : [];
    if (h && !e && x[0]) { h.insertAdjacentHTML('beforeend', ' <span data-nf-eco="" style="font-weight:400;opacity:.85"></span>'); e = h.querySelector('[data-nf-eco]'); }
    if (e) e.textContent = x[0] ? '· ' + x[0] + (x[1] ? ' (' + x[1] + ')' : '') : ''; return false; }
  /* o 12-criar grava a escolha já no «input» (antes do «change»): os dois passam por aqui */
  ['input', 'change'].forEach(function (ev) { window.addEventListener(ev, function (e) { var s = e.target; if (!s || !s.matches || !nfEh2() || !s.matches('#cr-aba [data-cr-v="Empresa"]')) return;
    var ant = CR.val['Empresa'], nova = s.value; if (nova === ant) return;
    if (!(CR.itens || []).length) { setTimeout(nfEmp, 0); return; }
    e.stopImmediatePropagation(); s.value = ant;
    cfDialogo({ titulo: 'Trocar a empresa emitente?', efeito: 'Os valores serão recalculados com o cadastro fiscal da nova empresa.', rotulo: 'Trocar empresa', acao: function () { CR.val['Empresa'] = nova; crDesenha('[data-cr-v="Empresa"]'); } }); }, true); });
  /* a lista de serviços: só serviços, sem item avulso e sem o rodapé de totais (fica na caixa da direita) */
  var nsvLiM = LI.monta;
  LI.monta = function (el, op) {
    if (nsvEh() && op && el && el.closest && el.closest('#cr-aba')) { var am = op.aoMudar; op = Object.assign({}, op, CR.ed && CR.ed.fatura ? { modo: 'ver' } : {}, { soTipo: 'Serviço', descRs: true, semRodape: true, titulo: 'Serviços', origem: 'nota', indisp: function (c) { return nsvCf({ ref: c.id }) !== NSV_SEM_CF ? '' : 'Para selecionar este item, informe o CNAE no cadastro do serviço.'; }, aoMudar: function (r) { if (am) am(r); nsvTotais(); } }); }
    /* 10/12 (grupo 3 das Notas fiscais): a nota de produto lista só produtos, e o produto sem dado fiscal fica «Indisponível» (sob-demanda/nota-produto.js) */
    else if (nfeEh() && op && el && el.closest && el.closest('#cr-aba')) { var am2 = op.aoMudar; op = Object.assign({}, op, CR.ed && CR.ed.fatura ? { modo: 'ver' } : {}, { soTipo: 'Produto', descRs: true, semRodape: true, titulo: 'Produtos', origem: 'nota', indisp: function (c) { var f = window.MOTOR_EXT.nfe; return f ? f.indisp(c) : ''; }, aoMudar: function (r) { if (am2) am2(r); var f = window.MOTOR_EXT.nfe; if (f) f.pinta(); } }); }
    return nsvLiM(el, op);
  };
  /* depois de cada desenho do formulário (o crDesenha chama o MOTOR_EXT.cobCr no fim) */
  var nsvCob = window.MOTOR_EXT.cobCr;
  window.MOTOR_EXT.cobCr = function () { if (nsvCob) nsvCob.apply(this, arguments); if (nfEmp()) return; nsvPinta(); };
  function nsvPinta() { var ab = $('#cr-aba'); if (!ab || !NSV_TX[CR.ab] || (CR.ed && !CR.ed.nota) || CR.pilha) return; /* aberta de dentro de outro formulário (CR.pilha), segue o fluxo comum do 12-criar.js */
    /* só aqui a lista de serviços fica num grupo (.cr-c), e a regra de campo do criar.css ganha da busca do itens.css (padding da lupa); o mesmo valor do itens.css */
    if (!document.getElementById('nsv-css')) { var st = document.createElement('style'); st.id = 'nsv-css'; st.textContent = '#cr-aba[data-cr="nota-de-servico"] .li-busca .li-in{padding-left:36px}' +
      '#cr-aba .li-sug li[aria-disabled=true]{color:var(--texto-secundario);cursor:not-allowed}#cr-aba .li-sug li[aria-disabled=true]:hover{background:none}' +
      '#cr-aba [data-nsv-blocos]{grid-column:1/-1}#cr-aba .nsv-blocos{display:grid;gap:var(--md-sys-space-8)}' +
      '#cr-aba .nsv-bloco{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px var(--md-sys-space-16);padding:var(--md-sys-space-8) var(--md-sys-space-12);border:1px solid var(--borda-campo);border-radius:8px}' +
      '#cr-aba .nsv-bloco span{grid-column:1/-1;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '#cr-aba .nsv-rod{margin:var(--md-sys-space-8) 0 0;font-size:var(--md-sys-typescale-body-medium-size)}#cr-aba [data-nsv-sel-cx]{margin-bottom:var(--md-sys-space-8)}'; document.head.appendChild(st); }
    var cria = ab.querySelector('[data-cr-criar]');
    if (cria && !ab.querySelector('[data-nsv-transmitir]') && !nsvEx('sem-transmitir')) cria.insertAdjacentHTML('beforebegin', '<button type="button" class="cr-b2" data-nsv-transmitir aria-disabled="' + cria.getAttribute('aria-disabled') + '">' + (CR.ed ? 'Salvar e transmitir' : 'Criar e transmitir') + '</button>');
    /* a nota de fatura: os itens não mudam no «Editar», como a produção (notaFiscalServico.js:604-615, trateNotaFiscalViaFatura; Index.cshtml:960-963 na NF-e) */
    var la = CR.ed && CR.ed.fatura && ab.querySelector('[data-li-alvo]'); if (la && !ab.querySelector('[data-nsv-viafat]')) la.insertAdjacentHTML('afterend', '<div class="li-nota" data-nsv-viafat role="note"><span class="li-ms" aria-hidden="true">lock</span>Não é permitido editar ' + (nfeEh() ? 'Produto' : 'Serviço') + ' selecionado via Fatura.</div>');
    if (nfeEh()) { nfeCarrega(); nfcCarrega(); return; }
    if (!nsvEh()) return;
    if (!crT(CR.val['Data de cadastro'])) { CR.val['Data de cadastro'] = perHoje(); var dc = ab.querySelector('[data-cr-v="Data de cadastro"]'); if (dc) dc.value = CR.val['Data de cadastro']; crAtualiza(); nsvTxSinc(); }
    var aside = ab.querySelector('aside[data-cr-col="contexto"], section[data-cr-grupo="Responsável e vínculos"]'); /* D-140 (20/12/2026): sem a coluna lateral, os totais vão ao «Resumo da nota» (sob-demanda/nota-campos.js arruma) */
    if (aside && !ab.querySelector('[data-nsv-totais]')) { var pri = aside.firstElementChild; var h = '<div class="cr-c" data-nsv-totais></div>'; if (pri) pri.insertAdjacentHTML('afterend', h); else aside.insertAdjacentHTML('afterbegin', h); }
    [['Tipo do logradouro da obra', 'obra'], ['Código CIB', 'imovel']].forEach(function (p) { var cx = ab.querySelector('[data-cr-campo="' + p[0] + '"]');
      if (cx && !cx.hidden && !ab.querySelector('[data-nsv-copia="' + p[1] + '"]')) cx.insertAdjacentHTML('beforebegin', '<div class="cr-c"><button type="button" class="cr-b2" data-nsv-copia="' + p[1] + '">Copiar endereço do cliente</button></div>'); });
    var ta = ab.querySelector('textarea[data-cr-v="Observação"]'); if (ta) ta.setAttribute('maxlength', String(nsvLim()));
    /* (g): «Serviços sem CNAE…» é a dica do título do grupo, como o ícone da produção (ServicoModal.cshtml:543-547) */
    var hS = ab.querySelector('section[data-cr-grupo="Serviços"] > h3'); if (hS && !hS.querySelector('.ds-trico-bt')) hS.insertAdjacentHTML('beforeend', ' ' + triBt({ titulo: 'Serviços', texto: 'Serviços sem CNAE vinculado aparecem desabilitados e não podem ser selecionados.' }, 'Serviços'));
    var la = ab.querySelector('[data-li-alvo]'), gr = la && la.closest('.cr-grade'); if (gr && !gr.querySelector('[data-nsv-blocos]')) gr.insertAdjacentHTML('beforeend', '<div class="cr-c" data-nsv-blocos hidden></div>');
    var s0 = ab.querySelector('[data-cr-sanf="Tributos da nota · ISS"]'); if (s0 && !ab.querySelector('[data-nsv-sel-cx]')) s0.insertAdjacentHTML('beforebegin', '<div class="cr-c" data-nsv-sel-cx hidden></div>');
    var nat = ab.querySelector('[data-cr-campo="Natureza da operação"] .m'); if (nat) nat.textContent = 'Informe a natureza da operação'; /* ServicoModal.cshtml:218-219 */
    Object.keys(nsvErr).forEach(function (k) { var cx = ab.querySelector('[data-cr-campo="' + k + '"]'); if (!cx || cx.querySelector('.m')) return; cx.classList.add('err'); var i = cx.querySelector('[data-cr-v]'); if (i) i.setAttribute('aria-invalid', 'true'); cx.insertAdjacentHTML('beforeend', '<div class="m" role="alert">' + esc(nsvErr[k]) + '</div>'); });
    nsvTotais(); nfcCarrega(); }
  /* IBS/CBS da nota: os três vazios valem; preenchido um, os três são obrigatórios; o indicador tem 6 dígitos (_BlocosNfsePorCadastroFiscal.cshtml:321-363, as mesmas
     mensagens do código fiscal, cadastro-servicos-e-produtos-fiscais.feature:141-142) */
  var nsvErr = {}, NSV_IBS = ['Código de Situação Tributária (CST)', 'Classificação Tributária (CCT)', 'Indicador da Operação'];
  function nsvConfere() { nsvErr = {}; var cfs = nsvTaxadas().map(function (b) { return b.cf; }); if (!cfs.length) cfs = [nsvSel];
    for (var n = 0; n < cfs.length; n++) { var tx = nsvDe(cfs[n]), v = NSV_IBS.map(function (k) { return crT(tx[k]); }), e = {}; if (!v.some(Boolean)) continue;
      NSV_IBS.forEach(function (k, i) { if (!v[i]) e[k] = 'Preenchendo um destes campos, os três se tornam obrigatórios.'; });
      if (v[2] && !/^\d{6}$/.test(v[2])) e[NSV_IBS[2]] = 'O indicador da operação deve ter 6 dígitos numéricos.';
      if (Object.keys(e).length) { if (cfs[n] !== nsvSel) { nsvGuarda(); nsvCarrega(cfs[n]); } nsvErr = e; return Object.keys(e); } }
    return []; }
  /* D-93, tributos por nota (09/12/2026, PM do Financeiro): cada bloco é uma nota fiscal e tem os seus tributos (_BlocosNfsePorCadastroFiscal.cshtml:220-517, a aba
     «Tributos da nota» de cada bloco). Os da nota escolhida ficam nos campos do formulário (CR.val); os das outras, em nsvT, pela chave do cadastro fiscal.
     Cada nota abre com os tributos do cadastro fiscal (blocosNfse.js:550-594 e :696-750, preencherImpostosDoBloco: alíquota do ISS, ISS retido, IBS/CBS,
     retenção acima de zero e situação tributária do PIS e do COFINS), com os exemplos fictícios de D.financeiro.cadastroFiscal; a nota que sai perde os seus e,
     se voltar, volta com os do cadastro. Na empresa do Simples Nacional (CRT 1, 2 e 5), IR, PIS, COFINS e CSLL não aparecem nem entram na conta (:696-750 e
     :903-910; no protótipo, ?exemplo=simples). O aviso de R$ 215,05 só na nota de até esse valor (:186-210), e «Informar responsável pela retenção do ISS»
     só quando alguma nota tem ISS retido (notaFiscalServico.js:144-160). As três marcas começam com § e não contam como mudança («Descartar alterações?»). */
  var NSV_RET = ['PIS (%)', 'IR (%)', 'CSLL (%)', 'COFINS (%)', 'INSS (%)', 'Outras (%)'], NSV_SN = ['PIS (%)', 'IR (%)', 'CSLL (%)', 'COFINS (%)'];
  var NSV_TRIB = ['Alíquota ISS (%)', 'Deduções ISS (R$)', 'Tipo de tributação do ISS', 'Exigibilidade ISS', 'ISS retido na fonte'].concat(NSV_IBS, NSV_RET, ['Situação Tributária do PIS', 'Situação Tributária do COFINS']);
  var nsvT = {}, nsvSel = null;
  function nsvTaxadas() { return nsvBlocos().filter(function (b) { return b.cf !== NSV_SEM_CF; }); }
  function nsvDe(cf) { return cf === nsvSel ? CR.val : (nsvT[cf] || {}); }
  function nsvPadrao(cf) { var c = ((D.financeiro || {}).cadastroFiscal || {})[cf] || {}, p = {}; NSV_TRIB.forEach(function (k) { p[k] = c[k] != null ? c[k] : ''; });
    if (!p['Alíquota ISS (%)']) p['Alíquota ISS (%)'] = '0,00'; if (!p['ISS retido na fonte']) p['ISS retido na fonte'] = 'Não';
    NSV_RET.forEach(function (k) { if (!(nsvNum(p[k]) > 0) || (nsvEx('simples') && NSV_SN.indexOf(k) >= 0)) p[k] = ''; }); return p; }
  function nsvGuarda() { if (!nsvSel) return; var p = {}; NSV_TRIB.forEach(function (k) { p[k] = CR.val[k] == null ? '' : CR.val[k]; }); nsvT[nsvSel] = p; }
  function nsvCarrega(cf) { var p = nsvT[cf] || nsvPadrao(cf); nsvSel = cf; NSV_TRIB.forEach(function (k) { CR.val[k] = p[k]; }); delete nsvT[cf]; }
  /* as notas mudaram (serviço entrou ou saiu): a nota nova ganha os tributos do cadastro; a que saiu perde os seus */
  function nsvSincBlocos() { if (CR.val['§nsv'] !== '1') { CR.val['§nsv'] = '1'; nsvT = {}; nsvSel = null; } /* outra nota de serviço aberta */
    var cfs = nsvTaxadas().map(function (b) { return b.cf; }), mudou = false; Object.keys(nsvT).forEach(function (k) { if (cfs.indexOf(k) < 0) delete nsvT[k]; });
    if (nsvSel && cfs.indexOf(nsvSel) < 0) { mudou = true; if (cfs.length) nsvCarrega(cfs[0]); else { nsvSel = null; NSV_TRIB.forEach(function (k) { CR.val[k] = ''; }); } }
    else if (!nsvSel && cfs.length) { var p = nsvPadrao(cfs[0]); nsvSel = cfs[0]; NSV_TRIB.forEach(function (k) { if (!crT(CR.val[k])) CR.val[k] = p[k]; }); mudou = true; }
    cfs.forEach(function (cf) { if (cf !== nsvSel && !nsvT[cf]) nsvT[cf] = nsvPadrao(cf); }); /* a nota nova que não é a escolhida também abre com os do cadastro */
    return mudou; }
  /* os campos já desenhados recebem os tributos da nota sem redesenhar (a lista de serviços fica com o foco) */
  function nsvPoe() { var ab = $('#cr-aba'); if (!ab) return; NSV_TRIB.forEach(function (k) { var v = CR.val[k] == null ? '' : String(CR.val[k]);
    [].forEach.call(ab.querySelectorAll('[data-cr-v="' + k + '"]'), function (x) { if (x.type === 'radio') x.checked = x.value === (v || 'Não'); else if (x.value !== v) x.value = v; }); }); }
  function nsvValBloco(b) { return b.itens.reduce(function (a, it) { return a + nsvLin(it); }, 0); }
  function nsvMarca() { var ts = nsvTaxadas(), sel = ts.filter(function (b) { return b.cf === nsvSel; })[0], vs = sel ? nsvValBloco(sel) : 0;
    CR.val['§ISS retido em alguma nota'] = ts.some(function (b) { return nsvDe(b.cf)['ISS retido na fonte'] === 'Sim'; }) ? 'Sim' : 'Não';
    CR.val['§Até o limite das retenções'] = vs > 0 && vs <= 215.05 ? 'Sim' : 'Não'; CR.val['§Simples Nacional'] = nsvEx('simples') ? 'Sim' : ''; }
  /* os campos que dependem das marcas aparecem ou somem no lugar */
  function nsvVis() { var ab = $('#cr-aba'), o = CR.j && CR.j.objetos[CR.ab], l = []; if (!ab || !o) return; o.grupos.forEach(function (g) { l = l.concat(g.campos); }); (o.mais || []).forEach(function (m) { l = l.concat(m.campos || []); });
    l.forEach(function (c) { if (!c.se || !c.rotulo || !Object.keys(c.se).some(function (k) { return k.charAt(0) === '§'; })) return; var cx = ab.querySelector('[data-cr-campo="' + c.rotulo + '"]'); if (cx) cx.hidden = !crVisivel(c); }); }
  function nsvPre() { var ts = nsvTaxadas(), i = ts.map(function (b) { return b.cf; }).indexOf(nsvSel); return ts.length > 1 && i >= 0 ? 'Nota fiscal (' + (i + 1) + ' de ' + ts.length + '): ' : ''; }
  function nsvSelHtml() { var ts = nsvTaxadas(); if (ts.length < 2) return '';
    return '<label for="nsv-sel">Tributos da nota fiscal</label><select id="nsv-sel" data-nsv-sel aria-describedby="nsv-sel-d">' + ts.map(function (b, i) {
      return '<option value="' + esc(b.cf) + '"' + (b.cf === nsvSel ? ' selected' : '') + '>Nota fiscal (' + (i + 1) + ' de ' + ts.length + ') · ' + esc(b.cf) + '</option>'; }).join('') + '</select>' +
      '<div class="d" id="nsv-sel-d">Cada nota fiscal tem os seus tributos. Os campos abaixo são os da nota escolhida.</div>'; }
  function nsvTxSinc() { var t = $('#cr-aba [data-nsv-transmitir]'), c = $('#cr-aba [data-cr-criar]'); if (t && c) t.setAttribute('aria-disabled', c.getAttribute('aria-disabled')); }
  /* serviço sem cadastro fiscal (CNAE) que chegou pronto ao formulário (a nota aberta da cobrança recorrente, json/sob-demanda/cobranca-recorrente-3.js): a lista não deixa escolher, mas o item
     vindo de fora entra; a produção barra a transmissão no navegador e o servidor recusa salvar (notas-fiscais.feature: «Bloqueios da nota de serviço») */
  var nsvCfMsg = '';
  function nsvSemCf() { return (CR.itens || []).filter(function (it) { return nsvCf(it) === NSV_SEM_CF; }); }
  function nsvGrava(tx) { var o = CR.j.objetos[CR.ab];
    if (crFalta(o).length) { CR.err = true; crDesenha('[aria-invalid=true]'); return; }
    if (CR.ab === NSV) { var t = nsvConta(); if (t.erro) { nsvTotais(); var e = $('#cr-aba [data-nsv-erro]'); if (e) { e.setAttribute('tabindex', '-1'); e.focus(); } return; }
      var sc = nsvSemCf(); nsvCfMsg = !sc.length ? '' : tx ? 'Não é possível transmitir: há serviço sem cadastro fiscal (CNAE). Informe o CNAE no cadastro do serviço e tente novamente. Sem cadastro fiscal: ' + sc.map(function (it) { return it.nome; }).join(', ') + '.' :
        'O serviço não teve sua Nota Fiscal de Serviços gerada, pois não é possível criar nota fiscal com serviço sem CNAE.';
      if (nsvCfMsg) { nsvTotais(); var e2 = $('#cr-aba [data-nsv-erro]'); if (e2) { e2.setAttribute('tabindex', '-1'); e2.focus(); } return; }
      var ks = nsvConfere(); if (ks.length) { CR.sanf.m1 = true; crDesenha('[data-cr-v="' + ks[0] + '"]'); return; } }
    else if (nfeEh() && (!window.MOTOR_EXT.nfe || !window.MOTOR_EXT.nfe.confere(tx))) return; /* nota de produto: os bloqueios ficam no sob-demanda/nota-produto.js */
    var nfc = window.MOTOR_EXT.nfCampos; if (nfc && !nfc.confere(tx)) return; /* 12/12 (voltas 38, 39 e 42): depois das conferências da tela, o que o servidor da produção recusa ao salvar (sob-demanda/nota-campos.js) */
    if (window.MOTOR_EXT.nsvSalvou) window.MOTOR_EXT.nsvSalvou(tx); /* D-96 entrega 3c: aberta da cobrança recorrente, a nota entra na aba Notas fiscais dela (json/sob-demanda/cobranca-recorrente-3.js) */
    var ed = CR.ed && CR.ed.nota ? { nota: CR.ed.nota, val: Object.assign({}, CR.val), itens: (CR.itens || []).slice() } : null; /* 10/12: o «Editar» grava na própria nota (sob-demanda/nota-detalhe.js) */
    if (!ed) nsvNova(tx);
    crFecha(true); if (ed && window.MOTOR_EXT.notaEdSalva) window.MOTOR_EXT.notaEdSalva(ed.nota, ed.val, ed.itens, tx); crAviso(tx ? 'Nota fiscal salva e enviada com sucesso!' : 'Nota fiscal salva com sucesso!'); }
  /* D-152 (22/12/2026, item 6 da sessão condutora: a nota salva não aparecia na aba Notas fiscais da fatura, F-1170 e F-1181; igual na main): a nota criada entra na lista de Notas fiscais
     e na aba Notas fiscais da fatura do vínculo, «Envio pendente» (Criar nota) ou «Em transmissão» (Criar e transmitir), com os estados e as ações das notas do exemplo */
  function nsvNova(tx) { var F = A.D().financeiro || {}, L = F.notas; if (!L) return; var nfs = CR.ab === NSV, tp = nfs ? 'NFS-e' : 'NF-e', fv = ((CR.vinc || []).filter(function (x) { return /^Fatura /.test(x); })[0] || '').replace(/^Fatura /, ''), cli = crT(CR.val['Cliente']);
    var t = nfs ? nsvConta() : null, tot = t ? t.sub - t.desc : (CR.itens || []).reduce(function (a, i) { return a + (+i.q || 0) * (+i.u || 0) - (+i.d || 0); }, 0), hj = new Date(), dd = ('0' + hj.getDate()).slice(-2) + '/' + ('0' + (hj.getMonth() + 1)).slice(-2);
    var n = L.filter(function (x) { return x._nova; }).length + 1, id = tp + ' nova ' + n + (fv ? ' da ' + fv : ''), v = LI.brl(Math.max(tot, 0)), cu = [[v, 'Valor'], [dd, 'Emitida em']].concat(fv ? [[fv, 'Fatura']] : []);
    L.unshift({ obj: 'Nota fiscal', st: tx ? 'Em transmissão' : 'Envio pendente', cor: tx ? 'azul' : 'amarelo', icone: tx ? 'fin-aberta' : 'st-aguardando', crit: false, titulo: id, pre: '', cli: cli, link: false, _nova: 1,
      cels: cu.map(function (c, i) { return { v: c[0], r: c[1], w: 96, tipo: ['moeda', 'data', 'curto'][i] }; }), alertas: [], mais: tx ? [] : ['Corrigir nota', 'Transmitir', 'Excluir'], id: id,
      ab: { curtos: cu, secoes: [['Descrição', 'esq', id]].concat(tx ? [['Transmissão', 'esq', 'A nota foi enviada e espera a resposta ' + (nfs ? 'da prefeitura.' : 'da SEFAZ.')]] : [], [['Onde', 'dir', 'Nota fiscal · ' + cli]]) } }); }
  window.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target : null; if (t && t.closest('[data-cr-novo]')) { nsvErr = {}; nsvCfMsg = ''; } if (!t || !t.closest('#cr-aba') || !NSV_TX[CR.ab] || (CR.ed && !CR.ed.nota) || CR.pilha) return;
    if (t.closest('[data-nsv-transmitir]')) { e.preventDefault(); e.stopImmediatePropagation(); nsvGrava(true); return; }
    if (t.closest('[data-cr-criar]') && !crFalta(CR.j.objetos[CR.ab]).length) { e.preventDefault(); e.stopImmediatePropagation(); nsvGrava(false); return; }
    var cp = t.closest('[data-nsv-copia]'); if (cp) { e.preventDefault(); var suf = cp.getAttribute('data-nsv-copia') === 'obra' ? ' da obra' : ' do imóvel';
      ['Logradouro', 'Número', 'Bairro', 'Complemento', 'CEP', 'UF', 'Município'].forEach(function (k) { if (crT(CR.val[k])) CR.val[k + suf] = CR.val[k]; });
      crDesenha('[data-cr-v="Logradouro' + suf + '"]'); } }, true);
  function nsvMudou(e) { var x = e.target; if (!NSV_TX[CR.ab] || (CR.ed && !CR.ed.nota) || !x || !x.closest || !x.closest('#cr-aba') || !x.hasAttribute('data-cr-v')) return; nsvTxSinc(); if (!nsvEh()) return; var r = x.getAttribute('data-cr-v');
    if (nsvErr[r]) { delete nsvErr[r]; var cxE = x.closest('.cr-c'), mE = cxE && cxE.querySelector('.m'); if (mE) mE.remove(); if (cxE) cxE.classList.remove('err'); x.removeAttribute('aria-invalid'); }
    var LIM = { 'Código da obra': [/[^A-Za-z0-9]/g, 15], 'ART': [/[^A-Za-z0-9-]/g, 20], 'Código CIB': [/[^A-Za-z0-9-]/g, 9] }[r]; /* 12/12 (volta 48): o CIB aceita letras, dígitos e hífen, até 9, em maiúscula (ServicoModal.cshtml:489; notaFiscalServico.js:178) */
    if (LIM && e.type === 'input') { var nv = x.value.replace(LIM[0], '').toUpperCase().slice(0, LIM[1]); if (nv !== x.value) { x.value = nv; CR.val[r] = nv; } }
    if (r === 'Cliente') { var cl = ((D.tabelas || {}).clientes) || {}, k = Object.keys(cl).filter(function (id) { return cl[id].nome === crT(x.value); })[0]; if (k && cl[k].doc) { crAuto('CPF/CNPJ', cl[k].doc); crAtualiza(); } }
    nsvTotais(); nsvTxSinc(); }
  document.addEventListener('input', nsvMudou); document.addEventListener('change', nsvMudou);
  document.addEventListener('change', function (e) { var x = e.target; if (!x || !x.matches || !x.matches('#cr-aba [data-nsv-sel]') || !nsvEh()) return; nsvGuarda(); nsvCarrega(x.value); nsvErr = {}; crDesenha('[data-nsv-sel]'); });
  window.addEventListener('input', function (e) { var x = e.target; if (!nsvEh() || !x || !x.getAttribute || x.getAttribute('data-cr-v') !== 'ISS retido na fonte' || !x.closest('#cr-aba')) return; CR.val['ISS retido na fonte'] = x.value; nsvMarca(); }, true);

  /* a primeira nota aberta desenhou o formulário antes deste arquivo chegar: redesenha uma vez, com a lista de serviços (ou de produtos) e os totais da nota, e o foco volta ao campo */
  X.nsvc = { pinta: function () { if (!NSV_TX[CR.ab] || !$("#cr-aba")) return; var a = document.activeElement, k = a && a.closest && a.closest("#cr-aba") && a.getAttribute("data-cr-v"); crDesenha(k ? "[data-cr-v=\"" + k + "\"]" : "@inicio"); } };
  X.nsvc.pinta();
})();
