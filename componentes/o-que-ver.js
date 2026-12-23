/* Organismo «O que ver» (Maira, 11/11, 7ª rodada): o MESMO botão-menu no Mapa e no Calendário.
   Botão «O que ver ▾» que abre um painel com seções; cada seção é de caixas (várias) ou de rádios (uma).
   CSS próprio, prefixo «oqv-», sem depender da página (só dos tokens do DS, com valor padrão).
   Uso: var v = OQueVer(elemento, opcoes); v.render();
   opcoes: { rotulo: 'O que ver', classeBotao: '', alinhar: 'esquerda' | 'direita',
             secoes: [ {titulo, tipo: 'caixa' | 'radio' | 'escolha', nome, itens: [ {id, rotulo} ], cabecalho?} ],
             («escolha», 04/12, PM do Service: uma linha só, rótulo + seleção, para grupo de opções que se excluem e é secundário; o Mapa abria
              quatro grupos de rádio, 17 linhas, ao ligar «Clientes no mapa». «cabecalho» é o título do bloco, antes da primeira linha)
             valor(nome, id) → bool (caixa) | valor(nome) → id (rádio), aoMudar(nome, id, ligado) } */
(function () {
  /* 12/11 (Maira, #1112-discovery-41): glifos Material Symbols Rounded cheio no lugar do traço do Lucide; o ic() abaixo não muda */
  /* 13/11 (Maira, #1113-discovery-5): «O que ver» deixa de usar «layers», que é o Agrupar (ds/icones.json) e era também o Tipo de mapa;
     13/11: «visibility» (olho) entrou na fonte (c18f7d48, #1113-ds-codigo-4) e substitui o provisório «left_panel_open»: o que
     o O que ver mais faz é abrir e fechar as colunas ao lado */
  var ICN = {
    Ver: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">visibility</text>',
    ChevronDown: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">expand_more</text>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICN[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* «clique fora» pelo caminho do evento (composedPath): o componente redesenha a coluna no próprio clique, e o alvo sai do
     DOM; el.contains(alvo) daria falso e o painel fecharia no mesmo clique que o abriu (bug visto no navegador, 11/11) */
  function dentro(e, no) { var p = e.composedPath ? e.composedPath() : null; return p && p.length ? p.indexOf(no) >= 0 : no.contains(e.target); }
  var css = '.oqv{display:inline-flex;min-width:0}' +
    '.oqv-bt{height:var(--oqv-altura,30px);border:1px solid var(--borda-sutil,#D9D6E3);background:var(--fundo-superficie);border-radius:var(--canto-botao,8px);display:inline-flex;align-items:center;gap:var(--md-sys-space-8);padding:0 var(--md-sys-space-12);font:inherit;font-weight:600;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal,#1F1B2E);cursor:pointer;white-space:nowrap}' +
    '.oqv-bt.on{background:var(--fundo-selecionado,#EEEAF8);border-color:var(--borda-secundaria,#B9AEE0)}' +
    '.oqv-pop{position:fixed;z-index:60;width:280px;max-height:70vh;overflow:auto;background:var(--fundo-superficie);border:1px solid var(--borda-sutil,#D9D6E3);border-radius:var(--canto-campo,8px);box-shadow:0 8px 24px rgba(20,16,40,.16);padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal,#1F1B2E)}' +
    '.oqv-pop b{display:block;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario,#60606C);margin:var(--md-sys-space-8) 0 var(--md-sys-space-4)}' +
    '.oqv-pop label{display:flex;gap:var(--md-sys-space-8);align-items:center;padding:3px 0;cursor:pointer}' +
    '.oqv-pop label.oqv-esc{justify-content:space-between;padding:4px 0;cursor:default}.oqv-esc>span{flex:1 1 auto;min-width:0}' +
    '.oqv-esc select{flex:0 0 132px;width:132px;height:32px;padding:0 var(--md-sys-space-8);border:1px solid var(--borda-campo);border-radius:var(--canto-campo,8px);background:var(--fundo-superficie);color:inherit;font:inherit;cursor:pointer;text-overflow:ellipsis}' +
    '.oqv-esc select.on{border-color:var(--borda-secundaria);background:var(--fundo-selecionado);font-weight:600}';
  var st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

  window.OQueVer = function (el, o) {
    var R = o.rotulo || 'O que ver', pop = null;
    function render() {
      el.classList.add('oqv');
      el.innerHTML = '<button type="button" class="oqv-bt' + (pop ? ' on' : '') + (o.classeBotao ? ' ' + o.classeBotao : '') + '" data-oqv-bt aria-haspopup="true" aria-expanded="' + !!pop + '">' + ic('Ver', 15) + esc(R) + ic('ChevronDown', 14) + '</button>';
      if (pop) pintaPop();
    }
    function pintaPop() {
      pop.innerHTML = o.secoes.map(function (s) {
        if (s.tipo === 'escolha') { var v = o.valor(s.nome) || '';
          return (s.cabecalho ? '<b>' + esc(s.cabecalho) + '</b>' : '') + '<label class="oqv-esc"><span>' + esc(s.titulo) + '</span><select data-oqv-nome="' + esc(s.nome) + '"' + (v ? ' class="on"' : '') + '>' +
            s.itens.map(function (i) { return '<option value="' + esc(i.id) + '"' + (v === i.id ? ' selected' : '') + '>' + esc(i.rotulo) + '</option>'; }).join('') + '</select></label>'; }
        return '<b>' + esc(s.titulo) + '</b>' + s.itens.map(function (i) {
          var on = s.tipo === 'radio' ? o.valor(s.nome) === i.id : !!o.valor(s.nome, i.id);
          return '<label><input type="' + (s.tipo === 'radio' ? 'radio' : 'checkbox') + '" name="oqv-' + esc(s.nome) + '" data-oqv-nome="' + esc(s.nome) + '" value="' + esc(i.id) + '"' + (on ? ' checked' : '') + '> ' + esc(i.rotulo) + '</label>';
        }).join('');
      }).join('');
    }
    function abre() {
      var b = el.querySelector('[data-oqv-bt]').getBoundingClientRect();
      pop = document.createElement('div'); pop.className = 'oqv-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', R);
      pop.style.top = (b.bottom + 6) + 'px';
      pop.style.left = (o.alinhar === 'direita' ? Math.max(8, b.right - 280) : b.left) + 'px';
      pop.addEventListener('click', function (e) { e.stopPropagation(); });
      pop.addEventListener('change', function (e) {
        var i = e.target, n = i.getAttribute('data-oqv-nome'); if (!n) return;
        o.aoMudar && o.aoMudar(n, i.value, i.type === 'radio' || i.tagName === 'SELECT' ? true : i.checked);
        if (pop) pintaPop();
      });
      document.body.appendChild(pop); render();
    }
    function fecha() { if (pop) { pop.remove(); pop = null; render(); } }
    el.addEventListener('click', function (e) { if (e.target.closest('[data-oqv-bt]')) { e.stopPropagation(); if (pop) fecha(); else abre(); } });
    document.addEventListener('click', function (e) { if (pop && !dentro(e, el)) fecha(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });
    return { render: render, fecha: fecha, aberto: function () { return !!pop; } };
  };
})();

/* ---- Organismo «Período» na mesma casa do O que ver (os dois formam a barra da Agenda; carrega antes de agenda/mapa.js e agenda/calendario.js sem mexer no index) ---- */
/* Organismo «Período» (navegação de período da Agenda: Hoje · ‹ rótulo › · Dia | Semana | Mês). UM componente para o Mapa e o
   Calendário (Maira 13/11, #1113-discovery-31 item 6.2: «O componente utilizado para navegação de periodo no mapa, está mais bem
   acabado do que o do calendário, e eles deveriam ser o mesmo»; regra do organismo dinâmico #1113-discovery-11). É o do Mapa, tirado
   de agenda/mapa.js; a tela só diz o rótulo, o modo e o que fazer em cada clique. O visual mora em ds/periodo.css (.agm-per).
   DS-TRES (27/11, /ds-codigo): é o componente «Período» do DS (Figma 497:6112): class ds-periodo e data-ds="Período" no grupo; a API fica a mesma.
   Uso: var P = Periodo(el, { modo: fn → 'dia'|'semana'|'mes', rotulo: fn → texto, aoHoje(), aoNav(-1|1), aoModo(m), idRotulo, idModo });
        P.render() depois de cada mudança. */
(function () {
  var SETA = { '-1': '<path d="M15 18l-6-6 6-6"/>', '1': '<path d="M9 18l6-6-6-6"/>' };
  function seta(s) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SETA[s] + '</svg>'; }
  window.Periodo = function (el, p) {
    el.innerHTML = '<div class="agm-per ds-periodo" data-ds="Período" role="group" aria-label="Período"><button type="button" class="t-bt" data-agm-hoje>Hoje</button>' +
      '<button type="button" class="t-bi" data-agm-nav="-1" aria-label="Anterior" title="Anterior">' + seta('-1') + '</button>' +
      /* 19/11 (Maira, pedido 123235: «ao clicar aqui  deveria abrir um calendário para eu escolher um periodo. e esse deveria ser igual sempre»):
         com p.calendario, o rótulo do intervalo é o botão que abre o calendário de escolha de período (o diálogo do núcleo, button.per → perAbre:
         Dia, Semana, Mês, intervalo livre de dois cliques e «Limpar período»). Sem p.calendario (Mapa e Calendário da Agenda), o rótulo segue texto. */
      /* 03/12 (varredura da Agenda, MAP-02 e MAP-14; decisão 4 do PM do Service: «No Mapa, o período é sempre um dia… Controle que não muda nada na
         tela não aparece»): dois parâmetros opcionais, sem mudar quem não os passa (Lista e Calendário): p.modos = os modos que a tela usa (com um
         só, o segmentado Dia · Semana · Mês não entra); p.calendario === 'dia' = o calendário do rótulo escolhe UM dia (data-per-dia, lido pelo
         diálogo do núcleo: só o mês, o clique no dia aplica e fecha). Toca padrão (organismo Período): para a Maira ver */
      (p.calendario ? '<button type="button" class="agm-per-rot per" data-agm-cal' + (p.calendario === 'dia' ? ' data-per-dia' : '') + ' aria-haspopup="dialog" aria-expanded="false" title="Escolher o período"' + (p.idRotulo ? ' id="' + p.idRotulo + '"' : '') + ' aria-live="polite"></button>'
        : '<span class="agm-per-rot"' + (p.idRotulo ? ' id="' + p.idRotulo + '"' : '') + ' aria-live="polite"></span>') +
      '<button type="button" class="t-bi" data-agm-nav="1" aria-label="Próximo" title="Próximo">' + seta('1') + '</button>' +
      (p.modos && p.modos.length < 2 ? '</div>' : '<div class="seg"' + (p.idModo ? ' id="' + p.idModo + '"' : '') + '><button type="button" data-agm-m="dia">Dia</button><button type="button" data-agm-m="semana">Semana</button><button type="button" data-agm-m="mes">Mês</button>' +
      /* 17/11 (parte 4): «Intervalo…» abria o diálogo do núcleo. 19/11 (pedido 123235): o diálogo passa a abrir no clique do rótulo do intervalo
         (p.calendario), e o componente fica igual ao do print dela («Hoje ‹ 05/10 a 11/10 › Dia Semana Mês»); o «Intervalo…» sai como botão à parte. */
      '</div></div>');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-agm-m]'); if (b) { p.aoModo(b.getAttribute('data-agm-m')); return; }
      b = e.target.closest('[data-agm-nav]'); if (b) { p.aoNav(+b.getAttribute('data-agm-nav')); return; }
      if (e.target.closest('[data-agm-hoje]')) p.aoHoje();
    });
    function render() {
      /* 03/12 (MAP-18): o núcleo põe o ícone de calendário no rótulo (perPinta) e o textContent daqui o apagava no primeiro redesenho (o rótulo
         encolhia 18 px e os vizinhos andavam); o ícone fica e só o texto troca */
      var rr = el.querySelector('.agm-per-rot'), ri = rr.querySelector('svg'); rr.textContent = p.rotulo(); if (ri) rr.insertBefore(ri, rr.firstChild);
      var m = p.modo();
      [].forEach.call(el.querySelectorAll('[data-agm-m]'), function (b) { var on = b.getAttribute('data-agm-m') === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      /* 19/11 (pedido 123235: «Quando estou no dia de hoje  esse itens deveria ficar marcado»): «Hoje» marcado quando o período inclui hoje (p.hoje) */
      var bh = el.querySelector('[data-agm-hoje]'), oh = !!(p.hoje && p.hoje()); bh.classList.toggle('on', oh); bh.setAttribute('aria-pressed', String(oh));
      /* 20/11 (devolução C3): o rótulo do período nunca quebra linha; sem espaço corta com reticências (agenda-modos.css), e o title leva o texto inteiro */
      var rc = el.querySelector('[data-agm-cal]'); if (rc) { rc.setAttribute('aria-label', 'Período: ' + rc.textContent + '. Escolher o período no calendário'); rc.title = 'Período: ' + rc.textContent + '. Escolher o período'; }
    }
    return { render: render, el: el };
  };
/* ---- Organismo «Faixa da página» (17/11, Desenho A, parte 4; Maira #1116-discovery-100: «O componente de definição de periodo ganhou um
   local padronizado nas telas, e todas as telas de areas devem ter o mesmo padrão. o icone e componente de escolher o periodo da barra de
   ferramenta deve sair, nas telas que o periodo deve ir para cima, que sao as telas de area.»). Extraído da Lista da Agenda (organização A,
   #1116-discovery-71 e -91): põe o organismo Período no canto superior esquerdo da área, ANTES do primeiro bloco (linha de indicadores ou
   barra de ferramentas) e tira o «Período» (button.per) da barra de ferramentas. A tela só diz o Período (as mesmas opções do Periodo).
   Uso: var P = FaixaPagina(m, { periodo: { modo, rotulo, aoHoje, aoNav, aoModo, idRotulo, idModo } });  → o Periodo, já desenhado.
   Margens: as da área (data-ag-margem na Agenda; agenda-modos.css). A classe agl-per fica a mesma da Agenda para a Agenda não mudar nem
   1 px; ao entrar nas outras telas de área, o próximo lote decide se ganha nome próprio. */
  window.FaixaPagina = function (m, p) {
    if (!m || !p || !p.periodo) return null;
    var bar = m.querySelector('.mt-barra'), b0 = bar && bar.querySelector('button.per'); if (b0) b0.remove(); /* o seletor sai da barra (#1116-discovery-100) */
    var w = document.createElement('div'); w.className = 'agl-per'; w.setAttribute('data-agl-per', ''); w.setAttribute('data-ds', 'Faixa da página'); /* DS-TRES: o lugar do Período no alto */
    var li = m.querySelector('[data-ds="Linha de indicadores"]'), ref = li && bar && li.parentNode === bar.parentNode ? li : bar || m.firstElementChild;
    if (ref && ref.parentNode) ref.parentNode.insertBefore(w, ref); else m.insertBefore(w, m.firstChild);
    var P = window.Periodo(w, p.periodo); P.render(); return P;
  };
/* ---- Organismo «Faixa de aviso» (08/12, /ds-codigo; EST-DS-FAIXA, opção B «fundo de tom», decidida pela Maira em 07/12, #1207-discovery-51 (1)): uma situação que dura, no topo da tela, da aba ou de um bloco. Não é o aviso
   curto, que some sozinho, nem a Faixa de novidade, que continua como está. Uma por nível; com duas, fica a crítica. Estilo em ds/painel.css, junto da novidade. Uso: window.FaixaAviso({ tipo: 'neutra' | 'critica',
   titulo, linhas: [textos], icone: <svg>, acao: { t, at, botao }, fecha: { t, at }, nome, at, classe, escopo: 'bloco' }) devolve o HTML. titulo e linhas são texto; html, no lugar deles, é trecho já pronto. acao é link;
   botao: true faz o botão primário. at = atributos prontos (data-…). Sem animação, e não rouba o foco */
  window.FaixaAviso = function (o) { var e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }, L = o.linhas || [], at = function (x) { return x ? ' ' + x : ''; };
    return '<section class="ds-faixa-aviso' + (o.classe ? ' ' + o.classe : '') + '" data-ds="Faixa de aviso" data-ds-variante="' + (o.tipo === 'critica' ? 'critica' : 'neutra') + '"' + (o.escopo ? ' data-ds-escopo="' + o.escopo + '"' : '') + ' role="region" aria-label="' + e(o.nome || o.titulo) + '"' + at(o.at) + '>' +
      '<div class="ds-faixa-aviso-tx">' + (o.icone || '') /* dentro do texto: acompanha a 1ª linha também quando o botão é mais alto que ela */ + (o.html ? '<p>' + o.html + '</p>' : (o.titulo ? '<p><b>' + e(o.titulo) + '</b>' + (o.junto ? ' ' + e(o.junto) : '') + '</p>' : '') + L.map(function (x) { return '<p>' + e(x) + '</p>'; }).join('')) + '</div>' +
      (o.acao ? (o.acao.botao ? '<button type="button" class="mp117-bt"' : '<button type="button" class="ds-faixa-aviso-ir"') + at(o.acao.at) + '>' + e(o.acao.t) + '</button>' : '') + (o.fecha ? '<button type="button" class="mp117-x" aria-label="' + e(o.fecha.t) + '" title="' + e(o.fecha.dica || o.fecha.t) + '"' + at(o.fecha.at) + '>×</button>' : '') + '</section>'; };
})();
