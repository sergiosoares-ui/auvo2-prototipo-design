/* Lista de passos com progresso (DS, EST-DS-PASSOS opção B, Maira, #1207-discovery-51; estudo estudos/ds-passos-2026-11-27). Só desenha: quem usa passa os
   passos já com a situação e trata os cliques (data-ps-ac="<ação>" data-ps-k="<passo>"). Ordem livre, um passo sugerido, situação em texto, sem pontos
   nem selos (D-33). Estilo em ds/criar.css (.ds-passos, .ds-progresso).
   progresso({ nome, feitos, total, obrFeitos, obr })       «4 de 13 feitos · 2 de 6 obrigatórios» e a barra
   lista({ nome, passos: [{ k, t, d, tag, forte, s: 'falta' | 'feito' | 'pulado', sit, agora, acoes: [{ ac, t, pri, rotulo }], ajuda: { t, tx: [frases], ac: { ac, t } } }] }); a ajuda abre e fecha no próprio passo
   texto(o) e acerta(el, o): a contagem, para mudar sem redesenhar o que está em volta */
(function () {
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function pct(o) { return Math.round(100 * o.feitos / Math.max(1, o.total)); }
  var P = window.ListaPassos = {
    texto: function (o) { return o.feitos + ' de ' + o.total + ' feitos · ' + o.obrFeitos + ' de ' + o.obr + ' obrigatórios'; },
    barra: function (o) { return '<div class="ds-progresso" data-ds="Barra de progresso" role="progressbar" aria-label="' + e(o.nome) + '" aria-valuemin="0" aria-valuemax="' + o.total + '" aria-valuenow="' + o.feitos + '" aria-valuetext="' + e(P.texto(o)) + '"><span style="width:' + pct(o) + '%"></span></div>'; },
    progresso: function (o) { return '<div class="ds-passos-prog" data-ps-prog=""><span data-ps-conta="">' + e(P.texto(o)) + '</span>' + P.barra(o) + '</div>'; },
    acerta: function (el, o) { var c = el.querySelector('[data-ps-conta]'), b = el.querySelector('.ds-progresso'); if (c) c.textContent = P.texto(o); if (!b) return; b.setAttribute('aria-valuemax', o.total); b.setAttribute('aria-valuenow', o.feitos); b.setAttribute('aria-valuetext', P.texto(o)); b.firstChild.style.width = pct(o) + '%'; },
    lista: function (o) { return '<ol class="ds-passos" data-ds="Lista de passos" aria-label="' + e(o.nome) + '">' + o.passos.map(function (p, i) {
      return '<li data-ps-passo="' + e(p.k) + '" data-ps-s="' + p.s + '"' + (p.agora ? ' aria-current="step"' : '') + '><span class="ds-passos-n" aria-hidden="true">' + (p.s === 'feito' ? '<span class="ms">check</span>' : i + 1) + '</span>' +
        '<div class="ds-passos-tx"><b>' + e(p.t) + '</b><span class="ds-passos-tag"' + (p.forte ? ' data-forte=""' : '') + '>' + e(p.tag) + '</span><p>' + e(p.d) + '</p><span class="ds-passos-sit">' + e(p.sit) + '</span>' + (p.ajuda ? '<details class="ds-passos-aj"><summary aria-label="' + e(p.ajuda.t + ' do passo ' + (i + 1) + ': ' + p.t) + '">' + e(p.ajuda.t) + '</summary>' + p.ajuda.tx.map(function (x) { return '<p>' + e(x) + '</p>'; }).join('') + (p.ajuda.ac ? '<button type="button" class="ds-passos-lk" data-ps-ac="' + p.ajuda.ac.ac + '" data-ps-k="' + e(p.k) + '">' + e(p.ajuda.ac.t) + '</button>' : '') + '</details>' : '') + '</div>' +
        '<div class="ds-passos-ac">' + (p.acoes || []).map(function (a) { return '<button type="button" class="' + (a.pri ? 'cr-b1' : 'ds-passos-lk') + '" data-ps-ac="' + a.ac + '" data-ps-k="' + e(p.k) + '" aria-label="' + e(a.t + (a.rotulo ? ' ' + a.rotulo : '') + ', passo ' + (i + 1)) + '">' + e(a.t) + '</button>'; }).join('') + '</div></li>'; }).join('') + '</ol>'; } };
})();
