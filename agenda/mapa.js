/* Agenda › Ver como › Mapa no protótipo leve (12/11, pedido da Maira via /discovery: fila pós-migração, item 1).
   É o código do estudo final estudos/mapa-tecnicos-2026-11-10/mapa.html (Maira 11/11: «com isso a versão do mapa está finalizada»;
   #1110-discovery-32/33, #1111-discovery-27, -30 a -38), com três trocas e nada mais:
   1) a casca do estudo (trilho, topo, links de demonstração) sai: o protótipo já tem a dele, e o «Ver como» é o do topo;
   2) os ids viram «agm-…» e moram dentro de um contêiner próprio (window.AGENDA_MAPA cria uma vez; o motor só o põe no lugar);
   3) as notas «Abre a mesma aba…» do estudo viram as abas que já existem (#1111-discovery-4): Agendar = aba Agendar (MOTOR_AGENDAR),
      Roteirizar = AG-018, Atribuir a um técnico = aba Agendar das marcadas, ⋯ = as opções do ⋯ da lista Agenda › A planejar.
   Dados e textos: telas/agenda-mapa.json (os do estudo); a data «Hoje» vem de dados.json › HOJE. Organismos: componentes/*.js. */
(function () {
  var ROOT = null, API = null;
  window.AGENDA_MAPA = function (J, api) {
    API = api;
    /* 17/11 (Maira, estudo único da Agenda, resposta 3, #1116-discovery-91: 24 nas margens, 16 entre blocos, 8 entre itens; vale para a Agenda
       inteira, #1117-desenho-revisao-16): o Mapa entra nas mesmas margens da Lista e do Calendário (regras da Desenho A sob
       #conteudo[data-ag-margem], ds/agenda-modos.css). O atributo entra antes de o motor medir a altura do Mapa. */
    var cxM = document.getElementById('conteudo'); if (cxM) cxM.setAttribute('data-ag-margem', 'mapa');
    /* 13/11 (Maira, #1113-discovery-17 item 4): a cada abertura do Mapa (api.abriu, do motor) volta a abertura padrão; nada persiste */
    /* 13/11 (volta da /desenho-revisao, lote 8): o padrão vale só na PRIMEIRA abertura; depois volta como a pessoa deixou (RG-1 = B,
       componentes/lembra-tela.js). Só o Período do mapa volta sempre a Dia = hoje */
    if (ROOT) { if (api.abriu) ROOT._agm.abre(); return ROOT._agm; }
    var D = J.dados, T = J.tela, X = T.textos, IC = window.AGENDA_IC;
    IC = Object.assign({}, IC, window.AGENDA_IC_MAPA); /* os glifos só do Mapa e a casca (AGENDA_CASCA_MAPA) moram em agenda/icones.js: este arquivo passou do teto de 100 KB (08/12) */
    D.data = 'Hoje, ' + api.hoje.slice(8, 10) + '/' + api.hoje.slice(5, 7);
    ROOT = document.createElement('div'); ROOT.className = 'agm'; ROOT.setAttribute('data-agenda-modo', 'Mapa');
    ROOT.innerHTML = window.AGENDA_CASCA_MAPA;
    function $(id) { return ROOT.querySelector('#agm-' + id); }
    function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
    function tecId(id) { return D.tecnicos.filter(function (t) { return t.id === id; })[0]; }
    function tecDe(tid) { var x = D.tarefas[tid]; return D.tecnicos.filter(function (t) { return t.ts.indexOf(tid) >= 0 || (x && x.tec === t.id); })[0]; }
    function ativo() { return ROOT.isConnected; }
    var COD = []; function codOS(id) { Object.keys(D.tarefas).forEach(function (k) { if (COD.indexOf(k) < 0) COD.push(k); }); return 48500 + COD.indexOf(id); } /* o código não anda quando uma OS sai */

    /* 13/11 (Maira, #1113-discovery-17): o escopo «Só o técnico selecionado | Todos» saiu: quem aparece no mapa é quem está na lista
       (um controle só, o da lista); st.apAberta = A planejar expandida; st.pmodo/st.pref = Período do mapa (independente do do A planejar) */
    var st = { fundo: 'm', ver: {}, gav: false, apAberta: false, pd: null, marcados: [], hov: null, tec: null, tar: null, listaAberta: true, listaTec: true, cliSit: '', cliF: {}, cliHov: null, rotas: {}, mon: null, monFull: false, histFull: false, tipoAb: false, escopo: 'todos', pmodo: 'dia', pref: 0, cam: {}, tocando: false, vel: 1, panUser: false };
    var I = T.inicial;
    function padrao() {
      st.listaAberta = I.listaAberta !== false; st.listaTec = I.listaTecnicos !== false; st.gav = I.aPlanejar !== false; st.apAberta = !!I.aPlanejarAberta;
      st.cam = JSON.parse(JSON.stringify(I.camadas)); st.pmodo = 'dia'; st.pref = 0; st.cliSit = ''; st.cliF = {};
      st.pd = null; st.tar = null; st.tec = null; st.mon = null; st.monFull = false; st.histFull = false; st.tl = null; if (typeof RTEC !== 'undefined' && RTEC && RTEC.limpa) RTEC.limpa(); st.marcados = []; st.hov = null; st.rotas = {}; st.tipoAb = false; st.panUser = false; paraTl(); if (typeof RTEC !== 'undefined' && RTEC) RTEC.fechaDica();
      D.tecnicos.forEach(function (t) { st.ver[t.id] = true; });
      if (typeof LT !== 'undefined' && LT) LT.reinicia(I.agrupar == null ? 'eq' : I.agrupar);
      if (AP) AP.reinicia();
      if (typeof OQV !== 'undefined' && OQV) OQV.fecha();
    }
    var AP = null, LT = null, OQV = null, RTEC = null, apMem = null;
    padrao();
    /* RG-1 = B: lembra filtros e modo (colunas, «No mapa», agrupamento, filtro e escolhidos da lista, O que ver, Período do A planejar);
       não lembra busca livre nem seleção; o Período do mapa não entra (abre sempre em Dia = hoje) */
    var MEM = window.LembraTela, memOk = false;
    function lembra() {
      if (!MEM || !memOk || !LT) return;
      MEM.grava('mapa', { v: 1, listaAberta: st.listaAberta, listaTec: st.listaTec, gav: st.gav, apAberta: st.apAberta, cam: st.cam, cliSit: st.cliSit, cliF: st.cliF, ver: st.ver,
        lt: LT.memoria ? LT.memoria() : null, ap: AP && AP.memoria ? AP.memoria() : apMem });
    }
    function abre() {
      memOk = false; padrao(); var M = MEM && MEM.le('mapa');
      if (M && M.v === 1) {
        ['listaAberta', 'apAberta', 'cliSit'].forEach(function (k) { if (M[k] != null) st[k] = M[k]; }); if (M.cliF) st.cliF = M.cliF;
        if (M.cam) Object.keys(st.cam).forEach(function (k) { if (M.cam[k] != null) st.cam[k] = !!M.cam[k]; });
        if (M.ver) D.tecnicos.forEach(function (t) { if (M.ver[t.id] != null) st.ver[t.id] = !!M.ver[t.id]; });
        if (LT && LT.restaura) LT.restaura(M.lt); apMem = M.ap || null; if (AP && AP.restaura) AP.restaura(apMem);
        if (typeof syncSecoes === 'function') syncSecoes();
      }
      st.listaTec = true; st.gav = true; /* MAP-13: as colunas só recolhem e expandem; não somem mais pelo «O que ver» */
      memOk = true;
      /* 26/11 AGE-DIV-2 (a) (Maira, #1110-discovery-32: «"Ver no mapa" da tarefa abre com o técnico, a rota e o card»; achado da /gherkin,
         #1125-gherkin-16: abria o Mapa sem a OS): o ⋮ ou a página da OS deixa o título em window.AGM_FOCO; aqui o mapa acha a tarefa pelo título,
         escolhe o técnico dela, liga a rota (o mesmo «Ver rota» do ⋮ do técnico) e abre o card. Sem foco, nada muda */
      /* 03/12 (varredura da Agenda, parte Mapa; decisão 7 do PM do Service: «"Ver no mapa" de uma OS põe em foco o pino da OS (e o card dela), mesmo
         com "OS do dia" desligada; a rota do técnico só aparece se o usuário pedir. OS a planejar sem técnico: foco no pino e no item da coluna A
         planejar»): a rota não liga mais sozinha (decisões 2 e 5: nada abre nem carrega sem pedido). O técnico da OS fica selecionado (as OS dele
         aparecem), o card da OS abre e o mapa vai para o dia dela; o card do técnico abre no clique. Sem a OS no mapa, a tela avisa */
      /* 05/12 (PM do Service, «corrija os atritos prevalecendo a escolha dela»; mapa.feature «"Ver no mapa" de uma OS agendada», AGE-2-10 opção B):
         a rota do técnico volta a vir na chegada, quando o dia da OS é hoje ou já passou (#1110-discovery-32; svc-rg-72624e). O foco continua no pino
         e no card da OS; o card do técnico abre no clique. Fica sem efeito «nada carrega sem pedido» da varredura de 03/12, na parte da rota */
      var fo = window.AGM_FOCO; window.AGM_FOCO = null;
      if (fo) setTimeout(function () { focaOS(fo); }, 0);
    }
    function rotaNaChegada(id) { if (!RTEC || st.rotas[id] === 1 || st.rotas[id] === 'gerando') return; st.rotas[id] = 'gerando';
      RTEC.gera(id).then(function (ok) { if (st.rotas[id] !== 'gerando') return; st.rotas[id] = ok === 'erro' ? 'erro' : ok ? 1 : 'sem'; pinta(); }); }
    function focaOS(fo) {
      var idT = Object.keys(D.tarefas).filter(function (k) { return D.tarefas[k].t === fo; })[0], pA = D.aPlanejar.filter(function (p) { return p.t === fo; })[0];
      if (idT) { var x = D.tarefas[idT], tc = tecDe(idT); st.pd = null; st.tar = idT; st.mon = null;
        if (tc) { st.ver[tc.id] = true; st.tec = tc.id; }
        var rotaDe = tc && (x.dia || 0) <= 0 ? tc.id : null; /* hoje ou dia que já passou */
        if ((x.dia || 0) !== st.pref || st.pmodo !== 'dia') { st.pref = x.dia || 0; syncSecoes(); if (poePer()) { if (rotaDe) setTimeout(function () { rotaNaChegada(rotaDe); }, 0); return; } }
        if (rotaDe) rotaNaChegada(rotaDe);
        pinta(); return; }
      if (pA) { st.tar = null; st.tec = null; st.mon = null; st.apAberta = true; st.pd = pA.id; pinta();
        var it = ROOT.querySelector('#agm-gav .ap-it.sel'); if (it && it.scrollIntoView) it.scrollIntoView({ block: 'nearest' }); return; }
      if (API.aviso) API.aviso(X.semLugar || 'Esta OS não tem posição no mapa.');
    }
    function escolhidos() { return D.tecnicos.filter(function (t) { return st.ver[t.id]; }); }

    /* 13/11 (Maira, #1113-discovery-17 itens 4 e 6; CMP-3 de 12/11: «Dia Mes e Semana é periodo... dos dados que aparecem na tela»):
       o Período do mapa é Dia · Semana · Mês com ‹ › e «Hoje», como na barra do Calendário da Agenda (agenda/calendario.js), e abre sempre
       em Dia = hoje. Decide quais tarefas agendadas (status Planejada) aparecem; tarefa sem «dia» é de hoje; «dia» = dias depois de hoje */
    var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'], DSEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    function dt(n) { var x = new Date(api.hoje + 'T12:00:00'); x.setDate(x.getDate() + n); return x; }
    function difDias(x) { return Math.round((x - dt(0)) / 864e5); }
    function dm(n) { var x = dt(n); return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); }
    /* 03/12 (varredura da Agenda, MAP-02, MAP-14 e MAP-19; decisão 4 do PM do Service, literal: «No Mapa, o período é sempre um dia: hoje é ao vivo,
       dia passado é histórico (posições e rotas daquele dia), dia futuro é o planejado (OS agendadas, sem posição). O Mapa abre em Hoje. Controle
       que não muda nada na tela não aparece»): saem Semana e Mês (o segmentado não entra: Periodo, modos: ['dia']); o rótulo tem o formato fixo do Dia
       na Lista («Hoje, 09/10»; «Sáb, 10/10») e o calendário dele escolhe um dia. st.pref = dias a partir de hoje; st.pmodo fica 'dia'.
       Antes: Semana, Mês e ‹ › não mudavam nada na abertura, e fora de hoje a tela seguia com a posição, o status e a rota de hoje.
       Alternativas não escolhidas: manter os três modos só explicando («Posição: agora»); tirar o período do Mapa (perde o histórico do Auvo 1).
       Dado de exemplo: o protótipo só tem o dia de hoje; no dia passado repete a agenda de hoje como finalizada e o mesmo trajeto, e o dia futuro
       mostra as OS com «dia» (t16 a t18 e as agendadas na sessão) */
    /* 04/12 (PM do Service): o Mapa volta a ter o período inteiro, igual à Lista e ao Calendário: Dia, Semana, Mês e o intervalo do calendário.
       Substitui a decisão de 03/12 («no Mapa o período é sempre um dia»), que tirou do Mapa o que as outras duas telas têm. O que a tela mostra
       segue o período: com hoje dentro, é ao vivo (posição e status de agora) mais as OS agendadas do resto do período; todo no passado, é o
       histórico; todo no futuro, é o planejado. A rota é sempre de UM dia: com o período maior que um dia, «Ver rota» pede para escolher o dia */
    function faixa() { if (FX) return FX; var r0 = dt(st.pref);
      if (st.pmodo === 'semana') { var a0 = st.pref - ((r0.getDay() + 6) % 7); return [a0, a0 + 6]; }
      if (st.pmodo === 'mes') return [difDias(new Date(r0.getFullYear(), r0.getMonth(), 1, 12)), difDias(new Date(r0.getFullYear(), r0.getMonth() + 1, 0, 12))];
      return [st.pref, st.pref]; }
    function perCurto() { var q = faixa(); return q[0] === q[1] ? dm(q[0]) : dm(q[0]) + ' a ' + dm(q[1]); }
    function kd() { var q = faixa(); return q[1] < 0 ? -1 : q[0] > 0 ? 1 : 0; }
    function umDia() { var q = faixa(); return q[0] === q[1]; }
    function rotPer() { var r = dt(st.pref), q = faixa(); if (st.pmodo === 'mes') return MESES[r.getMonth()] + ' de ' + r.getFullYear(); if (q[0] !== q[1]) return dm(q[0]) + ' a ' + dm(q[1]); return (q[0] === 0 ? 'Hoje' : DSEM[dt(q[0]).getDay()]) + ', ' + dm(q[0]); } /* o mesmo formato do Dia na Lista (03-agenda › agvPerRot) */
    function osDoDia(t) { /* ids das OS do técnico no dia do Mapa */
      var q = faixa(), fut = outrosDias(t).filter(function (id) { var d = D.tarefas[id].dia; return d >= q[0] && d <= q[1]; });
      if (kd() > 0) return fut;
      if (kd() < 0) return t.ts.filter(function (id) { return !/^ag-/.test(id) && D.tarefas[id]; });
      return t.ts.filter(function (id) { return D.tarefas[id]; }).concat(fut); }
    function tarDia(id) { var x = D.tarefas[id]; return x && kd() < 0 ? Object.assign({}, x, { s: 'Finalizada', _id: id }) : x; } /* dia passado: o status final */
    function mudouDia() { paraTl(); st.tec = null; st.mon = null; st.tar = null; st.rotas = {}; st.tl = null; st.monFull = false; st.histFull = false; if (RTEC) { RTEC.limpa(); RTEC.fechaDica(); } syncSecoes(); }

    function navega(s1) { if (FX && !/^(dia|semana|mes)$/.test(st.pmodo)) { var n = FX[1] - FX[0] + 1; st.pref = FX[0] + s1 * n; FX = [FX[0] + s1 * n, FX[1] + s1 * n]; return; } /* intervalo livre: anda o tamanho dele */
      FX = null;
      if (st.pmodo === 'mes') { var rr = dt(st.pref); rr.setDate(1); rr.setMonth(rr.getMonth() + s1); st.pref = difDias(rr); } else st.pref += s1 * (st.pmodo === 'semana' ? 7 : 1); }
    /* 13/11 (Maira, #1113-discovery-31 item 6.2): a navegação de período é o organismo Periodo (componentes/o-que-ver.js (fim do arquivo)), o mesmo do Calendário */
    /* lote 3 (#1113-discovery-60): na Agenda › Hoje o período é UM só nos três modos (api.periodo, do motor); fora dela, o do Mapa */
    function isoDe(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
    var FX = null;
    function lePer() { var P = api.periodo && api.periodo.le(), a = st.pref, am = st.pmodo, af = String(FX); FX = null; if (P) { st.pmodo = P.modo || 'dia'; st.pref = difDias(new Date(P.ref + 'T12:00:00')); if (P.de && P.ate) FX = [difDias(new Date(P.de + 'T12:00:00')), difDias(new Date(P.ate + 'T12:00:00'))]; } if (st.pref !== a || st.pmodo !== am || String(FX) !== af) mudouDia(); }
    function poePer() { return !!(api.periodo && api.periodo.poe(st.pmodo, isoDe(dt(st.pref)))); }
    /* 19/11 (pedido 123235, regra de hoje: componente mudado = todas as instâncias): o intervalo abre o calendário (calendario) e «Hoje» marca quando a faixa inclui hoje */
    var PER = Periodo($('per-w'), { idRotulo: 'agm-bt-periodo', idModo: 'agm-per-modo', modo: function () { return st.pmodo; }, rotulo: rotPer,
      calendario: true, hoje: function () { return kd() === 0; },
      aoModo: function (m) { st.pmodo = m; FX = null; mudouDia(); if (!poePer()) pinta(); }, aoNav: function (s1) { navega(s1); mudouDia(); if (!poePer()) pinta(); }, aoHoje: function () { /* 07/12 (refino 2, defeito C; decisão do PM do Service de 07/12, hoje.feature «Calendário do período na Agenda: um clique escolhe»: «o botão "Hoje" volta para hoje»): «Hoje» leva ao DIA de hoje, como na Lista (03-agenda › aoHoje) e no Calendário; antes mantinha a unidade, e em Semana ou Mês o botão não mudava nada */ if (st.pmodo !== 'dia' || kd() !== 0 || st.pref !== 0) { st.pmodo = 'dia'; st.pref = 0; FX = null; mudouDia(); } if (!poePer()) pinta(); } });
    function pintaPeriodo() { PER.render(); }
    var SECOES = [], MOSTRA = { gav: 'apAberta', listaTec: 'listaAberta' }; /* 03/12 (MAP-13): a caixa do «O que ver» → o estado que ela muda (coluna expandida ou recolhida) */
    function syncSecoes() {
      SECOES.length = 0;
      /* 13/11 (Maira, #1113-discovery-17 item 2): o O que ver fica só com Mostrar (A planejar, Lista de técnicos) e No mapa (Tarefas do dia,
         Clientes); quais técnicos e equipes aparecem é a lista que decide, e a posição deles é a chave «No mapa» da própria lista.
         O filtro dos clientes continua como sub-opção, só com «Clientes» marcada (#1112-discovery-66 item 2) */
      /* 03/12 (varredura da Agenda, MAP-13; regra «expande ou recolhe a lista, sem escondê-la»): as duas caixas de «Ao lado do mapa» expandem e
         recolhem a coluna (st.apAberta, st.listaAberta); antes escondiam a coluna inteira. No dia futuro (planejado) as OS do dia aparecem sempre,
         e a caixa «OS do dia» não entra (controle que não muda nada não aparece) */
      SECOES.push({ titulo: X.secMostrar || 'Mostrar', tipo: 'caixa', nome: 'mostrar', itens: [{ id: 'gav', rotulo: X.aPlanejar }, { id: 'listaTec', rotulo: X.listaTecnicos }] }, /* os ids das caixas ficam os de antes (gav, listaTec); o que muda é o efeito: MOSTRA abaixo */
        { titulo: X.secCamadas, tipo: 'caixa', nome: 'cam', itens: T.camadas.filter(function (c) { return !(c.id === 'tarefas' && kd() > 0 && !D.tecnicos.some(function (t) { return osDoDia(t).length; })); }) }); /* 04/12 (PM do Service): no dia futuro a caixa «OS do dia» aparece quando o dia TEM OS, já ligada (st.camFut), e desliga as OS do mapa; some só no dia futuro sem OS, em que não muda nada */
      /* 04/12 (PM do Service): os filtros dos clientes continuam no menu (Maira, #1114-discovery-29 item 3), mas cada um numa linha, rótulo + seleção
         (tipo «escolha»). Antes eram quatro grupos de rádio: ligar «Clientes no mapa» abria 17 linhas e o menu passava da altura do mapa */
      if (st.cam.clientes) SECOES.push({ cabecalho: X.filtrarClientes || 'Filtrar clientes', titulo: X.mostrar || 'Mostrar', tipo: 'escolha', nome: 'cliSit', itens: T.filtroClientes });
      /* 16/11 (Maira #1114-discovery-29 item 3: «Quando acione ver clientes, os possveis filtros de clientes, mais usados, devem aparecer no menu
         de opçoes»; #1116-desenho-b-10): com «Clientes no mapa» ligado, entram Status e Segmento, os da lista de Clientes que já filtram
         (telas/filtros.json › clientes, mesmas opções e ordem), cada um com «Todos»; agem nos pinos de cliente pelo mesmo id da lista */
      if (st.cam.clientes && CLIF) (T.filtrosClientes || []).forEach(function (k) { var f = CLIF[k]; if (!f) return;
        SECOES.push({ titulo: k, tipo: 'escolha', nome: 'cliF:' + k, itens: [{ id: '', rotulo: X.todos || 'Todos' }].concat(Object.keys(f).filter(function (o) { return f[o].length; }).map(function (o) { return { id: o, rotulo: o }; })) }); });
    }
    var CLIF = null; /* telas/filtros.json › clientes › f (os filtros da lista de Clientes) */
    fetch('telas/filtros.json?v=1116b10').then(function (r) { return r.json(); }).then(function (j) { CLIF = (j.clientes || {}).f || null; syncSecoes(); if (OQV && OQV.render) OQV.render(); }).catch(function () {});
    function cliSlug(n) { return 'cliente:' + String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
    syncSecoes();
    OQV = OQueVer($('bt-oqv'), {
      rotulo: X.oQueVer, classeBotao: 't-bt',
      /* 12/11 (Maira, item 6): ver ou não a lista de técnicos fica dentro do «O que ver» */
      /* 12/11 15h19 (Maira, LV-4): «Clientes» abre a lista de clientes na coluna da direita; ali fica A planejar OU Clientes, um de cada vez */
      /* 12/11 16h50 (Maira, #1112-discovery-37): as colunas ficam no O que ver, uma de cada lado: à esquerda a Lista de técnicos (liga e
         desliga); à direita UMA (A planejar ou Clientes, ou nenhuma), escolha única: escolher uma troca a outra */
      /* 12/11 19h (Maira, #1112-discovery-66): sai a lista de clientes (1); «Clientes no mapa» é caixa em «No mapa» e, marcada, mostra o filtro
         de clientes (2); saem Rotas, Linha do tempo e Legenda (3) e o Tipo de mapa, que vai para dentro do mapa (4) */
      secoes: SECOES,
      valor: function (nome, id) { return nome === 'cam' ? (id === 'tarefas' && kd() > 0 ? st.camFut !== false : !!st.cam[id]) : nome === 'mostrar' ? !!st[MOSTRA[id]] : nome.indexOf('cliF:') === 0 ? (st.cliF[nome.slice(5)] || '') : st[nome]; },
      aoMudar: function (nome, id, lig) { if (nome.indexOf('cliF:') === 0) { if (id) st.cliF[nome.slice(5)] = id; else delete st.cliF[nome.slice(5)]; pinta(); return; }
        if (nome === 'cam' && id === 'tarefas' && kd() > 0) { st.camFut = lig; pinta(); return; }
        if (nome === 'cam') { st.cam[id] = lig; if (id === 'clientes' && !lig) { st.cliSit = ''; st.cliF = {}; } syncSecoes(); } else if (nome === 'mostrar') { st[MOSTRA[id]] = lig; if (id === 'gav' && !lig) { st.pd = null; if (AP && AP.saiLote) AP.saiLote(); } } else st[nome] = id; pinta(); }
    });
    function tarefaAtual(t) { var L = t.ts.map(function (id) { return D.tarefas[id]; }); return L.filter(function (x) { return x.s === 'Em andamento'; })[0] || L.filter(function (x) { return /^(Em pausa|Atrasada)$/.test(x.s); })[0]; } /* 17/11: a «Em andamento» primeiro (familia-icones.js, a mesma regra) */
    /* 13/11 (Maira, pedido 163856, «Basta um»): o ícone do técnico é o MESMO no mapa, na lista e no card: o da família A
       (componentes/familia-icones.js), círculo com a pessoa e o selo do estado; em tarefa, a gota da tarefa com a pessoa dentro */
    function iconeTec(t, tam) { var at = FAM.tarefaAtual(t, D.tarefas);
      if (kd() !== 0) return FAM.icone({ tipo: 'tecnico', estado: 'parado' }, tam); /* fora de hoje não há estado ao vivo */
      return FAM.icone({ tipo: 'tecnico', estado: at && t.s === 'atend' ? 'tarefa' : EST[t.s], tarefaStatus: null }, tam); } /* SVC-1215-40: o status do técnico, não o da OS */
    function fotoTec(t) {
      var e = D.estadosTecnico[t.s], x = t.s === 'atend' ? tarefaAtual(t) : null;
      return { svg: iconeTec(t, 32), titulo: x ? e.texto + ' · ' + titT(x) : e.texto };
    }
    function locTexto(t) { return kd() < 0 ? 'Última posição do dia' : kd() > 0 ? 'Sem posição: dia planejado' : 'Localização às ' + t.loc; }
    var CINZA_ST = (D.statusTarefa.Planejada || {}).cor;
    function estDia(t) { if (kd() < 0) return { texto: 'Dia encerrado', cor: CINZA_ST }; if (kd() > 0) return { texto: 'Planejado', cor: CINZA_ST }; return null; } /* SVC-1215-40 (#1116-discovery-48): hoje, o status do técnico é o do Colaborador (estadosTecnico); «Em pausa» e «Em andamento» eram o da OS */
    function contaDia(t) { var L = osDoDia(t).map(tarDia); return { f: L.filter(function (x) { return x.s === 'Finalizada'; }).length, n: L.length, esp: L.filter(function (x) { return x.s === 'Planejada'; }).length }; }
    LT = ListaTecnicos($('lado'), {
      tecnicos: function () { return D.tecnicos; }, equipes: function () { return D.equipes; }, estados: D.estadosTecnico,
      /* 16/11 (#1116-discovery-70; #1116-desenho-b-65): executando uma OS, o status que aparece é o da OS */
      estadoDe: estDia, contagem: contaDia, /* 03/12 (MAP-02 e MAP-12): o estado e a conta «OS n de m» são do dia do Mapa, da mesma fonte do card */
      /* 12/11 (Maira, item 6): a escolha de técnicos e equipes fica junto da lista (o seletor dentro da coluna), e só aparece com a lista à vista */
      ver: function () { return st.ver; }, seletor: true,
      selecionado: function () { return st.tec; }, encolhida: function () { return !st.listaAberta; },
      textos: { busca: X.buscaMapa || X.buscaTecnico, de: X.de }, agrupar: I.agrupar,
      buscaExtra: function (t, q) { return MBR().buscaOS(t, q); }, aoBuscar: function (q) { MBR().marca(q); }, /* 18/12 (SVC-1216-640; vindo de maira-1212 6ecb90e5c, MIG-AGENDA-039): a busca acha também pelo cliente e pelo nº da OS do dia; o código mora em agenda/icones.js › MapaBuscaRaio */
      /* 13/11 (item 3): a chave «No mapa» da lista = a posição dos técnicos da lista no mapa; desligada, só o do mouse */
      noMapa: function () { return !!st.cam.posicao; }, aoRender: function () { if (LT) pintaMapa(); }, aoNoMapa: function (v) { st.cam.posicao = v; pinta(); },
      aoFechar: function () { st.listaAberta = false; pinta(); }, /* o ✕ virou «Recolher»: a lista só encolhe */
      aoAbrir: function () { st.listaAberta = true; pinta(); },
      /* o ⋯ da lista: as opções do ⋯ da lista Colaboradores da v142, sem «Ação em lote» (técnicos não têm ação em lote) */
      mais: ['Importar', 'Exportar', 'Visualização', 'Cadastro de colaboradores', 'Configurações', 'Relatório', '-', 'Lixeira'], aoMais: function (op) { API.maisDe('colaboradores', op); },
      foto: fotoTec, icones: IC, localizacao: function (t) { return { curta: kd() !== 0 ? '' : t.loc, longa: locTexto(t) }; },
      /* 03/12 (MAP-09): clicar no técnico já selecionado e sem card reabre o card (antes o 1º clique só tirava a seleção) */
      aoEscolher: function (id) { OQV.fecha(); paraTl(); st.pd = null; st.tar = null; st.tec = st.tec === id && st.mon === id ? null : id; st.mon = st.tec; st.monFull = false; st.histFull = false; st.tl = null; if (typeof RTEC !== 'undefined' && RTEC && RTEC.limpa) RTEC.limpa(); pinta(); },
      /* 12/11 19h (item 5): ⋮ no card do técnico: Ver rota (ou Ocultar rota) e Detalhar monitoramento */
      /* 14/11 (Maira, pedido 13/11 18h40, #1114-discovery-6): «Nos 3 pontinhos do tecnico, coloque a opção localizar no mapa» */
      itemMais: [X.localizar || 'Localizar no mapa', function (id) { return st.rotas[id] === 1 ? X.ocultarRota : X.verRota; }, X.detalhar], aoItemMais: function (id, op) { acaoTec(id, op); },
      aoPassar: function (h) { st.hov = h; pintaMapa(); },
      aoVer: function (v) { st.ver = v; if (st.tec && !st.ver[st.tec]) { st.tec = null; st.tar = null; } pinta(); }
    });
    if (I.agrupar != null) LT.reinicia(I.agrupar);
    abre();

    var AP_COR = 'var(--status-amarelo)', AP_TXT = 'var(--status-amarelo-texto)' /* 20/11 (K10-1c): texto do status amarelo = #CA8A04; o preenchimento é o AP_COR (AM-1) */, AP_IC = IC.APlanejar;
    function pdId(id) { return D.aPlanejar.filter(function (p) { return p.id === id; })[0]; }
    function hm(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
    var END_INC = 'Endereço inconsistente';
    function endInc(p) { return !!p && (p.etiquetas || []).indexOf(END_INC) >= 0; }
    function pintaGaveta() {
      var cheiaG = !!document.fullscreenElement || $('palco').classList.contains('cheia');
      $('gav').hidden = !st.gav || cheiaG;
      if (!st.gav) return;
      if (!AP) AP = APlanejar($('gav'), {
        itens: function () { return D.aPlanejar; }, lote: ['Roteirizar', 'Atribuir a um técnico'],
        /* 03/12 (varredura da Agenda, MAP-10 e MAP-11; decisão 6 do PM do Service): «Roteirizar» e «Atribuir a um técnico» recebem exatamente as
           marcadas, com o dia do Mapa e o técnico selecionado nele (se houver) */
        aoLote: function (x, ids) { var ts = tecId(st.tec); API.lote(x, ids.map(pdId), { dia: isoDe(dt(Math.max(0, st.pref))), tecnico: ts ? ts.n : '' }); },
        mostrarNoMapa: { valor: function () { return !!st.cam.aPlanejar; } },
        selecionado: function () { return st.pd; },
        aoMarcar: function (ids) { st.marcados = ids; pintaMapa(); },
        aoMais: function (op) { API.mais(op); },
        aoMostrar: function (v) { st.cam.aPlanejar = v; pinta(); },
        aoAgendar: function (id) { abaAgendar(id); },
        /* 28/11 END-INC-MAP (Maira, #1127-discovery-19 (3) corrigido por #1127-discovery-24 (1); pedido da Maestro W por #1128-revisao-w2-1: a
           mesma OS não pode aparecer de dois jeitos no Calendário e no Mapa): a OS a planejar com «Endereço inconsistente» nas etiquetas sai
           crítica e com a tag, pelos parâmetros do componente (componentes/a-planejar.js, END-INC-CAL da Desenho W3), como no Calendário */
        critico: function (p) { return endInc(p); }, tag: function (p) { return endInc(p) ? END_INC : ''; },
        /* decisão 6: no modo de lote, clicar no item da coluna marca e desmarca (o mesmo que clicar no pino dele); fora do lote, escolhe o item */
        aoEscolher: function (id) { if (AP && AP.loteLigado && AP.loteLigado()) { AP.alterna(id); return; } st.pd = st.pd === id ? null : id; st.tar = null; pinta(); },
        /* 13/11 (item 3): a coluna A planejar também só recolhe e expande (a mesma casca Lista_em_coluna da lista de técnicos) */
        recolhida: function () { return !st.apAberta; }, aoRender: function () { if (AP) pintaMapa(); }, aoRecolher: function () { st.apAberta = false; st.pd = null; pinta(); }, aoExpandir: function () { st.apAberta = true; pinta(); },
        aoPassar: function (id) { st.hov = id ? { tipo: 'pd', id: id } : null; pintaMapa(); }
      });
      if (apMem && AP.restaura && !AP._mem) { AP.restaura(apMem); AP._mem = 1; }
      AP.render();
    }
    /* 13/11 (MP-10): todo pino do mapa é do componente da família (componentes/familia-icones.js, opção A); escala = 1/zoom */
    var FAM = FamiliaIconesMapa();
    function pinoPd(p, sel, op, real, marc) {
      var g = FAM.desenha({ tipo: 'aplanejar', cor: AP_COR, id: p.id, rotulo: titP(p), x: p.p[0], y: p.p[1], escala: ep(), op: op, selecionado: sel || !!marc, hover: real, classe: 'pin' + (marc ? ' pin-marc' : ''), dados: marc ? { pd: p.id, marc: marc } : { pd: p.id } });
      /* decisão 6: o pino marcado para o lote ganha a ordem em que foi marcado, em sincronia com a caixa do item na coluna */
      return !marc ? g : g.replace(/<\/g>$/, '<g class="pin-ok" transform="translate(13,-42)" aria-hidden="true"><circle r="11" fill="var(--fundo-superficie)"/><circle r="9" fill="var(--acao-primaria)"/><text y="3.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="700" fill="var(--texto-sobre-acao)">' + marc + '</text></g></g>').replace('aria-label="', 'aria-pressed="true" aria-label="Marcada · ');
    }
    function cardPd(id) {
      var p = pdId(id);
      return '<article class="cf"><span class="cf-p" style="background:' + AP_COR + '">' + ic('APlanejar', 18) + '</span><div class="cf-m"><div class="cf-s"><b style="color:' + AP_TXT + '">A planejar</b><small>' + p.o + '</small></div><div class="cf-t">' + titP(p) + '</div><div class="cf-u">' + p.c + '</div><div class="cf-r"><div class="cf-h"><b>' + hm(p.d) + '</b><small>Duração prevista</small></div><button type="button" class="t-bt" data-ag="' + p.id + '" style="height:34px">Agendar</button>' + (window.MOTOR_EXT && window.MOTOR_EXT.menuDoCard ? '<button type="button" class="t-bi cf-k" data-cf-mais-pd="' + p.id + '" aria-haspopup="menu" aria-label="Mais ações de ' + titP(p) + '" title="Mais ações">' + ic('mais-v', 16) + '</button>' : '') + '</div></div></article>';
    }
    /* a aba Agendar da lista (#1111-discovery-4) */
    function abaAgendar(id) { var p = pdId(id); if (!p) return; API.agendar({ titulo: p.t, cliente: p.c, tecnico: p.tec || '', duracaoH: p.d, ap: p.id }); }
    (window.AGV_AO_AGENDAR = window.AGV_AO_AGENDAR || {}).mapa = function (p, res) {
      var i = String(res.inicio || ''), t = D.tecnicos.filter(function (x) { return x.n === res.tecnico; })[0];
      if (st.pd === p.id) st.pd = null; st.marcados = (st.marcados || []).filter(function (x) { return x !== p.id; });
      window.AGENDA_SESSAO.entraMapa(D, p, res, t, difDias, api.hoje);
      if (!ROOT || !ROOT.isConnected) return false; pinta(); return true; };
    /* agendada, tirada, reagendada ou editada: agenda/sessao.js */
    (window.AGV_AO_MUDAR = window.AGV_AO_MUDAR || {}).mapa = function (c, res, ll, ant) { var sel = window.AGENDA_SESSAO.mapa(D, c, res, ll, difDias, codOS, ant); if (sel[st.tar]) st.tar = null; if (!ROOT || !ROOT.isConnected) return false; pinta(); return true; };
    window.AGENDA_SESSAO.rele('mapa');

    function mundoPx(lat, lng, z) { var W = 256 * Math.pow(2, z), s = Math.sin(lat * Math.PI / 180); return { x: (lng + 180) / 360 * W, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * W }; }
    function tilesDoFundo(w, h, id) {
      var G = T.fundoGoogle, f = T.fundos.filter(function (x) { return x.id === id; })[0] || T.fundos[0], c = mundoPx(G.lat, G.lng, G.z), n = Math.pow(2, G.z);
      var x0 = c.x - w / 2, y0 = c.y - h / 2, L = [];
      for (var ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + h) / 256); ty++) {
        if (ty < 0 || ty >= n) continue;
        for (var tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + w) / 256); tx++) {
          var ux = ((tx % n) + n) % n;
          L.push({ left: Math.round(tx * 256 - x0), top: Math.round(ty * 256 - y0), src: 'https://mt' + ((ux + ty) % 4) + '.google.com/vt/lyrs=' + f.lyrs + '&hl=pt-BR&x=' + ux + '&y=' + ty + '&z=' + G.z + '&apistyle=' + G.estilo });
        }
      }
      return L;
    }
    var fundoChave = '';
    function pintaFundo() {
      if (!ativo()) return;
      var m = $('mapa'), w = m.clientWidth, h = m.clientHeight, k = st.fundo + ':' + w + 'x' + h;
      if (!w || !h || k === fundoChave) return;
      fundoChave = k;
      /* 12/11 (Maira, item 5): o fundo é o mosaico local dos mesmos tiles (o artefato publicado não carrega imagem de fora) */
      var FL = T.fundoLocal;
      $('gmap').innerHTML = FL ? '<img alt="" draggable="false" src="' + FL.arquivo.replace('{id}', st.fundo) + '" style="left:' + Math.round(w / 2 - FL.largura / 2) + 'px;top:' + Math.round(h / 2 - FL.altura / 2) + 'px;width:' + FL.largura + 'px;height:' + FL.altura + 'px">'
        : tilesDoFundo(w, h, st.fundo).map(function (t) { return '<img alt="" draggable="false" src="' + t.src + '" style="left:' + t.left + 'px;top:' + t.top + 'px">'; }).join('');
      pintaZoomFundo();
    }
    /* 13/11: os pinos saem de lat/lng com a projeção do fundo, que depende do tamanho do contêiner: mudou o tamanho, redesenha */
    /* 04/12 (PM do Service): em área maior que o fundo (tela cheia num monitor largo) sobravam faixas vazias dos lados. Ao mudar de tamanho, o zoom
       sobe até o fundo cobrir a área (zCobre) e volta ao de antes quando a área encolhe. O «−» segue podendo afastar além, por escolha de quem usa */
    var ZAUTO = null;
    function cobre() { if (!ativo() || !T.fundoLocal) return; var zc = zCobre();
      if (ZAUTO && ZM.z === ZAUTO.para && zc < ZAUTO.para) { ZM.z = Math.max(ZAUTO.de, zc); ZAUTO = ZM.z > ZAUTO.de ? { de: ZAUTO.de, para: ZM.z } : null; pintaMapa(); pintaZoomFundo(); }
      else if (ZM.z < zc) { ZAUTO = { de: ZAUTO && ZM.z === ZAUTO.para ? ZAUTO.de : ZM.z, para: zc }; ZM.z = zc; pintaMapa(); pintaZoomFundo(); } }
    /* 07/12 (PM do Service: «o mapa não encolhe; quando giro o scroll ele fica branco em volta»): o fundo cobre SEMPRE o contêiner.
       (a) o zoom mais afastado, na roda, no «−» e na abertura, é o que ainda cobre a área (zCobre), e o centro fica preso onde o fundo cobre (limita);
       (b) o mapa acompanha o tamanho do contêiner por conta própria: acompanha() compara o tamanho de agora com o último que ele mesmo viu
           (tamVisto) e, se mudou, sobe o zoom até cobrir e prende o centro. Antes o observador comparava a chave do fundo (fundoChave), que o
           pinta() já tinha atualizado quando o observador rodava: em tela cheia, ao recolher uma coluna ou o menu, o cobre() não era chamado.
       Roda no ResizeObserver do contêiner e em todo pinta() (montar, mostrar, tela cheia, colunas), sem esperar tempo nenhum.
       Fica sem efeito, na roda e no «−», «afasta além da abertura, aceitando a borda do fundo» (#1114-discovery-12 item 5 = b; 05/12) */
    var tamVisto = '';
    function acompanha() { if (!ativo()) return false; var m = $('mapa'), w = m.clientWidth, h = m.clientHeight, k = w + 'x' + h;
      if (!w || !h || k === tamVisto) return false; tamVisto = k;
      cobre(); if (T.fundoLocal) { if (ZM.z < zCobre()) ZM.z = zCobre(); limita(); } return true; }
    function aoRedimensionar() { if (!ativo()) return; var mudou = acompanha(); pintaFundo(); if (mudou && LT) { pintaMapa(); pintaZoomFundo(); } }
    if (window.ResizeObserver) new ResizeObserver(aoRedimensionar).observe($('mapa')); else window.addEventListener('resize', aoRedimensionar);

    /* CA-2 (Maira, #1114-discovery-18): o mouse over da tarefa é o MESMO do Calendário: componentes/resumo-tarefa-campos.js com os dados
       do Calendário (api.cal). Tarefa que está no Calendário usa a linha de lá (mesmo código, origem, técnico e auxiliares); a que só o Mapa
       tem usa a própria, com código da faixa 48500+ */
    var CJ = api.cal || {}, RCM = window.ResumoTarefaCampos ? ResumoTarefaCampos(api.base, CJ) : null, HJ = +String(api.hoje || '').slice(8, 10), CTEC = [];
    (CJ.equipes || []).forEach(function (e) { e.tecs.forEach(function (t) { CTEC.push({ id: t[0], n: t[1] }); }); }); (CJ.semEquipe || []).forEach(function (t) { CTEC.push({ id: t.id, n: t.n }); });
    function resumoTarefa(id) {
      var t = tarDia(id), c = D.statusTarefa[t.s], tc = tecDe(id), p = t.h.split(':'), h0 = +p[0] + p[1] / 60, QD = (t.dia || 0) === 0 && kd() === 0 ? 'Hoje' : rotPer();
      var u = t.u.split(' · '), cli = u.length > 1 ? u.pop() : '—';
      if (!RCM) return [['Status', t.s, c.cor], [X.tarefa, titT(t)], ['Cliente', cli], ['Origem', u.join(' · ')], [X.horario, t.h + ' – ' + hm(h0 + t.d)], ['Técnico', tc ? tc.n : '—']];
      var L = CJ.tarefasDeHoje || [], i = t.card || /^ag-/.test(id) ? -1 /* mudou na sessão */ : L.findIndex(function (x) { return x.t === t.t && x.c === cli; });
      if (i >= 0) { var x = Object.assign({}, L[i], { dia: HJ }, t.tp ? { tp: t.tp } : null, kd() < 0 ? { s: t.s } : null), ct = CTEC.filter(function (y) { return y.id === x.tec; })[0];
        return RCM.linhas(x, { cor: (CJ.status || {})[x.s] || c.cor, codigo: 40000 + HJ * 100 + 60 + (L[i].ci != null ? L[i].ci : i), quando: QD, responsavel: ct ? ct.n : '—', tecId: x.tec }); }
      var ct2 = tc ? CTEC.filter(function (y) { return y.n === tc.n; })[0] : null;
      return RCM.linhas({ n: t.n, t: t.t, tp: t.tp, c: cli, s: t.s, h: h0, d: t.d, o: u.join(' · '), dia: HJ }, { cor: c.cor, codigo: codOS(id), quando: QD, responsavel: tc ? tc.n : '—', tecId: ct2 ? ct2.id : null });
    }
    /* 20/11 (Maira, 18/11: «Na composição do titulo vamos usar o tipo, que é cliente que cria os tipos, e na parte de baixo vamos usar a origem.»):
       todo título de OS que o Mapa mostra (pino, card, dica, coluna e foto do técnico) sai pela regra única do núcleo (window.tituloOS), com o
       MESMO Tipo da linha «Tipo» da dica (RCM.tipo); x.t / p.t seguem sendo a chave (Agendar, base, Calendário) */
    function tipoT(t) { if (t.tp) return t.tp; if (!RCM) return ''; var r = (resumoTarefa(idDe(t)) || []).filter(function (l) { return Array.isArray(l) && l[0] === 'Tipo'; })[0]; return r ? r[1] : ''; }
    function idDe(t) { return t._id || Object.keys(D.tarefas).filter(function (k) { return D.tarefas[k] === t; })[0]; }
    function titT(t) { return window.tituloOS ? window.tituloOS(tipoT(t), t.t) : t.t; }
    function titP(p) { return window.tituloOS ? window.tituloOS(p.tt || p.tipo, p.t) : p.t; }
    function resumoPd(id) { var p = pdId(id); return [['Status', 'A planejar', AP_TXT], [X.tarefa, titP(p)], ['Cliente', p.c], ['Origem', p.o], ['Duração', hm(p.d)], ['Técnico', p.tec || 'Sem técnico']]; }
    /* 17/11 (Maira, #1117-discovery-35: «ferindo duas coisas que ja falei, mais de uma vez, informaçao repetida, e que ele deveria ter todos os
       dados que o mouse over do sistema atual tem»; ficha docs/estado/vale-hoje/resumo-passar-o-mouse.md). O quadro do técnico:
       - técnico, equipe e localização; o «Status» do técnico é o do Colaborador, sempre, também executando («Em campo»); o da tarefa fica no quadro dela, logo abaixo, sem repetir (15/12, decisão do PM do Service SVC-1215-40, cumprimento do #1116-discovery-48; era «só quando ele NÃO está executando», #1116-discovery-70 (3));
       - executando: logo abaixo, a tarefa que ele executa com TODOS os campos do sistema atual (CA-1, #1114-discovery-7), o mesmo quadro da
         tarefa no Calendário (CA-2), sem o «Responsável», que é ele mesmo e já está no alto;
       - embaixo, as outras tarefas dele no dia, cada uma com o seu status (#1116-discovery-70), sem repetir a que já saiu inteira acima.
       semIds: tarefas que vão inteiras logo abaixo (a que está sob o pino), para não sair duas vezes */
    function semResp(L, nome) { return L.filter(function (r) { return !(Array.isArray(r) && r[0] === 'Responsável' && r[1] === nome); }); }
    function resumoTec(id, semIds) {
      var t = tecId(id), e = D.estadosTecnico[t.s], eq = D.equipes.filter(function (q) { return q.id === t.eq; })[0];
      var exec = t.s === 'atend' && kd() === 0 ? FAM.tarefaAtual(t, D.tarefas) : null, fora = {}; (semIds || []).concat(exec ? [exec] : []).forEach(function (k) { fora[k] = 1; });
      var L = [['Técnico', t.n], ['Equipe', eq ? eq.n : 'Sem equipe']].concat(kd() === 0 ? [['Status', e.texto, e.cor]] : []).concat([['Localização', kd() === 0 ? 'às ' + t.loc + ' (' + D.data.replace(/^Hoje, /, '') + ')' : locTexto(t)]]);
      if (exec) L = L.concat(['—'], semResp(resumoTarefa(exec), t.n));
      var oss = osDoDia(t).filter(function (k) { return !fora[k] && D.tarefas[k]; }).map(function (k) { var x = tarDia(k); return [x.h + ' · ' + titT(x), x.s, (D.statusTarefa[x.s] || {}).cor]; });
      return oss.length ? L.concat(['—'], oss) : L;
    }
    var RT = ResumoTarefa({ el: $('dp'), relativoA: $('mapa') });
    $('mapa').addEventListener('mousemove', function (e) {
      var gc = e.target.closest && e.target.closest('#agm-svg [data-cli]'); if (gc) { RT.mostra('k:' + gc.getAttribute('data-cli'), resumoCli(+gc.getAttribute('data-cli')), e); return; }
      if (e.target.closest && e.target.closest('#agm-svg .pc')) return; /* pino e totalizador de clientes: a dica é do componente (aoPassar) */
      if (arr && arr.on) return;
      /* 03/12 (MAP-05; decisão 5: «hora em todo ponto»): passar o mouse num ponto do trajeto mostra a hora e o que o técnico fazia naquele minuto */
      var mn = RTEC && RTEC.minutoDe ? RTEC.minutoDe(e.target) : null; if (mn) { var tm = tecId(mn.id); RT.mostra('m:' + mn.id + ':' + mn.m, [['Técnico', tm ? tm.n : ''], ['Hora', hhmm(mn.m)], ['Situação', RTEC.situacao(mn.id, mn.m)]], e); return; }
      var g = e.target.closest && e.target.closest('#agm-svg [data-tar], #agm-svg [data-pd], #agm-svg [data-tec]');
      if (!g) { RT.esconde(); return; }
      var k = g.getAttribute('data-tar') ? 't:' + g.getAttribute('data-tar') : g.getAttribute('data-pd') ? 'p:' + g.getAttribute('data-pd') : 'c:' + g.getAttribute('data-tec');
      /* 16/11 (Maira CA-2, envio 14/11 160858: «E o Mouse over em cima da taarefa, deve ser igual, no mapa e no calendário»; #1116-desenho-b-12):
         o pino do técnico fica por cima do pino da tarefa onde ele está, e a dica da tarefa não era alcançável. Com uma tarefa embaixo do
         mouse, a dica do técnico segue igual e, logo abaixo, vem a dica da tarefa, a mesma do Calendário; os pinos não mudam de lugar */
      var sob = k[0] === 'c' && document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY).map(function (x) { return x.closest && x.closest('#agm-svg [data-tar]'); }).filter(Boolean)[0] : null;
      if (sob) { var kt = sob.getAttribute('data-tar'), tS = tecId(k.slice(2)), exS = tS.s === 'atend' ? FAM.tarefaAtual(tS, D.tarefas) : null;
        /* a tarefa sob o pino sai inteira uma vez só: se é a que ele executa, já está no quadro do técnico; senão vem embaixo, sem o Responsável se for ele */
        /* tarefa de OUTRO técnico sob o pino não entra no quadro deste (não pode vir como se fosse dele, #1117-discovery-35) */
        var doTec = (tS.ts || []).indexOf(kt) >= 0;
        RT.mostra(k + (doTec ? '+t:' + kt : ''), kt === exS || !doTec ? resumoTec(k.slice(2)) : resumoTec(k.slice(2), [kt]).concat(['—'], semResp(resumoTarefa(kt), tS.n)), e); return; }
      RT.mostra(k, k[0] === 't' ? resumoTarefa(k.slice(2)) : k[0] === 'p' ? resumoPd(k.slice(2)) : resumoTec(k.slice(2)), e);
    });
    $('mapa').addEventListener('mouseleave', function () { RT.esconde(); });
    function gota(id, x, op, sel, numero) {
      return FAM.desenha({ tipo: 'tarefa', status: FAM.doLeve[x.s], numero: numero, id: id, rotulo: titT(x), x: x.p[0], y: x.p[1], escala: ep(), op: op, selecionado: sel, classe: 'pin', dados: { tar: id } });
    }
    /* técnico em tarefa (MP-10): UM ícone, a gota da tarefa com a pessoa; a tarefa dele não sai como pino à parte */
    var EST = { desl: 'deslocamento', parado: 'parado', gps: 'semgps', atend: 'parado', disp: 'disponivel', indisp: 'indisponivel', semsinal: 'semsinal' }; /* SVC-1215-40 */
    function emTarefa(t) { return comRota(t) || kd() !== 0 ? null : FAM.tarefaAtual(t, D.tarefas); }
    /* 03/12 (varredura da Agenda, MAP-07): pinos e nomes com tamanho fixo na tela. A escala era 1/zoom em unidades do viewBox, que encolhe com a
       largura do mapa: o pino do técnico media 66x84 px a 1920 e 36x46 a 1366 (22x28 com as duas colunas), com o nome a 5 px de altura.
       Agora 1/(zoom × k), k = px por unidade do viewBox: o mesmo tamanho em qualquer janela. Alternativa não escolhida: só um piso de escala */
    /* 05/12 (volta das telas da Agenda, Revisão W #1205-desenho-revisao-1): o tamanho fixo na tela não tem decisão escrita nas regras e, a 1280, o pino do técnico
       passou a cobrir o da OS (robô calendario-4b6). Volta a escala do main, 1/zoom em unidades do viewBox; o tamanho dos pinos fica para a Desenho W */
    function ep() { return 1 / zs(); }
    function pinoTec(t, sel, op) {
      var at = emTarefa(t), P = posTec(t);
      return FAM.desenha({ tipo: 'tecnico', estado: at && t.s === 'atend' ? 'tarefa' : kd() < 0 ? 'parado' : EST[t.s], tarefaStatus: null /* SVC-1215-40 */, id: t.id, rotulo: t.c, x: P[0], y: P[1], escala: ep(), op: op, selecionado: sel, classe: 'pin', dados: { tec: t.id } });
    }
    /* 13/11 (Maira, #1113-discovery-17 «Ver rota»): a rota antiga (linha reta entre as tarefas) saiu: a rota segue as ruas e é do componente
       componentes/rota-tecnico.js, gerada sob demanda pelo botão «Ver rota»; com ela à vista, o técnico fica na última coordenada da rota */
    function geo() { var M = $('mapa'), W = M.clientWidth, H = M.clientHeight, k = Math.min(W / 1000, H / 620) || 1;
      return { w: W, h: H, k: k, ox: (W - 1000 * k) / 2, oy: (H - 620 * k) / 2, local: T.fundoLocal, google: T.fundoGoogle, zoom: zs() }; }
    /* 13/11 (MP-9): zoom do mapa. z = 0 é o fundo como hoje; cada passo dobra (até ×8). O fundo local escala junto; os pinos não
       (escala 1/zoom), e a grade dos clientes é de px de tela, então aproximar separa os grupos em pinos (opção A do estudo) */
    var ZM = { z: 0, c: [500, 310] }, ZMAX = 3, ZMIN = -2; /* 14/11 (Maira, #1114-discovery-12 item 5 = b): o «−» afasta além da abertura (até ×¼), aceitando a borda do fundo */
    function zs() { return Math.pow(2, ZM.z); }
    function vbox() { var k = zs(); return [ZM.c[0] - 500 / k, ZM.c[1] - 310 / k, 1000 / k, 620 / k]; }
    /* 16/11 (#1116-discovery, a pedido: devolver o que a versão 76 escondeu; #1114-discovery-3 «nada some sem pedido»; #1116-desenho-b-14):
       com o menu de 160 o mapa ficou 80 px mais estreito, e a 1280 pinos perto da borda saíam da vista de abertura (o pino tem tamanho fixo na
       tela). Na vista de abertura (sem zoom, Localizar nem Ver rota do usuário), se algum pino visível fica fora do mapa, ele afasta em passos de
       1/16 até todos caberem; onde tudo já cabe (1440), a vista não muda. ZA = ainda na vista de abertura */
    var ZA = true;
    function pinosFora() { var m = $('mapa').getBoundingClientRect(); return [].some.call(ROOT.querySelectorAll('#agm-svg [data-tar], #agm-svg [data-tec], #agm-svg [data-pd], #agm-svg .pc-pino, #agm-svg .pc-grupo'), function (e) { var r = e.getBoundingClientRect(); return r.width && (r.left < m.left || r.right > m.right || r.top < m.top || r.bottom > m.bottom); }); }
    function cabeAbertura() {
      if (!ZA || st.mon || st.panRota) return;
      var zb = Math.max(0, zCobre()); /* 04/12: em área maior que o fundo (tela cheia em monitor largo) a abertura parte do zoom em que o fundo cobre a área, sem faixa vazia */
      if (ZM.z !== zb || ZM.c[0] !== 500 || ZM.c[1] !== 310) { ZM.z = zb; ZM.c = [500, 310]; pintaMapa(); pintaZoomFundo(); }
      for (var z = zb - 0.0625, zp = zCobre(); pinosFora() && z >= zp; z -= 0.0625) { ZM.z = z; pintaMapa(); pintaZoomFundo(); } } /* passos de 1/16: o menor afastamento que faz caber */
    function zoomEm(dz, px, py) { /* px, py: ponto do contêiner que fica parado (a roda); sem eles, o centro */ ZA = false;
      /* 05/12 (PM do Service, «corrija os atritos prevalecendo a escolha dela»): o «−» afasta além da abertura, aceitando a borda do fundo (#1114-discovery-12 item 5); sai o limite da varredura de 04/12 */
      var z = Math.max(zCobre(), Math.min(ZMAX, ZM.z + dz)); if (z === ZM.z) return; /* 07/12: o piso é o zoom em que o fundo ainda cobre a área */
      var g = geo(), v = vbox(), k0 = zs(); if (px == null) { px = g.ox + 500 * g.k; py = g.oy + 310 * g.k; }
      var ux = v[0] + (px - g.ox) / (g.k * k0), uy = v[1] + (py - g.oy) / (g.k * k0), k1 = Math.pow(2, z);
      var cx = ux - (px - g.ox) / (g.k * k1) + 500 / k1, cy = uy - (py - g.oy) / (g.k * k1) + 310 / k1;
      ZM.z = z; ZM.c = k1 <= 1 ? [500, 310] : [Math.max(500 / k1, Math.min(1000 - 500 / k1, cx)), Math.max(310 / k1, Math.min(620 - 310 / k1, cy))]; /* afastado: o mapa fica centrado */
      limita(); /* 07/12: o centro nunca deixa a borda do fundo à vista */
      pintaMapa(); pintaCard();
    }
    /* 13/11: tarefas, técnicos e A planejar têm «ll» (lat, lng) sobre terra; «p» (viewBox 1000×620) sai daqui, com a mesma projeção da
       rota (o fundo local fica centrado no contêiner, sem escalar com ele) */
    function projeta() {
      var g = geo(), L = g.local, G = g.google; if (!L || !g.w || !g.h) return;
      var c = mundoPx(G.lat, G.lng, G.z), dx = Math.round(g.w / 2 - L.largura / 2), dy = Math.round(g.h / 2 - L.altura / 2);
      function u(o) { if (!o.ll) return; var m = mundoPx(o.ll[0], o.ll[1], G.z); o.p = [(m.x - c.x + L.largura / 2 + dx - g.ox) / g.k, (m.y - c.y + L.altura / 2 + dy - g.oy) / g.k]; }
      Object.keys(D.tarefas).forEach(function (id) { u(D.tarefas[id]); }); D.tecnicos.forEach(u); D.aPlanejar.forEach(u);
    }
    /* px do contêiner (sem zoom) → px do contêiner com o zoom de agora; e unidade do viewBox → px com zoom */
    function pxZoom(q) { var g = geo(), v = vbox(), k = zs(); return [k * q[0] + g.ox * (1 - k) - v[0] * g.k * k, k * q[1] + g.oy * (1 - k) - v[1] * g.k * k]; }
    function uPx(q) { var g = geo(), v = vbox(), k = zs(); return [g.ox + (q[0] - v[0]) * g.k * k, g.oy + (q[1] - v[1]) * g.k * k]; }
    function pintaZoomFundo() {
      var im = $('gmap').querySelector('img'), FL = T.fundoLocal; if (!im || !FL) return;
      var g = geo(), v = vbox(), k = zs(), l = parseFloat(im.style.left) || 0, t = parseFloat(im.style.top) || 0;
      im.style.transformOrigin = (-l) + 'px ' + (-t) + 'px';
      im.style.transform = k === 1 && !st.panRota ? '' : 'translate(' + (g.ox * (1 - k) - v[0] * g.k * k).toFixed(2) + 'px,' + (g.oy * (1 - k) - v[1] * g.k * k).toFixed(2) + 'px) scale(' + k + ')';
      $('mapa').setAttribute('data-agm-zoom', String(13 + ZM.z));
      [].forEach.call(ROOT.querySelectorAll('[data-agm-zoom]'), function (b) { var d = +b.getAttribute('data-agm-zoom'); if (b.tagName === 'BUTTON') b.disabled = d > 0 ? ZM.z >= ZMAX : ZM.z <= zCobre(); }); /* 07/12: o «−» para no zoom que cobre a área */
    }
    var rodaT = 0;
    $('mapa').addEventListener('wheel', function (e) { if (e.target.closest && e.target.closest('#agm-tcard,.pop,.agm-tipo,.ferr')) return; e.preventDefault();
      var t = Date.now(); if (t - rodaT < 180) return; rodaT = t; var b = $('mapa').getBoundingClientRect(); zoomEm(e.deltaY < 0 ? 1 : -1, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
    RTEC = window.RotaTecnico ? RotaTecnico({ url: 'telas/rotas.json', fundo: geo, espera: 1500 }) : null;
    function comRota(t) { return st.rotas[t.id] === 1 && RTEC && RTEC.tem(t.id); }
    function posTec(t) { if (comRota(t)) { var f = (st.tl != null && st.mon === t.id && RTEC.pos ? RTEC.pos(t.id, st.tl) : null) || RTEC.fim(t.id), g = geo(); /* pedido 175144: na hora da linha do tempo */ if (f) return [(f[0] - g.ox) / g.k, (f[1] - g.oy) / g.k]; } var at = kd() === 0 ? FAM.tarefaAtual(t, D.tarefas) : null; return at ? D.tarefas[at].p : t.p; }
    function outrosDias(t) { return Object.keys(D.tarefas).filter(function (id) { var x = D.tarefas[id]; return x.dia > 0 && x.tec === t.id; }); }
    /* 12/11 (Maira, item 3): «Clientes» no O que ver: um pino por cliente, no lugar das tarefas dele (do dia e a planejar) */
    function clientes() { var L = [], por = {};
      Object.keys(D.tarefas).forEach(function (id) { var t = D.tarefas[id], u = t.u.split(' · '), c = u.length > 1 ? u[u.length - 1] : ''; if (!c || t.dia > 0) return; if (!por[c]) { por[c] = { n: c, p: t.p, hoje: 0, ap: 0 }; L.push(por[c]); } por[c].hoje++; });
      D.aPlanejar.forEach(function (x) { if (!por[x.c]) { por[x.c] = { n: x.c, p: x.p, hoje: 0, ap: 0 }; L.push(por[x.c]); } por[x.c].ap++; });
      return L; }
    function resumoCli(i) { var c = clientes()[i]; return [['Cliente', c.n], [X.osHoje || 'OS de hoje', String(c.hoje)], ['A planejar', String(c.ap)]]; }
    /* 12/11 19h (item 1): sem a lista de clientes; o filtro dos pinos vem do O que ver (2) */
    function clientesVisiveis(todos) { return (todos || clientes()).filter(function (c) { return !st.cliSit || (st.cliSit === 'hoje' ? c.hoje > 0 : c.hoje === 0 && c.ap > 0); })
      .filter(function (c) { return Object.keys(st.cliF || {}).every(function (k) { var l = CLIF && CLIF[k] && CLIF[k][st.cliF[k]]; return !l || l.indexOf(cliSlug(c.n)) >= 0; }); }); } /* 16/11: Status e Segmento (#1116-desenho-b-10) */
    /* itens 5 e 7: Ver rota liga a rota e a numeração daquele técnico; elas aparecem quando ele está escolhido ou sob o mouse */
    function acaoTec(id, op) {
      /* 13/11 (Maira): a rota é gerada sob demanda: «Gerando rota…» (botão desabilitado) e depois o trajeto pelas ruas */
      /* 03/12 (varredura da Agenda, MAP-01, MAP-05 e MAP-15; decisão 5 do PM do Service): a rota só carrega aqui, no pedido. No dia futuro não há
         rota (o botão fica desativado). Pedida, o card entra no modo compacto (cabeçalho, situação e linha do tempo) para não cobrir a rota;
         falha ao buscar vira 'erro' (aviso próprio, e o botão tenta de novo), diferente de 'sem' (não há trajeto nesse dia) */
      /* 04/12 (PM do Service): quando a rota não sai, a tela avisa (antes só uma linha dentro do card do técnico, e no dia futuro nada): sem trajeto
         no dia, falha ao buscar, ou dia que ainda não chegou. O aviso diz de quem é e o motivo */
      var rotaAviso = function (m) { var tn = tecId(id); if (API.aviso) API.aviso((tn ? (tn.n || tn.c) + ': ' : '') + m); };
      if (op === X.verRota) { if (st.rotas[id] === 'gerando') return; if (!umDia()) { rotaAviso(X.rotaUmDia || 'A rota é de um dia. Escolha um dia no período para ver a rota.'); return; } if (kd() > 0) { rotaAviso(X.rotaFutura || 'A rota existe a partir do dia do atendimento.'); return; } st.rotas[id] = 'gerando'; st.tec = id; st.mon = id; st.histFull = false; st.monFull = false; st.tl = null; paraTl();
        if (RTEC) RTEC.gera(id).then(function (ok) { if (st.rotas[id] !== 'gerando') return; st.rotas[id] = ok === 'erro' ? 'erro' : ok ? 1 : 'sem'; pinta(); if (ok === true) enquadraRota(id); else rotaAviso(ok === 'erro' ? (X.erroRota || 'Não foi possível carregar a rota. Tente de novo.') : semTrajeto()); }); else { st.rotas[id] = 'sem'; rotaAviso(semTrajeto()); } }
      else if (op === (X.localizar || 'Localizar no mapa')) { var tl = tecId(id); if (!tl) return; OQV.fecha(); st.pd = null; st.tar = null; st.tec = id; st.mon = id; st.monFull = false; st.histFull = false; st.tl = null; if (typeof RTEC !== 'undefined' && RTEC && RTEC.limpa) RTEC.limpa(); pinta(); localiza(tl); return; }
      else if (op === X.ocultarRota) { delete st.rotas[id]; paraTl(); st.tl = null; if (RTEC) { RTEC.limpa(); RTEC.fechaDica(); } }
      else if (op === X.detalhar) { st.tec = id; st.mon = id; st.monFull = true; st.histFull = true; } /* Detalhar monitoramento: os campos e o histórico inteiro, como antes */
      pinta();
    }
    /* 14/11 (Maira, #1114-discovery-6, literal: «Ao clicar, ela deve fechar o mapa na localização do tecnico atual. Ao gerar a rota, o zoon e
       enquadramento devem fechar na rota. [...] Utilize o Google maps como referencia.»). Como no Google Maps: localizar = centraliza no ponto e
       aproxima até o nível de rua (aqui ×4), sem afastar se já estiver mais perto; rota = cabe a rota inteira com folga (fitBounds), no maior
       zoom em que ela cabe ao lado do card do técnico. Usa o mesmo zoom do mapa (ZM, passos ×2 até ×8, MP-9); nada de zoom novo */
    function centra(c, z) { ZA = false; var k = Math.pow(2, z); ZM.z = z; ZM.c = [Math.max(500 / k, Math.min(1000 - 500 / k, c[0])), Math.max(310 / k, Math.min(620 - 310 / k, c[1]))];
      st.panRota = ZM.z > 0 || ZM.c[0] !== 500 || ZM.c[1] !== 310; pintaMapa(); pintaZoomFundo(); pintaCard(); }
    /* 16/11 (Maira #1114-discovery-6: «Ao clicar, ela deve fechar o mapa na localização do tecnico atual»; #1116-desenho-b-11): o técnico
       vai para o centro da parte do mapa que o card dele não cobre, em qualquer largura. Antes, a 1280, o card abria sobre o centro (6 de 8
       técnicos ficavam embaixo dele) e, com rota, o desvio da rota levava o pino para fora do mapa. Aqui o Localizar não faz o desvio da rota
       (isso é do «Ver rota») e aceita a borda do fundo, como o «−» (#1114-discovery-12 item 5) */
    function localiza(t) {
      pintaCard.ajusta = true; centra(posTec(t), Math.max(ZM.z, 2)); pintaCard.ajusta = false;
      for (var i = 0; i < 3; i++) {
        var M = $('mapa'), mr = M.getBoundingClientRect(), gt = ROOT.querySelector('#agm-svg g[data-tec="' + t.id + '"]'), rt = gt && gt.getBoundingClientRect(), cd = $('tcard'), cr = cd && !cd.hidden ? cd.getBoundingClientRect() : null;
        if (!rt) return;
        var L = mr.left, R = mr.right; if (cr) { if (cr.left - mr.left > mr.right - cr.right) R = Math.min(R, cr.left - 24); else L = Math.max(L, cr.right + 24); }
        var dx = rt.left + rt.width / 2 - (L + R) / 2, dy = rt.top + rt.height / 2 - (mr.top + mr.height / 2); if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        var g = geo(), kk = g.k * zs(); ZM.c = [ZM.c[0] + dx / kk, ZM.c[1] + dy / kk]; st.panRota = true;
        pintaCard.ajusta = true; pintaMapa(); pintaZoomFundo(); pintaCard(); pintaCard.ajusta = false; } }
    /* 19/11 (pedido 184041, Maira: «Ao gerar a rota, o zoon e enquadramento devem fechar na rota»; robô mapa-localizar-rota, #1118-desenho-a-2 (d)):
       a 1280 com a A planejar expandida, as colunas (Técnicos e A planejar) ficam por cima do mapa e a rota saía por baixo delas. A parte livre
       do mapa é o contêiner menos as colunas que o cobrem, em px do contêiner */
    function faixaLivre() {
      var M = $('mapa'), m = M.getBoundingClientRect(), L = 0, R = M.clientWidth;
      ['lado', 'gav'].forEach(function (k) { var e = $(k); if (!e || e.hidden) return; var q = e.getBoundingClientRect();
        if (!q.width || q.right <= m.left || q.left >= m.right || q.bottom <= m.top || q.top >= m.bottom) return;
        if (q.left - m.left < m.right - q.right) L = Math.max(L, q.right - m.left); else R = Math.min(R, q.left - m.left); });
      return [L, Math.max(L + 1, R)];
    }
    /* 03/12 (varredura da Agenda, MAP-01): o mapa nunca mostra a borda do fundo por causa da rota ou do arrasto. limita() segura o centro onde a
       imagem do fundo ainda cobre o contêiner; zCobre() é o zoom mais afastado em que isso é possível. Antes, a 1366, o «Ver rota» afastava até
       ×¼ e deslocava o mapa para a rota caber ao lado do card: sobrava uma faixa cinza de ~110 px. O «−» do zoom segue podendo afastar além
       (#1114-discovery-12 item 5); aí o fundo fica centrado */
    function zCobre() { var g = geo(), FL = T.fundoLocal; return !FL || !g.w ? ZMIN : Math.max(ZMIN, Math.ceil(4 * Math.log2(Math.max(g.w / FL.largura, g.h / FL.altura))) / 4); }
    function limita() { var g = geo(), FL = T.fundoLocal, k = zs(); if (!FL || !g.w) return;
      var l = Math.round(g.w / 2 - FL.largura / 2), t = Math.round(g.h / 2 - FL.altura / 2), d = g.k * k;
      var x0 = (g.ox + 500 * g.k + k * (l - g.ox)) / d, x1 = x0 + (k * FL.largura - g.w) / d, y0 = (g.oy + 310 * g.k + k * (t - g.oy)) / d, y1 = y0 + (k * FL.altura - g.h) / d;
      ZM.c = [x0 > x1 ? (x0 + x1) / 2 : Math.max(x0, Math.min(x1, ZM.c[0])), y0 > y1 ? (y0 + y1) / 2 : Math.max(y0, Math.min(y1, ZM.c[1]))]; }
    function enquadraRota(id) {
      var t = tecId(id); if (!t || !comRota(t)) return;
      var g = geo(), P = RTEC.amostra(id).map(function (q) { return [(q[0] - g.ox) / g.k, (q[1] - g.oy) / g.k]; }).concat([posTec(t)]); /* px do contêiner → viewBox */
      var xs = P.map(function (q) { return q[0]; }), ys = P.map(function (q) { return q[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
      var F = faixaLivre(), cdA = !$('tcard').hidden && $('tcard').offsetHeight > g.h * 0.5, cw = cdA ? $('tcard').offsetWidth + 24 : 0, fw = Math.max(1, F[1] - F[0] - cw), FOLGA = 1.3; /* 03/12: o card compacto (menos de metade da altura) não tira largura da rota; ele vai para o canto que a rota deixa livre */ /* a rota cabe na parte livre fora do card, com 15% de folga por lado */
      /* zoom contínuo, em quartos de passo (como o fitBounds do Google em mapa vetorial); afasta além da abertura (até ZMIN) quando a parte livre é estreita */
      var cabe = Math.min(fw / (g.k * Math.max(1, (x1 - x0) * FOLGA)), (g.h - 56) / (g.k * Math.max(1, (y1 - y0) * FOLGA))), z = Math.max(zCobre(), Math.min(ZMAX, Math.floor(4 * Math.log2(cabe)) / 4));
      pintaCard.ajusta = true; centra([(x0 + x1) / 2, (y0 + y1) / 2], z); pintaCard.ajusta = false;
      /* o centro da rota vai para o centro da parte livre (o centra põe no centro do contêiner e, perto da borda do fundo, para nela) */
      var kk = g.k * zs(), cx = (F[0] + F[1]) / 2, ox = g.ox + (((x0 + x1) / 2) - ZM.c[0]) * kk + g.w / 2 - g.ox, oy = (((y0 + y1) / 2) - ZM.c[1]) * kk + g.h / 2;
      ZM.c = [ZM.c[0] + (ox - cx) / kk, ZM.c[1] + (oy - (g.h + 56) / 2) / kk]; limita(); st.panRota = true;
      pintaMapa(); pintaZoomFundo(); pintaCard(); /* o card, ao se pintar, ainda anda o mapa o mínimo para a rota sair de baixo dele (dentro da parte livre) */
    }
    /* item 9 (auvo-9b, componentes/pino-clientes.js): 1 cliente = pino; muitos na área = totalizador com mancha de densidade */
    /* id = posição na lista de clientes() da mesma chamada (clientes() monta objetos novos a cada vez; volta da revisão, #66 item 9) */
    var PC = window.PinoClientes ? PinoClientes({ desloca: [14, 4],
      pos: function (c) { var v = vbox(), k = zs(); return [(c.p[0] - v[0]) * k + 14, (c.p[1] - v[1]) * k + 4]; }, /* MP-9: px de tela no zoom de agora */
      clientes: function () { var todos = clientes(); return clientesVisiveis(todos).map(function (c) { return { id: todos.indexOf(c), n: c.n, p: c.p, hoje: c.hoje, ap: c.ap }; }); },
      aoPassar: function (a) { if (!a) { RT.esconde(); return; } var ev = window.event || { clientX: 0, clientY: 0 };
        if (a.tipo === 'cliente') RT.mostra('k:' + a.id, resumoCli(a.id), ev);
        else RT.mostra('g:' + a.ids.join(','), [['Clientes', a.n + ' clientes nesta área']].concat(a.clientes.slice(0, 6).map(function (c) { return ['', c.n]; })).concat(a.n > 6 ? [['', '+ ' + (a.n - 6)]] : []), ev); },
      aoEscolher: function () {} }) : null;
    if (PC) PC.liga($('svg'));
    function rotaVisivel(t, R) { return comRota(t) && (st.tec === t.id || !!(R && R.tecs[t.id])); }
    /* 13/11 (item 2): o mapa mostra quem está na lista (escolhidos + busca + filtro dela); sem a lista à vista, os escolhidos */
    function naLista() { return st.listaTec && LT ? LT.visiveis() : escolhidos(); }
    function visiveis() { var sel = tecId(st.tec); return (st.escopo === 'todos' || !sel) ? naLista() : [sel]; }
    function realce() {
      var h = st.hov; if (!h) return null;
      if (h.tipo === 'pd') return { pd: h.id, tecs: {} };
      var SEM = SeletorTecnicos.SEM_EQUIPE, eqs = D.equipes.map(function (e) { return e.id; });
      var tecs = {}; D.tecnicos.forEach(function (t) { var eq = eqs.indexOf(t.eq) >= 0 ? t.eq : SEM; if ((h.tipo === 'tec' && t.id === h.id) || (h.tipo === 'eq' && eq === h.id) || (h.tipo === 'grupo' && h.ids.indexOf(t.id) >= 0)) tecs[t.id] = 1; });
      return { pd: null, tecs: tecs };
    }
    function pintaMapa() {
      projeta(); var sel = tecId(st.tec), vis = visiveis(), R = realce(), dicaRota = '', VB = vbox(), ZK = zs(), FUT = kd() > 0;
      var op = function (base, t) { return !R ? base : (t && R.tecs[t.id]) ? 1 : .25; };
      var s = '<svg class="m" viewBox="' + VB.map(function (n) { return +n.toFixed(2); }).join(' ') + '" preserveAspectRatio="xMidYMid meet" font-family="Inter,sans-serif">' + FAM.defs;
      var comR = vis.slice(); if (R) naLista().forEach(function (t) { if (R.tecs[t.id] && comR.indexOf(t) < 0) comR.push(t); });
      if (sel && comR.indexOf(sel) < 0) comR.push(sel);
      var tr = []; if (RTEC) { tr = naLista().filter(function (t) { return rotaVisivel(t, R); }).map(function (t) { return t.id; }); if (sel && rotaVisivel(sel, R) && tr.indexOf(sel.id) < 0) tr.push(sel.id); var trSel = sel && st.mon === sel.id && tr.indexOf(sel.id) >= 0 ? [sel.id] : [], trOutros = tr.filter(function (x) { return trSel.indexOf(x) < 0; });
        s += RTEC.camada(trOutros); dicaRota = RTEC.dica(tr); tr = trSel; } /* a rota por baixo dos pinos; a do técnico com o card aberto vem inteira por cima dos outros técnicos, logo antes do pino dele (#1116-desenho-b-26); a dica do ponto por cima de tudo */
      if (st.cam.clientes && PC) s += '<g class="pc-zoom" transform="translate(' + VB[0].toFixed(2) + ',' + VB[1].toFixed(2) + ') scale(' + (1 / ZK) + ')">' + PC.camada('0 0 1000 620', 13 + ZM.z) + '</g>'; /* item 9 e MP-9: o componente, em px de tela */
      /* MP-10: técnico em tarefa = um ícone só; a tarefa dele não sai como pino à parte */
      var juntas = {}; if (!FUT) naLista().forEach(function (t) { if (t === sel || st.cam.posicao || (R && R.tecs[t.id])) { var at = emTarefa(t); if (at) juntas[at] = t.id; } });
      /* 03/12 (varredura da Agenda, MAP-03; decisões 7 e 8 do PM do Service; regra «aparecem todas as OS dele… esteja "OS do dia" ligada ou não»):
         as OS de um técnico aparecem com «OS do dia» ligada OU quando ele está selecionado, sob o mouse na lista ou com a rota à vista (numeradas);
         a OS em foco (card aberto, «Ver no mapa») aparece sempre. Antes a condição era só a caixa «OS do dia»: «Ver no mapa» e «Ver rota» não
         mostravam pino de OS nenhum na abertura padrão. As OS são as do dia do Mapa (osDoDia); no dia futuro elas aparecem sempre */
      var feitas = {}; if (sel && (!R || (R.tecs[sel.id] && Object.keys(R.tecs).length === 1))) s += MBR().raio(sel); /* 18/12 (SVC-1216-641; vindo de maira-1212 6ecb90e5c, MIG-AGENDA-041): o raio das OS do dia do técnico escolhido, com «Nome · N OS» (agenda/icones.js › MapaBuscaRaio); também com o mouse ainda sobre ele na lista (na Maira, só depois de tirar o mouse) */
      comR.forEach(function (t) { var todas = (FUT ? st.camFut !== false : st.cam.tarefas) || t === sel || rotaVisivel(t, R) || !!(R && R.tecs[t.id]);
        osDoDia(t).forEach(function (id, i) { if (juntas[id] || (!todas && id !== st.tar)) return;
          var o = R ? op(1, t) : (!sel || t === sel) ? 1 : .3; /* 18/12 (SVC-1216-641): com um técnico escolhido, as OS dos outros esmaecem (era: o escopo fixo «todos» as deixava inteiras, contra a regra «o resto esmaece») */
          feitas[id] = 1; s += gota(id, tarDia(id), o, st.tar === id, rotaVisivel(t, R) ? i + 1 : null); }); }); /* item 6: sem número fora da rota */
      if (st.tar && D.tarefas[st.tar] && !feitas[st.tar] && !juntas[st.tar]) s += gota(st.tar, tarDia(st.tar), 1, true, null);
      /* decisão 6: o item marcado para o lote tem o pino fixo no mapa, com a ordem da marcação */
      var MARC = st.marcados || [];
      if (st.gav) (AP ? AP.visiveis() : D.aPlanejar).forEach(function (p) { var real = R && R.pd === p.id, mk = MARC.indexOf(p.id) + 1;
        if (st.cam.aPlanejar || real || st.pd === p.id || mk) s += pinoPd(p, st.pd === p.id, !R || real ? 1 : .3, real, mk); });
      /* 13/11 (item 3): «No mapa» da lista ligada = todos da lista; desligada = só o técnico (ou o grupo) sob o mouse na lista e o escolhido.
         03/12 (decisão 4): no dia futuro (planejado) não há posição de técnico */
      if (!FUT) naLista().forEach(function (t) { if (t === sel || !(st.cam.posicao || (R && R.tecs[t.id]))) return;
        var P = posTec(t); s += (R && R.tecs[t.id] ? '<circle cx="' + P[0] + '" cy="' + P[1] + '" r="' + (26 * ep()) + '" fill="rgba(91,69,176,.25)"/>' : '') + pinoTec(t, false, R ? op(1, t) : sel ? .4 : 1); }); /* 18/12 (SVC-1216-641): idem, os outros técnicos */
      if (RTEC && tr.length) s += RTEC.camada(tr); /* 16/11 (#1116-desenho-b-26, robô mapa-2026-11-13-c): com o mapa mais estreito, o pino de outro técnico cobria uma parada da rota aberta */
      if (sel && !FUT) s += pinoTec(sel, true, R ? op(1, sel) : 1);
      $('svg').innerHTML = s + (dicaRota || '') + '</svg>';
      pintaZoomFundo();
      lembra();
    }
    /* item 4: o tipo de mapa dentro do mapa, como no Google Maps (canto de baixo à esquerda) */
    function pintaTipo() {
      var at = T.fundos.filter(function (f) { return f.id === st.fundo; })[0] || T.fundos[0];
      $('tipo').innerHTML = '<button type="button" class="agm-tipo-bt" data-tipo-ab aria-expanded="' + st.tipoAb + '" title="' + X.tipoMapa + '">' + ic('Map', 16) + '<span>' + at.rotulo + '</span></button>' +
        (st.tipoAb ? '<div class="agm-tipo-ops" role="menu" aria-label="' + X.tipoMapa + '">' + T.fundos.map(function (f) { return '<button type="button" role="menuitemradio" aria-checked="' + (f.id === st.fundo) + '" data-tipo="' + f.id + '">' + f.rotulo + '</button>'; }).join('') + '</div>' : '');
    }
    /* item 8: card compacto do técnico (monitoramento, detalhe do dia e totalizador), longe da posição e da rota dele */
    function botaoRota(t) { var r = st.rotas[t.id];
      if (!umDia() || kd() > 0 || r === 'sem') return '<button type="button" class="tc-rota" data-tc-rota disabled title="' + (!umDia() ? (X.rotaUmDia || 'A rota é de um dia. Escolha um dia no período para ver a rota.') : kd() > 0 ? (X.rotaFutura || 'A rota existe a partir do dia do atendimento.') : semTrajeto()) + '">' + ic('Rota', 16) + X.verRota + '</button>';
      if (r === 'gerando') return '<button type="button" class="tc-rota gerando" data-tc-rota disabled aria-busy="true">' + ic('Prog', 16) + (X.gerandoRota || 'Gerando rota…') + '</button>';
      return '<button type="button" class="tc-rota" data-tc-rota aria-pressed="' + (r === 1) + '">' + ic('Rota', 16) + (r === 1 ? X.ocultarRota : X.verRota) + '</button>'; }
    function hhmm(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
    function semTrajeto() { return kd() < 0 ? 'Sem trajeto registrado em ' + perCurto() + '.' : (X.semRota || 'Sem trajeto registrado hoje.'); }
    /* 03/12 (varredura da Agenda, MAP-05; decisão 5 do PM do Service, literal: «Carregada, o trajeto tem um ponto por minuto (hora em todo ponto), a
       linha do tempo anda de 1 em 1 minuto e fica à vista junto da rota (sem "Ver mais" para achá-la), com reproduzir o dia e os marcos (check-in,
       pausa, sem sinal) destacados»). Antes: passos de 15 min, só depois de «Ver rota» + «Ver mais», com a posição interpolada pelo índice do ponto.
       tlVai(m) leva o técnico ao minuto m sem redesenhar o card (o controle não perde o foco): atualiza a hora, a situação, os marcos e o mapa.
       Setas = 1 min; Shift + seta = 15 min; «Reproduzir» anda sozinho (1×, 2×, 4×) até a última coordenada. Alternativas não escolhidas: passo de
       5 min com o dado de antes; trajeto fino só ao mexer na linha do tempo (dois níveis de carga) */
    /* 05/12 (PM do Service, «corrija os atritos prevalecendo a escolha dela»; mapa.feature «Alcance da linha do tempo do técnico»): o passo volta a
       ser de 15 em 15 minutos (#1116-discovery-66), na grade do relógio (de ⌊primeira⌋ a ⌈última⌉ coordenada); setas = 15 min; o clique num ponto do
       trajeto ou num marco leva ao passo mais próximo; o marco destacado é o da janela dos últimos 15 minutos, na lista e no mapa. Continua à vista
       com a rota, sem «Ver mais» (03/12). Fica sem efeito o passo de 1 minuto */
    function tlGrade(TT) { return TT ? [Math.floor(TT.ini / 15) * 15, Math.ceil(TT.fim / 15) * 15] : null; }
    var tlTimer = null, VELS = [1, 2, 4];
    function tlLista() { var el = $('tcard'); [].forEach.call(el.querySelectorAll('.ldt li[data-ldt-h]'), function (li) { var h = li.getAttribute('data-ldt-h').split(':'), m = +h[0] * 60 + +h[1]; li.classList.toggle('ldt-marco', st.tl != null && m > st.tl - 15 && m <= st.tl); }); }
    function tlVai(v) {
      var el = $('tcard'), TT = st.mon && RTEC && RTEC.tempo ? RTEC.tempo(st.mon) : null; if (!TT) return;
      var G = tlGrade(TT); st.tl = Math.max(G[0], Math.min(G[1], G[0] + Math.round((v - G[0]) / 15) * 15)); RTEC.destaca(st.mon, st.tl);
      var r = el.querySelector('[data-tc-tl]'), o = el.querySelector('[data-tc-tlv]'), si = el.querySelector('[data-tc-tls]'), sit = RTEC.situacao(st.mon, st.tl);
      if (r) { if (+r.value !== st.tl) r.value = st.tl; r.setAttribute('aria-valuetext', hhmm(st.tl) + ' · ' + sit); }
      if (o) o.textContent = hhmm(st.tl); if (si) si.textContent = sit;
      [].forEach.call(el.querySelectorAll('[data-tc-mc]'), function (b) { b.classList.toggle('on', st.tl >= +b.getAttribute('data-tc-mc') && st.tl <= +b.getAttribute('data-tc-mcf')); });
      tlLista(); pintaMapa(); }
    function paraTl() { if (tlTimer) { clearInterval(tlTimer); tlTimer = null; } st.tocando = false; var b = $('tcard') && $('tcard').querySelector('[data-tc-play]'); if (b) { b.textContent = X.reproduzir || 'Reproduzir'; b.setAttribute('aria-pressed', 'false'); } }
    function tocaTl() { var TT = st.mon && RTEC && RTEC.tempo ? RTEC.tempo(st.mon) : null; if (!TT) return; if (st.tocando) { paraTl(); return; }
      if (st.tl == null || st.tl >= tlGrade(TT)[1]) tlVai(TT.ini); st.tocando = true; var b = $('tcard').querySelector('[data-tc-play]'); if (b) { b.textContent = X.pausar || 'Pausar'; b.setAttribute('aria-pressed', 'true'); }
      tlTimer = setInterval(function () { var T2 = ativo() && st.mon && st.tl != null && RTEC.tempo(st.mon); if (!T2 || st.tl >= tlGrade(T2)[1]) { paraTl(); return; } tlVai(st.tl + 15 * (st.vel || 1)); }, 400); }
    ROOT.addEventListener('input', function (e) { var r = e.target.closest && e.target.closest('[data-tc-tl]'); if (!r || !st.mon) return; paraTl(); tlVai(+r.value); });
    function pintaCard() {
      var el = $('tcard'), t = st.mon && tecId(st.mon), m = t && (D.monitoramento || {})[t.id];
      if (st.panRota && !st.panUser && (!t || !m || !comRota(t))) { st.panRota = false; if (ZM.z <= 0) { ZM.c = [500, 310]; pintaMapa(); pintaZoomFundo(); } } /* sem a rota, o mapa volta ao centro (menos se a pessoa o arrastou) */
      if (!t || !m) { paraTl(); el.hidden = true; el.innerHTML = ''; return; }
      /* 03/12 (varredura da Agenda, MAP-01, MAP-02, MAP-05 e MAP-12; decisões 4 e 5 do PM do Service):
         - com a rota à vista o card é COMPACTO: cabeçalho, situação e linha do tempo; o totalizador, o endereço e o Detalhe do dia ficam atrás de
           «Ver mais» (a 1366 o card ia de 336x369 a 336x500 e cobria até 76% da altura do mapa; a rota ficava espremida embaixo dele);
         - os números saem de uma fonte só, a do dia do Mapa (contaDia: as OS do técnico no dia), e a situação é a mesma da lista (estDia); antes
           vinham de dados.monitoramento e contradiziam a lista («OS 2 de 2» × «2 de 4 feitas»; «Em pausa» × «Em campo»);
         - com a rota, o Detalhe do dia é o da própria rota (RTEC.detalhe: check-ins, pausas, sem sinal), com as mesmas horas do mapa;
         - dia passado: «Histórico de …», «Check-ins no dia», sem endereço atual; dia futuro: «Planejado para …», sem rota.
         Alternativas não escolhidas: detalhe do técnico dentro da coluna da lista (muda o organismo Lista de técnicos: para a Maira ver); card
         em faixa na base do mapa */
      var FUT = kd() > 0, PAS = kd() < 0, rota = comRota(t), e = estDia(t) || D.estadosTecnico[t.s], C = contaDia(t), L = function (r, v) { return '<div><dt>' + r + '</dt><dd>' + v + '</dd></div>'; };
      var det = rota && RTEC.detalhe ? RTEC.detalhe(t.id) : (PAS || FUT) ? [] : m.historico, hist = st.histFull ? det : det.slice(-3), compacto = rota && !st.histFull;
      var TT = rota && RTEC.tempo ? RTEC.tempo(t.id) : null, tl = '';
      if (TT) { var G = tlGrade(TT), v = st.tl == null ? G[1] : st.tl, du = Math.max(1, G[1] - G[0]), pc = function (a) { return (100 * (Math.max(G[0], Math.min(G[1], a)) - G[0]) / du).toFixed(2); };
        tl = '<div class="tc-tl"><div class="tc-tl-cab"><label for="agm-tc-tl"><span>' + (X.linhaTempo || 'Posição no dia') + '</span><output data-tc-tlv>' + hhmm(v) + '</output></label>' +
            '<button type="button" class="tc-rota tc-play" data-tc-play aria-pressed="' + !!st.tocando + '" title="Reproduzir o dia, da primeira à última coordenada">' + (st.tocando ? (X.pausar || 'Pausar') : (X.reproduzir || 'Reproduzir')) + '</button>' +
            '<button type="button" class="tc-rota tc-vel" data-tc-vel title="Velocidade da reprodução" aria-label="Velocidade da reprodução: ' + st.vel + ' vezes">' + st.vel + '×</button></div>' +
          '<p class="tc-tl-sit" data-tc-tls>' + RTEC.situacao(t.id, v) + '</p>' +
          '<input type="range" id="agm-tc-tl" data-tc-tl min="' + G[0] + '" max="' + G[1] + '" step="15" value="' + v + '" aria-valuetext="' + hhmm(v) + ' · ' + RTEC.situacao(t.id, v) + '">' +
          '<div class="tc-tl-mcs">' + RTEC.marcos(t.id).map(function (k) { var f = k.fim == null ? (k.tipo === 'semgps' ? TT.fim : k.m) : k.fim;
            return '<button type="button" class="tc-mc tc-mc-' + k.tipo + (v >= k.m && v <= f ? ' on' : '') + '" data-tc-mc="' + k.m + '" data-tc-mcf="' + f + '" style="left:' + pc(k.m) + '%;width:' + (pc(f) - pc(k.m)).toFixed(2) + '%" title="' + k.texto + '" aria-label="Ir para: ' + k.texto + '"><i></i></button>'; }).join('') + '</div>' +
          '<div class="tc-tl-esc"><span>' + hhmm(G[0]) + '</span><span>' + hhmm(G[1]) + '</span></div></div>'; }
      else if (st.tl != null) { st.tl = null; paraTl(); if (RTEC && RTEC.limpa) RTEC.limpa(); }
      var sit = FUT ? 'Planejado para ' + rotPer() : PAS ? 'Histórico de ' + rotPer() : e.texto + ' · ' + m.situacao;
      var nota = st.rotas[t.id] === 'erro' ? '<p class="tc-nota" role="alert">' + (X.erroRota || 'Não foi possível carregar a rota. Tente de novo.') + '</p>'
        : st.rotas[t.id] === 'sem' ? '<p class="tc-nota" role="status">' + semTrajeto() + '</p>' : FUT ? '<p class="tc-nota">' + (X.rotaFutura || 'A rota existe a partir do dia do atendimento.') + '</p>' : '';
      var chk = rota ? RTEC.marcos(t.id).filter(function (k) { return k.tipo === 'parada'; }).length : PAS ? C.n : FUT ? 0 : m.checkins;
      var mais = function () { return '<button type="button" class="tc-link" data-tc-vermais aria-expanded="' + !!st.histFull + '">' + (st.histFull ? (X.verMenos || 'Ver menos') : (X.verMais || 'Ver mais')) + '</button>'; };
      el.innerHTML = '<div class="tc-cab"><span class="tc-av">' + iconeTec(t, 32) + '</span><div class="tc-n"><b title="' + t.n + '">' + t.n + '</b></div>' +
          /* 13/11 (Maira, #1113-discovery-17 itens 1 e 3): o ⋮ sai; à direita «Ver rota» e o ✕, no mesmo eixo e na mesma altura (32) */
          '<div class="tc-acoes">' + botaoRota(t) + '<button type="button" class="tc-bt" data-tc-fecha title="Fechar" aria-label="Fechar">' + ic('X', 16) + '</button></div></div>' +
        '<p class="tc-sit"><i style="background:' + e.cor + '"></i>' + sit + '</p>' + nota + tl +
        (compacto ? '<div class="tc-h tc-h-so">' + mais() + '</div>' :
        '<div class="tc-tot"><div><b>' + C.f + ' de ' + C.n + '</b><span>Tarefas feitas</span></div><div><b>' + chk + '</b><span>Check-ins ' + (kd() === 0 ? 'hoje' : 'no dia') + '</span></div><div><b>' + C.esp + '</b><span>Em espera</span></div></div>' +
        (FUT || PAS ? '' : '<dl class="tc-dl">' + L('Endereço', m.endereco) + L('Atualizado', 'às ' + m.atualizado) + (st.monFull ? L('Precisão', m.precisao) + L('Bateria', m.bateria) + L('Status do GPS', m.statusGps) + L('Dispositivo', m.dispositivo) : '') + '</dl>') +
        /* item 2: «Histórico do dia» vira «Detalhe do dia»; 3 itens e «Ver mais»; a lista do detalhe rola (altura máxima, rolagem só nela) */
        /* 13/11 (Maira, pedido 164154 «use ela»): a linha do tempo da opção C do estudo MP-11, pelo componente único (componentes/linha-do-tempo.js) */
        (det.length ? '<div class="tc-h"><b>' + (X.detalheDia || 'Detalhe do dia') + '</b>' + LinhaDoTempo.html({ itens: hist, rotulo: X.detalheDia || 'Detalhe do dia', classe: 'tc-rol', rola: true }) +
        (rota || det.length > 3 ? mais() : '') + '</div>' : '')); /* 16/11 (#1116-desenho-b-18): «Ver mais» só quando há mais do que os 3 mostrados */
      el.hidden = false; if (TT && st.tl != null) { RTEC.destaca(t.id, st.tl); tlLista(); }
      /* 12/11 (volta da /desenho-revisao, #1112-discovery-66 item 8): o canto se escolhe pelo retângulo do card. Vale o canto que não toca
         a posição do técnico nem a rota dele (pontos e trechos entre eles); se nenhum servir, o que toca menos (a posição nunca é coberta se houver canto livre dela) */
      var M = $('mapa'), W = M.clientWidth, H = M.clientHeight;
      var px = uPx, cw = el.offsetWidth, ch = el.offsetHeight; /* MP-9: com o zoom de agora */
      var amostra = comRota(t) ? RTEC.amostra(t.id).map(pxZoom) : []; /* a rota pelas ruas, em px do contêiner */
      var pos = px(posTec(t)), MG = 24;
      var cantos = [{ right: 12, top: 56 }, { left: 12, top: 56 }, { right: 12, bottom: 12 }, { left: 12, bottom: 64 }]; /* embaixo à direita: o zoom passa para a esquerda do card (agenda-modos.css) */
      var melhor = null;
      cantos.forEach(function (c) {
        var x0 = c.left != null ? c.left : W - c.right - cw, y0 = c.top != null ? c.top : H - c.bottom - ch;
        var dentro = function (q) { return q[0] > x0 - MG && q[0] < x0 + cw + MG && q[1] > y0 - MG && q[1] < y0 + ch + MG; };
        var cobre = function (q) { return q[0] > x0 - 20 && q[0] < x0 + cw + 20 && q[1] > y0 - 4 && q[1] < y0 + ch + 4; }; /* a posição: o pino (raio 16) e o rótulo do nome, até 32 px abaixo */
        var n = (cobre([pos[0], pos[1] - 16]) || cobre([pos[0], pos[1] + 32]) ? 1000 : 0) + amostra.filter(dentro).length; /* 13/11: a rota pelas ruas tem dezenas de pontos; a posição do técnico tem de pesar mais que todos */
        if (!melhor || n < melhor.n) melhor = { n: n, c: c };
      });
      /* 13/11 (#1113-discovery-60, /desenho A): com a linha de indicadores na Agenda › Hoje o mapa ficou mais baixo e pode não sobrar canto
         livre da rota; então o mapa anda só o que precisa (menor deslocamento, em passos de 16 px, entre os cantos) para a rota e o técnico saírem de baixo do card */
      if (melhor.n > 0 && amostra.length && !pintaCard.ajusta) {
        var gt = ROOT.querySelector('#agm-svg g[data-tec="' + t.id + '"]'), mr = M.getBoundingClientRect(), rt = gt && gt.getBoundingClientRect(); /* o pino do técnico com o rótulo do nome */
        var pts = amostra.concat(rt ? [[rt.left - mr.left, rt.top - mr.top], [rt.right - mr.left, rt.bottom - mr.top], [rt.left - mr.left, rt.bottom - mr.top], [rt.right - mr.left, rt.top - mr.top]] : [[pos[0], pos[1]]]);
        var op = null, PASSO = 16, FL = faixaLivre(); /* 19/11: a parte do mapa fora das colunas (#1118-desenho-a-2 (d)) */
        cantos.forEach(function (c) { var x0 = c.left != null ? c.left : W - c.right - cw, y0 = c.top != null ? c.top : H - c.bottom - ch;
          for (var dx = -W; dx <= W; dx += PASSO) for (var dy = -H; dy <= H; dy += PASSO) {
            var custo = Math.abs(dx) + Math.abs(dy); if (op && custo >= op.custo) continue;
            var livre = pts.every(function (q) { var x = q[0] + dx, y = q[1] + dy; return x >= FL[0] + MG && x <= FL[1] - MG && y >= 56 + MG && y <= H - MG && !(x > x0 - MG && x < x0 + cw + MG && y > y0 - MG && y < y0 + ch + MG); });
            if (livre) op = { dx: dx, dy: dy, custo: custo };
          } });
        if (op) { var g0 = geo(), kk = g0.k * zs(); ZM.c = [ZM.c[0] - op.dx / kk, ZM.c[1] - op.dy / kk]; limita(); st.panRota = true; pintaCard.ajusta = true; pintaMapa(); pintaZoomFundo(); pintaCard(); pintaCard.ajusta = false; return; }
      }
      ['left', 'right', 'top', 'bottom'].forEach(function (lado) { el.style[lado] = melhor.c[lado] != null ? melhor.c[lado] + 'px' : 'auto'; });
      el.setAttribute('data-tc-canto', (melhor.c.top != null ? 'cima' : 'baixo') + '-' + (melhor.c.left != null ? 'esq' : 'dir'));
    }
    function card(id) {
      /* 03/12 (varredura da Agenda, MAP-04; resposta da Maira de 03/12, #1203-discovery-19: «Abrir» leva à página de detalhe, a mesma do Calendário, e
         o ⋮ traz os itens do card no status da OS): «Abrir» e ⋮ eram <span> sem clique; agora são botões (abreOS e menuOS, abaixo) */
      var t = tarDia(id), c = D.statusTarefa[t.s];
      return '<article class="cf"><span class="cf-p" style="background:' + c.cor + '">' + ic(c.icone, 18) + '</span><div class="cf-m"><div class="cf-s"><b style="color:' + c.cor + '">' + t.s + '</b><small>' + X.tarefa + '</small></div><div class="cf-t">' + titT(t) + '</div><div class="cf-u">' + t.u + '</div><div class="cf-r"><div class="cf-h"><b>' + t.h + '</b><small>' + X.horario + '</small></div><button type="button" class="t-bt" data-cf-abrir="' + id + '" style="height:34px">' + X.abrir + '</button><button type="button" class="t-bi cf-k" data-cf-mais="' + id + '" aria-haspopup="menu" aria-expanded="false" aria-label="Mais ações de ' + titT(t) + '" title="Mais ações">' + ic('mais-v', 16) + '</button></div></div></article>';
    }
    /* «Abrir» do card da OS: a página de detalhe, pelo mesmo caminho do Calendário (api.abreOS, motor/03-agenda.js) */
    function dadosOS(id) { var t = tarDia(id), L = {}, tc = tecDe(id), u = t.u.split(' · '), cli = u.length > 1 ? u.pop() : '';
      (resumoTarefa(id) || []).forEach(function (l) { if (Array.isArray(l)) L[l[0]] = l[1]; });
      var CL = CJ.tarefasDeHoje || [], ci = CL.findIndex(function (x) { return x.t === t.t && x.c === cli; }), b = ci >= 0 && RCM && RCM.base ? RCM.base(Object.assign({}, CL[ci], { dia: HJ })) : null;
      return { n: b ? b.n : (t.n || null), cardId: t.cid || (/^ag-/.test(id) ? id : ''), /* 07/12 (refino 2, defeitos 3 e 8): o card da Lista da OS que entrou pela sessão ou que já foi reagendada */ codigo: L['Código'] || '', titulo: t.t, cliente: cli, status: t.s, inicio: isoDe(dt(t.dia || st.pref)) + 'T' + t.h, tecnico: tc ? tc.n : '', tipo: L['Tipo'] || tipoT(t) || '',
        endereco: L['Endereço'] || '', origem: L['Origem'] || u.join(' · '), duracao: L['Duração estimada'] || hm(t.d), auxiliares: L['Auxiliares'] || 'Nenhum' }; }
    var MBR_ = null; function MBR() { return MBR_ || (MBR_ = window.MapaBuscaRaio({ D: function () { return D; }, osDoDia: osDoDia, codOS: codOS, tarDia: tarDia, naLista: naLista, ativo: ativo, ep: ep, X: X, foca: function (id) { st.pd = null; st.tar = id; pinta(); } })); } /* 18/12 (SVC-1216-640 e -641; maira-1212 6ecb90e5c) */
    function abreOS(id) { RT.esconde(); if (API.abreOS) API.abreOS(dadosOS(id)); }
    /* ⋮ do card da OS: o menu do card da Lista quando a OS está na base (api.menuOS → motor.menuDoCard); senão, as ações que o Mapa sabe abrir */
    function menuOS(id, bt) { var o = dadosOS(id); if (API.menuOS && API.menuOS(o, bt)) return;
      var ab = ROOT.querySelector('.cf-menu'); if (ab) { ab.remove(); bt.setAttribute('aria-expanded', 'false'); return; }
      var ops = [X.abrir].concat(/^(Planejada|Atrasada)$/.test(o.status) ? ['Reagendar'] : []), mn = document.createElement('div'); mn.className = 'agm-tipo-ops cf-menu'; mn.setAttribute('role', 'menu');
      mn.innerHTML = ops.map(function (x) { return '<button type="button" role="menuitem" data-cf-op="' + x + '" data-cf-id="' + id + '">' + x + '</button>'; }).join('');
      bt.parentNode.appendChild(mn); bt.setAttribute('aria-expanded', 'true'); var b1 = mn.querySelector('button'); if (b1) b1.focus(); }
    function pinta() {
      if (!ativo()) return;
      lePer();
      /* 16/11 (Maira, pedido 175330, #1116-discovery-67: «Quando o mapa entra no modo tela cheia, as lista em coluna de tecnicos e a planejar devem
         ficar desativadas»; #1116-desenho-b-62): em tela cheia as duas colunas saem da vista e o mapa ocupa o palco; o estado delas (st.listaTec,
         st.gav) não muda, e ao sair da tela cheia elas voltam como estavam */
      var cheiaC = !!document.fullscreenElement || $('palco').classList.contains('cheia'); $('palco').classList.toggle('agm-sem-colunas', cheiaC);
      $('lado').hidden = cheiaC; LT.render(); pintaGaveta(); acompanha(); pintaMapa(); pintaFundo(); pintaTipo(); pintaCard(); pintaPeriodo(); cabeAbertura();
      $('pop').innerHTML = st.pd ? cardPd(st.pd) : st.tar ? card(st.tar) : '';
      RT.esconde();
      OQV.render();
      var cheia = !!document.fullscreenElement || $('palco').classList.contains('cheia');
      /* o nome continua no botão como texto só para leitor de tela (e para o robô mapa-margens, que acha o botão pelo texto «Tela cheia») */
      $('bt-cheia').innerHTML = ic(cheia ? 'Minimize' : 'Maximize', 18) + '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + (cheia ? X.sairTelaCheia : X.telaCheia) + '</span>'; $('bt-cheia').removeAttribute('aria-label'); $('bt-cheia').title = cheia ? X.sairTelaCheia : X.telaCheia;
      /* 03/12 (MAP-02): fora de hoje, o selo ao lado do período diz o que a tela mostra */
      var selo = $('selo'); selo.hidden = kd() === 0; selo.textContent = kd() < 0 ? 'Histórico de ' + perCurto() : kd() > 0 ? 'Planejado para ' + perCurto() : ''; /* 06/12 (divergência 6; mapa.feature «Período do mapa: Dia, Semana, Mês e intervalo», REV-g1-13): com mais de um dia, o selo diz o intervalo («Histórico de 01/12 a 05/12»), no formato do rótulo do período; antes dizia só «Histórico» ou «Planejado» (04/12) */
      selo.title = kd() < 0 ? 'Posições, OS e rotas de ' + perCurto() + ', como ficaram no fim do dia' : kd() > 0 ? 'OS agendadas para ' + perCurto() + '. Ainda não há posição nem rota' : '';
    }
    /* cliques: os do estudo, só dentro do contêiner do Mapa */
    ROOT.addEventListener('click', function (e) {
      var el = e.target;
      var cam = e.composedPath ? e.composedPath() : [];
      if (Date.now() - arrastou < 250) return; /* MAP-08: soltar o arrasto não conta como clique */
      if (cam.indexOf($('gav')) >= 0 || cam.indexOf($('lado')) >= 0 || el.closest('#agm-gav') || el.closest('#agm-lado')) return;
      if (el.closest('#agm-tipo')) { var tp = el.closest('[data-tipo]'); if (tp) { st.fundo = tp.getAttribute('data-tipo'); st.tipoAb = false; } else st.tipoAb = !st.tipoAb; pinta(); return; }
      if (st.tipoAb) { st.tipoAb = false; pinta(); }
      /* Período do mapa: Dia · Semana · Mês, ‹ › e Hoje (como no Calendário) */
      var zb = el.closest('button[data-agm-zoom]'); if (zb) { zoomEm(+zb.getAttribute('data-agm-zoom')); return; }
      if (el.closest('.agm-per')) return; /* o organismo Periodo cuida dos próprios cliques */
      /* pontos da rota: o clique abre (ou fecha) a dica com hora e duração */
      /* 03/12 (MAP-05): clicar num ponto do trajeto leva a linha do tempo àquele minuto */
      var mn0 = RTEC && RTEC.minutoDe ? RTEC.minutoDe(el) : null; if (mn0 && st.mon === mn0.id && comRota(tecId(mn0.id))) { paraTl(); tlVai(mn0.m); return; }
      if (RTEC) { var rc = RTEC.clique(el); if (rc === true) { pintaMapa(); return; } if (rc === 'fechou') pintaMapa(); }
      if (el.closest('#agm-tcard')) { var tco = el.closest('[data-tc-op]');
        if (tco) acaoTec(st.mon, tco.getAttribute('data-tc-op'));
        else if (el.closest('[data-tc-rota]')) acaoTec(st.mon, st.rotas[st.mon] === 1 ? X.ocultarRota : X.verRota);
        else if (el.closest('[data-tc-play]')) tocaTl();
        else if (el.closest('[data-tc-vel]')) { st.vel = VELS[(VELS.indexOf(st.vel) + 1) % VELS.length]; var bv = el.closest('[data-tc-vel]'); bv.textContent = st.vel + '×'; bv.setAttribute('aria-label', 'Velocidade da reprodução: ' + st.vel + ' vezes'); }
        else if (el.closest('[data-tc-mc]')) { paraTl(); tlVai(+el.closest('[data-tc-mc]').getAttribute('data-tc-mc')); }
        else if (el.closest('[data-tc-vermais]')) { paraTl(); st.histFull = !st.histFull; pinta(); }
        /* 03/12 (MAP-09): o ✕ fecha o card e tira a seleção (a rota pedida continua ligada e volta no clique ou no mouse sobre o técnico) */
        else if (el.closest('[data-tc-fecha]')) { fechaTec(); return; }
        return; }
      /* 03/12 (MAP-04): «Abrir» e ⋮ do card da OS, e o ⋮ do card A planejar (o mesmo menu do item da coluna) */
      var cfo = el.closest('[data-cf-op]'); if (cfo) { var cid = cfo.getAttribute('data-cf-id'), cop = cfo.getAttribute('data-cf-op'); cfo.parentNode.remove();
        if (cop === X.abrir) abreOS(cid); else { var od = dadosOS(cid); API.agendar({ titulo: od.titulo, cliente: od.cliente, tecnico: od.tecnico, reagendar: true, agora: { quando: od.inicio, tec: od.tecnico }, det: { id: 'mapa-' + cid, mapaId: cid, obj: 'Tarefa', item: od.titulo, cliente: od.cliente, quando: od.inicio, tec: od.tecnico, status: od.status, tipo: od.tipo } }); /* 07/12 (refino 2, defeito 8): antes o aviso dizia «Feito. OS reagendada» e nada mudava (04-agendar › ag2Fecha reagenda o objeto «det») */ } return; }
      if (el.closest('[data-cf-abrir]')) { abreOS(el.closest('[data-cf-abrir]').getAttribute('data-cf-abrir')); return; }
      if (el.closest('[data-cf-mais]')) { menuOS(el.closest('[data-cf-mais]').getAttribute('data-cf-mais'), el.closest('[data-cf-mais]')); return; }
      if (el.closest('[data-cf-mais-pd]')) { window.MOTOR_EXT.menuDoCard('aplanejar:' + el.closest('[data-cf-mais-pd]').getAttribute('data-cf-mais-pd'), el.closest('[data-cf-mais-pd]')); return; }
      if (el.closest('[data-ag]')) { abaAgendar(el.closest('[data-ag]').getAttribute('data-ag')); return; }
      /* 03/12 (MAP-10; decisão 6 do PM do Service): no modo de lote (ligado por «Ação em lote» no ⋯ da coluna), clicar no pino marca e desmarca
         o item, em sincronia com a caixa dele na coluna, e o card não abre; fora do lote, o pino abre o resumo, como antes */
      if (el.closest('[data-pd]')) { var pid = el.closest('[data-pd]').getAttribute('data-pd');
        if (AP && AP.loteLigado && AP.loteLigado()) { st.pd = null; AP.alterna(pid); return; }
        st.pd = st.pd === pid ? null : pid; st.tar = null; pinta(); return; }
      if (st.pd && !el.closest('.pop .cf')) { st.pd = null; pinta(); return; }
      if (el.closest('#agm-bt-cheia')) { telaCheia(); return; }
      else if (el.closest('.pop .cf')) return;
      else if (el.closest('[data-tar]')) { st.tar = el.closest('[data-tar]').getAttribute('data-tar'); st.tec = tecDe(st.tar).id; }
      else if (el.closest('[data-tec]')) { var id = el.closest('[data-tec]').getAttribute('data-tec'); paraTl(); st.tar = null; st.tec = st.tec === id && st.mon === id ? null : id; st.mon = st.tec; st.monFull = false; st.histFull = false; st.tl = null; if (typeof RTEC !== 'undefined' && RTEC && RTEC.limpa) RTEC.limpa(); }
      else if (st.tar) st.tar = null;
      else return;
      pinta();
    });
    function fechaTec() { paraTl(); st.mon = null; st.tec = null; st.monFull = false; st.histFull = false; st.tl = null; if (RTEC) { RTEC.limpa(); RTEC.fechaDica(); } pinta(); }
    /* 03/12 (varredura da Agenda, MAP-04, MAP-09 e MAP-10; decisões 2 e 6 do PM do Service: «Esc, ✕ e "Cancelar" fecham»; «Esc ou "Limpar" sai do
       modo»): o Esc fecha UMA coisa por vez, da mais de cima para a de baixo: o menu do tipo de mapa, a dica do ponto da rota, o card da OS, o modo
       de lote e o card do técnico. Com menu, diálogo ou aba aberta por cima (O que ver, calendário do período, ⋮, filtro, aba Agendar), o Esc é deles */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !ativo() || $('palco').classList.contains('cheia')) return;
      if (st.tipoAb) { st.tipoAb = false; pinta(); return; }
      var cm = ROOT.querySelector('.cf-menu'); if (cm) { cm.remove(); return; }
      if (OQV.aberto() || [].some.call(document.querySelectorAll('[role="dialog"],[role="menu"],#mt-flut'), function (x) { return x.getClientRects().length > 0; })) return;
      if (RTEC && RTEC.dicaAberta && RTEC.dicaAberta()) { RTEC.fechaDica(); pintaMapa(); return; }
      if (st.pd || st.tar) { st.pd = null; st.tar = null; pinta(); return; }
      if (AP && AP.loteLigado && AP.loteLigado()) { AP.saiLote(); return; }
      if (st.mon) fechaTec();
    });
    /* 03/12 (varredura da Agenda, MAP-08): o mapa arrasta (era só a roda e os botões + e −). O arrasto começa depois de 5 px (menos que isso segue
       sendo clique), anda o centro do zoom com o limite do fundo (limita) e não mexe na seleção. Cursor de mão em ds/agenda-modos.css */
    var arr = null, arrastou = 0;
    $('mapa').addEventListener('pointerdown', function (e) { if (e.button !== 0 || (e.target.closest && e.target.closest('#agm-tcard,.pop,.agm-tipo,.ferr,.dir,.agm-zoom'))) return; arr = { x: e.clientX, y: e.clientY, c: ZM.c.slice(), on: false, id: e.pointerId }; });
    $('mapa').addEventListener('pointermove', function (e) { if (!arr) return; var dx = e.clientX - arr.x, dy = e.clientY - arr.y;
      if (!arr.on) { if (Math.abs(dx) + Math.abs(dy) < 5) return; arr.on = true; ZA = false; st.panUser = true; st.panRota = true; RT.esconde(); $('mapa').classList.add('arrastando'); try { $('mapa').setPointerCapture(arr.id); } catch (x) {} }
      var g = geo(), kk = g.k * zs(); ZM.c = [arr.c[0] - dx / kk, arr.c[1] - dy / kk]; limita(); pintaMapa(); });
    function soltaArr() { if (!arr) return; if (arr.on) { arrastou = Date.now(); $('mapa').classList.remove('arrastando'); } arr = null; }
    $('mapa').addEventListener('pointerup', soltaArr); $('mapa').addEventListener('pointercancel', soltaArr);
    function telaCheia() {
      var p = $('palco');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (p.classList.contains('cheia')) { p.classList.remove('cheia'); pinta(); }
      else if (p.requestFullscreen) p.requestFullscreen().catch(function () { p.classList.add('cheia'); pinta(); });
      else { p.classList.add('cheia'); pinta(); }
    }
    document.addEventListener('fullscreenchange', pinta);
    document.addEventListener('keydown', function (e) { if (ativo() && e.key === 'Escape' && $('palco').classList.contains('cheia')) { $('palco').classList.remove('cheia'); pinta(); } });
    /* «Ver no mapa» de uma tarefa ou de um colaborador (as entradas de demonstração do estudo) */
    function foco(o) { o = o || {}; if (o.tarefa && D.tarefas[o.tarefa]) { st.tar = o.tarefa; st.tec = tecDe(o.tarefa).id; } else if (o.tecnico && tecId(o.tecnico)) { st.tar = null; st.tec = o.tecnico; } pinta(); }
    ROOT._agm = { el: ROOT, pinta: pinta, foco: foco, padrao: padrao, abre: abre };
    return ROOT._agm;
  };
})();
