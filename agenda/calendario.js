/* Agenda › Ver como › Calendário no protótipo leve (12/11, pedido da Maira via /discovery: fila pós-migração, item 3; «a fala dela
   cobre toda a fila, então o Calendário entra como está no estudo»).
   É o código do estudo estudos/calendario-agenda-2026-11-10/calendario.html (#1111-discovery-1 a -7, -33 a -44), com quatro trocas:
   1) a casca do estudo (trilho e topo) sai: o protótipo já tem a dele, e o «Ver como» é o do topo;
   2) os ids viram «agc-…» dentro de um contêiner próprio (window.AGENDA_CALENDARIO cria uma vez; o motor só o põe no lugar);
   3) o mês e o dia de hoje vêm de dados.json › HOJE (o estudo fixava novembro e o dia 11); a conta dos dias é a mesma;
   4) as notas «Abre a mesma aba…» viram as abas que já existem (#1111-discovery-4): Agendar e soltar na Semana = aba Agendar
      (MOTOR_AGENDAR, com técnico e dia), horário vago = aba Nova tarefa com o Agendamento preenchido, Roteirizar = AG-018,
      Atribuir a um técnico = aba Agendar das marcadas, ⋯ = as opções do ⋯ da lista Agenda › A planejar.
   Dados: telas/agenda-calendario.json (os do estudo). Organismos: componentes/*.js. */
(function () {
  var ROOT = null, API = null;
  window.AGENDA_CALENDARIO = function (J, api) {
    API = api;
    if (ROOT) return ROOT._agc;
    var IC = window.AGENDA_IC;
    function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
    ROOT = document.createElement('div'); ROOT.className = 'agc'; ROOT.setAttribute('data-agenda-modo', 'Calendário');
    ROOT.innerHTML =
      '<div class="ctl">' +
        /* 13/11 (Maira, #1113-discovery-31 item 6.2): o Período é o organismo do Mapa (componentes/o-que-ver.js (fim do arquivo)), um componente só */
        '<span class="agm-per-w" id="agc-per-w"></span>' +
        '<span class="esp"></span>' +
        /* 16/11 (Maira, #1116-discovery-91, item 1 = A): a zona do modo; no Mês a barra de técnicos fica nela, à esquerda do «O que ver».
           O seletor «Técnicos e equipes · Todos» do canto direito saiu: está dentro da barra (componentes/lista-tecnicos.js › BarraTecnicos) */
        '<span class="agc-zona" id="agc-zona"><span id="agc-b-mes"></span><span id="agc-b-oqv"></span></span>' +
      '</div>' +
      '<div class="palco"><div class="cal"><div class="cal-rol" id="agc-cal"></div><div class="leg" id="agc-leg"></div></div><aside class="gav" id="agc-gav"></aside><aside class="gav fechada" id="agc-gavdia" data-ds-candidato="Tarefas do dia"></aside></div>';
    function $(id) { return ROOT.querySelector('#agc-' + id); }
    function ativo() { return ROOT.isConnected; }

    /* ---------- dados de exemplo (os do estudo) ---------- */
    var ST = J.status, EQUIPES = J.equipes, PEND = J.aPlanejar, EST = J.estados, SIT = J.situacao, ICST = J.iconeDoStatus;
    var TECS = []; EQUIPES.forEach(function (e) { e.tecs.forEach(function (t) { TECS.push({ id: t[0], n: t[1], eq: e.id }); }); });
    J.semEquipe.forEach(function (t) { TECS.push({ id: t.id, n: t.n, eq: null }); });
    /* o mês e o dia de hoje: os do protótipo (dados.json › HOJE) */
    var Y = +api.hoje.slice(0, 4), MES = +api.hoje.slice(5, 7) - 1, HOJE = +api.hoje.slice(8, 10), NDIAS = new Date(Y, MES + 1, 0).getDate();
    var H0 = J.horas.de, H1 = J.horas.ate, AGORA = J.horas.agora;
    var NOMES_DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    function diaSem(d) { return new Date(Y, MES, d).getDay(); }
    /* 13/11 (volta da revisão, decisão da /discovery (b)): as setas andam em qualquer mês. S.dia é o dia contado a partir do mês de
       exemplo (pode ser < 1 ou > NDIAS); só o mês de exemplo tem tarefas, o resto mostra a grade vazia e o estado vazio do DS */
    function dt(d) { return new Date(Y, MES, d); }
    function noMes(d) { return d >= 1 && d <= NDIAS; }
    var TAREFAS = J.tarefasDeHoje.map(function (x) { return Object.assign({}, x, { dia: HOJE }); });
    function rnd(a, b) { var x = Math.sin(a * 97 + b * 13.7) * 10000; return x - Math.floor(x); }
    function diaGerado(tec, dia) {
      if (dia === HOJE) return null;
      if (!noMes(dia)) return [];
      var ds = diaSem(dia), k = TECS.findIndex(function (t) { return t.id === tec; });
      if (ds === 0) return [];
      var max = ds === 6 ? 2 : 6, n = Math.floor(rnd(k + 1, dia) * (max + 1));
      if (tec === 'julia' && dia % 3 === 0) n = 0;
      var lst = [], h = 8;
      for (var i = 0; i < n && h < 18; i++) {
        var d = [1, 1.5, 2, 2.5, 1][Math.floor(rnd(k + i, dia + 3) * 5)];
        var s = dia < HOJE ? (rnd(k, dia + i) < 0.08 ? 'Atrasada' : 'Finalizada') : 'Planejada';
        lst.push({ tec: tec, dia: dia, h: h, d: d, s: s, t: 'Tarefa', c: ['Hotel Vista da Lagoa', 'Clínica Vida Sul', 'Supermercado Ilha', 'Colégio Santa Inês', 'Padaria Bom Grão', 'Hospital São Lucas'][Math.floor(rnd(i, k + dia) * 6)] });
        h += d + (rnd(i + 2, dia) < 0.5 ? 0.5 : 1);
      }
      return lst;
    }
    var EXTRA = [], TIRA = {}, TIRAN = {}, EXCL = {}; /* 07/12: TIRA e TIRAN, a OS reagendada que sai do dia antigo (AGV_AO_MUDAR); 17/12: EXCL, a OS excluída pela página (SVC-1216-131) */
    /* 04/12 (varredura da Agenda, CAL-17; PM do Service): a OS de vários dias (campo «fim» = último dia) aparece em cada dia até o fim, na mesma hora, com
       «dia 2 de 3» junto do cliente; a OS sem hora (campo «semHora») mostra «Sem hora» no lugar da hora e vem primeiro na linha. Antes os dois campos não
       eram lidos: a de três dias só existia no 1º dia e a sem hora dizia «08:00». Alternativa não escolhida: barra contínua atravessando os dias. */
    function seguem(tec, dia) { return dia > HOJE ? TAREFAS.filter(function (x) { return !x.fora && x.tec === tec && x.fim && dia <= x.fim; }).map(function (x) { return Object.assign({}, x, { dia: dia, orig: x }); }) : []; }
    function hr(x) { return x.semHora ? 'Sem hora' : hm(x.h); }
    function cli(x) { var o = x.orig || x; return x.c + (o.fim ? ' · dia ' + (x.dia - o.dia + 1) + ' de ' + (o.fim - o.dia + 1) : ''); }
    function tarefasDe(tec, dia) {
      if (tec === '*') return [].concat.apply([], visiveis().map(function (t) { return tarefasDe(t.id, dia); })).sort(function (a, b) { return a.h - b.h; }); /* 12/11 (CMP-4): sem técnicos, a linha única soma as tarefas de todos */
      var base = dia === HOJE ? TAREFAS.filter(function (x) { return !x.fora && x.tec === tec; }) : diaGerado(tec, dia).concat(seguem(tec, dia));
      base = base.filter(function (x) { return !(x.n && TIRAN[x.n]) && !TIRA[tec + '|' + dia + '|' + x.h]; }); /* 07/12: a OS reagendada sai do dia antigo (AGV_AO_MUDAR, abaixo) */
      return base.concat(EXTRA.filter(function (x) { return !x.fora && x.tec === tec && x.dia === dia; })).filter(function (x) { return !EXCL[(x.tec || tec) + '|' + (x.dia != null ? x.dia : dia) + '|' + x.h + '|' + x.c]; }).sort(function (a, b) { return (b.semHora ? 1 : 0) - (a.semHora ? 1 : 0) || a.h - b.h; });
    }

    /* ---------- estado ---------- */
    var S = { modo: 'semana', dia: HOJE, /* 13/11 (su-02; #1110-discovery-1 item 1, calendario.feature): o Calendário abre na semana */  gav: true, apAberta: true, ver: {}, tecs: true, legenda: true, vagos: true, /* 16/11 (pedido 172734 item 2): horários vagos sempre ligados em Dia e Semana; saíram do O que ver */ fora: false, listaAberta: true, tecSel: null, hov: null };
    TECS.forEach(function (t) { S.ver[t.id] = true; });
    /* 13/11 (Maira, RG-hoje, #1113-discovery-47): na primeira vez o Calendário abre em Semana; depois, no período que ela deixou (Dia, Semana
       ou Mês). Só o período: a data volta sempre a hoje, como o Período do Mapa (#1113-discovery-17). Memória por usuário (componentes/lembra-tela.js) */
    var MEMC = window.LembraTela, MC = MEMC && MEMC.le('calendario');
    if (MC && /^(dia|semana|mes)$/.test(MC.modo)) S.modo = MC.modo;
    function hm(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function dd(d) { var x = dt(d); return p2(x.getDate()) + '/' + p2(x.getMonth() + 1); }
    function semanaDe(d) { var ds = diaSem(d), seg = d - (ds === 0 ? 6 : ds - 1), r = []; for (var i = 0; i < 7; i++) r.push(seg + i); return r; }
    function visiveis() { return BTEC ? BTEC.filtrados() : TECS.filter(function (t) { return S.ver[t.id]; }); } /* 16/11: escolhidos no «Todos», com a busca e os Filtros da barra de técnicos */
    function tecDe(id) { return TECS.find(function (t) { return t.id === id; }); }
    function eqNome(t) { var e = EQUIPES.find(function (x) { return x.id === t.eq; }); return e ? e.n : 'Sem equipe'; }

    /* ---------- coluna de técnicos (o mesmo organismo do Mapa) ---------- */
    function contaTecs() { TECS.forEach(function (t) { var hoje = TAREFAS.filter(function (x) { return !x.fora && x.tec === t.id; }); t.s = (SIT[t.id] || ['parado'])[0]; t.loc = (SIT[t.id] || [0, '10:30'])[1]; t.ts = hoje; t.f = hoje.filter(function (x) { return x.s === 'Finalizada'; }).length; }); }
    contaTecs();
    function fotoTec(t) {
      var e = EST[t.s], x = t.s === 'atend' ? t.ts.filter(function (y) { return /^(Em andamento|Atrasada)$/.test(y.s); })[0] : null;
      /* 16/12 (decisão do PM do Service SVC-1216-7; AGE-3-4: o Calendário segue o Mapa, que desde a SVC-1215-40 mostra o status do Colaborador): o ícone e a cor são
         sempre os do status do Colaborador («Em campo» quando executa); a OS que ele executa entra só na dica, depois do status. Era ~~em OS, o ícone e a cor do status da OS~~ */
      return { icone: e.icone, cor: e.cor, titulo: x ? e.texto + ' · ' + RC.titulo(x) : e.texto }; /* 20/11: título da OS com o Tipo (RC.titulo → window.tituloOS) */
    }
    var LT = { render: function () {} }; /* Maira 12/11 (#1112-desenho-5): a coluna de técnicos (lista-tecnicos.js) sai do Calendário; fica só no Mapa */
    function realce() {
      var h = S.hov, cal = $('cal');
      cal.classList.toggle('realce', !!h);
      [].forEach.call(cal.querySelectorAll('[data-row-tec]'), function (r) { var t = tecDe(r.getAttribute('data-row-tec')); r.classList.toggle('hl', !!h && ((h.tipo === 'tec' && t.id === h.id) || (h.tipo === 'eq' && (t.eq || window.SeletorTecnicos.SEM_EQUIPE) === h.id))); });
    }

    /* ---------- resumo ao passar o mouse na tarefa (organismo comum com o Mapa) ---------- */
    var TK = [], RT = ResumoTarefa();
    /* MIG-AGENDA-021 (Desenho W, 05/12): o texto do bloco depois da hora segue a escolha da pessoa em Visualização › «No Calendário»
       (MOTOR_EXT.blocoAgenda; padrão: cliente). Hora e técnico ficam sempre (o técnico é a linha). Serviço e tipo = o título da OS; Endereço e
       Status vêm do mesmo resumo do passar o mouse (RC.linhas); Prioridade, da OS na base */
    function blocoPref() { var f = window.MOTOR_EXT && window.MOTOR_EXT.blocoAgenda; return f ? f().cal : { cli: true }; }
    function bloco(x) { var P = blocoPref(), L = null, de = function (rot) { if (!L) L = RC.linhas(x, { cor: ST[x.s], codigo: '', quando: '', responsavel: '' }); var r = L.filter(function (l) { return l && l[0] === rot; })[0]; return r && r[1] && r[1] !== '—' ? r[1] : ''; },
        bt = ((api.base || {}).tabelas || {}).tarefas || [], pr = function () { var b = x.n ? bt.filter(function (y) { return y.n === x.n; })[0] : null; return b && b.prio ? 'Prioridade ' + String(b.prio).toLowerCase() : ''; };
      return [P.cli ? cli(x) : '', P.serv ? [x.t, de('Tipo')].filter(Boolean).join(', ') : '', P.end ? de('Endereço') : '', P.prio ? pr() : '', P.st ? x.s : ''].filter(Boolean).join(' · '); }
    window.addEventListener('agenda-bloco', function () { if (ativo()) render(); });
    function tk(x, tec) { TK.push({ x: x, tec: tec }); return ' data-tk="' + (TK.length - 1) + '" tabindex="0" role="button"' + (endInc(x) ? ' data-end-inc=""' : '') + (arrasta(x) ? ' draggable="true" data-arr-os=""' : ''); } /* 04/12 (CAL-28): a OS recebe foco; Enter abre a página */
    /* 18/12 (SVC-1216-643; calendario.feature «Arrastar o bloco de uma OS já agendada», AGE-3-1 de 04/12; paridade: no Auvo 1 arrastar reagenda e, na linha de outro
       colaborador, transfere, Auvo_Suite 49f007b1b1 Scripts/Pages/planejamento/calendariotimeline.js:327-328 e :1770-1786; item 12 do estudo da Maira de 18/12): o bloco
       da OS Planejada ou Atrasada arrasta; o da Em andamento, Em pausa e Finalizada, não. A continuação de uma OS de vários dias (x.orig) não arrasta: o bloco
       que muda a OS é o do 1º dia */
    function arrasta(x) { return !!x && !x.orig && (x.s === 'Planejada' || x.s === 'Atrasada'); }
    /* 27/11 END-INC-CAL (Maira, #1127-discovery-19 (3) corrigido por #1127-discovery-24 (1); hoje.feature e card-modelo.feature, #1127-gherkin-4):
       OS a planejar ou Planejada com endereço inconsistente, de baixa confiança, incompleto ou com qualquer problema fica crítica, com a tag vermelha
       «Endereço inconsistente»; só nesses dois status. Lê o MESMO dado da Agenda › Hoje (dados.json › areas.Agenda.cards: etiquetas ou ag.alertas
       do card g<número>); a A planejar lê as etiquetas do item (agenda-mapa.json › dados.aPlanejar). Nada inventado: sem a tag no dado, nada muda. */
    var END_INC = 'Endereço inconsistente';
    function cardDe(n) { var cs = (((api.base || {}).areas || {}).Agenda || {}).cards || []; return n ? cs.filter(function (c) { return c.id === 'g' + n; })[0] || null : null; }
    function temEndInc(c) { return !!c && ((c.etiquetas || []).concat((c.ag || {}).alertas || [])).indexOf(END_INC) >= 0; }
    function endInc(x) { return !!x && (x.s === 'Planejada' || x.s === 'A planejar') && temEndInc(cardDe(x.n)); }
    function origem(x) { return x.o || (/PMOC/.test(x.t) ? 'PMOC' : 'Avulsa'); }
    /* CA-1 e CA-2 (#1114-discovery-7 e -18): os campos do mouse over saem do componente único componentes/resumo-tarefa-campos.js,
       o mesmo do Mapa (a regra é a de lá); aqui fica só o código das tarefas sem número da base */
    var RC = ResumoTarefaCampos(api.base, J);
    function codigo(r, k) { var x = r.x.orig || r.x, i;
      if (x.novo) return x.n || 48000 + EXTRA.indexOf(x); /* 07/12 (refino 2, defeito 3): a OS da sessão que tem número mostra o número dela */
      if (x.dia === HOJE) return 40000 + HOJE * 100 + 60 + (x.ci != null ? x.ci : TAREFAS.indexOf(x)); /* ci: posição fixa (CA-3 tirou duas de hoje) */
      i = TECS.findIndex(function (t) { return t.id === x.tec; }); return 40000 + x.dia * 100 + i * 6 + (diaGerado(x.tec, x.dia) || []).findIndex(function (y) { return y.h === x.h; }); }
    function linhasResumo(k) { var r = TK[k], x = r.x, t = tecDe(r.tec); return RC.linhas(x, { cor: ST[x.s], codigo: codigo(r), quando: x.dia === HOJE ? 'Hoje' : dd(x.dia), responsavel: t ? t.n : '—', tecId: x.tec }); }
    /* 16/11 (Maira, pedido 172734 item 6, #1116-discovery-60: «No calendário mês, ao passar o mouse, em cima dos itens agrupados o mouse
       oever deve mostrar todos.»): no «+N mais» do Mês, a dica (o mesmo organismo) lista as N OS agrupadas, pela hora: hora, cliente e
       técnico, na cor do status; no topo, o dia e quantas são (e quantas atrasadas, como o botão) */
    function linhasMais(d) {
      var l = doDiaMes(d).slice(3), atr = l.filter(function (r) { return r.x.s === 'Atrasada'; }).length;
      return [[dd(d), l.length + ' OS agrupadas' + (atr ? ' · ' + atr + ' atrasada' + (atr > 1 ? 's' : '') : '')], '—'].concat(l.map(function (r) { return [hr(r.x), cli(r.x) + ' · ' + r.nome, ST[r.x.s]]; }));
    }
    document.addEventListener('mousemove', function (e) { if (!ativo() || ESTICA) return; var g = e.target.closest && e.target.closest('#agc-cal [data-tk]'); if (g) { RT.mostra('tk' + g.getAttribute('data-tk') + S.modo, linhasResumo(+g.getAttribute('data-tk')), e); return; }
      var m = e.target.closest && e.target.closest('#agc-cal .mais[data-dia]'); if (m) { RT.mostra('mais' + m.getAttribute('data-dia'), linhasMais(+m.getAttribute('data-dia')), e); return; }
      RT.esconde(); });
    /* 21/12 (SVC-1221-41, DUV-AGE-63; mapa.feature «Campos do resumo da OS no mouse»): o resumo abre também com o foco do teclado no bloco da OS (Tab), no canto de baixo dele, e fecha quando o foco sai */
    document.addEventListener('focusin', function (e) { if (!ativo()) return; var g = e.target.closest && e.target.closest('#agc-cal [data-tk]'); if (!g) { RT.esconde(); return; } var r = g.getBoundingClientRect(); RT.mostra('tk' + g.getAttribute('data-tk') + S.modo, linhasResumo(+g.getAttribute('data-tk')), { clientX: r.left, clientY: r.bottom }); });
    document.addEventListener('focusout', function (e) { if (ativo() && e.target.closest && e.target.closest('#agc-cal [data-tk]')) RT.esconde(); });

    function rotPer() {
      if (S.modo === 'dia') return (S.dia === HOJE ? 'Hoje, ' : NOMES_DIA[diaSem(S.dia)] + ', ') + dd(S.dia);
      if (S.modo === 'semana') { var w = semanaDe(S.dia); return dd(w[0]) + ' a ' + dd(w[6]); } /* a semana do período é segunda a domingo (#1113-desenho-revisao-29); a grade segue sem o domingo, só na tela */
      var xm = dt(S.dia); return MESES[xm.getMonth()] + ' de ' + xm.getFullYear(); }
    /* 19/11 (pedido 123235, regra de hoje: componente mudado = todas as instâncias): o intervalo abre o calendário (calendario) e «Hoje» marca quando o período inclui hoje */
    var PER = Periodo($('per-w'), { idRotulo: 'agc-per', idModo: 'agc-modo', modo: function () { return S.modo; }, rotulo: rotPer,
      calendario: true, hoje: function () { if (S.modo === 'dia') return S.dia === HOJE; if (S.modo === 'semana') { var w = semanaDe(S.dia); return w[0] <= HOJE && w[6] >= HOJE; } var a = dt(S.dia), h = dt(HOJE); return a.getMonth() === h.getMonth() && a.getFullYear() === h.getFullYear(); },
      aoModo: function (m) { S.modo = m; if (MEMC) MEMC.grava('calendario', { v: 1, modo: m }); if (!poePer()) render(); }, aoHoje: function () { S.modo = 'dia'; S.dia = HOJE; if (MEMC) MEMC.grava('calendario', { v: 1, modo: 'dia' }); if (!poePer()) render(); }, /* 07/12 (decisão do PM do Service, hoje.feature «Calendário do período na Agenda: um clique escolhe»): «Hoje» leva ao dia de hoje na unidade Dia, venha de onde vier; antes mantinha a unidade (em Semana, a semana de hoje). Dia, Semana e Mês (aoModo) só trocam a unidade, a partir de S.dia, a data em vista */
      aoNav: function (s) { if (S.modo === 'dia') S.dia += s; if (S.modo === 'semana') S.dia += 7 * s; if (S.modo === 'mes') { var xm = dt(S.dia); S.dia = Math.round((new Date(xm.getFullYear(), xm.getMonth() + s, 1) - dt(1)) / 864e5) + 1; } if (!poePer()) render(); } });
    /* lote 3 (#1113-discovery-60): na Agenda › Hoje o período é UM só nos três modos (api.periodo, do motor, que já aplica o RG-hoje acima
       ao abrir a tela no Calendário); fora dela, o do Calendário. S.dia é o dia do mês de hoje (pode passar do mês) */
    function isoDe(d) { var x = dt(d); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); }
    function lePer() { var P = api.periodo && api.periodo.le(); if (P) { S.modo = P.modo; S.dia = Math.round((new Date(+P.ref.slice(0, 4), +P.ref.slice(5, 7) - 1, +P.ref.slice(8, 10)) - dt(0)) / 864e5); } }
    function poePer() { return !!(api.periodo && api.periodo.poe(S.modo, isoDe(S.dia))); }

    function render() {
      if (!ativo()) return;
      var FOCO = BTEC.el.contains(document.activeElement) ? document.activeElement : null; /* a busca da barra segue com o foco depois de redesenhar a grade */
      lePer();
      /* 17/12 (Decisão do PM do Service, SVC-1216-130; Melhoria do 2.0, design; calendario.feature «Calendário em janela de notebook»): abaixo de 1500 px de
         largura a Semana abre com a A planejar recolhida (a um clique pelo «‹» da coluna), para o dia ter ~110 px e o cliente não cortar; a coluna «Técnico»
         segue com 216 px (#1116-discovery-91). Vale ao ENTRAR na Semana; saindo para Dia ou Mês, a coluna volta aberta se foi esta regra que a recolheu;
         o que a pessoa escolher (o «‹ ›» ou o «O que ver») fica, até ela entrar de novo na Semana */
      if (S.modo !== S.modoAnt) { if (S.modo === 'semana' && window.innerWidth < 1500) { if (S.apAberta) { S.apAberta = false; S.apAuto = true; } } else if (S.apAuto) { S.apAberta = true; S.apAuto = false; } S.modoAnt = S.modo; }
      PER.render();
      ROOT.classList.toggle('agc-tenc', !S.tecs && S.modo !== 'mes'); BTEC.render(); OQV.render(); /* a escolha de técnicos só aparece com os técnicos à vista (Maira 12/11, item 6) */ LT.render(); RT.esconde(); $('leg').hidden = !S.legenda;
      var dc = S.modo === 'mes' && S.diaCol != null; /* 27/11 CAL-MAIS: com a coluna do dia aberta, ela fica no lugar da A planejar */
      $('gav').classList.toggle('fechada', !S.gav || dc); $('gavdia').classList.toggle('fechada', !dc);
      TK = [];
      if (S.modo !== 'mes') S.diaCol = null; /* 04/12 (CAL-20): sair do Mês fecha a coluna «OS de <dia>»; antes, voltar ao Mês reabria a coluna antiga */
      if (S.modo === 'dia') dia();
      if (S.modo === 'semana') semana();
      if (S.modo === 'mes') mes();
      poeBarra(FOCO);
      /* período sem tarefas (fora do mês de exemplo, ou sem ninguém escolhido): a grade fica e o estado vazio do DS aparece acima dela */
      var xm = dt(S.dia), dias = S.modo === 'dia' ? [S.dia] : S.modo === 'semana' ? semanaDe(S.dia) : (function () { var d1 = Math.round((new Date(xm.getFullYear(), xm.getMonth(), 1) - dt(1)) / 864e5) + 1, r = []; for (var k = 0; k < new Date(xm.getFullYear(), xm.getMonth() + 1, 0).getDate(); k++) r.push(d1 + k); return r; })();
      /* 04/12 (CAL-23): um aviso só. Sem técnico na grade, fala a grade («Nenhum item.», regra das frases de lista vazia); «Sem OS neste período.» só com técnico à vista */
      if (visiveis().length && !dias.some(function (d) { return visiveis().some(function (t) { return tarefasDe(t.id, d).length; }); })) $('cal').insertAdjacentHTML('afterbegin', '<p class="mt-vazio agc-vazio" role="status">Sem tarefas neste período.</p>');
      gaveta(); gavetaDia(); realce();
    }
    /* 12/11 (Maira, CMP-4, #1112-discovery-31): «Técnicos» no O que ver liga e desliga as linhas por técnico no Dia e na Semana; desligado,
       a grade é a mesma (mesmas colunas de hora e de dia), com uma linha só, «Todos os técnicos», somando as tarefas */
    var TODOS = { id: '*', n: 'Todos os técnicos' };
    function porEquipe(fn) {
      /* 16/11 (leitura da /discovery por analogia, #1116-discovery-91): «Técnicos» desligado não junta mais tudo numa linha «Todos os técnicos»:
         a coluna encolhe (só os ícones) e as linhas por técnico ficam */
      var h = '';
      /* 16/11 (#1116-discovery-91): grupos, ordem e filtro da barra de técnicos, as mesmas regras da coluna de técnicos do Mapa */
      BTEC.grupos(visiveis()).forEach(function (g) {
        if (!g.tecs.length) return;
        if (g.n) h += '<div class="eqp">' + g.n + '</div>';
        g.tecs.forEach(function (t) { h += fn(t); });
      });
      return h || '<div class="dica" role="status">' + (TECS.some(function (t) { return S.ver[t.id]; }) ? 'Nenhum item com essa busca ou filtro.' : 'Nenhum item.') + '</div>'; /* 04/12 (CAL-23): as frases da regra (regras-gerais › Frases de lista vazia; a coluna A planejar já usa as duas) */
    }
    /* 04/12 (varredura da Agenda, CAL-18 e CAL-16; regra «Situação do técnico na linha da grade», #1116-discovery-41 e -48): com hoje no período, o ícone do
       técnico é a situação dele agora (a mesma conta do Mapa: o status do Colaborador, também em OS, SVC-1216-7), com a hora da última localização na
       dica. Com a coluna encolhida, o ícone dá lugar às iniciais (antes eram 10 ícones iguais, sem nome). Alternativa não escolhida: 2ª linha de texto
       «Em campo · 10:37» (não cabe na coluna «Técnico» em 1366x768 sem cortar). */
    function temHoje() { if (S.modo === 'dia') return S.dia === HOJE; if (S.modo === 'semana') { var w = semanaDe(S.dia); return w[0] <= HOJE && w[6] >= HOJE; } return false; }
    function ini2(nm) { var p = String(nm).split(' '); return (p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }
    function iniciais(nm) { var b = ini2(nm); return TECS.some(function (o) { return o.n !== nm && ini2(o.n) === b; }) ? String(nm).slice(0, 2) : b; } /* iniciais iguais (João Pereira e Júlia Prado): as duas primeiras letras do nome, «Jo» e «Jú» */
    function quem(t, lst) {
      var q = lst.length ? lst.length + (lst.length === 1 ? ' tarefa' : ' tarefas') : 'livre', ft = t.id !== '*' && temHoje() ? fotoTec(t) : null, sit = ft ? ft.titulo + (t.loc ? ' · última localização ' + t.loc : '') : '';
      var foto = !S.tecs && t.id !== '*' ? '<span class="foto ini"' + (ft ? ' style="color:' + ft.cor + '"' : '') + '>' + iniciais(t.n) + '</span>'
        : '<span class="foto"' + (ft ? ' style="color:' + ft.cor + '" title="' + sit + '" role="img" aria-label="' + sit + '"' : '') + '>' + ic(ft ? ft.icone : t.id === '*' ? 'Users' : 'User', 16) + '</span>';
      return '<div class="quem"' + (S.tecs ? '' : ' data-agc-texp title="' + t.n + ' · ' + q + (sit ? ' · ' + sit : '') + '. Clique para expandir a coluna"') + '>' + foto + '<div style="min-width:0"><div class="n">' + t.n + '</div><div class="q' + (lst.length ? '' : ' livre') + '">' + q + '</div>' +
        (ft && t.loc ? '<div class="q">Localização às ' + t.loc + '</div>' : '') + '</div></div>';
    }
    /* 06/12 (divergência 4; calendario.feature «Situação do técnico na linha da grade», AGE-3-4 opção A: «a hora da última localização aparece sempre»):
       com hoje no período, a hora da última localização fica à vista na linha, numa linha própria com a frase do Mapa («Localização às hh:mm»,
       agenda/mapa.js › locTexto), na mesma letra da contagem; antes só aparecia na dica do ícone */
    /* 16/11 (Maira, pedido 172734 item 3: «No calendário do dia, priorize mostrar turno, e horas dentro dos turnos.»; opção A, #1116-discovery-72:
       «faixa de turno no alto, horas dentro, e as horas fora de turno recolhidas numa coluna estreita que abre no clique.»). É o código do
       estudo estudos/agenda-decisoes-2026-11-16 (turnos A): a grade do Dia é cortada em trechos pelos TURNOS do dado (Manhã 08–12, Tarde
       13–18); cada hora de turno tem a largura de uma hora, e cada trecho fora de turno (07–08, 12–13, 18–19) fica estreito (0,4 h) e
       hachurado até ela clicar no «⋯» do cabeçalho, que o abre na largura real (e «Recolher fora de turno» volta). Nada some: a OS que
       atravessa o almoço (ex.: Rafael 08–13) passa inteira pelo trecho recolhido. A posição e o arrasto usam a mesma conta (pos/horaDe) */
    var TURNOS = [['Manhã', 8, 12], ['Tarde', 13, 18]], LARG_FORA = 0.4;
    var SEG = (function () { var r = [], a = H0; TURNOS.forEach(function (t) { if (t[1] > a) r.push([a, t[1], null]); r.push([t[1], t[2], t[0]]); a = t[2]; }); if (H1 > a) r.push([a, H1, null]); return r; })();
    function wSeg(s) { return s[2] || S.fora ? s[1] - s[0] : LARG_FORA; }
    function totSeg() { return SEG.reduce(function (a, s) { return a + wSeg(s); }, 0); }
    function pos(h) { var a = 0; for (var i = 0; i < SEG.length; i++) { var s = SEG[i]; if (h >= s[1]) { a += wSeg(s); continue; } if (h > s[0]) a += wSeg(s) * (h - s[0]) / (s[1] - s[0]); break; } return a / totSeg() * 100; }
    function horaDe(fr) { var x = Math.max(0, Math.min(1, fr)) * totSeg(), a = 0; for (var i = 0; i < SEG.length; i++) { var s = SEG[i], w = wSeg(s); if (x <= a + w || i === SEG.length - 1) return s[0] + (w ? (x - a) / w : 0) * (s[1] - s[0]); a += w; } return H1; }
    function foraDeTurno(h) { return SEG.some(function (s) { return !s[2] && h >= s[0] && h < s[1]; }); }
    function pct(h) { return pos(h) + '%'; }
    function larg(h, d) { return (pos(h + d) - pos(h)) + '%'; }
    function legStatus(extra) { $('leg').innerHTML = Object.keys(ST).map(function (k) { return '<span><i style="background:' + ST[k] + '"></i>' + k + '</span>'; }).join('') + extra; }
    function livreEm(lst, ini, fim) { return !lst.some(function (x) { return x.h < fim && x.h + x.d > ini; }); }
    /* O domingo aparece na Semana, mas não oferece vago: os dias de trabalho devem vir da configuração da Agenda (pergunta registrada).
       06/12 (divergência 1; calendario.feature «Horários vagos sempre à vista» e «Arrastar e Agendar», REV2-l-15 e REV3-g2-17): o horário que já passou
       volta a ser vago, por qualquer caminho («+ hora», soltar no Dia, na Semana e no Mês); quem avisa que a OS nasce atrasada é a aba Agendar. Substitui
       o 04/12 CAL-11 («horário que já passou não é vago»), que a junção das telas de 06/12 deixou fora da regra */
    function semVaga(d) { return diaSem(d) === 0; }
    /* 18/12 (SVC-1216-642; calendario.feature «O que fica fora da jornada aparece riscado»; paridade: Auvo_Suite 49f007b1b1 Scripts/Pages/planejamento/
       agendaHorariosLivres.js:143-160, o fundo «fora da jornada» riscado de cada colaborador no Dia e «Sem jornada» no dia sem jornada, e agendaSemanaDespacho.js:180
       e :194-195, a célula «Sem jornada» da Semana; vindo de maira-1212 55dff5374, MIG-AGENDA-009): o que fica fora da jornada vem riscado no Dia, na Semana e no
       Mês. A jornada é a mesma que decide o horário vago (semVaga e os TURNOS): o dia sem jornada fica riscado inteiro, com «Sem jornada» no Dia; no Dia, as horas
       antes do 1º turno e depois do último ficam riscadas também abertas. Só mostra: nada muda no clique nem no soltar. A Maira riscava também o sábado à tarde;
       aqui o sábado à tarde tem horário vago (SVC-1211-VAGOS), e riscar o que oferece vago seria dizer duas coisas */
    function fj(d) { return semVaga(d); }
    function fjAttr(d, rot) { return fj(d) ? ' data-fora-jornada="" title="' + rot + '"' : ''; }
    /* 06/12 (divergência 2; calendario.feature «Horários vagos sempre à vista», REV3-g1-11): com «Ver técnicos» desligado (a coluna encolhida, S.tecs),
       horário vago é o que não tem OS de nenhum dos técnicos à vista, e ele não escolhe técnico: o «+ hora» abre a Nova OS sem técnico e soltar abre a aba
       Agendar com o dia e a hora, sem técnico. As linhas continuam as mesmas (cenário «Ver técnicos liga e desliga… sem mudar o layout»): o vago comum
       aparece em cada linha, no mesmo lugar */
    function livreVago(tec, d, ini, fim) { return S.tecs ? livreEm(semEla(tarefasDe(tec, d)), ini, fim) : visiveis().every(function (t) { return livreEm(semEla(tarefasDe(t.id, d)), ini, fim); }); } /* 18/12 (SVC-1216-643): semEla, a OS que se arrasta não ocupa o próprio lugar */
    function tecVago(tec) { return S.tecs ? tec : '*'; }
    function vagoTurno(tec, tu, d) { for (var h = TURNOS[tu][1]; h + 1 <= TURNOS[tu][2]; h += 0.5) if (!semVaga(d) && livreVago(tec, d, h, h + 1)) return h; return null; }
    function botaoVago(tec, dia, h, rot, estilo) { return '<button type="button" class="vg' + (estilo ? ' vgh' : '') + '" data-vago="' + tec + '|' + dia + '|' + h + '"' + (estilo ? ' style="' + estilo + '"' : '') + ' title="Horário vago: ' + dd(dia) + ', ' + hm(h) + '. Clique para criar uma tarefa">+ ' + rot + '</button>'; }

    /* ---------- Dia: técnicos em linhas, horas em colunas ---------- */
    function dia() {
      var cab = '<div class="ln cab"><div class="quem agc-ht">Técnico</div><div class="trilho">' + faixaTurnos(true);
      for (var h = H0; h < H1; h++) if (S.fora || !foraDeTurno(h)) cab += '<div class="hora" style="left:' + pct(h) + '"><span>' + hm(h) + '</span></div>';
      if (S.fora) cab += '<button type="button" class="tr-rec" data-fora="0">Recolher fora de turno</button>';
      cab += '</div></div>';
      $('cal').innerHTML = '<div>' + cab + porEquipe(function (t) {
        var lst = tarefasDe(t.id, S.dia), faixas = [];
        lst.forEach(function (x) { var f = 0; x._d = x.semHora ? Math.max(x.d, 2) : x.d; /* 04/12 (CAL-17): a OS sem hora não tem largura de horário; ocupa 2 h de grade para caber «Sem hora» e o cliente */ while (faixas[f] > x.h) f++; faixas[f] = x.h + x._d; x._f = f; });
        var nf = Math.max(1, faixas.length), alt = nf * 36 + 10 + (S.vagos ? 32 : 0), g = '';
        g += faixaTurnos(false) + (fj(S.dia) ? '<div class="tr-sj" data-fora-jornada="" aria-hidden="true"><span>Sem jornada</span></div>' : ''); /* 18/12 (SVC-1216-642) */
        for (var h = H0; h < H1; h++) if (S.fora || !foraDeTurno(h)) g += '<div class="hora" style="left:' + pct(h) + '"></div>';
        if (S.dia === HOJE) g += '<div class="agora" style="left:' + pct(AGORA) + '"></div>';
        lst.forEach(function (x) {
          g += '<div class="bl' + (x.novo ? ' novo' : '') + '"' + tk(x, t.id) + ' style="--c:' + ST[x.s] + ';left:calc(' + pct(x.h) + ' + 2px);width:calc(' + larg(x.h, x._d) + ' - 4px);top:' + (6 + x._f * 36) + 'px"><b>' + hr(x) + '</b><span>' + bloco(x) + '</span>' + (arrasta(x) && !x.semHora && !x.fim ? '<span data-alca="" title="Esticar ou encolher para mudar a duração" style="position:absolute;z-index:2;top:0;right:0;bottom:0;width:8px;cursor:ew-resize;border-radius:0 6px 6px 0"></span>' : '') + '</div>';
        });
        if (S.vagos && t.id !== '*') for (var hv = 8; hv < 18; hv++) if (hv !== 12 && !semVaga(S.dia) && livreVago(t.id, S.dia, hv, hv + 1)) g += botaoVago(tecVago(t.id), S.dia, hv, hm(hv), 'left:calc(' + pct(hv) + ' + 2px);width:calc(' + larg(hv, 1) + ' - 4px);top:' + (6 + nf * 36) + 'px'); /* 04/12 (CAL-09): a largura é a da hora (antes 1/12 da grade, 40 px em 1366: «+ 13:00» quebrava em duas linhas) */
        return '<div class="ln' + (S.tecSel === t.id ? ' sel' : '') + '" data-row-tec="' + t.id + '">' + quem(t, lst) + '<div class="trilho" data-tec="' + t.id + '" style="height:' + alt + 'px">' + g + '</div></div>';
      }) + '</div>';
      legStatus(''); /* 04/12 (CAL-19): a legenda fica só com os status, numa linha (65 px em 3 linhas a 1366 antes); a instrução já está na dica de cada «+ hora» e de cada dia */
    }

    /* turnos do Dia (opção A): no cabeçalho, a faixa de cada turno (nome e horas) e o «⋯» de cada trecho fora de turno recolhido;
       nas linhas, o início de cada turno e o trecho recolhido hachurado. Aberto, o fora de turno vira horas comuns */
    function faixaTurnos(ehCab) {
      return SEG.map(function (s) {
        var l = pct(s[0]), w = larg(s[0], s[1] - s[0]);
        if (s[2]) return ehCab ? '<div class="tr-turno" style="left:' + l + ';width:' + w + '">' + s[2] + ' <small>' + p2(s[0]) + 'h–' + p2(s[1]) + 'h</small></div>' : '<div class="tr-ini" style="left:' + l + '"></div>';
        if (S.fora) return !ehCab && (s[1] <= TURNOS[0][1] || s[0] >= TURNOS[TURNOS.length - 1][2]) ? '<div class="tr-fora tr-fj" data-fora-jornada="" style="left:' + l + ';width:' + w + '"></div>' : ''; /* 18/12 (SVC-1216-642): aberto, o antes do 1º turno e o depois do último seguem riscados (fora da jornada); o intervalo aberto fica liso */
        return ehCab ? '<button type="button" class="tr-fora" data-fora="1" style="left:' + l + ';width:' + w + '" title="Fora de turno: ' + s[0] + 'h–' + s[1] + 'h. Clique para mostrar as horas">⋯</button>' : '<div class="tr-fora" style="left:' + l + ';width:' + w + '"></div>';
      }).join('');
    }

    /* ---------- Semana: grade técnico × dia (Seg a Dom), manhã e tarde ---------- */
    /* 04/12 (varredura da Agenda, CAL-05; decisão 4 do PM do Service: «semana de segunda a domingo em todo lugar»): a grade mostra os 7 dias do rótulo
       («05/10 a 11/10»). Antes ia até sábado e a OS de domingo não tinha onde aparecer. O domingo sem OS fica com meia largura. */
    function semana() {
      var w = semanaDe(S.dia), domCheio = visiveis().some(function (t) { return tarefasDe(t.id, w[6]).length; });
      var cab = '<div class="sg2-h sg2-ht">Técnico</div>' + w.map(function (d) { return '<div class="sg2-h' + (d === HOJE ? ' hj' : '') + '" data-dia="' + d + '" title="Abrir ' + dd(d) + '">' + NOMES_DIA[diaSem(d)] + ' <b>' + dt(d).getDate() + '</b></div>'; }).join(''); /* 18/12 (onda da Agenda, SVC-1216-403): «Seg 5», como o Mês («Seg»); era «SEG 5» */
      $('cal').innerHTML = '<div class="sg2" style="grid-template-columns:var(--agc-col-tec) repeat(6,minmax(0,1fr)) minmax(0,' + (domCheio ? '1fr' : '.5fr') + ')">' + cab + porEquipe(function (t) {
        /* 13/11 (Maira, #1113-discovery-31 item 6.1): a lista da equipe é a mesma do Dia (foto, nome, tarefas do período) */
        var daSemana = [].concat.apply([], w.map(function (d) { return tarefasDe(t.id, d); }));
        var h = '<div class="sg2-n' + (S.tecSel === t.id ? ' sel' : '') + '" data-row-tec="' + t.id + '">' + quem(t, daSemana) + '</div>';
        TURNOS.forEach(function (tu, i) {
          w.forEach(function (d) {
            var lst = tarefasDe(t.id, d), noTurno = lst.filter(function (x) { return i === 0 ? x.h < 12 : x.h >= 12; }), v = S.vagos && t.id !== '*' ? vagoTurno(t.id, i, d) : null;
            h += '<div class="sg2-c' + (i ? ' tarde' : '') + (d === HOJE ? ' hj' : '') + (fj(d) ? ' fj' : '') + '" data-row-tec="' + t.id + '" data-dd="' + d + '" data-tec="' + t.id + '"' + fjAttr(d, 'Fora da jornada') + ' aria-label="' + tu[0] + (fj(d) ? ', fora da jornada' : '') + '">' + /* 18/12 (SVC-1216-642) */
              noTurno.map(function (x) { return '<div class="tk"' + tk(x, t.id) + ' style="--c:' + ST[x.s] + '"><b>' + hr(x) + '</b>' + (bloco(x) ? '<span><i class="sep">· </i>' + bloco(x) + '</span>' : '') + '</div>'; }).join('') +
              (v !== null ? botaoVago(tecVago(t.id), d, v, tu[0]) : '') + '</div>';
          });
        });
        return h;
      }) + '</div>';
      legStatus('');
    }

    /* ---------- Mês: o calendário comum, com as tarefas dos técnicos escolhidos ---------- */
    function doDia(d) {
      var l = []; visiveis().forEach(function (t) { tarefasDe(t.id, d).forEach(function (x) { l.push({ x: x, tec: t.id, nome: t.n.split(' ')[0] }); }); });
      return l.sort(function (a, b) { return (b.x.semHora ? 1 : 0) - (a.x.semHora ? 1 : 0) || a.x.h - b.x.h; });
    }
    /* cal-19b (Maira, #1202-maestro-w-19, literal «Atrasada primeiro»): só na célula do Mês (e na dica do «+N mais» dela, que é o resto
       da mesma lista), as OS atrasadas vêm primeiro; depois, pela hora. A coluna do dia e as outras vistas seguem só pela hora */
    function doDiaMes(d) { var l = doDia(d); return l.filter(function (r) { return r.x.s === 'Atrasada'; }).concat(l.filter(function (r) { return r.x.s !== 'Atrasada'; })); }
    function linha(r) { var x = r.x; return '<div class="ln-t"' + tk(x, r.tec) + ' style="--c:' + ST[x.s] + '"><b>' + hr(x) + '</b><span>' + bloco(x) + '</span><i>' + r.nome + '</i></div>'; }
    function mes() {
      var h = '<div class="mg">' + ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(function (n) { return '<div class="mg-h">' + n + '</div>'; }).join('');
      var xm = dt(S.dia), y = xm.getFullYear(), m = xm.getMonth(), nd = new Date(y, m + 1, 0).getDate(), d1 = Math.round((new Date(y, m, 1) - dt(1)) / 864e5) + 1;
      var antes = (diaSem(d1) + 6) % 7;
      for (var i = 0; i < antes; i++) h += '<div class="mg-c fora"><div class="mg-n"><b>' + dd(d1 - antes + i) + '</b></div></div>'; /* a 1ª semana mostra os dias do mês anterior, apagados */
      for (var k = 0; k < nd; k++) {
        var d = d1 + k, l = doDiaMes(d), max = 3, atr = l.slice(max).filter(function (r) { return r.x.s === 'Atrasada'; }).length; /* 04/12 (CAL-10): com as atrasadas na frente, o «+N mais» conta só as atrasadas que ele guarda (antes contava as do dia todo: «+35 mais · 4 atrasadas» com 3 delas à vista) */
        h += '<div class="mg-c' + (d === HOJE ? ' hoje' : '') + (fj(d) ? ' fj' : '') + '" data-dc="' + d + '"' + fjAttr(d, 'Fora da jornada') + '><div class="mg-n" data-dia="' + d + '" title="Abrir ' + dd(d) + '"><b>' + (k + 1) + '</b>' + (l.length ? '<span class="cont">' + l.length + ' tarefas</span>' : '') + '</div>' +
          l.slice(0, max).map(linha).join('') + (l.length > max ? '<button type="button" class="mais" data-dia="' + d + '">+' + (l.length - max) + ' mais' + (atr ? ' · ' + atr + ' atrasada' + (atr > 1 ? 's' : '') : '') + '</button>' : '') + '</div>';
      }
      var depois = (7 - (antes + nd) % 7) % 7;
      for (var j = 0; j < depois; j++) h += '<div class="mg-c fora"><div class="mg-n"><b>' + dd(d1 + nd + j) + '</b></div></div>';
      $('cal').innerHTML = h + '</div>';
      legStatus('');
    }

    /* ---------- 27/11 CAL-MAIS: as tarefas de um dia do Mês na coluna lateral ----------
       Pedido 183458 (Maira, literal: «Ao clicar em ver mais itens de um dia no calendário no modo mês em vez de jogar o usuário para o dia. Abra as
       terefas daquele dia na aba lateral dentro de um componente como esse , adaptado para listar tarefas e filtrar tarefas, porem seguindo o padrão
       desse componente.»). O «+N mais» do Mês abre a coluna «Tarefas de <dia>» com o MESMO organismo da A planejar (APlanejar, parametrizado:
       busca, filtros, agrupar, ordenar, ⋯), no lugar dela; o ✕ volta para a A planejar; outro «+N mais» troca o dia; o Mês não vira Dia.
       Item: ícone e cor do status, hora · técnico; o clique abre a página da OS, como o clique na OS do calendário. Lugar e ✕: leitura da Desenho W3. */
    var APD = null, DIAITENS = [];
    function itensDia() {
      DIAITENS = S.diaCol == null ? [] : doDia(S.diaCol).map(function (r, i) { var x = r.x, t = tecDe(r.tec);
        /* 04/12 (CAL-20): a OS de exemplo sem título próprio (t = «Tarefa») mostra o Tipo de OS, como a página dela; antes todos os itens diziam só «OS» */
        return { id: String(i), r: r, t: /^tarefa$/i.test(x.t || '') && RC.tipo ? RC.tipo(x) : RC.titulo ? RC.titulo(x) : (x.t || ''), tt: null, c: x.c || '', o: '', d: 0, h: x.h, s: x.s, tec: t ? t.n : '', abertura: 0 }; });
      return DIAITENS; }
    function gavetaDia() {
      if (S.modo !== 'mes' || S.diaCol == null) return;
      if (!APD) APD = APlanejar($('gavdia'), {
        titulo: function () { var d = S.diaCol; return 'Tarefas de ' + NOMES_DIA[diaSem(d)].toLowerCase() + ' ' + dd(d); }, /* ícone do cabeçalho: o da coluna (o.iconeCab omitido; guardião do DS) */
        itens: itensDia, menuChave: null, status: function (p) { return p.s; },
        /* 04/12 (varredura da Agenda, CAL-20; PM do Service): a coluna do dia deixa de herdar o que é da A planejar. O ✕ diz «Fechar OS do dia» (dizia «Fechar
           A planejar»); sai o botão «Período» (a coluna é de um dia); a ordem padrão é a hora, com o nome «Hora» (dizia «Prioridade» e já ordenava pela hora);
           o ⋯ fica com «Exportar» e «Relatório» (tinha Importar, Ação em lote sem ação e Lixeira). Alternativa não escolhida: tirar o ⋯ da coluna. */
        textos: { fechar: 'Fechar OS do dia' }, semPeriodo: true, mais: ['Exportar', 'Relatório'],
        ordenar: [['', 'Hora'], ['c', 'Cliente'], ['alf', 'Alfabética']], ordemPadrao: function (a, b) { return (+a.id) - (+b.id); },
        icone: function (p) { return '<span class="ap-p" style="color:' + (endInc(p.r.x) ? 'var(--risco-texto)' : ST[p.s]) + '" title="' + p.s + '">' + ic(ICST[p.s], 16) + '</span>'; },
        linhaItem: function (p) { return [p.c, hm(p.h) + ' · ' + p.s + (p.tec ? ' · ' + p.tec : '')]; },
        critico: function (p) { return endInc(p.r.x); }, tag: function (p) { return endInc(p.r.x) ? END_INC : ''; }, /* 27/11 END-INC-CAL */
        aoEscolher: function (id) { var p = DIAITENS[+id]; if (!p) return; TK.push(p.r); abreOS(TK.length - 1); },
        aoMais: function (op) { API.mais(op); },
        aoFechar: function () { S.diaCol = null; render(); }
      });
      APD.render();
    }

    /* ---------- gaveta A planejar ---------- */
    var AP = null;
    function pdDe(pid) { return PEND.find(function (x) { return x.id === pid; }); }
    function gaveta() {
      if (!S.gav) return;
      if (!AP) AP = APlanejar($('gav'), {
        itens: function () { return PEND; }, arrastar: true, lote: ['Roteirizar', 'Atribuir a um técnico'],
        aoAgendar: function (id) { abaAgendar(id); },
        /* 05/12 MIG-AGENDA-024 (Desenho W): clicar o item da A planejar abre a OS, a mesma rota do clique na OS da grade (abreOS): a OS da base
           (o «n» do item) abre a página dela; a que só existe na coluna abre a página com o que a coluna sabe (tipo, cliente, local, origem) */
        aoEscolher: function (id) { if (AP && AP.loteLigado && AP.loteLigado()) { AP.alterna(id); return; } /* 04/12 (varredura da Agenda, CAL-13): no modo de lote, o clique marca e desmarca, como no Mapa */ var p = pdDe(id); if (!p) return; RT.esconde();
          API.abreOS({ n: p.n || null, codigo: p.n ? String(p.n) : '', chave: 'a-planejar-' + p.id, tela: 'a-planejar', prio: p.prio || '', titulo: p.t, cliente: p.c, status: 'Sem agenda', inicio: '', tecnico: '', tipo: p.tipo,
            endereco: p.local ? p.local.end : '', origem: p.o, duracao: p.d ? String(p.d).replace('.', ',') + ' h' : '', auxiliares: '' }); },
        critico: function (p) { return temEndInc(p); }, tag: function (p) { return temEndInc(p) ? END_INC : ''; }, /* 27/11 END-INC-CAL */
        aoMais: function (op) { API.mais(op); },
        aoLote: function (x, ids) { API.lote(x, ids.map(pdDe)); },
        /* 13/11 (Maira, #1113-discovery-31 item 6.3): a coluna só recolhe e expande, como no Mapa (Lista_em_coluna) */
        recolhida: function () { return !S.apAberta; }, aoRecolher: function () { S.apAberta = false; S.apAuto = false; render(); }, aoExpandir: function () { S.apAberta = true; S.apAuto = false; render(); }
      });
      AP.render();
    }

    var OQV = OQueVer($('b-oqv'), {
      rotulo: 'O que ver', classeBotao: 't-bt', alinhar: 'direita',
      /* 12/11 (Maira, CMP-3): «O que ver» é o que aparece na tela (técnicos, legenda, horários vagos); Dia/Semana/Mês é o período, na barra */
      /* 12/11 16h50 (Maira, #1112-discovery-37, regra do O que ver): a coluna ao lado entra aqui, uma de cada lado; no Calendário só há a da direita */
      /* 13/11 (Maira, #1113-discovery-31 item 6.3): o mesmo O que ver do Mapa: «Mostrar» liga as colunas (aqui só A planejar, porque a
         coluna de técnicos saiu do Calendário, #1112-desenho-5) e a segunda seção é o que aparece na grade */
      /* 16/11 (Maira, pedido 172734 item 2, #1116-discovery-60: «O componente de O que ver no item mostrar no caso de a planejar, controla se
         a lista em coluna de tarefas a fazer vai ficar encolhida ou expandida, Ele não retira ela da tela. E a opção horarios vagos, devem
         ficar ativas sempre. Alias o modo horario deve sempre estar aparecendo no dia e semana, retire da opçao de o que mostrar»):
         «A planejar» marca = coluna expandida, desmarca = encolhida (a mesma do ‹ › da coluna, S.apAberta); a coluna nunca sai da tela.
         «Horários vagos» sai daqui e fica sempre ligado (S.vagos). As opções são deste chamador: o O que ver do Mapa não muda */
      secoes: [{ titulo: 'Mostrar', tipo: 'caixa', nome: 'mostrar', itens: [{ id: 'gav', rotulo: 'A planejar' }] },
               { titulo: 'Na agenda', tipo: 'caixa', nome: 'agenda', itens: [{ id: 'tecs', rotulo: 'Técnicos (Dia e Semana)' }, { id: 'legenda', rotulo: 'Legenda' }] }],
      valor: function (nome, id) { return !!S[id === 'gav' ? 'apAberta' : id]; }, /* «A planejar» (gav) = coluna expandida (S.apAberta); S.gav fica sempre ligado */
      aoMudar: function (nome, id, lig) { S[id === 'gav' ? 'apAberta' : id] = lig; if (id === 'gav') S.apAuto = false; render(); }
    });
    /* 16/11 (Maira, #1116-discovery-91, itens 1 e 2): a barra de técnicos em UMA linha (opção B): «Todos» + lupa + «⋯» (Filtros, Agrupar,
       Ordenar). Dia e Semana: na célula «Técnico» (coluna de 216 px); Mês: na zona do modo, à esquerda do «O que ver». O organismo é o
       componentes/lista-tecnicos.js › BarraTecnicos, com as regras da coluna de técnicos do Mapa; o Mapa não muda */
    var BTEC = window.BarraTecnicos({ tecnicos: function () { return TECS; }, equipes: function () { return EQUIPES; }, estados: EST,
      ver: function () { return S.ver; }, aoMudar: function (v) { S.ver = v; render(); }, aoFiltrar: function () { render(); },
      localizacao: function (t) { return { curta: t.loc || '' }; } });
    /* a coluna «Técnico» encolhida usa o «Expandir lista» do organismo Lista_em_coluna (o mesmo botão da lista de técnicos do Mapa); a caixa
       «Técnicos» do «O que ver» comanda encolhida × expandida (S.tecs). O Mapa não muda: a casca aqui é só para gerar o botão */
    var LECT = window.ListaEmColuna(document.createElement('div'), { lado: 'esquerda', titulo: 'Técnicos', classeExp: 'agc-texp', attrs: { expandir: 'data-agc-texp' }, textos: { expandir: 'Expandir lista' } });
    function poeBarra(foco) {
      var b = BTEC.el, cel = S.modo === 'mes' ? $('b-mes') : ROOT.querySelector('#agc-cal .sg2-ht, #agc-cal .ln.cab .agc-ht');
      $('b-mes').hidden = S.modo !== 'mes';
      if (!cel) { if (b.parentNode) b.parentNode.removeChild(b); return; }
      if (cel !== $('b-mes')) { cel.textContent = ''; cel.classList.add('agc-ht-b'); }
      if (cel !== $('b-mes') && !S.tecs) { if (b.parentNode) b.parentNode.removeChild(b); cel.innerHTML = LECT.expandir(); return; } /* encolhida: o «Expandir lista» da Lista em coluna */
      if (b.parentNode !== cel) cel.appendChild(b);
      if (foco && document.activeElement !== foco) { foco.focus(); if (foco.setSelectionRange) foco.setSelectionRange(foco.value.length, foco.value.length); }
    }

    /* ---------- as abas que já existem (#1111-discovery-4) ---------- */
    function iso(d, h) { var x = dt(d); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()) + 'T' + hm(h); }
    function abaAgendar(pid, pre) {
      var p = pdDe(pid); if (!p) return;
      var o = { titulo: p.t, cliente: p.c, tecnico: p.tec || '', duracaoH: p.d, ap: p.id };
      /* 23/11 (Maira, pedido 180409, #1123-discovery-30: «Quando eu arrasto, uma OS, da coluna a planejar, para cima de um espaço vazio, deve funcionar da mesma
         forma, a aba de ação, agendar deve abrir, já com os dados da preenchidos, para que o usuário só confirme. Hoje aba de ação esta abrindo com todos os
         tecnicos habilitados. em vez de só focar só no que foi definido.»): soltar num espaço de técnico leva o dia, a HORA do espaço (Dia: a do ponteiro;
         Semana: a primeira hora livre do turno, a mesma do «+ hora») e o técnico, com só=true: a aba liga só esse técnico. Sem técnico (linha «*»): como antes */
      if (pre && pre.tec && pre.tec !== '*') { o.tecnico = tecDe(pre.tec).n; o.inicio = iso(pre.dia, pre.h != null ? pre.h : 8); o.so = true; }
      /* 06/12 (divergências 1 e 2; calendario.feature «Arrastar e Agendar», REV2-l-15): soltar sem técnico (no Mês, ou numa hora com «Ver técnicos» desligado)
         abre a aba com o dia (e a hora, fora do Mês), sem técnico: a aba não marca célula (o.semTec); antes ela marcava o técnico do item às 08:00 */
      else if (pre && pre.dia) { o.inicio = iso(pre.dia, pre.h != null ? pre.h : 8); o.semTec = true; o.semHora = pre.h == null; }
      API.agendar(o);
    }
    /* 18/11 (#1118-discovery-50): confirmou pela aba Agendar: o motor já tirou o item da A planejar; aqui ele entra na grade (técnico, dia e hora
       confirmados, quando o técnico é da grade e o dia é do mês à vista) e a tela se redesenha. Devolve true se desenhou. */
    (window.AGV_AO_AGENDAR = window.AGV_AO_AGENDAR || {}).calendario = function (p, res) {
      /* 07/12 (pedido do PM do Service no protótipo: «corrija a data lógica»; criar.feature «Confirmar o agendamento»: «o Calendário e o Mapa mostram a
         OS agendada mesmo quando são abertos depois»): a OS de qualquer data entra na grade. Antes só entrava a do mês de hoje (mesmo ano e mês de
         D.HOJE) e o dia era o do mês (+i.slice(8, 10)): a agendada para 05/11 não aparecia em novembro. O dia da grade conta a partir do dia 1 do mês de
         hoje (dt(d) = new Date(Y, MES, d)), como S.dia: 05/11 é o dia 36, 05/01/2027 é o dia 97 */
      var t = TECS.find(function (x) { return x.n === res.tecnico; }), i = String(res.inicio || ''), m = /^(\d{4})-(\d\d)-(\d\d)/.exec(i), dI = m ? Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - dt(1)) / 864e5) + 1 : null;
      if (t && dI !== null) EXTRA.push({ tec: t.id, dia: dI, h:res.diaInteiro ? 8 : (+i.slice(11, 13) + (+i.slice(14, 16) || 0) / 60) || 8, d: p.d, s: res.status || 'Planejada', t: p.t, c: p.c, novo: true, n: p.n || undefined, cid: 'ag-' + p.id, tp: p.tipo || undefined, semHora: !!res.diaInteiro, ap: p.id } /* 06/12 (REV3-g2-17): «Atrasada» quando o horário já passou */);
      /* 07/12 (refino 2, defeito 3; decisão 10 do PM do Service, «as mesmas agendas em todas as telas»): a OS que entra na grade pela sessão leva o número dela
         (n), o card da Lista (cid: «ag-<item>», 04-agendar › agvEntra) e o Tipo de OS (tp): o clique abre a MESMA página do «Abrir» da Lista e do aviso, e a dica
         mostra o número e o tipo dela. Antes abria uma página montada só com o que a grade sabia («OS 48000 · Instalação · Prioridade —»). A OS de «Dia
         inteiro» não tem hora (hoje.feature «Quando a OS de "Dia inteiro" passa a ser "Atrasada"»): mostra «Sem hora» no lugar da hora e vem primeiro na linha
         (calendario.feature «OS de vários dias e OS sem hora na grade»); antes dizia «08:00» */
      if (!ROOT || !ROOT.isConnected) return false; render(); return true; };
    /* 03/12 (varredura da Agenda, parte Nova OS, NOS-01; decisão 3 do PM do Service): a OS criada ou agendada ANTES de o Calendário ser aberto pela
       primeira vez está na memória da sessão (window.AGV_SESSAO, 04-agendar › agvEntra); ao montar, ela entra na grade pelo mesmo caminho */
    /* 08/12 AGENDA-TIRAR, junto com o pedido do PM do Service de 07/12 (criar.feature «Status da OS depois de reagendar»): a OS tirada da agenda sai da grade, e a reagendada ou
       editada muda de técnico, dia, hora, título e cliente, em qualquer mês (agenda/sessao.js). A de antes fica com «fora», e não é apagada, porque o código das outras sai da
       posição delas na lista. Sem achar pelo card, vale o lugar de antes (ant: técnico, dia e hora), que também acha a OS do dia gerado */
    function diaIso(s) { var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(String(s || '')); return m ? { dia: Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - dt(1)) / 864e5) + 1, h: m[4] ? +m[4] + +m[5] / 60 : null } : null; }
    (window.AGV_AO_MUDAR = window.AGV_AO_MUDAR || {}).calendario = function (c, res, ll, ant) {
      var SS = window.AGENDA_SESSAO, a = null, nm = res.tecnico || c.tec, t = TECS.find(function (x) { return x.n === nm; }), h = SS.hora(res).split(':'), z = diaIso(res.inicio), q = diaIso(ant && ant.quando), tA = TECS.find(function (x) { return x.n === (ant && ant.tec); }), n = +SS.num(c);
      TAREFAS.concat(EXTRA).forEach(function (x) { if (!x.fora && SS.mesma(c, x)) { x.fora = true; a = x; } });
      if (!a && q && tA && q.h !== null) { a = tarefasDe(tA.id, q.dia).filter(function (x) { return x.h === q.h && !x.novo; })[0] || null; if (a) TIRA[tA.id + '|' + q.dia + '|' + q.h] = true; }
      if (n) TIRAN[n] = true;
      if (!SS.sai(res) && t && z) EXTRA.push({ tec: t.id, dia: z.dia, h: +h[0] + h[1] / 60, d: SS.dura(res, a && a.d), s: SS.status(c, res), t: SS.titulo(c), c: SS.cliente(c, a && a.c), o: a ? a.o : (c.ag || {}).origem, n: n || undefined, novo: true, card: c.id, cid: c.id, tp: c.tipo || (a && a.tp) || undefined, semHora: !!res.diaInteiro });
      contaTecs(); if (!ROOT || !ROOT.isConnected) return false; render(); return true; };
    window.AGENDA_SESSAO.rele('calendario');
    function vago(tec, d, h) { var t = tec === '*' ? null : tecDe(tec), o = { inicio: dd(d) + ', ' + hm(h), fim: dd(d) + ', ' + hm(h + 1), duracao: '1 h', iso: iso(d, h), isoFim: iso(d, h + 1) }; if (t) o.tecnico = t.n; API.novaTarefa(o); } /* 06/12 (divergência 2): «*» = vago sem técnico («Ver técnicos» desligado) */
    /* 07/12 (pedido do PM do Service no protótipo: «corrija a data lógica»): o vago manda também a data inteira (iso, com o ano do dia do vago). Antes ia só
       «dd/mm, hh:mm» e a Nova OS remontava o ano com o de hoje (12-criar › isoA): o vago de 05/01/2027 virava uma OS de 05/01/2026, «Atrasada» */

    /* 16/11 (Maira, pedido 172734 item 5, #1116-discovery-60: «Ao clicar em uma tarefa do calendário, a tela de detalhe dela deve abrir.»):
       o clique na OS (Dia, Semana e Mês) abre a página de detalhe, a rota #detalhe/tarefa/<id> do «Abrir» do card. OS que está na base
       única abre a página dela (g<número>); OS só do exemplo do Calendário abre a página com o que o Calendário sabe dela (os campos da
       dica: código, tipo, cliente, endereço, horário, técnico). Quem monta a página é o motor (api.abreOS). Arrastar: o item da A planejar e, desde 18/12 (SVC-1216-643), o bloco da OS Planejada ou Atrasada */
    function abreOS(k) {
      var r = TK[k]; if (!r) return; var x = r.x, b = RC.base(x), L = {}, t = tecDe(r.tec);
      linhasResumo(k).forEach(function (l) { if (l !== '—') L[l[0]] = l[1]; });
      RT.esconde();
      /* 17/12 (SVC-1216-131; detalhe-tarefa.feature «Excluir a OS»: a OS sai da Lista e da grade): a página aberta daqui diz qual bloco é; o «Excluir» dela
         (motor 05g › osExcluiJa) tira o bloco da grade, e o «Desfazer» o devolve */
      var chX = (x.tec || r.tec) + '|' + (x.dia != null ? x.dia : HOJE) + '|' + x.h + '|' + x.c;
      window.CAL_OS_ABERTA = { cod: String(L['Código'] || ''), n: b ? b.n : ((x.orig || x).n || null), tira: function (sim) { if (sim) EXCL[chX] = true; else delete EXCL[chX]; render(); } };
      API.abreOS({ n: b ? b.n : ((x.orig || x).n || null), cardId: (x.orig || x).cid || '', /* 07/12 (refino 2, defeito 3): o card da Lista da OS que entrou pela sessão */ codigo: L['Código'], titulo: x.t, cliente: x.c, status: x.s, inicio: iso(x.dia, x.h), tecnico: t ? t.n : '', tipo: L['Tipo'],
        endereco: L['Endereço'], origem: L['Origem'], duracao: L['Duração estimada'], auxiliares: L['Auxiliares'] });
    }

    /* ---------- eventos (só dentro do contêiner do Calendário) ---------- */
    ROOT.addEventListener('click', function (e) {
      var el; if (e.target.closest('.agm-per')) return; /* o organismo Periodo cuida dos próprios cliques */
      /* 04/12 (varredura da Agenda, CAL-08; decisão 2 do PM do Service: «nada abre sozinho»): com um painel aberto («O que ver», «Todos», filtros, ⋯), o
         clique na grade só fecha o painel (quem fecha é o próprio painel, no document). Antes o mesmo clique caía num «+ Tarde» e abria a aba Nova OS. */
      if (e.target.closest('#agc-cal') && !e.target.closest('.btec') && document.querySelector('.oqv-pop, .stec-pop, .ap-menu, .ap-fpop')) return;
      if (!S.tecs && e.target.closest('[data-agc-texp]')) { S.tecs = true; render(); return; } /* encolhida: o «Expandir lista» ou o ícone do técnico expandem a coluna */
      var cam = e.composedPath ? e.composedPath() : [];
      if (cam.indexOf($('gav')) >= 0 || e.target.closest('#agc-gav') || cam.indexOf($('gavdia')) >= 0 || e.target.closest('#agc-gavdia')) return;
      el = e.target.closest('#agc-cal .mais[data-dia]'); if (el && S.modo === 'mes') { RT.esconde(); S.diaCol = +el.getAttribute('data-dia'); render(); return; } /* 27/11 CAL-MAIS: o «+N mais» abre a coluna do dia; o Mês fica */
      el = e.target.closest('[data-fora]'); if (el) { S.fora = el.dataset.fora === '1'; render(); return; } /* turnos do Dia: abre ou recolhe o fora de turno */
      el = e.target.closest('[data-vago]'); if (el) { var v = el.dataset.vago.split('|'); vago(v[0], +v[1], +v[2]); return; }
      el = e.target.closest('[data-ag]'); if (el) { abaAgendar(el.dataset.ag); return; }
      el = e.target.closest('[data-tk]'); if (el) { abreOS(+el.getAttribute('data-tk')); return; } /* item 5 do pedido 172734: clicar na OS abre a página de detalhe dela */
      el = e.target.closest('[data-dia]'); if (el) { S.dia = +el.dataset.dia; S.modo = 'dia'; if (!poePer()) render(); return; } /* lote 3: o dia escolhido vira o período compartilhado */
    });
    ROOT.addEventListener('keydown', function (e) { var el = (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#agc-cal [data-tk]') ? e.target : null; if (el) { e.preventDefault(); abreOS(+el.getAttribute('data-tk')); } }); /* 04/12 (CAL-28) */
    document.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || !ativo() || S.modo !== 'mes' || S.diaCol == null || document.querySelector('.oqv-pop, .stec-pop, .ap-menu, .ap-fpop, .per-dlg, [aria-modal="true"]')) return; S.diaCol = null; render(); }); /* 04/12 (CAL-20): Esc fecha a coluna «OS de <dia>» */
    var ARR = null, NEG = false;
    /* 17/12 (SVC-1216-132, PM do Service; conserto de protótipo, a regra não muda): o projeto a planejar da coluna (12q › pjnBase, id «pj<cód>») não se arrasta para a
       grade. regras-gerais.feature «Projeto e Contrato não se agendam» (TU-1: «Não se agenda contrato ou projeto, se cria uma OS de um contrato ou projeto, e a OS é
       agendada») e componente-a-planejar.feature «"Criar OS" de um projeto a planejar»: o ⋮ dele não tem «Agendar», e o arrastar, que é o mesmo Agendar («Arrastar e
       Agendar»), agendava o projeto como OS («Feito. OS Planejada», robô sai-da-a-planejar no 40c540450). Agora o arrastar não começa e o aviso diz o caminho da regra */
    ROOT.addEventListener('dragstart', function (e) { var p = e.target.closest && e.target.closest('[data-p]');
      if (p && /^pj\d+$/.test(p.dataset.p || '')) { e.preventDefault(); ARR = null; if (API.aviso) API.aviso('Projeto não se agenda: crie uma OS dele pelo ⋮ › «Criar OS» e agende a OS.'); return; }
      if (p) { ARR = p.dataset.p; e.dataTransfer.setData('text/plain', ARR); e.dataTransfer.effectAllowed = 'move'; return; }
      var bo = e.target.closest && e.target.closest('#agc-cal [data-tk][data-arr-os]'); /* 18/12 (SVC-1216-643): o bloco de uma OS já agendada */
      if (bo) { var r0 = TK[+bo.getAttribute('data-tk')]; if (!r0 || !arrasta(r0.x)) { e.preventDefault(); return; } RT.esconde(); ARR = 'tk:' + bo.getAttribute('data-tk'); ARR_OS = r0; e.dataTransfer.setData('text/plain', ARR); e.dataTransfer.effectAllowed = 'move'; bo.classList.add('arr'); } });
    var ARR_OS = null; /* 18/12 (SVC-1216-643): a OS do bloco que se arrasta; o lugar dela não conta como ocupado (soltar uma hora depois, por cima do próprio horário, vale) */
    function semEla(lst) { var o = ARR_OS && ARR_OS.x; return !o ? lst : lst.filter(function (x) { return !(x.h === o.h && x.c === o.c && (x.tec || '') === (o.tec || '') && (x.dia != null ? x.dia : HOJE) === (o.dia != null ? o.dia : HOJE)); }); }
    function reagArrasto(r, pre) { var x = r.x, b = RC.base(x), L = {}, tO = tecDe(x.tec || r.tec), tD = pre.tec && pre.tec !== '*' ? tecDe(pre.tec) : tO, cs = (((api.base || {}).areas || {}).Agenda || {}).cards || [];
      linhasResumo(TK.indexOf(r)).forEach(function (l) { if (l !== '—') L[l[0]] = l[1]; });
      var cC = (x.orig || x).cid ? cs.filter(function (c) { return c.id === (x.orig || x).cid; })[0] : null, n = b ? b.n : ((x.orig || x).n || null), dia0 = x.dia != null ? x.dia : HOJE;
      /* a OS da base (número) acha o próprio card na aba (04-agendar › ag2Card); a do exemplo do Calendário vai com o que o Calendário sabe dela (o.det), o mesmo caminho
         do «Reagendar» da página dela: confirmado, ela sai do lugar de antes e entra no novo (AGV_AO_MUDAR); fechada a aba sem confirmar, nada muda */
      API.agendar({ acao: 'Reagendar', reagendar: true, titulo: cC ? cC.item : n ? 'OS ' + n + ' · ' + x.t : x.t, cliente: x.c, status: x.s, tecnico: tD ? tD.n : '', so: !!tD, duracaoH: pre.d || x.d,
        inicio: iso(pre.dia, pre.h != null ? pre.h : x.h), det: { obj: 'Tarefa', id: 'cal-' + (x.tec || r.tec) + '-' + dia0 + '-' + x.h, item: (L['Código'] ? 'Tarefa ' + L['Código'] + ' · ' : '') + x.t, cliente: x.c, quando: iso(dia0, x.h), tec: tO ? tO.n : '', status: x.s } }); }
    function alvo(e) { return e.target.closest && (e.target.closest('.trilho[data-tec]') || e.target.closest('.sg2-c[data-dd]') || (S.modo === 'mes' ? e.target.closest('.mg-c[data-dc]') : null)); }
    /* 16/11 (Maira, pedido 172734 item 4, #1116-discovery-60: «Quando eu arrasto uma tarefa a planejar para cima do calendário em cima de um
       horario vago, ele deve ficar destacado.»): durante o arrasto, só o horário vago sob o ponteiro fica destacado; ocupado ou fora da grade,
       nada. Horário vago = o mesmo dos «+ hora» (Dia: a hora cheia livre do técnico, 8h às 18h, fora o almoço; Semana: o turno com uma hora
       livre). O destaque some ao sair da grade, ao soltar e ao fim do arrasto. Onde soltar continua igual (o horário do ponteiro) */
    function vagoSob(a, e) {
      if (!a) return null;
      if (a.classList.contains('mg-c')) return !semVaga(+a.dataset.dc) ? { el: a } : null; /* 04/12 (CAL-21): no Mês o alvo é o dia; 06/12 (divergência 1, REV2-l-15): também o dia que passou (era «de hoje em diante»); o domingo segue recusado */
      if (a.classList.contains('trilho')) {
        if (a.dataset.tec === '*') return null;
        var r = a.getBoundingClientRect(), hv = Math.floor(horaDe((e.clientX - r.left) / r.width));
        return hv >= 8 && hv < 18 && hv !== 12 && !semVaga(S.dia) && livreVago(a.dataset.tec, S.dia, hv, hv + 1) ? { el: a, h: hv } : null;
      }
      var i = a.classList.contains('tarde') ? 1 : 0;
      var hT = a.dataset.tec !== '*' ? vagoTurno(a.dataset.tec, i, +a.dataset.dd) : null; return hT !== null ? { el: a, h: hT } : null;
    }
    function limpaAlvo(fica) {
      [].forEach.call(ROOT.querySelectorAll('.alvo'), function (x) { if (x !== fica) x.classList.remove('alvo'); });
      [].forEach.call(ROOT.querySelectorAll('.vg-alvo'), function (x) { if (!fica || x.parentNode !== fica || +x.dataset.h !== fica._hv) x.remove(); });
    }
    function marca(e) {
      var a = alvo(e), v = ARR ? vagoSob(a, e) : null;
      if (v && v.el.classList.contains('trilho')) {
        v.el._hv = v.h; limpaAlvo(v.el);
        if (!v.el.querySelector('.vg-alvo')) v.el.insertAdjacentHTML('beforeend', '<div class="vg-alvo" data-h="' + v.h + '" aria-hidden="true" style="left:calc(' + pct(v.h) + ' + 2px);width:calc(' + larg(v.h, 1) + ' - 4px)"></div>');
      } else if (v) { limpaAlvo(v.el); v.el.classList.add('alvo'); }
      else limpaAlvo(null);
      /* 04/12 (varredura da Agenda, CAL-02; decisão 10 do PM do Service: «as mesmas agendas em todas as telas»): só o horário vago aceita o soltar. Sobre
         horário ocupado, passado ou linha sem técnico o cursor fica «proibido» e nada abre; antes soltava sobre a OS em andamento do Rafael e a aba Agendar
         abria com 10:00 escolhido. Alternativa não escolhida: aceitar e abrir a aba no próximo horário livre, com aviso. */
      NEG = !!(a && ARR && !v);
      if (v && ARR) e.preventDefault();
    }
    /* o destaque se refaz na entrada e no movimento; aceitar já no dragenter (senão, depois de passar fora da grade, o navegador manda o
       dragover ao body e o destaque não volta) */
    ROOT.addEventListener('dragenter', marca);
    ROOT.addEventListener('dragover', marca);
    ROOT.addEventListener('dragleave', function (e) { var r = ROOT.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) limpaAlvo(null); }); /* saiu do Calendário */
    ROOT.addEventListener('drop', function (e) {
      var a = alvo(e), v = ARR ? vagoSob(a, e) : null; limpaAlvo(null); if (!v) return; e.preventDefault();
      var pid = ARR, ro = ARR_OS; ARR = null; NEG = false; ARR_OS = null;
      /* 18/12 (SVC-1216-643): o bloco de uma OS já agendada abre a aba Agendar no modo Reagendar, com o dia, a hora e o técnico do espaço (a grade só com ele);
         no Mês, o novo dia com a mesma hora e o mesmo técnico. Com «Ver técnicos» desligado, o técnico segue o da OS */
      if (ro && /^tk:/.test(pid)) { if (a.classList.contains('mg-c')) reagArrasto(ro, { dia: +a.dataset.dc }); else if (a.classList.contains('trilho')) reagArrasto(ro, { dia: S.dia, h: v.h, tec: S.tecs ? a.dataset.tec : null }); else reagArrasto(ro, { dia: +a.dataset.dd, h: v.h, tec: S.tecs ? a.dataset.tec : null }); return; }
      /* 04/12 (CAL-02): o horário confirmado é o que estava destacado (Dia: a hora cheia sob o ponteiro; Semana: a 1ª hora livre do turno); antes o Dia
         arredondava para a meia hora do ponteiro, que podia cair em cima da OS seguinte. Mês (CAL-21): leva só o dia; técnico e hora ficam na aba. */
      if (a.classList.contains('mg-c')) abaAgendar(pid, { dia: +a.dataset.dc });
      else if (a.classList.contains('trilho')) abaAgendar(pid, { dia: S.dia, h: v.h, tec: S.tecs ? a.dataset.tec : null }); /* 06/12 (divergência 2): com «Ver técnicos» desligado, sem técnico */ /* 180409: o Dia também abre a aba Agendar para confirmar (antes agendava direto) */
      else abaAgendar(pid, { dia: +a.dataset.dd, tec: S.tecs ? a.dataset.tec : null, h: v.h });
    });
    /* 21/12 (SVC-1221-45; calendario.feature «Esticar o bloco para mudar a duração da OS», AGE-3-2): no Dia, a borda direita do bloco da OS Planejada ou Atrasada
       de um dia só tem a alça; puxada, o bloco acompanha de meia em meia hora (no mínimo meia hora) e, solta com outro fim, abre a aba Agendar no modo Reagendar com o mesmo
       início, o mesmo técnico e o novo fim (reagArrasto, pre.d). Na Semana e no Mês não há alça: o bloco não tem escala de hora. Paridade: no Auvo 1 esticar muda a
       duração (Auvo_Suite 13c99b6f68, calendariotimeline.js:332-345 e :1775-1799) */
    var ESTICA = null;
    ROOT.addEventListener('mousedown', function (e) { var al = e.target.closest && e.target.closest('#agc-cal [data-alca]'); if (!al) return; e.preventDefault(); e.stopPropagation();
      var bo = al.parentNode, r = TK[+bo.getAttribute('data-tk')]; if (!r || !arrasta(r.x)) return; RT.esconde(); ESTICA = { bo: bo, r: r, fim: r.x.h + r.x.d, w: bo.style.width }; });
    document.addEventListener('mousemove', function (e) { if (!ESTICA) return; var x = ESTICA.r.x, R = ESTICA.bo.parentNode.getBoundingClientRect(), f = Math.round(horaDe((e.clientX - R.left) / R.width) * 2) / 2;
      ESTICA.fim = Math.max(x.h + 0.5, Math.min(H1, f)); ESTICA.bo.style.width = 'calc(' + larg(x.h, ESTICA.fim - x.h) + ' - 4px)'; });
    document.addEventListener('mouseup', function () { var E = ESTICA; if (!E) return; ESTICA = null; var x = E.r.x, d = E.fim - x.h; E.bo.style.width = E.w;
      var so = function (c) { c.stopPropagation(); c.preventDefault(); }; ROOT.addEventListener('click', so, true); setTimeout(function () { ROOT.removeEventListener('click', so, true); }, 0); /* o clique que vem com o soltar não abre a página da OS */
      if (d === x.d) return;
      reagArrasto(E.r, { dia: S.dia, h: x.h, d: d }); });
    ROOT.addEventListener('dragend', function () { if (ARR && NEG && API.aviso) API.aviso('Esse horário não está vago. Solte a OS num horário vago, que fica destacado.'); ARR = null; NEG = false; ARR_OS = null; limpaAlvo(null); [].forEach.call(ROOT.querySelectorAll('[data-tk].arr'), function (x) { x.classList.remove('arr'); }); });
    /* 04/12 (varredura da Agenda, parte Nova OS, NOS-09; decisão 10 do PM do Service: «as mesmas agendas em todas as telas»): a aba Agendar lê daqui a
       agenda do técnico no dia: as mesmas OS que esta grade mostra, com as criadas na sessão. null = técnico ou mês que o Calendário não tem */
    function ocupa(nome, d) { var t = TECS.find(function (x) { return x.n === nome; }); if (!t || !d || d.getFullYear() !== Y || d.getMonth() !== MES) return null; return tarefasDe(t.id, d.getDate()).map(function (x) { return { h: x.h, d: x.d, s: x.s }; }); }
    ROOT._agc = { el: ROOT, render: render, ocupa: ocupa };
    return ROOT._agc;
  };
})();
