/* ===== notas-lista (sob demanda) ===== Notas fiscais › Emitidas: o que a lista da produção tem além dos cards (LOTE 1, grupo 4 da paridade; PM do Financeiro, 10/12/2026;
   D-105 item 2: carregado só quando a lista abre, pelo 08l, para o primeiro carregamento ficar no teto de 4,9 MB). Regra: regras/notas-fiscais.feature.
   (1) Mais opções › «Exportar XML»: com notas marcadas na Ação em lote, o ZIP com o XML delas; sem marcar, no PlugNotas, o item não aparece no Mais opções (o aviso da produção fica como rede de segurança); no eNotas (?exemplo=enotas), a lista filtrada.
   (2) Mais opções › «Exportar para a contabilidade» (só no PlugNotas): a janela da produção, com Empresa, Período, Notas fiscais (XML), Relatórios financeiros (Excel), as dependências
       entre as opções (AT-6696), as três conferências do «Gerar relatório» e o andamento. Produção: Auvo_Suite origin/master, NotaFiscal/Index.cshtml:1550-1690; Translate.resx, notasRecebidasDfe_exportar_*.
   (3) Faixas no alto: modo demonstração (?exemplo=demonstracao; Index.cshtml:250-258) e certificado digital, só para o Administrador (?exemplo=certificado-vencendo ou
       certificado-vencido; ?exemplo=nao-admin esconde; _BannerCertificadoDigital.cshtml:100-118).
   (4) Cartão «Nenhuma nota fiscal emitida» (?exemplo=sem-configuracao; Index.cshtml:335-352, notaFiscalConfigAutoPill.js:68-86).
   (5) Mais de uma empresa emitente (?exemplo=varias-empresas): «Emitida por» no card e o filtro «Empresa emitente» (Index.cshtml:201-212 e :414; AT-4979).
   Outros exemplos: empresa-enotas (a filial de Joinville emite pelo eNotas), sem-fluxo (usuário sem o Fluxo de caixa), falha-exportacao. */
(function () {
  var A = window.MOTOR_EXT.nfListaApi, esc = A.esc, $ = A.$, ID = 'notas-fiscais';
  var EMP = [['Frescor Clima Ltda', 1], ['Frescor Clima Filial Joinville', 1], ['Frescor Clima Filial Blumenau', 0]];
  var MES = 'Janeiro,Fevereiro,Março,Abril,Maio,Junho,Julho,Agosto,Setembro,Outubro,Novembro,Dezembro'.split(','), H = A.hoje.split('-').map(Number);
  var TX = {
    semXml: 'Selecione as notas que deseja exportar. Para exportar um período inteiro, use "Exportar para a contabilidade".',
    enotas: 'Esta empresa emite pelo eNotas. O relatório para a contabilidade está disponível para empresas no PlugNotas.',
    demo: 'Modo demonstração: esta base emite notas fiscais no ambiente de demonstração do provedor. As notas são autorizadas e canceladas normalmente, mas o PDF e o XML são documentos de exemplo, sem relação com a nota emitida.',
    vence: 'Atenção: O certificado digital da empresa vence em 12 dias (21/10/2026). Após o vencimento, a emissão de notas fiscais fica bloqueada.',
    vencido: 'Certificado digital vencido em 08/10/2026. A emissão de notas fiscais está bloqueada. Por favor, envie um novo certificado para regularizar.'
  };
  var NFP = 'cadastro-nota-fiscal-em-passos';
  function css() { if ($('#nl-css')) return; var s = document.createElement('style'); s.id = 'nl-css';
    s.textContent = '[data-nl-cont] [hidden]{display:none}[data-nl-cont] .ds-dialogo{max-height:calc(100vh - var(--md-sys-space-32));overflow:auto}' +
      '[data-nl-cont] .nl-sub{margin:var(--md-sys-space-4) 0 0;font-size:var(--md-sys-typescale-label-medium-size);font-weight:600;color:var(--texto-secundario)}' +
      '[data-nl-cont] .nl-par{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4) var(--md-sys-space-16)}' +
      '[data-nl-cont] .cr-chk input:disabled+span{color:var(--texto-terciario)}' +
      '[data-nl-cont] .nl-av{margin:var(--md-sys-space-4) 0 0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}' +
      '[data-nl-cont] .nl-st{margin:0;min-height:var(--md-sys-space-16);font-size:var(--md-sys-typescale-body-medium-size)}' +
      '[data-nl-cont] .nl-st[data-tom=erro]{color:var(--risco-texto)}' +
      '#conteudo .nl-emp{display:block;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}';
    document.head.appendChild(s); }
  function ex(k) { return A.ex(k); }
  function aqui() { return A.E.tela && A.E.tela.id === ID && A.area() === 'emitidas'; }
  /* ---------- (5) empresa emitente: duas empresas ativas emitem; a 2ª nota de cada par é da filial ---------- */
  function emp(i) { return EMP[i % 2][0]; }
  /* o filtro fica no painel simples, ao lado de Situação e Tipo (j.extras, 01b filLiga), como o 1º filtro do painel da produção: «Todos», as empresas e a inativa
     com «(inativa)» (Index.cshtml:198-210); retorno da conferência de 10/12 (lista, ponto A) */
  function filtroEmp() { var fj = A.FILJ() && A.FILJ()[ID]; if (!fj) return; fj.f = fj.f || {};
    fj.extras = (fj.extras || []).filter(function (x) { return x.rot !== 'Empresa emitente'; });
    if (!ex('varias-empresas')) { if (fj.f['Empresa emitente']) delete fj.f['Empresa emitente']; return; }
    var L = A.notas(), f = {}, ops = EMP.map(function (x) { return x[0] + (x[1] ? '' : ' (inativa)'); });
    ops.forEach(function (o) { f[o] = []; });
    L.forEach(function (n, i) { var e = emp(i); (f[e] = f[e] || []).push('nota:' + n.id); }); fj.f['Empresa emitente'] = f;
    fj.extras.push({ rot: 'Empresa emitente', todos: 'Todos', ops: ops }); }
  function emitidaPor(m) { if (!ex('varias-empresas')) return; var L = A.notas(), por = {};
    L.forEach(function (n, i) { por[n.titulo] = emp(i); });
    [].forEach.call(m.querySelectorAll('.mt-lista article'), function (a) { var z = a.querySelector('[data-ds-zona="titulo"]'), c = a.querySelector('[data-ds-zona="cliente"]'), t = z && z.textContent.replace(/\s+/g, ' ').trim();
      if (!c || !t || !por[t] || (c.nextElementSibling && c.nextElementSibling.classList.contains('nl-emp'))) return;
      /* fora da zona do cliente: o Ordenar acha o card por «título | cliente» (01b, ordAplica) */ c.insertAdjacentHTML('afterend', '<span class="nl-emp">Emitida por ' + esc(por[t]) + '</span>'); }); }
  /* ---------- (3) e (4) faixas e cartão no alto da lista ---------- */
  function faixa(k, tx, bt, vai) { return '<div class="mp117-faixa fin-aviso ds-faixa-novidade" data-ds="Faixa de novidade" role="region" aria-label="' + esc(k) + '" data-nl-faixa=""><div><p>' + esc(tx) + '</p>' +
    (bt ? '<button type="button" class="mp117-bt" data-nl-ir="' + esc(vai) + '">' + esc(bt) + '</button>' : '') + '</div></div>'; }
  function alto(m) { if (m.querySelector('[data-nl-faixa],[data-nl-vazio]')) return; var h = '', admin = !ex('nao-admin');
    if (ex('demonstracao')) h += faixa('Modo demonstração', TX.demo);
    if (admin && ex('certificado-vencido')) h += faixa('Certificado digital', TX.vencido, 'Atualizar Certificado', NFP);
    else if (admin && ex('certificado-vencendo')) h += faixa('Certificado digital', TX.vence, 'Atualizar Certificado', NFP);
    if (ex('sem-configuracao')) h += '<section class="ds-vazio nr-vazio" data-ds="Estado vazio" data-nl-vazio=""><p class="ds-vazio-tx nr-vazio-tt">Nenhuma nota fiscal emitida</p>' +
      '<p class="ds-vazio-tx">Configuração automática da emissão de notas fiscais por meio do certificado digital.</p><button type="button" class="cr-b0" data-nl-ir="' + NFP + '">Configurar automaticamente</button></section>';
    if (!h) return; var lin = m.querySelector('.fin-linha') || m.querySelector('.mt-barra'); if (lin) lin.insertAdjacentHTML('beforebegin', h); else m.insertAdjacentHTML('afterbegin', h); }
  /* ---------- (1) Exportar XML ---------- */
  function marcadas() { var c = $('#conteudo'); return c && c.classList.contains('lote-on') ? c.querySelectorAll('.mt-lista input[type=checkbox]:checked').length : 0; }
  function xml() { var n = marcadas();
    if (n) return A.aviso('Gerando o arquivo ZIP com o XML de ' + n + (n === 1 ? ' nota fiscal' : ' notas fiscais') + '. O download começa em instantes.');
    if (ex('enotas')) { var t = $('#conteudo') ? $('#conteudo').querySelectorAll('.mt-lista article').length : 0; return A.aviso('Gerando o arquivo ZIP com o XML das ' + t + ' notas da lista. O download começa em instantes.'); }
    A.aviso(TX.semXml); }
  /* ---------- (2) Exportar para a contabilidade ---------- */
  function chk(k, rot, on) { return '<label class="cr-chk"><input type="checkbox" data-nl-k="' + k + '"' + (on ? ' checked' : '') + '><span>' + esc(rot) + '</span></label>'; }
  function rad(nome, v, rot, on, cls) { return '<label' + (cls ? ' class="' + cls + '"' : '') + '><input type="radio" name="' + nome + '" value="' + v + '"' + (on ? ' checked' : '') + '><span>' + esc(rot) + '</span></label>'; }
  function iso(y, m, d) { return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function abre() { fecha(); css(); var varias = ex('varias-empresas') || ex('empresa-enotas'), emps = varias ? EMP : EMP.slice(0, 1), fin = !ex('sem-fluxo');
    var anos = []; for (var y = H[0]; y >= H[0] - 4; y--) anos.push(y);
    var h = '<div class="ds-dialogo-veu" data-nl-cont=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="nl-tt" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="nl-tt">Exportar para a contabilidade</h2>' +
      '<div class="cr-c"><label for="nl-emp">Empresa</label><select id="nl-emp">' + emps.map(function (e) { return '<option value="' + esc(e[0]) + '">' + esc(e[0] + (e[1] ? '' : ' (inativa)')) + '</option>'; }).join('') + '</select>' +
      '<p class="nl-av" data-nl-enotas="" hidden>' + esc(TX.enotas) + ' <button type="button" class="cr-link" data-nl-ir="' + NFP + '">Migrar para o PlugNotas</button></p></div>' +
      '<fieldset class="ds-grupo"><legend>Período</legend><div class="cr-seg" role="radiogroup" aria-label="Período">' + rad('nl-per', 'mes', 'Mês e ano', true) + rad('nl-per', 'int', 'Período personalizado', false) + '</div>' +
      '<div class="cr-in" data-nl-bloco="mes"><div class="cr-c par"><label for="nl-mes">Mês</label><select id="nl-mes">' + MES.map(function (x, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === H[1] ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div>' +
      '<div class="cr-c par"><label for="nl-ano">Ano</label><select id="nl-ano">' + anos.map(function (y) { return '<option>' + y + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="cr-in" data-nl-bloco="int" hidden><div class="cr-c par"><label for="nl-de">De</label><input type="date" id="nl-de" value="' + iso(H[0], H[1], 1) + '"></div>' +
      '<div class="cr-c par"><label for="nl-ate">Até</label><input type="date" id="nl-ate" value="' + A.hoje + '"></div></div></fieldset>' +
      '<fieldset class="ds-grupo"><legend>Notas fiscais (XML)</legend><p class="nl-sub">Emitidas</p><div class="nl-par">' + chk('ee', 'NF-e', 1) + chk('es', 'NFS-e', 1) + '</div>' +
      '<p class="nl-sub">Recebidas</p><div class="nl-par">' + chk('re', 'NF-e', 1) + chk('rs', 'NFS-e', 1) + '</div>' +
      '<p class="nl-sub">Incluir também</p>' + chk('can', 'Canceladas, com o XML do cancelamento', 1) + chk('cc', 'Cartas de correção', 1) + chk('rej', 'Recebidas rejeitadas', 1) + '</fieldset>' +
      (fin ? '<fieldset class="ds-grupo"><legend>Relatórios financeiros (Excel)</legend><div class="nl-par">' + chk('cp', 'Contas a pagar', 1) + chk('cr', 'Contas a receber', 1) + chk('fc', 'Fluxo de caixa', 1) + '</div>' +
        '<p class="nl-sub" id="nl-dl">Contas a pagar e a receber pela data de</p><div class="nl-par" role="radiogroup" aria-labelledby="nl-dl">' + rad('nl-dt', 'pag', 'Pagamento ou recebimento', true, 'cr-chk') + rad('nl-dt', 'venc', 'Vencimento', false, 'cr-chk') + rad('nl-dt', 'comp', 'Competência', false, 'cr-chk') + '</div>' +
        '<p class="ds-dialogo-tx">Os relatórios financeiros trazem a base inteira, sem separação por empresa.</p></fieldset>' : '') +
      '<p class="ds-dialogo-tx">Itens marcados sem registro no período ficam de fora: o ZIP não leva pasta nem arquivo vazio.</p><p class="nl-st" role="status" aria-live="polite" data-nl-st=""></p>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-nl-x="">Cancelar</button><button type="button" class="cr-b1" data-nl-ok="">Gerar relatório</button></footer></section></div>';
    document.body.insertAdjacentHTML('beforeend', h); dep(); var e0 = $('#nl-emp'); if (e0) e0.focus(); }
  function v(k) { var x = $('[data-nl-cont] [data-nl-k="' + k + '"]'); return !!x && x.checked && !x.disabled; }
  /* AT-6696: as opções dependem umas das outras; o mês futuro não se escolhe; a empresa do eNotas desliga o «Gerar relatório» */
  function dep() { var w = $('[data-nl-cont]'); if (!w) return; var liga = function (k, on) { var x = w.querySelector('[data-nl-k="' + k + '"]'); if (x) x.disabled = !on; };
    liga('cc', v('ee')); liga('can', v('ee') || v('es') || v('re') || v('rs')); liga('rej', v('re'));
    [].forEach.call(w.querySelectorAll('input[name=nl-dt]'), function (r) { r.disabled = !(v('cp') || v('cr')); });
    var int = (w.querySelector('input[name=nl-per]:checked') || {}).value === 'int';
    w.querySelector('[data-nl-bloco=mes]').hidden = int; w.querySelector('[data-nl-bloco=int]').hidden = !int;
    var ano = Number(($('#nl-ano') || {}).value), ms = $('#nl-mes'); if (ms) { [].forEach.call(ms.options, function (o) { o.disabled = ano === H[0] && Number(o.value) > H[1]; }); if (ms.selectedOptions[0] && ms.selectedOptions[0].disabled) ms.value = String(H[1]); }
    var en = ex('empresa-enotas') && ($('#nl-emp') || {}).value === EMP[1][0], av = w.querySelector('[data-nl-enotas]'), ok = w.querySelector('[data-nl-ok]');
    if (av) av.hidden = !en; if (ok && !w.getAttribute('data-nl-gerando')) { if (en) ok.setAttribute('aria-disabled', 'true'); else ok.removeAttribute('aria-disabled'); } }
  function st(tx, erro) { var s = $('[data-nl-st]'); if (!s) return; s.textContent = tx; if (erro) s.setAttribute('data-tom', 'erro'); else s.removeAttribute('data-tom'); }
  var T = [];
  function gera() { var w = $('[data-nl-cont]'), ok = w && w.querySelector('[data-nl-ok]'); if (!ok || ok.getAttribute('aria-disabled') === 'true') return;
    if ((w.querySelector('input[name=nl-per]:checked') || {}).value === 'int') { var d1 = ($('#nl-de') || {}).value, d2 = ($('#nl-ate') || {}).value;
      if (!d1 || !d2) return st('Informe o início e o fim do período.', 1); if (d1 > d2) return st('O início do período não pode ser depois do fim.', 1); }
    if (!['ee', 'es', 're', 'rs', 'cp', 'cr', 'fc'].some(v)) return st('Marque pelo menos um tipo de nota ou um relatório.', 1);
    if (ex('falha-exportacao')) return st('Não foi possível iniciar a exportação.', 1);
    ok.setAttribute('aria-disabled', 'true'); w.setAttribute('data-nl-gerando', ''); st('Iniciando…');
    T.push(setTimeout(function () { st('Gerando… 4 arquivos até agora.'); }, 900), setTimeout(function () { st('Gerando… 9 arquivos até agora.'); }, 1800),
      setTimeout(function () { st('Relatório gerado. O download começa em instantes.'); w.removeAttribute('data-nl-gerando'); dep(); }, 2700)); }
  function fecha() { T.forEach(clearTimeout); T = []; var w = $('[data-nl-cont]'); if (w) w.remove(); }
  /* ---------- eventos ---------- */
  window.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return;
    var bx = t.closest('[data-acx-barra="barra||Exportar XML"],[data-acx-barra="barra||Exportar para a contabilidade"]');
    if (bx && aqui()) { e.stopImmediatePropagation(); e.preventDefault(); var mm = bx.closest('.acx-menu'); if (mm) mm.remove(); if (/contabilidade/.test(bx.getAttribute('data-acx-barra'))) abre(); else xml(); return; }
    /* no eNotas sai «Exportar para a contabilidade»; no PlugNotas, «Exportar XML» só aparece com nota marcada (Index.cshtml:113-121 e :1537-1539; o aviso do xml() fica como rede de segurança) */
    if (aqui() && t.closest('.mt-barra button.mais')) setTimeout(function () { var tira = function (k) { var x = document.querySelector('[data-acx-barra="barra||' + k + '"]'); if (x) (x.closest('li,[role=menuitem]') || x).remove(); };
      if (ex('enotas')) tira('Exportar para a contabilidade'); else if (!marcadas()) tira('Exportar XML'); }, 0);
    var ir = t.closest('[data-nl-ir]'); if (ir) { e.stopImmediatePropagation(); fecha(); A.abre(ir.getAttribute('data-nl-ir')); return; }
    if (!t.closest('[data-nl-cont]')) return; e.stopImmediatePropagation();
    if (t.closest('[data-nl-ok]')) { gera(); return; }
    if (t.closest('[data-nl-x]') || t.classList.contains('ds-dialogo-veu')) fecha(); }, true);
  ['change', 'input'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('[data-nl-cont]')) { if (!/^nl-(de|ate)$/.test(e.target.id)) st(''); dep(); } }); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('[data-nl-cont]')) { e.stopImmediatePropagation(); fecha(); } }, true);
  window.MOTOR_EXT.notasLista = function (m) { if (!aqui() || !m) return; css(); filtroEmp(); alto(m); emitidaPor(m); };
})();
