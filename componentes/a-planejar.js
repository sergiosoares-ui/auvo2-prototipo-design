/* Componente «A planejar» (Maira, 11/11, #1111-discovery-6): o MESMO organismo no Calendário e no Mapa.
   - Topo no mesmo padrão da Lista de técnicos (../lista-tecnicos-componente-2026-11-11/lista-tecnicos.js), Maira 11/11 ~17h:
     1) título com contagem e ✕ fechar; 2) busca com o botão de filtro (ícone + contador) à direita, na mesma linha (7ª rodada);
     3) linha de controles: botão-menu «Agrupar: Nenhum ▾» e, no Mapa, o interruptor «No mapa» à direita; nada cortado em 320px.
     «Selecionar todas» fica na barra do lote, que aparece quando há item marcado.
   - Mesma caixa da Lista de técnicos: a classe comum .painel-lateral (6ª rodada) e as mesmas alturas das três linhas do topo.
   - Item com o status «A planejar»: ícone cinza; amarelo ao passar o mouse e enquanto o item está escolhido ou marcado
     (4ª rodada; a tela é avisada por aoMarcar(ids) para fixar o pino). Sem «Agendar» no item desde 18/11 (pedido 100703): fica no ⋮.
   - Seleção e ação em lote («Roteirizar», «Atribuir a um técnico») no Calendário e no Mapa (Maira 11/11 ~17h); arrastar só no Calendário.
   - Só no Mapa: «Mostrar no mapa».
   - 8ª rodada: a linha de opções é a barra de ferramentas da lista Agenda › A planejar (protótipo leve, produto/v1/json:
     telas/a-planejar.json e motor.js › barraLista) em MODO COMPACTO. 9ª rodada: busca + ⋯ «Mais opções» numa linha;
     embaixo «Agrupar: … ▾», Filtros (funil, painel flutuante que não empurra a lista) e, no Mapa, «No mapa». O ⋯ tem as opções da lista (Importar, Exportar, Visualização,
     Ação em lote, Configurações, Relatório, —, Lixeira) e cada uma avisa a tela por aoMais(opção). O filtro tem os campos
     da lista (Técnicos, Equipes, Situação; capturas-a-planejar.json › Visualização › «Filtros que já vêm marcados»).
     «Agrupar por: Origem» (era «Tipo» até 19/11) usa os indicadores da lista (PMOC, Manutenção, Projetos, Tarefas avulsas) como grupos.
   - 11/11 noite: os MESMOS filtros e opções da lista A planejar. Linha de controles em ícones, na ordem da barra da lista:
     Filtros (funil), Agrupar (camadas), Ordenar (setas), Período (calendário) e, no Mapa, «No mapa»; ⋯ na linha da busca.
     Filtro flutuante em uma coluna (rótulo em cima): Status, Palavra-chave, Aberta por, Data de abertura, Tipo de OS,
     Equipe, Prioridade, Grupo de clientes; «Filtro avançado» / «Ocultar filtro avançado» com Incluir («Mostrar só o que bate
     com») e Excluir («Esconder o que bate com»), «+ Adicionar regra» (campo, condição é/não é/contém/começa com, valor, ×),
     como a v142 (v1-padrao-telas2-r110.js). Ordenar: Prioridade, Data, Cliente, Valor, Criação (mais recente), Alfabética.
     Período: Dia, Semana, Mês, Todo o período (capturas-a-planejar.json › Visualização). Grupos: cabeçalho comum (plGrupo).
   As ações abrem as abas que já existem na lista (#1111-discovery-4); este componente não desenha aba.
   Uso: var ap = APlanejar(elemento, opcoes); ap.render(); */
(function () {
  var ICP = '<path d="M8 2v4M16 2v4M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8M3 10h18M16 19h6M19 16v6"/>';
  /* 12/11 (Maira, #1112-discovery-41): glifos Material Symbols Rounded cheio no lugar do traço do Lucide; o ic() abaixo não muda */
  var ICN = {
    x: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">close</text>',
    busca: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">search</text>',
    /* filtro e agrupar: os ícones da barra da lista (produto/v1/json/ds/icones.json) */
    agrupar: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">layers</text>',
    filtro: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">filter_alt</text>',
    ordenar: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">swap_vert</text>',
    periodo: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">calendar_today</text>',
    mais: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">more_horiz</text>',
    /* indicadores da lista A planejar (telas/a-planejar.json › indicadores) */
    pmoc: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">shield</text>',
    manutencao: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">build</text>',
    projetos: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">grid_view</text>',
    tarefa: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">event_available</text>',
    cv: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">expand_more</text>',
    ok: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">check</text>',
    ap: ICP
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICN[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* «clique fora» pelo caminho do evento (composedPath): o componente redesenha a coluna no próprio clique, e o alvo sai do
     DOM; el.contains(alvo) daria falso e o painel fecharia no mesmo clique que o abriu (bug visto no navegador, 11/11) */
  function dentro(e, no) { var p = e.composedPath ? e.composedPath() : null; return p && p.length ? p.indexOf(no) >= 0 : no.contains(e.target); }
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  /* 16/12 SVC-1216-85 (PM do Service): a duração vai marcada data-hora="duracao", para o formato da hora da conta (motor/14i-formato-hora.js) não a ler como hora do dia */
  function hm(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
  var AGRUPAR = [['', 'Nenhum'], ['origem', 'Origem'], ['tec', 'Técnico'], ['eq', 'Equipe'], ['c', 'Cliente']];
  var SEM = { tec: 'Sem técnico', eq: 'Sem equipe' };
  /* 19/11 (Maira, 18/11, ficha vale-hoje/tipo-de-os-e-origem: «origem nós que temos as possibilidades, nao sao editaveis pelo cliente. E Tipo de OS é o cliente que define»):
     Origem = lista fixa nossa (PMOC, Manutenção, Projeto, Avulsa), na ordem e com o ícone dos indicadores; o agrupar que usa estes grupos chama-se «Origem».
     O campo «tipo» do item é o Tipo de OS (cadastro do cliente) e nunca vira origem. id «Tarefas» fica (chave de grupo recolhido) */
  var TIPOS = [{ id: 'PMOC', rotulo: 'PMOC', icone: 'pmoc' }, { id: 'Manutenção', rotulo: 'Manutenção', icone: 'manutencao' },
    { id: 'Projeto', rotulo: 'Projeto', icone: 'projetos' }, { id: 'Tarefas', rotulo: 'Avulsa', icone: 'tarefa' }];
  function origemDe(p) { var x = String(p.origem || p.o || ''); return /^PMOC/.test(x) ? 'PMOC' : /^Manutenção/.test(x) ? 'Manutenção' : /^Projeto/.test(x) ? 'Projeto' : 'Tarefas'; }
  /* ⋯ «Mais opções» da lista A planejar (mesmo texto e ordem; '-' = separador) */
  var MAIS = ['Importar', 'Exportar', 'Visualização', 'Ação em lote', 'Cadastros e configurações', 'Relatório', '-', 'Lixeira']; /* 16/11 (#1111-discovery-43, «os mesmos … opções»): o nome do ⋯ da Lista (AJ-2) */
  /* filtro: os campos da lista A planejar, com as opções de lá (e as do dado do estudo que faltarem) */
  function semEquipe(x) { return String(x || '').replace(/^Equipe /, ''); }
  /* filtro da lista A planejar: campos, textos e opções da lista (Relatório › Filtros e Visualização da v142 capturados) */
  var PRIO = ['Alta', 'Média', 'Baixa']; /* 16/12 (SVC-1216-120, AT-9639): as três do Auvo 1; a «Normal» saiu, e a OS sem prioridade conta como «Média» */
  function tipoTarefa(p) { if (p.tt) return p.tt; if (p.tipo) return p.tipo; var t = p.t + ' ' + p.o; return /dutos/i.test(t) ? 'Limpeza de dutos' : /Instala/.test(t) ? 'Instalação' : /Vistoria|Visita/.test(t) ? 'Visita técnica' : /Preventiva|PMOC/.test(t) ? 'Preventiva' : 'Corretiva'; } /* 19/11: o Tipo de OS do item; origem (PMOC, Projeto) nunca é tipo */
  function abertura(p) { var d = p.abertura || 0; return d === 0 ? 'Hoje' : d <= 7 ? 'Últimos 7 dias' : d <= 30 ? 'Últimos 30 dias' : 'Há mais de 30 dias'; }
  var FILTROS = [
    ['kw', 'Palavra-chave', 'Todas', ['Chiller', 'Hospitalar'], function (p) { return p.kw || ''; }],
    ['ab', 'Aberta por', 'Todos', ['Valmir Dias', 'Marina Costa'], function (p) { return p.aberta || ''; }],
    ['dt', 'Data de abertura', 'Qualquer data', ['Hoje', 'Últimos 7 dias', 'Últimos 30 dias', 'Há mais de 30 dias'], abertura, true],
    ['tt', 'Tipo de OS', 'Todos', ['Preventiva', 'Higienização', 'Limpeza de dutos', 'Corretiva', 'Instalação', 'Visita técnica', 'Garantia/retorno'], tipoTarefa],
    ['eq', 'Equipe', 'Todas', ['Climatização', 'Elétrica', 'Obras civis'], function (p) { return semEquipe(p.eq); }],
    ['pr', 'Prioridade', 'Todas', PRIO, function (p) { return p.prio || 'Média'; }],
    ['gc', 'Grupo de clientes', 'Todos', ['Rede de lojas', 'Condomínios', 'Sem grupo'], function (p) { return p.grupo || 'Sem grupo'; }]
  ];
  /* 16/11 (#1111-discovery-43, Maira: «Os filtros e opçoes desse componente devem ser os mesmo da tela de a planejar no modo lista»; #1116-desenho-a-5):
     os campos que a Lista tem e a coluna não tinha. Opções e texto = os da Lista (telas/filtros.json › hoje › extras). O filtro usa o MESMO mapa
     da Lista (filtros.json › hoje › f, chave «aplanejar:<id>»): campo que lá não tem dado fica só visual aqui também, como na Lista. */
  var FONTE_LISTA = 'hoje';
  function filLista(ch) { if (ch === null) return null; /* 27/11 CAL-MAIS: sem chave (lista que não é a A planejar) não usa o mapa da Lista */ var g = window.MOTOR_FILTROS; return (g && g(FONTE_LISTA)) || null; }
  /* 19/11 (#1111-discovery-43, «Os filtros e opçoes desse componente devem ser os mesmo da tela de a planejar no modo lista»; robô do livro
     aplanejar-filtros, #1118-desenho-a-2 (c)): sem «Status» (a Lista com o indicador A planejar não tem), opções sem as que vinham do dado
     (Equipe «Refrigeração» saía daí) e cada campo filtra pelo MESMO mapa da Lista (filtros.json › hoje › f); sem o mapa, vale a regra local. */
  FILTROS.forEach(function (f) { f[6] = f[1]; f[7] = 1; });
  ['Técnico', 'Motivo de pausa', 'Ausência', 'Garantia do equipamento', 'Recorrência', 'Motivo de ausência ou reagendamento'].forEach(function (rot, i) {
    FILTROS.push(['lx' + i, rot, 'Todos', [], null, false, rot]);
  });
  /* 19/11 (Maira, 18/11: «origem nós que temos as possibilidades, nao sao editaveis pelo cliente»; #1111-discovery-43): «Origem», lista fixa nossa,
     no mesmo lugar e com as mesmas opções da Lista (filtros.json › hoje › f.Origem e extras, gera-hoje.mjs); sem o mapa, o origemDe local */
  FILTROS.push(['or', 'Origem', 'Todas', ['Projeto', 'PMOC', 'Manutenção', 'Avulsa'], function (p) { var o = origemDe(p); return o === 'Tarefas' ? 'Avulsa' : o; }, false, 'Origem', 1]);
  function opsLista(f, todos, ch) { var j = filLista(ch);
    if (f[7]) { var m = j && j.f && j.f[f[6]]; if (!m) return f[3].slice(); if ((j.dinamicos || []).indexOf(f[6]) < 0) return Object.keys(m); /* 19/11, UMA FONTE: as opções são as do mapa da Lista (filtros.json › hoje › f); a lista fixa daqui só vale sem ele. A dinâmica (Palavras-chave) = a que tem item na coluna, como a Lista */
      var tem = {}; (todos || []).forEach(function (p) { tem[(ch || 'aplanejar:') + p.id] = 1; }); return Object.keys(m).filter(function (o) { return m[o].some(function (x) { return tem[x]; }); }); }
    var x = j && (j.extras || []).filter(function (e) { return e.rot === f[6]; })[0]; return x ? x.ops.slice() : []; }
  function bateLista(f, p, v, ch) { var j = filLista(ch), m = j && j.f && j.f[f[6]]; if (!m) return f[7] ? (f[5] ? bateData(p, v) : f[4](p) === v) : true; /* sem dado na Lista: só visual */ return (m[v] || []).indexOf((ch || 'aplanejar:') + p.id) >= 0; }
  function temDadoLista(f, ch) { var j = filLista(ch); return !f[6] || !!f[7] || !!(j && j.f && j.f[f[6]]); }
  /* «Data de abertura»: as faixas são cumulativas (Últimos 30 dias inclui os 7) */
  function bateData(p, v) { var d = p.abertura || 0; return v === 'Hoje' ? d === 0 : v === 'Últimos 7 dias' ? d <= 7 : v === 'Últimos 30 dias' ? d <= 30 : d > 30; }
  var CAMPOS_AV = ['Cliente', 'Tipo de OS', 'Técnico', 'Palavra-chave', 'Prioridade'], CONDS = ['é', 'não é', 'contém', 'começa com'];
  function textoAv(p, campo) { return campo === 'Cliente' ? p.c : campo === 'Tipo de OS' ? tipoTarefa(p) : campo === 'Técnico' ? (p.tec || '') : campo === 'Palavras-chave' ? (p.kw || '') : (p.prio || 'Média'); }
  function bateAv(r, p) { var v = norm(r.valor); if (!v) return null; var tx = norm(textoAv(p, r.campo)); return r.cond === 'é' ? tx === v : r.cond === 'não é' ? tx !== v : r.cond === 'começa com' ? tx.indexOf(v) === 0 : tx.indexOf(v) >= 0; }
  var ORDENAR = [['', 'Prioridade'], ['data', 'Data'], ['c', 'Cliente'], ['v', 'Valor'], ['cri', 'Criação (mais recente)'], ['alf', 'Alfabética']];
  var PERIODO = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['', 'Todo o período']];

  /* .ap-cab, .ap-busca-ln, .ap-ctl e os controles usam os mesmos valores da Lista de técnicos (.ltec-*) */
  /* Caixa comum das colunas laterais (Maira 11/11, 6ª rodada): A planejar e Lista de técnicos usam a MESMA classe, no mesmo
     nível do DOM (filho direto do palco). Regra única, injetada uma vez por quem carregar primeiro. */
  /* estilo: ds/lista-em-coluna.css (L6, 24/11; era injetado aqui num <style>) */
  /* Cabeçalho de grupo comum (Maira 11/11): sanfona, sem ícone, faixa bege com rótulo em caixa alta pequena + contagem,
     chevron do DS à direita (ChevronDown aberto / ChevronRight fechado). Um só desenho para A planejar e Lista de técnicos. */
  if (!window.plGrupo) window.plGrupo = function (attrs, rotulo, n, aberto) {
    return '<button type="button" class="pl-grupo" ' + attrs + ' aria-expanded="' + !!aberto + '"><span class="pl-gn">' + rotulo + '</span><span class="pl-gc">' + n + '</span>' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (aberto ? 'm6 9 6 6 6-6' : 'm9 18 6-6-6-6') + '"/></svg></button>';
  };

  window.APlanejar = function (el, o) {
    /* o: { itens: fn → [ {id,t,c,o,d,tec,eq} ], lote: [acoes] | null, mostrarNoMapa: {valor} | null, arrastar: bool,
            selecionado: fn → id, aoMais(opção do ⋯), aoMarcar(ids) (marcou ou desmarcou para o lote), aoAgendar(id), aoEscolher(id), aoLote(acao, ids), aoMostrar(bool), aoFechar(), aoPassar(id|null) } */
    var S = { busca: '', agr: '', ord: '', per: '', fech: {}, marc: {}, filtro: {}, av: { inc: [], exc: [] }, modo: 'simples', loteOn: false, fpop: null, menu: null, menuTipo: '', mais: null };
    /* 13/11 (Maira, #1113-discovery-17 itens 3 e 4): cabeçalho, recolher/expandir e a chave «No mapa» vêm do organismo único
       Lista_em_coluna (componentes/lista-em-coluna.js). Com o.aoRecolher a coluna só encolhe (Mapa); sem ele, o ✕ fecha (Calendário).
       A chave «No mapa» subiu da linha de controles para o lado do título. */
    /* 27/11 CAL-MAIS (pedido 183458, Maira: «Abra as terefas daquele dia na aba lateral dentro de um componente como esse , adaptado para listar
       tarefas e filtrar tarefas, porem seguindo o padrão desse componente.»): o MESMO organismo, parametrizado por quem chama. Sem estes parâmetros,
       nada muda (a A planejar do Calendário e do Mapa). o.titulo e o.iconeCab: o cabeçalho; o.icone(p) e o.linhaItem(p) → [linha 1, linha 2]: o item;
       o.menuChave: prefixo da chave do ⋮ e do mapa de filtros da Lista ('aplanejar:' por omissão; null = sem ⋮ e filtro pela regra local);
       o.status(p): acrescenta o filtro «Status» no topo do painel de filtros. */
    /* 04/12 (varredura da Agenda, CAL-20; PM do Service): mais parâmetros de quem chama, para a coluna «OS de <dia>» do Mês não herdar o que é da
       A planejar. Sem eles nada muda (A planejar do Mapa e do Calendário). o.textos: troca textos do cabeçalho (ex.: fechar); o.semPeriodo: sem o botão
       «Período» (a coluna já é de um dia só); o.ordenar: as opções do «Ordenar por» (a 1ª, de chave '', é a padrão) e o.ordemPadrao(a, b): a conta dela;
       o.mais: as opções do ⋯ da coluna. */
    var CH = o.menuChave === undefined ? 'aplanejar:' : o.menuChave;
    var FIL = o.status ? [['st', 'Status', 'Todos', [], function (p) { return o.status(p) || ''; }, false]].concat(FILTROS) : FILTROS;
    var LEC = window.ListaEmColuna(el, { lado: o.lado || 'direita', icone: o.iconeCab || ic('ap', 16), get titulo() { return typeof o.titulo === 'function' ? o.titulo() : (o.titulo || 'A planejar'); }, classeCab: 'ap-cab', classeN: 'ap-n',
      attrs: { recolher: 'data-ap-fecha', fechar: 'data-ap-fecha' }, recolhida: function () { return !!(o.recolhida && o.recolhida()); },
      noMapa: o.mostrarNoMapa ? o.mostrarNoMapa.valor : null, aoNoMapa: function (v) { o.aoMostrar && o.aoMostrar(v); },
      textos: Object.assign({ recolher: 'Recolher A planejar', fechar: 'Fechar A planejar', dicaNoMapa: 'Ligada: as OS da lista aparecem no mapa. Desligada: a OS aparece no mapa com o mouse sobre ela na lista.' }, o.textos || {}),
      aoRecolher: o.aoRecolher || null, aoFechar: o.aoRecolher ? null : o.aoFechar, aoExpandir: function () { o.aoExpandir && o.aoExpandir(); } });
    function marcou() { o.aoMarcar && o.aoMarcar(Object.keys(S.marc)); }
    function nAv() { return S.av.inc.concat(S.av.exc).filter(function (r) { return r.valor; }).length; }
    /* 12/11 (Maira, #1112-discovery-13 item 4): o filtro avançado SOBREPÕE o simples (modo avançado × modo simples); vale só o do modo ativo */
    function nFiltros() { return S.modo === 'av' ? nAv() : FIL.filter(function (f) { return S.filtro[f[0]] && temDadoLista(f, CH); }).length; } /* conta só o campo que filtra, como a Lista */
    function itens() {
      var q = norm(S.busca);
      return o.itens().filter(function (p) {
        if (q && norm(p.t + ' ' + p.c + ' ' + p.o + ' ' + (p.tipo || '') + ' ' + (p.tec || '') + ' ' + (p.eq || '')).indexOf(q) < 0) return false;
        if (S.modo !== 'av' && !FIL.every(function (f) { var v = S.filtro[f[0]]; return !v || (f[6] ? bateLista(f, p, v, CH) : f[5] ? bateData(p, v) : f[4](p) === v); })) return false;
        if (S.per && !bateData(p, S.per === 'dia' ? 'Hoje' : S.per === 'semana' ? 'Últimos 7 dias' : 'Últimos 30 dias')) return false;
        var inc = S.av.inc.map(function (r) { return bateAv(r, p); }).filter(function (x) { return x !== null; }), exc = S.av.exc.map(function (r) { return bateAv(r, p); }).filter(function (x) { return x !== null; });
        return S.modo !== 'av' || ((!inc.length || inc.every(Boolean)) && !exc.some(Boolean));
      }).sort(function (a, b) {
        var k = S.ord;
        if (!k && o.ordemPadrao) return o.ordemPadrao(a, b);
        if (k === 'data' || k === 'cri') return (a.abertura || 0) - (b.abertura || 0);
        if (k === 'c') return a.c.localeCompare(b.c, 'pt-BR');
        if (k === 'v') return (b.v || 0) - (a.v || 0);
        if (k === 'alf') return a.t.localeCompare(b.t, 'pt-BR');
        return PRIO.indexOf(a.prio || 'Média') - PRIO.indexOf(b.prio || 'Média');
      });
    }
    /* 02/12 MODO-OBJ: a ponta do card da Lista leva a classe do disco da coluna (.ap-p: tamanhos aberta e recolhida, robô colunas-recolhidas) */
    function pontaAp(pc) { return pc.ponta.replace('<span data-ds-zona="ponta"', '<span class="ap-p" data-ds-zona="ponta"'); }
    /* o nome do status vai como <span> na linha do item: o <b> da Lista pegaria o negrito da linha (.lec-m .o b) e passaria por título (robô hoje-e-setas) */
    function statusAp(pc) { return pc.status.replace(/^<b\b/, '<span').replace(/<\/b>$/, '</span>'); }
    function linha(p) {
      var m = !!S.marc[p.id], sel = o.selecionado && o.selecionado() === p.id;
      /* 19/11 (Maira, 18/11, ficha vale-hoje/tipo-de-os-e-origem): título exibido com o Tipo de OS, pela regra única do núcleo (window.tituloOS); p.t segue sendo o dado */
      var tv = window.tituloOS ? window.tituloOS(p.tt || p.tipo, p.t) : p.t;
      /* 18/11 (Maira, pedido 100703: «Tire o botão agendar desse card da lista em coluna, e deixe só o menu de 3 pontos. Padronize esse card como
         o card de lista em coluna, como um componente.»): o item é o da Lista em coluna (ListaEmColuna.item), o mesmo da coluna de técnicos; sem
         «Agendar» no item: fica só o ⋮, com o MESMO menu do card A planejar da Lista (motor.menuDoCard, chave aplanejar:<id>; pedido 144443),
         onde «Agendar» continua. */
      /* 27/11 END-INC-CAL: o.critico(p) marca o item crítico (classe crit) e o.tag(p) devolve o texto da tag vermelha (DS: .mt-et), numa linha a mais;
         sem os dois, nada muda (a A planejar do Mapa e a do Calendário de antes) */
      var crit = !!(o.critico && o.critico(p)), tg = o.tag ? o.tag(p) : '';
      /* 02/12 MODO-OBJ (#1201-discovery-37): ponta, status e cor vêm do card da Lista (MOTOR_EXT.pontaDoCard, pela mesma chave do ⋮); a cor vai no
         item (data-cor) e as regras do card (card.css, ds-correcoes.css) pintam a ponta e o nome do status. Sem card (outra lista): como antes */
      var pc = !o.icone && CH !== null && window.MOTOR_EXT && window.MOTOR_EXT.pontaDoCard ? window.MOTOR_EXT.pontaDoCard(CH + p.id) : null;
      return window.ListaEmColuna.item({ classe: 'ap-it' + (sel ? ' sel' : '') + (m ? ' marc' : '') + (crit ? ' crit' : ''), classeM: 'ap-m',
        attrs: 'data-ap-it="' + p.id + '"' + (pc ? ' data-cor="' + esc(pc.cor) + '"' : '') + (o.arrastar ? ' draggable="true" data-p="' + p.id + '"' : ''),
        antes: o.lote && S.loteOn ? '<input type="checkbox" class="ap-cx" data-ap-marca="' + p.id + '"' + (m ? ' checked' : '') + ' aria-label="Selecionar ' + esc(tv) + '">' : '',
        icone: o.icone ? o.icone(p) : pc ? pontaAp(pc) : '<span class="ap-p" title="A planejar">' + ic('ap', 16) + '</span>', titulo: tv,
        linhas: (pc ? [statusAp(pc)] : []).concat(o.linhaItem ? o.linhaItem(p) : [esc(p.c), esc(p.o) + ' · <span data-hora="duracao">' + hm(p.d) + '</span>' + (p.tec ? ' · ' + esc(p.tec) : '')]).concat(tg ? ['<span class="mt-et" title="' + esc(tg) + '">' + esc(tg) + '</span>'] : []),
        mais: CH !== null && window.MOTOR_EXT && window.MOTOR_EXT.menuDoCard ? { attr: 'data-ap-itmais="' + p.id + '"', rotulo: 'Mais ações de ' + tv, classe: 'ap-mais' } : null });
    }
    function painelFiltro() {
      var todos = o.itens(), h = '';
      if (S.modo !== 'av') h = FIL.map(function (f) {
        var vs = f[6] ? opsLista(f, todos, CH) : f[3].slice(); if (!f[5] && !f[6]) todos.forEach(function (p) { var v = f[4](p); if (v && vs.indexOf(v) < 0) vs.push(v); });
        return '<label>' + f[1] + '<select data-ap-filtro="' + f[0] + '" aria-label="' + esc(f[1]) + '"><option value="">' + f[2] + '</option>' + vs.map(function (v) { return '<option' + (S.filtro[f[0]] === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select></label>';
      }).join('');
      if (S.modo !== 'av') h += '<button type="button" class="ap-lp" data-ap-av>Filtro avançado</button>';
      else h = '<b class="ap-modo">Filtro avançado</b>' + [['inc', 'Incluir', 'Mostrar só o que bate com'], ['exc', 'Excluir', 'Esconder o que bate com']].map(function (g) {
        return '<div class="ap-avg" data-ap-avg="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span>' + S.av[g[0]].map(function (r, i) {
          return '<div class="ap-avr"><select aria-label="Campo" data-ap-avk="campo" data-ap-avi="' + g[0] + '|' + i + '">' + CAMPOS_AV.map(function (c) { return '<option' + (c === r.campo ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
            '<select aria-label="Condição" data-ap-avk="cond" data-ap-avi="' + g[0] + '|' + i + '">' + CONDS.map(function (c) { return '<option' + (c === r.cond ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
            '<input type="text" aria-label="Valor" placeholder="Valor" data-ap-avk="valor" data-ap-avi="' + g[0] + '|' + i + '" value="' + esc(r.valor) + '">' +
            '<button type="button" data-ap-avx="' + g[0] + '|' + i + '" aria-label="Tirar a regra ' + (i + 1) + ' de ' + g[1] + '">×</button></div>';
        }).join('') + '<button type="button" class="ap-lp" data-ap-avadd="' + g[0] + '">+ Adicionar regra</button></div>';
      }).join('') + '<button type="button" class="ap-lp" data-ap-av>Voltar ao filtro simples</button>';
      return h + (nFiltros() ? '<button type="button" class="ap-lp" data-ap-limpa-filtro>Limpar filtro</button>' : '');
    }
    /* filtro em painel flutuante (9ª rodada): ancorado no botão, por cima da lista (não empurra os itens), cabe na coluna,
       rolagem própria; fecha no clique fora e no Esc */
    function pintaFiltro() { if (S.fpop) S.fpop.innerHTML = painelFiltro(); }
    var MENUS = { agr: ['data-ap-agrupar', 'data-ap-agr-op', AGRUPAR, 'Agrupar por'], ord: ['data-ap-ordenar', 'data-ap-ord-op', o.ordenar || ORDENAR, 'Ordenar por'], per: ['data-ap-periodo', 'data-ap-per-op', PERIODO, 'Período'] };
    function abreFiltro() {
      var b = el.querySelector('[data-ap-filtrar]').getBoundingClientRect(), c = el.getBoundingClientRect();
      var w = Math.min(296, Math.max(200, (c.width || 320) - 16)), x = Math.max((c.left || 0) + 8, Math.min(b.left, (c.right || b.right) - 8 - w));
      S.fpop = document.createElement('div'); S.fpop.className = 'ap-fpop'; S.fpop.setAttribute('role', 'dialog'); S.fpop.setAttribute('aria-label', 'Filtros');
      S.fpop.style.top = (b.bottom + 6) + 'px'; S.fpop.style.left = x + 'px'; S.fpop.style.width = w + 'px';
      S.fpop.style.maxHeight = 'calc(100vh - ' + Math.round(b.bottom + 22) + 'px)';
      S.fpop.addEventListener('click', function (e) {
        e.stopPropagation(); var b;
        if (e.target.closest('[data-ap-limpa-filtro]')) { if (S.modo === 'av') S.av = { inc: [], exc: [] }; else S.filtro = {}; render(); }
        else if (e.target.closest('[data-ap-av]')) { S.modo = S.modo === 'av' ? 'simples' : 'av'; if (S.modo === 'av' && !S.av.inc.length && !S.av.exc.length) S.av.inc.push({ campo: CAMPOS_AV[0], cond: 'contém', valor: '' }); render(); }
        else if ((b = e.target.closest('[data-ap-avadd]'))) { S.av[b.getAttribute('data-ap-avadd')].push({ campo: CAMPOS_AV[0], cond: 'contém', valor: '' }); render(); }
        else if ((b = e.target.closest('[data-ap-avx]'))) { var x = b.getAttribute('data-ap-avx').split('|'); S.av[x[0]].splice(+x[1], 1); render(); }
      });
      function avMuda(i) { var x = i.getAttribute('data-ap-avi').split('|'); S.av[x[0]][+x[1]][i.getAttribute('data-ap-avk')] = i.value; }
      S.fpop.addEventListener('change', function (e) { var i = e.target; if (!i.hasAttribute) return;
        if (i.hasAttribute('data-ap-filtro')) { S.filtro[i.getAttribute('data-ap-filtro')] = i.value; render(); }
        else if (i.hasAttribute('data-ap-avk') && i.tagName === 'SELECT') { avMuda(i); render(); } });
      /* valor da regra: aplica ao digitar, sem redesenhar o painel (o campo não perde o foco) */
      S.fpop.addEventListener('input', function (e) { var i = e.target; if (i.hasAttribute && i.hasAttribute('data-ap-avk') && i.tagName === 'INPUT') { avMuda(i); render(false); } });
      document.body.appendChild(S.fpop); render();
    }
    function fechaFiltro() { if (S.fpop) { S.fpop.remove(); S.fpop = null; render(); } }
    document.addEventListener('click', function (e) { if (S.fpop && !dentro(e, el)) fechaFiltro(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fechaFiltro(); fechaMenu(); fechaMais(); } }); /* 04/12 (varredura da Agenda, CAL-27): Esc fecha também o «Agrupar», o «Ordenar», o «Período» e o ⋯ da coluna (antes só o painel de filtros; o menu seguia aberto até com a coluna recolhida) */
    function nomeAgr() { return AGRUPAR.filter(function (a) { return a[0] === S.agr; })[0][1]; }
    function nomeDe(k) { var M = MENUS[k]; return M[2].filter(function (a) { return a[0] === S[k]; })[0][1]; }
    /* Agrupar, Ordenar e Período: o mesmo menu de opções, ancorado no botão */
    function abreMenu(k) {
      var M = MENUS[k || 'agr'], b = el.querySelector('[' + M[0] + ']').getBoundingClientRect();
      S.menuTipo = k || 'agr';
      S.menu = document.createElement('div'); S.menu.className = 'ap-menu'; S.menu.setAttribute('role', 'menu'); S.menu.setAttribute('aria-label', M[3]);
      S.menu.style.top = (b.bottom + 6) + 'px'; S.menu.style.left = b.left + 'px';
      S.menu.innerHTML = M[2].map(function (a) { var on = S[S.menuTipo] === a[0]; return '<button type="button" role="menuitemradio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" ' + M[1] + '="' + a[0] + '">' + ic('ok', 14) + a[1] + '</button>'; }).join('');
      S.menu.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[' + M[1] + ']'); if (!x) return; S[S.menuTipo] = x.getAttribute(M[1]); if (S.menuTipo === 'agr') S.fech = {}; fechaMenu(); });
      document.body.appendChild(S.menu); render();
    }
    function fechaMenu() { if (S.menu) { S.menu.remove(); S.menu = null; render(); } }
    /* ⋯ «Mais opções»: o mesmo menu da lista; cada opção avisa a tela (que abre a nota da aba/tela existente) */
    function abreMais() {
      var b = el.querySelector('[data-ap-mais]').getBoundingClientRect();
      S.mais = document.createElement('div'); S.mais.className = 'ap-menu'; S.mais.setAttribute('role', 'menu'); S.mais.setAttribute('aria-label', 'Mais opções');
      S.mais.style.top = (b.bottom + 6) + 'px'; S.mais.style.left = Math.max(8, b.right - 200) + 'px';
      S.mais.innerHTML = (o.mais || MAIS).map(function (x) { return x === '-' ? '<hr class="ap-sep">' : '<button type="button" role="menuitem"' + (x === 'Ação em lote' && o.lote ? ' aria-pressed="' + S.loteOn + '" class="' + (S.loteOn ? 'on' : '') + '"' : '') + ' data-ap-mais-op="' + esc(x) + '">' + esc(x) + (x === 'Ação em lote' && S.loteOn ? ' (ligada)' : '') + '</button>'; }).join('');
      S.mais.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[data-ap-mais-op]'); if (!x) return; var op = x.getAttribute('data-ap-mais-op'); fechaMais();
        /* 12/11 (Maira, #1112-discovery-14 a): «Ação em lote» do ⋯ liga e desliga as caixas de seleção; sem ela, ficam ocultas */
        if (op === 'Ação em lote' && o.lote) { S.loteOn = !S.loteOn; if (!S.loteOn) { S.marc = {}; marcou(); } render(); return; }
        o.aoMais && o.aoMais(op); });
      document.body.appendChild(S.mais); S.mais.style.left = Math.max(8, b.right - S.mais.offsetWidth) + 'px'; /* 16/11 (volta da candidata 3478fc75): encosta a borda direita do menu na do botão pela largura medida (180 px), não por 200 fixos */ render();
    }
    function fechaMais() { if (S.mais) { S.mais.remove(); S.mais = null; render(); } }
    document.addEventListener('click', function (e) { if (S.menu && !dentro(e, el)) fechaMenu(); if (S.mais && !dentro(e, el)) fechaMais(); });
    function render(comPainel) {
      var todos = o.itens(), L = itens(), nSel = Object.keys(S.marc).length, nf = nFiltros(), h = '';
      if (S.agr === 'origem') {
        TIPOS.forEach(function (tp) { var ls = L.filter(function (p) { return origemDe(p) === tp.id; }), ab = !S.fech[tp.id]; if (!ls.length) return; /* grupo vazio não aparece, como na v142 (#1113-desenho-revisao-35) */
          h += window.plGrupo('data-ap-grupo="' + esc(tp.id) + '"', esc(tp.rotulo), ls.length, ab) + (ab ? ls.map(linha).join('') : ''); });
      } else if (S.agr) {
        var G = [], por = {};
        L.forEach(function (p) { var g = p[S.agr] || SEM[S.agr] || '—'; if (!por[g]) { por[g] = []; G.push(g); } por[g].push(p); });
        G.forEach(function (g) { var ab = !S.fech[g];
          h += window.plGrupo('data-ap-grupo="' + esc(g) + '"', esc(g), por[g].length, ab) + (ab ? por[g].map(linha).join('') : ''); });
      } else h = L.map(linha).join('');
      var enc = LEC.recolhida(); LEC.marca();
      /* recolhida: um quadrado por tarefa (o mouse sobre ele mostra a tarefa no mapa); clique em qualquer lugar expande */
      if (enc) h = L.map(function (p) { var pc = !o.icone && CH !== null && window.MOTOR_EXT && window.MOTOR_EXT.pontaDoCard ? window.MOTOR_EXT.pontaDoCard(CH + p.id) : null; /* 02/12 MODO-OBJ: recolhida, a mesma ponta do card da Lista */
        return '<div data-ds="Lista em coluna" class="lec-it ap-it ap-enc-it" data-ap-it="' + p.id + '"' + (pc ? ' data-cor="' + esc(pc.cor) + '"' : '') + ' title="' + esc(p.t + ' · ' + p.c) + '">' + (pc ? pontaAp(pc) : '<span class="ap-p">' + ic('ap', 18) + '</span>') + '</div>'; }).join('');
      var foco = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-ap-busca') !== null;
      el.innerHTML = '<div class="lec-topo ap-topo">' + LEC.cabecalho(todos.length) +
        '<div class="ap-busca-ln"><label class="ap-busca">' + ic('busca', 15) + '<input type="search" data-ap-busca placeholder="Buscar OS, cliente ou técnico" value="' + esc(S.busca) + '" aria-label="Buscar em A planejar"></label>' +
        '<button type="button" class="ap-fb' + (S.mais ? ' on' : '') + '" data-ap-mais aria-haspopup="menu" aria-expanded="' + !!S.mais + '" title="Mais opções" aria-label="Mais opções">' + ic('mais', 16) + '</button>' +
        '</div>' +
        '<div class="ap-ctl">' +
        '<button type="button" class="ap-fb' + (S.fpop || nf ? ' on' : '') + '" data-ap-filtrar aria-haspopup="dialog" title="Filtros" aria-label="Filtros" aria-expanded="' + !!S.fpop + '">' + ic('filtro', 15) + (nf ? '<i>' + nf + '</i>' : '') + '</button>' +
        [['agr', 'data-ap-agrupar', 'agrupar'], ['ord', 'data-ap-ordenar', 'ordenar'], ['per', 'data-ap-periodo', 'periodo']].filter(function (c) { return !(o.semPeriodo && c[0] === 'per'); }).map(function (c) {
          var M = MENUS[c[0]], ab = S.menu && S.menuTipo === c[0], tit = M[3] + ': ' + nomeDe(c[0]);
          return '<button type="button" class="ap-fb' + (ab || S[c[0]] ? ' on' : '') + '" ' + c[1] + ' aria-haspopup="menu" aria-expanded="' + !!ab + '" title="' + esc(tit) + '" aria-label="' + esc(tit) + '">' + ic(c[2], 15) + '</button>';
        }).join('') +
        '</div></div>' + (enc ? LEC.expandir() : '') +
        '<div class="ap-lst painel-lateral-lst">' + (L.length ? h : '<div class="ap-vz">' + 'Nenhum item.' /* regras-gerais «Frases de lista vazia» (#1110-discovery-9): a mesma frase com ou sem busca ou filtro (L-AGE-TELAS, Desenho W, 26/11) */ + '</div>') + '</div>' +
        /* 12/11 (Maira, #1112-discovery-16, literal: «vamos de opção A, porem preciso dela com o fundo escuro»): a barra do lote é o rodapé
           fixo da coluna, com o fundo escuro; em cima, «Todas», a contagem e «Sair»; embaixo, as ações lado a lado (desligadas sem marcação) */
        /* barra única (27/11, Maira, #1127-discovery-22; /ds-codigo): o componente «Ação em lote» do DS (ds/lote.css), modo coluna — contagem em
           negrito, «Selecionar as N da lista», as ações como botões claros e «Limpar» (desmarca e desliga o lote, o antigo «Sair») */
        (o.lote && S.loteOn && !enc ? '<div class="ds-lote" data-modo="coluna" data-ds="Ação em lote" role="region" aria-label="Ações em lote"><span class="ds-lote-cont" aria-live="polite">' + (nSel ? nSel + (nSel === 1 ? ' selecionada' : ' selecionadas') : 'Marque as OS') + '</span>' +
          (todos.length ? '<button type="button" class="ds-lote-link" data-ap-todas="" aria-pressed="' + (nSel === todos.length) + '">' + (nSel === todos.length ? 'Desmarcar as ' : 'Selecionar as ') + todos.length + ' da lista</button>' : '') +
          '<span class="ds-lote-acoes">' + o.lote.map(function (x) { return '<button type="button" data-ap-lote="' + esc(x) + '"' + (nSel ? '' : ' disabled') + '>' + esc(x) + '</button>'; }).join('') + '</span>' +
          '<button type="button" class="ds-lote-limpar" data-ap-lote="Sair">Limpar</button></div>' : '');
      if (comPainel !== false) pintaFiltro();
      if (foco) { var b = el.querySelector('[data-ap-busca]'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
      o.aoRender && o.aoRender(); /* 13/11: a tela redesenha o que depende da lista (no Mapa, as tarefas a planejar no mapa) */
    }
    el.classList.add('painel-lateral', 'ap');
    el.addEventListener('click', function (e) {
      var b;
      if (e.target.closest('[data-ap-filtrar]')) { fechaMenu(); fechaMais(); if (S.fpop) fechaFiltro(); else abreFiltro(); return; }
      fechaFiltro();
      var mk = e.target.closest('[data-ap-agrupar]') ? 'agr' : e.target.closest('[data-ap-ordenar]') ? 'ord' : e.target.closest('[data-ap-periodo]') ? 'per' : '';
      if (mk) { fechaMais(); var era = S.menu && S.menuTipo === mk; fechaMenu(); if (!era) abreMenu(mk); return; }
      if (e.target.closest('[data-ap-mais]')) { fechaMenu(); if (S.mais) fechaMais(); else abreMais(); return; }
      if (S.menu) fechaMenu();
      if (S.mais) fechaMais();
      if ((b = e.target.closest('[data-ap-itmais]'))) { window.MOTOR_EXT.menuDoCard(CH + b.getAttribute('data-ap-itmais'), b); return; }
      if ((b = e.target.closest('[data-ap-grupo]'))) { var g = b.getAttribute('data-ap-grupo'); S.fech[g] = !S.fech[g]; render(); return; }
      if (e.target.closest('[data-ap-todas]')) { var tt = o.itens(), tudo = tt.length && tt.every(function (p) { return S.marc[p.id]; }); S.marc = {}; if (!tudo) tt.forEach(function (p) { S.marc[p.id] = 1; }); render(); marcou(); return; }
      if ((b = e.target.closest('[data-ap-lote]'))) { var x = b.getAttribute('data-ap-lote'); if (x === 'Limpar') { S.marc = {}; render(); marcou(); } else if (x === 'Sair') { S.loteOn = false; S.marc = {}; render(); marcou(); } else o.aoLote && o.aoLote(x, Object.keys(S.marc)); return; }
      if (e.target.closest('input,select,label')) return;
      if ((b = e.target.closest('[data-ap-it]'))) { o.aoEscolher && o.aoEscolher(b.getAttribute('data-ap-it')); }
    });
    el.addEventListener('change', function (e) {
      var i = e.target;
      if (i.hasAttribute('data-ap-marca')) { var id = i.getAttribute('data-ap-marca'); if (i.checked) S.marc[id] = 1; else delete S.marc[id]; render(); marcou(); }
      else if (i.hasAttribute('data-ap-todas')) { S.marc = {}; if (i.checked) o.itens().forEach(function (p) { S.marc[p.id] = 1; }); render(); marcou(); }
    });
    el.addEventListener('input', function (e) { if (e.target.hasAttribute('data-ap-busca')) { S.busca = e.target.value; render(); } });
    el.addEventListener('mouseover', function (e) { var b = e.target.closest('[data-ap-it]'); var id = b ? b.getAttribute('data-ap-it') : null; if (id !== S.hov) { S.hov = id; o.aoPassar && o.aoPassar(id); } });
    el.addEventListener('mouseleave', function () { if (S.hov) { S.hov = null; o.aoPassar && o.aoPassar(null); } });
    return { render: render,
      /* abertura padrão do Mapa (13/11, item 4): sem busca, filtro, agrupamento, ordem nem período (o período daqui é independente do do mapa) */
      reinicia: function () { S.busca = ''; S.agr = ''; S.ord = ''; S.per = ''; S.fech = {}; S.marc = {}; S.filtro = {}; S.av = { inc: [], exc: [] }; S.modo = 'simples'; S.loteOn = false; fechaFiltro(); fechaMenu(); fechaMais(); marcou(); }, limpaSelecao: function () { S.marc = {}; marcou(); },
      /* 13/11 (RG-1 = B): o que a coluna lembra entre aberturas (agrupamento, ordem, Período dela, filtro, grupos fechados); nunca busca nem marcados */
      memoria: function () { return JSON.parse(JSON.stringify({ agr: S.agr, ord: S.ord, per: S.per, filtro: S.filtro, av: S.av, modo: S.modo, fech: S.fech })); },
      /* 03/12 (varredura da Agenda, MAP-10; decisão 6 do PM do Service: no Mapa, com o lote ligado, o pino e o item marcam e desmarcam o mesmo item, e
         Esc sai do modo): três entradas a mais para a tela, sem mudar o desenho nem o Calendário: loteLigado() diz se «Ação em lote» está ligada;
         alterna(id) marca ou desmarca um item (e avisa por aoMarcar, na ordem da marcação); saiLote() desliga o lote e desmarca (o «Limpar») */
      loteLigado: function () { return !!(o.lote && S.loteOn); },
      alterna: function (id) { if (!o.lote || !S.loteOn) return; if (S.marc[id]) delete S.marc[id]; else S.marc[id] = 1; render(); marcou(); },
      saiLote: function () { if (!S.loteOn) return; S.loteOn = false; S.marc = {}; render(); marcou(); },
      restaura: function (m) { if (!m) return; ['agr', 'ord', 'per', 'filtro', 'av', 'modo', 'fech'].forEach(function (k) { if (m[k] != null) S[k] = m[k]; }); }, marcados: function () { return Object.keys(S.marc); }, visiveis: itens };
  };
  /* 13/11 (#1111-discovery-37, /desenho A): o «Agrupar por Origem» da Agenda › Hoje usa estas mesmas origens e a mesma regra (uma fonte só; 19/11: era «Tipo») */
  window.APlanejar.ORIGENS = TIPOS; window.APlanejar.origemDe = origemDe;
})();
