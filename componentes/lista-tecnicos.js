/* Componente «Lista de técnicos» (Maira, 11/11): organismo reutilizável, nascido da coluna do estudo do Mapa.
   - Topo no mesmo padrão do componente A planejar (Maira 11/11 ~17h): 1) título com contagem e ✕ fechar (encolhe a coluna);
     2) busca (nome do técnico ou da equipe; acento e maiúscula não importam); 3) linha de controles: o organismo
     «Técnicos e equipes» (../seletor-tecnicos-componente-2026-11-11/seletor-tecnicos.js, carregado antes deste).
     Quando a tela já tem o seletor na barra do topo (Mapa, 5ª rodada: igual ao Calendário), opcoes.seletor = false tira a
     linha de controles e opcoes.ver passa a ser uma função (a tela é a dona de quem está escolhido).
   - Mesma caixa do A planejar: a classe comum .painel-lateral (6ª rodada), o mesmo respiro interno (12px) e as mesmas
     alturas das três linhas do topo.
   - 9ª rodada: busca sozinha na linha; filtro (funil da lista + contador) na linha do «Agrupar», em painel flutuante
     que não empurra a lista (igual ao A planejar). 7ª rodada: linha de controles com «Agrupar: Equipe ▾» (Equipe, com «Sem equipe»;
     Status; Nenhum); item com as mesmas linhas e espaço do item do A planejar, cada informação com rótulo
     (nome; «Em atendimento · Tarefas 0 de 2»; «Localização às 10:36»).
   - Corpo: técnicos agrupados por equipe e, no fim, «Sem equipe» (técnicos sem equipe), com status e «x de y» feitas; destaque ao passar o mouse (técnico ou equipe).
   - Quadrado da foto (Maira 11/11, 3ª rodada): ícone e cor do status da tarefa em que o técnico está, ou «Em deslocamento»
     (opcoes.foto(t) → {icone, cor, titulo}); sem tarefa, o ícone do próprio rótulo. Hora da última localização ao lado do nome.
   - Rótulo do status sem ícone (4ª rodada: o ícone já está no quadrado).
   - Encolhida: só o quadrado com o ícone (quem decide é a tela, pelo opcoes.encolhida()).
   Uso: var lt = ListaTecnicos(elemento, opcoes); lt.render(); */
(function () {
  /* 12/11 (Maira, #1112-discovery-41): glifos Material Symbols Rounded cheio no lugar do traço do Lucide; o ic() abaixo não muda */
  var ICN = {
    User: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">person</text>',
    Users: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">group</text>',
    X: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">close</text>',
    ChevronDown: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">expand_more</text>',
    ChevronRight: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">chevron_right</text>',   /* 13/11: «Expandir lista» na coluna recolhida (o chevron das sanfonas: fechado = pode abrir) */
    Filtro: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">filter_alt</text>',   /* o funil da barra da lista (produto/v1/json/ds/icones.json) */
    Ok: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">check</text>',
    Mais: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">more_horiz</text>',
    MaisV: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">more_vert</text>',
    Agrupar: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">layers</text>',
    Ordenar: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">swap_vert</text>',
    Search: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">search</text>',
    Car: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">directions_car</text>',
    LoaderCircle: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">progress_activity</text>',
    Clock: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">schedule</text>',
    MapPinOff: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">location_off</text>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICN[n] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* «clique fora» pelo caminho do evento (composedPath): o componente redesenha a coluna no próprio clique, e o alvo sai do
     DOM; el.contains(alvo) daria falso e o painel fecharia no mesmo clique que o abriu (bug visto no navegador, 11/11) */
  function dentro(e, no) { var p = e.composedPath ? e.composedPath() : null; return p && p.length ? p.indexOf(no) >= 0 : no.contains(e.target); }
  /* busca: sem acento e sem maiúscula */
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }

  /* .ltec-cab, .ltec-busca-ln, .ltec-ctl e os controles usam os mesmos valores do A planejar (.ap-*) */
  /* Caixa comum das colunas laterais (Maira 11/11, 6ª rodada): A planejar e Lista de técnicos usam a MESMA classe, no mesmo
     nível do DOM (filho direto do palco). Regra única, injetada uma vez por quem carregar primeiro. */
  /* estilo: ds/lista-em-coluna.css (L6, 24/11; era injetado aqui num <style>) */
  /* Cabeçalho de grupo comum (Maira 11/11): sanfona, sem ícone, faixa bege com rótulo em caixa alta pequena + contagem,
     chevron do DS à direita (ChevronDown aberto / ChevronRight fechado). Um só desenho para A planejar e Lista de técnicos. */
  if (!window.plGrupo) window.plGrupo = function (attrs, rotulo, n, aberto) {
    return '<button type="button" class="pl-grupo" ' + attrs + ' aria-expanded="' + !!aberto + '"><span class="pl-gn">' + rotulo + '</span><span class="pl-gc">' + n + '</span>' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (aberto ? 'm6 9 6 6 6-6' : 'm9 18 6-6-6-6') + '"/></svg></button>';
  };

  window.ListaTecnicos = function (el, o) {
    /* o: { tecnicos: fn → [ {id, eq, n, s, f, ts} ], equipes: fn → [ {id, n} ], estados: { s: {texto, icone, cor} },
            ver: {id: bool} (quem começa escolhido; padrão: todos) ou fn → {id: bool} (a tela é a dona), seletor: bool (padrão true), textos.semEquipe ('Sem equipe'), selecionado: fn → id, encolhida: fn → bool,
            textos: {titulo, busca, de, nenhum, semBusca} (opcional), agrupar: 'eq' | 'st' | '' (padrão 'eq'),
            foto: fn(t) → {icone, cor, titulo} (ícone no quadrado da foto), icones: {nome: '<path…>'} (ícones extras),
            localizacao: fn(t) → {curta, longa} (hora da última localização), aoFechar() (mostra o «Recolher» do topo; 13/11), aoEscolher(id),
            aoPassar({tipo: 'tec', id} | {tipo: 'grupo', id, eq, ids} | null), aoVer({id: bool}), noMapa: fn → bool e aoNoMapa(bool) (chave «No mapa», 13/11), aoRender() } */
    var X = Object.assign({ titulo: 'Técnicos', busca: 'Buscar técnico ou equipe', de: ' de ', fechar: 'Fechar técnicos', recolher: 'Recolher técnicos', expandir: 'Expandir lista', semEquipe: 'Sem equipe', nenhum: 'Nenhum item.', semBusca: 'Nenhum item.' }, o.textos || {});
    if (o.icones) Object.keys(o.icones).forEach(function (k) { if (!ICN[k]) ICN[k] = o.icones[k]; });
    var S = { busca: '', ver: {}, hov: '', agr: o.agrupar == null ? 'eq' : o.agrupar, ord: '', filtro: {}, modo: 'simples', av: { inc: [], exc: [] }, fpop: null, menu: null, menuTipo: '', fech: {}, dica: null, mais: null };
    var AGRUPAR = [['eq', 'Equipe'], ['st', 'Status'], ['', 'Nenhum']];
    /* 12/11 (Maira, #1112-discovery-13 item 4): Ordenar também na Lista de técnicos, no mesmo desenho do A planejar */
    var ORDENAR = [['', 'Nome'], ['st', 'Status'], ['fe', 'OS feitas'], ['loc', 'Localização mais recente']];
    var MENUS = { agr: ['data-ltec-agrupar', 'data-ltec-agr-op', AGRUPAR, 'Agrupar por', 'Agrupar'], ord: ['data-ltec-ordenar', 'data-ltec-ord-op', ORDENAR, 'Ordenar por', 'Ordenar'] };
    var CAMPOS_AV = ['Técnico', 'Equipe', 'Status'], CONDS = ['é', 'não é', 'contém', 'começa com'];
    function nomeEq(t) { var e = o.equipes().filter(function (x) { return x.id === t.eq; })[0]; return e ? e.n : X.semEquipe; }
    /* 16/11 (#1116-desenho-b-65): a tela pode dizer o status de cada técnico (o.estadoDe → { texto, cor }); sem ela, o do estado */
    function est(t) { return (o.estadoDe && o.estadoDe(t)) || o.estados[t.s]; }
    function status(t) { return est(t).texto; }
    /* filtro: só o que o técnico já tem (equipe, status e GPS) */
    var FILTROS = [['eq', 'Equipe', nomeEq], ['st', 'Status', status], ['gps', 'GPS', function (t) { return t.s === 'gps' ? 'Desligado' : 'Ligado'; }]];
    /* filtro em dois modos (Maira 12/11): o avançado SOBREPÕE o simples; vale só o do modo ativo */
    function nAv() { return S.av.inc.concat(S.av.exc).filter(function (r) { return r.valor; }).length; }
    function nFiltros() { return S.modo === 'av' ? nAv() : Object.keys(S.filtro).filter(function (k) { return S.filtro[k]; }).length; }
    function textoAv(t, c) { return c === 'Técnico' ? t.n : c === 'Equipe' ? nomeEq(t) : status(t); }
    function bateAv(r, t) { var v = norm(r.valor); if (!v) return null; var tx = norm(textoAv(t, r.campo)); return r.cond === 'é' ? tx === v : r.cond === 'não é' ? tx !== v : r.cond === 'começa com' ? tx.indexOf(v) === 0 : tx.indexOf(v) >= 0; }
    var SEM = window.SeletorTecnicos.SEM_EQUIPE;
    function eqDe(t) { return o.equipes().some(function (e) { return e.id === t.eq; }) ? t.eq : SEM; }
    var VIVO = typeof o.ver === 'function';
    function V() { return VIVO ? (o.ver() || {}) : S.ver; }
    /* 13/11 (Maira, #1113-discovery-17 itens 2 a 4): cabeçalho, recolher/expandir e a chave «No mapa» vêm do organismo único
       Lista_em_coluna (componentes/lista-em-coluna.js); a lista não fecha, só encolhe (o ✕ virou «Recolher») */
    var LEC = window.ListaEmColuna(el, { lado: 'esquerda', icone: ic('Users', 16), titulo: X.titulo, classeCab: 'ap-cab ltec-cab', classeN: 'ltec-n2', classeExp: 'ltec-expw',
      attrs: { recolher: 'data-ltec-fecha', expandir: 'data-ltec-expandir' }, recolhida: function () { return !!(o.encolhida && o.encolhida()); },
      noMapa: o.noMapa || null, aoNoMapa: o.aoNoMapa, textos: { recolher: X.recolher, expandir: X.expandir },
      aoRecolher: o.aoFechar ? function () { if (SEL) SEL.fecha(); fechaMenu(); o.aoFechar(); } : null,
      aoExpandir: function () { escondeDica(); o.aoAbrir && o.aoAbrir(); } });
    var SEL = o.seletor === false ? null : window.SeletorTecnicos(document.createElement('span'), {
      tecnicos: o.tecnicos, equipes: o.equipes, ver: V, semEquipe: X.semEquipe,
      aoMudar: function (v) { if (!VIVO) S.ver = v; render(); o.aoVer && o.aoVer(Object.assign({}, v)); }
    });
    if (!VIVO) o.tecnicos().forEach(function (t) { S.ver[t.id] = o.ver ? !!o.ver[t.id] : true; });

    function escolhidos() { var v = V(); return o.tecnicos().filter(function (t) { return v[t.id]; }); }
    /* técnicos que aparecem na lista: escolhidos e que batem com a busca (pelo nome dele ou da equipe) */
    function filtrados() {
      var q = norm(S.busca), eqs = {};
      o.equipes().forEach(function (e) { eqs[e.id] = e.n; });
      return escolhidos().filter(function (t) {
        if (q && norm(t.n).indexOf(q) < 0 && norm(eqs[t.eq] || X.semEquipe).indexOf(q) < 0 && !(o.buscaExtra && o.buscaExtra(t, q))) return false; /* 18/12 (SVC-1216-640; vindo de maira-1212 6ecb90e5c, MIG-AGENDA-039; regra #1208-apresentacao-41, a registrar no mural, ao PM de DS): o Mapa acha também pelo cliente e pelo nº da OS do técnico (o.buscaExtra, opcional; quem não passa não muda) */
        if (S.modo === 'av') { var inc = S.av.inc.map(function (r) { return bateAv(r, t); }).filter(function (x) { return x !== null; }), exc = S.av.exc.map(function (r) { return bateAv(r, t); }).filter(function (x) { return x !== null; });
          return (!inc.length || inc.every(Boolean)) && !exc.some(Boolean); }
        return FILTROS.every(function (f) { return !S.filtro[f[0]] || f[2](t) === S.filtro[f[0]]; });
      }).sort(function (a, b) {
        if (S.ord === 'st') return status(a).localeCompare(status(b), 'pt-BR') || a.n.localeCompare(b.n, 'pt-BR');
        if (S.ord === 'fe') return (b.f || 0) - (a.f || 0) || a.n.localeCompare(b.n, 'pt-BR');
        if (S.ord === 'loc') { var la = o.localizacao ? o.localizacao(a).curta : '', lb = o.localizacao ? o.localizacao(b).curta : ''; return String(lb).localeCompare(String(la)) || a.n.localeCompare(b.n, 'pt-BR'); }
        return a.n.localeCompare(b.n, 'pt-BR');
      });
    }
    function foto(t, tam) {
      var f = o.foto ? o.foto(t) : null;
      if (!f) return '<span class="ltec-foto">' + ic('User', tam) + '</span>';
      if (f.svg) return '<span class="ltec-foto fim-foto" title="' + esc(f.titulo) + '">' + f.svg + '</span>'; /* 13/11: o ícone da família do mapa (um só) */
      return '<span class="ltec-foto cor" style="background:' + f.cor + '" title="' + esc(f.titulo) + '">' + ic(f.icone, tam) + '</span>';
    }
    /* item com as mesmas linhas do A planejar: 1) nome; 2) status · Tarefas x de y; 3) Localização às hh:mm */
    function item(t, enc) {
      var sel = o.selecionado && o.selecionado() === t.id, cls = 'ltec-it' + (sel ? ' sel' : ''), e = est(t);
      if (enc) return '<div data-ds="Lista em coluna" class="lec-it ' + cls + '" data-ltec-tec="' + t.id + '" title="' + esc(t.n) + ' · ' + esc(e.texto) + '">' + foto(t, 18) + '</div>';
      var loc = o.localizacao ? o.localizacao(t).longa : '';
      /* 18/11 (pedido 100703): o item é o da Lista em coluna (ListaEmColuna.item), o mesmo da A planejar */
      return window.ListaEmColuna.item({ classe: cls, classeM: 'ltec-m', attrs: 'data-ltec-tec="' + t.id + '"', icone: foto(t, 16), titulo: t.n,
        /* 03/12 (varredura da Agenda, MAP-02 e MAP-12): a tela pode dizer a conta «n de m» do técnico (o.contagem(t) → { f, n }): no Mapa ela é a do dia
           escolhido e a mesma do card do técnico; sem o parâmetro, t.f e t.ts, como antes (Calendário) */
        linhas: ['<b style="color:' + e.cor + '">' + esc(e.texto) + '</b> · OS ' + (o.contagem ? o.contagem(t).f : t.f) + X.de + (o.contagem ? o.contagem(t).n : (t.ts || []).length), loc ? esc(loc) : ''],
        /* 12/11 19h (Maira, #1112-discovery-66 item 5): ⋮ no card do técnico, com as opções da tela (o.itemMais: Ver rota, Detalhar monitoramento) */
        mais: o.itemMais && o.itemMais.length ? { attr: 'data-ltec-itm="' + t.id + '"', rotulo: 'Mais ações de ' + t.n, classe: 'ltec-itm' } : null });
    }
    /* 16/11 (âncora, #1115-discovery-19; #1116-desenho-b-13): o menu que abre fica junto do botão e dentro da janela. Mede o menu de verdade
       (antes a conta supunha 220 de largura e o menu tem 180 ou mais: a borda ficava 40 px para dentro); alinha a borda do menu à do botão
       (lado: 'direita' ou 'esquerda'), abre para cima quando não cabe embaixo (o ⋮ do último técnico passava da janela) e não sai pelos lados */
    function ancora(m, b, lado) {
      var tp = document.getElementById('topo'), T0 = (tp ? tp.getBoundingClientRect().bottom : 0) + 8; /* #1116-desenho-b-25: não sobe para trás do cabeçalho fixo */
      var r = m.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, x = lado === 'direita' ? b.right - r.width : b.left, y = b.bottom + 6;
      if (y + r.height > H - 8 && b.top - 6 - r.height >= T0) y = b.top - 6 - r.height; else if (y + r.height > H - 8) y = Math.max(T0, H - 8 - r.height);
      m.style.left = Math.max(8, Math.min(W - 8 - r.width, x)) + 'px'; m.style.top = y + 'px'; }
    /* o menu do ⋮ do item (o mesmo do card do técnico no mapa): cada opção avisa a tela por o.aoItemMais(id, opção) */
    function abreItemMais(bt) {
      fechaItemMais(); S.imaisBt = bt; var id = bt.getAttribute('data-ltec-itm'), b = bt.getBoundingClientRect();
      S.imais = document.createElement('div'); S.imais.className = 'ap-menu ltec-menu'; S.imais.setAttribute('role', 'menu'); S.imais.setAttribute('aria-label', 'Mais ações');
      S.imais.style.top = (b.bottom + 6) + 'px'; S.imais.style.left = Math.max(8, b.right - 220) + 'px';
      S.imais.innerHTML = o.itemMais.map(function (x) { var r = typeof x === 'function' ? x(id) : x; return '<button type="button" role="menuitem" data-ltec-itm-op="' + esc(r) + '">' + esc(r) + '</button>'; }).join('');
      S.imais.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[data-ltec-itm-op]'); if (!x) return; var op = x.getAttribute('data-ltec-itm-op'); fechaItemMais(); o.aoItemMais && o.aoItemMais(id, op); });
      document.body.appendChild(S.imais); ancora(S.imais, b, 'direita');
    }
    function fechaItemMais() { if (S.imais) { S.imais.remove(); S.imais = null; } }
    /* 07/12 (refino5, M2; Mapa: «Esc fecha UMA coisa por vez, da mais de cima para a de baixo»): com o ⋮ de um técnico, o «Mais opções» ou o menu de ordem/agrupar
       da lista aberto, o Esc fecha só esse menu e para ali (fase de captura da janela): não chega ao Mapa (card do técnico, modo) nem à Agenda. O foco volta ao
       botão que abriu. Antes o Esc não fechava o ⋮ do técnico */
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !(S.imais || S.menu || S.mais) || !el.isConnected) return; e.stopImmediatePropagation(); e.preventDefault();
      var vol = S.imais ? S.imaisBt : S.mais ? el.querySelector('[data-ltec-mais]') : null; fechaItemMais(); fechaMenu(); fechaMais(); if (vol && vol.isConnected) try { vol.focus(); } catch (x) {}
    }, true);
    document.addEventListener('click', function (e) { if (S.imais && !(e.composedPath && e.composedPath().indexOf(S.imais) >= 0)) fechaItemMais(); }, true);
    function grupos(L) {
      if (S.agr === 'eq') return o.equipes().concat([{ id: SEM, n: X.semEquipe }]).map(function (e) { return { id: e.id, n: e.n, eq: 1, tecs: L.filter(function (t) { return eqDe(t) === e.id; }) }; });
      if (S.agr === 'st') { var G = []; Object.keys(o.estados).forEach(function (k) { G.push({ id: k, n: o.estados[k].texto, tecs: L.filter(function (t) { return t.s === k; }) }); }); return G; }
      return [{ id: '', n: '', tecs: L }];
    }
    function painelFiltro() {
      var todos = escolhidos(), h;
      if (S.modo === 'av') {
        h = '<b class="ap-modo">Filtro avançado</b>' + [['inc', 'Incluir', 'Mostrar só o que bate com'], ['exc', 'Excluir', 'Esconder o que bate com']].map(function (g) {
          return '<div class="ap-avg"><b>' + g[1] + '</b><span>' + g[2] + '</span>' + S.av[g[0]].map(function (r, i) {
            return '<div class="ap-avr"><select aria-label="Campo" data-ltec-avk="campo" data-ltec-avi="' + g[0] + '|' + i + '">' + CAMPOS_AV.map(function (c) { return '<option' + (c === r.campo ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
              '<select aria-label="Condição" data-ltec-avk="cond" data-ltec-avi="' + g[0] + '|' + i + '">' + CONDS.map(function (c) { return '<option' + (c === r.cond ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
              '<input type="text" aria-label="Valor" placeholder="Valor" data-ltec-avk="valor" data-ltec-avi="' + g[0] + '|' + i + '" value="' + esc(r.valor) + '">' +
              '<button type="button" data-ltec-avx="' + g[0] + '|' + i + '" aria-label="Tirar a regra ' + (i + 1) + ' de ' + g[1] + '">×</button></div>';
          }).join('') + '<button type="button" class="ap-lp" data-ltec-avadd="' + g[0] + '">+ Adicionar regra</button></div>';
        }).join('') + '<button type="button" class="ap-lp" data-ltec-modo="simples">Voltar ao filtro simples</button>';
      } else {
        h = FILTROS.map(function (f) {
          var vs = []; todos.forEach(function (t) { var v = f[2](t); if (v && vs.indexOf(v) < 0) vs.push(v); }); vs.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
          return '<label>' + f[1] + '<select data-ltec-filtro="' + f[0] + '"><option value="">Todos</option>' + vs.map(function (v) { return '<option' + (S.filtro[f[0]] === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select></label>';
        }).join('') + '<button type="button" class="ap-lp" data-ltec-modo="av">Filtro avançado</button>';
      }
      return h + (nFiltros() ? '<button type="button" class="ap-lp" data-ltec-limpa-filtro>Limpar filtro</button>' : '');
    }
    /* filtro em painel flutuante (9ª rodada): ancorado no botão, por cima da lista (não empurra os itens), cabe na coluna,
       rolagem própria; fecha no clique fora e no Esc */
    function pintaFiltro() { if (S.fpop) S.fpop.innerHTML = painelFiltro(); }
    function abreFiltro() {
      var b = el.querySelector('[data-ltec-filtrar]').getBoundingClientRect(), c = el.getBoundingClientRect();
      var w = Math.min(296, Math.max(200, (c.width || 320) - 16)), x = Math.max((c.left || 0) + 8, Math.min(b.left, (c.right || b.right) - 8 - w));
      S.fpop = document.createElement('div'); S.fpop.className = 'ap-fpop ltec-fpop'; S.fpop.setAttribute('role', 'dialog'); S.fpop.setAttribute('aria-label', 'Filtros');
      S.fpop.style.top = (b.bottom + 6) + 'px'; S.fpop.style.left = x + 'px'; S.fpop.style.width = w + 'px';
      S.fpop.style.maxHeight = 'calc(100vh - ' + Math.round(b.bottom + 22) + 'px)';
      S.fpop.addEventListener('click', function (e) { e.stopPropagation(); var b;
        if (e.target.closest('[data-ltec-limpa-filtro]')) { if (S.modo === 'av') S.av = { inc: [], exc: [] }; else S.filtro = {}; render(); }
        else if ((b = e.target.closest('[data-ltec-modo]'))) { S.modo = b.getAttribute('data-ltec-modo'); if (S.modo === 'av' && !S.av.inc.length && !S.av.exc.length) S.av.inc.push({ campo: CAMPOS_AV[0], cond: 'contém', valor: '' }); render(); }
        else if ((b = e.target.closest('[data-ltec-avadd]'))) { S.av[b.getAttribute('data-ltec-avadd')].push({ campo: CAMPOS_AV[0], cond: 'contém', valor: '' }); render(); }
        else if ((b = e.target.closest('[data-ltec-avx]'))) { var x = b.getAttribute('data-ltec-avx').split('|'); S.av[x[0]].splice(+x[1], 1); render(); } });
      function avMuda(i) { var x = i.getAttribute('data-ltec-avi').split('|'); S.av[x[0]][+x[1]][i.getAttribute('data-ltec-avk')] = i.value; }
      S.fpop.addEventListener('change', function (e) { var i = e.target; if (!i.hasAttribute) return;
        if (i.hasAttribute('data-ltec-filtro')) { S.filtro[i.getAttribute('data-ltec-filtro')] = i.value; render(); }
        else if (i.hasAttribute('data-ltec-avk') && i.tagName === 'SELECT') { avMuda(i); render(); } });
      S.fpop.addEventListener('input', function (e) { var i = e.target; if (i.hasAttribute && i.hasAttribute('data-ltec-avk') && i.tagName === 'INPUT') { avMuda(i); render(false); } });
      document.body.appendChild(S.fpop); render();
    }
    function fechaFiltro() { if (S.fpop) { S.fpop.remove(); S.fpop = null; render(); } }
    document.addEventListener('click', function (e) { if (S.fpop && !dentro(e, el)) fechaFiltro(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechaFiltro(); });

    function nomeDe(k) { return MENUS[k][2].filter(function (a) { return a[0] === S[k]; })[0][1]; }
    function abreMenu(k) {
      var M = MENUS[k], b = el.querySelector('[' + M[0] + ']').getBoundingClientRect(); S.menuTipo = k;
      S.menu = document.createElement('div'); S.menu.className = 'ap-menu ltec-menu'; S.menu.setAttribute('role', 'menu'); S.menu.setAttribute('aria-label', M[3]);
      S.menu.style.top = (b.bottom + 6) + 'px'; S.menu.style.left = b.left + 'px';
      S.menu.innerHTML = M[2].map(function (a) { var on = S[k] === a[0]; return '<button type="button" role="menuitemradio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" ' + M[1] + '="' + a[0] + '">' + ic('Ok', 14) + a[1] + '</button>'; }).join('');
      S.menu.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[' + M[1] + ']'); if (!x) return; S[k] = x.getAttribute(M[1]); if (k === 'agr') S.fech = {}; fechaMenu(); });
      document.body.appendChild(S.menu); render(); var bm = el.querySelector('[' + M[0] + ']'); if (bm && S.menu) ancora(S.menu, bm.getBoundingClientRect(), 'esquerda');
    }
    function fechaMenu() { if (S.menu) { S.menu.remove(); S.menu = null; render(); } }
    /* 12/11 (/ds-codigo 07C, #1112-discovery-13): o ⋯ «Mais opções» no mesmo lugar do A planejar, só com o que a lista tem de verdade na v142
       (o.mais: as opções do ⋯ da lista Colaboradores); cada opção avisa a tela por o.aoMais(opção) */
    function abreMais() {
      var b = el.querySelector('[data-ltec-mais]').getBoundingClientRect();
      S.mais = document.createElement('div'); S.mais.className = 'ap-menu ltec-menu'; S.mais.setAttribute('role', 'menu'); S.mais.setAttribute('aria-label', 'Mais opções');
      S.mais.style.top = (b.bottom + 6) + 'px'; S.mais.style.left = Math.max(8, b.right - 220) + 'px';
      S.mais.innerHTML = o.mais.map(function (x) { return x === '-' ? '<hr class="ap-sep">' : '<button type="button" role="menuitem" data-ltec-mais-op="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
      S.mais.addEventListener('click', function (e) { e.stopPropagation(); var x = e.target.closest('[data-ltec-mais-op]'); if (!x) return; var op = x.getAttribute('data-ltec-mais-op'); fechaMais(); o.aoMais && o.aoMais(op); });
      document.body.appendChild(S.mais); render(); var bx = el.querySelector('[data-ltec-mais]'); if (bx && S.mais) ancora(S.mais, bx.getBoundingClientRect(), 'direita');
    }
    function fechaMais() { if (S.mais) { S.mais.remove(); S.mais = null; render(); } }
    document.addEventListener('click', function (e) { if (S.mais && !dentro(e, el)) fechaMais(); });
    document.addEventListener('click', function (e) { if (S.menu && !dentro(e, el)) fechaMenu(); });
    function render(comPainel) {
      var enc = !!(o.encolhida && o.encolhida()), n = escolhidos().length, L = filtrados(), nf = nFiltros(), h = '';
      el.classList.toggle('ltec-enc', enc); LEC.marca();
      grupos(L).forEach(function (g) {
        if (!g.tecs.length) return;
        var ab = enc || !S.fech[S.agr + ':' + g.id]; /* encolhida: as sanfonas ficam abertas e não mexem */
        if (g.n) h += window.plGrupo('data-ltec-grupo="' + esc(S.agr + ':' + g.id) + '"' + (g.eq ? ' data-ltec-eq="' + g.id + '"' : '') + ' data-ltec-gids="' + esc(g.tecs.map(function (t) { return t.id; }).join(',')) + '" title="' + esc(g.n) + '"', esc(g.n), g.tecs.length, ab);
        if (ab || !g.n) h += g.tecs.map(function (t) { return item(t, enc); }).join('');
      });
      var foco = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-ltec-busca') !== null;
      el.innerHTML = '<div class="ltec-topo lec-topo">' + LEC.cabecalho(n) +
        '<div class="ap-busca-ln ltec-busca-ln"><label class="ap-busca ltec-busca">' + ic('Search', 15) + '<input type="search" data-ltec-busca placeholder="' + esc(X.busca) + '" value="' + esc(S.busca) + '" aria-label="' + esc(X.busca) + '"></label>' +
        (o.mais && o.mais.length ? '<button type="button" class="ap-fb' + (S.mais ? ' on' : '') + '" data-ltec-mais aria-haspopup="menu" aria-expanded="' + !!S.mais + '" title="Mais opções" aria-label="Mais opções">' + ic('Mais', 16) + '</button>' : '') +
        '</div>' +
        '<div class="ap-ctl ltec-ctl"><button type="button" class="ap-fb' + (S.fpop || nf ? ' on' : '') + '" data-ltec-filtrar aria-haspopup="dialog" title="Filtros" aria-label="Filtros" aria-expanded="' + !!S.fpop + '">' + ic('Filtro', 15) + (nf ? '<i>' + nf + '</i>' : '') + '</button>' +
        ['agr', 'ord'].map(function (k) { var M = MENUS[k], ab = S.menu && S.menuTipo === k, tit = M[3] + ': ' + nomeDe(k);
          return '<button type="button" class="ap-fb' + (ab || (k === 'ord' && S.ord) ? ' on' : '') + '" ' + M[0] + ' aria-haspopup="menu" aria-expanded="' + !!ab + '" title="' + esc(tit) + '" aria-label="' + esc(tit) + '">' + ic(k === 'agr' ? 'Agrupar' : 'Ordenar', 15) + '</button>'; }).join('') +
        (SEL ? '<span class="ltec-sel" data-ltec-sel></span>' : '') + '</div></div>' +
        (enc ? LEC.expandir() : '') +
        '<div class="ltec-lst painel-lateral-lst">' + (h || '<div class="ltec-vz">' + (n && (S.busca.trim() || nf) ? X.semBusca : X.nenhum) + '</div>') + '</div>';
      if (SEL) SEL.montar(el.querySelector('[data-ltec-sel]'));
      if (comPainel !== false) pintaFiltro();
      if (foco) { var b = el.querySelector('[data-ltec-busca]'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
      o.aoRender && o.aoRender(); /* 13/11: a tela redesenha o que depende da lista (no Mapa, quem aparece no mapa) */
    }

    el.classList.add('painel-lateral', 'ltec');
    el.addEventListener('click', function (e) {
      var b;
      /* encolhida, o ✕ (agora «Recolher») e «Expandir lista»: quem trata é a casca Lista_em_coluna, na fase de captura */
      var gb = e.target.closest('[data-ltec-grupo]');
      if (gb) { var gk = gb.getAttribute('data-ltec-grupo'); S.fech[gk] = !S.fech[gk]; render(); return; }
      var itm = e.target.closest('[data-ltec-itm]'); if (itm) { e.stopPropagation(); if (S.imais) fechaItemMais(); else abreItemMais(itm); return; }
      if (e.target.closest('[data-ltec-mais]')) { fechaMenu(); if (S.mais) fechaMais(); else abreMais(); return; }
      if (S.mais) fechaMais();
      var mk = e.target.closest('[data-ltec-agrupar]') ? 'agr' : e.target.closest('[data-ltec-ordenar]') ? 'ord' : '';
      if (mk) { var era = S.menu && S.menuTipo === mk; fechaMenu(); if (!era) abreMenu(mk); return; }
      if (S.menu) fechaMenu();
      if (e.target.closest('[data-ltec-filtrar]')) { fechaMenu(); if (S.fpop) fechaFiltro(); else abreFiltro(); return; }
      fechaFiltro();
      if (e.target.closest('input,label')) return;
      if ((b = e.target.closest('[data-ltec-tec]'))) o.aoEscolher && o.aoEscolher(b.getAttribute('data-ltec-tec'));
    });
    el.addEventListener('input', function (e) { if (e.target.hasAttribute('data-ltec-busca')) { S.busca = e.target.value; render(); if (o.aoBuscar) o.aoBuscar(S.busca); } }); /* 18/12 (SVC-1216-640): o.aoBuscar, opcional, avisa quem chama (o Mapa marca a OS do cliente) */
    /* 12/11 (Maira, item 1): encolhida, o mouse sobre o item mostra as mesmas informações do item aberto, ao lado da coluna */
    function escondeDica() { if (S.dica) { S.dica.remove(); S.dica = null; } }
    function mostraDica(it) {
      var t = o.tecnicos().filter(function (x) { return x.id === it.getAttribute('data-ltec-tec'); })[0]; if (!t) return;
      if (S.dica && S.dica._de === t.id) return; escondeDica();
      var r = it.getBoundingClientRect(), d = document.createElement('div'); d.className = 'ltec-dica'; d.setAttribute('role', 'tooltip'); d._de = t.id;
      d.innerHTML = item(t, false); document.body.appendChild(d);
      d.style.left = (el.getBoundingClientRect().right + 8) + 'px'; d.style.top = Math.max(8, Math.min(innerHeight - d.offsetHeight - 8, r.top + r.height / 2 - d.offsetHeight / 2)) + 'px';
      S.dica = d;
    }
    el.addEventListener('mouseover', function (e) {
      if (el.classList.contains('ltec-enc')) { var it0 = e.target.closest('[data-ltec-tec]'); if (it0) mostraDica(it0); else escondeDica(); }
      /* 13/11 (Maira, #1113-discovery-17 item 7): o mouse sobre um agrupador (equipe ou status) destaca no mapa os técnicos dele */
      var x = e.target.closest('[data-ltec-tec],[data-ltec-gids]'), h = null;
      if (x) h = x.hasAttribute('data-ltec-tec') ? { tipo: 'tec', id: x.getAttribute('data-ltec-tec') } : { tipo: 'grupo', id: x.getAttribute('data-ltec-grupo'), eq: x.getAttribute('data-ltec-eq'), ids: x.getAttribute('data-ltec-gids').split(',').filter(Boolean) };
      var k = h ? h.tipo + h.id : '';
      if (k !== S.hov) { S.hov = k; o.aoPassar && o.aoPassar(h); }
    });
    el.addEventListener('mouseleave', function () { escondeDica(); if (S.hov) { S.hov = ''; o.aoPassar && o.aoPassar(null); } });

    return {
      render: render,
      escolhidos: escolhidos,
      visiveis: filtrados, /* o que está na lista (escolhidos + busca + filtro): é o que a chave «No mapa» põe no mapa */
      /* abertura padrão (13/11, item 4): sem busca, sem filtro, sem ordem, agrupamento pedido pela tela */
      reinicia: function (agr) { S.busca = ''; S.filtro = {}; S.av = { inc: [], exc: [] }; S.modo = 'simples'; S.ord = ''; S.fech = {}; S.agr = agr == null ? 'eq' : agr; escondeDica(); fechaFiltro(); fechaMenu(); fechaMais(); fechaItemMais(); if (SEL) SEL.fecha(); },
      /* 13/11 (RG-1 = B, #1113-discovery-17 item 4): o que a tela lembra entre aberturas: agrupamento, ordem, filtro e grupos fechados; nunca a busca */
      memoria: function () { return JSON.parse(JSON.stringify({ agr: S.agr, ord: S.ord, filtro: S.filtro, av: S.av, modo: S.modo, fech: S.fech })); },
      restaura: function (m) { if (!m) return; ['agr', 'ord', 'filtro', 'av', 'modo', 'fech'].forEach(function (k) { if (m[k] != null) S[k] = m[k]; }); },
      ver: function () { return Object.assign({}, V()); },
      busca: function (v) { if (v !== undefined) { S.busca = String(v); render(); } return S.busca; },
      seletor: SEL,
      fechaEscolha: function () { if (SEL) SEL.fecha(); }
    };
  };
})();

/* Organismo «Barra de técnicos» (Maira, 16/11, estudo único da Agenda, #1116-discovery-82 e -91, opção B): a coluna de técnicos do Mapa
   numa linha só, para a célula «Técnico» do Calendário (Dia e Semana) e a zona do modo (Mês). Mesmas regras da Lista de técnicos (este
   arquivo): o seletor «Técnicos e equipes» («Todos»), a busca por nome do técnico ou da equipe (acento e maiúscula não importam), os
   Filtros (Equipe, Status, GPS), Agrupar (Equipe, Status, Nenhum) e Ordenar (Nome, Status, Tarefas feitas, Localização mais recente).
   À vista: «Todos» + lupa (abre a busca na mesma linha) + «⋯» (Filtros, Visualização, Agrupar, Ordenar). Falta no DS: barra de técnicos em uma linha e
   busca recolhida em lupa.
   Uso: var bt = BarraTecnicos({ tecnicos: fn, equipes: fn, estados: {s: {texto}}, ver: fn → {id: bool}, aoMudar(ver), aoFiltrar(),
        localizacao: fn(t) → {curta} }); bt.el (o elemento, que a tela põe onde quiser); bt.filtrados() e bt.grupos(L) (o que a tela desenha). */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  var CHAVE = { 'o-que-ver': 'visibility' }; /* a chave de ds/icones.json e o símbolo dela; os outros ícones daqui ainda vão pelo nome do símbolo */
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" aria-hidden="true"><text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor">' + (CHAVE[n] || n) + '</text></svg>'; }
  var AGRUPAR = [['eq', 'Equipe'], ['st', 'Status'], ['', 'Nenhum']], ORDENAR = [['', 'Nome'], ['st', 'Status'], ['fe', 'OS feitas'], ['loc', 'Localização mais recente']];
  window.BarraTecnicos = function (o) {
    var SEMQ = window.SeletorTecnicos.SEM_EQUIPE, SEM_N = 'Sem equipe';
    var S = { busca: '', aberta: false, agr: 'eq', ord: '', filtro: {}, menu: null, fpop: null };
    function nomeEq(t) { var e = o.equipes().filter(function (x) { return x.id === t.eq; })[0]; return e ? e.n : SEM_N; }
    function status(t) { var e = o.estados[t.s]; return e ? e.texto : ''; }
    var FILTROS = [['eq', 'Equipe', nomeEq], ['st', 'Status', status], ['gps', 'GPS', function (t) { return t.s === 'gps' ? 'Desligado' : 'Ligado'; }]];
    function eqDe(t) { return o.equipes().some(function (e) { return e.id === t.eq; }) ? t.eq : SEMQ; }
    function filtrados() {
      var q = norm(S.busca), v = o.ver() || {};
      return o.tecnicos().filter(function (t) {
        if (!v[t.id]) return false;
        if (q && norm(t.n).indexOf(q) < 0 && norm(nomeEq(t)).indexOf(q) < 0) return false;
        return FILTROS.every(function (f) { return !S.filtro[f[0]] || f[2](t) === S.filtro[f[0]]; });
      }).sort(function (a, b) {
        if (S.ord === 'st') return status(a).localeCompare(status(b), 'pt-BR') || a.n.localeCompare(b.n, 'pt-BR');
        if (S.ord === 'fe') return (b.f || 0) - (a.f || 0) || a.n.localeCompare(b.n, 'pt-BR');
        if (S.ord === 'loc') { var la = o.localizacao ? o.localizacao(a).curta : '', lb = o.localizacao ? o.localizacao(b).curta : ''; return String(lb).localeCompare(String(la)) || a.n.localeCompare(b.n, 'pt-BR'); }
        return a.n.localeCompare(b.n, 'pt-BR');
      });
    }
    function grupos(L) {
      if (S.agr === 'eq') return o.equipes().concat([{ id: SEMQ, n: SEM_N }]).map(function (e) { return { id: e.id, n: e.n, tecs: L.filter(function (t) { return eqDe(t) === e.id; }) }; });
      if (S.agr === 'st') return Object.keys(o.estados).map(function (k) { return { id: k, n: o.estados[k].texto, tecs: L.filter(function (t) { return t.s === k; }) }; });
      return [{ id: '', n: '', tecs: L }];
    }
    function nFiltros() { return Object.keys(S.filtro).filter(function (k) { return S.filtro[k]; }).length; }
    var el = document.createElement('div'); el.className = 'btec'; el.setAttribute('data-btec', '');
    el.innerHTML = '<span class="btec-sel" data-btec-sel></span>' +
      '<label class="ap-busca btec-busca">' + ic('search', 15) + '<input type="search" data-btec-busca placeholder="Buscar técnico ou equipe" aria-label="Buscar técnico ou equipe"></label>' +
      '<button type="button" class="ap-fb" data-btec-lupa title="Buscar técnico ou equipe" aria-label="Buscar técnico ou equipe">' + ic('search', 15) + '</button>' +
      '<button type="button" class="ap-fb" data-btec-mais title="Mais opções: Filtros, Visualização, Agrupar e Ordenar" aria-label="Mais opções" aria-haspopup="menu" aria-expanded="false">' + ic('more_horiz') + '<i hidden></i></button>';
    var SEL = window.SeletorTecnicos(el.querySelector('[data-btec-sel]'), { tecnicos: o.tecnicos, equipes: o.equipes, ver: o.ver, aoMudar: o.aoMudar, alinhar: 'esquerda', classeBotao: 't-bt' });
    SEL.render && SEL.render();
    function marca() { el.classList.toggle('btec-bus-on', S.aberta); var n = nFiltros(), i = el.querySelector('[data-btec-mais] i'); i.hidden = !n; i.textContent = n || ''; el.querySelector('[data-btec-mais]').classList.toggle('on', !!(n || S.menu)); }
    function fecha() { if (S.menu) { S.menu.remove(); S.menu = null; } if (S.fpop) { S.fpop.remove(); S.fpop = null; } el.querySelector('[data-btec-mais]').setAttribute('aria-expanded', 'false'); marca(); }
    function poe(m, b) { document.body.appendChild(m); var r = b.getBoundingClientRect(), w = m.getBoundingClientRect().width; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; m.style.top = (r.bottom + 6) + 'px'; }
    function menu(b) {
      fecha(); var m = document.createElement('div'); m.className = 'ap-menu btec-menu'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Mais opções');
      var rad = function (k, L) { return L.map(function (a) { var on = S[k] === a[0]; return '<button type="button" role="menuitemradio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-btec-' + k + '="' + a[0] + '">' + ic('check', 14) + a[1] + '</button>'; }).join(''); };
      m.innerHTML = '<button type="button" role="menuitem" data-btec-filtros>' + ic('filter_alt', 14) + 'Filtros' + (nFiltros() ? ' (' + nFiltros() + ')' : '') + '</button><button type="button" role="menuitem" data-btec-vis>' + ic('o-que-ver', 14) + 'Visualização</button><hr class="ap-sep">' +
        '<b class="btec-mt">Agrupar por</b>' + rad('agr', AGRUPAR) + '<hr class="ap-sep"><b class="btec-mt">Ordenar por</b>' + rad('ord', ORDENAR);
      m.addEventListener('click', function (e) { e.stopPropagation(); var x;
        if (e.target.closest('[data-btec-filtros]')) { fecha(); filtros(b); return; }
        if (e.target.closest('[data-btec-vis]')) { fecha(); b.focus(); window.MOTOR_EXT.visualizacaoAgenda(true); return; } /* a aba da Agenda, na seção do bloco (03-agenda.js) */
        if ((x = e.target.closest('[data-btec-agr]'))) { S.agr = x.getAttribute('data-btec-agr'); fecha(); o.aoFiltrar(); return; }
        if ((x = e.target.closest('[data-btec-ord]'))) { S.ord = x.getAttribute('data-btec-ord'); fecha(); o.aoFiltrar(); } });
      S.menu = m; poe(m, b); b.setAttribute('aria-expanded', 'true'); marca();
    }
    function filtros(b) {
      var p = document.createElement('div'); p.className = 'ap-fpop btec-fpop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Filtros');
      var todos = o.tecnicos();
      p.innerHTML = '<b class="btec-mt">Filtros</b>' + FILTROS.map(function (f) { var vs = []; todos.forEach(function (t) { var v = f[2](t); if (v && vs.indexOf(v) < 0) vs.push(v); }); vs.sort(function (a, c) { return a.localeCompare(c, 'pt-BR'); });
        return '<label>' + f[1] + '<select data-btec-filtro="' + f[0] + '"><option value="">Todos</option>' + vs.map(function (v) { return '<option' + (S.filtro[f[0]] === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select></label>'; }).join('') +
        '<button type="button" class="ap-limpa" data-btec-limpa>Limpar filtros</button>';
      p.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('[data-btec-limpa]')) { S.filtro = {}; fecha(); o.aoFiltrar(); } });
      p.addEventListener('change', function (e) { var s = e.target; if (s.hasAttribute('data-btec-filtro')) { S.filtro[s.getAttribute('data-btec-filtro')] = s.value; marca(); o.aoFiltrar(); } });
      S.fpop = p; poe(p, b); marca();
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-btec-mais]'); if (b) { e.stopPropagation(); if (S.menu || S.fpop) fecha(); else menu(b); return; }
      if (e.target.closest('[data-btec-lupa]')) { S.aberta = true; marca(); el.querySelector('[data-btec-busca]').focus(); }
    });
    el.addEventListener('input', function (e) { if (e.target.hasAttribute('data-btec-busca')) { S.busca = e.target.value; o.aoFiltrar(); } });
    el.addEventListener('focusout', function (e) { if (e.target.hasAttribute('data-btec-busca') && !e.target.value) { S.aberta = false; marca(); } });
    document.addEventListener('click', function (e) { var p = e.composedPath ? e.composedPath() : []; if ((S.menu && p.indexOf(S.menu) < 0) || (S.fpop && p.indexOf(S.fpop) < 0)) { if (p.indexOf(el) < 0) fecha(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (S.menu || S.fpop)) fecha(); });
    marca();
    return { el: el, filtrados: filtrados, grupos: grupos, seletor: SEL, estado: S, render: function () { SEL.render && SEL.render(); marca(); } };
  };
})();
