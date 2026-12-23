/* 19/12/2026 (robô peso: a pasta passou de 505 arquivos): este arquivo leva também conc-mes conc-of3c conc-of3c2, na ordem de carga de antes, sem mudar comportamento. Cada parte guarda a própria chave em MOTOR_EXT; o carregador (fvSob, motor/13-aberto-fatura.js) não carrega o mesmo arquivo duas vezes. */
/* ===== open-finance-conta (sob demanda) ===== OF-3a da paridade D-115 (17/12/2026; pacote FIN-6, AT-6177 na produção 3.90.0). Regra em open-finance.feature.
   A página da conta (Conciliação › a conta) com Open Finance. Carregado pelo bancos.js (M.banc.pinta, na tela «conciliacao»); os dados e os textos da conexão moram no open-finance.js.
   Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/): PCOF = Scripts/Pages/open-finance/paginaContaOpenFinance.js; EE = Scripts/Pages/open-finance/estadoExtrato.js;
   CBD = Areas/Sistema/Views/ConciliacaoBancaria/ConciliacaoBancariaDetalhe.cshtml; BOT = Areas/Sistema/Views/ConciliacaoBancaria/Botoes.cshtml; CNB = Scripts/Pages/open-finance/conectarBanco.js;
   ODB = Areas/Sistema/Views/ConciliacaoBancaria/OpenFinance/OperacaoDoBancoConciliacoesPendentes.cshtml; FLO = Areas/Sistema/Views/ConciliacaoBancaria/FormLancamentoOfxConciliacoesPendentes.cshtml.
   - O selo da conexão ao lado do nome, a ação do selo quando não há faixa, e «Agência … · Conta …» (CBD:10-14, :93-109; PCOF:84-98; EE:182-205).
   - A faixa da conexão acima dos cartões, com Reconectar ou «Já aprovou? Atualizar» só para quem pode gerenciar Open Finance (PCOF:100-121; EE:143-181).
   - O cartão «Saldo no <banco>» com o valor, «Sincronizado hoje às hh:mm» e o Sincronizar; o do Auvo vira «Saldo da <conta>» (CBD:115-121 e :131-132; PCOF:234-449; US-17).
     SIMULAÇÃO: o pedido ao banco não sai do protótipo; «Sincronizando…» dura 3 s e o banco responde. Os limites vêm do serviço (SincronizacaoOpenFinanceDTO.cs:17, roda no serviço
     Auvo.OpenFinance, fora dos repositórios lidos); aqui, 3 pedidos por dia e 1 hora de intervalo contados na sessão. ?exemplo=of-limite-dia e ?exemplo=of-limite-mes mostram os limites.
   - A origem e a operação da linha do banco: «Open Finance» ou «Extrato OFX» e o selo da operação (FLO:62-69; ODB). SIMULAÇÃO: o tipo da operação vem do banco
     (OpenFinanceController.SeloDaOperacao); aqui, da descrição da linha.
   - O arquivo OFX: a conta criada pelo Open Finance não importa OFX (PCOF:194-210); a migrada mostra o período aceito na janela de importação e recusa o arquivo que passa do ponto
     de corte (PCOF:212-232; US-13). SIMULAÇÃO: a data final do arquivo é a maior DTPOSTED ou o DTEND que ele traz.
   - «Migrar para Open Finance» no alto da página e no ⋮ da conta na lista (BOT:19-24; LOF:96-98; CNB:759-807), para quem pode gerenciar Open Finance; abre o cadastro da conta em
     modo de migração ou a janela «Esta conta não pode migrar para o Open Finance» (o open-finance.js e o bancos.js fazem o resto). */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function ex(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  function tela() { return (A.E().tela || {}).id; }
  function semArt(n) { n = String(n || '').trim(); return !n ? 'banco' : /^banco(\s|$)/i.test(n) ? n : 'banco ' + n; }
  function brl(v) { return (v < 0 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function hh(d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function brD(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  var TOM = { atencao: 'background:var(--risco-fundo);color:var(--risco-texto)', aviso: 'background:var(--atencao-fundo);color:var(--atencao-texto)', info: 'background:var(--status-azul-claro);color:var(--texto-primario)' };
  var MUTED = 'font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario);font-weight:400;text-transform:none;letter-spacing:normal';

  /* a conta aberta: o nome sai do título «Conta Corrente: <nome>» (08c, fxConciliacao) */
  function pag() { if (tela() !== 'conciliacao') return null; var m = $('#conteudo .fin-conc[data-fx-conc]'); if (!m || m.hasAttribute('data-fx-cb-lista')) return null;
    var t = (m.querySelector('.fin-cab .fin-tit b') || {}).textContent || '', i = t.indexOf(': '); if (i < 0 || /^Caixa/.test(t)) return null; return { m: m, nome: t.slice(i + 2) }; }

  /* ---------- a faixa (EE:143-181): Atenção, Desconectada, Aguardando aprovação e Instabilidade no banco; «Não foi marcada no banco» fica só no selo ---------- */
  function faixa(e) { var o = e.o, b = o.banco, mot = o.rev ? 'A autorização de compartilhamento foi revogada no banco' : 'A conexão com o banco precisa ser refeita';
    switch (e.estado) {
      case 'atencao': if ((o.dias || 0) < 7) return null; /* a faixa só a partir do 7º dia em Atenção; antes, só o selo e a ação (US-19, NT-07) */
        return { tipo: 'atencao', titulo: 'A conexão com o ' + semArt(b) + ' parou de atualizar em ' + o.desde, texto: mot + '. Reconectar leva cerca de um minuto e nada do que já foi importado ou conciliado muda. Sem ação, a conexão é encerrada em ' + o.encerra + '.', acao: 'Reconectar', bt: true };
      case 'desconectada': return { tipo: 'atencao', titulo: 'A conexão com o banco foi encerrada em ' + o.desde, texto: 'Reconecte a conta para voltar a receber o extrato. Tudo o que já foi importado e conciliado permanece.', acao: 'Reconectar', bt: true };
      case 'aguardando': return { tipo: 'aviso', titulo: 'Aguardando aprovação de outro responsável no ' + semArt(b), texto: e.dica, acao: 'Já aprovou? Atualizar', ic: 'fin-breve' };
      case 'instabilidade': return { tipo: 'info', titulo: 'O Open Finance do ' + semArt(b) + ' está com instabilidade desde ' + o.desde, texto: 'O extrato volta a ser atualizado quando o banco normalizar.' };
      default: return null; } }

  /* ---------- o Sincronizar (PCOF:234-449; US-17) ---------- */
  var SN = {};
  /* os pedidos contam por CONEXÃO (SincronizacaoOpenFinanceDTO.cs:20, PedidosRestantes): as contas da mesma conexão dividem os 3 pedidos do dia */
  function sn(n) { var e = M.of.descreve(n), k = (e && e.o && e.o.cx) || n; return SN[k] || (SN[k] = { rest: ex('of-limite-dia') ? 0 : 3, prox: null, env: '', mes: ex('of-limite-mes') }); }
  function restantes(k) { return k === 1 ? '1 pedido restante hoje' : k + ' pedidos restantes hoje'; }
  function botao(n, e) { var s = sn(n), rot = 'Sincronizar', des = false, dica;
    if (s.env === 'cons') { rot = 'Consultando o banco…'; des = true; dica = ''; }
    else if (s.env || e.estado === 'atualizando') { rot = 'Sincronizando…'; des = true; dica = 'O banco está enviando o extrato. A tela se atualiza sozinha ao terminar.'; }
    else if (s.mes) { des = true; dica = 'Limite mensal atingido. Por regra do Open Finance Brasil, há um máximo de consultas ao extrato por mês. A sincronização volta no próximo mês.'; }
    else if (!s.rest) { des = true; dica = 'Não é possível sincronizar mais hoje: o limite de 3 pedidos por dia foi atingido. A sincronização automática continua 4 vezes por dia, às 6h, 10h, 13h e 16h, e lançamentos do dia podem levar até 24 horas para aparecer.'; }
    else if (s.prox && s.prox > new Date()) dica = 'Próximo pedido aceito às ' + hh(s.prox) + ' · ' + restantes(s.rest);
    else dica = 'Pede ao banco a atualização do extrato · ' + restantes(s.rest) + ' · lançamentos do dia podem levar até 24 h';
    return '<span data-ofc-sinc="" style="text-transform:none;letter-spacing:normal;align-self:flex-start"' + (dica ? ' title="' + esc(dica) + '"' : '') + '><button type="button" class="det-link" data-ofc-sinc-b=""' + (des ? ' disabled aria-disabled="true"' : '') + (dica ? ' aria-label="' + esc(rot + '. ' + dica) + '"' : '') + ' style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)">' +
      '<span aria-hidden="true" style="display:inline-flex">' + A.ic('st-refazer') /* falta no DS o ícone de sincronizar; o mais próximo */.replace('<svg ', '<svg style="width:var(--md-sys-space-16);height:var(--md-sys-space-16)" ') + '</span>' + esc(rot) + '</button></span>'; }
  function sincroniza(n) { var e = M.of.descreve(n), s = sn(n); if (!e || s.env || s.mes || !s.rest) return;
    if (s.prox && s.prox > new Date()) { M.aviso('O intervalo entre uma sincronização e outra é de 1 hora. O próximo pedido será aceito às ' + hh(s.prox) + '.'); return; }
    if (e.estado === 'instabilidade') { s.env = 'cons'; pinta(true); setTimeout(function () { s.env = ''; pinta(true); M.aviso('O Open Finance do ' + semArt(e.o.banco) + ' continua com instabilidade. O extrato volta a ser atualizado quando o banco normalizar.'); }, 1500); return; }
    s.env = 'sinc'; s.rest--; e.o.estado = 'atualizando'; pinta(true);
    setTimeout(function () { var d = new Date(); s.env = ''; s.prox = new Date(d.getTime() + 36e5); e.o.hora = hh(d); if (e.o.saldoBanco == null) e.o.saldoBanco = saldoExtrato(n); if (e.o.estado === 'atualizando') e.o.estado = 'conectada'; pinta(true); }, 3000); }

  /* o saldo que o banco informa: no protótipo, o «Saldo no banco» da conta nos dados de exemplo */
  function saldoExtrato(n) { var cs = ((A.D() || {}).financeiro || {}).conciliacao, c = cs && (cs.contas || []).filter(function (x) { return (x.nome || x.t) === n; })[0], r = c && (c.saldos || []).filter(function (x) { return x[0] === 'Saldo no banco'; })[0];
    return r ? Number(String(r[1]).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.')) : null; }
  /* ---------- a operação da linha do banco (ODB; Translate.resx:27548-27553 e vizinhas, openFinanceOperacao*) ---------- */
  var OPS = [[/^PIX/i, 'Pix'], [/^TED/i, 'TED'], [/^DOC\b/i, 'DOC'], [/TARIFA/i, 'Tarifa'], [/BOLETO/i, 'Boleto'], [/RENDIMENTO/i, 'Rendimento'], [/RESGATE/i, 'Resgate'], [/SAQUE/i, 'Saque'], [/DEP[OÓ]SITO/i, 'Depósito'], [/PORTABILIDADE/i, 'Portabilidade de salário'], [/FOLHA/i, 'Folha de pagamento'], [/CART[AÃ]O/i, 'Cartão'], [/JUROS/i, 'Juros'], [/CONV[EÊ]NIO/i, 'Convênio'], [/TRANSF/i, 'Transferência'], [/CR[EÉ]DITO/i, 'Crédito']];
  function operacao(t) { var r = OPS.filter(function (x) { return x[0].test(t); })[0]; return r ? r[1] : ''; }
  /* «Descrição no banco» (OF-4a, US-16; OperacaoDoBancoConciliacoesPendentes.cshtml:7-11; OpenFinanceController.cs:822-837): o texto como o banco manda, só na linha do Open Finance e só quando difere da descrição
     (sem contar maiúsculas e espaços). DADO DE EXEMPLO: uma linha do Banco do Brasil */
  var ORIG = { '08/10|PIX RECEBIDO · HOSPITAL SÃO LUCAS': 'PIX RECEBIDO HOSPITAL S LUCAS LTDA PARC 2/3' };
  function orig(d, b) { var t = ORIG[d + '|' + b], nz = function (x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }; return t && nz(t) !== nz(b) ? t : ''; }
  function linhas(m, o) {
    [].forEach.call(m.querySelectorAll('#fl-pn-pend .fin-conc-sec .fin-cl'), function (l) { if (l.querySelector('[data-ofc-or]')) return; /* só as linhas do extrato (OF-3b: os Lançamentos do Auvo não são do banco) */ var tt = l.querySelector('.fin-cl-t'), d = (l.querySelector('.fin-cl-d') || {}).textContent || '', b = (tt && tt.querySelector('b') || {}).textContent || '';
      if (!tt || !/^\d{2}\/\d{2}$/.test(d.trim())) return; var iso = '2026-' + d.trim().slice(3) + '-' + d.trim().slice(0, 2), of = !o.corte || iso >= o.corte, op = of ? operacao(b) : '';
      var og = of ? orig(d.trim(), b.trim()) : ''; if (og) tt.insertAdjacentHTML('beforeend', '<span data-ofc-orig="" title="Descrição no banco" style="display:block;' + MUTED + '">' + A.esc(og) + '</span>');
      tt.insertAdjacentHTML('beforeend', '<span data-ofc-or="" style="display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap;' + MUTED + '">' + (op ? M.of.pilula(op, 'cinza') : '') + '<span>' + (of ? 'Open Finance' : 'Extrato OFX') + '</span></span>'); }); }

  /* ---------- Migrar para Open Finance (BOT:19-24; CNB:770-793): o cadastro da própria conta, em modo de migração ---------- */
  function migra(n) { M.of.form.migrar(n, function () { var X = M.cbx && M.cbx(); if (!X) return; var cs = X.cs, i = -1; cs.forEach(function (c, j) { if ((c.nome || c.t) === n) i = j; }); if (i < 0) return;
    X.FX.cbEd = { i: i, nome: n, tipo: 'Conta', saldo: brl(X.saldo(cs[i])) }; M.sob('banc', 'bancos'); M.capAbre('tela|cadastro-contas-bancarias|' + ((X.CB[n] || {}).ed || 'Editar')); }); }

  /* ---------- a página ---------- */
  var olha = false;
  function pinta(forca) { var p = pag(); if (!p) return; if (!M.of) { M.sob('of', 'open-finance'); return; }
    var m = p.m, n = p.nome, e = M.of.descreve(n), pode = M.of.pode();
    if (m.hasAttribute('data-ofc') && !forca) { if (e) linhas(m, e.o); return; } m.setAttribute('data-ofc', '');
    [].forEach.call(m.querySelectorAll('[data-ofc-id],[data-ofc-faixa],[data-ofc-migrar]'), function (x) { x.remove(); });
    var top = m.querySelector('.fin-conc-top'), imp = m.querySelector('[data-fin-msg="Importar extrato (OFX)"]');
    if (!e) { if (top && imp && M.of.form.podeMigrar(n)) imp.insertAdjacentHTML('beforebegin', '<button type="button" class="fin-bt" data-ofc-migrar="">Migrar para Open Finance</button>'); return; }
    var o = e.o, fx = faixa(e), cab = m.querySelector('.fin-cab');
    /* o selo, a ação quando não há faixa, e a agência e a conta */
    var ac = e.acao && pode && !fx ? '<button type="button" class="det-link" data-of-acao="' + esc(e.estado) + '" data-of-conta="' + esc(n) + '">' + esc(e.acao) + '</button>' : '';
    if (cab) cab.insertAdjacentHTML('beforeend', '<p data-ofc-id="" style="margin:0;display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap;' + MUTED + '">' + M.of.pilula(e.texto, e.tom, e.dica) + ac + (o.ag && o.cc ? '<span>Agência ' + esc(o.ag) + ' · Conta ' + esc(o.cc) + '</span>' : '') + '</p>');
    if (fx && cab) cab.insertAdjacentHTML('afterend', '<div role="status" data-ofc-faixa="" style="display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-12) var(--md-sys-space-16);border-radius:var(--canto-caixa);' + TOM[fx.tipo] + '">' +
      A.ic(fx.ic || 'fin-alerta').replace('<svg ', '<svg style="flex:none;width:var(--md-sys-space-24);height:var(--md-sys-space-24)" ') + '<span style="display:flex;flex-direction:column;flex:1"><b>' + esc(fx.titulo) + '</b><span>' + esc(fx.texto) + '</span></span>' +
      (fx.acao && pode ? '<button type="button" class="' + (fx.bt ? 'fin-bt' : 'det-link') + '" data-of-acao="' + esc(e.estado) + '" data-of-conta="' + esc(n) + '">' + esc(fx.acao) + '</button>' : '') + '</div>');
    /* os cartões: «Saldo da <conta>» e «Saldo no <banco>» com o Sincronizar nos estados Conectada, Atualizando e Instabilidade no banco (US-17) */
    [].forEach.call(m.querySelectorAll('.fin-conc-saldos > div'), function (dv) { var r = dv.querySelector('span'), t = r && r.textContent.trim();
      if (t === 'Saldo no sistema' || dv.hasAttribute('data-ofc-auvo')) { dv.setAttribute('data-ofc-auvo', ''); r.textContent = 'Saldo da ' + n; }
      else if (t === 'Saldo no banco' || dv.hasAttribute('data-ofc-banco')) { dv.setAttribute('data-ofc-banco', ''); r.textContent = 'Saldo no ' + semArt(o.banco);
        var v = dv.querySelector('b'); if (v) { v.textContent = o.saldoBanco != null ? brl(o.saldoBanco) : '—'; if (o.saldoBanco == null) v.className = ''; } /* antes da primeira sincronização, «—» (PCOF:342-345) */
        [].forEach.call(dv.querySelectorAll('[data-ofc-sinc],[data-ofc-em]'), function (x) { x.remove(); });
        if (/^(conectada|atualizando|instabilidade)$/.test(e.estado)) r.insertAdjacentHTML('afterend', botao(n, e));
        if (o.hora) dv.insertAdjacentHTML('beforeend', '<span data-ofc-em="" style="' + MUTED + '">' + esc('Sincronizado hoje às ' + o.hora) + '</span>'); } });
    /* o OFX: a criada não importa; a migrada só para antes do ponto de corte */
    if (imp && o.entrada === 'Criada') imp.remove();
    linhas(m, o); }
  /* a janela de importação (08c, fxOfx): o período aceito na conta migrada */
  function janelaOfx() { var a = $('#cr-aba[data-fx-ofx]'), p = pag(); if (!a || !p || !M.of || a.querySelector('[data-ofc-ofx]')) return; var o = (M.of.descreve(p.nome) || {}).o; if (!o || o.entrada !== 'Migrada' || !o.corte) return;
    var alvo = a.querySelector('.cr-corpo, .cr-cont, form, section') || a; alvo.insertAdjacentHTML('afterbegin', '<p data-ofc-ofx="" role="note" style="margin:0 0 var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);' + TOM.info + '">Esta conta recebe o extrato pelo Open Finance. Arquivos OFX só são aceitos para períodos anteriores a ' + esc(brD(o.corte)) + '.</p>'); }
  var passa = false;
  window.addEventListener('change', function (e) { var f = e.target; if (passa || !f || f.id !== 'fx-ofx-arq') return; var p = pag(), o = p && M.of && (M.of.descreve(p.nome) || {}).o, fl = f.files && f.files[0]; if (!o || o.entrada !== 'Migrada' || !o.corte || !fl) return;
    e.stopImmediatePropagation(); var rd = new FileReader();
    rd.onload = function () { var tx = String(rd.result || ''), ds = (tx.match(/<(DTPOSTED|DTEND)>\s*(\d{8})/g) || []).map(function (x) { var d = x.replace(/\D/g, '').slice(-8); return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8); }).sort(), fim = ds[ds.length - 1];
      var er = document.getElementById('fx-ofx-arq-ofc'); if (er) er.remove();
      if (fim && fim >= o.corte) { f.value = ''; f.insertAdjacentHTML('afterend', '<p id="fx-ofx-arq-ofc" role="alert" style="margin:var(--md-sys-space-8) 0 0;color:var(--erro-texto, var(--risco-texto))">Esta conta recebe o extrato pelo Open Finance. O arquivo vai até ' + esc(brD(fim)) + ' e só são aceitos arquivos com período anterior a ' + esc(brD(o.corte)) + ', para completar o histórico antigo.</p>'); return; }
      passa = true; try { f.dispatchEvent(new Event('change', { bubbles: true })); } finally { passa = false; } };
    rd.readAsText(fl); }, true);
  /* o ⋮ da conta na lista (08c, data-fx-cb-menu): Migrar para Open Finance logo depois de Editar (LOF:96-98) */
  function menuLista() { if (tela() !== 'conciliacao' || !M.of) return; [].forEach.call(document.querySelectorAll('[data-fx-cb-menu]'), function (mn) { if (mn.querySelector('[data-ofc-migrar-i]')) return; var X = M.cbx && M.cbx(), c = X && X.cs[+mn.getAttribute('data-fx-cb-menu')], n = c && (c.nome || c.t);
    if (!n || !M.of.form.podeMigrar(n)) return; var ed = mn.querySelector('[data-fx-cb-ed]'); if (ed) ed.insertAdjacentHTML('afterend', '<button type="button" role="menuitem" data-ofc-migrar-i="' + esc(n) + '">Migrar para Open Finance</button>'); }); }
  window.addEventListener('click', function (e) { var t = e.target; if (!t.closest) return; var b;
    if ((b = t.closest('#conteudo [data-ofc-sinc-b]'))) { e.preventDefault(); var p = pag(); if (p && !b.disabled) sincroniza(p.nome); return; }
    if ((b = t.closest('#conteudo [data-ofc-migrar]'))) { e.preventDefault(); var p2 = pag(); if (p2) migra(p2.nome); return; }
    if ((b = t.closest('[data-ofc-migrar-i]'))) { e.preventDefault(); e.stopImmediatePropagation(); var mn = b.closest('[data-fx-cb-menu]'); if (mn) mn.remove(); migra(b.getAttribute('data-ofc-migrar-i')); } }, true);
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); janelaOfx(); menuLista(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  M.ofc = { pinta: function () { pinta(); janelaOfx(); menuLista(); } };
  M.ofc.pinta();
})();
/* ===== conc-mes (sob demanda) ===== OF-3b da paridade D-115 (18/12/2026; pacote FIN-6, AT-6177 e AT-7101 na produção 3.90.0). Regra em conciliacao.feature, cenários marcados
   «decisão da conferência sob a D-113, 17/12» (pontos 1, 2, 6, 7 e 20). Carregado pelo bancos.js (M.banc.pinta, na tela «conciliacao»), com o conc-pendentes.js (ponto 3, o filtro).
   Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/): CBD = Areas/Sistema/Views/ConciliacaoBancaria/ConciliacaoBancariaDetalhe.cshtml; CUI = Scripts/Pages/conciliacao-bancaria/conciliacaoUi.js;
   LAN = Areas/Sistema/Views/ConciliacaoBancaria/Lancamentos.cshtml; T = App_GlobalResources/Translate.resx.
   - 1. Um mês por vez nas abas, com as setas e o mês ao lado das abas (CBD:155-165; CUI:75-142); a página abre no mês de hoje. O recorte das linhas do extrato é aqui (M.concMes, chamado
     pelo 08-financeiro.js); as abas seguem o mesmo mês. Os cartões do alto seguem o mês: num mês passado, o saldo no fim dele.
   - 2. «Buscar pendência» com o total de todos os meses e a dica «N pendências em M meses»; cada clique vai ao próximo mês com pendência, só com o que falta conciliar; sem
     pendência, «Tudo conciliado. Nenhuma conciliação pendente nesta conta.» (CBD:155-159; CUI:1840-1854, :2011-2066; T:27218-27225).
   - 6. Movimentações ocultas: a seção aparece sempre que há item oculto no mês, também os que vêm dos dados, 10 por página (MovimentacoesOcultas.cshtml; movimentacoesOcultas.js).
   - 7. Os cartões com o texto da produção (CBD:84-142; CUI:156-190; T:17131-17135, :27206-27216): «saldo inicial + recebimentos, pagamentos e transferências registrados»; a diferença
     com «Saldos conferidos», «Resolva as conciliações pendentes antes de ajustar os saldos» ou «Tudo conciliado, mas os saldos ainda não batem»; «Ajustar saldos» dentro do cartão da
     diferença, só com diferença e sem pendência (CBD:129, :139), fora da conta com Open Finance (CUI:146-150, o Conferir saldos do OF-3c). Sai do «Mais opções».
   - 20. Lançamentos por dia, com o «Saldo final do dia» do Auvo e do banco em todos os dias e o selo «Saldos divergentes», com a diferença do dia dentro (LAN:31-41, :100-127;
     T tcoreConciliacaoBancariaTxtAlertaSaldosAuvoEContaBancariaDivergentes). A «Diferença por dia» (D-32) vira o valor do selo e sai do alto.
   O seletor de período do alto da tela (o da área do Financeiro) não filtra a conta: na página da conta ele sai, e o mês ao lado das abas o substitui.
   DADO DE EXEMPLO: ?exemplo=conc-meses põe no Banco do Brasil duas linhas sem correspondência em setembro e doze linhas ocultas em setembro (aplicação e resgate automáticos, que se
   anulam), para ver o Buscar pendência passar de um mês a outro e a paginação das ocultas. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function ex(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  function tela() { return (A.E().tela || {}).id; }
  function TX(x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); }
  function txt(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function some(e, v) { if (!e) return; if (e.hidden !== v) e.hidden = v; var d = v ? 'none' : ''; if (e.style.display !== d) e.style.display = d; }
  function num(t) { var s = String(t || ''), n = s.replace(/[^\d,]/g, '').replace(',', '.'); return n ? (/^\s*[−-]/.test(s) || /[−-]\s*R\$/.test(s) ? -1 : 1) * Math.round(parseFloat(n) * 100) / 100 : 0; }
  function brl(v) { return (v < -0.004 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function hoje() { return String((A.D() || {}).HOJE || '2026-10-09').slice(0, 10); }
  function iso(d) { d = String(d || '').trim(); var m = /^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/.exec(d); return m ? (m[3] || '2026') + '-' + m[2] + '-' + m[1] : ''; }
  function ym(i) { return String(i || '').slice(0, 7); }
  function rotMes(k, cap) { var t = MESES[+k.slice(5, 7) - 1] + ' de ' + k.slice(0, 4); return cap ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function anda(k, n) { var a = +k.slice(0, 4), m = +k.slice(5, 7) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + '-' + ('0' + (m + 1)).slice(-2); }
  function fimMes(k) { return k + '-' + ('0' + new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate()).slice(-2); }
  function X() { return M.cbx && M.cbx(); }

  /* o mês de cada conta: abre no de hoje (CUI:79-91; a página abre no mês atual) */
  var MES = {}, LAST = {}, BUSCA = { i: -1 };
  function mesDe(n) { return MES[n] || ym(hoje()); }
  function noMes(d, n) { return ym(iso(d)) === mesDe(n); }

  /* ---------- o exemplo de vários meses ---------- */
  var BB = 'Banco do Brasil · 12345-6', SEMEOU = false;
  function semeia() { if (SEMEOU || !ex('conc-meses')) return; var x = X(), cs = x && x.cs, c = cs && cs.filter(function (k) { return (k.nome || k.t) === BB; })[0]; if (!c) return; SEMEOU = true;
    var sem = (c.secoes || []).filter(function (s) { return s.titulo === 'Sem correspondência'; })[0], mod = sem && sem.linhas[0]; if (!sem || !mod) return;
    var lin = function (d, t, v, sub) { var s = /^[−-]/.test(v); return Object.assign({}, mod, { data: d, titulo: t, sub: sub || 'Nenhuma parcela ou conta com este valor', valor: v, saida: s }); };
    sem.linhas.push(lin('22/09', 'TARIFA PACOTE DE SERVIÇOS', '−R$ 39,90'), lin('26/09', 'PIX RECEBIDO · CONDOMÍNIO JARDINS', 'R$ 620,00'));
    var O = x.FX.ocultos[BB] = x.FX.ocultos[BB] || {};
    [3, 5, 9, 12, 16, 19].forEach(function (d) { var dd = ('0' + d).slice(-2) + '/09';
      [[dd, 'APLICAÇÃO AUTOMÁTICA · CDB', '−R$ 2.000,00'], [dd, 'RESGATE AUTOMÁTICO · CDB', 'R$ 2.000,00']].forEach(function (p) { sem.linhas.push(lin(p[0], p[1], p[2], 'Aplicação e resgate automáticos'));
        O[p[0] + '|' + p[1]] = { k: p[0] + '|' + p[1], i: 0, d: p[0], t: p[1], v: p[2] }; }); });
    if (tela() === 'conciliacao' && $('#conteudo .fin-conc[data-fx-conc]')) x.desenha(); }

  /* ---------- 1. o recorte do mês (chamado pelo 08-financeiro.js, finConciliacao) ---------- */
  M.concMes = function (c) { if (!c || tela() !== 'conciliacao') return c; LAST[c.nome] = c; var n = c.nome, f = function (l) { return noMes(l.data, n); };
    return Object.assign({}, c, { conciliados: c.conciliados ? c.conciliados.filter(f) : c.conciliados, secoes: (c.secoes || []).map(function (s) { return Object.assign({}, s, { linhas: (s.linhas || []).filter(f) }); }) }); };

  /* as linhas do extrato da conta, com o que cada uma é agora: oculta, criada e conciliada, pendente (sem par ou com sugestão) ou conciliada */
  function extrato(n) { var x = X(), c = LAST[n] || (x && (x.cs || []).filter(function (k) { return (k.nome || k.t) === n; })[0]); if (!c || !x) return []; /* sem o recorte guardado, a conta inteira (registrarPendenciasDoMes, comAcao) */ var oc = x.FX.ocultos[n] || {}, cr = (x.FX.criados || {})[n] || {}, pg = x.FX.pagos[n] || {}, r = []; /* pg (D-159): a conciliação desfeita, com o pagamento na conta, não faz diferença de saldo */
    (c.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (l) { var k = l.data + '|' + l.titulo;
      r.push({ iso: iso(l.data), v: num(l.valor), oc: !!oc[k], pend: !oc[k] && !cr[k] && (s.titulo === 'Sem correspondência' || s.titulo === 'Sugestões'), sug: s.titulo === 'Sugestões', pg: !!pg[k] }); }); });
    (c.conciliados || []).forEach(function (l) { r.push({ iso: iso(l.data), v: num(l.valor), oc: false, pend: false }); }); return r; }
  function pendPorMes(n) { var r = {}; extrato(n).forEach(function (l) { if (l.pend && l.iso) r[ym(l.iso)] = (r[ym(l.iso)] || 0) + 1; }); if (M.ofRev) M.ofRev(n).forEach(function (i) { r[ym(i)] = (r[ym(i)] || 0) + 1; }); return r; } /* a revisão do Open Finance conta (OF-3c, conc-of3c2.js) */
  function totPend(n) { var p = pendPorMes(n); return Object.keys(p).reduce(function (a, k) { return a + p[k]; }, 0); }

  /* a página da conta aberta */
  function pag() { if (tela() !== 'conciliacao') return null; var m = $('#conteudo .fin-conc[data-fx-conc]'); if (!m || m.hasAttribute('data-fx-cb-lista')) return null;
    var t = TX(m.querySelector('.fin-cab .fin-tit b')), i = t.indexOf(': '); if (i < 0) return null; return { m: m, nome: t.slice(i + 2), caixa: /^Caixa/.test(t) }; }
  function ofConta(n) { var e = M.of && M.of.descreve && M.of.descreve(n); return e && e.o; }

  /* ---------- 1 e 2. o mês e o Buscar pendência, ao lado das abas ---------- */
  var BT = 'display:inline-flex;align-items:center;justify-content:center;min-width:var(--md-sys-space-40);min-height:var(--md-sys-space-40);border:0;background:none;border-radius:var(--md-sys-shape-corner-full);cursor:pointer;color:var(--texto-principal)';
  function barra(p) { var ab = p.m.querySelector('[data-fl-abas]'); if (!ab) return; var ln = p.m.querySelector('[data-cm-linha]');
    if (!ln) { ab.insertAdjacentHTML('beforebegin', '<div data-cm-linha="" style="display:flex;align-items:flex-end;gap:var(--md-sys-space-16);flex-wrap:wrap;border-bottom:1px solid var(--borda-sutil)"></div>'); ln = p.m.querySelector('[data-cm-linha]');
      ab.style.borderBottom = '0'; ab.style.flex = '1'; ln.appendChild(ab);
      ln.insertAdjacentHTML('beforeend', '<div data-cm-bar="" style="display:flex;align-items:center;gap:var(--md-sys-space-8);padding-bottom:var(--md-sys-space-4)">' +
        (p.caixa ? '' : '<button type="button" class="cr-b0" data-cm-busca="" title="Mostra só o que falta conciliar, um mês com pendência por vez" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8)">' + A.ic('busca') + '<span>Buscar pendência</span><span data-cm-qtd="" style="min-width:var(--md-sys-space-20);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-full);background:var(--risco-texto);color:var(--texto-sobre-acao, #fff);font-size:var(--md-sys-typescale-label-small-size);line-height:var(--md-sys-space-20);text-align:center"></span></button>') +
        '<span role="group" aria-label="Mês" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-full);padding:0 var(--md-sys-space-4)">' +
        '<button type="button" data-cm-mes="-1" aria-label="Mês anterior" title="Mês anterior" style="' + BT + '">‹</button>' +
        '<button type="button" data-cm-escolhe="" title="Escolher o mês" aria-haspopup="dialog" style="' + BT + ';font-weight:600;padding:0 var(--md-sys-space-8)"><span data-cm-rot=""></span></button>' +
        '<input type="month" data-cm-pick="" tabindex="-1" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">' +
        '<button type="button" data-cm-mes="1" aria-label="Mês seguinte" title="Mês seguinte" style="' + BT + '">›</button></span></div>'); }
    var k = mesDe(p.nome); txt(ln.querySelector('[data-cm-rot]'), rotMes(k, true)); var es = ln.querySelector('[data-cm-escolhe]'); if (es.getAttribute('aria-label') !== 'Mês: ' + rotMes(k) + '. Escolher o mês') es.setAttribute('aria-label', 'Mês: ' + rotMes(k) + '. Escolher o mês');
    var q = ln.querySelector('[data-cm-qtd]'); if (q) { var pm = pendPorMes(p.nome), t = totPend(p.nome), nm = Object.keys(pm).length, dica = t + (t === 1 ? ' pendência' : ' pendências') + ' em ' + nm + (nm === 1 ? ' mês' : ' meses');
      txt(q, String(t)); some(q, !t); if (q.title !== dica) { q.title = dica; q.setAttribute('aria-label', dica); } } }
  function vaiMes(n, k) { MES[n] = k; var x = X(); if (x) x.desenha(); }
  function buscaPend(p) { var pm = pendPorMes(p.nome), L = Object.keys(pm).sort();
    if (!L.length) { M.aviso('Tudo conciliado. Nenhuma conciliação pendente nesta conta.'); return; }
    var at = mesDe(p.nome), pos = L.indexOf(at); if (BUSCA.n !== p.nome) BUSCA = { n: p.nome, i: -1 };
    BUSCA.i = BUSCA.i === -1 && pos >= 0 ? pos : L.length === 1 ? 0 : (BUSCA.i + 1) % L.length;
    var alvo = L[BUSCA.i], soRev = !extrato(p.nome).some(function (l) { return l.pend && l.iso && ym(l.iso) === alvo; }); /* o mês só com revisões abre em «Revisar» (focarPendenciasDoMes, CUI:1976-1984) */
    if (M.cpen && M.cpen.soPendentes) M.cpen.soPendentes(soRev); /* «Mostra só o que falta conciliar»: A conciliar, sem os outros filtros (CUI:1012-1021) */
    var tb = $('#conteudo [data-fl-tab="pend"]'); if (tb && tb.getAttribute('aria-selected') !== 'true') tb.click();
    if (L[BUSCA.i] !== at) vaiMes(p.nome, L[BUSCA.i]); else if (M.cpen) M.cpen.pinta();
    setTimeout(function () { var b = $('#conteudo [data-cm-busca]'); if (b) b.focus(); }, 0); }

  /* ---------- 7. os cartões ---------- */
  var LEG = 'font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario);font-weight:400;text-transform:none;letter-spacing:normal';
  function cartoes(p) { var bx = p.m.querySelector('.fin-conc-saldos'); if (!bx) return; var dv = [].slice.call(bx.children), C = {};
    dv.forEach(function (d) { var k = d.getAttribute('data-cm-k'), r = TX(d.querySelector('span'));
      if (!k) { k = d.hasAttribute('data-ofc-banco') || r === 'Saldo no banco' ? 'banco' : d.hasAttribute('data-ofc-auvo') || r === 'Saldo no sistema' ? 'sis' : r === 'Diferença' ? 'dif' : ''; if (!k) return;
        d.setAttribute('data-cm-k', k); d.setAttribute('data-cm-v0', String(num(TX(d.querySelector('b'))))); }
      C[k] = d; });
    var o = ofConta(p.nome), n = p.nome, k = mesDe(n), passado = k < ym(hoje()), fim = fimMes(k), L = extrato(n);
    var b0 = C.banco ? (o ? (o.saldoBanco != null ? o.saldoBanco : null) : +C.banco.getAttribute('data-cm-v0')) : null, s0 = C.sis ? +C.sis.getAttribute('data-cm-v0') : null, d0 = C.dif ? +C.dif.getAttribute('data-cm-v0') : null;
    var depois = function (f) { return L.filter(function (l) { return l.iso > fim && f(l); }).reduce(function (a, l) { return a + l.v; }, 0); };
    var bk = b0, dk = d0, sk = s0; if (passado) { if (b0 != null) bk = Math.round((b0 - depois(function (l) { return !l.oc; })) * 100) / 100; if (d0 != null) dk = Math.round((d0 - depois(function (l) { return l.pend && !l.pg; })) * 100) / 100;
      if (s0 != null) sk = bk != null && dk != null ? Math.round((bk - dk) * 100) / 100 : s0; }
    else if (o && M.ofConf) { var dz = M.ofConf.dif(n); if (dz != null) { dk = dz; if (bk != null) sk = Math.round((bk - dk) * 100) / 100; } } /* OF-3c: o ajuste do saldo inicial do Conferir saldos */
    var em = passado ? 'No fim de ' + rotMes(k) : '';
    [['banco', bk], ['sis', sk]].forEach(function (z) { var d = C[z[0]]; if (!d) return; var b = d.querySelector('b'); if (b && z[1] != null) txt(b, brl(z[1]));
      var f = d.querySelector('[data-cm-em]'); if (em && !f) { d.insertAdjacentHTML('beforeend', '<span data-cm-em="" style="' + LEG + '"></span>'); f = d.querySelector('[data-cm-em]'); } if (f) { txt(f, em); some(f, !em); }
      var oe = d.querySelector('[data-ofc-em]'); if (oe) some(oe, !!em); });
    if (C.sis && !C.sis.querySelector('[data-cm-leg]')) C.sis.insertAdjacentHTML('beforeend', '<span data-cm-leg="" style="' + LEG + '">saldo inicial + recebimentos, pagamentos e transferências registrados</span>');
    if (!C.dif) return; var dd = C.dif, lb = dd.querySelector('span'), vb = dd.querySelector('b'); txt(lb, 'Diferença de saldo entre a conta bancária e o Auvo');
    if (vb && dk != null) { txt(vb, brl(dk)); vb.classList.toggle('aten', Math.abs(dk) >= 0.005); }
    var pend = totPend(n) > 0, zero = dk == null || Math.abs(dk) < 0.005, est = zero ? 'Saldos conferidos' : pend ? 'Resolva as conciliações pendentes antes de ajustar os saldos' : 'Tudo conciliado, mas os saldos ainda não batem';
    if (o && M.ofConf && !passado) est = M.ofConf.estado(n) || est; /* OF-3c: na conta com Open Finance, o texto do Conferir saldos (CS:578-611) */
    var ac = dd.querySelector('[data-cm-acoes]'); if (!ac) { dd.insertAdjacentHTML('beforeend', '<div data-cm-acoes="" style="display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap"><span data-cm-est="" role="status" style="' + LEG + ';flex:1"></span></div>'); ac = dd.querySelector('[data-cm-acoes]'); }
    txt(ac.querySelector('[data-cm-est]'), est);
    var pode = !zero && !pend && !o, aj = ac.querySelector('[data-cm-aj]'); /* CBD:129: com diferença, sem pendência e fora da conta com Open Finance */
    if (o && M.ofConf && !passado) M.ofConf.acoes(ac, n);
    if (pode && !aj) ac.insertAdjacentHTML('beforeend', '<button type="button" class="cr-b0" data-fx-ajusta="" data-cm-aj="" title="Ajustar saldos da conta">Ajustar saldos</button>'); else if (!pode && aj) aj.remove(); }

  /* o alto da conta corrente: «Ajustar saldos» sai do «Mais opções» (vai ao cartão da diferença) e a «Diferença por dia» sai (vira o selo dos Lançamentos) */
  function alto(p) { if (p.caixa) return; [].forEach.call(p.m.querySelectorAll('[data-fx-ajusta]:not([data-cm-aj]), [data-fin-msg="Diferença por dia"]'), function (b) { b.remove(); });
    var per = $('#conteudo > .agl-per'); if (per) some(per, true); } /* o período da área não filtra a conta: o mês ao lado das abas o substitui */

  /* ---------- 6. as ocultas do mês, 10 por página ---------- */
  var PAG = {};
  function ocultas(p) { var s = p.m.querySelector('[data-fx-ocultas]'); if (!s) return; var n = p.nome, ls = [].slice.call(s.querySelectorAll('.fin-cl[data-fx-oc-l]'));
    var sig = n + '|' + mesDe(n) + '|' + (PAG[n + '|' + mesDe(n)] || 1); if (s.getAttribute('data-cm-sig') === sig) { marca(s); return; } s.setAttribute('data-cm-sig', sig); /* uma vez por desenho: refazer a cada pintura realimenta o observador */
    ls.forEach(function (l) { if (!noMes(TX(l.querySelector('.fin-cl-d')), n)) l.remove(); }); ls = [].slice.call(s.querySelectorAll('.fin-cl[data-fx-oc-l]'));
    if (!ls.length) { s.remove(); return; }
    ls.sort(function (a, b) { return iso(TX(a.querySelector('.fin-cl-d'))) < iso(TX(b.querySelector('.fin-cl-d'))) ? -1 : 1; });
    var tot = ls.length, np = Math.ceil(tot / 10), ch = n + '|' + mesDe(n), pg = Math.min(PAG[ch] || 1, np); PAG[ch] = pg;
    ls.forEach(function (l, i) { if (i < (pg - 1) * 10 || i >= pg * 10) l.remove(); else s.appendChild(l); });
    var c = s.querySelector('header > span'); txt(c, String(tot));
    var ft = s.querySelector('[data-cm-oc-pg]'); if (ft) ft.remove();
    if (np > 1) s.insertAdjacentHTML('beforeend', '<nav data-cm-oc-pg="" aria-label="Páginas das movimentações ocultas" style="display:flex;align-items:center;justify-content:flex-end;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-16)">' +
      '<button type="button" class="ds-botao-texto" data-cm-oc-ir="-1"' + (pg === 1 ? ' aria-disabled="true"' : '') + '>Anterior</button><span role="status">Página ' + pg + ' de ' + np + '</span>' +
      '<button type="button" class="ds-botao-texto" data-cm-oc-ir="1"' + (pg === np ? ' aria-disabled="true"' : '') + '>Próxima</button></nav>');
    if (!s.querySelector('[data-cm-oc-tx]')) { var h = s.querySelector('header'); if (h) h.insertAdjacentHTML('afterend', '<p data-cm-oc-tx="" style="margin:0;padding:var(--md-sys-space-8) var(--md-sys-space-16);' + LEG + '">Lançamentos do banco que não entram na conciliação. Restaurar devolve o lançamento para as conciliações pendentes.</p>'); }
    marca(s); }
  function marca(s) { if (s.querySelector('[data-fx-oc-cx]')) { var cs = [].slice.call(s.querySelectorAll('[data-fx-oc-cx]')), k = cs.filter(function (x) { return x.checked; }).length, td = s.querySelector('[data-fx-oc-todos]'); if (td) { td.checked = k === cs.length; td.indeterminate = k > 0 && k < cs.length; } } }

  /* o mês sem nenhum lançamento do banco (CUI:930-933) */
  function vazio(p) { var pn = p.m.querySelector('#fl-pn-pend'); if (!pn) return; var tem = !!pn.querySelector('.fin-conc-sec .fin-cl, [data-fx-concil]'), v = pn.querySelector('[data-cm-vazio]'), sc = pn.querySelector('.fin-conc-sec[aria-label="Sem correspondência"]');
    if (!tem) { if (sc) some(sc, true); var t = 'Nenhum lançamento do banco em ' + rotMes(mesDe(p.nome)) + '.'; if (!v) pn.insertAdjacentHTML('beforeend', '<section class="ds-vazio" data-ds="Estado vazio" data-cm-vazio=""><p class="ds-vazio-tx"></p></section>'); txt(pn.querySelector('[data-cm-vazio] p'), t); }
    else { if (v) v.remove(); } }

  /* ---------- 20. os Lançamentos por dia ---------- */
  function lancamentos(p) { var pl = p.m.querySelector('[data-fl-pn="lanc"]'), sec = pl && pl.querySelector('[data-fl-lanc]'); if (!sec || sec.getAttribute('data-cm-k') === mesDe(p.nome)) return; sec.setAttribute('data-cm-k', mesDe(p.nome));
    var n = p.nome, ls = [].slice.call(sec.querySelectorAll('.fin-cl[data-fl-l]')), L = extrato(n), dias = {};
    ls.forEach(function (l) { var d = TX(l.querySelector('.fin-cl-d')); if (!noMes(d, n)) { l.remove(); return; } (dias[iso(d)] = dias[iso(d)] || []).push(l); });
    var ks = Object.keys(dias).sort().reverse(), cnt = sec.querySelector('header > span'); txt(cnt, String(ks.reduce(function (a, k) { return a + dias[k].length; }, 0)));
    if (!ks.length) { if (!sec.querySelector('.ds-vazio')) sec.insertAdjacentHTML('beforeend', '<section class="ds-vazio" data-ds="Estado vazio"><p class="ds-vazio-tx">Nenhum lançamento do Auvo nesta conta em ' + esc(rotMes(mesDe(n))) + '.</p></section>'); return; }
    var C = {}; [].forEach.call(p.m.querySelectorAll('.fin-conc-saldos > [data-cm-k]'), function (d) { C[d.getAttribute('data-cm-k')] = +d.getAttribute('data-cm-v0'); });
    var o = ofConta(n), b0 = o ? o.saldoBanco : C.banco, d0 = C.dif, s0 = C.sis;
    var ate = function (dia, f) { return L.filter(function (l) { return l.iso > dia && f(l); }).reduce(function (a, l) { return a + l.v; }, 0); };
    ks.forEach(function (k) { var bloco = document.createElement('div'); bloco.setAttribute('data-cm-dia', k); bloco.style.cssText = 'display:flex;flex-direction:column;border-top:1px solid var(--borda-sutil)';
      var auvo = s0, banco = null, dif = null; if (!p.caixa && b0 != null && d0 != null) { banco = Math.round((b0 - ate(k, function (l) { return !l.oc; })) * 100) / 100; dif = Math.round((d0 - ate(k, function (l) { return l.pend && !l.pg; })) * 100) / 100; auvo = Math.round((banco - dif) * 100) / 100; }
      else if (s0 != null) auvo = s0;
      var div = dif != null && Math.abs(dif) >= 0.005, dm = k.slice(8, 10) + '/' + k.slice(5, 7);
      bloco.innerHTML = '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-16)"><b>' + dm + '</b>' +
        (div ? '<span data-cm-diverge="" title="O saldo da conta bancária e o saldo da conta Auvo estão divergentes, realize a conferência!" style="padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--atencao-fundo);color:var(--atencao-texto);' + LEG.replace('color:var(--texto-secundario);', '') + '">Saldos divergentes · ' + esc(brl(dif)) + '</span>' : '') + '</div>';
      dias[k].forEach(function (l) { bloco.appendChild(l); });
      bloco.insertAdjacentHTML('beforeend', '<div data-cm-saldo-dia="" style="display:flex;justify-content:flex-end;gap:var(--md-sys-space-24);padding:var(--md-sys-space-8) var(--md-sys-space-16);background:var(--fundo-superficie-2, var(--fundo-pagina));' + LEG + '"><span>Saldo final do dia</span>' +
        (p.caixa ? '<span>' + esc(brl(auvo)) + '</span>' : '<span>Auvo <b style="color:var(--texto-principal)">' + esc(auvo != null ? brl(auvo) : '—') + '</b></span><span>Banco <b style="color:var(--texto-principal)">' + esc(banco != null ? brl(banco) : '—') + '</b></span>') + '</div>');
      sec.appendChild(bloco); }); }

  /* ---------- tudo, depois de cada desenho ---------- */
  function pinta() { semeia(); var p = pag(); if (!p) return; barra(p); alto(p); cartoes(p); ocultas(p); vazio(p); lancamentos(p); }
  var olha = false;
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('click', function (e) { var t = e.target, b, p; if (!t || !t.closest || !(p = pag())) return;
    if ((b = t.closest('#conteudo [data-cm-mes]'))) { e.preventDefault(); vaiMes(p.nome, anda(mesDe(p.nome), +b.getAttribute('data-cm-mes'))); setTimeout(function () { var f = $('#conteudo [data-cm-mes="' + b.getAttribute('data-cm-mes') + '"]'); if (f) f.focus(); }, 0); return; }
    if ((b = t.closest('#conteudo [data-cm-escolhe]'))) { e.preventDefault(); var i = p.m.querySelector('[data-cm-pick]'); if (!i) return; i.value = mesDe(p.nome); try { i.showPicker(); } catch (x) { i.style.pointerEvents = 'auto'; i.focus(); } return; }
    if ((b = t.closest('#conteudo [data-cm-busca]'))) { e.preventDefault(); buscaPend(p); return; }
    if ((b = t.closest('#conteudo [data-cm-oc-ir]'))) { e.preventDefault(); if (b.getAttribute('aria-disabled') === 'true') return; var ch = p.nome + '|' + mesDe(p.nome); PAG[ch] = (PAG[ch] || 1) + +b.getAttribute('data-cm-oc-ir'); var x = X(); if (x) x.desenha();
      setTimeout(function () { var f = $('#conteudo [data-cm-oc-ir="' + b.getAttribute('data-cm-oc-ir') + '"]:not([aria-disabled])') || $('#conteudo [data-fx-oc-cab]'); if (f) f.focus(); }, 0); return; }
    if (t.closest('#conteudo [data-fl-tab="lanc"]')) setTimeout(pinta, 0); }, true);
  window.addEventListener('change', function (e) { var i = e.target, p; if (!i || !i.matches || !i.matches('#conteudo [data-cm-pick]') || !(p = pag())) return; if (/^\d{4}-\d{2}$/.test(i.value)) vaiMes(p.nome, i.value); }, true);
  M.cmes = { pinta: pinta, mes: function (n) { return mesDe(n); }, noMes: noMes, rot: rotMes };
  pinta();
})();
/* ===== conc-of3c (sob demanda) ===== OF-3c da paridade D-115 (18/12/2026; pacote FIN-6, AT-6177 na produção 3.90.0). Regra em conciliacao.feature, cenários marcados «OF-3c».
   Carregado pelo bancos.js (M.banc.pinta, na tela «conciliacao»), depois do conc-mes.js. Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/): CUI = Scripts/Pages/conciliacao-bancaria/conciliacaoUi.js;
   CP = Scripts/Pages/conciliacao-bancaria/conciliacoesPendentes.js; BOT = Areas/Sistema/Views/ConciliacaoBancaria/Botoes.cshtml; MCC = Areas/Sistema/Views/ConfiguracaoConciliacaoBancaria/ModalConfiguracaoConciliacaoBancaria.cshtml;
   MHC = Scripts/Pages/historico-conciliacao-bancaria/modalHistoricoConciliacaoBancaria.js; T = App_GlobalResources/Translate.resx.
   - 4. «Ocultar» também na linha do extrato com sugestão ainda não conciliada (FormLancamentoOfxConciliacoesPendentes.cshtml:46-50). O clique é o do 08c (a pergunta, o Desfazer e as Movimentações ocultas).
   - 8. «Importar extrato (OFX)» desligado na conta corrente sem instituição financeira, com a dica da produção (BOT:26-34; T tcoreConciliacaoBancariaTxtParaImportarOfxPreencherInstituicaoFinanceira).
   - 9. A janela de importar: «Esta conta já tem extrato importado até {data}…» ou «Nenhum extrato importado nesta conta ainda.» (CUI:1456-1459); a explicação do saldo (CUI:1480-1481), com o campo
     vazio quando o arquivo não traz saldo; «Campo obrigatório» no saldo vazio (CUI:1178); a dica do erro de banco diferente e do arquivo já importado (CUI:1491-1499).
   - 10. Histórico de conciliações: «Período», com «Data inicial» e «Data final», e «Limpar filtros» (MHC:135-174; T historicoConciliacao*); o evento termina com « · Open Finance» ou
     « · Arquivo OFX», a origem da linha do extrato (MHC:53-56, :96-104); o evento sem linha fica como está.
   - 11. A janela da conciliação automática com os textos da 3.90 (MCC:39-58; T confBancaria*); o aviso do repasse na conta recebedora do AuvoPay (MCC:66-74); com a permissão de gerenciar o Open
     Finance e uma conta com Open Finance na empresa, a janela e o item do «Mais opções» se chamam «Configurações da conciliação» e ganham a coluna «Para todas as contas com Open Finance», com
     «Cadastro automático de contrapartes» e «Sugestão automática de categorias» (MCC:5-11, :77-101). As duas opções da empresa só têm efeito nas sugestões do OF-4. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function tela() { return (A.E().tela || {}).id; }
  function TX(x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); }
  function txt(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function X() { return M.cbx && M.cbx(); }
  function pag() { if (tela() !== 'conciliacao') return null; var m = $('#conteudo .fin-conc[data-fx-conc]'); if (!m || m.hasAttribute('data-fx-cb-lista')) return null;
    var t = TX(m.querySelector('.fin-cab .fin-tit b')), i = t.indexOf(': '); if (i < 0) return null; return { m: m, nome: t.slice(i + 2), caixa: /^Caixa/.test(t), tag: TX(m.querySelector('.fin-cab .det-tag')) }; }
  function nomeAberto() { var p = pag(); return p ? p.nome : ''; }
  function ofDe(n) { return !!(M.of && M.of.conectada && M.of.conectada(n)); }
  function chave(l) { return TX(l.querySelector('.fin-cl-d')) + '|' + TX(l.querySelector('.fin-cl-t b')); }
  function conciliada(l) { return !!l.querySelector('[data-fx-criado-desf],[data-fx-desconc]') || /^conciliad/i.test(TX(l.querySelector('.fin-cl-s'))); }
  var LEG = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';

  /* ---------- 4. Ocultar na linha com sugestão ---------- */
  function ocultarSug(p) { var x = X(), oc = (x && x.FX.ocultos[p.nome]) || {};
    [].forEach.call(p.m.querySelectorAll('#fl-pn-pend .fin-conc-sec[aria-label="Sugestões"] .fin-cl'), function (l) { var k = chave(l);
      if (oc[k]) { l.remove(); return; } if (conciliada(l) || l.querySelector('[data-fx-ocultar]')) return;
      var a = l.querySelector('.fin-cl-a'); if (a) a.insertAdjacentHTML('beforeend', '<button type="button" class="fin-bt sec" data-fx-ocultar="' + esc(k) + '">Ocultar</button>'); });
    var sec = p.m.querySelector('#fl-pn-pend .fin-conc-sec[aria-label="Sugestões"]'), c = sec && sec.querySelector('header > span'); if (c && !c.hasAttribute('data-cpen-n')) txt(c, String(sec.querySelectorAll('.fin-cl').length)); }

  /* ---------- 8. Importar sem instituição financeira ---------- */
  var DICA_INST = 'Para importar um extrato OFX é necessário preencher a Instituição Financeira da conta bancária.';
  function importar(p) { if (p.caixa) return; var b = p.m.querySelector('[data-fin-msg="Importar extrato (OFX)"]'); if (!b || ofDe(p.nome)) return;
    var sem = M.cbInst ? !M.cbInst(p.nome) : false; if (!sem) return;
    if (b.getAttribute('aria-disabled') !== 'true') b.setAttribute('aria-disabled', 'true'); if (b.title !== DICA_INST) b.title = DICA_INST; }

  /* ---------- 11. a configuração da conciliação ---------- */
  var EMP = { contrapartes: false, categorias: true }; /* opções da empresa: começam como a produção, contrapartes desligada e categorias ligada (modalConfiguracaoConciliacaoBancaria.js:131-134; OF-4a) */
  function comEmpresa() { var x = X(); return !!(M.of && M.of.pode && M.of.pode() && x && (x.cs || []).some(function (c) { return ofDe(c.nome || c.t); })); }
  function rotConfig(p) { if (!comEmpresa()) return; [].forEach.call(p.m.querySelectorAll('[data-fx-ca-abre]'), function (b) { var s = b.querySelector('span') || b; if (/Configurar conciliação automática/.test(TX(s))) txt(s, 'Configurações da conciliação'); }); }
  function config() { var v = $('.ds-dialogo-veu[data-fx-ca]'); if (!v || v.hasAttribute('data-of3c')) return; v.setAttribute('data-of3c', ''); var n = v.getAttribute('data-fx-ca-conta') || nomeAberto();
    var ps = v.querySelectorAll('.ds-dialogo-tx'); if (ps[0]) txt(ps[0], 'Lançamentos do extrato iguais aos do Auvo são conciliados automaticamente.');
    var d1 = v.querySelector('#fx-ca-exata-d'), d2 = v.querySelector('#fx-ca-aprox-d'); txt(d1, 'Mesmo valor e data exata.'); txt(d2, 'Mesmo valor, com diferença de até 5 dias.');
    var lista = (d1 || d2) && (d1 || d2).closest('.ds-item').parentNode, p = pag();
    var rp = p && (p.tag === 'AuvoPay' ? 'AuvoPay' : /^pjbank$/i.test(p.tag || '') ? 'PJBank' : ''); /* o nome do recebedor na conta marcada (MCC:10, :68-74; T 27750) */
    if (lista && rp) lista.insertAdjacentHTML('afterend', '<p class="ds-dialogo-tx" data-of3c-repasse="" style="' + LEG + '">Repasses do ' + rp + ' são sempre conciliados, mesmo com as opções acima desativadas.</p>');
    if (!comEmpresa() || !lista) return;
    var tt = v.querySelector('.ds-dialogo-tit, h2, [id$="-tit"]'); if (tt) txt(tt, 'Configurações da conciliação');
    lista.insertAdjacentHTML('beforebegin', '<p class="ds-dialogo-tx" data-of3c-col="conta"><b>Conciliação automática desta conta</b></p>');
    var rep = v.querySelector('[data-of3c-repasse]') || lista, it = function (k, t, d) { var id = 'of3c-emp-' + k;
      return '<div class="ds-item" data-ds="Item de lista" data-ds-variante="contorno"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--md-sys-space-2)"><label for="' + id + '" id="' + id + '-r" style="cursor:pointer"><b>' + t + '</b></label>' +
        '<span id="' + id + '-d" style="' + LEG + '">' + d + '</span></span><input type="checkbox" class="ds-chave" role="switch" id="' + id + '" data-of3c-emp="' + k + '" aria-labelledby="' + id + '-r" aria-describedby="' + id + '-d"' + (EMP[k] ? ' checked' : '') + '></div>'; };
    rep.insertAdjacentHTML('afterend', '<p class="ds-dialogo-tx" data-of3c-col="empresa"><b>Para todas as contas com Open Finance</b></p><div data-of3c-emp-l="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' +
      it('contrapartes', 'Cadastro automático de contrapartes', 'Cadastra novos clientes ou fornecedores automaticamente quando o lançamento tiver CNPJ. Para CPF (ou com a opção desativada), o cadastro abrirá para confirmação.') +
      it('categorias', 'Sugestão automática de categorias', 'Preenche a categoria de novos lançamentos com base no histórico da empresa.') + '</div>'); }

  /* ---------- 9. a janela de importar ---------- */
  function ultimo(n) { var x = X(), c = x && (x.cs || []).filter(function (k) { return (k.nome || k.t) === n; })[0], r = ''; if (!c) return '';
    var iso = function (d) { var m = /^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/.exec(String(d || '').trim()); return m ? (m[3] || '2026') + '-' + m[2] + '-' + m[1] : ''; };
    (c.secoes || []).forEach(function (s) { (s.linhas || []).forEach(function (l) { var i = iso(l.data); if (i > r) r = i; }); }); (c.conciliados || []).forEach(function (l) { var i = iso(l.data); if (i > r) r = i; });
    return r ? r.slice(8, 10) + '/' + r.slice(5, 7) + '/' + r.slice(0, 4) : ''; }
  function importacao() { var a = $('#cr-aba[data-fx-ofx]'); if (!a) return; var ps = a.getAttribute('data-fx-ofx'), n = nomeAberto();
    if (ps === '1' && !a.querySelector('[data-of3c-ate]')) { var u = ultimo(n), h = u ? 'Esta conta já tem extrato importado até <b>' + esc(u) + '</b>. Para não duplicar lançamentos, exporte a partir do dia seguinte.' : 'Nenhum extrato importado nesta conta ainda.', cn = a.querySelector('.cr-c');
      if (cn) cn.insertAdjacentHTML('beforebegin', '<p class="d" role="note" data-of3c-ate="">' + h + '</p>'); }
    if (ps === '2' && !a.hasAttribute('data-of3c-saldo')) { a.setAttribute('data-of3c-saldo', ''); var s = a.querySelector('#fx-ofx-saldo'), dc = a.querySelector('#fx-ofx-dica'), x = X(), O = x && x.FX.ofx, lido = TX(a.querySelector('[data-fx-ofx-lido]')), m = /Saldo informado pelo banco no arquivo: R\$ ([^ ]+) em/.exec(lido),
        zero = !m || !/[1-9]/.test(m[1]);
      if (zero && s && O && O.saldo === (m ? m[1] : O.saldo)) { s.value = ''; O.saldo = ''; }
      txt(dc, zero ? 'O arquivo não trouxe o saldo. Informe o saldo da conta no fim desse dia, como aparece no internet banking. Os saldos dos dias anteriores do extrato são calculados a partir dele.'
        : 'Preenchido com o saldo que o banco enviou no arquivo. Confira no internet banking: precisa ser o saldo no fim desse dia, depois do último lançamento. Os saldos dos dias anteriores do extrato são calculados a partir dele.'); }
    if (ps === 'erro' && !a.querySelector('[data-of3c-dica]')) { var tx = TX(a.querySelector('[data-fx-ofx-msg]')), dica = /institui[cç][aã]o financeira/i.test(tx) ? 'Confira se o arquivo foi exportado do mesmo banco cadastrado na conta ' + n + '.'
        : /j[aá] (foi )?importad/i.test(tx) ? 'Este mesmo arquivo já entrou nesta conta. Para importar de novo, desfaça a importação anterior em Mais opções.' : '';
      if (dica) { var mg = a.querySelector('[data-fx-ofx-msg]'); if (mg) mg.insertAdjacentHTML('afterend', '<p class="d" data-of3c-dica="">' + esc(dica) + '</p>'); } } }

  /* ---------- 10. o histórico de conciliações ---------- */
  function dataDe(li) { var m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(TX(li.querySelector('span:last-child'))); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function historico() { var a = $('#cr-aba[data-fx-historico]'); if (!a) return; var n = nomeAberto(), suf = ofDe(n) ? ' · Open Finance' : ' · Arquivo OFX';
    [].forEach.call(a.querySelectorAll('[data-fx-hist-i]'), function (li) { if (li.hasAttribute('data-of3c-o')) return; li.setAttribute('data-of3c-o', ''); var b = li.querySelector('b');
      if (b && /concilia|ocult|restaur|desfe/i.test(TX(b)) && !/ajust|configura|importa|automática alterada/i.test(TX(b)) /* 18/12 (D-116): «Conciliação automática alterada» é mudança de configuração, sem linha do extrato, e fica como está (MHC:53-56, SufixoDaOrigem sem origem) */) { var sx = li.getAttribute('data-fx-hist-org') ? ' · ' + li.getAttribute('data-fx-hist-org') : suf; /* 18/12 (D-116): a origem é da linha (MHC SufixoDaOrigem, linha.Origem), não da conta */ b.textContent = TX(b) + sx; li.setAttribute('data-fx-hist-i', li.getAttribute('data-fx-hist-i') + sx.toLowerCase()); } });
    var q = a.querySelector('#fx-hist-q'); if (!q || a.querySelector('[data-of3c-per]')) return;
    q.closest('.cr-c').insertAdjacentHTML('afterend', '<fieldset data-of3c-per="" style="border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--md-sys-space-12)"><legend class="lb" style="padding:0">Período</legend>' +
      '<div class="cr-c"><label for="of3c-de">Data inicial</label><input type="date" id="of3c-de" data-of3c-de=""></div><div class="cr-c"><label for="of3c-ate">Data final</label><input type="date" id="of3c-ate" data-of3c-ate-f=""></div>' +
      '<button type="button" class="ds-botao-texto" data-of3c-limpa="">Limpar filtros</button></fieldset>'); }
  function filtraHist() { var a = $('#cr-aba[data-fx-historico]'); if (!a) return; var q = (a.querySelector('#fx-hist-q') || {}).value || '', de = (a.querySelector('[data-of3c-de]') || {}).value || '', ate = (a.querySelector('[data-of3c-ate-f]') || {}).value || '', k = 0;
    q = q.trim().toLowerCase(); [].forEach.call(a.querySelectorAll('[data-fx-hist-i]'), function (li) { var d = dataDe(li), v = (!q || li.getAttribute('data-fx-hist-i').indexOf(q) >= 0) && (!de || (d && d >= de)) && (!ate || (d && d <= ate)); li.style.display = v ? '' : 'none'; if (v) k++; });
    var vz = a.querySelector('[data-fx-hist-vazio]'); if (vz) { vz.hidden = k > 0; if (!k) txt(vz, 'Nenhum evento encontrado com esses filtros.'); } }

  function pinta() { var p = pag(); if (p) { ocultarSug(p); importar(p); rotConfig(p); } config(); importacao(); historico(); }
  var olha = false;
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if ((b = t.closest('#cr-aba [data-fx-ofx-ir="3"]'))) { var s = $('#fx-ofx-saldo'); if (s && !s.value.trim()) setTimeout(function () { var er = document.getElementById('fx-ofx-saldo-erro'); if (er) txt(er, 'Campo obrigatório'); }, 0); return; }
    if ((b = t.closest('#cr-aba [data-of3c-limpa]'))) { e.preventDefault(); var a = b.closest('#cr-aba'); ['#fx-hist-q', '[data-of3c-de]', '[data-of3c-ate-f]'].forEach(function (s) { var i = a.querySelector(s); if (i) i.value = ''; }); filtraHist(); var q = a.querySelector('#fx-hist-q'); if (q) q.focus(); return; }
    if ((b = t.closest('[data-of3c-emp]'))) { EMP[b.getAttribute('data-of3c-emp')] = b.checked; M.aviso('Configurações atualizadas com sucesso!'); } }, true);
  document.addEventListener('input', function (e) { var i = e.target; if (i && i.matches && i.matches('#cr-aba[data-fx-historico] #fx-hist-q')) setTimeout(filtraHist, 0); });
  window.addEventListener('change', function (e) { var i = e.target; if (i && i.matches && i.matches('[data-of3c-de], [data-of3c-ate-f]')) filtraHist(); }, true);
  M.of3c = { pinta: pinta, empresa: function () { return EMP; } };
  pinta();
})();
/* ===== conc-of3c2 (sob demanda) ===== OF-3c, parte 2, da paridade D-115 (18/12/2026; FIN-6, AT-6177 na produção 3.90.0): os itens 15, 16 e 17 do levantamento da página da conta.
   Regra em conciliacao.feature, cenários marcados «OF-3c». Carregado pelo bancos.js (M.banc.pinta, tela «conciliacao»). Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/):
   REV = Areas/Sistema/Views/ConciliacaoBancaria/OpenFinance/RevisaoConciliacoesPendentes.cshtml; RJS = Scripts/Pages/conciliacao-bancaria/revisaoConciliacao.js;
   DFI = Scripts/Pages/conciliacao-bancaria/desfazerImportacao.js; MCS = Areas/Sistema/Views/ConciliacaoBancaria/OpenFinance/ModalConferirSaldos.cshtml; CS = Scripts/Pages/open-finance/conferirSaldos.js;
   T = App_GlobalResources/Translate.resx.
   - 15 (US-18). O lançamento do banco já conciliado que o banco alterou ou removeu volta como «Revisar»: o aviso «O banco alterou este lançamento depois da conciliação. Valor informado antes: {0} ·
     agora: {1}. A conciliação foi mantida até a revisão.» ou «O banco removeu este lançamento depois da conciliação. O recebimento [pagamento] continua registrado no Auvo.», e «Ajustar o
     recebimento [pagamento] para {0}» (só no alterado), «Manter como está» e «Desfazer a conciliação» (REV:6-36; T conciliacaoBancariaRevisao*). A revisão conta como pendência e tem a
     situação «Revisar» no filtro (CabecalhoConciliacoesPendentes.cshtml:8). DADO DE EXEMPLO: ?exemplo=of-revisar põe uma alterada e uma removida no Banco do Brasil.
   - 16 (US-21). Na conta com Open Finance, «Desfazer importação» vira «Histórico de importações e sincronizações» (Botoes.cshtml:76; T conciliacaoBancariaHistoricoImportacoesSincronizacoes):
     a coluna da origem, «Arquivo OFX» ou «Open Finance»; o aviso «Só importações de arquivo OFX podem ser desfeitas. Sincronizações do Open Finance não, porque os lançamentos vêm direto do
     banco.»; a sincronização sem caixa e com «—» na ação (DFI:463); na conta criada pelo Open Finance (sem importação de arquivo), «Sincronizações do Open Finance não podem ser desfeitas,
     porque os lançamentos vêm direto do banco.». DADO DE EXEMPLO: três sincronizações por conta com Open Finance.
   - 17 (US-22). Conferir saldos, na conta com Open Finance: o cartão da diferença diz «{0} a mais no Auvo», «{0} a mais no banco», «Saldos conferidos» ou «Diferença permanente de {0}» (com
     «Ajustar saldo inicial»), e tem «Conferir saldos», desligado com «Disponível quando a primeira carga do extrato terminar.» (CS:578-611). A janela tem os seis passos de MCS:8-78 com os
     textos de CS:103-350. Os números vêm da conta: o saldo no banco, o do Auvo, os lançamentos do banco a conciliar ou revisar, os do Auvo sem lançamento no banco (DADO DE EXEMPLO) e o
     resto como diferença permanente, corrigida no saldo inicial sem criar lançamento. «Conta errada» na produção abre o recebimento ou o pagamento; aqui, o aviso diz isso. */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  function $(s) { return document.querySelector(s); }
  function tela() { return (A.E().tela || {}).id; }
  function TX(x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); }
  function txt(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function ex(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  function X() { return M.cbx && M.cbx(); }
  function num(t) { var s = String(t || ''), n = s.replace(/[^\d,]/g, '').replace(',', '.'); return n ? (/^\s*[−-]/.test(s) || /[−-]\s*R\$/.test(s) ? -1 : 1) * Math.round(parseFloat(n) * 100) / 100 : 0; }
  function brl(v) { return (v < -0.004 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pl(n, um, v) { return (n === 1 ? um : v).replace('{0}', n); }
  function junta(a) { a = a.filter(Boolean); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  function mai(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function pag() { if (tela() !== 'conciliacao') return null; var m = $('#conteudo .fin-conc[data-fx-conc]'); if (!m || m.hasAttribute('data-fx-cb-lista')) return null;
    var t = TX(m.querySelector('.fin-cab .fin-tit b')), i = t.indexOf(': '); if (i < 0) return null; return { m: m, nome: t.slice(i + 2) }; }
  function ofo(n) { var e = M.of && M.of.descreve && M.of.descreve(n); return e && e.o; }
  var LEG = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';

  /* ---------- 15. Revisar ---------- */
  var BB = 'Banco do Brasil · 12345-6', REV = {};
  function revs(n) { if (!REV[n]) REV[n] = n === BB && ex('of-revisar') ? [
      { k: 'r1', d: '06/10', t: 'PIX RECEBIDO · CONDOMÍNIO AURORA', par: 'Recebimento · Manutenção mensal · outubro', antes: 1200, agora: 1150, tipo: 'alterado' },
      { k: 'r2', d: '03/10', t: 'TED ENVIADA · REFRIGERAÇÃO POLAR', par: 'Pagamento · Compra de peças', antes: -450, agora: -450, tipo: 'removido' }] : [];
    return REV[n].filter(function (r) { return !r.fim; }); }
  M.ofRev = function (n) { return revs(n).map(function (r) { return '2026-' + r.d.slice(3, 5) + '-' + r.d.slice(0, 2); }); }; /* conc-mes: a revisão conta como pendência do mês */
  function revisar(p) { var pn = p.m.querySelector('#fl-pn-pend'); if (!pn) return; var R = revs(p.nome).filter(function (r) { return !M.cmes || M.cmes.noMes(r.d, p.nome); }), s = pn.querySelector('[data-of-rev]');
    var sig = R.map(function (r) { return r.k; }).join(','); if (s && s.getAttribute('data-of-rev') === sig) return; if (s) s.remove(); if (!R.length) return;
    var ap = pn.querySelector('section.fin-conc-sec'), h = '<section class="fin-conc-sec" aria-label="Revisar" data-of-rev="' + sig + '"><header><b>Revisar</b> <span>' + R.length + '</span></header>' + R.map(function (r) {
      var ent = r.agora > 0, aviso = r.tipo === 'removido' ? (ent ? 'O banco removeu este lançamento depois da conciliação. O recebimento continua registrado no Auvo.' : 'O banco removeu este lançamento depois da conciliação. O pagamento continua registrado no Auvo.')
        : 'O banco alterou este lançamento depois da conciliação. Valor informado antes: <b>' + esc(brl(Math.abs(r.antes))) + '</b> · agora: <b>' + esc(brl(Math.abs(r.agora))) + '</b>. A conciliação foi mantida até a revisão.';
      return '<div class="fin-cl" data-of-rev-l="' + r.k + '"><span class="fin-cl-d">' + esc(r.d) + '</span><span class="fin-cl-t"><b>' + esc(r.t) + '</b><span>' + esc(r.par) + '</span></span>' +
        '<b class="fin-cl-v' + (ent ? ' ent' : '') + '">' + (r.tipo === 'alterado' ? '<s style="color:var(--texto-secundario);font-weight:400">' + esc(brl(r.antes)) + '</s> ' : '') + esc(brl(r.agora)) + '</b><span class="fin-cl-s aten">Revisar</span>' +
        '<div role="note" style="flex-basis:100%;display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);background:var(--atencao-fundo);color:var(--atencao-texto)"><span>' + aviso + '</span>' +
        '<span style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8)">' + (r.tipo === 'alterado' ? '<button type="button" class="fin-bt" data-of-rev-a="ajustar" data-of-rev-k="' + r.k + '">' + esc((ent ? 'Ajustar o recebimento para ' : 'Ajustar o pagamento para ') + brl(Math.abs(r.agora))) + '</button>' : '') +
        '<button type="button" class="fin-bt sec" data-of-rev-a="manter" data-of-rev-k="' + r.k + '">Manter como está</button><button type="button" class="ds-botao-texto" data-of-rev-a="desfazer" data-of-rev-k="' + r.k + '">Desfazer a conciliação</button></span></div></div>'; }).join('') + '</section>';
    if (ap) ap.insertAdjacentHTML('beforebegin', h); else pn.insertAdjacentHTML('beforeend', h); }
  function revAcao(n, k, a) { var r = (REV[n] || []).filter(function (y) { return y.k === k; })[0]; if (!r) return; r.fim = a; var x = X();
    var cc = x && (x.cs || []).filter(function (y) { return (y.nome || y.t) === n; })[0]; /* Ajustar e Manter: o par continua conciliado e a linha vai aos Conciliados (no Ajustar, com o valor novo) */
    if (a !== 'desfazer' && cc) { var vv = a === 'ajustar' ? r.agora : r.antes; (cc.conciliados = cc.conciliados || []).unshift({ data: r.d, titulo: r.t, sub: r.par, valor: brl(vv), saida: vv < 0, sit: 'Conciliado', nivel: 'ok', botoes: ['Desfazer'] }); }
    if (a === 'desfazer' && r.tipo === 'alterado' && x) { var c = (x.cs || []).filter(function (y) { return (y.nome || y.t) === n; })[0], sem = c && (c.secoes || []).filter(function (s) { return s.titulo === 'Sem correspondência'; })[0], mod = sem && sem.linhas[0];
      if (sem && mod) sem.linhas.push(Object.assign({}, mod, { data: r.d, titulo: r.t, sub: 'Nenhuma parcela ou conta com este valor', valor: brl(r.agora), saida: r.agora < 0 })); }
    M.aviso(a === 'manter' ? 'Conciliação mantida.' : a === 'ajustar' ? (r.agora > 0 ? 'Recebimento ajustado para ' : 'Pagamento ajustado para ') + brl(Math.abs(r.agora)) + '.' : 'Conciliação desfeita.'); if (x) x.desenha(); }

  /* ---------- 16. Histórico de importações e sincronizações ---------- */
  var SINC = ['2026-10-09 08:15', '2026-10-08 08:10', '2026-10-07 08:05'];
  function dh(s) { return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) + ' às ' + s.slice(11, 16); }
  function rotHist(p) { if (!ofo(p.nome)) return; [].forEach.call(p.m.querySelectorAll('[data-fhi-abre]'), function (b) { var s = b.querySelector('span') || b; if (/^Desfazer importação$/.test(TX(s))) txt(s, 'Histórico de importações e sincronizações'); }); }
  function hist() { var a = $('#cr-aba[data-fhi]'), p = pag(); if (!a || !p || !ofo(p.nome)) return; var tt = a.querySelector('h2, h3, [id$="-tt"]'); txt(tt, 'Histórico de importações e sincronizações'); if (a.getAttribute('aria-label') !== 'Histórico de importações e sincronizações') a.setAttribute('aria-label', 'Histórico de importações e sincronizações');
    var box = a.querySelector('[data-fhi-l]'); if (!box) return; var soOF = !!box.querySelector('.mt-vazio') && !box.querySelector('[data-fhi-i]'), nota = a.querySelector('.cr-nota');
    if (nota && soOF && !nota.hidden) nota.hidden = true; /* só sincronizações: sem o «Atenção: esta ação é irreversível» (conciliacaoUi.css:810-820) */
    if (nota && !nota.hasAttribute('data-of-sinc-n')) { nota.setAttribute('data-of-sinc-n', ''); nota.insertAdjacentHTML('afterend', '<p class="d" role="note" data-of-sinc-av="">' + (soOF ? 'Sincronizações do Open Finance não podem ser desfeitas, porque os lançamentos vêm direto do banco.' : 'Só importações de arquivo OFX podem ser desfeitas. Sincronizações do Open Finance não, porque os lançamentos vêm direto do banco.') + '</p>'); }
    var selo = function (t) { return '<span class="det-tag" data-of-orig="">' + t + '</span>'; };
    [].forEach.call(box.querySelectorAll('[data-fhi-i]'), function (r) { if (r.querySelector('[data-of-orig]')) return; var b = r.querySelector('span > b'); if (b) b.insertAdjacentHTML('afterend', ' ' + selo('Arquivo OFX')); });
    if (!box.querySelector('[data-of-sinc]')) { var sub = 'display:block;' + LEG, h = SINC.map(function (s, i) { return '<div data-of-sinc="' + i + '" style="display:flex;align-items:flex-start;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) 0;border-bottom:1px solid var(--borda-sutil)"><span style="width:18px;flex:none"></span>' +
        '<span style="flex:1;min-width:0"><b>Sincronização</b> ' + selo('Open Finance') + '<span style="' + sub + '">' + esc('Quando: ' + dh(s)) + '</span><span style="' + sub + '">' + esc(pl(3 - i, '{0} lançamento', '{0} lançamentos')) + '</span></span><span style="flex:none" aria-label="Não pode ser desfeita">—</span></div>'; }).join('');
      var vz = box.querySelector('.mt-vazio'); if (vz && soOF) vz.remove(); var td = box.querySelector('label'); if (td && td.querySelector('[data-fhi-todos]')) td.insertAdjacentHTML('afterend', h); else box.insertAdjacentHTML('afterbegin', h); } }

  /* ---------- 17. Conferir saldos ---------- */
  var AUVO = { 'Banco do Brasil · 12345-6': [{ k: 'a1', tipo: 'Recebimento', ds: 'Instalação · Clínica Bem-Estar', d: '08/10/2026', v: 350 }, { k: 'a2', tipo: 'Pagamento', ds: 'Combustível · frota', d: '08/10/2026', v: -180 }] };
  var CF = {}; /* por conta: mantidos {k:true}, aj (o ajuste do saldo inicial, no sentido da diferença do Auvo) */
  function cf(n) { return (CF[n] = CF[n] || { mant: {}, aj: 0, s0: 0 }); }
  function pendBanco(n) { var x = X(), c = x && (x.cs || []).filter(function (k) { return (k.nome || k.t) === n; })[0], oc = (x && x.FX.ocultos[n]) || {}, cr = (x && x.FX.criados[n]) || {}, pg = (x && x.FX.pagos[n]) || {}, r = { q: 0, v: 0, pg: [] };
    if (c) (c.secoes || []).forEach(function (s) { if (s.titulo !== 'Sem correspondência' && s.titulo !== 'Sugestões') return; (s.linhas || []).forEach(function (l) { var k = l.data + '|' + l.titulo; if (oc[k] || cr[k]) return; r.q++; r.v += num(l.valor); if (pg[k]) r.pg.push({ k: 'pg' + r.q, tipo: num(l.valor) < 0 ? 'Pagamento' : 'Recebimento', ds: l.titulo, d: l.data + '/2026', v: num(l.valor) }); }); }); /* D-159: o pagamento da conciliação desfeita fica no Auvo, sem lançamento no banco */
    r.rev = revs(n).length; return r; }
  /* a conferência: diferença = Auvo − banco; partes = [−banco a conciliar, Auvo sem banco, repasse, permanente] */
  function dados(n) { var o = ofo(n); if (!o || o.saldoBanco == null) return null; var bx = $('#conteudo .fin-conc-saldos > [data-cm-k="sis"]'), C = cf(n), s0 = bx ? (C.s0 = +bx.getAttribute('data-cm-v0')) : (C.s0 || 0); /* guardado: logo depois do desenha() o cartão ainda não tem o data-cm-v0 */
    var auvo = Math.round((s0 + C.aj) * 100) / 100, banco = o.saldoBanco, dif = Math.round((auvo - banco) * 100) / 100, p = pendBanco(n), it = (AUVO[n] || []).concat(p.pg).map(function (i) { return Object.assign({ mantido: !!C.mant[i.k] }, i); });
    var noAuvo = it.reduce(function (a, i) { return a + i.v; }, 0), perm = Math.round((dif - (-p.v) - noAuvo) * 100) / 100, aConf = it.filter(function (i) { return !i.mantido; }).length;
    return { banco: banco, auvo: auvo, dif: dif, p: p, it: it, noAuvo: noAuvo, perm: perm, aj: C.aj, aConf: aConf, carga: o.estado !== 'carregando', pend: p.q + p.rev + aConf + (Math.abs(perm) >= 0.005 ? 1 : 0) }; }
  /* o cartão: chamado pelo conc-mes (cartoes), que guarda o texto e o botão no cartão da diferença */
  M.ofConf = { estado: function (n) { var d = dados(n); if (!d) return null; if (Math.abs(d.dif) < 0.005) return 'Saldos conferidos'; if (!d.p.q && !d.p.rev && !d.aConf && Math.abs(d.perm) >= 0.005) return 'Diferença permanente de ' + brl(Math.abs(d.perm));
      return (d.dif > 0 ? '{0} a mais no Auvo' : '{0} a mais no banco').replace('{0}', brl(Math.abs(d.dif))); },
    acoes: function (ac, n) { var d = dados(n), b = ac.querySelector('[data-of-conf]'); if (!d || Math.abs(d.dif) < 0.005) { if (b) b.remove(); return; }
      var so = !d.p.q && !d.p.rev && !d.aConf && Math.abs(d.perm) >= 0.005, t = so ? 'Ajustar saldo inicial' : 'Conferir saldos', a = so ? 'ajustar' : 'abrir';
      var lig = d.carga || so; /* só o «Conferir saldos» espera a primeira carga; o «Ajustar saldo inicial» não (CS:598-606) */
      if (b && b.getAttribute('data-of-conf') === a + (lig ? '' : '-x')) return; if (b) b.remove();
      ac.insertAdjacentHTML('beforeend', '<button type="button" class="cr-b0" data-of-conf="' + a + (lig ? '' : '-x') + '"' + (lig ? '' : ' aria-disabled="true" title="Disponível quando a primeira carga do extrato terminar."') + '>' + t + '</button>'); },
    dif: function (n) { var d = dados(n); return d ? -d.dif : null; } };
  var W = { n: '', passo: 1 };
  var PASSOS = ['Saldos e diferença', 'Lançamentos a conciliar', 'Sem lançamento no banco', 'Repasse a caminho', 'Saldo inicial', 'Conferido'];
  function parte(t, ds, v, ac) { return '<div style="display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-8) 0;border-bottom:1px solid var(--borda-sutil)"><span style="flex:1;min-width:0;display:flex;flex-direction:column"><b>' + esc(t) + '</b><span style="' + LEG + '">' + esc(ds) + '</span></span><b>' + esc(brl(v)) + '</b><span style="flex:none">' + ac + '</span></div>'; }
  function seloC(t) { return '<span class="det-tag">' + esc(t) + '</span>'; }
  function irBt(t, k) { return '<button type="button" class="cr-b0" data-of-cf-ir="' + k + '">' + esc(t) + '</button>'; }
  function corpo(d) { var P = W.passo, p = d.p, o = ofo(W.n) || {}, h = '';
    if (P === 1) { var q = function (r, v, s) { return '<div style="flex:1 1 160px;display:flex;flex-direction:column;gap:var(--md-sys-space-2);padding:var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium)"><span style="' + LEG + '">' + r + '</span><b>' + esc(v) + '</b><span style="' + LEG + '">' + esc(s) + '</span></div>'; };
      h = '<div style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-12)">' + q('Saldo no banco', brl(d.banco), o.hora ? 'informado pelo banco em ' + SINC[0].slice(8, 10) + '/' + SINC[0].slice(5, 7) + '/' + SINC[0].slice(0, 4) + ' às ' + o.hora : '') + q('Saldo do Auvo', brl(d.auvo), 'saldo inicial + recebimentos, pagamentos e transferências registrados') +
        q('Diferença', brl(d.dif), d.dif > 0.004 ? brl(d.dif) + ' a mais no Auvo' : d.dif < -0.004 ? brl(-d.dif) + ' a mais no banco' : 'Saldos conferidos') + '</div>' +
        '<p class="ds-dialogo-tx"><b>De onde vem a diferença</b></p><p class="ds-dialogo-tx" style="' + LEG + '">Cada parte tem uma ação. Nenhum lançamento de ajuste é criado.</p>' +
        parte('Lançamentos do banco a conciliar ou revisar', p.q || p.rev ? mai(junta([p.q ? pl(p.q, '{0} lançamento a conciliar', '{0} lançamentos a conciliar') : '', p.rev ? pl(p.rev, '{0} a revisar', '{0} a revisar') : ''])) + '.' : 'Nenhum lançamento do banco a conciliar ou revisar.', -p.v, p.q || p.rev ? irBt('Conciliar (passo 2)', 2) : seloC('Nada a conciliar')) +
        parte('Recebimentos e pagamentos do Auvo sem lançamento no banco', d.it.length ? mai(junta([d.aConf ? (d.aConf === 1 ? '{0} ainda não apareceu no extrato' : '{0} ainda não apareceram no extrato').replace('{0}', comData(d.it.filter(function (i) { return !i.mantido; }))) : '', d.it.length - d.aConf ? pl(d.it.length - d.aConf, '{0} mantido, aguardando o próximo extrato', '{0} mantidos, aguardando o próximo extrato') : ''])) + '.' : 'Nenhum recebimento, pagamento ou transferência sem lançamento no banco.', d.noAuvo, d.aConf ? irBt('Conferir (passo 3)', 3) : d.it.length ? seloC('Mantido · aguardando o extrato') : seloC('Nada a conferir')) +
        parte('Repasse a caminho', 'Esta conta não recebe repasse do AuvoPay nem do PJBank.', 0, seloC('Nada a caminho')) +
        parte('Diferença permanente', 'Diferença de antes do ponto de corte. É corrigida no saldo inicial, sem criar lançamento.', d.perm, Math.abs(d.perm) >= 0.005 ? irBt('Ajustar (passo 5)', 5) : d.aj ? seloC('Ajustada no saldo inicial') : seloC('Nada a ajustar')) +
        '<p class="ds-dialogo-tx">Confere: <b>' + esc([-p.v, d.noAuvo, 0, d.perm].map(brl).join(' + ') + ' = ' + brl(d.dif)) + '</b></p><p class="ds-dialogo-tx" style="' + LEG + '">Os números mudam conforme os passos são concluídos.</p>'; }
    else if (P === 2) { var n2 = p.q + p.rev, ca = ((X() || {}).FX || {}).ca || {}, ex2 = (ca[W.n] || {}).exata;
      h = '<p class="ds-dialogo-tx">' + (ex2 ? 'A Correspondência exata está ligada: lançamentos do extrato iguais aos do Auvo são conciliados automaticamente. Isso muda em Configurações da conciliação.' : 'A Correspondência exata está desligada: os lançamentos são conciliados um a um. Isso muda em Configurações da conciliação.') + '</p>' +
        '<p class="ds-dialogo-tx"><b>' + esc(n2 ? mai(junta([p.q ? pl(p.q, '{0} lançamento do banco aguarda conciliação', '{0} lançamentos do banco aguardam conciliação') : '', p.rev ? pl(p.rev, '{0} lançamento a revisar', '{0} lançamentos a revisar') : ''])) : 'Nenhum lançamento do banco a conciliar') + '</b></p>' +
        '<p class="ds-dialogo-tx">' + (n2 ? 'Os que já têm sugestão são conciliados em um clique.' : 'A parte de lançamentos a conciliar está zerada.') + '</p>' + (n2 ? '<button type="button" class="cr-b1" data-of-cf-pend="">Ver os lançamentos a conciliar</button>' : ''); }
    else if (P === 3) { h = '<p class="ds-dialogo-tx"><b>Recebimentos, pagamentos e transferências do Auvo sem lançamento no banco</b></p><p class="ds-dialogo-tx" style="' + LEG + '">Registrados no Auvo depois do ponto de corte, mas ainda sem a linha correspondente no extrato.</p>' +
        (d.it.length ? d.it.map(function (i) { return '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) 0;border-bottom:1px solid var(--borda-sutil)"><span style="flex:1;min-width:0;display:flex;flex-direction:column"><b>' + esc(i.tipo + ' · ' + i.ds) + '</b><span style="' + LEG + '">' + esc(i.d) + '</span></span><b>' + esc(brl(i.v)) + '</b>' +
          (i.mantido ? seloC('Mantido · aguardando o extrato') + '<button type="button" class="ds-botao-texto" data-of-cf-it="desfazer" data-of-cf-k="' + i.k + '">Desfazer</button>' : '<button type="button" class="cr-b0" data-of-cf-it="manter" data-of-cf-k="' + i.k + '">Vai aparecer</button>' + (i.tipo === 'Transferência' ? '' : '<button type="button" class="cr-b0" data-of-cf-it="mover" data-of-cf-k="' + i.k + '">Conta errada</button>')) + '</div>'; }).join('')
          : '<p class="mt-vazio">Nenhum recebimento, pagamento ou transferência sem lançamento no banco.</p>') +
        '<p class="ds-dialogo-tx" style="' + LEG + '">"Vai aparecer" mantém o lançamento e espera o próximo extrato. "Conta errada" abre o recebimento ou o pagamento para escolher a conta bancária correta.</p>'; }
    else if (P === 4) h = '<p class="ds-dialogo-tx"><b>Nenhum repasse a caminho</b></p><p class="ds-dialogo-tx">Esta conta não recebe repasse do AuvoPay nem do PJBank.</p>';
    else if (P === 5) { var av = '<p class="ds-dialogo-tx" role="note" style="' + LEG + '">O saldo inicial não é lançamento e não entra na DRE nem no fluxo de caixa por categoria. O ajuste fica registrado no Histórico de conciliações. Para usar outro valor, altere o saldo inicial no cadastro da conta.</p>';
      h = Math.abs(d.perm) >= 0.005 ? '<p class="ds-dialogo-tx"><b>' + esc('Diferença permanente de ' + brl(Math.abs(d.perm))) + '</b></p><p class="ds-dialogo-tx">' + esc('Ajustar o saldo inicial em ' + brl(Math.abs(d.perm)) + ' faz o saldo do Auvo bater com o do banco.') + '</p>' + av + '<button type="button" class="cr-b0" data-of-cf-aj="">Ajustar saldo inicial</button>'
        : d.aj ? '<p class="ds-dialogo-tx"><b>' + esc('Saldo inicial ajustado em ' + brl(Math.abs(d.aj)) + ' para bater com o banco') + '</b></p>' + antesDepois(W.n, d.aj) + av
        : o.entrada && o.entrada !== 'Migrada' ? '<p class="ds-dialogo-tx"><b>Saldo inicial definido pelo Open Finance</b></p><p class="ds-dialogo-tx"><b>' + esc(brl(siv(W.n).v)) + '</b> ' + esc('em ' + dbr(siv(W.n).d) + ', pelo saldo do banco.') + ' <button type="button" class="ds-botao-texto" data-of-cf-alt="">Alterar</button></p>' : '<p class="ds-dialogo-tx"><b>Sem diferença permanente</b></p><p class="ds-dialogo-tx">O saldo inicial não precisa de ajuste.</p>'; }
    else { var f = d.pend; h = f ? '<p class="ds-dialogo-tx"><b>' + esc(pl(f, 'Falta {0} item para os saldos conferirem', 'Faltam {0} itens para os saldos conferirem')) + '</b></p><p class="ds-dialogo-tx">' + esc(mai(junta([p.q ? pl(p.q, '{0} lançamento do banco a conciliar', '{0} lançamentos do banco a conciliar') : '', p.rev ? (p.q ? pl(p.rev, '{0} a revisar', '{0} a revisar') : pl(p.rev, '{0} lançamento do banco a revisar', '{0} lançamentos do banco a revisar')) : '', d.aConf ? tipos(d.it.filter(function (i) { return !i.mantido; })) + ' do Auvo a conferir' : '', Math.abs(d.perm) >= 0.005 ? 'a diferença permanente a ajustar' : ''])) + '.') + '</p>' + (p.q + p.rev ? '<button type="button" class="cr-b0" data-of-cf-pend="">Ver os lançamentos a conciliar</button>' : '')
        : '<p class="ds-dialogo-tx"><b>Saldos conferidos</b></p><p class="ds-dialogo-tx">O saldo do Auvo bate com o do banco, considerando o que ainda está a caminho.</p>'; }
    return h; }
  function siv(n) { return (M.cbSaldoIni && M.cbSaldoIni(n)) || { v: 0, d: '' }; }
  function dbr(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; }
  function antesDepois(n, aj) { var s = siv(n), dt = dbr(s.d), cx = 'display:flex;flex-direction:column;gap:var(--md-sys-space-2)';
    return '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:var(--md-sys-space-12)"><div style="' + cx + '"><span style="' + LEG + '">' + esc(dt ? 'Saldo inicial em ' + dt : 'Sem saldo inicial') + '</span>' + (dt ? '<s>' + esc(brl(s.v)) + '</s>' : '') + '</div><span aria-hidden="true">→</span>' +
      '<div style="' + cx + '"><span style="' + LEG + '">' + esc(dt ? 'Novo saldo inicial em ' + dt : 'Novo saldo inicial') + '</span><b>' + esc(brl(Math.round((s.v + aj) * 100) / 100)) + '</b></div></div>'; }
  function comData(L) { var ds = L.map(function (i) { return i.d.slice(0, 5); }); return ds[0] && ds.every(function (x) { return x === ds[0]; }) ? tipos(L) + ' de ' + ds[0] : tipos(L); } /* «1 recebimento de 10/11» (CS:131-135) */
  function tipos(L) { var q = function (t) { return L.filter(function (i) { return i.tipo === t; }).length; }, r = q('Recebimento'), g = q('Pagamento'), t = q('Transferência');
    return junta([r ? pl(r, '{0} recebimento', '{0} recebimentos') : '', g ? pl(g, '{0} pagamento', '{0} pagamentos') : '', t ? pl(t, '{0} transferência', '{0} transferências') : '']); }
  function janela() { var d = dados(W.n); if (!d) { fecha(); return; } var v = $('.ds-dialogo-veu[data-of-cf]'), P = W.passo;
    var etapas = '<ol aria-label="Etapas da conferência" style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8);list-style:none;margin:0;padding:0">' + PASSOS.map(function (t, i) { var n = i + 1;
      return '<li' + (n === P ? ' aria-current="step"' : '') + ' style="display:flex;align-items:center;gap:var(--md-sys-space-4);' + (n === P ? 'font-weight:600' : n < P ? '' : 'color:var(--texto-secundario)') + '"><span aria-hidden="true">' + (n < P ? '✓' : n) + '</span>' + esc(t) + '</li>'; }).join('') + '</ol>';
    var rod = '<button type="button" class="cr-b0" data-of-cf-x="" style="margin-right:auto">Fechar</button>' + (P > 1 ? '<button type="button" class="cr-b0" data-of-cf-ir="' + (P - 1) + '">Voltar</button>' : '') +
      '<button type="button" class="cr-b1" data-of-cf-ir="' + (P === 6 ? 'fim' : P + 1) + '">' + (P === 1 ? 'Começar pelo passo 2' : P === 6 ? 'Concluir' : 'Próximo') + '</button>';
    var html = '<section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="of-cf-tt" data-ds="Diálogo" style="max-width:720px;width:100%"><h2 class="ds-dialogo-tt" id="of-cf-tt">Conferir saldos</h2>' + etapas + '<div data-of-cf-corpo="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + corpo(d) + '</div><footer class="ds-dialogo-rod">' + rod + '</footer></section>';
    if (v) v.innerHTML = html; else { document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of-cf="">' + html + '</div>'); W.de = document.activeElement; }
    var f = $('.ds-dialogo-veu[data-of-cf] [data-of-cf-ir="' + (P === 6 ? 'fim' : P + 1) + '"]'); if (f) f.focus(); }
  function fecha() { var v = $('.ds-dialogo-veu[data-of-cf]'); if (v) v.remove(); if (W.de && W.de.isConnected) W.de.focus(); }
  function abre(n) { W = { n: n, passo: 1 }; janela(); }
  function ajusta(n) { var d = dados(n); if (!d) return; cf(n).aj = Math.round((cf(n).aj - d.perm) * 100) / 100; M.aviso('Saldo inicial ajustado.'); var x = X(); if (x) x.desenha(); }

  function pinta() { var p = pag(); if (!p) return; revisar(p); rotHist(p); hist(); }
  var olha = false;
  new MutationObserver(function () { if (olha) return; olha = true; setTimeout(function () { olha = false; pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('click', function (e) { var t = e.target, b, p = pag(); if (!t || !t.closest) return;
    if ((b = t.closest('[data-of-rev-a]')) && p) { e.preventDefault(); e.stopImmediatePropagation(); revAcao(p.nome, b.getAttribute('data-of-rev-k'), b.getAttribute('data-of-rev-a')); return; }
    if ((b = t.closest('[data-of-conf]')) && p) { e.preventDefault(); e.stopImmediatePropagation(); if (b.getAttribute('aria-disabled') === 'true') { M.aviso(b.title); return; } if (/^ajustar/.test(b.getAttribute('data-of-conf'))) ajusta(p.nome); else abre(p.nome); return; }
    if (!t.closest('.ds-dialogo-veu[data-of-cf]')) return;
    if (t.closest('[data-of-cf-x]')) { fecha(); return; }
    if ((b = t.closest('[data-of-cf-ir]'))) { var k = b.getAttribute('data-of-cf-ir'); if (k === 'fim') { fecha(); return; } W.passo = +k; janela(); return; }
    if (t.closest('[data-of-cf-pend]')) { fecha(); if (M.cpen && M.cpen.soPendentes) M.cpen.soPendentes(); var tb = $('#conteudo [data-fl-tab="pend"]'); if (tb) tb.click(); if (M.cpen) M.cpen.pinta(); return; }
    if ((b = t.closest('[data-of-cf-it]'))) { var a = b.getAttribute('data-of-cf-it'), ik = b.getAttribute('data-of-cf-k'), C = cf(W.n);
      if (a === 'mover') { var it = (AUVO[W.n] || []).filter(function (y) { return y.k === ik; })[0]; M.aviso('Escolha a conta bancária correta no ' + (it && it.tipo === 'Pagamento' ? 'pagamento' : 'recebimento') + '.'); return; } if (a === 'manter') C.mant[ik] = true; else delete C.mant[ik]; janela(); var x = X(); if (x) x.desenha(); return; }
    if (t.closest('[data-of-cf-alt]')) { fecha(); M.aviso('Altere o saldo inicial no cadastro da conta.'); return; }
    if (t.closest('[data-of-cf-aj]')) { ajusta(W.n); janela(); return; } }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.ds-dialogo-veu[data-of-cf]')) { e.stopImmediatePropagation(); fecha(); } }, true);
  M.of3c2 = { pinta: pinta };
  pinta();
})();
