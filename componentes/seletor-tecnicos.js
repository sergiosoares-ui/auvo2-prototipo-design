/* Organismo «Técnicos e equipes» (Maira, 11/11, 4ª rodada): o MESMO seletor no Calendário e na Lista de técnicos do Mapa;
   vai ao DS depois. Botão-menu «Técnicos e equipes · Todos ▾» que abre o painel: «Todos» / «Nenhum», cada equipe com a
   própria caixa (marca e desmarca os técnicos dela) e os técnicos dentro. Técnicos sem equipe ficam no grupo «Sem equipe»,
   que funciona como uma equipe.
   6ª rodada: com opcoes.alternar, vira UM botão dividido — à esquerda o toggle (ícone de pessoa + «Por técnico», marcado
   quando ligado), à direita «Todos ▾» / «3 de 8 ▾», que abre o painel. No Calendário o toggle liga «Por técnico»; no Mapa
   abre e encolhe a coluna de técnicos.
   CSS próprio, prefixo «stec-», sem depender da página (só dos tokens do DS, com valor padrão).
   Uso: var s = SeletorTecnicos(elemento, opcoes); s.render();
        o elemento recebe o botão; s.montar(novoElemento) troca o lugar (para quem redesenha o próprio HTML). */
(function () {
  /* 12/11 (Maira, #1112-discovery-41): glifos Material Symbols Rounded cheio no lugar do traço do Lucide; o ic() abaixo não muda */
  var ICN = {
    User: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">person</text>',
    Users: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">group</text>',
    ChevronDown: '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">expand_more</text>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICN[n] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* «clique fora» pelo caminho do evento (composedPath): o componente redesenha a coluna no próprio clique, e o alvo sai do
     DOM; el.contains(alvo) daria falso e o painel fecharia no mesmo clique que o abriu (bug visto no navegador, 11/11) */
  function dentro(e, no) { var p = e.composedPath ? e.composedPath() : null; return p && p.length ? p.indexOf(no) >= 0 : no.contains(e.target); }
  var SEM = '__sem-equipe';

  var css = '.stec{display:inline-flex;min-width:0;max-width:100%}' +
    '.stec-bt{height:var(--stec-altura,30px);max-width:100%;min-width:0;border:1px solid var(--borda-sutil,#D9D6E3);background:var(--fundo-superficie);border-radius:var(--canto-botao,8px);display:inline-flex;align-items:center;gap:var(--md-sys-space-8);padding:0 var(--md-sys-space-8);font:inherit;font-weight:600;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal,#1F1B2E);cursor:pointer;white-space:nowrap}' +
    '.stec-bt.on{background:var(--fundo-selecionado,#EEEAF8);border-color:var(--borda-secundaria,#B9AEE0)}' +
    '.stec-bt svg{flex:none}.stec-rot{overflow:hidden;text-overflow:ellipsis}' +
    '.stec-n{font-size:var(--md-sys-typescale-body-small-size);background:var(--fundo-sutil,#F1EFF6);border-radius:10px;padding:1px 7px;font-weight:600}' +
    '.stec-split{display:inline-flex;min-width:0}' +
    '.stec-split>.stec-tg,.stec-split>.stec-bt{border-radius:0}' +
    '.stec-split>.stec-tg{border-top-left-radius:var(--canto-botao,8px);border-bottom-left-radius:var(--canto-botao,8px)}' +
    '.stec-split>.stec-bt{border-top-right-radius:var(--canto-botao,8px);border-bottom-right-radius:var(--canto-botao,8px);margin-left:-1px;gap:var(--md-sys-space-4);padding:0 var(--md-sys-space-8) 0 var(--md-sys-space-8)}' +
    '.stec-tg{height:var(--stec-altura,30px);border:1px solid var(--borda-sutil,#D9D6E3);background:var(--fundo-superficie);display:inline-flex;align-items:center;gap:var(--md-sys-space-8);padding:0 var(--md-sys-space-12);font:inherit;font-weight:600;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal,#1F1B2E);cursor:pointer;white-space:nowrap}' +
    '.stec-tg.on{background:var(--fundo-selecionado,#EEEAF8);border-color:var(--borda-secundaria,#B9AEE0);position:relative;z-index:1}' +
    '.stec-pop{position:fixed;z-index:60;background:var(--fundo-superficie);border:1px solid var(--borda-sutil,#D9D6E3);border-radius:var(--canto-card,12px);box-shadow:0 8px 24px rgba(20,16,40,.16);width:300px;max-height:70vh;overflow:auto;padding:var(--md-sys-space-8) 0;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal,#1F1B2E)}' +
    '.stec-pop label{display:flex;gap:var(--md-sys-space-8);align-items:center;padding:var(--md-sys-space-8) var(--md-sys-space-16);cursor:pointer}' +
    '.stec-pop label.stec-eq{font-weight:700;border-top:1px solid var(--borda-linha,#ECEAF2);margin-top:var(--md-sys-space-4);padding-top:var(--md-sys-space-12)}' +
    '.stec-pop label.stec-tc{padding-left:36px}' +
    '.stec-ac{display:flex;gap:var(--md-sys-space-12);padding:var(--md-sys-space-4) var(--md-sys-space-16) var(--md-sys-space-8)}' +
    '.stec-ac button{border:0;background:none;color:var(--texto-link,#5B45B0);font:inherit;font-weight:600;padding:0;cursor:pointer}';
  var st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

  window.SeletorTecnicos = function (el, o) {
    /* o: { tecnicos: fn → [ {id, n, eq} ] (eq vazio ou desconhecido = «Sem equipe»), equipes: fn → [ {id, n} ],
            ver: fn → {id: bool} (quem está escolhido), aoMudar({id: bool}),
            rotulo: 'Técnicos e equipes', semEquipe: 'Sem equipe', alinhar: 'esquerda' | 'direita', classeBotao: '',
            alternar: { rotulo: 'Ver técnicos', ligado: fn → bool, aoAlternar() } (opcional: botão dividido) } */
    var R = o.rotulo || 'Técnicos e equipes', SE = o.semEquipe || 'Sem equipe', pop = null;
    function grupos() {
      var ts = o.tecnicos(), eqs = o.equipes(), ids = {}, G = [];
      eqs.forEach(function (e) { ids[e.id] = 1; G.push({ id: e.id, n: e.n, tecs: ts.filter(function (t) { return t.eq === e.id; }) }); });
      var sem = ts.filter(function (t) { return !t.eq || !ids[t.eq]; });
      if (sem.length) G.push({ id: SEM, n: SE, tecs: sem });
      return G.filter(function (g) { return g.tecs.length; });
    }
    function ver() { return o.ver() || {}; }
    function render() {
      var ts = o.tecnicos(), v = ver(), n = ts.filter(function (t) { return v[t.id]; }).length;
      el.classList.add('stec');
      var cont = '<span class="stec-n">' + (n === ts.length ? 'Todos' : n + ' de ' + ts.length) + '</span>', cb = o.classeBotao ? ' ' + o.classeBotao : '';
      var A = o.alternar;
      if (A) {
        var lig = !!A.ligado();
        el.innerHTML = '<span class="stec-split" role="group" aria-label="' + esc(A.rotulo) + '">' +
          '<button type="button" class="stec-tg' + cb + (lig ? ' on' : '') + '" data-stec-tg aria-pressed="' + lig + '" title="' + esc(A.titulo || A.rotulo) + '">' + ic('User', 15) + esc(A.rotulo) + '</button>' +
          '<button type="button" class="stec-bt' + cb + (pop ? ' on' : '') + '" data-stec-bt aria-haspopup="true" aria-expanded="' + !!pop + '" title="' + esc(R) + '" aria-label="' + esc(R) + ': ' + (n === ts.length ? 'Todos' : n + ' de ' + ts.length) + '">' + cont + ic('ChevronDown', 14) + '</button></span>';
      } else
      el.innerHTML = '<button type="button" class="stec-bt' + (pop ? ' on' : '') + cb + '" data-stec-bt aria-haspopup="true" aria-expanded="' + !!pop + '" title="Escolher técnicos e equipes">' +
        ic('Users', 15) + '<span class="stec-rot">' + esc(R) + '</span>' + cont + ic('ChevronDown', 14) + '</button>';
      if (pop) pintaPop();
    }
    function pintaPop() {
      var v = ver(), h = '<div class="stec-ac"><button type="button" data-stec-tudo="1">Todos</button><button type="button" data-stec-tudo="0">Nenhum</button></div>';
      grupos().forEach(function (g) {
        var on = g.tecs.filter(function (t) { return v[t.id]; }).length;
        h += '<label class="stec-eq"><input type="checkbox" data-stec-eq="' + esc(g.id) + '"' + (on === g.tecs.length ? ' checked' : '') + (on && on < g.tecs.length ? ' data-meio="1"' : '') + '>' + ic('Users', 15) + esc(g.n) + '</label>';
        g.tecs.forEach(function (t) { h += '<label class="stec-tc"><input type="checkbox" data-stec-tc="' + esc(t.id) + '"' + (v[t.id] ? ' checked' : '') + '>' + ic('User', 15) + esc(t.n) + '</label>'; });
      });
      pop.innerHTML = h;
      pop.querySelectorAll('[data-meio]').forEach(function (c) { c.indeterminate = true; });
    }
    function muda(fn) { var v = Object.assign({}, ver()); fn(v); o.aoMudar && o.aoMudar(v); render(); }
    function abre() {
      var b = el.querySelector('[data-stec-bt]').getBoundingClientRect();
      pop = document.createElement('div'); pop.className = 'stec-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', R);
      pop.style.top = (b.bottom + 6) + 'px';
      pop.style.left = (o.alinhar === 'direita' ? Math.max(8, b.right - 300) : b.left) + 'px';
      pop.addEventListener('click', function (e) {
        e.stopPropagation();                                /* clique no painel não fecha nada da tela */
        var x = e.target.closest('[data-stec-tudo]'); if (!x) return;
        var on = x.getAttribute('data-stec-tudo') === '1';
        muda(function (v) { o.tecnicos().forEach(function (t) { v[t.id] = on; }); });
      });
      pop.addEventListener('change', function (e) {
        var i = e.target, tc = i.getAttribute('data-stec-tc'), eq = i.getAttribute('data-stec-eq');
        if (tc) muda(function (v) { v[tc] = i.checked; });
        else if (eq) { var g = grupos().filter(function (x) { return x.id === eq; })[0]; if (g) muda(function (v) { g.tecs.forEach(function (t) { v[t.id] = i.checked; }); }); }
      });
      document.body.appendChild(pop); render();
    }
    function fecha() { if (pop) { pop.remove(); pop = null; render(); } }
    function liga(alvo) {
      alvo.addEventListener('click', function (e) {
        if (e.target.closest('[data-stec-tg]')) { e.stopPropagation(); if (pop) { pop.remove(); pop = null; } o.alternar.aoAlternar(); render(); return; }
        if (e.target.closest('[data-stec-bt]')) { e.stopPropagation(); if (pop) fecha(); else abre(); }
      });
    }
    document.addEventListener('click', function (e) { if (pop && !dentro(e, el)) fecha(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });
    liga(el);
    return {
      render: render, fecha: fecha, aberto: function () { return !!pop; }, grupos: grupos,
      montar: function (novo) { if (novo === el) return; el = novo; liga(el); render(); }
    };
  };
  window.SeletorTecnicos.SEM_EQUIPE = SEM;
})();
