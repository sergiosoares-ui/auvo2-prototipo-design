/* Tabela de dados (DS, EST-DS-TABELA opção A, Maira, #1207-discovery-51; estudo estudos/ds-tabela-2026-11-27). Só desenha; quem usa ordena, filtra e trata os
   cliques de ordenar (data-tb-ord="<coluna>") e de «Mostrar mais» (data-tb-mais). Abrir a linha é daqui. Estilo em ds/tabela.css.
   TabelaDados({ nome, classe, classeLinha, cols: [{ k, t, larg, num, ord, curta }], linhas: [{ id, v: { <k>: texto }, marcada, at }], ord: { k, dir: 'asc' | 'desc' },
     lote: fn(linha ou null) → html da caixa, n: quantas já à vista, total: da base, vazio: frase, soma: { <k>: texto } })
   cols: a primeira é o nome da linha. curta = vai para a 2ª linha do nome quando a tabela tem até 560 px; as outras vão para a linha aberta (▾). Nunca rola de lado.
   num = à direita, com algarismos da mesma largura (a unidade fica no título da coluna); ord = o título também ordena, e diz o mesmo que o «Ordenar» da barra */
(function () {
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var PASSO = 30, uid = 0;
  var T = window.TabelaDados = function (o) {
    var C = o.cols, cx = !!o.lote, P = C[0], curtas = C.filter(function (c) { return c.curta; }), resto = C.slice(1).filter(function (c) { return !c.curta; }), nc = cx ? 3 : 2 /* a linha aberta só existe na estreita, que tem a caixa, o nome e o ▾ */, base = 'ds-tb' + (++uid), vis = o.linhas.slice(0, o.n || PASSO);
    var cel = function (c) { return (c === P ? '' : ' data-tb-some=""') + (c.num ? ' data-tb-num=""' : ''); };
    var h = '<div class="ds-tabela-cx"><table class="ds-tabela' + (o.classe ? ' ' + o.classe : '') + '" data-ds="Tabela de dados"><caption>' + e(o.nome) + '</caption><colgroup>' + (cx ? '<col class="ds-tabela-c0">' : '') + C.map(function (c) { return '<col' + (c === P ? '' : ' data-tb-some=""') + (c.larg ? ' style="width:' + c.larg + 'px"' : '') + '>'; }).join('') + '<col class="ds-tabela-cv"></colgroup>' +
      '<thead><tr' + (o.classeLinha ? ' class="' + o.classeLinha + ' cab"' : '') + '>' + (cx ? '<th scope="col">' + o.lote(null) + '</th>' : '') + C.map(function (c) { var on = o.ord && o.ord.k === c.k;
        return '<th scope="col"' + cel(c) + (on ? ' aria-sort="' + (o.ord.dir === 'asc' ? 'ascending' : 'descending') + '"' : '') + '>' + (c.ord ? '<button type="button" data-tb-ord="' + e(c.k) + '">' + e(c.t) + (on ? '<span class="ms"' + (o.ord.dir === 'asc' ? ' data-sobe=""' : '') + ' aria-hidden="true">arrow_downward</span>' /* a fonte do DS só tem a que desce; a que sobe é ela virada */ : '') + '</button>' : e(c.t)) + '</th>'; }).join('') + '<td></td></tr></thead><tbody>' +
      vis.map(function (l, i) { var id = base + '-' + i, sub = curtas.map(function (c) { return l.v[c.k]; }).filter(Boolean).join(' · ');
        return '<tr' + (o.classeLinha || l.marcada ? ' class="' + [o.classeLinha, l.marcada ? 'ds-lote-marcado' : ''].filter(Boolean).join(' ') + '"' : '') + (l.at ? ' ' + l.at : '') + '>' + (cx ? '<td role="cell">' + o.lote(l) + '</td>' : '') + C.map(function (c) { var v = e(l.v[c.k] == null || l.v[c.k] === '' ? '—' : l.v[c.k]);
          return '<td role="cell"' + cel(c) + ' title="' + v + '"' + (c === P && sub ? ' data-tb-l2="' + e(sub) + '"' : '') + '>' + v + '</td>'; }).join('') +
          '<td>' + (resto.length ? '<button type="button" class="ds-tabela-abre" data-tb-abre="" aria-expanded="false" aria-controls="' + id + '" aria-label="Mais de ' + e(l.v[P.k]) + '"><span class="ms" aria-hidden="true">expand_more</span></button>' : '') + '</td></tr>' +
          (resto.length ? '<tr class="ds-tabela-det" id="' + id + '" hidden><td colspan="' + nc + '"><dl>' + curtas.concat(resto).map(function (c) { return '<div><dt>' + e(c.t) + '</dt><dd>' + e(l.v[c.k] || '—') + '</dd></div>'; }).join('') + '</dl></td></tr>' : ''); }).join('') + '</tbody>' +
      (o.soma ? '<tfoot><tr>' + (cx ? '<td></td>' : '') + C.map(function (c) { return '<td' + cel(c) + '>' + e(o.soma[c.k]) + '</td>'; }).join('') + '<td></td></tr></tfoot>' : '') + '</table>';
    if (!o.linhas.length) return h + '<div class="ds-vazio"><p class="ds-vazio-tx">' + e(o.vazio || 'Nenhum item.') + '</p></div></div>';
    var falta = o.linhas.length - vis.length;
    return h + '<div class="ds-tabela-pe"><span role="status">Mostrando ' + vis.length + ' de ' + (o.total || o.linhas.length) + '</span>' + (falta > 0 ? '<button type="button" class="cr-b0" data-tb-mais="">Mostrar mais ' + Math.min(PASSO, falta) + '</button>' : '') + '</div></div>'; };
  T.PASSO = PASSO;
  /* carregando: as mesmas colunas, com barras no lugar do texto */
  T.carregando = function (o) { return '<div class="ds-tabela-cx" aria-busy="true"><table class="ds-tabela" data-ds="Tabela de dados"><caption>' + e(o.nome) + ', carregando</caption><thead><tr>' + o.cols.map(function (c) { return '<th scope="col">' + e(c.t) + '</th>'; }).join('') + '</tr></thead><tbody aria-hidden="true">' + new Array((o.n || 6) + 1).join('<tr>' + o.cols.map(function () { return '<td><span class="ds-tabela-esq"></span></td>'; }).join('') + '</tr>') + '</tbody></table></div>'; };
  document.addEventListener('click', function (ev) { var b = ev.target && ev.target.closest && ev.target.closest('[data-tb-abre]'); if (!b) return; var d = document.getElementById(b.getAttribute('aria-controls')), ab = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(ab)); if (d) d.hidden = !ab; });
})();
