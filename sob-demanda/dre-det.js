/* ===== dre-det (sob demanda) ===== O detalhamento dos lançamentos da DRE gerencial (LOTE 5b2a da conferência de tela; D-105, D-106), separado do
   sob-demanda/dre.js para ficar abaixo do teto de 100 KB e 1.000 linhas por arquivo (RG-3; pedido da /discovery em #1211-discovery-4). O código é o mesmo
   que estava lá; muda só a origem das funções comuns, que vêm de MOTOR_EXT.dre.api. O dre.js pede este arquivo assim que carrega, guarda o clique feito antes
   (detFila) e repassa a ele os cliques e as teclas da janela. O relatório de Centros de custo (centros.js) usa daqui os lançamentos e as contas (lancs e
   contaDe), pelo mesmo MOTOR_EXT.dre.api. Produção, Auvo_Suite origin/master: DIX = Areas/Sistema/Views/DreGerencial/Index.cshtml;
   DJS = Scripts/Pages/dre-gerencial/dreGerencial.js. DADO DE EXEMPLO (fictício). Só tela */
(function () {
  var M = window.MOTOR_EXT, X = M && M.dre && M.dre.api; if (!X || M.dreDet) return;
  var A = X.A, P = X.P, esc = X.esc, DRE = X.DRE, filtro = X.filtro, cad = X.cad, para = X.para, tri = X.tri, cor = X.cor, resumo = X.resumo,
    SEM = X.SEM, AUTO = X.AUTO, CEN = X.CEN, CTA = X.CTA, MESES = X.MESES, hash = X.hash, dd = X.dd, isoD = X.isoD, dim = X.dim, iso = X.iso, hoje = X.hoje,
    br = X.br, brl = X.brl, mesV = X.mesV, fatias = X.fatias, soma = X.soma, perN = X.perN, copia2 = X.copia2,
    VERDE = X.VERDE, VERM = X.VERM, CINZA = X.CINZA, S_CEL = X.S_CEL, S_PEQ = X.S_PEQ, S_TH = X.S_TH;
  /* ---------- o detalhamento dos lançamentos (LOTE 5b2a; DIX:570-640, DJS:1689-1995) ----------
     o dado de exemplo: cada linha da DRE vira contas (ou baixas) que somam o valor da célula, com nome, descrição, categoria real, datas e, na conta rateada,
     uma linha por centro com o selo do rateio. A seção é a de onde vêm os lançamentos: o desconto obtido (receita) vem das contas a pagar */
  var SECAO = { jr: 'r', do: 'd', tb: 'r', dc: 'r', ir: 'r', jp: 'd' };
  var CLI = ['Hospital São Lucas', 'Colégio Santa Inês', 'Escritório Nunes Advocacia', 'Condomínio Residencial Parque das Águas Claras Torre B', 'Restaurante Maré Alta', 'Padaria Bom Grão', 'Rede Bom Preço Supermercados (12 lojas)', 'Academia Corpo Forte', 'Clínica Vida Sul'];
  var FORN = { 'Deslocamento': ['Posto Rota 116'], 'Peças': ['Auto Peças Avenida', 'Comercial Frio Peças'], 'Gás refrigerante': ['Refrigás Distribuidora'], 'Aluguel': ['Imobiliária Centro'], 'Telefonia': ['Conecta Telecom'],
    'Terceiros': ['Elétrica Ponto Certo', 'Serralheria Aço Forte'], 'Manutenção de veículos': ['Oficina São Jorge'], def: ['Comercial Frio Peças', 'Posto Rota 116'] };
  var COLAB = ['Paulo Antunes', 'Ana Silveira', 'Lucas Machado', 'Carlos Mendes', 'Rafael Souza', 'Bruno Rocha'];
  var DESC = { 'Manutenção preventiva': 'Manutenção preventiva mensal', 'Contrato de manutenção': 'Contrato de manutenção · parcela', 'Receita de serviços': 'Serviço avulso', 'Venda de peças': 'Venda de peças na OS',
    'Contratos': 'Contrato de PMOC · parcela', 'Serviços': 'Higienização de splits', 'Deslocamento': 'Combustível da frota', 'Alimentação da equipe': 'Refeição da equipe em campo', 'Peças': 'Compressor e válvulas',
    'Gás refrigerante': 'Gás R-410A', 'Despesa da equipe': 'Reembolso de despesas da equipe', 'Aluguel': 'Aluguel da sede', 'Telefonia': 'Plano de telefonia móvel', 'Terceiros': 'Serviço terceirizado de elétrica',
    'Manutenção de veículos': 'Revisão do veículo da frota' };
  var DET = null;
  /* as sementes de uma linha: a principal sem subcategorias, a subcategoria, «Sem categoria detalhada» (*), «Sem categoria» (mae vazia) ou a linha automática */
  function sementes(lado, mae, filha) { var au = AUTO.filter(function (a) { return a.l === lado && a.nome === mae; }); if (au.length) return au;
    return SEM.filter(function (x) { return x.l === lado && (mae ? x.p === mae && (filha === '*' ? !x.f : filha ? x.f === filha : true) : !x.p); }); }
  function nomeDe(x, sec, i) { var h = hash((x.hk || x.p || x.k || 'sem') + (x.f || '') + i);
    if (sec === 'r') return [CLI[h % CLI.length], 'Cliente'];
    if (!x.p && !x.k) return ['—', ''];
    if (x.p === 'Despesa da equipe' || x.f === 'Alimentação da equipe') return [COLAB[h % COLAB.length], 'Colaborador'];
    var L = FORN[x.f || x.p] || FORN.def; return [L[h % L.length], 'Fornecedor']; }
  function catDe(x) { return x.f || x.p || ''; }
  function catRem(x) { if (!x.p) return false; var cats = cad().cats, tipo = x.l === 'r' ? 'receita' : 'despesa', cp = cats.filter(function (c) { return c.nivel === 0 && c.tipo === tipo && c.nome === x.p; })[0];
    return !cp || (!!x.f && !cats.some(function (c) { return c.tipo === tipo && c.nivel > 0 && c.raiz === x.p && c.nome === x.f; })); }
  function pctR(p) { return String(Math.round(p * 10000) / 10000).replace('.', ','); }
  function soma1(iso1, n) { var a = dd(iso1); return isoD(new Date(a.getFullYear(), a.getMonth(), a.getDate() + n)); }
  /* os lançamentos de uma célula: N contas (o mesmo número da contagem do aviso), cada uma num mês do período pelo peso do valor, com o total exato da célula */
  function lancs(lado, mae, filha, F) {
    var L = [], C = cad(), hj = hoje(), cen = F.centro, baixa = F.lado === 'real' || (F.regime === 'caixa' && F.lado !== 'prev');
    sementes(lado, mae, filha).forEach(function (x) {
      var so = soma(x, F), T = so.v, N = so.n; if (!T || !N) return;
      var sec = x.k ? SECAO[x.k] : x.l, rat = x.c === 'rateio', parts = rat ? Object.keys(CEN.rateio).filter(function (n) { return !cen || n === cen; }) : null;
      var host = x.k ? SEM.filter(function (y) { return y.l === sec && y.p && !y.ate; }) : null;
      var Ms = fatias(F.de, F.ate).map(function (m) { var v = mesV(x, m.y, m.m, F) * m.f; return { y: m.y, m: m.m, v: v > 0 ? v : 0 }; }).filter(function (m) { return m.v > 0; }), tot = Ms.reduce(function (a, m) { return a + m.v; }, 0);
      var ws = [], sw = 0; for (var i = 0; i < N; i++) { var w = 0.5 + (hash('w' + (x.hk || x.p || x.k || 'sem') + (x.f || '') + i + F.de) % 1000) / 1000; ws.push(w); sw += w; }
      var ac = 0, base = [];
      for (i = 0; i < N; i++) {
        var q = (i + 0.5) / N * tot, cum = 0, M = Ms[Ms.length - 1]; for (var j = 0; j < Ms.length; j++) { cum += Ms[j].v; if (q <= cum) { M = Ms[j]; break; } }
        var m0 = iso(M.y, M.m, 1), m1 = iso(M.y, M.m, dim(M.y, M.m)), d0 = F.de > m0 ? F.de : m0, d1 = F.ate < m1 ? F.ate : m1; if ((baixa || !x.rec) && d1 > hj) d1 = hj < d0 ? d0 : hj;
        var span = Math.max(1, Math.round((dd(d1) - dd(d0)) / 864e5) + 1), h = hash('d' + (x.hk || x.p || x.k || 'sem') + (x.f || '') + i + M.y + M.m), g = soma1(d0, h % span);
        var data = g, venc = baixa ? soma1(g, -(h % 8)) : soma1(g, 10 + h % 20); if (F.regime === 'caixa' && F.lado === 'prev') { venc = g; data = soma1(g, -(10 + h % 20)); }
        var v = i === N - 1 ? Math.round((T - ac) * 100) / 100 : Math.round(T * ws[i] / sw * 100) / 100; ac += v;
        var hs = host ? host[h % host.length] : x, en = nomeDe(hs, sec, i), mes = MESES[+data.slice(5, 7) - 1];
        var desc = (DESC[hs.f || hs.p] || (sec === 'r' ? 'Recebimento avulso' : 'Pagamento avulso')) + (hs.rec && hs.n === 1 ? ' · ' + mes : ' · NF ' + (1000 + hash('nf' + (x.hk || x.p || x.k || 'sem') + (x.f || '') + i + data) % 9000));
        base.push({ chave: (x.hk || x.p || x.k || 'sem') + '|' + (x.f || '') + '|' + i + '|' + data, sec: sec, nome: en[0], tipo: en[1], desc: desc, cat: catDe(hs), rem: catRem(hs), hs: hs, data: data, venc: venc, v: v, baixa: baixa, enc: !!x.k, cs: x }); }
      if (!rat) { L.push.apply(L, base); return; }
      /* a conta rateada: uma linha por centro, com a fatia e o selo «Rateio · <centro> · X% de R$ Y» (DRQ:238-239 e :264-284) */
      base.forEach(function (b) { var tt = cen ? b.v / CEN.rateio[cen] : b.v; parts.forEach(function (n, k) { var p = CEN.rateio[n], r = {}; for (var z in b) r[z] = b[z];
        r.v = cen ? b.v : (k === parts.length - 1 ? Math.round((b.v - parts.slice(0, -1).reduce(function (a, o) { return a + Math.round(b.v * CEN.rateio[o] * 100) / 100; }, 0)) * 100) / 100 : Math.round(b.v * p * 100) / 100);
        r.rat = { pct: p * 100, orig: Math.round(tt * 100) / 100, centro: cen ? '' : n }; L.push(r); }); });
    });
    return L.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; }); }
  /* a coluna da célula: o filtro, o período e o sufixo do título */
  function colDe(col) { var F = filtro(), reg = F.regime === 'caixa' ? 'Caixa' : 'Competência';
    if (DRE.ap.comp === 'on') { var Ps = [1, 2, 3].map(function (n) { return perN(n, DRE.ap); }).filter(function (p) { return p && p.de; }), iv = Ps[col] || Ps[0];
      return { F: { de: iv.de, ate: iv.ate, regime: F.regime, conta: F.conta, centro: F.centro }, iv: iv, suf: ' — ' + resumo(iv) }; }
    if (DRE.ap.comp === 'prevreal') return { F: copia2(F, { lado: col ? 'real' : 'prev' }), iv: DRE.per, suf: ' — ' + (col ? 'Realizado' : 'Previsto') + ' (' + reg + ')' };
    return { F: F, iv: DRE.per, suf: '' }; }
  var S_Q = 'display:flex;flex-direction:column;gap:var(--md-sys-space-4);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);min-width:0';
  var S_QR = 'font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)';
  var S_QV = 'font-size:var(--md-sys-typescale-title-medium-size);font-weight:600';
  var S_CORTE = 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
  function detAbre(v, pag) { var p = v.split('|'), lado = p[0], mae = p[1], filha = p[2], col = +p[3] || 0, K = colDe(col), nome = filha === '*' ? 'Sem categoria detalhada' : filha || mae || 'Sem categoria';
    detFecha(true); DET = { v: v, lado: lado, nome: nome, K: K, pag: pag || 0, L: null, sec: lado, foco: document.activeElement };
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-dre-det=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="dre-det-tt" data-ds="Diálogo" style="width:calc(var(--md-sys-space-24) * 40);max-height:calc(100vh - var(--md-sys-space-32) * 2);overflow:auto"></section></div>');
    detDesenha(); var x = document.querySelector('[data-dre-det] [data-dre-dx]'); if (x) x.focus();
    clearTimeout(DET.t); DET.t = setTimeout(function () { if (!DET) return; DET.L = lancs(lado, mae, filha, K.F); var d0 = DET.L[0]; if (d0) DET.sec = d0.sec; else { var au = AUTO.filter(function (a) { return a.l === lado && a.nome === mae; })[0]; if (au) DET.sec = SECAO[au.k]; }
      DET.pag = Math.min(DET.pag, Math.max(0, Math.ceil(DET.L.length / 7) - 1)); detDesenha(); }, 350); }
  function detFecha(sem) { var v = document.querySelector('.ds-dialogo-veu[data-dre-det]'); if (v) v.remove(); var d = DET; if (d) clearTimeout(d.t); DET = null;
    if (!sem && d) { var b = document.querySelector('#conteudo [data-dre-v="' + CSS.escape(d.v) + '"]') || (d.foco && d.foco.isConnected ? d.foco : null); if (b) b.focus(); } }
  function detDesenha() { var sec = document.querySelector('[data-dre-det] .ds-dialogo'); if (!sec || !DET) return;
    var L = DET.L, rc = DET.lado === 'r', reg = DET.K.F.regime === 'caixa' ? 'Caixa' : 'Competência', baixa = DET.K.F.lado === 'real' || (DET.K.F.regime === 'caixa' && DET.K.F.lado !== 'prev');
    var dth = baixa ? (DET.sec === 'r' ? 'Data de recebimento' : 'Data de pagamento') : 'Data', tot = L ? Math.round(L.reduce(function (a, x) { return a + x.v; }, 0) * 100) / 100 : null;
    var nContas = L ? L.filter(function (x, i) { return !x.rat || L.findIndex(function (y) { return y.chave === x.chave; }) === i; }).length : 0;
    var selo = '<span style="padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">' + (rc ? 'Receita' : 'Despesa') + '</span>';
    var h = '<h2 class="ds-dialogo-tt" id="dre-det-tt">' + esc(DET.nome + DET.K.suf) + '</h2>' +
      '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8)"><b>' + esc(DET.nome) + '</b>' + selo + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-12)">' +
        '<div style="' + S_Q + '"><span style="' + S_QR + '">Lançamentos</span><span style="' + S_QV + '">' + (L ? L.length + (L.length !== nContas ? ' <small style="font-size:var(--md-sys-typescale-body-small-size);font-weight:400;color:var(--texto-secundario)">de ' + nContas + (nContas === 1 ? ' conta' : ' contas') + '</small>' + tri('Contas rateadas', 'As contas rateadas aparecem uma vez por centro.') : '') : '—') + '</span></div>' +
        '<div style="' + S_Q + '"><span style="' + S_QR + '">Total</span><span style="' + S_QV + (L ? ';color:' + (rc ? VERDE : VERM) : '') + '">' + (L ? brl(tot) : '—') + '</span></div>' +
        '<div style="' + S_Q + '"><span style="' + S_QR + '">Período</span><span style="' + S_QV + '">' + esc(resumo(DET.K.iv)) + '</span><span style="' + S_QR + '">Regime de ' + reg + '</span></div></div>';
    var th = function (x, al) { return '<th scope="col" style="' + S_TH + 'text-align:' + (al || 'left') + '">' + x + '</th>'; };
    h += '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:20%"><col><col style="width:18%"><col style="width:14%"><col style="width:12%"><col style="width:13%"></colgroup><thead><tr>' + th('Nome') + th('Descrição') + th('Categoria') + th(dth) + th('Vencimento') + th('Valor', 'right') + '</tr></thead><tbody>';
    if (!L) h += '<tr><td colspan="6" role="status" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Carregando lançamentos...</td></tr>';
    else if (!L.length) h += '<tr><td colspan="6" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Sem lançamentos no período e nos filtros selecionados.</td></tr>';
    else L.slice(DET.pag * 7, DET.pag * 7 + 7).forEach(function (x, j) { var i = DET.pag * 7 + j;
      var rat = x.rat ? '<span title="' + esc((x.sec === 'r' ? 'Receita' : 'Despesa') + ' compartilhada: exibição restrita à fatia proporcional alocada para ' + (x.rat.centro ? 'o centro de custo ' + x.rat.centro : 'este centro de custo') + ', calculada a partir de um lançamento principal de valor global superior.') + '" style="display:inline-block;margin-top:var(--md-sys-space-4);padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600;max-width:100%">Rateio · ' + (x.rat.centro ? esc(x.rat.centro) + ' · ' : '') + pctR(x.rat.pct) + '% de ' + brl(x.rat.orig) + '</span>' : '';
      h += '<tr data-dre-lc="' + i + '" tabindex="0" title="Abrir a conta" style="cursor:pointer"><td style="' + S_CEL + '"><span data-dre-corte="" style="' + S_CORTE + '">' + esc(x.nome) + '</span>' + (x.tipo ? '<small style="' + S_PEQ + '">' + x.tipo + '</small>' : '') + '</td>' +
        '<td style="' + S_CEL + '"><span data-dre-corte="" style="' + S_CORTE + '">' + esc(x.desc) + '</span>' + rat + '</td><td style="' + S_CEL + '"><span data-dre-corte="" style="' + S_CORTE + '">' + (x.cat ? esc(x.cat) + (x.rem ? ' <span style="padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">removida</span>' : '') : 'Sem categoria') + '</span></td>' +
        '<td style="' + S_CEL + 'white-space:nowrap">' + br(x.data) + '</td><td style="' + S_CEL + 'white-space:nowrap">' + br(x.venc) + '</td><td style="' + S_CEL + 'text-align:right;white-space:nowrap">' + brl(x.v) + '</td></tr>'; });
    h += '</tbody></table></div>';
    if (L) { var np = Math.max(1, Math.ceil(L.length / 7)), a = L.length ? DET.pag * 7 + 1 : 0, b = Math.min(L.length, DET.pag * 7 + 7), /* o vazio diz «Mostrando 0 até 0 de 0 lançamentos» (infoEmpty, DJS:1845) */ pb = function (k, rot, off) { return '<button type="button" class="cr-b0" data-dre-pg="' + k + '"' + (off ? ' disabled aria-disabled="true" style="cursor:default;opacity:var(--md-sys-state-disabled-content-opacity)"' : '') + '>' + rot + '</button>'; };
      h += '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8)"><span role="status" style="' + S_QR + '">Mostrando ' + a + ' até ' + b + ' de ' + L.length + ' lançamentos</span><span style="display:inline-flex;gap:var(--md-sys-space-4)">' +
        pb('primeiro', 'Primeiro', !DET.pag) + pb('anterior', 'Anterior', !DET.pag) + pb('proximo', 'Próximo', DET.pag >= np - 1) + pb('ultimo', 'Último', DET.pag >= np - 1) + '</span></div>'; }
    h += '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-dre-dx="">Fechar</button>' + (L && L.length ? '<button type="button" class="cr-b1" data-dre-todas="">Ver todas em ' + (DET.sec === 'r' ? 'Contas a Receber' : 'Contas a Pagar') + '</button>' : '') + '</footer>';
    var foco = document.activeElement, fk = foco && sec.contains(foco) ? (foco.getAttribute('data-dre-pg') ? '[data-dre-pg="' + foco.getAttribute('data-dre-pg') + '"]' : foco.hasAttribute('data-dre-dx') ? '[data-dre-dx]' : '') : '';
    sec.innerHTML = h; [].forEach.call(sec.querySelectorAll('[data-dre-corte]'), function (c) { if (c.scrollWidth > c.clientWidth) c.title = c.textContent; });
    if (fk) { var nf2 = sec.querySelector(fk); if (nf2 && !nf2.disabled) nf2.focus(); else { var dx = sec.querySelector('[data-dre-dx]'); if (dx) dx.focus(); } } }
  function detPag(k) { if (!DET || !DET.L) return; var np = Math.ceil(DET.L.length / 7); DET.pag = k === 'primeiro' ? 0 : k === 'anterior' ? Math.max(0, DET.pag - 1) : k === 'proximo' ? Math.min(np - 1, DET.pag + 1) : np - 1; detDesenha(); }
  /* abrir a conta (DJS:1962-1995): a página da própria conta, com o Mais opções padrão da conta (a tabela de menus, 01-nucleo.js MENU_MAIRA); o «← Voltar» refaz a DRE com os mesmos filtros e reabre o detalhamento na mesma linha */
  /* abrir a conta (DJS:1962-1995): a página da própria conta, como as contas de exemplo do Fluxo de caixa (Cadastro da conta, Situação e números, Contato). O Mais opções é o de toda conta a receber ou a pagar (a tabela de menus do núcleo; 10/12, volta da conferência: «sem Excluir» era erro do texto).
     O «← Voltar» refaz a DRE com os mesmos filtros e reabre o detalhamento na mesma página da lista */
  function pond(mp, h) { var ks = Object.keys(mp || {}), t = 0, q = (h % 1000) / 1000; for (var i = 0; i < ks.length; i++) { t += mp[ks[i]]; if (q < t) return ks[i]; } return ''; }
  function slug(x) { return x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-'); }
  function folhas(L, cols, w, dy) { var F = []; L.forEach(function (x, i) { var l = 17 + (i % cols) * (w + 24), y = Math.floor(i / cols) * dy; F.push({ x: x[0], k: 'r', l: l, w: w, y: y, fw: 0 }, { x: String(x[1] == null || x[1] === '' ? '—' : x[1]), k: 'v', l: l, w: w, y: y + 16, fw: 0 }); }); return F; }
  var ENC = { jr: 'Juros e multa', jp: 'Juros e multa', do: 'Desconto', dc: 'Desconto', tb: 'Taxa bancária', ir: 'Imposto retido (ISS)' };
  function contaDe(x, F) { var D = A.D(), Ls = (D.financeiro || {}).contas; if (!Ls) return null;
    var id = 'cxd' + hash(x.chave + x.sec), c = Ls.filter(function (y) { return y.id === id; })[0], r = x.sec === 'r', hj = hoje(), h = hash(id);
    var pago = x.baixa || (x.venc <= hj && h % 100 < 85), nd = Math.round((dd(hj) - dd(x.venc)) / 864e5), venc = !pago && nd > 0, breve = !pago && !venc && !r && -nd <= 3;
    var st = pago ? (r ? 'Paga' : 'Em dia') : venc ? 'Vencida' : breve ? 'Em breve' : 'Em dia', cor = venc ? 'vermelho' : breve ? 'amarelo' : 'verde', ic = venc ? 'fin-alerta' : breve ? 'st-aguardando' : 'st-concluida';
    var obj = r ? (x.hs.rec ? 'Parcela a receber' : 'Serviço a receber') : (x.hs.rec ? 'Conta fixa a pagar' : 'Compra a pagar');
    var dPag = x.baixa ? x.data : x.venc, cel = pago ? ['Paga em', br(dPag).slice(0, 5)] : venc ? ['Venceu há', nd + (nd === 1 ? ' dia' : ' dias')] : -nd <= 7 ? ['Vence em', -nd === 0 ? 'hoje' : (-nd) + (nd === -1 ? ' dia' : ' dias')] : ['Vence em', br(x.venc).slice(0, 5)];
    var enc = x.enc ? x.v : 0, val = x.rat ? x.rat.orig : x.enc ? Math.round(x.v * (8 + h % 12) * 100) / 100 : x.v, cli = x.nome === '—' ? '' : x.nome, pre = x.cat ? x.cat + ' · ' : '';
    var cen = x.rat ? 'Rateado: ' + Object.keys(CEN.rateio).map(function (n) { return n + ' ' + pctR(CEN.rateio[n] * 100) + '%'; }).join(' · ') : F.semCentro ? '—' : F.centro || pond(CEN[x.hs.c], h) || '—'; /* F.semCentro: a linha «Sem centro de custo» do relatório de Centros (5c3) */
    var cta = F.conta || pond(CTA[x.hs.cta || 'def'], h >> 3) || 'Banco do Brasil · 12345-6', forma = ['Pix', 'Boleto', 'Transferência'][h % 3], comp = x.data.slice(5, 7) + '/' + x.data.slice(0, 4);
    if (!c) { c = { obj: obj, st: st, cor: cor, icone: ic, crit: false, titulo: x.desc, pre: pre, cli: cli, link: true, cels: [{ v: cel[1], r: cel[0], w: 96, tipo: 'data' }, { v: brl(val), r: 'Valor', w: 96, tipo: 'moeda' }], alertas: [],
        mais: pago ? ['Editar', 'Adicionar lembrete'] : [r ? 'Registrar pagamento' : 'Pagar', 'Editar', 'Adicionar lembrete'], id: id, codigo: String((r ? 2400 : 3400) + h % 500), cob: 0, competencia: comp, lado: r ? 'receber' : 'pagar',
        ab: { curtos: [[cel[1], cel[0]], [brl(val), 'Valor']], secoes: [['Descrição', 'esq', x.desc], ['Onde', 'dir', obj + (cli ? ' · ' + cli : '')]] }, objAttr: r ? 'A receber' : 'A pagar', exemplo: true, dre: true };
      if (x.rat) c.rateio = Object.keys(CEN.rateio).map(function (n) { return { c: n, p: CEN.rateio[n] * 100 }; });
      Ls.push(c); }
    var quem = r ? 'Cliente' : x.tipo === 'Colaborador' ? 'Colaborador' : 'Fornecedor';
    var sit = pago ? [[r ? 'Recebido em' : 'Pago em', br(dPag)], [r ? 'Valor recebido' : 'Valor pago', brl(val)], ['Forma de pagamento', forma], ['Conta bancária', cta], ['Competência', comp]] : [['Conta bancária', cta], ['Competência', comp], ['Forma de pagamento', forma]];
    if (enc) sit.push([ENC[x.cs.k], brl(enc) + (x.cs.k === 'do' || x.cs.k === 'dc' ? ' a menos' : x.cs.k === 'tb' || x.cs.k === 'ir' ? ' descontado' : ' a mais')]); else sit.push(['Acréscimo e desconto', 'Sem acréscimo']);
    var pg = { alerta: [], nome: (r ? 'A receber ' : 'A pagar ') + x.desc, cartao: { letra: null, objeto: obj, status: st, alertas: [], titulo: x.desc, sub: pre + cli, celulas: [[cel[1], cel[0]], [brl(val), 'Valor']] },
      abas: [['Resumo', ''], ['Anexos', ''], ['Atividades', '']], mais: c.mais,
      blocos: [{ lado: 'principal', t: 'Vínculos', n: '0', acoes: [{ x: 'Vincular', k: 'b' }], folhas: [{ x: 'Nenhum item.', k: 'v', l: 17, w: 919, y: 0, fw: 0 }] },
        { lado: 'principal', t: 'Cadastro da conta', n: '', acoes: [], folhas: folhas([[quem, cli], ['Tipo', x.hs.rec ? 'Recorrente' : 'Avulsa'], ['Descrição', x.desc], ['Valor', brl(val)], ['Vencimento', br(x.venc)], ['Categoria', x.cat || 'Sem categoria'], ['Centro de custo', cen], ['Repete', x.hs.rec ? 'Todo mês' : 'Não repete']], 4, 212, 48).concat([{ x: 'Observação', k: 'r', l: 17, w: 919, y: 96, fw: 0 }, { x: '—', k: 'v', l: 17, w: 919, y: 112, fw: 0 }]) },
        { lado: 'apoio', t: 'Situação e números', n: '', acoes: [], folhas: folhas(sit, 1, 286, 46) },
        { lado: 'apoio', t: 'Contato', n: '', acoes: [], folhas: [{ x: quem, k: 'r', l: 17, w: 286, y: 0, fw: 0 }, { x: (cli || '—') + ' · —', k: 'v', l: 17, w: 286, y: 16, fw: 0 }] },
        { lado: 'apoio', t: 'Últimas atividades', n: '', acoes: [{ x: 'Ver todas as atividades', k: 'a' }], folhas: [{ x: pago ? (r ? 'Pagamento registrado · ' : 'Conta paga · ') + br(dPag) : 'Conta criada · ' + br(x.data < hj ? x.data : hj), k: 'v', l: 17, w: 286, y: 0, fw: 0 }] }] };
    var dt = D.detalhe = D.detalhe || {}, PG = dt.paginas = dt.paginas || {}, o = obj + '|' + st + '|' + x.desc; PG[o + '|' + pre + cli] = pg; PG[o + '|' + cli] = pg; PG[o] = pg; /* a página desta conta: a última aberta vale para o mesmo título */
    return c; }
  function detConta(i) { if (!DET || !DET.L || !DET.L[i]) return; var c = contaDe(DET.L[i], DET.K.F); if (!c) return;
    DRE.volta = { v: DET.v, pag: DET.pag }; detFecha(true);
    location.hash = '#detalhe/' + slug(c.obj) + '/' + c.id; }
  /* «Ver todas» (DJS:1886-1908): Contas a receber ou a pagar (o Fluxo de caixa do 2.0) só com as contas da linha, pelo recorte do núcleo (?so=), com o chip
     «Da DRE gerencial: <linha> · <período>» e o × que tira o recorte. O período, o regime, a conta bancária, o centro e a categoria já vêm nas contas escolhidas */
  function detTodas() { if (!DET || !DET.L || !DET.L.length) return; var ks = [], sc = DET.sec, F = DET.K.F;
    DET.L.forEach(function (x) { var c = contaDe(x, F); if (c && ks.indexOf('conta:' + c.id) < 0) ks.push('conta:' + c.id); });
    var rot = DET.nome + ' · ' + resumo(DET.K.iv) + (F.lado ? ' · ' + (F.lado === 'prev' ? 'Previsto' : 'Realizado') : '');
    detFecha(true); location.hash = '#fluxo-de-caixa?ind=' + (sc === 'r' ? 'a-receber' : 'a-pagar') + '&so=' + encodeURIComponent(ks.join(',')) + '&rot=' + encodeURIComponent(rot) + '&de=dre-gerencial'; }
  function detEv(e, t) { var b;
    if (e.type === 'keydown') { if (e.key === 'Escape') { para(e); detFecha(); } else if (e.key === 'Enter' && (b = t.closest('tr[data-dre-lc]'))) { para(e); detConta(+b.getAttribute('data-dre-lc')); } return; }
    if (e.type !== 'click') return;
    if ((b = t.closest('.ds-trico-bt'))) { para(e); P.dica(b); var tp = document.getElementById('ds-trico'), vu = b.closest('.ds-dialogo-veu'); if (tp && vu) tp.style.zIndex = String((+getComputedStyle(vu).zIndex || 0) + 1); return; } /* a dica do núcleo vai para o body: fica acima do véu */
    P.dica(null);
    if (!t.closest('.ds-dialogo') || t.closest('[data-dre-dx]')) { para(e); detFecha(); return; }
    if ((b = t.closest('[data-dre-pg]'))) { para(e); detPag(b.getAttribute('data-dre-pg')); return; }
    if (t.closest('[data-dre-todas]')) { para(e); detTodas(); return; }
    if ((b = t.closest('tr[data-dre-lc]'))) { para(e); detConta(+b.getAttribute('data-dre-lc')); return; }
    e.stopImmediatePropagation(); }
  M.dreDet = { pinta: function () {}, abre: detAbre, ev: detEv, aberto: function () { return !!DET; }, lancs: lancs, contaDe: contaDe };
  var q = X.detFila(); if (q) detAbre(q[0], q[1]); /* o clique feito antes de este arquivo chegar */
})();
