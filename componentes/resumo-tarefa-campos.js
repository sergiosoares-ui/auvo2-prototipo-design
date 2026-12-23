/* Campos do «Resumo da tarefa» (o mouse over da tarefa), UM SÓ para o Mapa e o Calendário (CA-2, Maira, #1114-discovery-18: «o mouse
   over em cima da tarefa deve ser igual, no mapa e no calendário»). Saiu do agenda/calendario.js (CA-1, #1114-discovery-7), sem mudar
   a regra: Status · Código · Tipo · Tarefa · Cliente · Endereço · Origem · Horário · Duração estimada · Duração real (ou Pausa) ·
   Responsável · Auxiliares. Fonte: a base única (dados.json). Tarefa com «n» usa a linha da base com esse número (CA-2: o status é o
   da Lista); sem «n», bate com a base só com cliente, título E status iguais (pedido da /discovery, 14/11); as demais têm código da
   faixa 40000–48999 (quem chama passa), endereço do cliente na base ou fixo por cliente, tipo pelo título e auxiliares determinísticos.
   Uso: var RC = ResumoTarefaCampos(base, J)   J = telas/agenda-calendario.json (os técnicos: Auxiliares e tecId são os de lá);
        RC.linhas(x, { cor, codigo, quando, responsavel, tecId })  x = { t, c, s, h, d, o, n }   quando = 'Hoje' ou 'dd/mm'
        RC.base(x) → a linha da base (tabelas.tarefas) da OS, ou null */
(function () {
  window.ResumoTarefaCampos = function (base, J) {
    var TECN = []; ((J || {}).equipes || []).forEach(function (e) { e.tecs.forEach(function (t) { TECN.push({ id: t[0], n: t[1] }); }); }); ((J || {}).semEquipe || []).forEach(function (t) { TECN.push({ id: t.id, n: t.n }); });
    var BT = (base && base.tabelas) || {}, BCLI = BT.clientes || {}, BTAR = BT.tarefas || [], BEND = {};
    (((base || {}).areas || {}).Agenda || {}).cards && base.areas.Agenda.cards.forEach(function (c) { if (c.local && c.local.end) BEND[c.id] = c.local.end; });
    function nomeN(n) { return String(n || '').replace(/\s*\(.*?\)\s*/g, ' ').trim().toLowerCase(); }
    function cliDe(nome) { var k = Object.keys(BCLI).filter(function (id) { return nomeN(BCLI[id].nome) === nomeN(nome); })[0]; return k || null; }
    function endCli(cid) { var b = BTAR.filter(function (y) { return y.cli === cid && BEND['g' + y.n]; })[0]; return b ? BEND['g' + b.n] : null; }
    function naBase(x) { if (x.n) return BTAR.filter(function (y) { return y.n === x.n; })[0] || null;
      var cid = cliDe(x.c); return cid ? BTAR.filter(function (y) { return y.cli === cid && y.titulo === x.t && y.st === x.s; })[0] || null : null; }
    var END_FIC = ['R. Felipe Schmidt, 410 · Florianópolis', 'Av. Mauro Ramos, 1270 · Florianópolis', 'R. Bocaiúva, 850 · Florianópolis', 'Av. Hercílio Luz, 639 · Florianópolis', 'R. Almirante Lamego, 1120 · Florianópolis', 'Rod. Admar Gonzaga, 2300 · Florianópolis', 'Av. Lédio João Martins, 980 · São José', 'R. João Pio Duarte Silva, 315 · Florianópolis'];
    function hashN(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
    function rnd(a, b) { var x = Math.sin(a * 97 + b * 13.7) * 10000; return x - Math.floor(x); }
    function hm(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function origem(x) { return x.o || (/PMOC/.test(x.t) ? 'PMOC' : 'Avulsa'); }
    function tipoDe(t, sem, o) { return /instala/i.test(t) ? 'Instalação' : /preventiva|higieniza|troca de filtro/i.test(t) ? 'Preventiva' : /corretiva|vazamento|gelo|troca|encaixe/i.test(t) ? 'Corretiva' : /visita|medição|levantamento|orçamento/i.test(t) ? 'Visita técnica' : /manuten|PMOC/i.test(t) ? 'Preventiva' : ['Preventiva', 'Corretiva', 'Instalação'][Math.floor(rnd(sem, 7) * 3)]; } /* 19/11 (ficha tipo-de-os-e-origem): PMOC é Origem, nunca Tipo; OS de PMOC sem tipo na base vira Preventiva */
    function durH(v) { var m = /^(\d+)h(\d+)?$/.exec(String(v || '').trim()); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : null; }
    function dur(h) { var m = Math.round(h * 60 / 5) * 5, H = Math.floor(m / 60), M = m % 60; return (H ? H + 'h' : '') + (M ? (H ? p2(M) : M + ' min') : '') || '0 min'; }
    /* 20/11 (Maira, 18/11: «Na composição do titulo vamos usar o tipo, que é cliente que cria os tipos, e na parte de baixo vamos usar a origem.»):
       o Tipo de OS da linha «Tipo» num ponto só (x.tp = o tipo que o item já traz, ex.: o que veio da A planejar); o título da linha «Tarefa» é
       composto por ele pela regra única do núcleo (window.tituloOS); x.t segue sendo a chave (base, abreOS, Agendar) */
    function tipoOS(x) { var b = naBase(x), sem = hashN(x.c + x.t) + (x.dia || 0) + Math.round(x.h * 2); return b && b.tipo ? b.tipo : x.tp || tipoDe(x.t, sem, origem(x)); }
    function titOS(x, tp) { return window.tituloOS ? window.tituloOS(tp, x.t) : x.t; }
    function campos(x, o) { var b = naBase(x), cid = cliDe(x.c), sem = hashN(x.c + x.t) + (x.dia || 0) + Math.round(x.h * 2), est, real;
      est = b && durH(b.dur) != null ? durH(b.dur) : x.d;
      var outros = (TECN || []).filter(function (t) { return t.id !== o.tecId; });
      var aux = b ? (b.aux && b.aux.length ? b.aux.join(', ') : 'Nenhum') : (rnd(sem, 3) < 0.55 || !outros.length ? 'Nenhum' : outros[Math.floor(rnd(sem, 5) * outros.length)].n);
      if (x.s === 'Finalizada') real = ['Duração real', dur(est * (0.85 + rnd(sem, 9) * 0.35))];
      else if (x.s === 'Em pausa') real = ['Pausa', b && b.pausa ? 'Desde ' + b.pausa.desde.slice(11, 16) + (b.pausa.motivo ? ' · ' + b.pausa.motivo : '') : 'Desde ' + hm(x.h + Math.round(est * (0.3 + rnd(sem, 11) * 0.4) * 12) / 12)]; /* 17/11 (#1117-discovery-35): «Pausa: Pausada» só repetia o Status; sem o dado da pausa na base, a hora sai determinística (30 a 70% da duração estimada), como os outros campos sem dado */
      else if (x.s === 'Em andamento') real = ['Duração real', 'Em andamento desde ' + (b && b.checkin ? b.checkin : hm(x.h))];
      else real = ['Duração real', 'Não iniciada'];
      return { estH: est, cod: String(b ? b.n : o.codigo), tipo: tipoOS(x), end: (b && BEND['g' + b.n]) || (cid && endCli(cid)) || END_FIC[hashN(x.c) % END_FIC.length], est: dur(est), real: real, aux: aux }; }
    /* 16/11 (pedido 172734 item 4, «melhorada e padronizada»): OS sem título próprio (as do exemplo do Calendário, «Tarefa») mostram «—»
       no título: nem o nome do objeto («OS: OS») nem o tipo, que já está na linha «Tipo» (volta da revisão #1116-desenho-revisao-62, #1116-discovery-13) */
    function linhas(x, o) { var c = campos(x, o);
      return [['Status', x.s, o.cor], ['Código', c.cod], ['Tipo', c.tipo], ['Tarefa', /^tarefa$/i.test(x.t) ? '—' : titOS(x, c.tipo)], ['Cliente', x.c], ['Endereço', c.end], ['Origem', origem(x)], ['Horário', o.quando + ', ' + hm(x.h) + ' – ' + fimH(x.h, c.estH)], ['Duração estimada', c.est]].concat(c.real ? [c.real] : []).concat([ ['Responsável', o.responsavel || '—'], ['Auxiliares', c.aux]]); }
    /* 17/11 (#1117-discovery-35): o fim do Horário sai da Duração estimada, a mesma do quadro (antes vinha da faixa do Mapa e dava «08:00 – 13:00» com «27h»); passou do dia, diz quantos dias depois */
    function fimH(h, est) { var f = h + est, d = Math.floor(f / 24); return hm(f - d * 24) + (d ? (d === 1 ? ' do dia seguinte' : ' de ' + d + ' dias depois') : ''); }
    /* 16/11 (pedido 172734 item 5, #1116-discovery-60): base(x) = a linha da base única da OS (ou null); o Calendário usa para abrir a
       página de detalhe dela. Só leitura, o Mapa não muda */
    return { linhas: linhas, origem: origem, base: naBase, tipo: tipoOS, titulo: function (x) { return /^tarefa$/i.test(x.t) ? x.t : titOS(x, tipoOS(x)); } };
  };
})();
