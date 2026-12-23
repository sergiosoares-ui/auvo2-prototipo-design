/* Organismo «Lista em coluna» (Lista_em_coluna; Maira 13/11, #1113-discovery-11 e #1113-discovery-17 itens 2 a 4):
   a casca única das colunas ao lado do mapa (Técnicos e A planejar), parametrizada pelo contexto, nunca copiada por tela.
   - Cabeçalho: ícone + título + contagem; à direita, a chave «No mapa» (opcional) e o botão que recolhe (a coluna não fecha,
     só encolhe) ou, onde a tela ainda fecha a coluna (Calendário), o ✕ de fechar.
   - Recolhida: coluna de 64 com «Expandir lista» no topo, na altura do cabeçalho; clique em qualquer lugar dela expande.
   - Chave «No mapa»: ligada = os itens da lista aparecem no mapa; desligada = o item só aparece no mapa com o mouse sobre ele
     na lista (quem desenha o mapa é a tela; a coluna só avisa).
   Uso: var c = ListaEmColuna(el, p); el.innerHTML = c.cabecalho(n) + (c.recolhida() ? c.expandir() : '') + corpo; c.marca();
   p: { lado: 'esquerda' | 'direita', icone: '<svg…>', titulo, attrs: {recolher: 'data-x', expandir: 'data-y'} (atributos extras),
        recolhida: fn → bool, noMapa: fn → bool | null (sem chave), aoRecolher(), aoExpandir(viaBotao), aoFechar() (✕ no lugar do
        recolher), aoNoMapa(bool), textos: {recolher, expandir, fechar, noMapa, dicaNoMapa} } */
(function () {
  function g(n) { return '<text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none">' + n + '</text>'; }
  var GLIFO = { 'mais-v': 'more_vert' }; /* chave do DS (ds/icones.json) → glifo; o ⋮ do item usa a chave */
  function ic(n, s) { n = GLIFO[n] || n; return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g(n) + '</svg>'; }
  /* o botão só de ícone que recolhe (aberta) ou expande a coluna; um só, também para o menu lateral (Maira, 23/11, ficha menu-e-ajustes item 5:
     «o componente de recolher o menu não ficou bom, precisa ser menor, utilize o mesmo que foi usado no componente, de lista em coluna») */
  function btRecolhe(aberta, esq, attrs, rot) { return '<button type="button" class="lec-bt" ' + (aberta ? 'data-lec-recolher' : 'data-lec-expandir') + ' ' + (attrs || '') + ' title="' + esc(rot) + '" aria-label="' + esc(rot) + '" aria-expanded="' + aberta + '">' + ic(aberta === esq ? 'chevron_left' : 'chevron_right', 16) + '</button>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* estilo: ds/lista-em-coluna.css (L6, 24/11; era injetado aqui num <style>) */
  window.ListaEmColuna = function (el, p) {
    var X = Object.assign({ recolher: 'Recolher lista', expandir: 'Expandir lista', fechar: 'Fechar', noMapa: 'No mapa', dicaNoMapa: 'Ligada: os itens da lista aparecem no mapa. Desligada: o item aparece no mapa com o mouse sobre ele na lista.' }, p.textos || {});
    var A = p.attrs || {}, esq = p.lado !== 'direita';
    function recolhida() { return !!(p.recolhida && p.recolhida()); }
    function cabecalho(n) {
      var nm = p.noMapa ? p.noMapa() : null, fim = '';
      if (nm !== null && nm !== undefined) fim += '<label class="lec-sw" title="' + esc(X.dicaNoMapa) + '"><input type="checkbox" role="switch" data-lec-nomapa aria-label="' + esc(X.noMapa + ' · ' + p.titulo) + '"' + (nm ? ' checked' : '') + '><b></b>' + esc(X.noMapa) + '</label>';
      if (p.aoRecolher) fim += btRecolhe(true, esq, A.recolher, X.recolher);
      else if (p.aoFechar) fim += '<button type="button" class="lec-bt" data-lec-fechar ' + (A.fechar || '') + ' title="' + esc(X.fechar) + '" aria-label="' + esc(X.fechar) + '">' + ic('close', 16) + '</button>';
      return '<div class="lec-cab ' + (p.classeCab || '') + '">' + (p.icone || '') + '<span class="lec-t">' + esc(p.titulo) + '</span> <span class="lec-n ' + (p.classeN || '') + '">' + n + '</span>' + (fim ? '<span class="lec-fim">' + fim + '</span>' : '') + '</div>';
    }
    function expandir() {
      return '<div class="lec-expw ' + (p.classeExp || '') + '">' + btRecolhe(false, esq, A.expandir, X.expandir) + '</div>';
    }
    function marca() { el.classList.toggle('lec-enc', recolhida()); }
    el.classList.add('painel-lateral', 'lec');
    /* fase de captura: a casca decide antes do conteúdo; recolhida, qualquer clique expande e nada do conteúdo reage */
    el.addEventListener('click', function (e) {
      if (recolhida()) { e.stopPropagation(); var viaBt = !!e.target.closest('[data-lec-expandir]'); p.aoExpandir && p.aoExpandir(viaBt);
        if (viaBt) { var r = el.querySelector('[data-lec-recolher]'); if (r) r.focus(); } return; }
      if (e.target.closest('[data-lec-recolher]')) { e.stopPropagation(); p.aoRecolher && p.aoRecolher(); var x = el.querySelector('[data-lec-expandir]'); if (x) x.focus(); return; }
      if (e.target.closest('[data-lec-fechar]')) { e.stopPropagation(); p.aoFechar && p.aoFechar(); return; }
      if (e.target.closest('.lec-sw')) e.stopPropagation(); /* a chave não escolhe item nem abre menu */
    }, true);
    el.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-lec-nomapa')) { e.stopPropagation(); p.aoNoMapa && p.aoNoMapa(e.target.checked); } }, true);
    return { cabecalho: cabecalho, expandir: expandir, marca: marca, recolhida: recolhida };
  };
  /* o item da lista em coluna (um só para todas as colunas). q: { classe, attrs (texto de atributos do item), antes (html antes do ícone, ex.: a
     caixa do lote), icone (html do ícone de 28), titulo, linhas: [html de cada linha de apoio], mais: { attr, rotulo, classe } (o ⋮; sem ele, não sai) } */
  window.ListaEmColuna.botao = btRecolhe; /* (aberta, esquerda, atributos extras, rótulo) */
  window.ListaEmColuna.item = function (q) {
    var m = q.mais;
    return '<div data-ds="Lista em coluna" class="lec-it ' + (q.classe || '') + '" data-lec-item="" ' + (q.attrs || '') + '>' + (q.antes || '') + (q.icone || '') +
      '<div class="lec-m ' + (q.classeM || '') + '"><span class="t" title="' + esc(q.titulo) + '">' + esc(q.titulo) + '</span>' + (q.linhas || []).filter(Boolean).map(function (l) { return '<span class="o">' + l + '</span>'; }).join('') + '</div>' +
      (m ? '<button type="button" class="lec-itm ' + (m.classe || '') + '" ' + m.attr + ' aria-haspopup="menu" aria-expanded="false" aria-label="' + esc(m.rotulo) + '" title="Mais ações">' + ic('mais-v', 16) + '</button>' : '') + '</div>';
  };
})();
