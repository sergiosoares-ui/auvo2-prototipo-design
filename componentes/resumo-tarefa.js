/* Organismo «Resumo da tarefa» (Maira, 11/11 noite): o resumo em lista simples que aparece ao passar o mouse numa tarefa,
   o MESMO no Mapa (pino da tarefa, do A planejar e do técnico) e no Calendário (Dia, Semana e Mês). Não é o card.
   CSS próprio, prefixo «rtf-», sem depender da página (só dos tokens do DS, com valor padrão).
   Uso: var r = ResumoTarefa({ el: <ul> existente (opcional), relativoA: elemento de referência (opcional) });
        r.mostra(chave, linhas, evento)   linhas = [ [rótulo, valor] ] ou [ [rótulo, valor, cor] ] (o valor com cor sai nessa cor)
        r.move(evento); r.esconde();
   Coluna de rótulo: no mínimo 72 px, cresce até o rótulo mais longo (volta #1114-desenho-revisao-7: «Responsável» e «Duração estimada» passavam dos 72).
   17/11 (Maira, pedido 105947: «Mouse over em cima da tarefa esta sem padrão e quebrado»): a coluna de rótulo para em 112 px (cabe «Duração estimada») e quebra a linha
   dali em diante. Sem esse teto, as OS do técnico («08:00 · título», #1116-desenho-b-65) esticavam o rótulo até 266 px, o valor ficava com 0 e
   saía uma letra por linha, com o quadro de 1004 px de altura passando do mapa.
   Com relativoA, o resumo fica dentro dele (position:absolute) e não passa da borda; sem, fica na tela (position:fixed). */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = '.rtf{position:fixed;z-index:70;pointer-events:none;background:var(--fundo-superficie);border:1px solid var(--borda-sutil,#D9D6E3);border-radius:8px;box-shadow:var(--sombra-2,0 8px 24px rgba(20,16,40,.16));padding:var(--md-sys-space-8) var(--md-sys-space-12);margin:0;list-style:none;font-size:var(--texto-tamanho-13);display:grid;grid-template-columns:fit-content(112px) minmax(0,1fr);gap:3px 8px;max-width:300px;color:var(--texto-principal,#1F1B2E)}' +
    '.rtf.rtf-rel{position:absolute;z-index:5}.rtf[hidden]{display:none}' +
    '.rtf li{display:contents}.rtf li.rtf-sep{display:block;grid-column:1/-1;border-top:1px solid var(--borda-linha,#EEECE7);margin:var(--md-sys-space-4) 0}.rtf li span{color:var(--texto-secundario,#60606C);min-width:72px;overflow-wrap:anywhere}.rtf li b{font-weight:600;min-width:0;overflow-wrap:anywhere}';
  var st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

  window.ResumoTarefa = function (o) {
    o = o || {};
    var el = o.el || document.createElement('ul'), ref = o.relativoA || null, chave = null;
    el.classList.add('rtf'); if (ref) el.classList.add('rtf-rel');
    el.setAttribute('role', 'tooltip'); el.hidden = true;
    if (!el.parentNode) document.body.appendChild(el);
    function move(e) {
      if (el.hidden || !e) return;
      var R = ref ? ref.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      var x = e.clientX - R.left + 14, y = e.clientY - R.top + 14;
      if (x + el.offsetWidth > R.width - 8) x = e.clientX - R.left - el.offsetWidth - 14;
      if (y + el.offsetHeight > R.height - 8) y = e.clientY - R.top - el.offsetHeight - 14;
      el.style.left = Math.max(8, x) + 'px'; el.style.top = Math.max(8, y) + 'px';
    }
    function mostra(k, linhas, e) {
      if (k !== chave) {
        el.innerHTML = linhas.map(function (r) { if (r === '—') return '<li class="rtf-sep" aria-hidden="true"></li>'; /* 16/11 (#1116-desenho-b-12): divisória entre dois blocos (técnico e tarefa no mesmo ponto do Mapa) */ return '<li><span>' + esc(r[0]) + '</span><b' + (r[2] ? ' style="color:' + r[2] + '"' : '') + '>' + esc(r[1]) + '</b></li>'; }).join('');
        chave = k; el.setAttribute('data-de', k); el.hidden = false;
      }
      move(e);
    }
    function esconde() { el.hidden = true; chave = null; el.removeAttribute('data-de'); }
    return { mostra: mostra, move: move, esconde: esconde, el: el };
  };
})();
