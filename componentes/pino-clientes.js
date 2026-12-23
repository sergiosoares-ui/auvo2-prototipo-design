/* Pino de clientes no mapa: componente dinâmico e totalizador (Maira, 12/11 19h00, item 9, #1112-discovery-66; auvo-9b).
   «quando tenho um cliente, aparece o ícone; quando tenho muitos clientes naquela região, [...] o ícone se torna um totalizador
   utilizando o conceito de heatmap de densidade de clientes naquela área.»
   13/11 (Maira, MP-9): o funcionamento por zoom aprovado é a opção A do estudo estudos/pino-clientes-zoom-2026-11-13/ (grade de 44 px
   de TELA refeita a cada zoom), aqui como parâmetro do mesmo componente (regra #1113-discovery-11: um componente só). E o ajuste
   estético: cliente sozinho e grupo são da mesma família A (componentes/familia-icones.js): o mesmo quadrado, o grupo com o número.

   Como decide (boas práticas de mapa com muitos pontos):
   - Agrupa por GRADE: cada cliente cai numa célula do tamanho do raio, em px de tela (uma passada, O(n)); células vizinhas cujos centros
     ficam a menos de um raio se juntam. Como a grade é de tela, aproximar o mapa separa os grupos em pinos; afastar junta.
   - Só desenha o que está dentro da área visível (com margem).
   - Grupo = 1 cliente → o quadrado com o glifo «apartment». Grupo com minGrupo ou mais, ou com pinos que se sobreporiam (22 px)
     → o mesmo quadrado com o número e, por baixo, a mancha de densidade (sem clique: nunca rouba o clique de outro pino).
   - Em todo zoom, a soma dos números (grupo = n, pino = 1) é o total de clientes da área desenhada.

   Uso:
     var PC = PinoClientes({ clientes: [{ id, n, p: [x, y] }], raio: 44, minGrupo: 3, desloca: [14, 4],
                              pos: function (c, z) { return [x, y]; },   // opcional: posição na TELA no zoom z (padrão c.p + desloca)
                              escala: function () { return 1 / zoom; }, // opcional: a camada vai dentro de um <g> já escalado
                              aoPassar, aoEscolher, selecionado });
     svg.insertAdjacentHTML('beforeend', PC.camada('0 0 1000 620', z));   // z opcional: nível de zoom do mapa
     PC.liga(elementoQueContemOSvg); PC.grupos('0 0 1000 620', z)
   alvo = { tipo: 'cliente', id, cliente } ou { tipo: 'grupo', ids: [...], clientes: [...], n, p: [x, y] }; aoPassar(null) ao sair. */
(function () {
  var COR = '#5B4C94', SEQ = 0;
  if (!document.getElementById('pc-css')) { var st = document.createElement('style'); st.id = 'pc-css';
    st.textContent = '.pc [data-pc]:focus{outline:none}.pc [data-pc]:focus-visible rect{stroke:#5B45B0;stroke-width:3}';
    document.head.appendChild(st); }
  window.PinoClientes = function (o) {
    o = o || {};
    var R = o.raio || 44, MIN = o.minGrupo || 3, DX = (o.desloca || [14, 4])[0], DY = (o.desloca || [14, 4])[1], ULT = [], ID = 'pc-calor-' + (++SEQ);
    var F = window.FamiliaIconesMapa ? window.FamiliaIconesMapa() : null;
    function lista() { return typeof o.clientes === 'function' ? o.clientes() : (o.clientes || []); }
    function pos(c, z) { return o.pos ? o.pos(c, z) : [c.p[0] + DX, c.p[1] + DY]; }

    function grupos(vb, z) {
      var v = String(vb || '0 0 1000 620').split(/[\s,]+/).map(Number), M = R;
      var cel = {}, gs = [];
      lista().forEach(function (c) {
        var q = pos(c, z), x = q[0], y = q[1];
        if (x < v[0] - M || y < v[1] - M || x > v[0] + v[2] + M || y > v[1] + v[3] + M) return; /* fora da área visível */
        var k = Math.floor(x / R) + ',' + Math.floor(y / R), g = cel[k];
        if (!g) { g = cel[k] = { cs: [], qs: [], sx: 0, sy: 0 }; gs.push(g); }
        g.cs.push(c); g.qs.push(q); g.sx += x; g.sy += y;
      });
      gs.forEach(function (g) { g.x = g.sx / g.cs.length; g.y = g.sy / g.cs.length; });
      for (var mudou = true; mudou;) { mudou = false;
        for (var i = 0; i < gs.length && !mudou; i++) for (var j = i + 1; j < gs.length; j++) {
          var a = gs[i], b = gs[j];
          if (Math.abs(a.x - b.x) < R && Math.abs(a.y - b.y) < R && Math.hypot(a.x - b.x, a.y - b.y) < R) {
            a.cs = a.cs.concat(b.cs); a.qs = a.qs.concat(b.qs); a.sx += b.sx; a.sy += b.sy; a.x = a.sx / a.cs.length; a.y = a.sy / a.cs.length; gs.splice(j, 1); mudou = true; break; } } }
      var fim = [];
      gs.forEach(function (g) {
        var junto = g.cs.length >= MIN || g.qs.some(function (c, i) { return g.qs.some(function (d, j) { return j > i && Math.abs(c[0] - d[0]) < 22 && Math.abs(c[1] - d[1]) < 22; }); });
        if (g.cs.length > 1 && junto) fim.push({ tipo: 'grupo', n: g.cs.length, p: [g.x, g.y], ids: g.cs.map(function (c) { return c.id; }), clientes: g.cs });
        else g.cs.forEach(function (c, k) { fim.push({ tipo: 'cliente', id: c.id, cliente: c, p: g.qs[k] }); });
      });
      return fim;
    }

    function camada(vb, z) {
      var G = ULT = grupos(vb, z), max = 1, sel = o.selecionado ? o.selecionado() : null, man = '', pin = '';
      G.forEach(function (g) { if (g.tipo === 'grupo' && g.n > max) max = g.n; });
      G.forEach(function (g, i) {
        var x = g.p[0], y = g.p[1];
        if (g.tipo === 'grupo') {
          var f = Math.sqrt(g.n / max), r = 22 + 30 * f;
          man += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="url(#' + ID + ')" opacity="' + (0.45 + 0.45 * f).toFixed(2) + '"/>';
          pin += F.desenha({ tipo: 'clientes', n: g.n, x: x, y: y, semMancha: true, classe: 'pc-grupo', dados: { pc: i, n: g.n } });
        } else pin += F.desenha({ tipo: 'cliente', x: x, y: y, rotulo: g.cliente.n, selecionado: sel != null && sel === g.id, classe: 'pc-pino', dados: { pc: i } });
      });
      return '<g class="pc" data-zoom="' + (z == null ? '' : z) + '"><defs><radialGradient id="' + ID + '"><stop offset="0" stop-color="' + COR + '" stop-opacity=".55"/><stop offset=".55" stop-color="' + COR + '" stop-opacity=".22"/><stop offset="1" stop-color="' + COR + '" stop-opacity="0"/></radialGradient></defs>' +
        '<g class="pc-mancha" pointer-events="none">' + man + '</g>' + pin + '</g>';
    }

    function alvo(e) { var g = e.target && e.target.closest && e.target.closest('.pc [data-pc]'); return g ? ULT[+g.getAttribute('data-pc')] || null : null; }
    function liga(el) {
      if (!el || el.__pc) return; el.__pc = 1; var hov = null;
      el.addEventListener('mouseover', function (e) { var a = alvo(e); if (a !== hov) { hov = a; if (o.aoPassar) o.aoPassar(a); } });
      el.addEventListener('mouseleave', function () { if (hov) { hov = null; if (o.aoPassar) o.aoPassar(null); } });
      el.addEventListener('click', function (e) { var a = alvo(e); if (a && o.aoEscolher) o.aoEscolher(a); });
      el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var a = alvo(e); if (a && o.aoEscolher) { e.preventDefault(); o.aoEscolher(a); } });
    }
    return { camada: camada, grupos: grupos, liga: liga };
  };
})();
