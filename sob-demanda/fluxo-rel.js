/* ===== fluxo-rel (sob demanda) ===== LOTE 8 da conferência de tela (11/12/2026; D-105, D-106; regras em relatorio-fluxo-de-caixa.feature e, os quatro
   cenários antigos, na seção «Relatório do Fluxo de caixa» de fluxo-de-caixa.feature). Carregado pelo 08b (fxRelatorio) quando Relatórios › Financeiro ›
   Fluxo de caixa abre; o motor só dá as contas, os bancos e o hoje (MOTOR_EXT.fxRelApi, 08b) e os ouvintes da janela.
   A página continua a foto da v142 (14-relatorios.js, de outra área: só leitura); este arquivo refaz o que muda com o dado: o período, os filtros, os totais,
   o saldo por banco, o gráfico e a tabela, calculados das contas a receber e a pagar do protótipo (as mesmas de Financeiro › Fluxo de caixa) e do saldo de
   cada conta bancária (o da Conciliação, o mesmo da Dashboard financeira).
   Produção, Auvo_Suite origin/master f981543aac: FIX = Areas/Sistema/Views/FluxoDeCaixa/Index.cshtml; FJS = Scripts/Pages/fluxo-de-caixa/fluxoDeCaixa.js;
   auvo.internal: FCQ = Queries/FluxoCaixaQueries.cs.
   Entrega 8a:
   - período: o componente Período dos relatórios com os atalhos «Próximos 7, 15, 30, 60 e 90 dias» no lugar de Dia, Semana e Mês (abre em 15; FIX:60-77) e o
     intervalo livre no calendário, que aceita data passada (o histórico) e futura, até 90 dias (o limite e o aviso ficam no 08b, FX_PER_MAX); a dica do
     personalizado (FIX:63-67); trocar o período ajusta a granularidade (mais de 30 dias, Semanal), com o aviso (FJS:1111-1135);
   - Filtros: conta bancária («Todos (Consolidado)», fluxoCaixaOpcaoTodosConsolidado e as contas), categoria (Receitas e Despesas), granularidade (Diária, Semanal, Mensal; Diária ao abrir) e
     visão (Ambas, Realizadas, Previstas, com a dica); valem no «Aplicar»; «Limpar» volta a 30 dias e ao padrão e refaz (FJS:623-677);
   - «Totais do período» com o escopo (FJS:1137-1151) e os cinco totais com a dica de cada um (FIX:164-252): Saldo atual com a situação da conciliação em quatro
     estados e «Conciliar agora» (FJS:1347-1408), Entradas e Saídas previstas com a contagem, Saldo final projetado com «em relação a hoje», Menor saldo projetado
     com o dia (FJS:1153-1263); a faixa de saldo negativo, que fecha até amanhã;
   - «Saldo por banco», fechado ao abrir, com a contagem, a dica e, por banco, o saldo atual, o final projetado e a variação em reais e em % (FJS:1416-1471);
   - o gráfico «Evolução do saldo projetado» com as barras de entradas e de saídas, a linha do saldo (realizado e projetado), a marca «Hoje», o menor saldo
     rotulado, a legenda que liga e desliga cada série e os modos «Entradas e saídas» e «Apenas saldo» (FJS:1473-1531 e 1844-1990);
   - a tabela «Projeção detalhada»: a linha «Saldo inicial», um dia, semana ou mês por linha, o dia da semana, o traço sem movimento, o selo «NEGATIVO», a divisória
     «↑ Histórico · Hoje · Projeção ↓», «Expandir todos» e «Recolher todos», e o detalhamento de cada linha com as colunas da produção, as marcas «Em atraso desde»
     e «Parcial», o «Realizado» e o «Previsto» na visão Ambas e «Carregar mais 20» (FJS:2089-2277 e 2823-2975).
   Entrega 8b (11/12/2026): a dica do gráfico ao passar o mouse ou pelas setas (FJS:1745-1830), «Entenda o gráfico» no ⓘ do título (FIX:276-360) e o saldo mínimo
   inteiro (D-41; FIX:257-268 e 365-405; FJS:222-245, 498-570, 1209-1232, 1306-1345, 1605-1625, 1991-2030, 2204-2245): o campo em reais com a dica, só o Administrador e o
   Financeiro editam (?exemplo=nao-admin simula o Gestor), Enter salva e Esc cancela, o «Menor saldo» comparado, a faixa âmbar, a linha tracejada com a área e o rótulo,
   o eixo até 10% acima do mínimo, o selo «ABAIXO DO MÍNIMO» na tabela e o «Abaixo do mínimo» na dica. O mínimo fica guardado enquanto o protótipo está aberto (a produção
   guarda no navegador, por usuário).
   Entrega 8c (11/12/2026): o endereço da produção (FIN-8; FJS:313-466), #relatorio-fluxo?periodo=7|15|30|60|90&visao=mix|real|prev&mes=1-12&ano=aaaa&data=aaaa-mm-dd&contas=<conta>,
   que abre o relatório já aplicado (o mês vira Personalizado do dia 1 ao último, em Realizadas; o dia abre em Previstas e põe a linha à vista com um contorno
   de 4 s; a conta, só se estiver nas opções; o protótipo não tem o Guid da conta: vai o nome, como no filtro da Dashboard financeira), que a Dashboard passa a
   mandar; «Entenda a tabela» no ⓘ do título (FIX:416-515); o vazio «Sem lançamentos no período» com «Ampliar para 90 dias» (FJS:2148-2166) e a falha da carga
   (FJS:916-920; a tabela fica em «Carregando projeção...», como a produção). Para a 8d: a janela do lançamento (aqui o clique abre a página da conta), a
   exportação e as transferências (a janela e as transferências vieram na 8d; a exportação fica para a 8e).
   Entrega 8d (11/12/2026): as transferências entre contas (FCQ:392-412, 520-545 e 672-690; FJS:2606-2627 e 2900-2975), só com uma conta escolhida: no dia delas,
   antes de hoje Realizado e de hoje em diante Previsto, mudam o saldo da conta e não os totais de entradas e saídas (contam na quantidade de lançamentos); fora da
   visão Previstas; a linha diz «Transferência entre contas», «origem → destino» e «movimentação interna». O clique no lançamento abre a janela dele sem sair do
   relatório (FJS:2327-2421): a «Editar» da conta a receber ou a pagar, sem «Excluir», ou a da transferência, com a sobreposição «Carregando Conta a Receber...»
   (ou «Conta a Pagar», «Transferência Bancária») e a descrição; um clique por vez; ao fechar, o relatório se refaz com os mesmos filtros (FJS:714-725).
   ?exemplo=lancamento-erro e ?exemplo=lancamento-lento (30 s) mostram as duas falhas. Para a 8e: a exportação.
   Entrega 8e (11/12/2026): «Exportar em Excel» e «Exportar em PDF», no «Mais opções» do Topo de relatório (na produção, dois botões no alto da página), como a DRE
   e Centros de custo: o arquivo leva o que está aplicado, com o saldo mínimo da tela (FJS:2440-2522), e o nome da produção,
   Fluxo-de-Caixa-<conta ou Consolidado>-aaaammdd-aaaammdd.xlsx (ou .pdf; FluxoDeCaixaController.cs:292-318). A sobreposição «Gerando Excel...» (ou PDF) com «Aguarde
   enquanto o arquivo é preparado para download.», sem disparar duas vezes; ao terminar, o padrão do protótipo (05j): o arquivo fica no sino, em Download. Sem a
   projeção carregada, «Aplique os filtros antes de exportar.»; ?exemplo=exportar-falha dá «Falha ao gerar Excel. Tente novamente.» (ou PDF).
   ?exemplo=negativo põe uma saída que deixa o saldo negativo; ?exemplo=lancamentos-muitos, 45 recebimentos num dia (o «Carregar mais»);
   ?exemplo=conciliacao-antiga, a Conta digital conciliada há 45 dias; ?exemplo=sem-bancos, nenhuma conta bancária ativa (o vazio); ?exemplo=erro, a falha da
   carga; ?exemplo=erro-filtros, a falha das opções dos filtros. Só tela: ao recarregar, volta o exemplo */
(function () {
  var M = window.MOTOR_EXT, A = M && M.nfatApi, P = M && M.dreApi, F = M && M.fxRelApi; if (!A || !P || !F || M.fxrel) return;
  var esc = A.esc, ID = 'relatorio-fluxo', EX = location.search + location.hash;
  var TX = function (el) { return el ? el.textContent.trim() : ''; };
  var para = function (e) { e.stopImmediatePropagation(); e.preventDefault(); };

  /* ---------- números e datas ---------- */
  function r2(v) { return Math.round(v * 100) / 100; }
  function num(v) { return Math.abs(r2(v)).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function brl(v) { return (r2(v) < 0 ? '−' : '') + 'R$ ' + num(v); }
  function sinal(v) { return r2(v) === 0 ? '—' : (v > 0 ? '+' : '−') + 'R$ ' + num(v); }
  function eixo(v) { var a = Math.abs(v), t = a < 1000 ? String(Math.round(a)) : a < 1e6 ? String(Number((a / 1000).toFixed(1))).replace('.', ',') + 'k' : String(Number((a / 1e6).toFixed(1))).replace('.', ',') + 'M'; return (v < 0 && t !== '0' ? '−' : '') + 'R$ ' + t; } /* FJS:2765-2778 */
  function passo(x) { var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), q = x / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
  function dt(iso) { return new Date(iso + 'T12:00'); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function soma(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); }
  function dif(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }
  function br(s) { return s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; }
  function dm(s) { return s.slice(8, 10) + '/' + s.slice(5, 7); }
  var DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  function hoje() { return P.hoje(); }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function tri(t, x, r) { return A.tri({ titulo: t, texto: x }, r || t); }
  function triF(t, x, faltas, r) { return A.tri({ titulo: t, texto: x, faltas: faltas }, r || t); }

  /* ---------- o estado ---------- */
  var PADRAO = { conta: '', cat: '', gran: 'diario', visao: 'mix' };
  function copia(o) { return { conta: o.conta, cat: o.cat, gran: o.gran, visao: o.visao }; }
  var S = { per: { n: 15 }, ras: copia(PADRAO), ap: copia(PADRAO), modo: 'es', oc: {}, ab: {}, pag: {}, bancos: false, fechado: {}, gAuto: null, R: null, carrega: false, q: '', ini: false, min: null, minEd: false, minRasc: '', hov: -1 };
  var PODE = !/[?&]exemplo=nao-admin\b/.test(EX); /* FluxoDeCaixaController.cs:56 e FJS:245-249: só o Administrador e o Financeiro editam o saldo mínimo; os outros veem o valor */
  var ATALHOS = [7, 15, 30, 60, 90];
  function faixa() { var h = hoje(); return S.per.n ? { de: h, ate: soma(h, S.per.n) } : { de: S.per.de, ate: S.per.ate }; } /* FJS:949-954: o atalho vai de hoje a hoje + N dias */
  function rotPer() { var r = faixa(); return S.per.n ? 'Próximos ' + S.per.n + ' dias' : br(r.de) + ' a ' + br(r.ate); }

  /* ---------- o dado: as contas do protótipo viram lançamentos (FCQ:224-545) ---------- */
  function dataQuit(d) { var c = (d.cels || [])[0] || {}, v = String(c.v || ''), m;
    if (/^hoje$/i.test(v)) return hoje(); if ((m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v))) return m[3] + '-' + m[2] + '-' + m[1]; if ((m = /^(\d{2})\/(\d{2})$/.exec(v))) return hoje().slice(0, 4) + '-' + m[2] + '-' + m[1]; return hoje(); }
  function isoBR(s) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : null; }
  function exemplos() { var h = hoje(), L = [], B = (bancos()[0] || {}).nome || '';
    if (/[?&]exemplo=negativo\b/.test(EX)) L.push({ id: 'ex-neg', tipo: 'saida', status: 'previsto', desc: 'Folha de pagamento · outubro', cli: 'Equipe técnica', valor: 26000, dia: soma(h, 3), venc: soma(h, 3), banco: B, cat: 'Despesa da equipe', ex: 1 });
    if (/[?&]exemplo=lancamentos-muitos\b/.test(EX)) for (var i = 1; i <= 45; i++) L.push({ id: 'ex-m' + i, tipo: 'entrada', status: 'previsto', desc: 'Recebimento avulso nº ' + (300 + i), cli: 'Cliente ' + ('0' + i).slice(-2), valor: 50 + i * 7, dia: soma(h, 2), venc: soma(h, 2), banco: B, cat: 'Avulsas', ex: 1 });
    return L; }
  function lancamentos() { var L = [], h = hoje();
    F.contas().forEach(function (d) { if (d.lado !== 'receber' && d.lado !== 'pagar') return;
      var tipo = d.lado === 'receber' ? 'entrada' : 'saida', base = { conta: d, desc: d.titulo, cli: d.cli || '', cat: F.categoria(d), venc: F.venc(d) || '' }, ja = 0, vt = F.valor(d);
      var bx = d.lado === 'receber' ? F.recs(d).map(function (r) { return { b: +r.v || 0, v: +r.l || +r.v || 0, dia: isoBR(r.data) || hoje(), banco: r.conta || F.banco(d) }; })
        : F.pags(d).map(function (p) { return { b: +p.v || 0, v: (+p.v || 0) + (+p.a || 0) - (+p.ds || 0), dia: isoBR(p.data) || hoje(), banco: p.conta || F.banco(d) }; });
      if (F.quitada(d) && !bx.length) bx = [{ b: vt, v: vt, dia: dataQuit(d), banco: F.banco(d) }];
      bx.forEach(function (x, i) { ja += x.b; L.push(Object.assign({}, base, { id: d.id + ':b' + i, tipo: tipo, status: 'realizado', valor: r2(x.v), dia: x.dia, banco: x.banco, venc: base.venc || x.dia })); }); /* a conta paga do protótipo não guarda o vencimento: a data da baixa */ /* realizadas: o valor recebido líquido, no dia da baixa (FCQ:415-470) */
      var falta = r2(vt - ja); if (F.quitada(d) || falta <= 0.005) return;
      var v = base.venc || h, at = v < h; /* em aberto: o que falta, no vencimento; a vencida entra em hoje, com a marca (FCQ:469-471) */
      L.push(Object.assign({ id: d.id, tipo: tipo, status: 'previsto', valor: falta, dia: at ? h : v, atraso: at, banco: F.banco(d), total: ja > 0 ? r2(vt) : null }, base)); });
    return L.concat(exemplos()); }
  function transfs(conta) { var h = hoje(); /* FCQ:392-412 e 520-545: as da conta escolhida, no período; antes de hoje Realizado, de hoje em diante Previsto; a descrição é fixa */
    return (F.transf ? F.transf() : []).filter(function (t) { return t.de === conta || t.para === conta; }).map(function (t) { var en = t.para === conta;
      return { id: 'tr:' + t.id, tr: t, tipo: 'transf', dir: en ? 'entrada' : 'saida', status: t.data < h ? 'realizado' : 'previsto', desc: 'Transferência entre contas', cli: '', valor: r2(+t.v || 0), dia: t.data, venc: t.data, banco: conta, cat: null }; }); }
  function bancos() { F.d51(); if (/[?&]exemplo=sem-bancos\b/.test(EX)) return []; /* FCQ:97-100: sem conta ativa, projeção vazia */ var ant = /[?&]exemplo=conciliacao-antiga\b/.test(EX), ID_ = [12, ant ? 45 : 3, null]; /* a idade da última conciliação: o protótipo não guarda; exemplo fixo por conta */
    return F.cbContas().map(function (c, i) { return { nome: F.nomeConc(c), saldo: r2(F.cbSaldo(c)), pend: F.cbPend(c) > 0, idade: i < ID_.length ? ID_[i] : null }; }); }

  /* ---------- a projeção (FCQ:549-850) ---------- */
  function calcula() {
    var ap = S.ap, r = faixa(), h = hoje(), B = bancos(), bs = ap.conta ? B.filter(function (b) { return b.nome === ap.conta; }) : B;
    var L = (B.length ? lancamentos() : []).filter(function (l) { return (!ap.conta || l.banco === ap.conta) && (!ap.cat || l.cat === ap.cat); });
    if (ap.conta && B.length) L = L.concat(transfs(ap.conta)); /* a categoria não alcança a transferência (FCQ:224-243) */
    var saldoAtual = r2(bs.reduce(function (s, b) { return s + b.saldo; }, 0)), net = function (l) { return (l.tipo === 'transf' ? l.dir === 'entrada' : l.tipo === 'entrada') ? l.valor : -l.valor; };
    var verReal = ap.visao !== 'prev', verPrev = ap.visao !== 'real';
    var ini = ap.visao === 'prev' && r.de < h ? h : r.de, fim = ap.visao === 'real' && r.ate >= h ? soma(h, -1) : r.ate;
    var semHist = ap.visao === 'real' && r.de >= h;
    /* o saldo inicial (FCQ:549-640): com início no passado, o saldo atual menos o que entrou e saiu de lá até hoje; no futuro, o atual mais o previsto até a véspera;
       na visão Previstas, o saldo atual */
    var s0 = saldoAtual;
    if (ini <= h && ap.visao !== 'prev') L.forEach(function (l) { if (l.tipo !== 'transf' && l.status === 'realizado' && l.dia >= ini && l.dia <= h) s0 -= net(l); });
    if (ini > h) L.forEach(function (l) { if (l.tipo !== 'transf' && l.status === 'previsto' && l.dia >= h && l.dia < ini) s0 += net(l); });
    if (ap.visao !== 'prev') L.forEach(function (l) { if (l.tipo === 'transf' && l.dia >= ini) s0 -= net(l); }); /* a transferência já está no saldo atual (a consolidação muda na hora, FCQ:565-568); a abertura só leva as de antes do início (FCQ:553-554 e 621-634) e a do período entra no dia dela */
    s0 = r2(s0);
    var no = L.filter(function (l) { if (l.dia < ini || l.dia > fim) return false; if (l.tipo === 'transf' && ap.visao === 'prev') return false; /* FCQ:570-579 */ if (l.status === 'realizado') return verReal && (ap.visao === 'real' ? l.dia < h : l.dia <= h); return verPrev && fim >= h; });
    no.sort(function (a, b) { return a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : (a.status === b.status ? 0 : a.status === 'realizado' ? -1 : 1) || String(a.desc).localeCompare(String(b.desc), 'pt-BR'); });
    var pontos = [];
    if (!semHist && ini <= fim && B.length) {
      var chave = function (d) { if (ap.gran === 'semanal') { var w = (dt(d).getDay() + 6) % 7; return soma(d, -w); } return ap.gran === 'mensal' ? d.slice(0, 7) + '-01' : d; };
      var mapa = {}, s = s0;
      for (var d = ini; d <= fim; d = soma(d, 1)) { var k = chave(d), p = mapa[k]; if (!p) { p = mapa[k] = { ini: d, fim: d, ent: 0, sai: 0, tr: 0, lancs: [] }; pontos.push(p); } p.fim = d; }
      no.forEach(function (l) { var p = mapa[chave(l.dia)]; if (!p) return; if (l.tipo === 'entrada') p.ent += l.valor; else if (l.tipo === 'saida') p.sai += l.valor; else p.tr += net(l); p.lancs.push(l); }); /* FCQ:672-690: a transferência muda o saldo, não as entradas e saídas */
      pontos.forEach(function (p, i) { p.ent = r2(p.ent); p.sai = r2(p.sai); s = r2(s + p.ent - p.sai + p.tr); p.saldo = s; p.i = i; p.passado = p.fim < h; p.hoje = p.ini <= h && p.fim >= h; });
    }
    var ent = r2(pontos.reduce(function (z, p) { return z + p.ent; }, 0)), sai = r2(pontos.reduce(function (z, p) { return z + p.sai; }, 0));
    var men = null; pontos.forEach(function (p) { if (!men || p.saldo < men.saldo) men = p; });
    var neg = pontos.filter(function (p) { return p.saldo < 0; })[0] || null;
    var nE = no.filter(function (l) { return l.tipo === 'entrada' || l.dir === 'entrada'; }).length, nS = no.length - nE; /* FJS:1164-1172: a transferência conta pela direção */
    /* saldo por banco (FCQ:858-940): todos os bancos, mesmo com um escolhido; o que não foi escolhido fica com a variação zero */
    var pb = B.map(function (b) { var v = 0; if (!ap.conta || b.nome === ap.conta) { lancamentos().forEach(function (l) { if (l.banco === b.nome && (!ap.cat || l.cat === ap.cat) && l.status === 'previsto' && l.dia >= h && l.dia <= r.ate) v += net(l); });
        (F.transf ? F.transf() : []).forEach(function (t) { if (t.data >= h && t.data <= r.ate && t.data >= r.de) v += t.para === b.nome ? +t.v : t.de === b.nome ? -t.v : 0; }); } /* FCQ:916-922: as do período, de hoje em diante */
      v = r2(v); return { nome: b.nome, atual: b.saldo, fim: r2(b.saldo + v), v: v, p: b.saldo ? v / Math.abs(b.saldo) * 100 : 0 }; });
    /* a conciliação (FCQ:953-1024; FJS:1347-1408): com todos, a pendência de qualquer conta e a idade da pior; conta que nunca conciliou não tem idade */
    var cc = { pend: bs.some(function (b) { return b.pend; }), idade: !bs.length || bs.some(function (b) { return b.idade == null; }) ? null : Math.max.apply(null, bs.map(function (b) { return b.idade; }).concat([0])) };
    return { de: r.de, ate: r.ate, ini: ini, fim: fim, s0: s0, saldoAtual: saldoAtual, ent: ent, sai: sai, final: pontos.length ? pontos[pontos.length - 1].saldo : saldoAtual, men: men, neg: neg, nE: nE, nS: nS, pontos: pontos, porBanco: pb, conc: cc, semHist: semHist, um: ap.conta, nb: B.length }; }

  /* ---------- os textos da produção ---------- */
  var DICA = { /* FIX e Translate.resx */
    atual: 'Saldo consolidado dos bancos hoje, já com as baixas feitas hoje. Em "Todos (Consolidado)", soma todos os bancos ativos; com filtro de banco, mostra apenas o saldo dele.',
    ent: 'Soma das entradas do período. Na visão Ambas, contas a receber em aberto com vencimento no período (as vencidas entram em hoje) mais os recebimentos já realizados dentro dele; na visão Previstas, só as contas em aberto. Previstas pelo valor bruto; realizadas pelo valor líquido de taxas.',
    sai: 'Soma das saídas do período. Na visão Ambas, contas a pagar em aberto com vencimento no período (as vencidas entram em hoje) mais os pagamentos já realizados dentro dele; na visão Previstas, só as contas em aberto.',
    fim: 'Saldo estimado para o último dia do período: linha Saldo inicial da projeção detalhada + entradas − saídas do período. Na visão Previstas, o saldo inicial é o Saldo atual. Verde se positivo, vermelho se negativo.',
    men: 'Identifica o dia mais crítico do período: o ponto mais baixo do saldo durante a projeção. Referência para antecipação de recebíveis ou postergamento de pagamentos antes que o saldo aperte.',
    bancos: 'Detalhamento por banco da empresa: saldo atual de cada banco e a variação prevista até o fim do período selecionado. Permite identificar onde o dinheiro está concentrado e a evolução esperada por banco, complementar ao card Saldo atual consolidado.',
    per: 'Permite selecionar uma data passada para visualização do histórico ou uma data futura para projeção. A linha vertical "Hoje" no gráfico marca o ponto atual. Intervalo máximo de 90 dias entre data inicial e final.',
    min: 'Definição de saldo de reserva. Monitoramento automático da projeção financeira com alertas em caso de saldo abaixo do valor estipulado. Auxilia no gerenciamento de antecipações ou retenção de pagamentos. Deixar em branco para desativar o alerta.' };
  var LEG_G = { titulo: 'Entenda o gráfico', texto: 'Os valores detalhados são exibidos ao passar o mouse sobre o gráfico.', faltas: [ /* FIX:276-360; resx fluxoCaixaLegenda* */
    { tipo: 'Movimentação do dinheiro', x: 'Linha roxa: evolução do saldo dia após dia (em cinza, o saldo já realizado). Barras verdes: dinheiro que deve entrar. Barras vermelhas: dinheiro que deve sair.' },
    { tipo: 'Atenção e alertas', x: 'Ponto laranja: o menor saldo projetado no período. Ponto vermelho: saldo negativo na data. Linha tracejada vermelha: nível de segurança configurado. Selo «Abaixo do mínimo»: aparece na dica do dia em que o saldo projetado fica abaixo do nível de segurança configurado, mas ainda positivo.' },
    { tipo: 'Posição no tempo', x: 'Linha tracejada roxa: marca a data de hoje, separando o saldo já realizado das projeções futuras.' }] };
  var LEG_T = { titulo: 'Entenda a tabela', texto: 'Clique numa linha do detalhamento para abrir o lançamento original.', faltas: [ /* FIX:416-515; resx fluxoCaixaTiposDeLancamento a fluxoCaixaLegendaFooterTabela.
      O Tooltip rico mostra até três grupos: «Tipos de lançamento» e «Status do lançamento», as duas colunas do lançamento, vão juntos; a nota do fim vai no texto, no alto, como em «Entenda o gráfico» */
    { tipo: 'Tipo e status do lançamento', x: 'Entrada: conta a receber prevista ou já recebida no período. Saída: conta a pagar prevista ou já paga no período. Transferência: movimentação entre bancos próprios; não afeta o consolidado da empresa. Realizado: valor já efetivado em conciliação bancária. Previsto: lançamento ainda não efetivado, entra na projeção futura.' },
    { tipo: 'Marcadores especiais', x: 'Parcial: a conta já teve parte recebida ou paga; o valor exibido é apenas o saldo em aberto, o que falta entrar ou sair, e o total original aparece logo abaixo, em cinza. Em atraso: lançamento vencido que ainda está em aberto; aparece em hoje, com o vencimento original na marca.' }, /* FCQ:469-471: a vencida entra em hoje (a legenda da produção diz «na data de vencimento original»; vale o que a tela mostra) */
    { tipo: 'Alertas no resumo do período', x: 'Abaixo do mínimo: o saldo final do dia ficou abaixo do saldo mínimo de segurança configurado, mas ainda positivo. Negativo: o saldo final do dia ficou negativo; as saídas previstas superam as entradas e o saldo disponível.' }] };
  var VISAO_F = [{ tipo: 'Ambas', x: 'exibição de histórico e projeções futuras.' }, { tipo: 'Realizadas', x: 'apenas lançamentos já efetivados (passado).' }, { tipo: 'Previstas', x: 'apenas lançamentos em aberto, de hoje em diante.' }]; /* o Tooltip rico mostra até três itens; o fecho da produção («Impacta cards, gráficos, tabelas e drill-down.») vai no texto */

  /* ---------- os totais (FIX:164-252; FJS:1153-1263) ---------- */
  var S_SUB = 'display:block;-webkit-line-clamp:unset;overflow:visible;white-space:normal';
  function cartao(k, rot, dica, val, sub, cor, valCor) {
    return '<div class="r122k ' + (cor === 'var(--risco-texto)' ? 'crit' : 'info') + '" data-ds="Célula do indicador" data-fx2-k="' + k + '"' + (cor ? ' style="border-top-color:' + cor + '"' : '') + '><div class="r122-cab"><div class="r122-rot"><span>' + esc(rot) + '</span>' + tri(rot, dica) + '</div></div>' +
      '<div class="r122-nx"><div class="r122-num"><b' + (valCor ? ' style="color:' + valCor + '"' : '') + '>' + esc(val) + '</b></div></div><span class="r122-rod" data-rod-p="" style="' + S_SUB + '">' + (sub || '') + '</span></div>'; }
  function conc(R) { var c = R.conc, um = !!R.um, t, cor, ic;
    if (c.pend) { t = um ? 'Saldo não conciliado' : 'Há banco(s) sem conciliação'; cor = 'var(--risco-texto)'; ic = '!'; }
    else if (c.idade != null && c.idade > 30) { t = 'Última conciliação há ' + c.idade + ' dias'; cor = 'var(--atencao-texto)'; ic = '!'; }
    else if (c.idade != null) { t = c.idade === 0 ? 'Conciliado hoje' : c.idade === 1 ? 'Conciliado há 1 dia' : 'Conciliado há ' + c.idade + ' dias'; cor = 'var(--texto-secundario)'; ic = '✓'; }
    else { t = 'Conciliado'; cor = 'var(--texto-secundario)'; ic = '✓'; }
    return '<span data-fx2-conc="" style="display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-4);color:' + cor + '"><span aria-hidden="true" style="font-weight:700">' + ic + '</span>' + esc(t) +
      (c.pend ? ' <a href="#conciliacao" data-fx2-concilia="" style="color:var(--texto-link);font-weight:600">Conciliar agora</a>' : '') + '</span>'; }
  function cartoes(R) { var z = !R;
    if (z) return cartao('atual', 'Saldo atual', DICA.atual, '—') + cartao('ent', 'Entradas previstas', DICA.ent, '—') + cartao('sai', 'Saídas previstas', DICA.sai, '—') + cartao('fim', 'Saldo final projetado', DICA.fim, '—') + cartao('men', 'Menor saldo projetado', DICA.men, '—');
    var dl = r2(R.final - R.saldoAtual), cf = R.final < 0 ? 'var(--risco-texto)' : 'var(--sucesso-texto)';
    var sf = Math.abs(dl) > 0.01 ? '<span style="color:' + (dl >= 0 ? 'var(--sucesso-texto)' : 'var(--risco-texto)') + '"><span aria-hidden="true">' + (dl >= 0 ? '↑' : '↓') + '</span> ' + esc('R$ ' + num(dl)) + ' em relação a hoje</span>' : '';
    var m = R.men, mv = m ? m.saldo : R.saldoAtual, mn = S.min, /* série vazia (Realizadas sem histórico): o saldo final e o menor saldo são o saldo atual, sem data nem seta (FCQ:822 e 846) */ ab = mn && mv >= 0 && mv < mn, cm = mv < 0 ? 'var(--risco-texto)' : ab ? 'var(--atencao-texto)' : 'var(--sucesso-texto)'; /* FJS:1209-1232: o mínimo muda a cor e o texto */
    var sm = (m ? esc('em ' + dm(m.ini)) : '') + (mv < 0 ? '<br><span style="color:var(--risco-texto);font-weight:600"><span aria-hidden="true">!</span> Saldo projetado fica negativo</span>'
      : ab ? '<br><span style="color:var(--atencao-texto);font-weight:600"><span aria-hidden="true">!</span> Abaixo do saldo mínimo de ' + esc(brl(mn)) + '</span>' : mn ? '<br><span style="color:var(--sucesso-texto)">' + esc(brl(mv - mn)) + ' acima do mínimo</span>' : '');
    return cartao('atual', 'Saldo atual', DICA.atual, brl(R.saldoAtual), conc(R)) + cartao('ent', 'Entradas previstas', DICA.ent, brl(R.ent), esc(pl(R.nE, 'lançamento', 'lançamentos'))) +
      cartao('sai', 'Saídas previstas', DICA.sai, brl(R.sai), esc(pl(R.nS, 'lançamento', 'lançamentos'))) + cartao('fim', 'Saldo final projetado', DICA.fim, brl(R.final), sf, cf) + cartao('men', 'Menor saldo projetado', DICA.men, brl(mv), sm, cm); }
  function escopo(R) { var c = S.ap.conta; return rotPer() + ' · ' + (c || 'Todos os bancos'); } /* FJS:1137-1151 */

  /* a faixa de saldo negativo (FIX:257-263; FJS:1235-1262): fecha até amanhã. «falta no DS»: faixa de aviso da página; a borda do .det-alerta */
  function faixa1(k, tipo, borda, html) {
    /* FIN-VISTO da main (/ds-codigo, 08/12): o aviso é a Faixa de aviso do DS (componentes/o-que-ver.js), crítica no saldo negativo e neutra no saldo mínimo; o × fecha até amanhã */
    if (window.FaixaAviso) return window.FaixaAviso({ tipo: tipo === 'risco' ? 'critica' : 'neutra', html: html, nome: k === 'neg' ? 'Saldo projetado negativo' : 'Saldo abaixo do mínimo', at: 'data-fx2-faixa="' + k + '"', fecha: { t: 'Fechar aviso', dica: 'Fechar (volta a aparecer amanhã)', at: 'data-fx2-x="' + k + '"' } });
    return '<div data-fx2-faixa="' + k + '" role="status" style="display:flex;align-items:flex-start;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-left:4px solid var(--' + borda + ');background:var(--' + tipo + '-fundo);color:var(--' + tipo + '-texto);border-radius:var(--md-sys-shape-corner-extra-small)">' +
      '<span style="flex:1;min-width:0">' + html + '</span>' +
      '<button type="button" data-fx2-x="' + k + '" aria-label="Fechar aviso" title="Fechar (volta a aparecer amanhã)" style="flex:none;box-sizing:border-box;width:var(--md-sys-space-24);height:var(--md-sys-space-24);display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;background:none;color:inherit;cursor:pointer;border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-title-medium-size)"><span aria-hidden="true">×</span></button></div>'; }
  function abaixo(p) { return !!S.min && p.saldo >= 0 && p.saldo < S.min; }
  function faixas(R) { var h = hoje(), o = ''; if (!R) return '';
    if (R.neg && S.fechado.neg !== h) o += faixa1('neg', 'risco', 'risco-borda', '<strong>Atenção:</strong> saldo projetado ficará negativo em ' + esc(br(R.neg.ini)) + ' (menor saldo: ' + esc(brl(R.men.saldo)) + ').');
    var a = R.pontos.filter(abaixo)[0]; /* FJS:1306-1345: a âmbar, o primeiro dia entre zero e o mínimo; as duas são independentes */
    if (a && S.fechado.min !== h) o += faixa1('min', 'atencao', 'atencao-solido', '<strong>Atenção:</strong> em ' + esc(br(a.ini)) + ' o saldo projetado será ' + esc(brl(a.saldo)) + ', abaixo do mínimo de segurança configurado (' + esc(brl(S.min)) + ').');
    return o; }

  /* ---------- saldo por banco (FIX:140-159; FJS:1416-1471) ---------- */
  var S_BLOCO = 'display:flex;flex-direction:column;gap:var(--md-sys-space-12);padding:var(--md-sys-space-12) var(--md-sys-space-16);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-large)';
  function porBanco(R) { if (!R || R.nb <= 1) return '';
    var ab = S.bancos, h = '<div data-fx2-bancos="" style="' + S_BLOCO + '"><div style="display:flex;align-items:center;gap:var(--md-sys-space-8)">' +
      '<button type="button" data-fx2-bt-bancos="" aria-expanded="' + ab + '" style="cursor:pointer;font-family:inherit;background:none;border:0;padding:0;display:inline-flex;align-items:center;gap:var(--md-sys-space-8);color:var(--texto-principal);font-size:var(--md-sys-typescale-title-small-size);font-weight:600">' +
      '<span aria-hidden="true" style="display:inline-block;width:var(--md-sys-space-12)">' + (ab ? '▾' : '▸') + '</span>Saldo por banco</button>' + tri('Saldo por banco', DICA.bancos) +
      '<span style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">(' + pl(R.porBanco.length, 'banco ativo', 'bancos ativos') + ')</span></div>';
    if (ab) h += '<div data-fx2-bancos-grade="" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(calc(var(--md-sys-space-24) * 10),1fr));gap:var(--md-sys-space-12)">' + R.porBanco.map(function (b) {
      var up = b.v >= 0, cv = up ? 'var(--sucesso-texto)' : 'var(--risco-texto)', pc = (up ? '+' : '−') + Math.abs(b.p).toFixed(1).replace('.', ',') + '%';
      return '<div data-fx2-banco="' + esc(b.nome) + '" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);min-width:0">' +
        '<b style="font-size:var(--md-sys-typescale-body-medium-size);overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(b.nome) + '">' + esc(b.nome) + '</b>' +
        '<div style="display:flex;gap:var(--md-sys-space-16);flex-wrap:wrap"><span style="display:flex;flex-direction:column"><span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">Saldo atual</span><b>' + esc(brl(b.atual)) + '</b></span>' +
        '<span style="display:flex;flex-direction:column"><span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">Saldo final projetado</span><b' + (b.fim < 0 ? ' style="color:var(--risco-texto)"' : '') + '>' + esc(brl(b.fim)) + '</b></span></div>' +
        '<span style="font-size:var(--md-sys-typescale-body-small-size);color:' + cv + '"><span aria-hidden="true">' + (up ? '↑' : '↓') + '</span> ' + esc((up ? '+' : '−') + 'R$ ' + num(b.v) + ' (' + pc + ')') + '</span></div>'; }).join('') + '</div>';
    return h + '</div>'; }

  /* ---------- o gráfico (FJS:1473-1531, 1844-1990). Um eixo só, em reais; «falta no DS»: o gráfico de linha sobre barras e a paleta de séries.
     Cores: entradas no verde e saídas no vermelho do texto de sucesso e de risco, como o relatório de Centros de custo; a linha no roxo da ação, o realizado
     em cinza; o menor saldo no âmbar de atenção (no risco, se negativo). A linha é uma faixa preenchida (o guardião reserva o traço aos ícones) ---------- */
  var GW = 1040, GH = 262, GX0 = 84, GX1 = 1028, GY0 = 18, GY1 = 222, PR = 'var(--acao-primaria)', CR = 'var(--texto-secundario)', VD = 'var(--sucesso-texto)', VM = 'var(--risco-texto)';
  var S_TXG = 'font-size:var(--md-sys-typescale-label-small-size);fill:var(--texto-secundario)';
  function faixaLinha(pts, cor) { return pts.slice(1).map(function (q, i) { var p = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.sqrt(dx * dx + dy * dy) || 1, ox = -dy / n * 1.25, oy = dx / n * 1.25, f = function (x, y) { return (Math.round(x * 10) / 10) + ',' + (Math.round(y * 10) / 10); };
    return '<polygon points="' + [f(p[0] + ox, p[1] + oy), f(q[0] + ox, q[1] + oy), f(q[0] - ox, q[1] - oy), f(p[0] - ox, p[1] - oy)].join(' ') + '" style="fill:' + cor + ';pointer-events:none"></polygon>'; }).join(''); }
  function rotPt(p) { return S.ap.gran === 'mensal' ? MES[+p.ini.slice(5, 7) - 1] + '/' + p.ini.slice(0, 4) : S.ap.gran === 'semanal' ? dm(p.ini) + ' - ' + dm(p.fim) : dm(p.ini); }
  function quad(cor) { return '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-12);height:var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-extra-small);background:' + cor + ';opacity:.6"></span>'; }
  function traco(cor) { return '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-16);height:3px;border-radius:var(--md-sys-shape-corner-extra-small);background:' + cor + '"></span>'; }
  function series(R) { var temPas = R.pontos.some(function (p) { return p.passado; }), L = [];
    if (S.modo === 'es') L.push(['ent', 'Entradas', quad(VD)], ['sai', 'Saídas', quad(VM)]);
    if (temPas) L.push(['real', 'Saldo realizado', traco(CR)]); L.push(['proj', 'Saldo projetado', traco(PR)]);
    if (S.min) L.push(['min', 'Saldo mínimo', '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-16);border-top:2px dashed ' + VM + '"></span>']); return L; }
  function grafico(R) {
    if (!R) return '<p style="margin:0;padding:var(--md-sys-space-32) 0;text-align:center;color:var(--texto-secundario)">Carregando fluxo de caixa...</p>';
    var pts = R.pontos; if (!pts.length) return '<p style="margin:0;padding:var(--md-sys-space-32) 0;text-align:center;color:var(--texto-secundario)">Sem lançamentos no período</p>';
    var es = S.modo === 'es', oc = S.oc, vs = [0, R.s0]; pts.forEach(function (p) { vs.push(p.saldo); if (es) { if (!oc.ent) vs.push(p.ent); if (!oc.sai) vs.push(-p.sai); } }); if (S.min && !oc.min) vs.push(S.min * 1.1); /* FJS:1680: o eixo vai a 10% acima do mínimo */
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs); if (hi === lo) hi = lo + 1000; var st = passo((hi - lo) / 4); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi === lo) hi = lo + st;
    var Y = function (v) { return Math.round((GY1 - (v - lo) / (hi - lo) * (GY1 - GY0)) * 10) / 10; }, n = pts.length, gu = (GX1 - GX0) / n, bw = Math.max(2, Math.min(24, gu * 0.32)), y0 = Y(0);
    var h = '<svg data-fx2-svg="" tabindex="0" viewBox="0 0 ' + GW + ' ' + GH + '" width="100%" role="img" aria-describedby="fx2-gtip" aria-label="' + esc('Evolução do saldo projetado, ' + rotPer() + ': de ' + brl(R.s0) + ' a ' + brl(R.final) + (R.men ? '; menor saldo ' + brl(R.men.saldo) + ' em ' + dm(R.men.ini) : '') + '. Use as setas para ver cada ponto') + '" style="display:block;overflow:visible;outline-offset:var(--md-sys-space-4)">';
    for (var v = lo; v <= hi + st / 2; v += st) { var yv = Y(v); h += '<line x1="' + GX0 + '" x2="' + GX1 + '" y1="' + yv + '" y2="' + yv + '" style="stroke:' + (Math.abs(v) < st / 1000 ? 'var(--borda-campo-linha)' : 'var(--borda-linha)') + '"></line><text x="' + (GX0 - 10) + '" y="' + (yv + 4) + '" text-anchor="end" style="' + S_TXG + '">' + eixo(v) + '</text>'; }
    var cx = function (i) { return Math.round((GX0 + gu * (i + 0.5)) * 10) / 10; }, ym = S.min && !oc.min ? Y(S.min) : null; if (ym != null && (ym < GY0 - 2 || ym > GY1 + 2)) ym = null; if (ym != null) ym = Math.max(GY0, Math.min(GY1, ym));
    h += '<rect data-fx2-hl="" x="' + GX0 + '" y="' + GY0 + '" width="' + (Math.round(gu * 10) / 10) + '" height="' + (GY1 - GY0) + '" style="fill:var(--fundo-sutil);opacity:0;pointer-events:none"></rect>'; /* a coluna do ponto sob o mouse */
    if (ym != null) h += '<rect x="' + GX0 + '" y="' + ym + '" width="' + (GX1 - GX0) + '" height="' + (Math.round((GY1 - ym) * 10) / 10) + '" style="fill:' + VM + ';opacity:.06;pointer-events:none"></rect>'; /* FJS:1991-2030: a área abaixo do mínimo, em tom leve */
    if (es) pts.forEach(function (p, i) { var bar = function (val, x0, cor) { var yv = Y(val), t = Math.min(yv, y0), hh = Math.abs(y0 - yv); return hh ? '<rect x="' + x0 + '" y="' + t + '" width="' + bw + '" height="' + hh + '" style="fill:' + cor + ';fill-opacity:.6"></rect>' : ''; };
      if (!oc.ent) h += bar(p.ent, cx(i) - bw - 1, VD); if (!oc.sai) h += bar(-p.sai, cx(i) + 1, VM); });
    /* a marca «Hoje» (FJS:1906-1990): traço vertical, que não existe na granularidade mensal */
    var iH = -1; pts.forEach(function (p, i) { if (p.hoje) iH = i; });
    if (iH >= 0 && S.ap.gran !== 'mensal' && pts.some(function (p) { return p.passado; })) { var xh = cx(iH) - gu / 2; for (var yy = GY0; yy < GY1; yy += 8) h += '<rect x="' + (xh - 1) + '" y="' + yy + '" width="2" height="4" style="fill:' + PR + ';opacity:.7"></rect>'; h += '<text x="' + xh + '" y="' + (GY0 - 6) + '" text-anchor="middle" style="' + S_TXG + ';font-weight:600">Hoje</text>'; }
    var P0 = pts.map(function (p, i) { return [cx(i), Y(p.saldo)]; }), ult = -1; pts.forEach(function (p, i) { if (p.passado) ult = i; });
    if (!oc.real && ult >= 0) h += faixaLinha(P0.slice(0, ult + 2 > n ? n : ult + 2), CR);
    if (!oc.proj) h += faixaLinha(P0.slice(Math.max(0, ult + 1 >= n ? n - 1 : ult + 1)), PR);
    if (ym != null) { for (var xm = GX0; xm < GX1; xm += 10) h += '<rect x="' + xm + '" y="' + (ym - 0.75) + '" width="6" height="1.5" style="fill:' + VM + ';pointer-events:none"></rect>';
      h += '<text x="' + (GX1 - 4) + '" y="' + (ym - 5) + '" text-anchor="end" style="font-size:var(--md-sys-typescale-label-small-size);font-weight:600;fill:' + VM + '">' + esc('Saldo mínimo ' + brl(S.min)) + '</text>'; } /* a linha tracejada e o rótulo */
    if (n <= 60) pts.forEach(function (p, i) { var vis = p.passado ? !oc.real : !oc.proj; if (vis) h += '<circle cx="' + P0[i][0] + '" cy="' + P0[i][1] + '" r="3" style="fill:' + (p.passado ? CR : PR) + ';pointer-events:none"></circle>'; });
    if (R.men) { var mi = R.men.i, cm = R.men.saldo < 0 ? VM : 'var(--atencao-texto)', mx = P0[mi][0], my = P0[mi][1], tx = 'Menor saldo: ' + rotPt(R.men) + ' — ' + brl(R.men.saldo), anc = mx > GX1 - 160 ? 'end' : mx < GX0 + 160 ? 'start' : 'middle', ty = my + 22 > GY1 - 2 ? my - 12 : my + 22, tw = tx.length * 6.4, tx0 = anc === 'end' ? mx - tw : anc === 'start' ? mx : mx - tw / 2;
      h += '<circle data-fx2-men="" cx="' + mx + '" cy="' + my + '" r="7" style="fill:var(--fundo-superficie);pointer-events:none"></circle><circle cx="' + mx + '" cy="' + my + '" r="5" style="fill:' + cm + ';pointer-events:none"></circle>' +
        '<rect x="' + (Math.round(tx0) - 4) + '" y="' + (ty - 12) + '" width="' + (Math.round(tw) + 8) + '" height="16" rx="4" style="fill:var(--fundo-superficie);opacity:.9;pointer-events:none"></rect>' +
        '<text x="' + mx + '" y="' + ty + '" text-anchor="' + anc + '" style="font-size:var(--md-sys-typescale-label-small-size);font-weight:700;fill:' + cm + '">' + esc(tx) + '</text>'; }
    var cada = Math.max(1, Math.ceil(n / 12)); pts.forEach(function (p, i) { if (i % cada && i !== n - 1) return; h += '<text x="' + cx(i) + '" y="' + (GY1 + 18) + '" text-anchor="middle" style="' + S_TXG + '">' + esc(S.ap.gran === 'semanal' ? dm(p.ini) : rotPt(p)) + '</text>'; });
    pts.forEach(function (p, i) { h += '<rect data-fx2-pt="' + i + '" x="' + (Math.round((GX0 + gu * i) * 10) / 10) + '" y="' + GY0 + '" width="' + (Math.round(gu * 10) / 10) + '" height="' + (GY1 - GY0) + '" style="fill:transparent"></rect>'; }); /* a área de cada ponto, para a dica */
    h += '</svg><div data-fx2-gtip="" id="fx2-gtip" role="status" hidden style="position:absolute;z-index:2;min-width:calc(var(--md-sys-space-24) * 9);max-width:calc(var(--md-sys-space-24) * 12);padding:var(--md-sys-space-12);display:none;flex-direction:column;gap:var(--md-sys-space-4);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);box-shadow:var(--md-sys-elevation-level2);pointer-events:none;font-size:var(--md-sys-typescale-body-small-size)"></div>';
    return h + '<div data-fx2-legenda="" style="display:flex;justify-content:center;flex-wrap:wrap;gap:var(--md-sys-space-8);margin-top:var(--md-sys-space-8)">' + series(R).map(function (x) { var o = !!oc[x[0]];
      return '<button type="button" data-fx2-leg="' + x[0] + '" aria-pressed="' + !o + '" aria-label="' + esc(x[1] + (o ? ': oculto no gráfico. Mostrar' : ': ocultar do gráfico')) + '" style="cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:var(--md-sys-space-4);padding:var(--md-sys-space-4) var(--md-sys-space-8);border:0;border-radius:var(--md-sys-shape-corner-small);background:none;color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-medium-size)' + (o ? ';opacity:.5;text-decoration:line-through' : '') + '">' + x[2] + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
  function cabGrafico() {
    return '<div data-fx2-gcab="" style="display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);flex-wrap:wrap"><span style="display:inline-flex;align-items:center"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Evolução do saldo projetado</b>' + A.tri(LEG_G, 'o gráfico') + '</span>' +
      '<span data-fx2-gdir="" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-16);flex-wrap:wrap">' + minCtl() + '<span class="ds-seg" role="radiogroup" aria-label="Mostrar no gráfico">' +
      [['es', 'Entradas e saídas'], ['saldo', 'Apenas saldo']].map(function (x) { return '<button type="button" role="radio" aria-checked="' + (S.modo === x[0]) + '" data-fx2-modo="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></span></div>'; }

  /* ---------- o saldo mínimo de segurança (D-41; FIX:365-405; FJS:222-249 e 498-570): mostra o valor; o «Editar» (ou um clique no campo) abre para digitar em centavos,
     com «Salvar» e «Cancelar»; Enter salva e Esc cancela; salvar redesenha sem nova consulta; vazio ou zero desliga ---------- */
  function minTx(v) { return v ? num(v) : ''; }
  function minLe(x) { var v = parseFloat(String(x || '').replace(/\./g, '').replace(',', '.')); return isNaN(v) || v <= 0 ? null : r2(v); } /* FJS:532-538: só vale maior que zero */
  function minMascara(x) { var d = String(x || '').replace(/\D/g, '').replace(/^0+/, ''); if (!d) return ''; while (d.length < 3) d = '0' + d; return d.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d.slice(-2); } /* FJS:222-243: da direita para a esquerda */
  var S_MINI = 'font-family:inherit;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-principal);height:var(--md-sys-control-height-small);box-sizing:border-box;border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);padding:0 var(--md-sys-space-8);width:calc(var(--md-sys-space-24) * 5);text-align:right;';
  var S_LNK = 'cursor:pointer;font-family:inherit;font-size:var(--md-sys-typescale-label-large-size);font-weight:600;color:var(--acao-primaria);background:none;border:0;padding:0';
  function minCtl() { var ed = S.minEd && PODE;
    return '<span data-fx2-min="" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap"><span style="display:inline-flex;align-items:center"><label for="fx2-min" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">Saldo mínimo (R$)</label>' + tri('Saldo mínimo (R$)', DICA.min) + '</span>' +
      '<input id="fx2-min" data-fx2-min-in="" type="text" inputmode="numeric" autocomplete="off" placeholder="0,00" value="' + esc(ed ? S.minRasc : minTx(S.min)) + '"' + (ed ? '' : ' readonly') + (PODE ? '' : ' title="Só o Administrador e o Financeiro mudam o saldo mínimo"') + ' style="' + S_MINI + 'background:' + (ed ? 'var(--fundo-superficie)' : 'var(--fundo-sutil)') + (PODE && !ed ? ';cursor:pointer' : '') + '">' +
      (!PODE ? '' : ed ? '<button type="button" class="cr-b1" data-fx2-min-sv="" style="height:var(--md-sys-control-height-small);font-size:var(--md-sys-typescale-label-large-size)">Salvar</button><button type="button" data-fx2-min-cc="" style="' + S_LNK + '">Cancelar</button>'
        : '<button type="button" data-fx2-min-ed="" title="Editar saldo mínimo" aria-label="Editar saldo mínimo" style="' + S_LNK + '">Editar</button>') + '</span>'; }
  function minPinta(pg) { var c = pg.querySelector('[data-fx2-min]'); if (c) c.outerHTML = minCtl(); }
  function minEdita(pg) { if (!PODE || S.minEd) return; S.minEd = true; S.minRasc = minTx(S.min); minPinta(pg); var i = pg.querySelector('[data-fx2-min-in]'); if (i) { i.focus(); i.select(); } }
  function minFim(pg, salva) { if (!S.minEd) return; S.minEd = false; if (salva) S.min = minLe(S.minRasc); minPinta(pg); if (salva) atualiza(pg); var b = pg.querySelector('[data-fx2-min-ed]'); if (b) b.focus(); } /* FJS:555-570 */

  /* a dica do ponto (FJS:1745-1830): ao passar o mouse, ou com o foco no gráfico pelas setas, Home e End; Esc fecha */
  function dicaPt(p) { var R = S.R, es = S.modo === 'es', mv = r2(p.ent - p.sai), b = '';
    var linha = function (rot, mk, val, cor) { return '<span style="display:flex;align-items:center;gap:var(--md-sys-space-8)">' + mk + '<span style="flex:1;color:var(--texto-secundario)">' + rot + '</span><b style="white-space:nowrap' + (cor ? ';color:' + cor : '') + '">' + esc(val) + '</b></span>'; };
    var sel = function (tx, f, c) { return '<span style="' + S_SELO + 'margin:0;background:' + f + ';color:' + c + '">' + tx + '</span>'; };
    if (p.hoje) b += sel('Hoje', 'var(--fundo-sutil)', PR);
    if (R.men && R.men.i === p.i) b += sel('Menor saldo do período', 'var(--atencao-fundo)', 'var(--atencao-texto)');
    if (p.saldo < 0) b += sel('Saldo negativo', 'var(--risco-fundo)', 'var(--risco-texto)'); else if (abaixo(p)) b += sel('Abaixo do mínimo', 'var(--atencao-fundo)', 'var(--atencao-texto)');
    return '<b>' + esc(rotPt(p)) + '</b>' + (b ? '<span style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4)">' + b + '</span>' : '') +
      linha(p.passado ? 'Saldo realizado' : 'Saldo projetado', traco(p.passado ? CR : PR), brl(p.saldo), p.saldo < 0 ? VM : '') +
      (es ? linha('Entradas', quad(VD), brl(p.ent)) + linha('Saídas', quad(VM), brl(p.sai)) + (mv ? linha('Movimento líquido', '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-12)"></span>', sinal(mv), mv > 0 ? VD : VM) : '') : ''); }
  function iHoje() { var k = -1; if (S.R) S.R.pontos.forEach(function (p, i) { if (p.hoje) k = i; }); return k; }
  function gTip(gw, i) { var tip = gw && gw.querySelector('[data-fx2-gtip]'), hl = gw && gw.querySelector('[data-fx2-hl]'), R = S.R, p = R && i >= 0 ? R.pontos[i] : null; if (!tip) return; S.hov = p ? i : -1;
    if (!p) { tip.hidden = true; tip.style.display = 'none'; if (hl) hl.style.opacity = '0'; return; }
    var gu = (GX1 - GX0) / R.pontos.length, sv = gw.querySelector('svg'), k = sv ? sv.getBoundingClientRect().width / GW : 1;
    if (hl) { hl.setAttribute('x', Math.round((GX0 + gu * i) * 10) / 10); hl.style.opacity = '1'; }
    tip.innerHTML = dicaPt(p); tip.hidden = false; tip.style.display = 'flex';
    var tw = tip.offsetWidth, l = (GX0 + gu * (i + 1)) * k + 8; if (l + tw > gw.clientWidth) l = (GX0 + gu * i) * k - tw - 8;
    tip.style.left = Math.round(Math.max(0, l)) + 'px'; tip.style.top = Math.round(GY0 * k) + 'px'; }
  function gLiga(gw) { if (!gw || gw._ev) return; gw._ev = 1;
    gw.addEventListener('mousemove', function (e) { var r = e.target.closest && e.target.closest('[data-fx2-pt]'); if (r) { var i = +r.getAttribute('data-fx2-pt'); if (i !== S.hov) gTip(gw, i); } else if (S.hov >= 0) gTip(gw, -1); });
    gw.addEventListener('mouseleave', function () { gTip(gw, -1); });
    gw.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('[data-fx2-svg]') && S.R && S.R.pontos.length) gTip(gw, S.hov >= 0 ? S.hov : Math.max(0, iHoje())); });
    gw.addEventListener('focusout', function (e) { if (e.target.matches && e.target.matches('[data-fx2-svg]')) gTip(gw, -1); }); }

  /* ---------- a tabela «Projeção detalhada» (FJS:2145-2277; o detalhamento, FJS:2823-2975) ---------- */
  var S_CEL = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);border-bottom:1px solid var(--borda-linha);', S_V = S_CEL + 'text-align:right;white-space:nowrap;';
  var S_TH = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-label-medium-size);font-weight:600;color:var(--texto-secundario);border-bottom:1px solid var(--borda-linha);vertical-align:bottom;white-space:nowrap;';
  var S_SELO = 'display:inline-flex;align-items:center;gap:var(--md-sys-space-2);margin-left:var(--md-sys-space-8);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-label-small-size);font-weight:600;';
  var S_BTL = 'cursor:pointer;font-family:inherit;background:none;border:0;padding:0;text-align:left;color:inherit;font-size:inherit;display:inline-flex;gap:var(--md-sys-space-4);align-items:center;';
  var PAG0 = 20, PAGM = 20; /* FJS:40-60: 20 ao abrir e 20 a cada «Carregar mais» */
  function busca(l) { var q = S.q.trim().toLowerCase(); return !q || (l.desc + ' ' + l.cli).toLowerCase().indexOf(q) >= 0; }
  function detalhe(p, k) { var L = p.lancs.filter(busca), tot = L.length, nE = L.filter(function (l) { return l.tipo === 'entrada' || l.dir === 'entrada'; }).length, vis = Math.min(S.pag[k] || PAG0, tot), mix = S.ap.visao === 'mix';
    var h = '<div data-fx2-det="' + k + '" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-12) var(--md-sys-space-32);background:var(--fundo-sutil)">' +
      '<span role="status" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">' + esc(pl(tot, 'lançamento', 'lançamentos') + ' · ' + nE + ' entrada(s) · ' + (tot - nE) + ' saída(s)') + (tot > vis ? ' · mostrando <b>' + vis + '</b> de ' + tot : '') + '</span>' +
      '<table style="width:100%;border-collapse:collapse;background:var(--fundo-superficie);border-radius:var(--md-sys-shape-corner-small)"><thead><tr><th scope="col" style="' + S_TH + 'text-align:left">Tipo</th><th scope="col" style="' + S_TH + 'text-align:left">Descrição</th><th scope="col" style="' + S_TH + 'text-align:left">Cliente / Fornecedor</th>' +
      '<th scope="col" style="' + S_TH + 'text-align:right">Valor</th><th scope="col" style="' + S_TH + 'text-align:center">Vencimento</th>' + (mix ? '<th scope="col" style="' + S_TH + 'text-align:center">Status</th>' : '') + '</tr></thead><tbody>';
    L.slice(0, vis).forEach(function (l) { var tf = l.tipo === 'transf', en = tf ? l.dir === 'entrada' : l.tipo === 'entrada', at = l.atraso ? dif(l.venc, hoje()) : 0, rotT = tf ? 'Transferência' : en ? 'Entrada' : 'Saída';
      var selo = (l.atraso ? '<span title="' + esc('Vencido há ' + at + ' dias') + '" style="' + S_SELO + 'background:var(--atencao-fundo);color:var(--atencao-texto)"><span aria-hidden="true">!</span> Em atraso desde ' + esc(br(l.venc)) + '</span>' : '') +
        (l.total ? '<span title="' + esc('Pagamento parcial: ' + brl(l.total - l.valor) + ' já quitado de ' + brl(l.total) + ' · Em aberto: ' + brl(l.valor)) + '" style="' + S_SELO + 'background:var(--fundo-sutil);color:var(--texto-secundario)">Parcial</span>' : '');
      h += '<tr data-fx2-l="' + esc(l.id) + '" tabindex="0" role="link" aria-label="' + esc(rotT + ': ' + l.desc + (tf ? ', ' + l.tr.de + ' para ' + l.tr.para : '') + ', ' + brl(l.valor) + '. Abrir o lançamento') + '" style="cursor:pointer">' +
        '<td style="' + S_CEL + 'white-space:nowrap"><span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4);color:' + (en ? VD : VM) + ';font-weight:600"><span aria-hidden="true">' + (tf ? '⇄' : en ? '↑' : '↓') + '</span>' + rotT + '</span></td>' +
        '<td style="' + S_CEL + '">' + esc(l.desc) + (tf ? '<span style="display:block;font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">' + esc(l.tr.de + ' → ' + l.tr.para) + '</span>' : '') + selo + '</td>' +
        '<td style="' + S_CEL + (tf ? 'font-style:italic;color:var(--texto-secundario)' : '') + '">' + (tf ? 'movimentação interna' : esc(l.cli || '—')) + '</td>' +
        '<td style="' + S_V + 'font-weight:600;color:' + (en ? VD : VM) + '">' + esc(brl(l.valor)) + (l.total ? '<span style="display:block;font-weight:400;font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">de ' + esc(brl(l.total)) + '</span>' : '') + '</td>' +
        '<td style="' + S_CEL + 'text-align:center;white-space:nowrap">' + esc(br(l.venc)) + '</td>' +
        (mix ? '<td style="' + S_CEL + 'text-align:center"><span style="' + S_SELO + 'margin:0;background:var(--fundo-sutil);color:' + (l.status === 'realizado' ? 'var(--texto-principal)' : 'var(--texto-secundario)') + '">' + (l.status === 'realizado' ? 'Realizado' : 'Previsto') + '</span></td>' : '') + '</tr>'; });
    h += '</tbody></table>';
    if (tot > vis) { var rest = tot - vis; h += '<button type="button" class="cr-b2" data-fx2-mais="' + k + '" style="align-self:center">Carregar mais ' + Math.min(PAGM, rest) + ' (' + rest + ' restantes)</button>'; }
    return h + '</div>'; }
  function tabela(R) {
    if (!R) return '<tr><td colspan="5" role="status" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Carregando projeção...</td></tr>';
    if (!R.pontos.length) return '<tr><td colspan="5" style="padding:var(--md-sys-space-32) var(--md-sys-space-16);border-bottom:1px solid var(--borda-linha)"><div data-fx2-vazio="" role="status" style="display:flex;flex-direction:column;align-items:center;gap:var(--md-sys-space-8);text-align:center">' +
      '<b>Sem lançamentos no período</b><span style="color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)">Não há entradas ou saídas previstas para o período e filtros selecionados.<br>Para visualizar a projeção, cadastrar um lançamento ou ajustar o período.</span>' +
      '<button type="button" class="cr-b2" data-fx2-n="90">Ampliar para 90 dias</button></div></td></tr>'; /* FJS:2148-2166: o botão escolhe o atalho de 90 dias */
    var q = S.q.trim(), h = '<tr data-fx2-ini=""><td style="' + S_CEL + '"><span style="display:inline-block;width:var(--md-sys-space-16)"></span><b>Saldo inicial</b></td><td style="' + S_V + 'color:var(--texto-secundario)">—</td><td style="' + S_V + 'color:var(--texto-secundario)">—</td><td style="' + S_V + 'color:var(--texto-secundario)">—</td><td style="' + S_V + 'font-weight:600' + (R.s0 < 0 ? ';color:var(--risco-texto)' : '') + '">' + esc(brl(R.s0)) + '</td></tr>';
    R.pontos.forEach(function (p, i) { var k = p.ini, tem = p.lancs.length > 0, achou = q ? p.lancs.filter(busca).length : 0; if (q && !achou) return;
      if (p.hoje && i > 0 && R.pontos[i - 1].passado) h += '<tr data-fx2-div="" aria-hidden="true"><td colspan="5" style="padding:var(--md-sys-space-4) var(--md-sys-space-12);border-bottom:1px solid var(--borda-linha);background:var(--fundo-sutil);font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)"><span style="display:flex;justify-content:space-between;gap:var(--md-sys-space-8)"><span>↑ Histórico</span><b style="color:' + PR + '">Hoje</b><span>Projeção ↓</span></span></td></tr>';
      var ab = !!S.ab[k] || !!q, mov = r2(p.ent - p.sai), neg = p.saldo < 0, rot = S.ap.gran === 'diario' ? br(p.ini) : S.ap.gran === 'semanal' ? br(p.ini) + ' - ' + br(p.fim) : MES[+p.ini.slice(5, 7) - 1] + '/' + p.ini.slice(0, 4);
      var dow = S.ap.gran === 'diario' ? '<span style="margin-left:var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">' + DOW[dt(p.ini).getDay()] + '</span>' : '';
      var abx = !neg && abaixo(p), fd = neg ? ';background:var(--risco-fundo)' : abx ? ';background:var(--atencao-fundo)' : ''; /* FJS:2204-2245: «ABAIXO DO MÍNIMO» no saldo positivo abaixo do mínimo */
      var selo = abx ? '<span data-fx2-selo="min" style="' + S_SELO + 'background:var(--atencao-fundo);color:var(--atencao-texto)"><span aria-hidden="true">!</span> ABAIXO DO MÍNIMO</span>' : neg ? '<span data-fx2-selo="neg" style="' + S_SELO + 'background:var(--risco-fundo);color:var(--risco-texto)"><span aria-hidden="true">!</span> NEGATIVO</span>' : '';
      var c0 = tem ? '<button type="button" data-fx2-ab="' + k + '" aria-expanded="' + ab + '" aria-label="' + esc(rot + (ab ? ': recolher os lançamentos' : ': ver os lançamentos')) + '" style="' + S_BTL + '"><span aria-hidden="true" style="display:inline-block;width:var(--md-sys-space-12)">' + (ab ? '▾' : '▸') + '</span>' + esc(rot) + '</button>' : '<span style="display:inline-block;width:var(--md-sys-space-16)"></span>' + esc(rot);
      var vz = tem ? '' : 'color:var(--texto-secundario);';
      h += '<tr data-fx2-row="' + k + '"' + (tem ? ' style="cursor:pointer' + fd + '"' : fd ? ' style="' + fd.slice(1) + '"' : '') + '><td style="' + S_CEL + vz + '">' + c0 + dow + selo + '</td>' +
        '<td style="' + S_V + vz + '">' + (p.ent > 0 ? esc(brl(p.ent)) : '—') + '</td><td style="' + S_V + vz + '">' + (p.sai > 0 ? esc(brl(p.sai)) : '—') + '</td>' +
        '<td style="' + S_V + (mov > 0 ? 'color:' + VD : mov < 0 ? 'color:' + VM : 'color:var(--texto-secundario)') + '">' + esc(sinal(mov)) + '</td>' +
        '<td style="' + S_V + 'font-weight:600' + (neg ? ';color:var(--risco-texto)' : tem ? '' : ';color:var(--texto-secundario)') + '">' + esc(brl(p.saldo)) + '</td></tr>';
      if (tem && ab) h += '<tr data-fx2-detl="' + k + '"><td colspan="5" style="padding:0;border-bottom:1px solid var(--borda-linha)">' + detalhe(p, k) + '</td></tr>'; });
    /* D-114 (14/12; corrige a D-94): o «Total do período» volta ao pé da tabela, a mais que a produção (que só tem o total nos arquivos exportados): a soma das entradas, das saídas
       e do movimento líquido de todas as linhas do período, e o saldo projetado da última linha. Com a busca, a linha sai (o total não seria o do período) */
    if (!q) { var tE = r2(R.pontos.reduce(function (a, p) { return a + p.ent; }, 0)), tS = r2(R.pontos.reduce(function (a, p) { return a + p.sai; }, 0)), tM = r2(tE - tS), sF = R.pontos[R.pontos.length - 1].saldo, S_T = S_V + 'font-weight:700;';
      h += '<tr data-fx2-tot="" style="background:var(--fundo-sutil)"><th scope="row" style="' + S_CEL + 'text-align:left;font-weight:700">Total do período</th><td style="' + S_T + '">' + esc(brl(tE)) + '</td><td style="' + S_T + '">' + esc(brl(tS)) + '</td>' +
        '<td style="' + S_T + (tM > 0 ? 'color:' + VD : tM < 0 ? 'color:' + VM : '') + '">' + esc(sinal(tM)) + '</td><td style="' + S_T + (sF < 0 ? 'color:var(--risco-texto)' : '') + '">' + esc(brl(sF)) + '</td></tr>'; }
    return h; }
  function cabTabela(R) { var tem = R && R.pontos.some(function (p) { return p.lancs.length; }), bs = 'cursor:pointer;font-family:inherit;font-weight:600;color:var(--acao-primaria);background:none;border:0;padding:0;font-size:var(--md-sys-typescale-body-small-size)';
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);flex-wrap:wrap;margin-bottom:var(--md-sys-space-8)"><span style="display:inline-flex;align-items:center"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Projeção detalhada</b>' + A.tri(LEG_T, 'a tabela') + '</span>' +
      (tem ? '<span style="display:flex;gap:var(--md-sys-space-12)"><button type="button" data-fx2-exp="1" title="Expandir todas as linhas" style="' + bs + '">Expandir todos</button><button type="button" data-fx2-exp="0" title="Recolher todas as linhas" style="' + bs + '">Recolher todos</button></span>' : '') + '</div>' +
      '<div style="overflow-x:auto"><table data-fx2-tab="" style="width:100%;border-collapse:collapse"><thead><tr><th scope="col" style="' + S_TH + 'text-align:left">Período</th><th scope="col" style="' + S_TH + 'text-align:right">Entradas</th><th scope="col" style="' + S_TH + 'text-align:right">Saídas</th>' +
      '<th scope="col" style="' + S_TH + 'text-align:right">Movimento líquido</th><th scope="col" style="' + S_TH + 'text-align:right">Saldo projetado</th></tr></thead><tbody data-fx2-corpo="">' + tabela(R) + '</tbody></table></div>'; }

  /* ---------- montar a página ---------- */
  function pagina() { var t = A.E().tela; return t && t.id === ID ? document.querySelector('#conteudo [data-rel-pag="' + ID + '"]') : null; }
  function secoes(pg) { return [].slice.call(pg.querySelectorAll('section, [data-fx2-sec]')); }
  function monta(pg) {
    var ind = pg.querySelector('[data-rel-ind]'); if (!ind) return false;
    [].forEach.call(pg.querySelectorAll('p'), function (p) { if (/^Saldo de hoje, entradas e saídas previstas/.test(TX(p))) p.textContent = 'Saldo atual, entradas e saídas previstas e realizadas, evolução do saldo e saldo por banco.'; }); /* os nomes da tela, não os da foto */
    var st = ind.previousElementSibling; if (st && st.getAttribute('role') === 'status') { st.innerHTML = ''; st.setAttribute('data-fx2-faixas', ''); st.style.cssText = 'display:flex;flex-direction:column;gap:var(--md-sys-space-8)'; } /* o aviso de pendência da foto vira a situação no Saldo atual (FJS:1347-1408) */
    ind.insertAdjacentHTML('beforebegin', '<div data-fx2-bwrap=""></div><div data-fx2-topo="" style="display:flex;align-items:baseline;flex-wrap:wrap;gap:var(--md-sys-space-8);margin:0 0 var(--md-sys-space-8)"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Totais do período</b><span data-fx2-esc="" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)"></span></div>');
    var ss = secoes(pg), gs = ss.filter(function (s) { return /Saldo dia a dia/.test(TX(s.querySelector('b'))); })[0], ts = ss.filter(function (s) { return /Movimento por período/.test(TX(s.querySelector('b'))); })[0], bs = ss.filter(function (s) { return /Saldo por conta/.test(TX(s.querySelector('b'))); })[0];
    if (gs) { gs.setAttribute('data-fx2-graf', ''); gs.innerHTML = cabGrafico() + '<div data-fx2-gw="" style="position:relative;margin-top:var(--md-sys-space-12)"></div>'; gLiga(gs.querySelector('[data-fx2-gw]')); } /* o «Saldo mínimo (R$)» da foto dá lugar ao campo desta tela, no cabeçalho do gráfico, como a produção (FIX:365-396) */
    if (ts) { var dv = document.createElement('div'); [].forEach.call(ts.attributes, function (a) { dv.setAttribute(a.name, a.value); }); dv.setAttribute('data-fx2-sec', ''); ts.replaceWith(dv); dv.innerHTML = ''; } /* o Topo de relatório lê «section table»: as linhas são desta tela */
    if (bs) bs.remove(); /* a tabela «Saldo por conta bancária» vira o bloco «Saldo por banco» da produção */
    return true; }
  function atualiza(pg) { var R = S.R, f = pg.querySelector('[data-fx2-faixas]'), es = pg.querySelector('[data-fx2-esc]'), ind = pg.querySelector('[data-rel-ind]'), bw = pg.querySelector('[data-fx2-bwrap]'), gw = pg.querySelector('[data-fx2-gw]'), ts = pg.querySelector('[data-fx2-sec]');
    if (f) f.innerHTML = faixas(R); if (es) es.textContent = escopo(R); if (ind) ind.innerHTML = cartoes(R); if (bw) bw.innerHTML = porBanco(R);
    if (gw) gw.innerHTML = grafico(R); if (ts) ts.innerHTML = cabTabela(R); }
  function graf(pg) { var gw = pg.querySelector('[data-fx2-gw]'), gs = pg.querySelector('[data-fx2-graf]'); S.hov = -1; if (gw) gw.innerHTML = grafico(S.R);
    if (gs) [].forEach.call(gs.querySelectorAll('[data-fx2-modo]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-fx2-modo') === S.modo)); }); }
  function corpo(pg) { var c = pg.querySelector('[data-fx2-corpo]'); if (c) c.innerHTML = tabela(S.R); }
  /* «Carregando fluxo de caixa...» (FJS:1004-1020): a tela não mostra zero antes de a projeção chegar; a cada consulta, a paginação volta a 20 e as linhas fecham */
  function carregar() { S.R = null; S.carrega = true; S.ab = {}; S.pag = {}; clearTimeout(S._t);
    S._t = setTimeout(function () { S.carrega = false;
      if (/[?&]exemplo=erro(?![\w-])/.test(EX)) { M.aviso('Não foi possível carregar o Fluxo de Caixa.'); return; } /* FJS:916-920: o aviso de erro; a tabela fica em «Carregando projeção...» */
      if (!S.ef0 && /[?&]exemplo=erro-filtros(?![\w-])/.test(EX)) { S.ef0 = true; M.aviso('Não foi possível carregar os filtros do Fluxo de Caixa.'); return; } /* FJS:114-175: sem as opções dos filtros, o aviso sai ao abrir e a projeção não carrega; o «Aplicar» depois carrega */
      S.R = calcula(); var pg = pagina(); if (pg) { atualiza(pg); if (S.dia) destaca(pg); if (S.volta) { var vk = S.volta; S.volta = null; volta(pg, vk); } }
      if (S.R.semHist) M.aviso('Sem histórico no período: não há lançamentos realizados no período. Mude a Visão para "Ambas" ou "Previstas" para ver projeções futuras.'); }, 350); } /* FJS:1036-1044 */

  /* ---------- o endereço (FIN-8; FJS:313-466): o recorte que outra tela pede, aplicado antes da primeira carga, numa consulta só ---------- */
  function endereco() { var e = F.endereco ? F.endereco() : null; if (!e || e.n === S.endN) return; S.endN = e.n; var q = e.q; /* o 08b guarda o «?» que o núcleo tira do endereço */
    var u; try { u = new URLSearchParams(q); } catch (x) { return; }
    var g = function (k) { return String(u.get(k) || '').trim(); }, v = g('visao').toLowerCase(), pe = g('periodo'), me = g('mes'), an = g('ano'), ct = g('contas'), dd = g('data'), h = hoje();
    var r = { visao: ['mix', 'real', 'prev'].indexOf(v) >= 0 ? v : null, periodo: /^\d+$/.test(pe) && ATALHOS.indexOf(+pe) >= 0 ? +pe : null, mes: null, conta: null, dia: null };
    if (/^\d{1,2}$/.test(me) && /^\d{4}$/.test(an) && +me >= 1 && +me <= 12) r.mes = { m: +me, a: +an }; /* FJS:343-348: os dois juntos; valem sobre o período e o dia */
    if (ct && bancos().some(function (b) { return b.nome === ct; })) r.conta = ct; /* FJS:350-359: só uma conta das opções; outra, ou mais de uma, é ignorada */
    if (/^\d{4}-\d{2}-\d{2}$/.test(dd) && !r.mes && iso(dt(dd)) === dd && dd >= h && dd <= soma(h, r.periodo || 15)) r.dia = dd; /* FJS:361-372: um dia que existe, dentro do período que a tela vai mostrar */
    S.per = { n: 15 }; S.ras = copia(PADRAO); S.ap = copia(PADRAO); S.gAuto = null; S.dia = null; /* a produção abre do zero e aplica o endereço (FJS:381-426) */
    if (r.conta) S.ap.conta = r.conta;
    if (r.mes) { var de = r.mes.a + '-' + ('0' + r.mes.m).slice(-2) + '-01', ult = new Date(r.mes.a, r.mes.m, 0).getDate(); S.per = { de: de, ate: de.slice(0, 8) + ('0' + ult).slice(-2) }; autoGran(ult - 1); S.ap.visao = 'real'; }
    else if (r.periodo) { S.per = { n: r.periodo }; autoGran(r.periodo); }
    if (r.dia) { S.ap.visao = 'prev'; S.dia = r.dia; }
    if (r.visao) S.ap.visao = r.visao; /* AT-7657: a visão do link vale sobre a que o mês e o dia escolhem */
    S.ras = copia(S.ap); var f = faixa(); P.per(ID, { de: f.de, ate: f.ate }); S.ini = true; carregar(); }
  function destaca(pg) { var d = S.dia; S.dia = null; var p = S.R && S.R.pontos.filter(function (x) { return x.ini <= d && d <= x.fim; })[0], tr = p && pg.querySelector('tr[data-fx2-row="' + p.ini + '"]'); if (!tr) return; /* FJS:430-466: só na primeira carga */
    var mv = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    tr.scrollIntoView({ block: 'center', behavior: mv ? 'auto' : 'smooth' }); tr.setAttribute('data-fx2-destaque', ''); tr.style.outline = '2px solid var(--acao-primaria)'; tr.style.outlineOffset = '-2px';
    setTimeout(function () { if (!tr.isConnected) return; tr.removeAttribute('data-fx2-destaque'); tr.style.outline = ''; tr.style.outlineOffset = ''; }, 4000); }

  /* ---------- o período (componente Período dos relatórios) ---------- */
  function autoGran(dias, manual) { /* FJS:1111-1135 */
    var alvo = dias > 90 ? 'mensal' : dias > 30 ? 'semanal' : 'diario', at = S.ap.gran; if (alvo === at) return;
    if (manual && S.gAuto !== null && at !== S.gAuto) return; /* mudou à mão depois do ajuste: vale a escolha dele */
    S.ap.gran = S.ras.gran = alvo; S.gAuto = alvo;
    if (alvo !== 'diario') M.aviso('Granularidade ajustada: visualização ajustada para ' + (alvo === 'mensal' ? 'mensal' : 'semanal') + ' devido ao período extenso. Alteração manual disponível no filtro.'); }
  function poePer(per) { S.per = per; var r = faixa(); P.per(ID, { de: r.de, ate: r.ate }); S.gAuto = null; autoGran(dif(r.de, r.ate)); }
  function sincroniza() { var r = P.per(ID), f = faixa();
    if (!S.ini) { S.ini = true; P.per(ID, { de: f.de, ate: f.ate }); return; }
    if (r && r.de === f.de && r.ate === f.ate) return;
    if (!r) { poePer({ n: 15 }); carregar(); return; } /* «Limpar período» do calendário: volta ao padrão */
    S.per = { de: r.de, ate: r.ate }; P.per(ID, { de: r.de, ate: r.ate }); S.gAuto = null; autoGran(dif(r.de, r.ate)); carregar(); } /* o intervalo do calendário, até 90 dias (08b) */
  function periodo(pg) {
    var el = pg.querySelector('[data-rel-per]'); if (!el) return; var g = el.querySelector('.ds-periodo') || el, rot = el.querySelector('.agm-per-rot'), seg = el.querySelector('.seg'), tx = rotPer();
    [].forEach.call(el.querySelectorAll('[data-agm-hoje], [data-agm-nav]'), function (b) { if (b.style.display !== 'none') b.style.display = 'none'; }); /* os atalhos já começam hoje; a produção não anda de período */
    if (rot && TX(rot) !== tx) { rot.textContent = tx; rot.setAttribute('aria-label', 'Período: ' + tx + '. Escolher datas no calendário (Personalizado)'); rot.title = 'Período: ' + tx + '. Escolher datas no calendário (Personalizado)'; }
    if (seg && !seg.hasAttribute('data-fx2-seg')) { seg.setAttribute('data-fx2-seg', ''); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Próximos dias');
      seg.innerHTML = ATALHOS.map(function (n) { return '<button type="button" data-fx2-n="' + n + '" aria-pressed="false" title="Próximos ' + n + ' dias">' + n + ' dias</button>'; }).join(''); }
    if (seg) [].forEach.call(seg.querySelectorAll('[data-fx2-n]'), function (b) { var on = +b.getAttribute('data-fx2-n') === S.per.n; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } });
    var di = el.querySelector('[data-fx2-perdica]'); if (!S.per.n && !di) g.insertAdjacentHTML('afterend', '<span data-fx2-perdica="" style="display:inline-flex;align-items:center">' + tri('Período personalizado', DICA.per) + '</span>'); else if (S.per.n && di) di.remove(); } /* FIX:63-67: a dica só no Personalizado */

  /* ---------- Filtros: valem no «Aplicar» (FIX:90-135; FJS:496-514 e 623-677) ---------- */
  var ROT_F = { conta: 'Conta bancária', cat: 'Categoria', gran: 'Granularidade', visao: 'Visão' };
  function filtros(pg) {
    var w = pg.querySelector('[data-tr-filw]'); if (!w) return; var sel = function (k) { return w.querySelector('select[data-rb-f="' + k + '"]'); }, sc = sel('conta');
    if (sc && !sc.hasAttribute('data-fx2-op')) { sc.setAttribute('data-fx2-op', ''); var op = function (v, t, x) { return '<option value="' + esc(v) + '"' + (x || '') + '>' + esc(t) + '</option>'; }, ef = /[?&]exemplo=erro-filtros(?![\w-])/.test(EX); /* FJS:114-175: sem as opções, os filtros ficam só com «Todos» (o aviso sai na carga) */
      sc.innerHTML = op('', 'Todos (Consolidado)') + (ef ? [] : bancos()).map(function (b) { return op(b.nome, b.nome); }).join('');
      var cs = M.finCad && !ef ? M.finCad().cats : [], cr = cs.filter(function (c) { return c.tipo === 'receita'; }), cd = cs.filter(function (c) { return c.tipo === 'despesa'; }), sk = sel('cat');
      if (sk) sk.innerHTML = op('', 'Todas') + (!cr.length && !cd.length && !ef ? op('', 'Categorias podem ser cadastradas em Financeiro → Categorias', ' disabled') : '') +
        (cr.length ? '<optgroup label="Receitas">' + cr.map(function (c) { return op(c.nome, c.nome); }).join('') + '</optgroup>' : '') + (cd.length ? '<optgroup label="Despesas">' + cd.map(function (c) { return op(c.nome, c.nome); }).join('') + '</optgroup>' : '');
      var sg = sel('gran'); if (sg) sg.innerHTML = op('diario', 'Diária') + op('semanal', 'Semanal') + op('mensal', 'Mensal');
      var sv = sel('visao'); if (sv) { sv.innerHTML = op('mix', 'Ambas') + op('real', 'Realizadas') + op('prev', 'Previstas'); var l = sv.closest('label');
        if (l && !l.querySelector('.ds-trico-bt')) { var n = [].filter.call(l.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim() === 'Visão'; })[0], sp = document.createElement('span'); sp.style.cssText = 'display:inline-flex;align-items:center'; sp.innerHTML = 'Visão' + triF('Visão', 'Filtro de lançamentos. Impacta os totais, o gráfico, a tabela e o detalhamento.', VISAO_F); if (n) l.replaceChild(sp, n); else l.insertBefore(sp, sv); } }
      [].forEach.call(w.querySelectorAll('button'), function (b) { if (/^Filtro avançado/.test(TX(b))) b.remove(); }); /* a produção não tem */
      var lp = [].filter.call(w.querySelectorAll('button'), function (b) { return TX(b) === 'Limpar'; })[0];
      if (lp) { lp.setAttribute('data-fx2-limpa', ''); lp.title = 'Limpar todos os filtros'; lp.insertAdjacentHTML('afterend', '<button type="button" class="cr-b1" data-fx2-aplica="" style="margin-left:var(--md-sys-space-8)">Aplicar</button>'); } }
    /* 18/12 (D-115, item 11; AT-9310): busca nas listas longas, como a produção (sob-demanda/filtro-busca.js) */ var fb_conta = sel('conta'); if (fb_conta && !fb_conta.hasAttribute('data-fbusca')) fb_conta.setAttribute('data-fbusca', ''); var fb_cat = sel('cat'); if (fb_cat && !fb_cat.hasAttribute('data-fbusca')) fb_cat.setAttribute('data-fbusca', ''); if (!M.fbusca && M.sob) M.sob('fbusca', 'config-validacoes');
    ['conta', 'cat', 'gran', 'visao'].forEach(function (k) { var s = sel(k); if (!s) return; if (!s.hasAttribute('aria-label')) s.setAttribute('aria-label', ROT_F[k]); if (s.value !== S.ras[k]) s.value = S.ras[k]; }); } /* o nome acessível de cada filtro (nota da conferência da 8a) */
  function barra(pg) { var i = pg.querySelector('.mt-barra input[data-tr-busca]'); if (i && !i.hasAttribute('data-fx2-bu')) { i.setAttribute('data-fx2-bu', ''); i.setAttribute('aria-label', 'Buscar lançamento na projeção'); i.value = S.q; } }

  function pinta() {
    var pg = pagina(); if (!pg) return;
    endereco(); sincroniza(); periodo(pg);
    if (!pg.hasAttribute('data-fx2')) { if (!monta(pg)) return; pg.setAttribute('data-fx2', ''); if (!S.carrega && !S.R) carregar(); atualiza(pg); }
    filtros(pg); barra(pg); }

  /* ---------- cliques e teclas (os ouvintes da janela, em captura, estão no 08b, antes do Topo de relatório) ---------- */
  /* 8d: a janela do lançamento sem sair do relatório (FJS:2327-2421): a sobreposição «Carregando …» com a descrição, um clique por vez, a «Editar» da conta sem «Excluir»
     (Index.cshtml:14-42: podeExcluir = false) ou a da transferência; ao fechar, o relatório se refaz com os mesmos filtros (FJS:714-725) */
  function veu(tit, sub) { var v = document.querySelector('[data-fx2-veu]'); if (!tit) { if (v) v.remove(); return; }
    if (!v) { document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-fx2-veu=""><section class="ds-dialogo" role="status" aria-live="polite" aria-busy="true" data-ds="Diálogo"><h2 class="ds-dialogo-tt" data-fx2-veu-t=""></h2><p class="ds-dialogo-tx" data-fx2-veu-s=""></p></section></div>'); v = document.querySelector('[data-fx2-veu]'); }
    v.querySelector('[data-fx2-veu-t]').textContent = tit; var s = v.querySelector('[data-fx2-veu-s]'); s.textContent = sub || ''; s.hidden = !sub; }
  function semExcluir() { var c = document.getElementById('acx-camada'), h = c && c.querySelector('.acx-host'), sr = (h && h.shadowRoot) || c, b = sr && sr.querySelector('[data-v1ed="excluir"]'); if (b && b.style.display !== 'none') { b.style.display = 'none'; b.setAttribute('aria-hidden', 'true'); } }
  function vigia(tf) { clearInterval(S._vj); var viu = false, n = 0;
    S._vj = setInterval(function () { var ab = tf ? !!document.querySelector('#cr-aba[data-fl-tr]') : !!document.getElementById('acx-camada');
      if (ab) { viu = true; if (!tf) semExcluir(); return; } if (!viu && ++n < 50) return; clearInterval(S._vj); if (viu && pagina()) { S.volta = S.foco; carregar(); } }, 200); }
  function abreConta(id) { var l = (S.R ? [].concat.apply([], S.R.pontos.map(function (p) { return p.lancs; })) : []).filter(function (x) { return x.id === id; })[0], tf = l && l.tipo === 'transf';
    if (!l || S.abrindo || S.exp || (!tf && !l.conta)) return;
    var nome = tf ? 'Transferência Bancária' : l.tipo === 'entrada' ? 'Conta a Receber' : 'Conta a Pagar', fim = function (msg) { S.abrindo = false; veu(null); if (msg) M.aviso(msg); };
    S.abrindo = true; S.foco = id; veu('Carregando ' + nome + '...', l.desc);
    if (/[?&]exemplo=lancamento-lento\b/.test(EX)) { setTimeout(function () { fim('Tempo esgotado: O servidor está demorando para responder. Tente novamente em alguns instantes.'); }, 30000); return; } /* FJS:2396-2404: 30 s */
    setTimeout(function () { if (/[?&]exemplo=lancamento-erro\b/.test(EX)) { fim('Erro: Não foi possível abrir o lançamento.'); return; }
      fim(); if (tf) F.abreTransf(l.tr.id); else F.abreConta(l.conta.id); vigia(tf); }, 400); }
  function volta(pg, id) { var p = S.R && S.R.pontos.filter(function (x) { return x.lancs.some(function (l) { return l.id === id; }); })[0];
    if (p) { S.ab[p.ini] = true; corpo(pg); } var r = p && pg.querySelector('tr[data-fx2-l="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (r) r.focus(); } /* a linha do lançamento, aberta de novo, recebe o foco */
  function abre(pg, k) { S.ab[k] = !S.ab[k]; corpo(pg); var b = pg.querySelector('[data-fx2-ab="' + k + '"]'); if (b) b.focus(); }
  function clique(e, pg, t) { var b;
    if ((b = t.closest('.ds-trico-bt'))) { para(e); P.dica(b); return; } /* a dica do núcleo: o Topo e o 14-relatorios leriam o botão como «em migração» */
    if (!t.closest('.ds-trico')) P.dica(null);
    if (t.closest('[data-fx2-min-ed]') || (t.closest('[data-fx2-min-in]') && !S.minEd && PODE)) { para(e); minEdita(pg); return; }
    if (t.closest('[data-fx2-min-sv]')) { para(e); minFim(pg, true); return; }
    if (t.closest('[data-fx2-min-cc]')) { para(e); minFim(pg, false); return; }
    if (t.closest('[data-fx2-min-in]')) { e.stopImmediatePropagation(); return; }
    if ((b = t.closest('[data-fx2-n]'))) { para(e); var n = +b.getAttribute('data-fx2-n'); if (S.per.n === n) return; poePer({ n: n }); carregar(); P.redesenha(); return; }
    if (t.closest('[data-rel-per] [data-agm-m], [data-rel-per] [data-agm-hoje], [data-rel-per] [data-agm-nav]')) { para(e); return; }
    if ((b = t.closest('[data-fx2-modo]'))) { para(e); var md = b.getAttribute('data-fx2-modo'); if (md !== S.modo) { S.modo = md; S.oc = {}; graf(pg); var nb = pg.querySelector('[data-fx2-modo="' + md + '"]'); if (nb) nb.focus(); } return; } /* FJS:816-822: redesenha sem consultar */
    if ((b = t.closest('[data-fx2-leg]'))) { para(e); var sk = b.getAttribute('data-fx2-leg'); S.oc[sk] = !S.oc[sk]; graf(pg); var lb = pg.querySelector('[data-fx2-leg="' + sk + '"]'); if (lb) lb.focus(); return; }
    if ((b = t.closest('[data-fx2-x]'))) { para(e); S.fechado[b.getAttribute('data-fx2-x')] = hoje(); var fx = b.closest('[data-fx2-faixa]'); if (fx) fx.remove(); var ft = pg.querySelector('[data-fx2-topo] b'); if (ft) { ft.setAttribute('tabindex', '-1'); ft.focus(); } return; }
    if (t.closest('[data-fx2-bt-bancos]')) { para(e); S.bancos = !S.bancos; var bw = pg.querySelector('[data-fx2-bwrap]'); if (bw) bw.innerHTML = porBanco(S.R); var bb = pg.querySelector('[data-fx2-bt-bancos]'); if (bb) bb.focus(); return; }
    if (t.closest('[data-fx2-concilia]')) { para(e); P.abre('conciliacao'); return; } /* a produção leva a /contasBancarias; o 2.0, à Conciliação bancária */
    if ((b = t.closest('[data-fx2-mais]'))) { para(e); var km = b.getAttribute('data-fx2-mais'); S.pag[km] = (S.pag[km] || PAG0) + PAGM; corpo(pg); var nm = pg.querySelector('[data-fx2-mais="' + km + '"]') || pg.querySelector('[data-fx2-det="' + km + '"] tbody tr:last-child'); if (nm) nm.focus(); return; } /* FJS:2110-2143: só este bloco */
    if ((b = t.closest('tr[data-fx2-l]'))) { para(e); abreConta(b.getAttribute('data-fx2-l')); return; }
    if ((b = t.closest('[data-fx2-ab]'))) { para(e); abre(pg, b.getAttribute('data-fx2-ab')); return; }
    if ((b = t.closest('tr[data-fx2-row]')) && b.querySelector('[data-fx2-ab]') && !t.closest('button, a, input, select')) { para(e); abre(pg, b.getAttribute('data-fx2-row')); return; } /* FJS:833-845: a linha inteira abre e fecha */
    if ((b = t.closest('[data-fx2-exp]'))) { para(e); var on = b.getAttribute('data-fx2-exp') === '1'; S.ab = {}; if (on && S.R) S.R.pontos.forEach(function (p) { if (p.lancs.length) S.ab[p.ini] = true; }); corpo(pg); return; } /* FJS:2089-2104 */
    if (t.closest('[data-fx2-aplica]')) { para(e); S.ap = copia(S.ras); if (!S.per.n) autoGran(dif(S.per.de, S.per.ate), true); carregar(); P.redesenha(); return; }
    if (t.closest('[data-fx2-limpa]')) { para(e); S.ras = copia(PADRAO); S.ap = copia(PADRAO); S.per = { n: 30 }; var r = faixa(); P.per(ID, { de: r.de, ate: r.ate }); S.gAuto = null; carregar(); P.redesenha(); return; } /* FJS:659-677: 30 dias, Diária, Ambas e todos; refaz na hora */
  }
  function ev(e) {
    var pg = pagina(), t = e.target; if (!pg || !t || !t.closest || !pg.contains(t)) return;
    if (e.type === 'click') { clique(e, pg, t); return; }
    if (e.type === 'keydown' && (e.key === 'Enter' || e.key === ' ') && t.matches('tr[data-fx2-l]')) { para(e); abreConta(t.getAttribute('data-fx2-l')); return; }
    if (t.matches('[data-fx2-min-in]')) { e.stopImmediatePropagation();
      if (e.type === 'input' && S.minEd) { var mk = minMascara(t.value); S.minRasc = mk; if (t.value !== mk) t.value = mk; }
      else if (e.type === 'keydown' && S.minEd && (e.key === 'Enter' || e.key === 'Escape')) { e.preventDefault(); minFim(pg, e.key === 'Enter'); }
      return; }
    if (e.type === 'keydown' && t.matches('[data-fx2-svg]') && S.R && S.R.pontos.length) { var gw = t.closest('[data-fx2-gw]'), nn = S.R.pontos.length, i0 = S.hov < 0 ? Math.max(0, iHoje()) : S.hov;
      if (e.key === 'Escape') { if (S.hov >= 0) { para(e); gTip(gw, -1); } return; }
      var ni = e.key === 'ArrowRight' ? Math.min(nn - 1, i0 + 1) : e.key === 'ArrowLeft' ? Math.max(0, i0 - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? nn - 1 : null; if (ni == null) return; para(e); gTip(gw, ni); return; }
    if (t.matches('select[data-rb-f]')) { if (e.type === 'keydown' && t.hasAttribute('data-fbusca')) return; /* a tecla abre a lista com busca (filtro-busca.js) */ e.stopImmediatePropagation(); if (e.type === 'change') S.ras[t.getAttribute('data-rb-f')] = t.value; return; } /* vale no «Aplicar» */
    if (t.matches('input[data-tr-busca]')) { e.stopImmediatePropagation(); if (e.type === 'input') { S.q = t.value; corpo(pg); } else if (e.type === 'keydown' && e.key === 'Escape' && t.value) { e.preventDefault(); t.value = ''; S.q = ''; corpo(pg); } } }

  /* ---------- 8e · exportar (FJS:2440-2522; FluxoDeCaixaController.cs:138-318) ---------- */
  function nomeArq(tp) { var r = faixa(), d8 = function (x) { return x.replace(/-/g, ''); }, c = S.ap.conta, rot = 'Consolidado';
    if (c) { rot = String(c).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ _-]/g, '-').replace(/[^A-Za-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'Consolidado'; } /* Sanitizar (:303-319): sem acento, espaço vira hífen, o resto sai */
    return 'Fluxo-de-Caixa-' + rot + '-' + d8(r.de) + '-' + d8(r.ate) + (tp === 'PDF' ? '.pdf' : '.xlsx'); }
  function exporta(rot) { var tp = /PDF$/.test(rot) ? 'PDF' : 'Excel';
    if (!S.R) { M.aviso('Aplique os filtros antes de exportar.'); return; } /* FJS:2449-2455 */
    if (S.exp || S.abrindo) return; S.exp = true; /* FJS:2457-2461: um clique por vez */
    var nome = nomeArq(tp); veu('Gerando ' + tp + '...', 'Aguarde enquanto o arquivo é preparado para download.');
    setTimeout(function () { S.exp = false; veu(null);
      if (/[?&]exemplo=exportar-falha(?![\w-])/.test(EX)) M.aviso('Falha ao gerar ' + tp + '. Tente novamente.');
      else M.aviso('Arquivo ' + nome + ' gerado. Ele fica no sino, em Download.'); }, 1200); }
  if (M.relEstadoMenu && !M.relEstadoMenu.fluxo) { var rem0 = M.relEstadoMenu; M.relEstadoMenu = function (id, rot) { if (id === ID && /^Exportar em (Excel|PDF)$/.test(rot)) { exporta(rot); return true; } return rem0.apply(this, arguments); };
    M.relEstadoMenu.dre = rem0.dre; M.relEstadoMenu.centros = rem0.centros; M.relEstadoMenu.fluxo = 1; } /* o gancho que o Topo já chama antes do aviso capturado, como o dre.js e o centros.js */

  M.fxrel = { pinta: pinta, ev: ev, calcula: calcula };
  pinta();
})();
