/* Linha do tempo: UM componente para toda lista de eventos com hora (regra #1113-discovery-11, organismo dinâmico).
   Origem (Maira, 13/11, pedido 164154, «Esse timeline do resumo ... ficou muito bom, use ela»): a linha do tempo da opção C do estudo
   MP-11 (estudos/resumo-tec-mapa-2026-11-13/resumo-tec-mapa.js, regras .rtm-c .rtm-lista): hora numa coluna de 40, marcador de 16
   (bolinha vazia de 8 com contorno 2), traço de 2 ligando os eventos, e o último evento (o mais recente) com a bolinha cheia.
   Primeiro uso: o Detalhe do dia do card do técnico no Mapa (Resumo_tec_mapa). Vale também para qualquer opção da MP-11.

   Uso:
     LinhaDoTempo.html({ itens: [[hora, texto, sub, variante]], rotulo: 'Detalhe do dia', classe: 'tc-rol', rola: true })
       → '<ol class="ldt …">…</ol>'; quem chama cuida do título e do «Ver mais» (decide quantos itens passar).
     variante: 'critico' → o evento crítico (08/12, /ds-codigo; EST-DIA-COLABORADOR, opção A, #1207-discovery-51): bolinha cheia e texto no vermelho do crítico;
       a linha de baixo fica como nas outras, e o leitor de tela ouve «Crítico:» antes do texto, porque a cor não diz sozinha. Vazio = o evento comum.
     rola: true → altura máxima e rolagem só na lista (o resto do card fica parado).
   O CSS entra uma vez no <head> (id ldt-css). Cores pelos tokens do leve, com o valor de reserva do estudo. */
(function () {
  var CSS = [
    '.ldt{list-style:none;margin:var(--md-sys-space-8) 0 0;padding:0 var(--md-sys-space-4) 0 0;display:flex;flex-direction:column;gap:0}',
    '.ldt.ldt-rola{max-height:168px;overflow-y:auto;overscroll-behavior:contain}',
    '.ldt li{display:grid;grid-template-columns:40px 16px 1fr;column-gap:var(--md-sys-space-8);padding-bottom:var(--md-sys-space-8);position:relative;font-size:var(--md-sys-typescale-body-small-size);line-height:16px}',
    '.ldt li::before{content:"";grid-column:2;grid-row:1;justify-self:center;width:8px;height:8px;margin-top:var(--md-sys-space-4);border-radius:50%;background:var(--fundo-superficie,#fff);border:2px solid var(--texto-secundario,#60606C);z-index:1}',
    '.ldt li::after{content:"";position:absolute;left:55px;top:12px;bottom:-4px;width:2px;background:var(--borda-linha,#EEECE7)}',
    '.ldt li:last-child::after{display:none}',
    '.ldt li:last-child::before{background:var(--texto-secundario,#60606C)}',
    '.ldt time{grid-column:1;grid-row:1;color:var(--texto-secundario,#60606C);font-variant-numeric:tabular-nums}',
    '.ldt li > span{grid-column:3;grid-row:1;color:var(--texto-principal,#201136)}',
    '.ldt small{display:block;color:var(--texto-secundario,#60606C);font-size:var(--md-sys-typescale-body-small-size);line-height:16px}',
    /* 16/11 (pedido 175144): o item destacado pela linha do tempo do técnico */
    '.ldt li.ldt-marco{background:var(--fundo-selecionado,#F1EEF9);border-radius:var(--md-sys-shape-corner-small,6px)}',
    '.ldt li.ldt-marco::before{border-color:var(--acao-primaria,#5B45B0);background:var(--acao-primaria,#5B45B0)}',
    '.ldt li[data-ldt-v=critico]::before{border-color:var(--risco-texto);background:var(--risco-texto)}',
    '.ldt li[data-ldt-v=critico] > span > b{font-weight:600;color:var(--risco-texto)}',
    '.ldt-oc{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}'
  ].join('\n');
  function injeta() { if (document.getElementById('ldt-css')) return; var s = document.createElement('style'); s.id = 'ldt-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.LinhaDoTempo = {
    html: function (o) {
      o = o || {}; injeta();
      var r = esc(o.rotulo || '');
      return '<ol class="ldt' + (o.rola ? ' ldt-rola' : '') + (o.classe ? ' ' + o.classe : '') + '" tabindex="0"' + (r ? ' aria-label="' + r + '"' : '') + '>' +
        (o.itens || []).map(function (h) { var cr = h[3] === 'critico'; return '<li data-ldt-h="' + esc(h[0]) + '"' + (cr ? ' data-ldt-v="critico"' : '') + '><time>' + esc(h[0]) + '</time><span>' + (cr ? '<i class="ldt-oc">Crítico: </i><b>' + esc(h[1]) + '</b>' : esc(h[1])) + (h[2] ? '<small>' + esc(h[2]) + '</small>' : '') + '</span></li>'; }).join('') + '</ol>';
    }
  };
})();
