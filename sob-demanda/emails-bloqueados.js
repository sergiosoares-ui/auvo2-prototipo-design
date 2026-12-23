/* 19/12/2026 (robô peso: a pasta passou de 505 arquivos): este arquivo leva também limpeza-financeiro, na ordem de carga de antes, sem mudar comportamento. Cada parte guarda a própria chave em MOTOR_EXT; o carregador (fvSob, motor/13-aberto-fatura.js) não carrega o mesmo arquivo duas vezes. */
/* ===== emails-bloqueados (sob demanda) ===== PM do Financeiro, 12/12/2026, LOTE 10f, item 21: a tela E-mails bloqueados, que o protótipo não tinha.
   Produção: menu › E-mails bloqueados (/emailsBloqueados; Views/EmailsBloqueados/Index.cshtml, emailsBloqueados.js). Regra: produto/v1/regras/faturas.feature, cenário
   «Tela «E-mails bloqueados» e o desbloqueio»; os textos entre aspas angulares na regra são os da tela. Registro da tela, quem vê o item e o abreTela preguiçoso:
   motor/08q-financeiro-config-ganchos.js (ponte cfgApi). SIMULADO: os e-mails são de exemplo (domínios example.com e example.com.br, nenhum dado real), o «hoje» é 12/12/2026,
   o Exportar Excel só avisa (como os relatórios do protótipo, 05j-relatorio-exporta.js) e o desbloqueio sempre dá certo. Fica de fora: «E-mail oculto» para quem não vê e-mail
   de cliente (o protótipo não tem permissão), o aviso de e-mails de cobrança não conferidos, a recusa de e-mail fora do cadastro e a falha do desbloqueio. */
(function () { 'use strict'; var X = window.MOTOR_EXT, G = X && X.cfgApi; if (!G || X.ebq) return;
  var $ = G.$, esc = G.esc, ic = G.ic, cfCol = G.cfCol, cfRow = G.cfRow, cfOpt = G.cfOpt, cfNorm = G.cfNorm, SUB = G.CF_SUB, T = G.EBQ_TELA, VEU = 'data-ebq-veu';
  G.FX_VEUS.push(VEU);
  var MOT = ['Endereço não existe ou recusou a entrega', 'Endereço inválido', 'Servidor do destinatário bloqueou', 'Destinatário marcou como spam', 'Destinatário pediu para não receber', 'Bloqueado pela Auvo'];
  var ONDE = ['Cliente', 'Contato do cliente', 'Colaborador', 'Contrato', 'Configurações gerais'];
  /* o cadastro que cada lugar abre e quem abre (EmailsBloqueadosController.cs:181-196): colaborador só o Administrador; Configurações gerais, Administrador e Gestor */
  var IR = { 'Cliente': 'cadastro-clientes', 'Contato do cliente': 'cadastro-clientes', 'Colaborador': 'cadastro-colaboradores', 'Contrato': 'contratos', 'Configurações gerais': 'config-configuracoes-da-conta' };
  function abreLink(o) { var p = G.papel(); return o === 'Colaborador' ? p === 'Administrador' : o === 'Configurações gerais' ? p === 'Administrador' || p === 'Gestor' : true; }
  var HOJE = new Date(2026, 11, 12, 12);
  /* EXEMPLO: doze e-mails fictícios, com os seis motivos e os cinco lugares; [e-mail, motivo, dias atrás, lugar, complemento, nome no cadastro, desbloqueado antes em] */
  /* 16/12 SVC-1216-83 (PM do Service): a lista mora no dados.json › emailsBloqueados, uma fonte só, que o aviso da janela de envio (motor/14g-email-bloqueado.js) também lê */
  var L = ((G.D && G.D.emailsBloqueados) || []).map(function (r, i) {
      var d = new Date(HOJE.getTime() - r[2] * 864e5), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      return { id: 'eb' + i, email: r[0], mot: r[1], dias: r[2], dt: p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear(), onde: r[3], sub: r[4], nome: r[5], ja: r[6] || '' }; });
  var S = { f: { email: '', mot: '', onde: '', dias: '' }, pg: 1, alvo: null };
  /* 16/12 SVC-1216-83 (PM do Service; relatorios.feature «E-mails bloqueados em Relatórios › Clientes»): a mesma tela abre também em Relatórios › Clientes
     (relatorio-emails-bloqueados, motor/14h-emails-bloqueados-rel.js), e o endereço com ?email= abre já filtrada pelo e-mail (o «Ver em E-mails bloqueados» da janela de envio) */
  /* em Relatórios o topo já diz «E-mails bloqueados» (relatorio-pesq.json › foto.topo, «Um título por tela»): a página não repete o título; a ajuda fica ao lado da frase */
  var TS = [T, 'relatorio-emails-bloqueados'], rel = function () { return !!(G.E.tela && G.E.tela.id === TS[1]); }; if (X.ebqEmail != null) { S.f.email = String(X.ebqEmail); delete X.ebqEmail; }
  function filtra() { var f = S.f, q = cfNorm(f.email.trim()); return L.filter(function (r) { return (!q || cfNorm(r.email).indexOf(q) >= 0) && (f.mot === '' || r.mot === +f.mot) && (!f.onde || r.onde === f.onde) && (!f.dias || r.dias <= +f.dias); }); }
  /* o cliente só desbloqueia os três primeiros motivos (UtilEmailBloqueado.cs:63-68); o que já foi desbloqueado uma vez, só o suporte */
  function trava(r) { return r.ja ? 'Este e-mail foi desbloqueado em ' + r.ja + ' e voltou a ser bloqueado. Para desbloquear de novo, fale com o suporte da Auvo.' : r.mot > 2 ? ['O destinatário marcou um e-mail do Auvo como spam.', 'O destinatário pediu para não receber e-mails do Auvo.', 'Bloqueado pela Auvo.'][r.mot - 3] + ' Para desbloquear, fale com o suporte da Auvo.' : ''; }
  /* voltas do 10f (conferência, 12/12): a dica do botão desligado começa pelo motivo (UtilEmailBloqueado.cs:130-137); o já desbloqueado diz quando, sob o motivo (UEB:142-147);
     «Onde está no cadastro» é uma linha só, «Tipo: Nome (campo)» (UEB:287-305) */
  function onde(r) { return r.onde + (r.nome ? ': ' + r.nome : '') + (r.sub ? ' (' + r.sub + ')' : ''); }
  var GR = 'grid-template-columns:minmax(0,1.4fr) minmax(0,1.2fr) 110px minmax(0,1.3fr) 120px';
  function linha(r) { var tv = trava(r), lk = abreLink(r.onde);
    return '<div class="aj-linha" role="row" style="' + GR + '"><span role="cell" style="overflow-wrap:anywhere"><b>' + esc(r.email) + '</b></span><span role="cell" style="' + cfCol(2) + '"><span>' + esc(MOT[r.mot]) + '</span>' + (r.ja ? '<span style="' + SUB + '">' + esc('Desbloqueado em ' + r.ja + ' e bloqueado de novo') + '</span>' : '') + '</span><span role="cell">' + esc(r.dt) + '</span>' +
      '<span role="cell">' + (lk ? '<button type="button" class="det-link" style="text-align:left" data-ebq-ir="' + esc(IR[r.onde]) + '">' + esc(onde(r)) + '</button>' : '<span>' + esc(onde(r)) + '</span>') + '</span>' +
      '<span role="cell" style="text-align:right"><button type="button" class="cr-b0 ds-compacto" data-ebq-des="' + r.id + '"' + (tv ? ' aria-disabled="true" title="' + esc(tv) + '" style="opacity:.45;cursor:default"' : '') + ' aria-label="' + esc('Desbloquear ' + r.email) + '">Desbloquear</button></span></div>'; }
  function pgBt(v, r, on, dis, lab) { return '<button type="button" class="' + (on ? 'cr-b1' : 'cr-b0') + ' ds-compacto" data-ebq-pg="' + v + '"' + (on ? ' aria-current="page"' : '') + (dis ? ' aria-disabled="true"' : '') + (lab ? ' aria-label="' + esc(lab) + '"' : '') + '>' + r + '</button>'; }
  function pagina() { var F = filtra(), n = F.length, np = Math.max(1, Math.ceil(n / 20)); if (S.pg > np) S.pg = np; var i0 = (S.pg - 1) * 20, pg = F.slice(i0, i0 + 20), f = S.f, filtrado = f.email || f.mot !== '' || f.onde || f.dias;
    var cp = function (id, rot, html, fl) { return '<div class="cr-c" style="flex:' + (fl || '1 1 180px') + '"><label for="' + id + '">' + rot + '</label>' + html + '</div>'; };
    var ajuda = 'São e-mails do seu cadastro para os quais o Auvo deixou de enviar, porque o servidor de destino recusou, o destinatário marcou como spam ou pediu para não receber.';
    return '<div data-ebq="" style="' + cfCol(16) + ';min-width:0;max-width:1200px"><div style="display:flex;align-items:flex-end;justify-content:space-between;gap:var(--md-sys-space-16);flex-wrap:wrap"><div style="' + cfCol(4) + '">' +
      (rel() ? '<span style="' + cfRow(4) + ';' + SUB + '">' : '<h2 style="margin:0;font-size:var(--md-sys-typescale-title-medium-size);' + cfRow(4) + '">E-mails bloqueados') + '<button type="button" style="all:unset;position:relative;cursor:pointer;display:inline-flex;color:var(--texto-secundario)" title="' + esc(ajuda) + '" aria-label="' + esc('Sobre os e-mails bloqueados: ' + ajuda) + '">' + ic('ajuda') + '</button>' + (rel() ? '' : '</h2>') +
      (rel() ? '' : '<span style="' + SUB + '">') + 'Estes endereços não recebem OS Digital, pesquisa de satisfação, orçamento, fatura nem outros e-mails do Auvo.</span></div><button type="button" class="cr-b0" data-ebq-a="exporta">Exportar Excel</button></div>' +
      '<section class="aj-cfgbox" aria-label="E-mails bloqueados" style="padding:var(--md-sys-space-16) var(--md-sys-space-24);' + cfCol(12) + '">' +
      '<form data-ebq-filtro="" style="display:flex;gap:var(--md-sys-space-12);flex-wrap:wrap;align-items:flex-end" onsubmit="return false">' +
      cp('ebq-email', 'E-mail', '<input id="ebq-email" type="search" value="' + esc(f.email) + '" autocomplete="off" spellcheck="false">', '1 1 220px') +
      cp('ebq-mot', 'Motivo', '<select id="ebq-mot">' + cfOpt('', 'Todos', f.mot === '') + MOT.map(function (m, i) { return cfOpt(String(i), m, f.mot === String(i)); }).join('') + '</select>', '1 1 240px') +
      cp('ebq-onde', 'Onde está', '<select id="ebq-onde">' + cfOpt('', 'Todos', !f.onde) + ONDE.map(function (o) { return cfOpt(o, o, f.onde === o); }).join('') + '</select>') +
      cp('ebq-dias', 'Bloqueado em', '<select id="ebq-dias">' + [['', 'Qualquer data'], ['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias']].map(function (o) { return cfOpt(o[0], o[1], f.dias === o[0]); }).join('') + '</select>') +
      '<div style="' + cfRow(8) + '"><button type="button" class="cr-b0" data-ebq-a="limpa">Limpar</button><button type="submit" class="cr-b1" data-ebq-a="aplica">Aplicar</button></div></form>' +
      '<p role="status" style="margin:0;' + SUB + '">' + n + ' de ' + L.length + ' e-mails bloqueados</p>' +
      (n ? '<div class="aj-lista" role="table" aria-label="E-mails bloqueados"><div class="aj-cabl" role="row" style="' + GR + '"><span role="columnheader">E-mail</span><span role="columnheader">Motivo</span><span role="columnheader">Bloqueado em</span><span role="columnheader">Onde está no cadastro</span><span role="columnheader" class="dir"><span class="cr-sr">Ação</span></span></div>' + pg.map(linha).join('') + '</div>' +
        (np > 1 ? '<nav aria-label="Páginas dos e-mails bloqueados" style="display:flex;justify-content:flex-end;gap:var(--md-sys-space-4)">' + pgBt('ant', 'Anterior', false, S.pg <= 1) + Array.apply(null, Array(np)).map(function (_, k) { return pgBt(k + 1, k + 1, k + 1 === S.pg, false, 'Página ' + (k + 1)); }).join('') + pgBt('prox', 'Próximo', false, S.pg >= np) + '</nav>' : '')
        : '<section class="ds-vazio" data-ds="Estado vazio"><p class="ds-vazio-tx">' + (filtrado ? 'Nenhum item com essa busca ou filtro.' : 'Nenhum item.') /* D-111 (item 11 de a-definir-FIN-2): as frases da regra geral do 2.0 (regras-gerais.feature, «Frases de lista vazia»), no lugar das da produção (emailsBloqueados.js:127-128) */ + '</p>' + (filtrado ? '<span><button type="button" class="cr-b0" data-ebq-a="limpa">Limpar</button></span>' : '') + '</section>') +
      '</section></div>'; }
  function desenha(foco) { var w = $('#conteudo [data-ebq]'); if (w) w.outerHTML = pagina(); if (foco) { var x = $(foco); if (x && x.focus) x.focus(); } }
  new MutationObserver(function () { if (!G.E.tela || TS.indexOf(G.E.tela.id) < 0) return; var c = $('#conteudo .aj-cfg'); if (c) c.outerHTML = pagina(); }).observe($('#conteudo') || document.body, { childList: true, subtree: true });
  function veu(r) { var de = document.activeElement; fecha(true); S.alvo = r;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" ' + VEU + '=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="ebq-dl-tt" aria-describedby="ebq-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="ebq-dl-tt">Desbloquear e-mail</h2><div id="ebq-dl-tx" style="' + cfCol(8) + '"><p class="ds-dialogo-tx" style="margin:0;overflow-wrap:anywhere"><b>' + esc('Desbloquear ' + r.email + '?') + '</b></p>' +
      '<p style="margin:0">Confira se o endereço está escrito certo e se ele existe. Se o envio falhar de novo, ele volta a ser bloqueado e só o suporte da Auvo poderá desbloquear.</p></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-ebq-a="cancela">Cancelar</button><button type="button" class="cr-b1" data-ebq-a="desbloqueia">Desbloquear</button></footer></section></div>');
    var v = $('.ds-dialogo-veu[' + VEU + ']'); v._de = de; v.querySelector('.cr-b1').focus(); }
  function fecha(semFoco) { var v = $('.ds-dialogo-veu[' + VEU + ']'); if (!v) return; var de = v._de; v.remove(); if (!semFoco && de && de.isConnected && de.focus) de.focus(); }
  function aplica() { S.f = { email: ($('#ebq-email') || {}).value || '', mot: ($('#ebq-mot') || {}).value || '', onde: ($('#ebq-onde') || {}).value || '', dias: ($('#ebq-dias') || {}).value || '' }; S.pg = 1; desenha('#ebq-email'); }
  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#conteudo [data-ebq] [data-ebq-ir]'))) { G.abre(b.getAttribute('data-ebq-ir')); return; }
    if ((b = t.closest('#conteudo [data-ebq] [data-ebq-pg]'))) { if (b.getAttribute('aria-disabled') === 'true') return; var v = b.getAttribute('data-ebq-pg'); S.pg = v === 'ant' ? S.pg - 1 : v === 'prox' ? S.pg + 1 : +v; desenha('#conteudo [data-ebq-pg="' + v + '"]'); return; }
    if ((b = t.closest('#conteudo [data-ebq] [data-ebq-des]'))) { var r = L.filter(function (x) { return x.id === b.getAttribute('data-ebq-des'); })[0]; if (!r) return; var tv = trava(r); if (tv) { G.acxAviso(tv); return; } veu(r); return; }
    if (!(b = t.closest('[data-ebq-a]'))) return; var a = b.getAttribute('data-ebq-a');
    if (a === 'aplica') { e.preventDefault(); aplica(); }
    else if (a === 'limpa') { S.f = { email: '', mot: '', onde: '', dias: '' }; S.pg = 1; desenha('#ebq-email'); }
    else if (a === 'exporta') G.acxAviso('Lista de e-mails bloqueados gerada em Excel, com o filtro aplicado. Ela fica no sino, em Download.');
    else if (a === 'cancela') fecha();
    else if (a === 'desbloqueia' && S.alvo) { var em = S.alvo.email, i = L.indexOf(S.alvo); fecha(true); if (i >= 0) L.splice(i, 1); S.alvo = null; desenha('#ebq-email');
      G.acxAviso('E-mail desbloqueado. Os próximos envios para ' + em + ' voltam a ser feitos.'); } });
  window.addEventListener('keydown', function (e) { var v = $('.ds-dialogo-veu[' + VEU + ']'); if (v && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fecha(); return; }
    if (e.key === 'Enter' && e.target && e.target.closest && e.target.closest('#conteudo [data-ebq-filtro]') && e.target.tagName !== 'BUTTON') { e.preventDefault(); aplica(); } }, true);
  X.ebq = { pinta: function () {}, email: function (e) { S.f = { email: String(e || ''), mot: '', onde: '', dias: '' }; S.pg = 1; desenha(); } };
  G.solta('ebq');
})();
/* ===== limpeza-financeiro (sob demanda) ===== PM do Financeiro, 12/12/2026, LOTE 10f, item 17: a tela Limpeza do módulo financeiro, que o protótipo não tinha.
   Produção: Configurações gerais › aba «Limpeza do módulo financeiro» (AbaLimparFinanceiro.cshtml, limparFinanceiro.js). Regra: produto/v1/regras/config-limpar-financeiro.feature;
   os textos entre aspas na regra são os da tela. O registro da tela, quem vê o item e o abreTela preguiçoso ficam em motor/08q-financeiro-config-ganchos.js (ponte cfgApi).
   SIMULADO (dado de exemplo, estado em memória): as quantidades do resumo, as execuções do histórico e o que ficou de fora; a senha aceita é qualquer texto com 6 ou mais
   caracteres que não seja «errada» (a produção compara com a senha do Administrador principal, LFW:66-69); a conclusão chega 8 s depois de aceita (na produção, quando o
   servidor termina; a tela pergunta a cada 5 s, LFJ:49). Nada é apagado de outra tela do protótipo. */
(function () { 'use strict'; var X = window.MOTOR_EXT, G = X && X.cfgApi; if (!G || X.lmp) return;
  var $ = G.$, esc = G.esc, ic = G.ic, cfCol = G.cfCol, cfRow = G.cfRow, SUB = G.CF_SUB, T = G.LMP_TELA, VEU = 'data-lmp-senha';
  G.FX_VEUS.push(VEU);
  /* as oito categorias, na ordem da tela (ABA:62-141), e a dica de cada uma (texto do 2.0, item 73) */
  var CAT = [
    ['cb', 'Contas bancárias', 'Remove os cadastros de contas bancárias e desvincula as formas de pagamento ligadas a elas — a forma de pagamento em si permanece. Saem junto todas as contas a pagar, todas as contas a receber, todas as transferências e todos os extratos da empresa, não só os ligados a essas contas.'],
    ['tr', 'Transferências bancárias', 'Remove o histórico de transferências entre contas bancárias e desfaz a conciliação dessas movimentações.'],
    ['cc', 'Conciliação bancária', 'Remove os extratos importados e desfaz as conciliações. Os lançamentos retornam ao status de não conciliados.'],
    ['fa', 'Faturas', 'Remove as faturas e as contas a receber geradas por elas.'],
    ['ct', 'Contratos', 'Remove as contas a receber geradas pelos contratos. O contrato vigente continua ativo, sem as contas a receber, e não gera de novo; o contrato já encerrado é removido.'],
    ['cp', 'Compras', 'Remove os registros de compras e as contas a pagar geradas por eles.'],
    ['cr', 'Contas a receber', 'Remove as contas a receber e os recebimentos registrados.'],
    ['cpg', 'Contas a pagar', 'Remove as contas a pagar e os pagamentos registrados.']];
  function alerta() { return ic('fin-alerta').replace('<svg', '<svg width="20" height="20"'); } /* o glifo de alerta do mapa não traz tamanho */
  function nome(k) { return CAT.filter(function (c) { return c[0] === k; })[0][1]; }
  /* cascata (LFJ:40-47; SEL:44-59): quem cada categoria puxa; o fecho é transitivo. Fatura, contrato e compra nunca são puxados */
  var DEP = { cb: ['cpg', 'cr', 'tr'], tr: ['cc'], cc: ['cpg', 'cr'], fa: ['cr'], ct: ['cr'], cp: ['cpg'], cr: [], cpg: [] };
  var ESCOPO = { tr: 1, cc: 1, cr: 1, cpg: 1 }; /* só estas quatro têm a opção de escopo (ABA:77-80, :89-92, :125-128, :137-140) */
  /* EXEMPLO: quantidades do resumo [todos, só os vinculados] */
  var QTD = { cb: [3, 3], tr: [18, 18], cc: [6, 2], fa: [57, 57], ct: [9, 9], cp: [23, 23], cr: [214, 84], cpg: [132, 41] };
  var S = { aba: 'sel', marc: {}, esc: {}, passo: 1, calc: false, anda: false, pg: 1, abre: {}, erro: '', ver: false, t: 0,
    /* EXEMPLO: três execuções; a primeira deixou dois registros de fora, com os motivos da regra */
    H: [{ dt: '28/11/2026 14:32', usu: 'Valmir Dias', st: 'Concluído', fora: [['Conta a receber #4821', 'O banco emissor recusou cancelar a cobrança, que ainda não venceu. Motivo: título com instrução de protesto'], ['Fatura #1093', 'A conta a receber #4821 ficou fora da limpeza: O banco emissor recusou cancelar a cobrança, que ainda não venceu. Motivo: título com instrução de protesto']] },
      { dt: '03/10/2026 09:15', usu: 'Marina Couto', st: 'Concluído', fora: [] },
      { dt: '12/08/2026 17:48', usu: 'Valmir Dias', st: 'Concluído', fora: [['Conta bancária Banco do Brasil · 12345-6', 'A conta bancária ainda tem lançamentos que ficaram fora da limpeza.']] }] };
  /* quem entra: as marcadas pelo usuário e o fecho delas; «puxada» = entra por outra marcada */
  function puxadoras(k, sel) { return CAT.map(function (c) { return c[0]; }).filter(function (o) { return o !== k && sel[o] && DEP[o].indexOf(k) >= 0; }); }
  function selecao() { var sel = {}, pux = {}, fila = Object.keys(S.marc);
    fila.forEach(function (k) { sel[k] = true; });
    while (fila.length) { var k = fila.shift(); DEP[k].forEach(function (d) { pux[d] = true; if (!sel[d]) { sel[d] = true; fila.push(d); } }); }
    return { sel: sel, pux: pux }; }
  function lista(sel) { return CAT.map(function (c) { return c[0]; }).filter(function (k) { return sel[k]; }); }
  function nomesE(L) { L = L.map(function (k) { return nome(k).toLowerCase(); }); return L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || ''; }
  function quant(k, Z) { var cheio = S.marc[k] || !Z.pux[k] || S.esc[k] || (Z.sel.cb && /^(cr|cpg|cc)$/.test(k)); return QTD[k][cheio ? 0 : 1]; }
  /* ---------- desenho ---------- */
  var BT = 'all:unset;position:relative;cursor:pointer;display:inline-flex;align-items:center;color:var(--texto-secundario);border-radius:var(--md-sys-shape-corner-full)';
  function aviso(cor, fundo, icone, html, extra) { return '<div role="' + (extra || 'note') + '" style="display:flex;gap:var(--md-sys-space-12);align-items:flex-start;padding:var(--md-sys-space-12) var(--md-sys-space-16);border-left:4px solid ' + cor + ';background:' + fundo + ';border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal)">' +
    '<span style="color:' + cor + ';display:inline-flex;flex:none">' + icone + '</span><div style="' + cfCol(4) + '">' + html + '</div></div>'; }
  function passo1(Z) { var trava = S.anda;
    return '<div style="' + cfCol(12) + '"><span style="' + SUB + ';font-weight:600">Passo 1 de 2</span><h3 style="margin:0;font-size:var(--md-sys-typescale-title-small-size)">Seleção de dados para remoção</h3>' +
      '<p style="margin:0;' + SUB + '">Selecione as categorias de dados que serão apagadas. A exclusão de determinados dados exige a remoção automática de registros vinculados para manter a integridade do sistema.</p>' +
      '<div role="group" aria-label="Categorias de dados" style="' + cfCol(4) + '">' + CAT.map(function (c) { var k = c[0], esc_ = Z.pux[k] && !S.marc[k], on = !!Z.sel[k], tr = Z.pux[k] || trava,
          apoio = Z.pux[k] ? (S.marc[k] ? '(Selecionado — Obrigatório por vínculo com outro módulo)' : '(Obrigatório por vínculo com outro módulo)') : '';
        return '<div style="' + cfCol(2) + '"><div style="' + cfRow(4) + '"><label class="cr-chk" style="cursor:' + (tr ? 'default' : 'pointer') + '"><input type="checkbox" data-lmp-cat="' + k + '"' + (on ? ' checked' : '') + (tr ? ' disabled' : '') + '><span>' + esc(c[1]) +
          (apoio ? ' <small style="display:inline;color:var(--texto-secundario)">' + esc(apoio) + '</small>' : '') + '</span></label>' +
          '<button type="button" style="' + BT + '" title="' + esc(c[2]) + '" aria-label="' + esc('Sobre ' + c[1] + ': ' + c[2]) + '">' + ic('ajuda') + '</button></div>' +
          (esc_ && ESCOPO[k] ? '<label class="cr-chk" style="margin-left:var(--md-sys-space-32);cursor:' + (trava ? 'default' : 'pointer') + '"><input type="checkbox" data-lmp-esc="' + k + '"' + (S.esc[k] ? ' checked' : '') + (trava ? ' disabled' : '') + '><span>' +
            esc('Remover todos os registros da categoria, incluindo os não vinculados a ' + nomesE(puxadoras(k, Z.sel))) + '</span></label>' : '') + '</div>'; }).join('') + '</div>' +
      '<div><button type="button" class="cr-b1" data-lmp-a="confirma"' + (!lista(Z.sel).length || trava ? ' aria-disabled="true" disabled' : '') + '>Confirmar seleção</button></div></div>'; }
  function passo2(Z) { var L = lista(Z.sel), cr = !!Z.sel.cr, cpg = !!Z.sel.cpg, cheio = function (k) { return quant(k, Z) === QTD[k][0]; };
    var ant = [[cr ? (cheio('cr') ? 7 : 3) : 0, 'Cancelar {N} boletos/PIX que ainda não foram pagos'], [cr ? (cheio('cr') ? 26 : 11) : 0, 'Apagar o recebimento já lançado em {N} contas (recebidas total ou parcialmente)'],
      [(cr ? 3 : 0) + (cpg ? 2 : 0), 'Encerrar a recorrência de {N} contas, apagando também as próximas ainda em aberto'], [cpg ? (cheio('cpg') ? 18 : 6) : 0, 'Apagar o pagamento já lançado em {N} contas (pagas total ou parcialmente)'],
      [Z.sel.cc ? 9 : Z.sel.tr ? 4 : 0, 'Desfazer {N} conciliações com o extrato bancário'], [Z.sel.cb ? 2 : 0, 'Desvincular {N} formas de pagamento das contas bancárias removidas']].filter(function (a) { return a[0] > 0; });
    var h = '<div style="' + cfCol(12) + '"><span style="' + SUB + ';font-weight:600">Passo 2 de 2</span><p style="margin:0;' + SUB + '">Verifique os volumes de dados afetados antes de confirmar. O cálculo considera as opções e os escopos selecionados na etapa anterior.</p>';
    if (S.calc) h += '<p role="status" style="margin:0;' + cfRow(8) + '"><span style="display:inline-flex;color:var(--acao-primaria)">' + ic('com-em-andamento') + '</span>Calculando impacto...</p>';
    else h += '<div class="aj-lista" role="table" aria-label="Resumo do impacto"><div class="aj-cabl" role="row" style="grid-template-columns:minmax(0,1fr) 200px"><span role="columnheader">Categoria de dados</span><span role="columnheader" class="dir">Quantidade total afetada</span></div>' +
      L.map(function (k) { var vinc = Z.pux[k] && !S.marc[k] && !S.esc[k] && !(Z.sel.cb && /^(cr|cpg|cc)$/.test(k)),
          todas = Z.sel.cb && Z.pux[k] && !S.marc[k] && /^(cr|cpg|cc)$/.test(k) ? (k === 'cc' ? '(todos os extratos da empresa)' : '(todas as contas da empresa)') : '',
          nota = k === 'ct' ? 'Contrato vigente continua ativo e só perde as contas a receber' : k === 'fa' ? 'As notas fiscais ligadas às faturas ficam' : '';
        return '<div class="aj-linha" role="row" style="grid-template-columns:minmax(0,1fr) 200px"><span role="cell" style="' + cfCol(2) + '"><span><b>' + esc(nome(k)) + '</b>' + (vinc ? ' <span style="' + SUB + '">(apenas registros vinculados)</span>' : todas ? ' <span style="' + SUB + '">' + todas + '</span>' : '') + '</span>' +
          (nota ? '<span style="' + SUB + '">' + esc(nota) + '</span>' : '') + '</span><span role="cell" class="dir" style="text-align:right;font-variant-numeric:tabular-nums">' + quant(k, Z).toLocaleString('pt-BR') + '</span></div>'; }).join('') + '</div>' +
      (ant.length ? '<div style="' + cfCol(4) + '"><b>Antes de excluir, o sistema vai:</b><ul style="margin:0;padding-left:var(--md-sys-space-24)">' + ant.map(function (a) { return '<li>' + esc(a[1]).replace('{N}', '<b>' + a[0] + '</b>') + '</li>'; }).join('') + '</ul></div>' : '');
    return h + '<div style="' + cfRow(8) + ';flex-wrap:wrap"><button type="button" class="cr-b0" data-lmp-a="volta">Voltar para seleção</button><button type="button" class="ds-botao-destrutivo" data-lmp-a="exclui"' + (S.calc || S.anda ? ' aria-disabled="true" disabled style="opacity:.45"' : '') + '>Confirmar exclusão definitiva</button></div></div>'; }
  function etiqueta(st) { var ok = st === 'Concluído'; return '<span class="det-tag" style="background:' + (ok ? 'var(--sucesso-bg)' : 'color-mix(in srgb, var(--status-azul) 12%, transparent)') + ';color:' + (ok ? 'var(--sucesso-texto)' : 'var(--status-azul)') + '">' + esc(st) + '</span>'; }
  function historico() { var n = S.H.length, np = Math.max(1, Math.ceil(n / 5)); if (S.pg > np) S.pg = np; var i0 = (S.pg - 1) * 5, pg = S.H.slice(i0, i0 + 5), GR = 'grid-template-columns:160px minmax(0,1fr) 180px 220px';
    return '<div style="' + cfCol(12) + '"><p style="margin:0;' + SUB + '">Registro cronológico das limpezas de dados realizadas nesta conta.</p>' +
      '<div class="aj-lista" role="table" aria-label="Histórico de execuções"><div class="aj-cabl" role="row" style="' + GR + '"><span role="columnheader">Data/Hora</span><span role="columnheader">Usuário responsável</span><span role="columnheader">Status da operação</span><span role="columnheader"><span class="cr-sr">O que ficou de fora</span></span></div>' +
      (n ? pg.map(function (r, j) { var i = i0 + j, ab = !!S.abre[i], nf = r.fora.length;
        return '<div class="aj-linha" role="row" style="' + GR + '"><span role="cell">' + esc(r.dt) + '</span><span role="cell">' + esc(r.usu) + '</span><span role="cell">' + etiqueta(r.st) + '</span>' +
          '<span role="cell">' + (nf ? '<button type="button" class="det-link" data-lmp-fora="' + i + '" aria-expanded="' + ab + '" aria-controls="lmp-fora-' + i + '">' + (ab ? 'Ocultar' : 'Ver') + ' o que ficou de fora (' + nf + ')</button>' : '<span style="' + SUB + '">' + (r.st === 'Concluído' ? 'Nada ficou de fora' : 'Nada ficou de fora até agora') + '</span>') + '</span>' +
          (nf && ab ? '<ul id="lmp-fora-' + i + '" style="grid-column:1/-1;margin:0;padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-8) var(--md-sys-space-32);background:var(--fundo-sutil);border-radius:var(--md-sys-shape-corner-extra-small);' + cfCol(4) + '">' +
            r.fora.map(function (f) { return '<li><b>' + esc(f[0]) + '</b>: ' + esc(f[1]) + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }).join('') : '<p class="aj-vz">Nenhuma limpeza realizada.</p>') + '</div>' +
      '<nav aria-label="Páginas do histórico" style="display:flex;align-items:center;justify-content:flex-end;gap:var(--md-sys-space-4);flex-wrap:wrap;' + SUB + '"><span role="status" style="margin-right:var(--md-sys-space-8)">' + (n ? 'Mostrando ' + (i0 + 1) + ' a ' + (i0 + pg.length) + ' de ' + n + (n === 1 ? ' limpeza' : ' limpezas') : '0 limpezas') + '</span>' +
      pgBt('ant', 'Anterior', false, S.pg <= 1) + Array.apply(null, Array(np)).map(function (_, k) { return pgBt(k + 1, k + 1, k + 1 === S.pg, false, 'Página ' + (k + 1)); }).join('') + pgBt('prox', 'Próximo', false, S.pg >= np) + '</nav></div>'; }
  function pgBt(v, r, on, dis, lab) { return '<button type="button" class="' + (on ? 'cr-b1' : 'cr-b0') + ' ds-compacto" data-lmp-pg="' + v + '"' + (on ? ' aria-current="page"' : '') + (dis ? ' aria-disabled="true"' : '') + (lab ? ' aria-label="' + esc(lab) + '"' : '') + '>' + r + '</button>'; }
  function pagina() { var Z = selecao(), sel = S.aba === 'sel';
    var aba = function (k, rot, icone) { var on = S.aba === k; return '<button type="button" role="tab" id="lmp-aba-' + k + '" aria-controls="lmp-pn" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-lmp-aba="' + k + '" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8)">' + icone + esc(rot) + '</button>'; };
    return '<div data-lmp="" style="' + cfCol(16) + ';min-width:0;max-width:900px">' +
      '<div class="aj-abas" role="tablist" aria-label="Limpeza do módulo financeiro" style="border-bottom:1px solid var(--borda-sutil)">' + aba('sel', 'Seleção de dados', '') + aba('hist', 'Histórico de execuções', ic('fin-breve')) + '</div>' +
      '<section class="aj-cfgbox" id="lmp-pn" role="tabpanel" aria-labelledby="lmp-aba-' + S.aba + '" style="padding:var(--md-sys-space-16) var(--md-sys-space-24);' + cfCol(16) + '">' +
      (sel ? aviso('var(--risco-texto)', 'var(--risco-fundo)', alerta(), '<b>Atenção: ação irreversível. Os dados das categorias selecionadas abaixo serão excluídos permanentemente.</b><span>Permanecem inalterados: cadastros de clientes, fornecedores, categorias, níveis de estoque, orçamentos e notas fiscais ligadas às faturas.</span>') +
        (S.anda ? aviso('var(--acao-primaria)', 'var(--fundo-sutil)', ic('com-em-andamento'), '<span>Uma limpeza já está em andamento. Só é possível iniciar uma nova limpeza depois que a atual for concluída. Acompanhe o andamento na aba Histórico de execuções.</span>', 'status') : '') +
        (S.passo === 2 ? passo2(Z) : passo1(Z)) : historico()) + '</section></div>'; }
  function desenha(foco) { var w = $('#conteudo [data-lmp]'); if (w) w.outerHTML = pagina(); if (foco) { var f = $(foco); if (f && f.focus) f.focus(); } }
  new MutationObserver(function () { if (!G.E.tela || G.E.tela.id !== T) return; var c = $('#conteudo .aj-cfg'); if (c) c.outerHTML = pagina(); }).observe($('#conteudo') || document.body, { childList: true, subtree: true });
  /* ---------- confirmação com a senha (LFJ:346-437) ---------- */
  function veu() { var de = document.activeElement; fecha(true); S.erro = ''; S.ver = false;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" ' + VEU + '=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="lmp-dl-tt" aria-describedby="lmp-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="lmp-dl-tt" style="' + cfRow(8) + '"><span style="display:inline-flex;color:var(--risco-texto)">' + alerta() + '</span>Confirmação de exclusão</h2>' +
      '<div id="lmp-dl-tx" style="' + cfCol(8) + '"><p class="ds-dialogo-tx" style="margin:0"><b>Você está prestes a executar a limpeza do módulo financeiro.</b></p><p style="margin:0">Os dados das categorias selecionadas serão removidos do sistema e a ação não poderá ser revertida. Cadastros de clientes, fornecedores, categorias, estoque e notas fiscais ligadas às faturas serão preservados.</p></div>' +
      '<div class="cr-c" style="margin-top:var(--md-sys-space-12)"><label for="lmp-senha">Digite a senha do administrador principal para completar a ação</label><div style="' + cfRow(4) + '"><input id="lmp-senha" type="password" placeholder="Digite a senha" autocomplete="current-password" style="flex:1" aria-describedby="lmp-senha-er">' +
      '<button type="button" style="' + BT + ';padding:var(--md-sys-space-8)" data-lmp-a="olho" aria-pressed="false" aria-label="Mostrar senha" title="Mostrar senha">' + ic('o-que-ver') + '</button></div><p id="lmp-senha-er" role="alert" style="margin:0;color:var(--risco-texto);' + SUB.replace(/color:[^;]*/, '') + '"></p></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-lmp-a="cancela">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-lmp-a="senha">Excluir</button></footer></section></div>');
    var v = $('.ds-dialogo-veu[' + VEU + ']'); v._de = de; $('#lmp-senha').focus(); }
  function fecha(semFoco) { var v = $('.ds-dialogo-veu[' + VEU + ']'); if (!v) return; var de = v._de; v.remove(); if (!semFoco && de && de.isConnected && de.focus) de.focus(); }
  function erro(t) { var p = $('#lmp-senha-er'), i = $('#lmp-senha'); if (p) p.textContent = t; if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); } }
  function confereSenha() { var s = ($('#lmp-senha') || {}).value || '';
    if (!s) return erro('Senha do administrador principal necessária.');
    if (s.length < 6 || s === 'errada') return erro('Senha incorreta. Confira a senha e tente novamente.');
    fecha(true); var Z = selecao(), quem = lista(Z.sel);
    S.marc = {}; S.esc = {}; S.passo = 1; S.calc = false; S.anda = true; S.pg = 1; S.abre = {};
    var d = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; }, r = { dt: p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()), usu: G.usuario() || 'Valmir Dias', st: 'Em processamento', fora: [] };
    S.H.unshift(r); desenha('#conteudo [data-lmp-aba="sel"]');
    G.acxAviso('O processo de limpeza foi iniciado em segundo plano. É possível continuar utilizando o sistema. O progresso pode ser acompanhado na aba "Histórico de execuções".');
    /* SIMULADO: a conclusão chega 8 s depois. Com Contas a receber na limpeza, uma conta fica de fora, com o motivo da recusa do banco (cenário «a resposta do banco decide se a conta sai») */
    clearTimeout(S.t); S.t = setTimeout(function () { S.anda = false; r.st = 'Concluído'; if (quem.indexOf('cr') >= 0) r.fora.push(['Conta a receber #5107', 'O banco emissor recusou cancelar a cobrança, que ainda não venceu. Motivo: pedido de baixa já enviado ao banco']);
      var aqui = G.E.tela && G.E.tela.id === T; if (aqui) { desenha(); G.acxAviso('Processo de limpeza concluído. Os detalhes estão disponíveis na aba "Histórico de execuções".'); } }, 8000); }
  /* ---------- ouvintes ---------- */
  document.addEventListener('change', function (e) { var x = e.target, k; if (!x || !x.closest || !x.closest('#conteudo [data-lmp]')) return;
    if ((k = x.getAttribute('data-lmp-cat'))) { if (x.checked) S.marc[k] = true; else delete S.marc[k];
      var Z = selecao(); Object.keys(S.esc).forEach(function (q) { if (!Z.pux[q] || S.marc[q]) delete S.esc[q]; }); S.passo = 1; S.calc = false; desenha('#conteudo [data-lmp-cat="' + k + '"]'); return; }
    if ((k = x.getAttribute('data-lmp-esc'))) { if (x.checked) S.esc[k] = true; else delete S.esc[k]; S.passo = 1; desenha('#conteudo [data-lmp-esc="' + k + '"]'); } });
  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#conteudo [data-lmp] [data-lmp-aba]'))) { S.aba = b.getAttribute('data-lmp-aba'); desenha('#conteudo [data-lmp-aba="' + S.aba + '"]'); return; }
    if ((b = t.closest('#conteudo [data-lmp] [data-lmp-fora]'))) { var i = b.getAttribute('data-lmp-fora'); S.abre[i] = !S.abre[i]; desenha('#conteudo [data-lmp-fora="' + i + '"]'); return; }
    if ((b = t.closest('#conteudo [data-lmp] [data-lmp-pg]'))) { if (b.getAttribute('aria-disabled') === 'true') return; var v = b.getAttribute('data-lmp-pg'); S.pg = v === 'ant' ? S.pg - 1 : v === 'prox' ? S.pg + 1 : +v; S.abre = {}; desenha('#conteudo [data-lmp-pg="' + v + '"]'); return; }
    if (!(b = t.closest('[data-lmp-a]')) || b.disabled) return; var a = b.getAttribute('data-lmp-a');
    if (a === 'confirma') { S.passo = 2; S.calc = true; desenha('#conteudo [data-lmp-a="volta"]'); setTimeout(function () { if (S.passo === 2 && S.calc) { S.calc = false; desenha('#conteudo [data-lmp-a="exclui"]'); } }, 900); }
    else if (a === 'volta') { S.passo = 1; S.calc = false; desenha('#conteudo [data-lmp-a="confirma"]'); }
    else if (a === 'exclui') veu();
    else if (a === 'cancela') fecha();
    else if (a === 'olho') { var inp = $('#lmp-senha'); S.ver = !S.ver; inp.type = S.ver ? 'text' : 'password'; b.setAttribute('aria-pressed', String(S.ver)); b.setAttribute('aria-label', S.ver ? 'Ocultar senha' : 'Mostrar senha'); b.title = b.getAttribute('aria-label'); inp.focus(); }
    else if (a === 'senha') confereSenha(); });
  window.addEventListener('keydown', function (e) { var v = $('.ds-dialogo-veu[' + VEU + ']');
    if (v && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fecha(); return; }
    if (v && e.key === 'Enter' && e.target && e.target.id === 'lmp-senha') { e.preventDefault(); confereSenha(); return; }
    var ab = e.target && e.target.closest && e.target.closest('#conteudo [data-lmp] [data-lmp-aba]'); if (ab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); S.aba = S.aba === 'sel' ? 'hist' : 'sel'; desenha('#conteudo [data-lmp-aba="' + S.aba + '"]'); } }, true);
  X.lmp = { pinta: function () {} }; /* a página se redesenha sozinha (o observador do #conteudo, acima) */
  G.solta('lmp'); /* o pedido da tela que esperou este arquivo */
})();
