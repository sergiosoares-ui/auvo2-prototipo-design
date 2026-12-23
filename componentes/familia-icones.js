/* Família de ícones do Mapa da Agenda: UM componente parametrizado (regra #1113-discovery-11). Opção A do estudo
   estudos/familia-icones-mapa-2026-11-13/ (Maira, 13/11, MP-10 «Fica a A»): forma diz QUEM, glifo diz a SITUAÇÃO.
   pessoa = círculo · lugar de trabalho (tarefa, a planejar) = gota · cliente = quadrado · ponto do histórico = círculo pequeno.
   Técnico em tarefa = UM ícone: a gota da tarefa com a pessoa dentro e o nome embaixo; a tarefa dele não sai como pino à parte.
   MP-9 (ajuste, 13/11): o totalizador de clientes é o MESMO quadrado do cliente, com o número no lugar do glifo (mesma linguagem).

   Uso:
     var F = FamiliaIconesMapa();
     svg += F.desenha({ tipo, x, y, status, estado, tarefaStatus, numero, n, tempo, rotulo, selecionado, hover, id,
                        escala,      // 1/zoom: o ícone fica do mesmo tamanho na tela em qualquer zoom (padrão 1)
                        op,          // opacidade (esmaecido)
                        dados,       // { tar: 't1' } → data-tar="t1" (os cliques e dicas do mapa leem data-*)
                        cor, glifo   // só para tipo 'aplanejar' (a cor da situação «A planejar»)
                      });
     F.itensDoMapa({ tecnicos, tarefas }) → técnicos e tarefas → itens; quem está numa tarefa vira UM item só
   tipo: 'tarefa' (status: agendada | andamento | pausa | finalizada | atrasada) · 'aplanejar' · 'tecnico' (estado: deslocamento |
         tarefa | parado | semgps) · 'cliente' · 'clientes' (n) · 'rota' | 'inicio' | 'pausa' | 'parada' | 'semgps' | 'fim' (Ver rota).
   Contexto de mapa (Maira, 13/11, #1113-discovery-31, referência Google Maps): mesmas formas, glifos e cores; ×1,18 no tamanho,
   contorno branco por fora de toda forma (2,5), sombra projetada (SOMBRA) e, nas gotas, a sombra da ponta no chão (CHAO).
   Glifos: só os da fonte do leve (person, directions_car, schedule, location_off, pause, apartment, calendar_today, event_upcoming,
   progress_activity, check, warning, hourglass_empty). */
(function () {
  var TINTA = '#201136', CINZA = '#60606C', ACAO = '#5B45B0', CARD = '#5B4C94', BRANCO = '#fff';
  /* status do Colaborador (lista completa do Compositor, status-vigentes-compositor-2026-11-16.md, com as respostas #1116-discovery-41):
     estado do técnico no Mapa → texto, cor e glifo. GPS desligado é crítico: vermelho com warning, o ícone do crítico (como no card do Colaborador) */
  var COLAB = { tarefa: { cor: '#1D4ED8', glifo: 'progress_activity', texto: 'Em campo' }, deslocamento: { cor: '#60606C', glifo: 'directions_car', texto: 'Em movimento' },
    parado: { cor: '#60606C', glifo: 'hourglass_empty', texto: 'Parado' }, semgps: { cor: '#B91C1C', glifo: 'warning', texto: 'GPS desligado' } };
  /* 15/12 (SVC-1215-40, decisão do PM do Service; #1116-discovery-48): os outros status do Colaborador, para o técnico do Mapa dizer o mesmo que Colaboradores;
     16/12 (guardião do DS): as cores são as que a família já tem (o azul do «Em campo», o cinza do «Parado»), sem cor crua nova */
  COLAB.disponivel = { cor: COLAB.tarefa.cor, glifo: 'person', texto: 'Disponível' };
  COLAB.indisponivel = { cor: COLAB.parado.cor, glifo: 'event_busy', texto: 'Indisponível' };
  COLAB.semsinal = { cor: COLAB.parado.cor, glifo: 'signal_disconnected', texto: 'Sem sinal' };
  /* 16/11 (volta #1116-desenho-revisao-52; #1116-desenho-b-66): o status da OS (Tarefa) com a cor e o glifo da lista do Compositor
     (status-vigentes-compositor-2026-11-16.md › Tarefa): uma fonte só para os pinos de OS e para o técnico que está executando uma OS */
  var STATUS = {
    agendada: { cor: '#60606C', glifo: 'calendar_today', texto: 'Planejada' },
    andamento: { cor: '#1D4ED8', glifo: 'progress_activity', texto: 'Em andamento' },
    pausa: { cor: '#027AB8', glifo: 'pause', texto: 'Em pausa' },
    finalizada: { cor: '#15803D', glifo: 'check', texto: 'Finalizada' },
    atrasada: { cor: '#B91C1C', glifo: 'warning', texto: 'Atrasada' }
  };
  var DO_LEVE = { 'Planejada': 'agendada', 'Em andamento': 'andamento', 'Em pausa': 'pausa', 'Finalizada': 'finalizada', 'Atrasada': 'atrasada' };
  var ESTADO = { deslocamento: { glifo: 'directions_car', texto: 'Em movimento' }, parado: { glifo: 'schedule', texto: 'Parado' },
    semgps: { glifo: 'location_off', texto: 'GPS desligado' }, tarefa: { glifo: 'person', texto: 'Em campo' } };
  var HIST = { pausa: 'pause', parada: 'schedule', semgps: 'location_off', fim: 'directions_car', rota: '', inicio: '' };
  /* sombra do pino sobre o fundo e sombra da ponta no chão, como os pinos do Google Maps (CSS no próprio elemento: não depende de <defs>) */
  var SOMBRA = ' style="filter:drop-shadow(0 1.5px 1.5px rgba(32,17,54,.38))"', BORDA = 2.5;
  function chao(r) { return '<ellipse class="fim-chao" cx="0" cy="0" rx="' + (r * .62).toFixed(1) + '" ry="' + (r * .24).toFixed(1) + '" fill="rgba(32,17,54,.32)" style="filter:blur(1px)" pointer-events="none"/>'; }
  var GOTA = function (r) { var h = r * 1.9;
    return 'M0,0 C' + (-r * .27) + ',' + (-r * .73) + ' ' + (-r) + ',' + (-r * 1.09) + ' ' + (-r) + ',' + (-h) + ' A' + r + ',' + r + ' 0 1 1 ' + r + ',' + (-h) + ' C' + r + ',' + (-r * 1.09) + ' ' + (r * .27) + ',' + (-r * .73) + ' 0,0Z'; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gl(nome, tam, cor, x, y) {
    return '<text class="fim-g" x="' + (x || 0) + '" y="' + (y || 0) + '" text-anchor="middle" dominant-baseline="central" font-family="Material Symbols Rounded" font-size="' + tam +
      '" fill="' + cor + '" style="letter-spacing:0;font-weight:400;font-style:normal;text-transform:none">' + nome + '</text>'; }
  function num(t, tam, cor, y) { return '<text x="0" y="' + (y || 0) + '" text-anchor="middle" dominant-baseline="central" font-family="Inter,sans-serif" font-size="' + tam + '" font-weight="700" fill="' + cor + '">' + esc(t) + '</text>'; }
  function rotulo(t, y, sel) { if (!t) return ''; var w = String(t).length * 6.6 + 14;
    return '<rect x="' + (-w / 2) + '" y="' + y + '" width="' + w + '" height="18" rx="9" fill="' + (sel ? TINTA : BRANCO) + '" stroke="#D3C8EE"/>' +
      '<text x="0" y="' + (y + 13) + '" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="' + (sel ? BRANCO : TINTA) + '">' + esc(t) + '</text>'; }
  function tempo(t, y) { if (!t) return ''; var w = String(t).length * 6 + 10;
    return '<rect x="' + (-w / 2) + '" y="' + y + '" width="' + w + '" height="15" rx="7.5" fill="' + BRANCO + '" stroke="#D3C8EE"/><text x="0" y="' + (y + 11) + '" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="600" fill="' + TINTA + '">' + esc(t) + '</text>'; }
  function halo(cy, r, sel, hov) { return sel || hov ? '<circle class="fim-halo" cy="' + cy + '" r="' + r + '" fill="' + (sel ? 'rgba(91,69,176,.28)' : 'rgba(91,69,176,.14)') + '"/>' : ''; }
  function gota(o, r, cor, miolo) {
    return chao(r) + halo(-r * 1.9, r + 9, o.selecionado, o.hover) + '<path class="fim-forma" d="' + GOTA(r) + '" fill="' + cor + '" stroke="' + (o.selecionado ? TINTA : BRANCO) + '" stroke-width="' + (o.selecionado ? 2.8 : BORDA) + '"' + SOMBRA + '/>' + miolo; }
  /* quadrado do cliente: o mesmo para um cliente (glifo) e para o grupo (número); o grupo cresce para caber o número e ganha a mancha */
  function quadrado(o, lado, miolo) { var m = lado / 2;
    var M = m + BORDA; return halo(0, m + 8, o.selecionado, o.hover) + '<rect class="fim-forma" x="' + (-M) + '" y="' + (-M) + '" width="' + (2 * M) + '" height="' + (2 * M) + '" rx="7" fill="' + BRANCO + '"' + SOMBRA + '/>' +
      '<rect x="' + (-m) + '" y="' + (-m) + '" width="' + lado + '" height="' + lado + '" rx="5" fill="' + BRANCO + '" stroke="' + TINTA + '" stroke-width="' + (o.selecionado ? 2.6 : 1.6) + '"/>' + miolo; }
  /* círculo claro: disco branco por fora (contorno + sombra) e o círculo do ícone por cima */
  function disco(r, fill, traco, larg, tracejado) { return '<circle class="fim-forma" r="' + (r + BORDA) + '" fill="' + BRANCO + '"' + SOMBRA + '/>' +
    '<circle r="' + r + '" fill="' + fill + '" stroke="' + traco + '" stroke-width="' + larg + '"' + (tracejado ? ' stroke-dasharray="' + tracejado + '"' : '') + '/>'; }

  var A = {
    tarefa: function (o) { var S = STATUS[o.status] || STATUS.agendada, r = 13;
      return gota(o, r, S.cor, o.numero != null && o.status === 'agendada' ? num(o.numero, 13, BRANCO, -r * 1.9) : gl(S.glifo, 16, BRANCO, 0, -r * 1.9)); },
    aplanejar: function (o) { var r = 13; return gota(o, r, o.cor || 'var(--status-amarelo)', gl(o.glifo || 'event_upcoming', 16, BRANCO, 0, -r * 1.9)); },
    /* 16/11 (Maira, pedido 174614, #1116-discovery-64: «Devem ser um icone só, com a cor e icone conforme definido no compositor de card, aba 1,
       status» · «os icones dessa lista todos devem ter forma redondo como no padrão definido. Eles só ficam com formato de localizador assim
       quando estao no mapa»; #1116-desenho-b-61): o técnico é UM ícone, com a cor e o glifo do status do Colaborador (COLAB, abaixo).
       No mapa, a gota (localizador); na lista e no card (icone(), o.lista), o círculo cheio. Sai o par pessoa + selo do estado */
    /* 16/11 (Maira, #1116-discovery-70: «O unico momento que o status da OS e do Colaborador podem gerar conflito, é quando ele esta executando
       uma tarefa, ai o status que deve aparecer é o da tarefa»; #1116-desenho-b-65): executando (estado tarefa), a cor e o glifo são os da OS
       (STATUS, os mesmos dos pinos de OS: em andamento, em pausa, atrasada) */
    tecnico: function (o) { var C = o.estado === 'tarefa' ? (STATUS[o.tarefaStatus] || STATUS.andamento) : (COLAB[o.estado] || COLAB.parado), sel = o.selecionado;
      if (o.lista) return disco(17, C.cor, C.cor, 0) + gl(C.glifo, 20, BRANCO);
      var r = 15; return gota(o, r, C.cor, gl(C.glifo, 18, BRANCO, 0, -r * 1.9)) + rotulo(o.rotulo, 7, sel); },
    cliente: function (o) { return quadrado(o, 26, gl('apartment', 18, TINTA)); },
    clientes: function (o) { var n = o.n || 1, lado = n > 99 ? 34 : n > 9 ? 30 : 28, f = Math.min(1, o.forca != null ? o.forca : Math.sqrt(n / 12));
      return (o.semMancha ? '' : '<circle class="fim-mancha" r="' + (22 + 30 * f).toFixed(1) + '" fill="url(#fim-calor)" opacity="' + (0.45 + 0.45 * f).toFixed(2) + '" pointer-events="none"/>') +
        quadrado(o, lado, num(n, 13, TINTA)); },
    historico: function (o) {
      if (o.tipo === 'rota' || o.tipo === 'inicio') return '<circle class="fim-forma" r="6" fill="' + (o.tipo === 'inicio' ? BRANCO : ACAO) + '" stroke="' + (o.tipo === 'inicio' ? ACAO : BRANCO) + '" stroke-width="' + BORDA + '"' + SOMBRA + '/>';
      var sg = o.tipo === 'semgps', fim = o.tipo === 'fim';
      return halo(0, 17, o.selecionado, o.hover) + disco(10.5, fim ? TINTA : BRANCO, sg ? CINZA : TINTA, 1.6, sg ? '2.5 2.5' : '') +
        gl(HIST[o.tipo], 14, fim ? BRANCO : TINTA) + tempo(o.tempo, 15); }
  };

  function rotuloAria(o) {
    if (o.aria) return o.aria;
    if (o.tipo === 'tarefa') return 'Tarefa ' + (STATUS[o.status] || STATUS.agendada).texto.toLowerCase() + (o.rotulo ? ' · ' + o.rotulo : '');
    if (o.tipo === 'aplanejar') return 'A planejar' + (o.rotulo ? ' · ' + o.rotulo : '');
    if (o.tipo === 'tecnico') return 'Técnico ' + (o.rotulo || '') + ' · ' + (o.estado === 'tarefa' ? (o.tarefaStatus ? 'OS ' + (STATUS[o.tarefaStatus] || STATUS.andamento).texto.toLowerCase() : COLAB.tarefa.texto.toLowerCase()) : (COLAB[o.estado] || COLAB.parado).texto.toLowerCase());
    if (o.tipo === 'clientes') return o.n + ' clientes nesta área';
    if (o.tipo === 'cliente') return 'Cliente ' + (o.rotulo || '');
    return ({ rota: 'Ponto da rota', inicio: 'Início do dia', pausa: 'Pausa', parada: 'Parada', semgps: 'Sem sinal de GPS', fim: 'Última coordenada' })[o.tipo] + (o.tempo ? ' · ' + o.tempo : '');
  }

  window.FamiliaIconesMapa = function () {
    function desenha(o) {
      o = o || {}; var corpo;
      if (A[o.tipo]) corpo = A[o.tipo](o); else if (HIST.hasOwnProperty(o.tipo)) corpo = A.historico(o); else return '';
      var k = o.escala != null && o.escala !== 1 ? ' scale(' + (+o.escala).toFixed(4) + ')' : '', hv = o.hover && !o.selecionado ? ' scale(1.12)' : '';
      var da = ''; if (o.dados) Object.keys(o.dados).forEach(function (c) { da += ' data-' + c + '="' + esc(o.dados[c]) + '"'; });
      return '<g class="fim' + (o.classe ? ' ' + o.classe : '') + '" data-fim-tipo="' + o.tipo + '" data-fim-id="' + esc(o.id || '') + '"' + da + (o.selecionado ? ' data-fim-sel="1"' : '') +
        (o.op != null ? ' opacity="' + o.op + '"' : '') + (o.estatico ? ' aria-hidden="true"' : ' role="button" tabindex="0" aria-label="' + esc(rotuloAria(o)) + '"') + ' transform="translate(' + (+o.x || 0).toFixed(1) + ',' + (+o.y || 0).toFixed(1) + ')' + k + hv + '"' + (o.estatico ? '' : ' style="cursor:pointer"') + '>' + corpo + '</g>';
    }
    /* 13/11 (Maira, pedido 163856: «o icone que aparece na lista, no mapa e no resumo, deveria ser o mesmo… Basta um»): o MESMO ícone do
       mapa num <svg> próprio, para a lista de técnicos e o card do técnico. Estático (sem foco nem clique), sem rótulo, sem sombra no chão. */
    function icone(o, tam) {
      o = Object.assign({}, o, { x: 0, y: 0, rotulo: '', estatico: true, escala: 1, hover: false, selecionado: false });
      if (o.tipo === 'tecnico') o.lista = true; /* na lista e no card, o técnico é o círculo (pedido 174614) */
      var gt = o.tipo === 'tarefa' || o.tipo === 'aplanejar';
      var vb = o.tipo === 'tecnico' ? '-20 -20 40 40' : gt ? '-20 -44 40 46' : '-23 -27 50 50'; /* gota: da ponta (0) ao topo (-1,9r - r); círculo: disco 17 + borda + selo do estado (14,-14) */
      return '<svg class="fim-ic" width="' + tam + '" height="' + tam + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + desenha(o).replace(/<ellipse class="fim-chao"[^>]*\/>/, '') + '</svg>';
    }
    /* técnico «em atendimento» com tarefa Em andamento, Em pausa ou Atrasada = UM item (tipo técnico, estado tarefa) no lugar da tarefa */
    function tarefaAtual(t, tarefas) { if (t.s !== 'atend') return null; var em = function (re) { return t.ts.filter(function (id) { return tarefas[id] && re.test(tarefas[id].s); })[0]; }; return em(/^Em andamento$/) || em(/^(Em pausa|Atrasada)$/) || null; } /* 17/11 (dado do Mapa pela base, #1117-discovery-41 c): a que ele executa é a «Em andamento»; só sem ela, a pausada ou atrasada */
    function itensDoMapa(d) {
      var usadas = {}, out = [];
      (d.tecnicos || []).forEach(function (t) { var atual = t.s === 'atend' ? tarefaAtual(t, d.tarefas) : null; /* SVC-1215-40: só o «Em campo» fica no lugar da OS; os outros status do Colaborador ficam na posição dele */
        if (atual) { usadas[atual] = 1; var x = d.tarefas[atual];
          out.push({ tipo: 'tecnico', estado: 'tarefa', tarefaStatus: null /* SVC-1215-40: o técnico na OS está «Em campo»; «Em pausa» e «Em andamento» são da OS */, id: t.id, tarefa: atual, rotulo: t.c, x: x.p[0], y: x.p[1] }); }
        else out.push({ tipo: 'tecnico', estado: ({ desl: 'deslocamento', parado: 'parado', gps: 'semgps', atend: 'parado', disp: 'disponivel', indisp: 'indisponivel', semsinal: 'semsinal' })[t.s], id: t.id, rotulo: t.c, x: t.p[0], y: t.p[1] });
      });
      Object.keys(d.tarefas || {}).forEach(function (id) { if (usadas[id]) return; var x = d.tarefas[id];
        out.unshift({ tipo: 'tarefa', status: DO_LEVE[x.s] || 'agendada', id: id, rotulo: x.t, x: x.p[0], y: x.p[1] }); });
      return out;
    }
    var defs = '<defs><radialGradient id="fim-calor"><stop offset="0" stop-color="' + CARD + '" stop-opacity=".55"/><stop offset=".55" stop-color="' + CARD + '" stop-opacity=".22"/><stop offset="1" stop-color="' + CARD + '" stop-opacity="0"/></radialGradient></defs>';
    return { desenha: desenha, icone: icone, itensDoMapa: itensDoMapa, tarefaAtual: tarefaAtual, defs: defs, status: STATUS, doLeve: DO_LEVE, estados: ESTADO,
      glifos: ['person', 'directions_car', 'schedule', 'location_off', 'pause', 'apartment', 'event_available', 'event_upcoming', 'progress_activity', 'check_circle', 'warning'] };
  };
})();
