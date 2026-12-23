/* ===== nota-detalhe (sob demanda) ===== Página da nota fiscal e ações da nota emitida (LOTE 1, grupo 5 da paridade; PM do Financeiro, 10/12/2026; D-105 item 2:
   carregado só quando a página da nota abre, ou quando o ⋮ do card pede a carta de correção ou a consulta do cancelamento, pelo 08l). Regras: regras/detalhe-nota-fiscal.feature.
   Produção lida em Auvo_Suite origin/master: NotaFiscal/CartaCorrecaoModal.cshtml, Scripts/Pages/nota-fiscal/notaFiscalTableControl.js:26-400 e :660-700, NotaFiscal/Index.cshtml:1135-1240
   e :1750-1800, Translate.resx (notaFiscalCartaCorrecao*).
   (1) Resumo: a nota em leitura, como o «Visualizar» da produção (a janela de emissão, só leitura): Destinatário ou Tomador, Dados fiscais do destinatário e Operação e emissão
       (NF-e), Itens da nota com a tributação de cada um, Pagamentos e Totais (NF-e). Dado de exemplo, coerente com a fatura e com o cadastro do cliente; nunca de cliente real.
       Atividades: o histórico da nota (enviada, recusada, cancelada, carta de correção), a mais que a produção (cenário «Arquivos da nota»).
   (2) Carta de correção (NF-e Enviada, Cancelada só no Auvo e Cancelada no órgão; na cancelada, só o histórico, como a produção): em aba de ação, o aviso da carta mais
       recente, «O que não pode ser corrigido», a descrição de 15 a 1.000 caracteres com o contador, o Histórico com «Atualizar situação» e «Cartas: n de 20», as cinco
       situações, PDF e XML na carta vigente e a pergunta «Transmitir carta de correção?».
   (3) Cancelar nota: a aba de ação de antes (11-detalhe-capturas, nfcAbre) ganha o aviso da produção por tipo de nota (NFS-e à prefeitura; município sem suporte; provedor
       anterior; NF-e dentro e fora das 24 horas) e o resultado de cada caso, com o status novo da nota; o botão «Cancelar nota» da aba confirma, sem segunda pergunta. O motivo (a mais, D-36 item 22) fica nas Atividades.
   (4) Consultar cancelamento: o aviso enquanto consulta e o fim da consulta.
   (5) Reenviar por e-mail (D-115, 16/12/2026): a janela da produção 3.90.0 com o bloco «Envios desta nota» (só nota Enviada).
   Exemplos: ?exemplo=nfe-no-prazo, prefeitura-recusa, municipio-sem-cancelamento, provedor-anterior, carta-rejeitada, consulta-confirma, consulta-falha. */
(function () {
  var A = window.MOTOR_EXT.nfDetApi, esc = A.esc, $ = A.$, D = A.D();
  var H = A.hoje.split('-'), ANO = H[0], HOJE = H[2] + '/' + H[1] + '/' + H[0];
  var ND = { cartas: {}, ativ: {}, d: null };
  /* exemplo pela lista (NR.ex, do endereço da lista) ou pelo endereço da página (index.html?exemplo=…#detalhe/nota-fiscal/…) */
  function ex(k) { var q = /[?&]exemplo=([^&#]*)/.exec(location.search) || /[?&]exemplo=([^&#]*)/.exec(location.hash); return A.ex(k) || !!(q && decodeURIComponent(q[1]).split(',').indexOf(k) >= 0); }
  var SIT = { 'Vigente': ['ok', 'Carta registrada na SEFAZ. Reúne as correções que valem para a nota.'], 'Substituída': ['neutro', 'Carta registrada, substituída por uma carta mais recente.'],
    'Rejeitada': ['erro', 'Rejeitada pela SEFAZ. A carta não foi registrada e não vale para a nota.'], 'Em processamento': ['espera', 'Aguardando a resposta da SEFAZ.'],
    'Não verificada': ['espera', 'Não foi possível consultar a situação no provedor agora. Use Atualizar situação.'] };
  var TX = {
    nfse: 'O cancelamento será solicitado à prefeitura, que pode aceitá-lo ou recusá-lo (por exemplo, por prazo ou por exigir o cancelamento no portal). Se a prefeitura recusar, a nota será cancelada apenas no Auvo e continuará válida na prefeitura; nesse caso, cancele ou substitua a nota diretamente no portal da prefeitura.<br><br><b>Deseja prosseguir com o cancelamento?</b>',
    municipio: 'O cancelamento pelo sistema não está disponível para este município. A nota será cancelada apenas no Auvo e continuará válida na prefeitura; realize o cancelamento diretamente no portal da prefeitura. <b>Deseja prosseguir?</b>',
    legado: 'O cancelamento automático pelo sistema não está disponível para a sua cidade. Além de cancelar a nota no software será necessário fazer o mesmo no site da prefeitura. <b>Deseja prosseguir com o cancelamento?</b>',
    nfePrazo: 'O cancelamento real dessa NF-e está condicionado à <b>aprovação</b> da SEFAZ, podendo tal operação ser negada, geralmente pelo prazo de cancelamento normal da mesma ter sido excedido.<br><br>Após a solicitação de cancelamento, <b>consulte</b> o status da Nota Fiscal novamente para verificar se a requisição foi aceita. Dentro do sistema, serão mostrados <b>dois status</b> de acordo com a situação, sendo:<br><br><b>Essa Nota foi cancelada na SEFAZ:</b> O cancelamento foi aceito pela SEFAZ e a NF-e está de fato cancelada.<br><br><b>Essa Nota foi cancelada no sistema. No entanto, o cancelamento não foi registrado na SEFAZ:</b> O cancelamento foi recusado pela SEFAZ. Consulte o motivo da recusa e esteja ciente de que o cancelamento real não foi realizado.<br><br>Em ambos os casos, peça apoio à sua <b>contabilidade</b> para o entendimento do procedimento correto a ser seguido em casos de cancelamento de NF-e.<br><br><b>Deseja prosseguir com o cancelamento?</b>',
    nfeExpirou: '<b class="nd-risco">O prazo de cancelamento desta NF-e na SEFAZ já expirou.</b><br><br>A nota foi emitida em {data} e a SEFAZ só aceita cancelamento em até 24 horas. A solicitação será recusada e a nota continuará <b>autorizada e válida perante o Fisco</b>.<br><br>Ela será marcada como cancelada apenas dentro do Auvo. Para anular a operação, consulte sua <b>contabilidade</b> sobre a emissão de uma NF-e de devolução.<br><br><b>Deseja prosseguir mesmo assim?</b>'
  };

  function css() { if ($('#nd-css')) return; var s = document.createElement('style'); s.id = 'nd-css';
    s.textContent = 'body:has(#cr-aba[data-nfc][data-nd-av]) .ds-dialogo-veu[data-nfc]{visibility:hidden}[data-nd] .nd-dl3{grid-template-columns:repeat(3,minmax(0,1fr))}[data-nd] .nd-s2{grid-column:span 2}[data-nd] .nd-s3{grid-column:1/-1}' +
      '.nd-tab{display:flex;flex-direction:column}.nd-l{display:grid;gap:var(--md-sys-space-12);align-items:baseline;padding:var(--md-sys-space-8) var(--md-sys-space-4);border-top:1px solid var(--borda-sutil);font-size:var(--md-sys-typescale-body-medium-size)}' +
      '.nd-l>*{min-width:0;overflow-wrap:anywhere}.nd-l.nd-cab{border-top:0;padding-top:0;font-size:var(--md-sys-typescale-body-small-size);font-weight:600;color:var(--texto-secundario)}' +
      '[data-nd=itens] .nd-l{grid-template-columns:minmax(0,1fr) 96px 64px 56px 120px 120px}[data-nd=itens][data-nd-tipo=nfse] .nd-l{grid-template-columns:minmax(0,1fr) 120px 56px 120px 120px}' +
      '.nd-n{text-align:right;font-variant-numeric:tabular-nums}.nd-trib{grid-column:1/-1;margin:0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}' +
      '#cr-aba[data-ndc] .nd-l{grid-template-columns:96px minmax(0,1fr) 88px 136px 132px;align-items:center}#cr-aba[data-ndc] .nd-msg{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
      '.nd-selo{display:inline-flex;align-items:center;height:22px;padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-label-small-size);font-weight:700;white-space:nowrap}' +
      '.nd-selo[data-tom=ok]{background:var(--sucesso-bg);color:var(--sucesso-texto)}.nd-selo[data-tom=neutro]{background:var(--fundo-faixa);color:var(--texto-secundario)}' +
      '.nd-selo[data-tom=erro]{background:var(--risco-fundo);color:var(--risco-texto)}.nd-selo[data-tom=espera]{background:var(--atencao-fundo);color:var(--atencao-texto)}' +
      '.nd-ant{color:var(--texto-secundario)}.nd-arq{display:flex;gap:var(--md-sys-space-4)}' +
      '.nd-av{margin:0 0 var(--md-sys-space-16);padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-body-medium-size)}' +
      '.nd-av p{margin:0}.nd-av ul{margin:var(--md-sys-space-8) 0 0;padding-left:var(--md-sys-space-24)}.nd-av[data-tom=risco]{background:var(--risco-fundo)}.nd-risco{color:var(--risco-texto)}' +
      '.nd-cont{display:flex;justify-content:space-between;gap:var(--md-sys-space-12)}.nd-cont[data-erro] .nd-err{color:var(--risco-texto)}.nd-cont:not([data-erro]) .nd-err{display:none}' +
      '.nd-hcab{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);margin-bottom:var(--md-sys-space-8)}.nd-hcab h3{margin:0;font-size:var(--md-sys-typescale-title-small-size)}' +
      '.nd-hcab>span{display:flex;align-items:center;gap:var(--md-sys-space-16);font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}' +
      '.nd-vz{margin:var(--md-sys-space-8) 0;color:var(--texto-secundario)}';
    document.head.appendChild(s); }

  /* ---------- dados de exemplo (coerentes com a nota, a fatura e o cadastro do cliente) ---------- */
  function brl(n) { return 'R$ ' + (+n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function num(s) { return +String(s || '0').replace(/[^\d,-]/g, '').replace(',', '.') || 0; }
  function cel(d, re) { return ((d.cels || []).filter(function (k) { return k && re.test(k.r || ''); })[0] || {}).v || ''; }
  function eNfe(d) { return /^NF-e/.test(String(d.titulo || '')); }
  function data(d) { var v = cel(d, /Emitida|Erro em/); return v ? v + '/' + ANO : ''; }
  function cli(nome) { var T = (D.tabelas && D.tabelas.clientes) || {}, c = null, k; for (k in T) if (T[k] && T[k].nome === nome) c = T[k];
    var C = ((D.comercial && D.comercial.clientes) || []).filter(function (x) { return x.nome === nome; })[0], e = C && C.ab && (C.ab.secoes || []).filter(function (s) { return s[0] === 'Endereço'; })[0];
    var pt = e ? String(e[2]).split(' · ') : [], i = 0; while (i < pt.length && !/,\s*\d/.test(pt[i])) i++;
    return { doc: c ? c.doc : '', tel: c && c.ct ? c.ct[2] : '', end: i < pt.length ? pt.slice(i).join(' · ') : '' }; }
  function desc(d) { var f = cel(d, /^Fatura$/), F = ((D.financeiro && D.financeiro.faturas) || []).filter(function (x) { return x.id === f; })[0];
    var s = F && F.ab && (F.ab.secoes || []).filter(function (x) { return x[0] === 'Descrição'; })[0]; return s ? String(s[2]).replace(/^[A-Z]-\d+ · /, '') : (d.titulo || ''); }

  function par(r, v, cl) { return v ? '<div' + (cl ? ' class="' + cl + '"' : '') + '><dt>' + esc(r) + '</dt><dd>' + esc(v) + '</dd></div>' : ''; }
  function bloco(k, tt, corpo, n, tipo) { return '<section class="det-bl" data-det-bloco="campos" data-nd="' + k + '"' + (tipo ? ' data-nd-tipo="' + tipo + '"' : '') + '><div class="det-blcab"><h3>' + esc(tt) +
    (n ? '<span class="det-n">' + n + '</span>' : '') + '</h3></div>' + corpo + '</section>'; }
  function dl(ps) { return '<dl class="det-dl nd-dl3">' + ps.join('') + '</dl>'; }

  function blocos(d) {
    var c = cli(d.cli), v = num(cel(d, /^Valor$/)), f = d.fiscal || {}, nfe = eNfe(d), item = desc(d), h = '';
    if (nfe) { item = item.replace(/^Venda de /i, ''); item = item.charAt(0).toUpperCase() + item.slice(1); }
    var pessoa = [par(nfe ? 'Nome' : 'Nome ou razão social', d.cli, 'nd-s2'), par('CPF/CNPJ', c.doc), par('Telefone', c.tel), par('Endereço', c.end, 'nd-s2')];
    if (nfe) {
      var ali = parseFloat(String(f.aliquota || '17').replace(',', '.')) || 17, icms = v * ali / 100, pis = v * 0.0065, cof = v * 0.03;
      h += bloco('destinatario', 'Destinatário', dl(pessoa));
      h += bloco('fiscal-dest', 'Dados fiscais do destinatário', dl([par('Contribuinte ICMS', '1 - Não contribuinte'), par('Inscrição estadual', '—'), par('Consumidor final', 'Sim')]));
      h += bloco('operacao', 'Operação e emissão', dl([par('Natureza da operação', 'Venda de mercadoria'), par('Tipo da operação', '1 - Saída'), par('Finalidade', '1 - Normal'),
        par('Indicador de presença', '9 - Operação não presencial, outros', 'nd-s2'), par('Data de emissão', data(d))]));
      h += bloco('itens', 'Itens da nota', '<div class="nd-tab" role="table" aria-label="Itens da nota"><div class="nd-l nd-cab" role="row"><span role="columnheader">Produto</span><span role="columnheader">NCM</span>' +
        '<span role="columnheader">CFOP</span><span role="columnheader" class="nd-n">Qtd.</span><span role="columnheader" class="nd-n">Valor unitário</span><span role="columnheader" class="nd-n">Total</span></div>' +
        '<div class="nd-l" role="row"><span role="cell">' + esc(item) + '</span><span role="cell">8421.39.90</span><span role="cell">5102</span><span role="cell" class="nd-n">1</span><span role="cell" class="nd-n">' + brl(v) + '</span><span role="cell" class="nd-n">' + brl(v) + '</span>' +
        '<p class="nd-trib">ICMS · CST 00 · ' + ali + '% de ' + brl(v) + ' = ' + brl(icms) + ' · PIS · CST 01 · 0,65% = ' + brl(pis) + ' · COFINS · CST 01 · 3% = ' + brl(cof) + ' · Origem 0 - Nacional</p></div></div>', 1, 'nfe');
      h += bloco('pagamentos', 'Pagamentos', dl([par('Forma de pagamento', '15 - Boleto Bancário'), par('Valor', brl(v)), par('Indicador de pagamento', '1 - Pagamento a prazo'),
        par('Parcelas', '001 · vence ' + vence(d) + ' · ' + brl(v), 'nd-s3')]));
      h += bloco('totais', 'Totais', dl([par('Valor dos produtos', brl(v)), par('Frete', brl(0)), par('Seguro', brl(0)), par('Desconto', brl(0)), par('Outras despesas', brl(0)), par('Total da nota', brl(v))]));
    } else {
      var aliS = parseFloat(String(f.aliquota || '5').replace(',', '.')) || 5;
      h += bloco('destinatario', 'Tomador', dl(pessoa.concat([par('Inscrição municipal', '—')])));
      h += bloco('itens', 'Itens da nota', '<div class="nd-tab" role="table" aria-label="Itens da nota"><div class="nd-l nd-cab" role="row"><span role="columnheader">Serviço</span><span role="columnheader">Código do serviço</span>' +
        '<span role="columnheader" class="nd-n">Qtd.</span><span role="columnheader" class="nd-n">Valor unitário</span><span role="columnheader" class="nd-n">Total</span></div>' +
        '<div class="nd-l" role="row"><span role="cell">' + esc(item) + '</span><span role="cell">14.01</span><span role="cell" class="nd-n">1</span><span role="cell" class="nd-n">' + brl(v) + '</span><span role="cell" class="nd-n">' + brl(v) + '</span>' +
        '<p class="nd-trib">ISS · ' + aliS + '% de ' + brl(v) + ' = ' + brl(v * aliS / 100) + ' · ISS retido: ' + esc(f.retido || 'Não') + ' · Exigibilidade: 1 - Exigível</p></div></div>', 1, 'nfse');
      /* 18/12 (D-115, item 5; AT-7014): a nota emitida mostra o texto que saiu nela, uma linha por serviço, sem recalcular (descricaoServicoNfse.js:278-282, :395-410: «Descrição
         enviada na nota»); a nota sem o texto gravado (emitida antes, eNotas, provedor anterior) não mostra. Texto de exemplo: a linha de valores da empresa de exemplo e o serviço */
      if (/^(Enviada|Cancelada)/.test(d.st || '') && !ex('enotas') && !ex('provedor-anterior')) h += bloco('desc-enviada', 'Descrição enviada na nota', '<p class="d">Texto que saiu nesta nota, uma linha por serviço.</p><div class="nd-desc">' +
        ['Vl. Unit.: ' + brl(v) + ' Qtde: 1', item].map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>');
    }
    return h;
  }
  function vence(d) { var p = data(d).split('/'); if (p.length < 3) return '—'; var m = +p[1] + 1, a = +p[2]; if (m > 12) { m = 1; a++; } return p[0] + '/' + (m < 10 ? '0' : '') + m + '/' + a; }

  /* ---------- Atividades: o histórico da nota ---------- */
  function ativ(d) {
    var dt = data(d), st = d.st, L = (ND.ativ[d.id] || []).slice(), org = eNfe(d) ? 'na SEFAZ' : 'na prefeitura';
    if (st === 'Cancelada no órgão' && !L.length) L.push(['Nota cancelada ' + org, dt]);
    if (st === 'Cancelada só no Auvo' && !L.length) L.push(['Nota cancelada só no Auvo', dt + ' · o cancelamento não foi registrado ' + org]);
    if (st === 'Excluída') L.push(['Nota excluída', dt]);
    if (st === 'Erro') L.push(['Transmissão recusada', dt + ' · ' + (eNfe(d) ? 'a SEFAZ' : 'a prefeitura') + ' recusou a nota']);
    if (st === 'Em transmissão' && !ND.tx[d.id]) L.push(['Nota enviada para transmissão', dt]); /* enviada pelo «Salvar e transmitir» do Editar: a linha já está, com a data dela */
    if (/^(Enviada|Cancelada)/.test(st)) { cartas(d).filter(function (c) { return c.n && !c.nova; }).forEach(function (c) { L.push(['Carta de correção nº ' + c.n + ' registrada', c.data]); });
      L.push(['Nota emitida', dt + ' · autorizada ' + org]); }
    L.push(['Nota criada', dt]);
    return L;
  }
  function pintaAtiv(m, d) { [].forEach.call(m.querySelectorAll('section.det-bl[data-det-bloco="atividades"]'), function (s) { var vz = s.querySelector('.det-vz'), L = ativ(d); if (!vz || !L.length) return;
    if (s.querySelector('.det-blcab [data-det-aba]')) L = L.slice(0, 3);
    vz.outerHTML = '<ul class="det-ativ" data-nd-ativ="">' + L.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>'; }); }

  /* ---------- a página ---------- */
  /* D-152 (21/12/2026, achado 6; detalhe-nota-fiscal.feature «Pagamento da fatura lê o estado da fatura»): o «Pagamento da fatura» era um texto guardado em cada nota e mudava
     conforme a nota aberta, para a mesma fatura (F-1170: «Paga» numa, «Sem cobrança» nas outras). Agora ele lê a fatura da nota: «Sem cobrança» na fatura sem cobrança, «Paga»
     com todas as parcelas a receber dela pagas, «A receber» no resto. Igual em todas as notas da fatura, e acompanha o pagamento registrado na sessão */
  function pagFat(d) { var F = ((d.cels || []).filter(function (x) { return x.r === 'Fatura'; })[0] || {}).v, fi = D.financeiro || {}, f = F && (fi.faturas || []).filter(function (x) { return x.id === F; })[0]; if (!f) return d.pag;
    var re = new RegExp('(^|[^\\w-])' + F.replace(/-/g, '\\-') + '(?![\\w-])'), P = (fi.contas || []).filter(function (c) { return c.lado === 'receber' && re.test(JSON.stringify(c)); });
    /* D-152 (complemento, 21/12): o recebimento vem antes do «Sem cobrança» (a F-1176 recebida dizia «Sem cobrança») */
    return P.length && P.every(function (c) { return /^(Paga|Recebida)$/.test(c.st || '') || (c.cels || []).some(function (x) { return /^(Paga em|Recebido em)$/.test(x.r); }); }) ? 'Paga' : f.st === 'Sem cobrança' ? 'Sem cobrança' : 'A receber'; }
  function pagPinta(m, d) { var v = pagFat(d); if (!v) return; d.pag = v; [].forEach.call(m.querySelectorAll('.det-cr, dt'), function (r) { var x = r.nextElementSibling; if (r.textContent.trim() === 'Pagamento da fatura' && x && x.textContent.trim() !== v) x.textContent = v; }); }
  window.MOTOR_EXT.notaDetalhe = function (t, m) {
    var d = t && t.card && t.card.d; if (!d || !m) return; css(); ND.d = d; pagPinta(m, d);
    var sel = m.querySelector('.det-abas [aria-selected="true"]'), aba = sel ? sel.getAttribute('data-det-aba') : 'Resumo';
    if (aba === 'Resumo' && !m.querySelector('[data-nd]')) { var bs = m.querySelectorAll('section.det-bl[data-det-bloco="campos"]'), alvo = null;
      [].forEach.call(bs, function (b) { var h = b.querySelector('h3'); if (h && /^Dados da nota fiscal/.test(h.textContent)) alvo = b; });
      if (alvo) alvo.insertAdjacentHTML('afterend', blocos(d)); }
    pintaAtiv(m, d);
  };

  /* ---------- Carta de correção ---------- */
  function cartas(d) { if (!ND.cartas[d.id]) ND.cartas[d.id] = d.titulo === 'NF-e 2041' ? [{ n: 1, msg: 'Complemento do endereço de entrega: sala 2, e não sala 12.', data: '25/09/' + ANO, sit: 'Vigente' }] : [];
    return ND.cartas[d.id]; }
  function ccFecha() { ['#cr-fundo[data-ndc]', '#cr-aba[data-ndc]', '.ds-dialogo-veu[data-ndc]'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); }
  function ccHist(d) {
    var L = cartas(d), ult = L.filter(function (c) { return c.sit === 'Vigente'; })[0], pend = L.some(function (c) { return c.sit === 'Em processamento' || c.sit === 'Não verificada'; });
    var linhas = L.slice().reverse().map(function (c) { var s = SIT[c.sit] || ['neutro', ''], vig = c === ult;
      return '<div class="nd-l' + (vig || !ult ? '' : ' nd-ant') + '" role="row"><span role="cell"' + (c.n ? '' : ' title="Carta não registrada na SEFAZ."') + '>' + (c.n || '—') + '</span>' +
        '<span role="cell" class="nd-msg"' + (c.msg.length > 110 ? ' title="' + esc(c.msg) + '"' : '') + '>' + esc(c.msg) + '</span><span role="cell">' + esc(c.data) + '</span>' +
        '<span role="cell"><span class="nd-selo" data-tom="' + s[0] + '" title="' + esc(s[1]) + '">' + esc(c.sit) + '</span></span>' +
        '<span role="cell" class="nd-arq">' + (vig ? '<button type="button" class="cr-b2" data-ndc-arq="PDF" title="Baixar o PDF da carta vigente">PDF</button><button type="button" class="cr-b2" data-ndc-arq="XML" title="Baixar o XML da carta vigente">XML</button>' : '') + '</span></div>'; }).join('');
    return '<div class="nd-hcab"><h3>Histórico</h3><span>' + (pend ? '<button type="button" class="cr-link" data-ndc-atualiza="">Atualizar situação</button>' : '') + '<span>Cartas: <b>' + L.length + '</b> de 20</span></span></div>' +
      (ND.consultando ? '<p class="nd-vz">Consultando a situação das cartas...</p>' : L.length ? '<div class="nd-tab" role="table" aria-label="Histórico das cartas de correção"><div class="nd-l nd-cab" role="row"><span role="columnheader">Nº sequência</span>' +
        '<span role="columnheader">Mensagem</span><span role="columnheader">Data</span><span role="columnheader">Situação</span><span role="columnheader"><span class="cr-sr">Arquivos</span></span></div>' + linhas + '</div>' : '<p class="nd-vz">Nenhuma carta de correção transmitida para esta nota.</p>') +
      '<p class="d">PDF e XML ficam disponíveis na carta vigente, que substitui as anteriores.</p>'; /* D-111 (13/12, D88 item 7, MP-30): sai «Mandar a carta ao contador»; a produção não envia a carta (notaFiscalTableControl.js:24-60) */
  }
  function ccAviso(d) { var ult = cartas(d).filter(function (c) { return c.sit === 'Vigente'; })[0];
    return '<p><b>A carta mais recente substitui as anteriores.</b> ' + (ult ? 'Repita nela as correções da carta nº ' + ult.n + '.' : 'Descreva todas as correções na mesma carta.') +
      ' <button type="button" class="cr-link" data-ndc-restr="" aria-expanded="false" aria-controls="nd-restr">O que não pode ser corrigido</button></p>' +
      '<ul id="nd-restr" hidden><li>Valores que definem o imposto: base de cálculo, alíquota, diferença de preço, quantidade e valor da operação.</li><li>Dados cadastrais que mudem o remetente ou o destinatário.</li><li>Data de emissão ou de saída.</li></ul>'; }
  function ccPinta() { var d = ND.cc; if (!d) return; var h = $('#cr-aba[data-ndc] [data-ndc-hist]'), a = $('#cr-aba[data-ndc] [data-ndc-aviso]'); if (h) h.innerHTML = ccHist(d);
    if (a) { var ab = a.querySelector('[data-ndc-restr]'), x = ab && ab.getAttribute('aria-expanded') === 'true'; a.innerHTML = ccAviso(d); if (x) { a.querySelector('[data-ndc-restr]').setAttribute('aria-expanded', 'true'); a.querySelector('#nd-restr').hidden = false; } } }
  function ccAbre(d) {
    css(); ccFecha(); ND.cc = d; ND.consultando = false; var canc = /^Cancelada/.test(d.st), sub = [d.titulo, d.cli, data(d) ? 'Emitida em ' + data(d) : ''].filter(Boolean).join(' · ');
    var h = '<div id="cr-fundo" data-ndc="" data-ndc-fecha=""></div><section id="cr-aba" class="cr" data-ndc="" data-cr="carta-de-correcao" role="dialog" aria-modal="true" aria-label="Carta de correção" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2>Carta de correção</h2><div class="s" title="' + esc(sub) + '">' + esc(sub) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-ndc-fecha="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal"><section class="cr-sec"><div class="nd-av" role="note" data-ndc-aviso="">' + ccAviso(d) + '</div>' +
      (canc ? '' : '<div class="cr-c" data-cr-campo="Descrição da correção"><label for="nd-cc">Descrição da correção</label><textarea id="nd-cc" rows="4" placeholder="Escreva aqui" maxlength="10000" autocomplete="off" aria-describedby="nd-cc-d"></textarea>' +
        '<p class="d nd-cont" id="nd-cc-d" aria-live="polite"><span class="nd-err" data-ndc-err="">A correção precisa ter pelo menos 15 caracteres.</span><span><span data-ndc-n="">0</span> caracteres · mínimo 15</span></p></div>') +
      '</section><section class="cr-sec" data-ndc-hist="">' + ccHist(d) + '</section></div></div>' +
      '<footer class="cr-rod"><button type="button" class="cr-b0" data-ndc-fecha="">Cancelar</button>' + (canc ? '' : '<button type="button" class="cr-b1" data-ndc-ok="">Salvar e transmitir</button>') + '</footer></section>';
    document.body.insertAdjacentHTML('beforeend', h); var f = $('#nd-cc') || $('#cr-aba[data-ndc]'); if (f) f.focus();
  }
  function ccConta(valida) { var t = $('#nd-cc'), n = t ? t.value.trim().length : 0, c = $('#cr-aba[data-ndc] .nd-cont'), e = $('[data-ndc-err]'), q = $('[data-ndc-n]'); if (q) q.textContent = n;
    if (!c) return n; if (valida && (n < 15 || n > 1000)) { e.textContent = n > 1000 ? 'Campo descrição tem um limite máximo de 1000 caracteres.' : 'A correção precisa ter pelo menos 15 caracteres.'; c.setAttribute('data-erro', ''); }
    else if (n >= 15 && n <= 1000) c.removeAttribute('data-erro'); return n; }
  function ccPergunta() { var d = ND.cc, ult = cartas(d).filter(function (c) { return c.sit === 'Vigente'; })[0];
    var tx = ult ? 'Esta carta substitui a carta nº <b>' + ult.n + '</b>, que deixa de valer. Confirme que o texto inclui todas as correções que devem continuar valendo.' : 'Uma próxima carta substituirá esta e precisará repetir as correções descritas aqui.';
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-ndc=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="ndc-tt" aria-describedby="ndc-tx">' +
      '<h2 class="ds-dialogo-tt" id="ndc-tt">Transmitir carta de correção?</h2><p class="ds-dialogo-tx" id="ndc-tx">' + tx + '</p>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-ndc-dl-volta="">Cancelar</button><button type="button" class="cr-b1" data-ndc-dl-ok="">Transmitir</button></footer></section></div>');
    var b = $('[data-ndc-dl-ok]'); if (b) b.focus(); }
  function ccTransmite() { var d = ND.cc, t = $('#nd-cc'), msg = t ? t.value.trim() : ''; var v = $('.ds-dialogo-veu[data-ndc]'); if (v) v.remove(); if (!msg) return;
    A.aviso('Salvando Carta de Correção');
    setTimeout(function () { if (ND.cc !== d) return; cartas(d).push({ n: null, msg: msg, data: HOJE, sit: 'Em processamento', nova: true }); if (t) t.value = ''; ccConta(false); ccPinta();
      (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Carta de correção transmitida', HOJE + ' · aguardando a SEFAZ']); A.aviso('A Carta de correção foi transmitida com sucesso.'); }, 700); }
  function ccAtualiza() { var d = ND.cc; ND.consultando = true; ccPinta();
    setTimeout(function () { ND.consultando = false; var L = cartas(d), mx = L.reduce(function (a, c) { return Math.max(a, c.n || 0); }, 0);
      L.forEach(function (c) { if (c.sit !== 'Em processamento' && c.sit !== 'Não verificada') return;
        if (ex('carta-rejeitada')) { c.sit = 'Rejeitada'; (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Carta de correção rejeitada pela SEFAZ', HOJE]); return; }
        L.forEach(function (o) { if (o.sit === 'Vigente') o.sit = 'Substituída'; }); c.n = ++mx; c.sit = 'Vigente'; reAuto(d, 'cc');
        (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Carta de correção nº ' + c.n + ' registrada', HOJE]); });
      if (ND.cc === d) ccPinta(); }, 700); }

  /* ---------- Cancelar nota (a aba do nfcAbre, com o aviso e o resultado da produção) ---------- */
  function cTipo(d) { if (eNfe(d)) return ex('nfe-no-prazo') ? 'nfePrazo' : 'nfeExpirou'; return ex('provedor-anterior') ? 'legado' : ex('municipio-sem-cancelamento') ? 'municipio' : 'nfse'; }
  function cAba() { var a = $('#cr-aba[data-nfc]'), d = ND.d; if (!a || !d || a.hasAttribute('data-nd-av')) return; css(); a.setAttribute('data-nd-av', ''); var tp = cTipo(d);
    var s = a.querySelector('[data-nfc-sit] b'); if (s && eNfe(d) && d.st === 'Enviada') s.textContent = 'Emitida · autorizada na SEFAZ';
    var md = a.querySelector('#nfc-motivo-d'); if (md) md.textContent = 'Fica só como registro, nas Atividades da nota; ao órgão vai o texto padrão. Use pelo menos 15 caracteres.'; /* D-114 */
    var av = a.querySelector('[data-nfc-aviso]'), h = '<div class="nd-av" role="note" data-nd-cancela="' + tp + '"' + (tp === 'nfeExpirou' ? ' data-tom="risco"' : '') + '><p>' + TX[tp].replace('{data}', esc(data(d))) + '</p></div>';
    if (av) av.outerHTML = h; else { var sec = a.querySelector('.cr-sec'); if (sec) sec.insertAdjacentHTML('beforeend', h); } }
  /* uma pergunta só, como a produção («Atenção!», Sim/Não): o aviso da aba já termina na pergunta e o botão «Cancelar nota» confirma; a pergunta do 11-detalhe
     (o diálogo data-nfc) não aparece e, quando o motivo passa na conferência, o resultado vem direto (retorno da conferência de 10/12, ponto 2) */
  var MOLDE = { 'Cancelada no órgão': { cor: 'cinza', icone: 'fin-cancelada' }, 'Cancelada só no Auvo': { cor: 'amarelo', icone: 'fin-cancelada' } };
  function muda(d, st) { var ns = (D.financeiro && D.financeiro.notas) || [], alvos = [d].concat(ns.filter(function (n) { return n.id === d.id && n !== d; }));
    alvos.forEach(function (n) { n.st = st; n.cor = MOLDE[st].cor; n.icone = MOLDE[st].icone; n.crit = false; n.alertas = st === 'Cancelada só no Auvo' ? ['Cancelada só no Auvo'] : eNfe(n) ? [] : ['Cancelada na prefeitura']; }); }
  function cResultado() { var d = ND.d, m = $('#nfc-motivo'), mot = m ? m.value.trim() : '', tp = cTipo(d), org = eNfe(d) ? 'na SEFAZ' : 'na prefeitura';
    ['#cr-fundo[data-nfc]', '#cr-aba[data-nfc]', '.ds-dialogo-veu[data-nfc]'].forEach(function (s) { var e = $(s); if (e) e.remove(); });
    var fim = function (st, txt) { muda(d, st); if (st === 'Cancelada no órgão') reAuto(d, 'canc'); (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift([st === 'Cancelada no órgão' ? 'Nota cancelada ' + org : 'Nota cancelada só no Auvo', HOJE + (mot ? ' · Motivo: ' + mot : '')]);
      A.redesenha(); A.aviso(txt); };
    if (tp === 'nfse') { A.aviso('Solicitando o cancelamento à prefeitura');
      setTimeout(function () { if (ex('prefeitura-recusa')) fim('Cancelada só no Auvo', 'Essa nota foi cancelada no sistema. No entanto, o cancelamento não foi registrado na prefeitura. Motivo: a prefeitura não confirmou o cancelamento.');
        else fim('Cancelada no órgão', 'Essa nota foi cancelada na prefeitura.'); }, 1500); return; }
    if (tp === 'municipio') { fim('Cancelada só no Auvo', 'Nota cancelada apenas no sistema. Ela continua válida na prefeitura.'); return; }
    fim(tp === 'nfePrazo' ? 'Cancelada no órgão' : 'Cancelada só no Auvo', 'Status alterado com sucesso'); }

  /* ---------- Consultar cancelamento ---------- */
  function consulta(d) { var nfe = eNfe(d); A.aviso(nfe ? 'Consultando cancelamento na SEFAZ' : 'Consultando cancelamento na prefeitura');
    setTimeout(function () { if (ex('consulta-falha')) { A.aviso('Não foi possível consultar o cancelamento ' + (nfe ? 'na SEFAZ' : 'na prefeitura') + '. Tente novamente ou contate o suporte.'); return; }
      if (ex('consulta-confirma') && d.st === 'Cancelada só no Auvo') { muda(d, 'Cancelada no órgão'); reAuto(d, 'canc'); (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Nota cancelada ' + (nfe ? 'na SEFAZ' : 'na prefeitura'), HOJE + ' · confirmado na consulta']); A.redesenha(); }
      A.aviso('Consulta concluída. Veja a situação atualizada na nota.'); }, 1200); }

  /* ---------- (5) «Editar» da nota Envio pendente e Erro (pedido da conferência do LOTE 1, 10/12). Produção: notaFiscalTableControl.js:1037-1038 e :1064-1104 (o item «Editar»
     em Pendente de envio, Erro na transmissão e Excluída, com a permissão de editar); NotaFiscal/Index.cshtml:946-970 (abre a janela da nota com os dados dela; na NF-e de fatura,
     os produtos travados); notaFiscalServico.js:604-615 (na NFS-e de fatura, os serviços travados, com «Não é permitido editar Serviço selecionado via Fatura.»);
     auvo.internal ProdutoNotaFiscalCommandHandler.cs:576-580 (só Pendente, Excluída e Erro se editam; salvar não muda o status). Aqui: a gaveta da Nova nota (de serviço ou
     NF-e) abre preenchida; «Salvar» grava e o status fica; «Salvar e transmitir» grava e manda a nota: ela passa a «Em transmissão». A Excluída se restaura antes (D-44).
     O tomador vem do cadastro do cliente; e-mail e endereço são DADO DE EXEMPLO, fictício: o CEP do Restaurante Maré Alta é de outro município, o motivo da recusa da F-1190 */
  var TOM = { 'Restaurante Maré Alta': { 'E-mail': 'financeiro@marealta.exemplo.com.br', 'Logradouro': 'Rodovia SC-401', 'Número': '300', 'Bairro': 'Saco Grande', 'CEP': '88101-000', 'UF': 'SC', 'Município': 'Florianópolis' },
    'Escritório Nunes Advocacia': { 'E-mail': 'financeiro@nunesadv.exemplo.com.br', 'Logradouro': 'Av. Madre Benvenuta', 'Número': '222', 'Complemento': 'sala 1204', 'Bairro': 'Trindade', 'CEP': '88036-500', 'UF': 'SC', 'Município': 'Florianópolis' },
    'Clínica Vida Sul': { 'E-mail': 'compras@vidasul.exemplo.com.br', 'Logradouro': 'Rua Lauro Linhares', 'Número': '1500', 'Bairro': 'Trindade', 'CEP': '88036-002', 'UF': 'SC', 'Município': 'Florianópolis' } };
  ND.tx = {};
  function edita(d) { var M = window.MOTOR_EXT, nfe = eNfe(d), c = cli(d.cli), f = d.fiscal || {}, v = num(cel(d, /^Valor$/)), dt = data(d).split('/'), L = window.MOTOR_EXT.catItens() /* D-150 */,
      cad = L.filter(function (x) { return nfe ? x.tipo === 'Produto' : x.tipo === 'Serviço' && /^14\.01/.test(x.cf || ''); })[0];
    var val = Object.assign({ 'Cliente': d.cli, 'Data de cadastro': dt.length === 3 ? dt[2] + '-' + dt[1] + '-' + dt[0] : '', 'CPF/CNPJ': c.doc, 'Telefone': c.tel }, TOM[d.cli] || {});
    if (nfe) val['Natureza da operação'] = 'Venda de mercadoria';
    else { val['Natureza da operação'] = 'Prestação de serviço'; val['Alíquota ISS (%)'] = String(f.aliquota || '').replace('%', '').trim().replace(/^(\d+)$/, '$1,00'); val['ISS retido na fonte'] = f.retido || 'Não'; }
    var it = { nome: desc(d), tipo: nfe ? 'Produto' : 'Serviço', q: 1, u: v, ref: cad ? cad.id : undefined, origem: 'nota' };
    var fs = d.faturasDe || [cel(d, /^Fatura$/)].filter(Boolean); /* a nota de duas faturas tem as duas nos vínculos */
    var p = M.criar(nfe ? 'nota-fiscal' : 'nota-de-servico', { editar: { nome: d.titulo, nota: d.id, fatura: fs.join(' · '), st: d.st }, val: val, vinc: fs.length ? fs.map(function (x) { return 'Fatura ' + x; }) : null, contexto: { tit: d.titulo, cli: d.cli, st: d.st, ic: 'financeiro' } });
    if (p && p.then) p.then(function () { var X = M.nfeApi; if (!X || !X.CR.ab) return; X.CR.itens = [it]; if (X.CR.ed) X.CR.ed.rr = 1; X.crDesenha(); if (X.retrato) X.retrato(); X.CR.volta = document.querySelector("[data-det-mais]"); }); /* ao fechar, o foco volta ao Mais opções */ }
  /* o que o «Salvar» do Editar grava (chamado pelo 13b): cliente e valor da nota; com «Salvar e transmitir», o status; as Atividades contam */
  window.MOTOR_EXT.notaEdSalva = function (id, val, itens, tx) { var ns = (D.financeiro && D.financeiro.notas) || [], d = ns.filter(function (n) { return n.id === id; })[0]; if (!d) return;
    var tot = itens.reduce(function (a, x) { var b = (+x.q || 0) * (+x.u || 0); return a + Math.max(0, b - (+x.d || 0)); }, 0), /* 12/12 (volta 42): desconto do item em R$ */ nm = String(val['Cliente'] || '').trim(), era = d.st, dt = data(d);
    ns.filter(function (n) { return n.id === id; }).forEach(function (n) { if (nm) n.cli = nm; (n.cels || []).forEach(function (k) { if (k && k.r === 'Valor') k.v = brl(tot); });
      ((n.ab || {}).curtos || []).forEach(function (k) { if (k[1] === 'Valor') k[0] = brl(tot); });
      var fi = n.fiscal; if (fi && fi.base) { var al = parseFloat(String(fi.aliquota || '0').replace(',', '.')) || 0, im = Math.round(tot * al) / 100; fi.base = brl(tot); fi.valorImposto = brl(im); fi.liquido = brl(fi.retido === 'Sim' ? tot - im : tot); }
      if (tx) { n.st = 'Em transmissão'; n.cor = 'azul'; n.icone = 'fin-aberta'; n.crit = false; n.alertas = []; n.mais = []; /* como a nota em transmissão do exemplo: nada no Mais opções até a resposta */
        var sc = (n.ab || {}).secoes; if (sc && !sc.some(function (x) { return x[0] === 'Transmissão'; })) { var io = sc.map(function (x) { return x[0]; }).indexOf('Onde'); sc.splice(io < 0 ? sc.length : io, 0, ['Transmissão', 'esq', 'A nota foi enviada e espera a resposta ' + (eNfe(n) ? 'da SEFAZ.' : 'da prefeitura.')]); } /* a data do card passa a ser a do envio, como na nota em transmissão do exemplo */
        (n.cels || []).forEach(function (k) { if (k && k.r === 'Erro em') { k.r = 'Emitida em'; k.v = HOJE.slice(0, 5); } }); ((n.ab || {}).curtos || []).forEach(function (k) { if (k[1] === 'Erro em') { k[1] = 'Emitida em'; k[0] = HOJE.slice(0, 5); } }); } });
    var A0 = ND.ativ[id] = ND.ativ[id] || []; if (tx && era === 'Erro') A0.unshift(['Transmissão recusada', dt + ' · ' + (eNfe(d) ? 'a SEFAZ' : 'a prefeitura') + ' recusou a nota']);
    A0.unshift(['Nota editada', HOJE]); if (tx) { ND.tx[id] = 1; A0.unshift(['Nota enviada para transmissão', HOJE]); } A.redesenha(); };

  /* ---------- Reenviar por e-mail (D-115, 16/12/2026; AT-8622, US-04 do AT-8421; produção 3.90.0, Auvo_Suite 4b9e2da21e: notaFiscalTableControl.js:1042-1160 (a janela)
     e :1190-1197 (só nota Emitida do PlugNotas), envioNota.js:35-140 (o bloco «Envios desta nota»); auvo.internal EnvioNotaFiscal.cs:83-93 (o «como» de cada envio)).
     O envio guarda {cob, aut, sis, re, por, dt, para, ent, nao}: com a cobrança, assim que autorizada, automático, reenvio, quem, quando, para quem, entregue, não entregues
     com o motivo. Sem «ent» nem «nao», o envio ainda não tem retorno de entrega e fica sem selo, como a produção. Exemplos: ?exemplo=reenvio-falha, envios-erro */
  function reComo(v) { return v.canc ? 'Aviso de cancelamento enviado' : v.cc ? 'Carta de correção enviada' : v.cob ? 'Enviada com a cobrança' : v.prazo ? 'Enviada sozinha após o prazo' : v.pag ? 'Enviada após o pagamento' : v.aut ? 'Enviada assim que autorizada' : (v.re ? 'Reenviada por ' : 'Enviada por ') + (v.por || 'Você'); }
  function reEnd(v) { return String(v.para || '').split(/\s*[,;]\s*/).filter(Boolean); }
  /* o aviso de cancelamento (US-02: só cancelamento confirmado no órgão e nota já enviada) e a carta de correção (US-03: carta autorizada da NF-e; sem envio, aos e-mails da nota)
     saem sozinhos, para quem já recebeu a nota */
  /* volta 3 da conferência do FIN-4 (17/12; US-02, auvo.internal AoCancelarAvisoCancelamento.cs:62-76 e DestinatariosAvisoCancelamento): quem já recebeu a nota; a nota autorizada antes
     da publicação (no protótipo, a que não tem envio registrado nem a marca «pos») soma os e-mails da nota; a autorizada depois e nunca enviada não gera e-mail. A carta, sem envio, vai aos e-mails da nota */
  function reAuto(d, k) { var L = d.envios || [], ant = []; L.forEach(function (v) { reEnd(v).forEach(function (m) { if (ant.indexOf(m) < 0) ant.push(m); }); });
    if ((k === 'canc' && !d.pos) || (k === 'cc' && !ant.length)) reReg(d, true).forEach(function (m) { if (ant.indexOf(m) < 0) ant.push(m); });
    if (!ant.length) return; var o = { sis: true, dt: reDt(), para: ant.join(', ') }; o[k] = true; (d.envios = L).push(o); }
  function reDt() { var hj = new Date(); return HOJE + ' ' + ('0' + hj.getHours()).slice(-2) + ':' + ('0' + hj.getMinutes()).slice(-2); }
  function reReg(d, soNota) { var X = window.MOTOR_EXT; return X.fneReg ? X.fneReg(d, soNota) : []; }
  /* volta 4 (17/12): a mesma validação da produção (notaFiscalTableControl.js:39-50, emailValidoReenvio e emailsDigitadosReenvio): até 254 caracteres, domínio final com 2 letras ou mais;
     o campo separa só por «;» */
  function reValido(m) { return m.length > 0 && m.length <= 254 && /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(m); }
  function reDig() { return String(($('#nre-em') || {}).value || '').split(';').map(function (x) { return x.trim(); }).filter(Boolean); }
  /* volta 1 (17/12): aviso de e-mail bloqueado entre os digitados, o das janelas de envio da produção (emailBloqueadoAviso.js:1-60; notaFiscalTableControl.js:1027-1046, ligado
     em :1098 e :1100, com 400 ms de espera na digitação). Os já registrados não entram. Com a caixa marcada o aviso não trava o «Reenviar»; desmarcada, trava quando todos os digitados
     estão bloqueados. «Ver em E-mails bloqueados» só para Administrador, Gestor e Financeiro. SIMULADO: a lista é parte do exemplo da tela E-mails bloqueados (sob-demanda/emails-bloqueados.js) */
  var RE_BLQ = { 'financeiro@padaria-aurora.example.com.br': 'Endereço não existe ou recusou a entrega', 'compras@mercado-bomfim.example.com.br': 'Servidor do destinatário bloqueou',
    'rh@hotel-mirante.example.com': 'Destinatário marcou como spam', 'ana.costa@example.com': 'Endereço não existe ou recusou a entrega', 'contas@escola-ipe.example.com': 'Destinatário pediu para não receber' };
  function reBlq() { var av = $('[data-nre-blq]'), ok = $('#cr-aba[data-nre] [data-nre-ok]'); if (!av || !ok) return; var reg = !!($('[data-nre-reg]') || {}).checked, vis = {};
    var em = String(($('#nre-em') || {}).value || '').split(/[;,\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(function (x) { if (!x || x.indexOf('@') < 0 || vis[x]) return false; vis[x] = 1; return true; }),
      bl = em.filter(function (m) { return RE_BLQ[m]; }), todos = bl.length > 0 && bl.length === em.length;
    if (ok.hasAttribute('data-nre-eb')) { ok.disabled = false; ok.removeAttribute('data-nre-eb'); }
    if (!bl.length) { av.innerHTML = ''; av.hidden = true; return; }
    var tt = todos ? (bl.length > 1 ? 'Nenhum destes e-mails pode receber:' : 'Este e-mail não pode receber:') : (bl.length > 1 ? 'Estes e-mails estão bloqueados e não vão receber:' : 'Este e-mail está bloqueado e não vai receber:'),
      G = window.MOTOR_EXT.cfgApi, pv = G && G.papel ? G.papel() !== 'Usuário' : true;
    av.hidden = false; av.setAttribute('data-tom', todos ? 'erro' : 'alerta');
    av.innerHTML = esc(tt) + '<ul>' + bl.map(function (m) { return '<li><b>' + esc(m) + '</b> (' + esc(RE_BLQ[m]) + ')</li>'; }).join('') + '</ul>' + (pv ? '<button type="button" class="nre-blq-ver" data-nre-blq-ver="">Ver em E-mails bloqueados</button>' : '');
    if (todos && !reg) { ok.disabled = true; ok.setAttribute('data-nre-eb', ''); } }
  function reFecha() { ['#cr-fundo[data-nre]', '#cr-aba[data-nre]'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); ND.re = null; }
  function reCss() { if ($('#nre-css')) return; var s = document.createElement('style'); s.id = 'nre-css';
    s.textContent = '#cr-aba[data-nre] .nre-ck{display:flex;align-items:center;gap:var(--md-sys-space-8);margin:var(--md-sys-space-16) 0 var(--md-sys-space-12)}' +
      '#cr-aba[data-nre] .nre-erro{margin:var(--md-sys-space-8) 0 0;color:var(--risco-texto);font-size:var(--md-sys-typescale-body-small-size)}' +
      '.nre-tt{display:flex;align-items:center;gap:var(--md-sys-space-8);margin:0 0 var(--md-sys-space-8);font-size:var(--md-sys-typescale-title-small-size)}' +
      '.nre-n{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-label-small-size);font-weight:700}' +
      '.nre-lista[data-rola]{max-height:calc(4.5 * 72px);overflow:auto}.nre-it{padding:var(--md-sys-space-8) 0;border-top:1px solid var(--borda-sutil)}' +
      '.nre-q{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.nre-it ul{list-style:none;margin:var(--md-sys-space-4) 0 0;padding:0}' +
      '.nre-it li{display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-8);font-size:var(--md-sys-typescale-body-medium-size)}.nre-it li>span:first-child{min-width:0;overflow-wrap:anywhere}' +
      '.nre-mot{flex-basis:100%;font-size:var(--md-sys-typescale-body-small-size);color:var(--risco-texto)}' +
      '#cr-aba[data-nre] .nre-blq{margin:var(--md-sys-space-8) 0 0;padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-faixa);font-size:var(--md-sys-typescale-body-small-size)}' +
      '#cr-aba[data-nre] .nre-blq[data-tom="erro"]{color:var(--risco-texto)}#cr-aba[data-nre] .nre-blq ul{margin:var(--md-sys-space-4) 0;padding-left:var(--md-sys-space-16)}' +
      '#cr-aba[data-nre] .nre-blq-ver{padding:0;border:0;background:none;color:var(--md-sys-color-primary);font:inherit;text-decoration:underline;cursor:pointer}';
    document.head.appendChild(s); }
  function reHist(d) {
    var L = (d.envios || []).slice().reverse();
    if (ex('envios-erro')) return '<h3 class="nre-tt">Envios desta nota</h3><p class="nd-vz" role="alert">Não foi possível carregar os envios.</p>';
    if (!L.length) return '<h3 class="nre-tt">Envios desta nota</h3><p class="nd-vz">Nenhum envio registrado.</p>';
    return '<h3 class="nre-tt">Envios desta nota <span class="nre-n">' + L.length + '</span></h3><div class="nre-lista"' + (L.length >= 5 ? ' data-rola="" tabindex="0"' : '') + ' aria-label="Envios desta nota">' +
      L.map(function (v) { var nao = v.nao || {};
        return '<div class="nre-it"><div class="nre-q">' + esc(v.dt) + ' · ' + esc(reComo(v)) + '</div><ul>' + reEnd(v).map(function (m) {
          var selo = nao[m] ? '<span class="nd-selo" data-tom="erro">Não entregue</span>' : v.ent ? '<span class="nd-selo" data-tom="ok">Entregue</span>' : '';
          return '<li><span title="' + esc(m) + '">' + esc(m) + '</span>' + selo + (nao[m] ? '<span class="nre-mot">' + esc(nao[m]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>'; }
  function reAbre(d) {
    css(); reCss(); reFecha(); ND.re = d; var num = (/(\d+)\s*$/.exec(String(d.titulo || '')) || [])[1], sub = [d.titulo, d.cli].filter(Boolean).join(' · ');
    var tx = num && d.cli ? 'O PDF e o XML da nota nº <b>' + esc(num) + '</b> de <b>' + esc(d.cli) + '</b> serão enviados aos destinatários abaixo.' : 'O PDF e o XML da nota serão enviados aos destinatários abaixo.';
    var h = '<div id="cr-fundo" data-nre="" data-nre-fecha=""></div><section id="cr-aba" class="cr" data-nre="" data-cr="reenviar-nota" role="dialog" aria-modal="true" aria-label="Reenviar nota fiscal por e-mail" data-ds="Aba de ação" tabindex="-1">' +
      '<header class="cr-topo"><div><h2>Reenviar nota fiscal por e-mail</h2><div class="s" title="' + esc(sub) + '">' + esc(sub) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-nre-fecha="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal"><section class="cr-sec"><p>' + tx + '</p>' +
      '<label class="nre-ck"><input type="checkbox" data-nre-reg="" checked> Reenviar para os e-mails já registrados</label>' +
      '<div class="cr-c" data-cr-campo="Enviar também para"><label for="nre-em">Enviar também para</label><input type="text" id="nre-em" placeholder="email@exemplo.com.br" autocomplete="off" aria-describedby="nre-em-d">' +
      '<p class="d" id="nre-em-d">Utilize ponto e vírgula (;) para inserir mais de um e-mail</p><div class="nre-blq" role="alert" data-nre-blq="" hidden></div></div><p class="nre-erro" role="alert" data-nre-erro="" hidden></p></section>' +
      '<section class="cr-sec" data-nre-hist="">' + reHist(d) + '</section></div></div>' +
      '<footer class="cr-rod"><button type="button" class="cr-b0" data-nre-fecha="">Cancelar</button><button type="button" class="cr-b1" data-nre-ok="">Reenviar</button></footer></section>';
    document.body.insertAdjacentHTML('beforeend', h); var f = $('#nre-em'), ck = $('[data-nre-reg]'), esp = null; if (f) { f.focus(); f.addEventListener('input', function () { clearTimeout(esp); esp = setTimeout(reBlq, 400); }); }
    if (ck) ck.addEventListener('change', reBlq); }
  function reErro(t) { var e = $('[data-nre-erro]'); if (!e) return; e.textContent = t || ''; e.hidden = !t; }
  function reEnvia(b) {
    var d = ND.re, reg = !!($('[data-nre-reg]') || {}).checked, dig = reDig();
    if (!reg && !dig.length) { reErro('Informe ao menos um e-mail ou marque o reenvio para os e-mails já registrados.'); return; }
    var inv = dig.filter(function (m) { return !reValido(m); })[0]; if (inv) { reErro('O e-mail "' + inv + '" não é válido.'); return; }
    reErro(''); var cx = [].slice.call(document.querySelectorAll('#cr-aba[data-nre] footer button')); cx.forEach(function (x) { x.disabled = true; }); A.aviso('Enviando e-mail');
    setTimeout(function () { if (ND.re !== d) return; cx.forEach(function (x) { x.disabled = false; });
      if (ex('reenvio-falha')) { reErro('Não foi possível reenviar a nota por e-mail. Tente novamente.'); return; }
      var ant = [], L = d.envios || []; L.forEach(function (v) { reEnd(v).forEach(function (m) { if (ant.indexOf(m) < 0) ant.push(m); }); });
      /* volta 5 (17/12): com a caixa marcada, os e-mails reais (os destinatários da cobrança do documento mais os e-mails da nota, sem repetir), somados a quem já recebeu */
      var para = []; if (reg) reReg(d).forEach(function (m) { if (para.map(function (x) { return x.toLowerCase(); }).indexOf(m.toLowerCase()) < 0) para.push(m); });
      dig.forEach(function (m) { if (para.map(function (x) { return x.toLowerCase(); }).indexOf(m.toLowerCase()) < 0) para.push(m); });
      if (!para.length) { reErro('Informe ao menos um e-mail ou marque o reenvio para os e-mails já registrados.'); return; } var dt = reDt();
      (d.envios = L).push({ re: L.length > 0, por: 'Você', dt: dt, para: para.join(', ') }); d.enviadaAoCliente = HOJE;
      (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift([(L.length > 1 ? 'Nota fiscal reenviada' : 'Nota fiscal enviada') + ' por e-mail para ' + para.join(', '), HOJE + ' · Você']);
      reFecha(); A.aviso('Nota fiscal reenviada por e-mail.'); A.redesenha(); }, 700); }

  /* ---------- Voltar para Enviada (18/12, D-115 item 6; AT-6710, PR 15949; produção 3.90.0, Auvo_Suite 4b9e2da21e: notaFiscalTableControl.js:1223 (o item, só com
     «Pode cancelar Notas Fiscais»), NotaFiscal/Index.cshtml:1224-1330 (a pergunta por órgão, a consulta, os resultados), NotaFiscalController.cs:1741-1749). A «Emitida» da
     produção é a «Enviada» do 2.0: o nome segue o status (D-114, recurso e resultado). Só a nota do PlugNotas consulta o órgão; a do eNotas (?exemplo=enotas) volta direto.
     Exemplos: ?exemplo=volta-confirmada (o órgão já confirmou o cancelamento: a nota não volta), volta-falha (erro), sem-cancelar-nota (sem a permissão: o item não aparece),
     portal-nacional (a NFS-e do Portal Nacional). As Atividades ganham «Nota voltou para Enviada»: é do 2.0 (a produção grava só a linha do histórico de status) */
  /* o órgão do cancelamento (OrgaoCancelamentoNotaFiscal.cs:15-33): a NF-e, a SEFAZ; a NFS-e do PlugNotas pelo Portal Nacional (integração 3), o Portal Nacional; as outras, a
     prefeitura. ?exemplo=portal-nacional faz a NFS-e de exemplo ser do Portal Nacional */
  function vtOrg(d) { return eNfe(d) ? 'na SEFAZ' : ex('portal-nacional') && !ex('enotas') ? 'no Portal Nacional' : 'na prefeitura'; }
  function vtFecha() { var v = $('.ds-dialogo-veu[data-ndv]'); if (v) v.remove(); }
  function vtDlg(tt, tx, bt) { vtFecha(); document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-ndv=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="ndv-tt" aria-describedby="ndv-tx">' +
      '<h2 class="ds-dialogo-tt" id="ndv-tt">' + esc(tt) + '</h2><p class="ds-dialogo-tx" id="ndv-tx">' + esc(tx) + '</p><footer class="ds-dialogo-rod">' + bt + '</footer></section></div>');
    var b = $('.ds-dialogo-veu[data-ndv] .cr-b1'); if (b) b.focus(); }
  function vtAbre(d) { ND.vt = d; vtDlg('Deseja voltar a nota para Enviada?', 'Se o cancelamento estiver confirmado ' + vtOrg(d) + ', a nota não volta. Sem essa confirmação, a nota volta para Enviada.',
      '<button type="button" class="cr-b0" data-ndv-nao="">Não</button><button type="button" class="cr-b1" data-ndv-sim="">Voltar para Enviada</button>'); }
  function vtAviso(tx) { vtDlg('', tx, '<button type="button" class="cr-b1" data-ndv-ok="">OK</button>'); var h = $('#ndv-tt'); if (h) h.remove(); }
  function vtFaz() { var d = ND.vt; vtFecha(); if (!d) return; var pn = !ex('enotas');
    if (pn) A.aviso('Consultando a nota ' + vtOrg(d));
    setTimeout(function () {
      if (ex('volta-falha')) { vtAviso('Não foi possível voltar a nota para Enviada. Tente novamente ou contate o suporte.'); return; }
      if (pn && ex('volta-confirmada')) { muda(d, 'Cancelada no órgão'); reAuto(d, 'canc'); (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Nota cancelada ' + vtOrg(d), HOJE + ' · confirmado na consulta']); A.redesenha();
        vtAviso('Esta nota não pode voltar para Enviada: o cancelamento já foi confirmado ' + vtOrg(d) + '.'); return; }
      var ns = (D.financeiro && D.financeiro.notas) || [];
      [d].concat(ns.filter(function (n) { return n.id === d.id && n !== d; })).forEach(function (n) { n.st = 'Enviada'; n.cor = 'verde'; n.icone = 'fin-enviada'; n.crit = false; n.alertas = [];
        n.mais = ['Baixar PDF e XML'].concat(eNfe(n) ? ['Carta de correção'] : [], ['Cancelar nota']); });
      (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift(['Nota voltou para Enviada', HOJE + ' · Você']); A.redesenha(); A.aviso('Nota voltou para Enviada.'); }, pn ? 1200 : 300); }
  window.addEventListener('click', function (e) { var g = e.target; if (!g || !g.closest || !g.closest('.ds-dialogo-veu[data-ndv]')) return;
    if (g.closest('[data-ndv-sim]')) { e.stopImmediatePropagation(); vtFaz(); } else if (g.closest('[data-ndv-nao],[data-ndv-ok]')) { e.stopImmediatePropagation(); vtFecha(); } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.ds-dialogo-veu[data-ndv]')) { e.stopImmediatePropagation(); vtFecha(); } }, true);

  /* ---------- ações pedidas pelo 08l (⋮ do card e Mais opções da página) ---------- */
  window.MOTOR_EXT.notaAcao = function (rot, d) { ND.d = d; if (rot === 'Carta de correção') ccAbre(d); else if (/^Consultar cancelamento/.test(rot)) consulta(d); else if (rot === 'Editar') edita(d); else if (rot === 'Reenviar por e-mail') reAbre(d); else if (rot === 'Voltar para Enviada') vtAbre(d); };

  window.addEventListener('click', function (e) {
    var g = e.target; if (!g || !g.closest) return;
    if (g.closest('.det-menu [data-det-msg="Cancelar nota"]')) { setTimeout(cAba, 0); return; }
    if (g.closest('#cr-aba[data-nfc] [data-nfc-ok]')) { setTimeout(function () { if ($('.ds-dialogo-veu[data-nfc]') && $('#cr-aba[data-nfc][data-nd-av]')) cResultado(); }, 0); return; }
    if (g.closest('.ds-dialogo-veu[data-nfc] [data-nfc-dl-ok]') && $('#cr-aba[data-nfc][data-nd-av]')) { e.stopImmediatePropagation(); e.preventDefault(); cResultado(); return; }
    if (g.closest('[data-nre]')) { var rb = g.closest('button');
      if (g.closest('[data-nre-fecha]') || (g.id === 'cr-fundo' && g.hasAttribute('data-nre'))) { e.stopImmediatePropagation(); if (!(rb && rb.disabled)) reFecha(); return; }
      if (rb && rb.hasAttribute('data-nre-blq-ver')) { e.stopImmediatePropagation(); var G = window.MOTOR_EXT.cfgApi; reFecha(); if (G && G.abre) G.abre(G.EBQ_TELA); return; }
      if (rb && rb.hasAttribute('data-nre-ok')) { e.stopImmediatePropagation(); if (!rb.disabled) reEnvia(rb); } return; }
    if (!g.closest('[data-ndc]')) return;
    var b = g.closest('button');
    if (g.closest('[data-ndc-fecha]') || (g.id === 'cr-fundo' && g.hasAttribute('data-ndc'))) { e.stopImmediatePropagation(); ccFecha(); ND.cc = null; return; }
    if (!b) return; e.stopImmediatePropagation();
    if (b.hasAttribute('data-ndc-restr')) { var x = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(x)); var l = $('#nd-restr'); if (l) l.hidden = !x; return; }
    if (b.hasAttribute('data-ndc-ok')) { var nn = ccConta(true); if (nn < 15 || nn > 1000) { var t = $('#nd-cc'); if (t) t.focus(); return; } ccPergunta(); return; }
    if (b.hasAttribute('data-ndc-dl-volta')) { var v = $('.ds-dialogo-veu[data-ndc]'); if (v) v.remove(); var o = $('[data-ndc-ok]'); if (o) o.focus(); return; }
    if (b.hasAttribute('data-ndc-dl-ok')) { ccTransmite(); return; }
    if (b.hasAttribute('data-ndc-atualiza')) { ccAtualiza(); return; }
    if (b.hasAttribute('data-ndc-arq')) { var u = cartas(ND.cc).filter(function (c) { return c.sit === 'Vigente'; })[0]; A.aviso('O download do ' + b.getAttribute('data-ndc-arq') + ' da carta de correção nº ' + (u ? u.n : '') + ' começa em instantes.'); return; }
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'nd-cc') ccConta(false); });
  window.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var v = $('.ds-dialogo-veu[data-ndc]'); if (v) { e.stopImmediatePropagation(); v.remove(); var o = $('[data-ndc-ok]'); if (o) o.focus(); return; }
    if ($('#cr-aba[data-ndc]')) { e.stopImmediatePropagation(); ccFecha(); ND.cc = null; return; }
    var rf = $('#cr-aba[data-nre] [data-nre-ok]'); if (rf) { e.stopImmediatePropagation(); if (!rf.disabled) reFecha(); } }, true);
  /* D-146 parte 6 (21/12): as ações da nota que só eram desenho, como a produção (notaFiscalTableControl.js:1196-1250; NotaFiscal/Index.cshtml:1011-1023, :1025-1045,
     :1092-1130 e :1910-1924; notaFiscalServico.js:719-760). «Transmitir» não pergunta: manda, avisa «Nota fiscal em transmissão» e a nota passa a Em transmissão.
     «Excluir» pergunta «Deseja excluir a nota fiscal?» com o aviso do pulo de numeração, Manter e Excluir; «Restaurar» (o «Remover exclusão» de hoje) pergunta «Deseja remover a exclusão
     do lançamento?» e devolve a nota ao status de antes (Envio pendente quando não há registro). Os dois avisam «Status alterado com sucesso». Os downloads do XML do erro e
     do XML e do PDF do cancelamento avisam como os outros downloads do protótipo. */
  var NDP = { antes: {}, d: null, op: '' }, NDP_PE = { st: 'Envio pendente', cor: 'amarelo', icone: 'st-aguardando', alertas: [], mais: ['Corrigir nota', 'Transmitir', 'Excluir'] };
  function ndpPoe(d, m) { var ns = (D.financeiro && D.financeiro.notas) || []; [d].concat(ns.filter(function (n) { return n.id === d.id && n !== d; })).forEach(function (n) {
      n.st = m.st; n.cor = m.cor; n.icone = m.icone; n.crit = false; n.alertas = (m.alertas || []).slice(); n.mais = (m.mais || []).slice(); }); }
  function ndpAtiv(d, t) { (ND.ativ[d.id] = ND.ativ[d.id] || []).unshift([t, HOJE + ' · Você']); }
  function ndpBaixa() { A.aviso('Gerando arquivo para download'); setTimeout(function () { A.aviso('Download Completo'); }, 900); }
  function ndpFaz() { var d = NDP.d, op = NDP.op; vtFecha(); if (!d) return;
    if (op === 'Excluir') { NDP.antes[d.id] = { st: d.st, cor: d.cor, icone: d.icone, alertas: (d.alertas || []).slice(), mais: (d.mais || []).slice() };
      ndpPoe(d, { st: 'Excluída', cor: 'cinza', icone: 'agenda-ind-sem-fatura', mais: ['Restaurar'] }); ndpAtiv(d, 'Nota excluída'); }
    else { ndpPoe(d, NDP.antes[d.id] || NDP_PE); delete NDP.antes[d.id]; ndpAtiv(d, 'Exclusão removida'); }
    A.redesenha(); A.aviso('Status alterado com sucesso'); }
  var ndpAcao0 = window.MOTOR_EXT.notaAcao;
  window.MOTOR_EXT.notaAcao = function (rot, d) { ND.d = d;
    if (rot === 'Transmitir') { ndpPoe(d, { st: 'Em transmissão', cor: 'azul', icone: 'fin-aberta', mais: [] }); ndpAtiv(d, 'Nota enviada para transmissão'); A.redesenha(); A.aviso('Nota fiscal em transmissão'); return; }
    if (rot === 'Excluir' || rot === 'Restaurar') { NDP.d = d; NDP.op = rot;
      vtDlg(rot === 'Excluir' ? 'Deseja excluir a nota fiscal?' : 'Deseja remover a exclusão do lançamento?', rot === 'Excluir' ? 'Atenção, a exclusão de Notas Fiscais que uma vez já foram transmitidas pode ocasionar pulos de numeração, sendo necessário se atentar a inutilização das numerações utilizadas após a exclusão.' : 'A remoção da exclusão mudará o status desse lançamento para o estado que se encontrava anteriormente.',
        '<button type="button" class="cr-b0" data-ndv-nao="">Manter</button><button type="button" class="cr-b1" data-ndp-sim="">' + rot + '</button>'); /* botões da regra (detalhe-nota-fiscal.feature, «Excluir nota… e restaurar»); a produção diz Sim e Não */ var s = $('.ds-dialogo-veu[data-ndv]'); if (s) s.setAttribute('data-ndp', rot); return; }
    if (/^Baixar (XML do erro|XML do cancelamento|PDF do cancelamento)$/.test(rot)) { ndpBaixa(); return; }
    return ndpAcao0(rot, d); };
  window.addEventListener('click', function (e) { var g = e.target; if (g && g.closest && g.closest('.ds-dialogo-veu[data-ndv] [data-ndp-sim]')) { e.stopImmediatePropagation(); ndpFaz(); } }, true);
})();
