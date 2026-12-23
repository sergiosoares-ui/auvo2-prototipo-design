/* Topo de relatório (organismo único; modelo C aprovado em #1114-discovery-26). Liga em toda página de relatório (tela com «foto») cujo
   telas/<id>.json tem a chave «topo»; o que muda de um relatório para outro é só a configuração. Feito com o que já existe no leve:
   barra padrão das listas (motor.js › barraLista), linha de indicadores (ds/indicadores.css, r122), tokens de ds/ds-tokens.css e o bloco
   de área da Relatórios › Visão geral (cartão com título e pergunta, números e lista de barras, como «Por que perdemos»).
   NOVO, a levar ao DS: o visual pequeno dentro do indicador (linha, barra com traço, barra em partes), em tinta neutra.
   topo: {
     pergunta · barra: 'acima' | 'abaixo' (a barra em relação aos indicadores) · recalcula: true | false (busca, Filtros e Período
     mudam indicadores e gráficos; false = eles olham o período inteiro) · busca · agrupar · ordenar · periodo · data (coluna de data)
     filtros: { «rótulo do campo nos Filtros»: «coluna» } · esperado: { coluna: resposta esperada } · substitui: [títulos de blocos]
     filtros também aceita { col, grupos } e { col, valores: { opção: [valores da coluna] } } · herda: [colunas em que a célula vazia repete a de cima]
     indicadores: [{ rotulo, calc, visual?, filtra? }] · graficos: { chave: { titulo, pergunta?, calc, uni, moeda?, sinal?, nota? } } · painel: [2 chaves] }
   O indicador cujo calc separa linhas filtra a tabela ao clique (aria-pressed, como nas telas de área) e a página diz «Mostrando N de M»;
   o que não separa não tem cara de clicável. A tabela é a da página: o filtro esconde linhas e a linha «Total» é refeita; o resumo bate. */
(function () {
  var M = window.MOTOR_EXT || (window.MOTOR_EXT = {}), antes = M.pagina, ST = {}, EST = {}, SEMEST = {}, MENU = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var sy = function (n, w) { return '<svg aria-hidden="true" width="' + w + '" height="' + w + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="display:block;flex:0 0 auto"><text x="0" y="24" font-family="Material Symbols Rounded" font-size="24" fill="currentColor" stroke="none" style="letter-spacing:0;word-spacing:0;font-weight:400;font-style:normal;text-transform:none;font-feature-settings:\'liga\'">' + n + '</text></svg>'; };
  var num = function (s) { var m = String(s).replace(/[−–]/g, '-').replace(/R\$\s*/, '').replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : 0; };
  var moeda = function (v) { return (v < 0 ? '−' : '') + 'R$ ' + br(Math.abs(v)); };
  var hm = function (s) { var m = String(s).match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null; };
  var ddmm = function (s) { var m = String(s).match(/(\d\d)\/(\d\d)/); return m ? '2026-' + m[2] + '-' + m[1] : null; };
  var dur = function (s) { var m = String(s).match(/(\d+)\s*h\s*(\d+)?/), n = String(s).match(/^(\d+)\s*min/); return m ? +m[1] * 60 + +(m[2] || 0) : n ? +n[1] : 0; };
  var hhmm = function (m) { return Math.floor(m / 60) + ' h ' + String(Math.round(m % 60)).padStart(2, '0'); };
  var br = function (v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var pl = function (n, u) { return n + ' ' + (Math.abs(n) === 1 ? u[0] : u[1]); };

  /* ---------- linhas da tabela ---------- */
  function tabela(pg) {
    var E = (ST[pg.getAttribute('data-rel-pag')] || {}).T, sel = E && E.encaixe && E.encaixe.tabela || 'section.r1-cx table';
    var t = [].filter.call(pg.querySelectorAll(sel), function (x) { return x.querySelector('tbody tr'); })[0]; if (!t) return null; prepara(t);
    var cab = [].map.call(t.querySelectorAll('thead th[data-col]'), function (h) { return h.getAttribute('data-col'); }), tot = null;
    var L = [].map.call(t.querySelectorAll('tbody tr:not([data-tr-aberta])'), function (tr) { var c = [].map.call(tr.querySelectorAll('td[data-ci]'), function (td) { return td.getAttribute('data-v'); }), o = { tr: tr, txt: tr.textContent.toLowerCase() };
      cab.forEach(function (h, i) { o[h] = c[i]; }); if (/^Total$/i.test(c[0])) { tot = o; return null; } return o; }).filter(Boolean);
    (E && E.herda || []).forEach(function (h) { var a = ''; L.forEach(function (o) { if (o[h]) a = o[h]; else if (a) { o[h] = a; o.txt += ' ' + a.toLowerCase(); } }); }); /* MIG-RELAT-009: topo.herda = colunas em que a célula vazia repete a de cima; vale para a busca e os filtros */
    var ft = t.querySelector('tfoot tr'); if (ft && !tot) { tot = { tr: ft }; [].forEach.call(ft.querySelectorAll('td[data-ci]'), function (td, i) { if (cab[i]) tot[cab[i]] = td.getAttribute('data-v'); }); }
    return { t: t, cab: cab, L: L, tot: tot };
  }
  /* guarda, uma vez, o nome de cada coluna e o valor e o desenho de cada célula: o arranjo (empilhar, esconder, abrir) parte sempre deles */
  function prepara(t) {
    if (t.hasAttribute('data-tr-prep')) return; t.setAttribute('data-tr-prep', '');
    [].forEach.call(t.querySelectorAll('thead th:not([data-tr-ab-col])'), function (h, i) { h.setAttribute('data-col', h.textContent.replace(/\s+/g, ' ').trim()); h.setAttribute('data-ci', i); h.setAttribute('data-h', h.innerHTML); });
    [].forEach.call(t.querySelectorAll('tbody tr, tfoot tr'), function (tr, i0) { tr.setAttribute('data-tr-i', i0); [].forEach.call(tr.children, function (td, i) { td.setAttribute('data-ci', i); td.setAttribute('data-h', td.innerHTML);
      td.setAttribute('data-v', td.firstElementChild && td.children.length > 1 ? td.firstElementChild.textContent.trim() : td.textContent.replace(/\s+/g, ' ').trim()); }); });
  }
  /* ---------- ordenar (TABELA-DE-DADOS, grupo 3, /ds-codigo, 08/12; EST-DS-TABELA opção A, #1207-discovery-51): o «Ordenar por» da barra não fazia nada em nenhum relatório ----------
     Ordena pela barra ou pelo título da coluna, que mostra a seta; os dois dizem o mesmo, também na chegada. Data, número e duração começam do maior; texto, de A a Z; clicar de novo no título
     inverte. Sem valor vai sempre para o fim. Em relatório com grupos (a linha do grupo tem menos células), a 1ª coluna ordena os grupos e as outras ordenam dentro de cada um. A linha «Total»
     fica por último. topo.ordenarCol = { opção: coluna } quando os nomes não batem; numa coluna «A → B» vale o B. Relatório com uma opção só (DRE, Fluxo de caixa) tem ordem própria e não muda */
  var PRI = ['Urgente', 'Alta', 'Média', 'Normal', 'Baixa'];
  function ordCol(cab, T, op) { var c = (T.ordenarCol || {})[op] || op; return cab.indexOf(c) >= 0 ? c : cab.filter(function (x) { return x.indexOf(c) === 0; })[0] || null; }
  function ordTem(T) { return (T.ordenar || []).length > 1; }
  function ordTipo(V) { var C = V.filter(Boolean), todos = function (re) { return C.length && C.every(function (v) { return re.test(v); }); };
    return todos(/^\d\d\/\d\d/) ? 'data' : todos(/^(\d+ ?h( ?\d+)?|\d+ min)$/) ? 'dur' : todos(/^[−–-]?\s?(R\$ ?)?[−–-]?[\d.]+(,\d+)?( ?(%|km|un\.))?$/) ? 'num' : C.length && C.every(function (v) { return PRI.indexOf(v) >= 0; }) ? 'pri' : 'txt'; }
  function trI(a, b) { return a.tr.getAttribute('data-tr-i') - b.tr.getAttribute('data-tr-i'); }
  function ordena(tb, T, st) {
    if (!ordTem(T)) return; if (!st.ord) st.ord = { op: T.ordenar[0], dir: null }; var col = ordCol(tb.cab, T, st.ord.op); if (!col) return; var iC = tb.cab.indexOf(col), n = tb.cab.length, pos = tb.L.slice();
    var val = function (o) { var td = o.tr.querySelector('td[data-ci="' + iC + '"]'), v = String(td && td.getAttribute('data-v') || '').trim(); if (/→/.test(col) && td) { var x = document.createElement('div'); x.innerHTML = td.getAttribute('data-h'); v = x.textContent.split('→').pop().trim(); } v = v.replace(/^[▸▾]\s*/, ''); return /^(—|-|Sem (valor|data).*)?$/.test(v) ? '' : v; };
    var cab0 = function (o) { return o.tr.querySelectorAll('td[data-ci]').length < n; }, G = [], g = null, temG = tb.L.some(cab0); tb.L.slice().sort(trI).forEach(function (o) { /* empate: a ordem de origem, para voltar igual depois do Agrupar */ if (!g || (temG && cab0(o))) { g = { h: temG && cab0(o) ? o : null, L: [] }; G.push(g); if (g.h) return; } g.L.push(o); });
    var folhas = tb.L.filter(function (o) { return !(temG && cab0(o)); }), V = new Map(); folhas.forEach(function (o) { V.set(o, val(o)); }); var tp = iC === 0 && temG ? 'txt' : ordTipo(folhas.map(function (o) { return V.get(o); })); if (!st.ord.dir) st.ord.dir = tp === 'txt' || tp === 'pri' ? 'asc' : 'desc'; st.ord.col = col;
    var neg = tp === 'num' && folhas.every(function (o) { return num(V.get(o)) <= 0; }), k = function (v) { return tp === 'data' ? +(v.slice(3, 5) + v.slice(0, 2)) * 1e4 + (hm(v) || 0) : tp === 'dur' ? dur(v) : tp === 'num' ? (neg ? Math.abs(num(v)) : num(v)) : tp === 'pri' ? PRI.indexOf(v) : v; };
    var sinal = st.ord.dir === 'asc' ? 1 : -1, cmp = function (a, b) { if (!a || !b) return a ? -1 : b ? 1 : 0; var x = k(a), y = k(b); return sinal * (tp === 'txt' ? x.localeCompare(y, 'pt', { numeric: true }) : x - y); };
    if (temG && iC === 0) G.sort(function (a, b) { return a.h && b.h ? cmp(a.h.tr.textContent.trim(), b.h.tr.textContent.trim()) : 0; }); else G.forEach(function (q) { q.L.sort(function (a, b) { return cmp(V.get(a), V.get(b)); }); });
    var R = []; G.forEach(function (q) { if (q.h) R.push(q.h); R.push.apply(R, q.L); }); if (R.some(function (o, i) { return o !== pos[i]; })) { var tbd = pos[0].tr.parentNode; R.forEach(function (o) { tbd.appendChild(o.tr); }); if (tb.tot && tb.tot.tr.parentNode === tbd) tbd.appendChild(tb.tot.tr); tb.L = R; }
  }
  /* o título das colunas que ordenam é um botão; a seta fica na que ordena agora (a fonte do DS só tem a que desce: a que sobe é ela virada) */
  function ordTitulos(tb, T, st) { if (!ordTem(T)) return; T.ordenar.forEach(function (op) { var c = ordCol(tb.cab, T, op), th = c && tb.t.querySelector('thead th[data-ci="' + tb.cab.indexOf(c) + '"]'), on = st.ord && st.ord.col === c; if (!th) return;
    th.setAttribute('data-h', '<button type="button" class="ds-ordt" data-tr-ordt="' + esc(op) + '">' + esc(c) + (on ? '<span class="ms"' + (st.ord.dir === 'asc' ? ' data-sobe=""' : '') + ' aria-hidden="true">arrow_downward</span>' : '') + '</button>'); }); }
  function ordAria(tb, st) { [].forEach.call(tb.t.querySelectorAll('thead th'), function (h) { var b = h.querySelector('.ms') && h.style.display !== 'none' && st.ord; if (b) h.setAttribute('aria-sort', st.ord.dir === 'asc' ? 'ascending' : 'descending'); else h.removeAttribute('aria-sort'); }); }
  /* ---------- agrupar (REL-AGRUPAR, /ds-codigo, 08/12; regras-gerais.feature «Agrupar e Ordenar na barra», relatorio-tarefas.feature e relatorio-quest.feature): o «Agrupar por» da barra não fazia nada ----------
     Cada grupo é uma linha que abre e fecha, com o nome, a conta e a soma das colunas que o «Total» soma; os grupos abrem abertos e dentro deles vale o «Ordenar». Grupo sem linha não aparece; item sem
     valor fica em «Sem <opção>», por último. A linha do grupo leva data-tr-aberta para ninguém a contar como dado.
     topo.agruparCol = { opção: coluna | { col, linha2: a parte da 2ª linha da célula, grupos: «equipes», rotulo: «OS {v}», ordem: […] } } */
  function agrOp(T, st) { return st.agr && st.agr !== T.agrupar[0] && (T.agrupar || []).indexOf(st.agr) > 0 ? st.agr : null; }
  function agrupa(tb, T, st) {
    tb.G = null; var op = agrOp(T, st); if (!op) return; var C = (T.agruparCol || {})[op] || op; if (typeof C === 'string') C = { col: C }; var col = ordCol(tb.cab, {}, C.col); if (!col) return; var iC = tb.cab.indexOf(col), K = {}, G = [], eq = grupos(C), sem = 'Sem ' + op.toLowerCase();
    var val = function (o) { var td = o.tr.querySelector('td[data-ci="' + iC + '"]'), v = String(td && td.getAttribute('data-v') || '').trim(), x = document.createElement('div'); if (td) x.innerHTML = td.getAttribute('data-h');
      if (C.linha2 != null) v = ((x.lastElementChild || x).textContent.split(' · ')[C.linha2] || '').trim(); else if (/→/.test(col)) v = x.textContent.split('→').pop().trim();
      if (C.grupos) { var p = v, e = eq.filter(function (q) { return (q.tecnicos || []).some(function (n) { return p === n || p.indexOf(n + ' - ') === 0; }); })[0]; v = e ? e.nome : ''; } return /^(—|-)?$/.test(v) ? '' : v; };
    tb.L.forEach(function (o) { var v = val(o); if (!K['g' + v]) G.push(K['g' + v] = { v: v, nome: v ? (C.rotulo || '{v}').replace('{v}', v) : sem, L: [] }); K['g' + v].L.push(o); });
    var tp = ordTipo(G.map(function (g) { return g.v; })), dir = st.ord && st.ord.col === col && C.linha2 == null && !C.grupos ? st.ord.dir : tp === 'data' || (tp === 'num' && C.desce) ? 'desc' : 'asc', s = dir === 'desc' ? -1 : 1, or = C.ordem || (tp === 'pri' ? PRI : null);
    var fim = function (g) { return !g.v || g.nome === sem ? 1 : 0; }, k = function (v) { var i = or ? or.indexOf(v) : -1; return or ? (i < 0 ? 99 : i) : tp === 'data' ? +(v.slice(3, 5) + v.slice(0, 2)) : num(v); };
    G.sort(function (a, b) { return fim(a) - fim(b) || s * ((or || tp === 'data' || tp === 'num' ? k(a.v) - k(b.v) : 0) || a.v.localeCompare(b.v, 'pt', { numeric: true })); });
    tb.G = G; tb.L = [].concat.apply([], G.map(function (g) { return g.L; })); var bd = tb.L[0] && tb.L[0].tr.parentNode; tb.L.forEach(function (o) { bd.appendChild(o.tr); }); if (tb.tot && tb.tot.tr.parentNode === bd) bd.appendChild(tb.tot.tr);
  }
  /* o que o «Total» diz numa coluna, para as linhas L; null = a coluna não soma */
  function soma(v0, h, L, T) {
    var R = (T.rodape || {})[h], tudo = function (f) { return L.reduce(function (a, o) { return a + f(o[h]); }, 0); }; if (R) return R.texto.replace('{n}', L.filter(function (o) { return onde(o, R.onde); }).length); if (!h) return null;
    if (/^\d+ h \d\d$/.test(v0)) return hhmm(tudo(dur)); if (/^\d+ un\.$/.test(v0)) return L.filter(function (o) { return onde(o, T.somaRodape); }).reduce(function (a, o) { return a + num(o[h]); }, 0) + ' un.';
    if (/^\d+$/.test(v0) && T.contaRodape !== false) return String(tudo(num)); return /R\$/.test(v0) ? moeda(tudo(num)) : /km$/.test(v0) ? Math.round(tudo(num)) + ' km' : null;
  }
  function agrLinhas(tb, T, st, vis) {
    [].forEach.call(tb.t.querySelectorAll('tr[data-tr-fech]'), function (r) { r.removeAttribute('data-tr-fech'); }); if (!tb.G) return; var op = agrOp(T, st), tot = {}, n = 0;
    if (tb.tot) [].forEach.call(tb.tot.tr.querySelectorAll('td[data-ci]'), function (td, i) { if (i) tot[tb.cab[n]] = td.getAttribute('data-v') || ''; n += td.colSpan || 1; });
    var H = [].filter.call(tb.t.querySelectorAll('thead th'), function (h) { return h.style.display !== 'none'; });
    tb.G.forEach(function (g) {
      var L = g.L.filter(function (o) { return vis.indexOf(o) >= 0; }); if (!L.length) return; var k = op + '|' + g.v, ab = !(st.agrF || {})[k], S = H.map(function (h, i) { var c = h.getAttribute('data-col'); return i && c && tot[c] != null ? soma(tot[c], c, L, T) : null; }), p = S.findIndex(function (x) { return x != null; }); if (p < 1) p = H.length;
      var r = document.createElement('tr'); r.className = 'ds-tabela-grupo'; r.setAttribute('data-tr-aberta', ''); r.setAttribute('data-tr-grupo', '');
      r.innerHTML = '<td colspan="' + p + '"><button type="button" data-tr-agr="' + esc(k) + '" aria-expanded="' + ab + '"><span class="ms" aria-hidden="true">' + (ab ? 'expand_more' : 'chevron_right') + '</span><b>' + esc(g.nome) + '</b><span>' + L.length + '</span></button></td>' +
        S.slice(p).map(function (x, i) { var c = L[0].tr.querySelector('td[data-ci="' + H[p + i].getAttribute('data-ci') + '"]'); var q = c && getComputedStyle(c); return '<td style="' + (q ? 'text-align:' + (q.textAlign || 'left') + ';padding-left:' + q.paddingLeft + ';padding-right:' + q.paddingRight /* a soma fica no prumo da coluna */ : '') + '">' + esc(x || '') + '</td>'; }).join('');
      g.L[0].tr.parentNode.insertBefore(r, g.L[0].tr); if (!ab) g.L.forEach(function (o) { o.tr.setAttribute('data-tr-fech', ''); var q = o.tr.nextElementSibling; if (q && q.hasAttribute('data-tr-aberta') && !q.hasAttribute('data-tr-grupo')) q.setAttribute('data-tr-fech', ''); });
    });
  }
  /* ---------- sem rolagem para o lado: empilha os campos irmãos, tira da tabela o que não cabe e leva para a linha aberta (▾) ---------- */
  function arruma(tb, T, st) {
    var t = tb.t, C = T.tabela || {}, cab = tb.cab, ci = function (n) { return cab.indexOf(n); }, acao = cab.filter(function (n) { return /^Ação$/.test(n); });
    var caixa = t.closest('.r1-tw') || t.parentElement; caixa.style.overflowX = 'hidden'; caixa.style.maxWidth = '100%';
    t.style.width = 'auto'; t.style.tableLayout = 'auto'; /* mede a largura natural; depois ocupa a caixa */
    [].forEach.call(t.querySelectorAll('[data-tr-ab-col], tr[data-tr-aberta]'), function (x) { x.remove(); });
    var marc = [].map.call(t.querySelectorAll('tbody td[data-ci] input:checked'), function (x) { return x.closest('td'); }), semCx = C.caixas && !t.querySelector('input[data-lote-cx]'); /* MIG-RELAT-6: a célula é refeita, e a marca da caixa volta no fim; tabela.caixas = a 1ª coluna é a de caixas, só com a ação em lote ligada */
    [].forEach.call(t.querySelectorAll('[data-ci]'), function (c) { c.innerHTML = c.getAttribute('data-h'); c.style.display = ''; c.style.whiteSpace = ''; });
    var emp = {}, sob = {}; (C.empilha || []).forEach(function (par) { if (ci(par[0]) >= 0 && ci(par[1]) >= 0) { emp[par[0]] = par[1]; sob[par[1]] = par[0]; } });
    (C.quebra || []).forEach(function (n) { [].forEach.call(t.querySelectorAll('[data-ci="' + ci(n) + '"]'), function (c) { c.style.whiteSpace = 'normal'; c.style.minWidth = '160px'; }); });
    var fixas = [cab[0]].concat(acao, C.fixas || []), fora = {};
    Object.keys(st.colOff || {}).forEach(function (n) { if (st.colOff[n] && fixas.indexOf(n) < 0) fora[n] = 'escolha'; });
    var ordem = (C.sai || []).concat(cab.slice().reverse()).filter(function (n, i, a) { return a.indexOf(n) === i && fixas.indexOf(n) < 0 && !sob[n]; });
    function pinta() {
      [].forEach.call(t.querySelectorAll('[data-ci]'), function (c) { var n = cab[+c.getAttribute('data-ci')], dentro = !fora[n] && !sob[n];
        if (sob[n] && !fora[sob[n]]) dentro = false; else if (sob[n] && fora[sob[n]]) dentro = false; if (semCx && c.getAttribute('data-ci') === '0') dentro = false;
        c.style.display = dentro ? '' : 'none';
        if (emp[n] && !fora[n]) { var b = c.parentNode.querySelector('[data-ci="' + ci(emp[n]) + '"]'); if (b) c.innerHTML = '<span style="display:block">' + c.getAttribute('data-h') + '</span><span style="display:block;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size);font-weight:400">' + (c.tagName === 'TH' ? b.getAttribute('data-h') /* o título de baixo também ordena */ : b.getAttribute('data-h')) + '</span>'; }
        else c.innerHTML = c.getAttribute('data-h'); });
    }
    pinta(); var guard = 0;
    while (t.offsetWidth > caixa.clientWidth - (Object.keys(fora).some(function (x) { return fora[x] === 'cabe' || fora[x] === 'escolha'; }) ? 44 : 0) + 1 && guard++ < 30) { /* 44 = a coluna do ▾ */ var n = ordem.filter(function (x) { return !fora[x]; })[0]; if (!n) break; fora[n] = 'cabe'; pinta(); }
    t.style.width = '100%';
    function monta() {
    var abertas = cab.filter(function (n) { return fora[n] || (sob[n] && fora[sob[n]]); });
    if (!abertas.length) return true;
    var vis = [].filter.call(t.querySelectorAll('thead th'), function (h) { return h.style.display !== 'none'; }).length + 1;
    var th = document.createElement('th'); th.setAttribute('data-tr-ab-col', ''); th.innerHTML = '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Mais campos</span>'; th.style.position = 'relative'; t.querySelector('thead tr').appendChild(th);
    var ft = t.querySelector('tfoot tr'); if (ft) { var tf = document.createElement('td'); tf.setAttribute('data-tr-ab-col', ''); ft.appendChild(tf); }
    tb.L.forEach(function (o, i) {
      var k = o.tr.querySelector('td[data-ci="0"]').getAttribute('data-v') + '|' + o.tr.getAttribute('data-tr-i') /* a linha aberta segue a linha, não a posição */, on = !!(st.ab || {})[k], td = document.createElement('td'); td.setAttribute('data-tr-ab-col', '');
      td.innerHTML = '<button type="button" class="r1-lk" data-tr-ab="' + esc(k) + '" aria-expanded="' + on + '" aria-label="' + (on ? 'Fechar' : 'Ver mais campos') + '" title="' + (on ? 'Fechar' : 'Ver mais campos: ' + abertas.join(', ')) + '" style="font-size:var(--md-sys-typescale-title-medium-size);line-height:1">' + (on ? '▴' : '▾') + '</button>'; o.tr.appendChild(td);
      if (!on) return;
      var ab = document.createElement('tr'); ab.setAttribute('data-tr-aberta', ''); ab.hidden = o.tr.hidden;
      ab.innerHTML = '<td colspan="' + vis + '" style="background:var(--fundo-sutil);white-space:normal"><div style="max-width:' + Math.max(240, caixa.clientWidth - 32) + 'px;display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:var(--md-sys-space-8) var(--md-sys-space-16);padding:var(--md-sys-space-4) 0">' +
        abertas.map(function (n) { var c = o.tr.querySelector('[data-ci="' + ci(n) + '"]'); return '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-2);min-width:0"><span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">' + esc(n) + '</span><span style="overflow-wrap:anywhere">' + (c ? c.getAttribute('data-h') : '—') + '</span></div>'; }).join('') + '</div></td>';
      o.tr.parentNode.insertBefore(ab, o.tr.nextSibling);
    });

      return true;
    }
    for (var vez = 0; vez < 20; vez++) { /* com o ▾ e a linha aberta já na tabela, confere de novo: se ainda passar da caixa, mais uma coluna vai para o ▾ */
      [].forEach.call(t.querySelectorAll('[data-tr-ab-col], tr[data-tr-aberta]'), function (x) { x.remove(); }); monta();
      if (caixa.scrollWidth <= caixa.clientWidth + 1) break; var n2 = ordem.filter(function (x) { return !fora[x]; })[0]; if (!n2) break; fora[n2] = 'cabe'; pinta(); }
    marc.forEach(function (td) { var x = td.querySelector('input[type=checkbox]'); if (x) x.checked = true; });
    st.fora = fora;
  }
  /* ---------- cálculos (genéricos; o que muda por relatório é a configuração) ---------- */
  function onde(o, w) { if (!w) return true; return Object.keys(w).every(function (k) { var v = String(o[k] || ''); return w[k].em ? w[k].em.indexOf(v) >= 0 : w[k].fora ? w[k].fora.indexOf(v) < 0 : w[k].tem ? v.indexOf(w[k].tem) >= 0 : true; }); }
  function calc(c, L, T) {
    var S = L.filter(function (o) { return onde(o, c.onde); });
    switch (c.fn) {
      case 'pct': { var n = S.length, t = L.length; return { valor: t ? Math.round(100 * n / t) + '%' : '—', comp: n + ' de ' + pl(t, c.uni), sub: S, n: n, de: t }; }
      case 'conta': return { valor: String(S.length), comp: c.comp || pl(S.length, c.uni), sub: S };
      case 'noHorario': { var B = L.filter(function (o) { return hm(o[c.hora]) != null && hm(o[c.data]) != null; }), A = B.filter(function (o) { return hm(o[c.hora]) <= hm(o[c.data]) + (c.tol || 15); });
        return { valor: A.length + ' de ' + B.length, comp: 'até ' + (c.tol || 15) + ' min do horário', sub: A, n: A.length, de: B.length }; }
      case 'mediaDuracao': { var D = S.filter(function (o) { return hm(o[c.de]) != null && hm(o[c.ate]) != null; }), d = D.map(function (o) { return hm(o[c.ate]) - hm(o[c.de]); }), m = d.length ? Math.round(d.reduce(function (a, x) { return a + x; }, 0) / d.length) : 0;
        return { valor: d.length ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') : '—', comp: 'média em ' + pl(d.length, c.uni), sub: D, pontos: d }; }
      case 'moda': { var G = conta(S, c.col); return G.length ? { valor: G[0][0], comp: G[0][1] + ' de ' + pl(S.length, c.uni), sub: S.filter(function (o) { return o[c.col] === G[0][0]; }), partes: G } : { valor: '—', comp: 'sem dados no período' }; }
      case 'soma': { var s = S.reduce(function (a, o) { return a + num(o[c.col]); }, 0); return { valor: c.moeda ? moeda(s) : Math.round(s) + ' ' + c.uni, comp: c.comp ? c.comp.replace(/\{([^}]+)\}/g, function (_, k) { var v = S.reduce(function (a, o) { return a + num(o[k]); }, 0); return k === 'por' ? 'R$ ' + br(s / Math.max(1, S.reduce(function (a, o) { return a + num(o[c.por]); }, 0))) : Math.round(v); }) : 'no período', v: s,
        partes: c.partes ? c.partes.map(function (q) { return [q[0], S.reduce(function (a, o) { return a + num(o[q[1]]); }, 0)]; }) : null }; }
      case 'dif': { var a = S.reduce(function (x, o) { return x + num(o[c.a]); }, 0), b = S.reduce(function (x, o) { return x + num(o[c.b]); }, 0);
        return { valor: (a - b > 0 ? '+' : '') + Math.round(a - b) + ' ' + c.uni, comp: c.ra + ' ' + Math.round(a) + ' · ' + c.rb + ' ' + Math.round(b), sub: S.filter(function (o) { return num(o[c.a]) < num(o[c.b]); }), n: a, de: b }; }
      case 'pctDe': { var x = S.reduce(function (q, o) { return q + num(o[c.a]); }, 0), y = S.reduce(function (q, o) { return q + num(o[c.b]); }, 0); return { valor: Math.round(x) + ' ' + c.uni, comp: (y ? Math.round(100 * x / y) : 0) + '% do ' + c.rb, partes: [[c.ra, x], ['Resto', Math.max(0, y - x)]] }; }
      case 'esperado': { var E = T.esperado || {}, tot = 0, ok = 0; S.forEach(function (o) { Object.keys(E).forEach(function (k) { if (o[k]) { tot++; if (o[k] === E[k]) ok++; } }); });
        return { valor: tot ? Math.round(100 * ok / tot) + '%' : '—', comp: ok + ' de ' + pl(tot, ['resposta', 'respostas']), sub: S.filter(function (o) { return Object.keys(E).every(function (k) { return !o[k] || o[k] === E[k]; }); }), n: ok, de: tot }; }
      case 'semFora': { var E2 = T.esperado || {}, F = S.filter(function (o) { return Object.keys(E2).some(function (k) { return o[k] && o[k] !== E2[k]; }); }); return { valor: F.length + ' de ' + S.length, comp: 'com resposta fora do esperado', sub: F, n: F.length, de: S.length }; }
      case 'maisFora': { var G2 = foraPor(S, T); return G2.length && G2[0][1] ? { valor: G2[0][0], comp: G2[0][1] + ' de ' + pl(S.length, ['resposta', 'respostas']) + ' fora', sub: S.filter(function (o) { return o[G2[0][0]] && o[G2[0][0]] !== T.esperado[G2[0][0]]; }) } : { valor: '—', comp: 'nenhuma resposta fora' }; }
      case 'media': { var V2 = S.map(function (o) { return num(o[c.col]); }).filter(function (v) { return !isNaN(v); }), md = V2.length ? V2.reduce(function (a, v) { return a + v; }, 0) / V2.length : 0;
        return { valor: V2.length ? (c.pre || '') + md.toLocaleString('pt-BR', { maximumFractionDigits: c.pre ? 2 : 1, minimumFractionDigits: c.pre ? 2 : 0 }) + (c.suf || '') : '—', comp: c.comp ? c.comp.replace('{n}', V2.length) : 'média de ' + pl(V2.length, c.uni), pontos: V2 }; }
      case 'somaTempo': { var tt = L.filter(function (o) { return onde(o, c.base); }).reduce(function (a, o) { return a + dur(o[c.col]); }, 0), sm = S.reduce(function (a, o) { return a + dur(o[c.col]); }, 0);
        return { valor: hhmm(sm), comp: c.onde ? (tt ? Math.round(100 * sm / tt) : 0) + '% do tempo total' : 'em ' + pl(S.length, c.uni), sub: c.onde ? S : null, n: sm, de: tt, partes: c.partesPor ? conta(S, c.partesPor).map(function (q) { return [q[0], S.filter(function (o) { return o[c.partesPor] === q[0]; }).reduce(function (a, o) { return a + dur(o[c.col]); }, 0)]; }) : null }; }
      case 'linha': { var Lr = (T._todas || L).concat(T._tot ? [T._tot] : []), r0 = Lr.filter(function (o) { return String(o[T._c0] || '').replace(/^[▸▾]\s*/, '') === c.rotulo; })[0], v0 = r0 ? r0[c.col] : '—'; return { valor: (c.pre || '') + v0, comp: c.compCol && r0 ? r0[c.compCol] + (c.comp || '') : c.comp || '' }; }
      case 'razao': { var A = S.reduce(function (x, o) { return x + num(o[c.a]); }, 0), Bq = S.reduce(function (x, o) { return x + num(o[c.b]); }, 0); return { valor: Bq ? Math.round(100 * A / Bq) + '%' : '—', comp: Math.round(A) + ' de ' + Math.round(Bq) + ' ' + (c.uni || ''), n: A, de: Bq }; }
      case 'distintos': { var V = {}; S.forEach(function (o) { if (o[c.col] && o[c.col] !== '—') V[o[c.col]] = 1; }); var k = Object.keys(V).length; return { valor: String(k), comp: c.comp || 'em ' + pl(S.length, ['OS', 'OS']) }; }
    }
    return { valor: '—', comp: '' };
  }
  function conta(S, col, f) { var G = {}; S.forEach(function (o) { var v = o[col]; if (f) v = f(v); if (v && v !== '—') G[v] = (G[v] || 0) + 1; }); return Object.keys(G).map(function (k) { return [k, G[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function foraPor(S, T) { var E = T.esperado || {}; return Object.keys(E).map(function (k) { return [k, S.filter(function (o) { return o[k] && o[k] !== E[k]; }).length]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function semana(iso) { var x = new Date(iso + 'T12:00'); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.toISOString().slice(0, 10); }
  function serie(g, L, T) {
    var S = L.filter(function (o) { return onde(o, g.onde); });
    if (g.fn === 'porSemana') { var G = {}; S.forEach(function (o) { var d = ddmm(o[g.data]); if (d) { var k = semana(d); G[k] = (G[k] || 0) + 1; } }); return Object.keys(G).sort().map(function (k) { return [k.slice(8, 10) + '/' + k.slice(5, 7), G[k]]; }); }
    if (g.fn === 'contaPor') return conta(S, g.col, g.depois ? function (v) { return String(v).split(g.depois).pop().trim(); } : null);
    if (g.fn === 'somaPor') return S.map(function (o) { return [o[g.grupo], g.menos ? num(o[g.col]) - num(o[g.menos]) : num(o[g.col])]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (g.fn === 'mediaPor') { var Gm = {}; S.forEach(function (o) { var k = o[g.grupo]; if (!k) return; (Gm[k] = Gm[k] || []).push(num(o[g.col])); }); return Object.keys(Gm).map(function (k) { return [k, Gm[k].reduce(function (a, v) { return a + v; }, 0) / Gm[k].length]; }).sort(function (a, b) { return b[1] - a[1]; }); }
    if (g.fn === 'tempoPor') { var Gt = {}; S.forEach(function (o) { var k = o[g.grupo]; if (k) Gt[k] = (Gt[k] || 0) + dur(o[g.col]); }); return Object.keys(Gt).map(function (k) { return [k, Gt[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
    if (g.fn === 'secao') { var dentro = false, out = []; (T._todas || L).forEach(function (o) { var r = String(o[T._c0] || ''); if (r === g.de) { dentro = true; return; } if (dentro && /^[A-ZÇÃÕ ]{4,}$/.test(r)) dentro = false; if (dentro && /^[▸▾]/.test(r)) out.push([r.replace(/^[▸▾]\s*/, ''), num(o[g.col])]); }); return out.sort(function (a, b) { return b[1] - a[1]; }); }
    if (g.fn === 'somaGrupo') { var Gs = {}; S.forEach(function (o) { var k = String(o[g.grupo] || '').replace(/^[▸▾]\s*/, ''); if (k) Gs[k] = (Gs[k] || 0) + num(o[g.col]); }); return Object.keys(Gs).map(function (k) { return [k, Gs[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
    if (g.fn === 'foraPor') return foraPor(S, T);
    if (g.fn === 'perguntas') return Object.keys(T.esperado || {}).map(function (k) { return [k, conta(S, k)]; });
    return [];
  }
  /* ---------- desenho ---------- */
  /* 18/12 (PM do Service, SVC-1216-793; design, padrão v2 § 6.3; relatorios.feature «Desenho do conteúdo do relatório»): sai o visual pequeno de 64 × 40 de dentro do
     indicador (a linha de tendência, a barra com traço e a barra em partes). Era enfeite sem leitura: «Concluídas 47%» mostrava uma linha tracejada sem dado, «Início no
     horário 10 de 10» uma barra solitária com um traço. A leitura dele fica em texto, embaixo do número (a legenda: «finalizadas por semana», «check-in × horário»,
     «Corretiva 9 · Preventiva 3»), e a série inteira segue no «Painel do período». Nenhum indicador, número, legenda ou filtro sai */
  function legenda(v, r) { return v.legenda === 'partes' && r.partes ? r.partes.slice(0, 2).map(function (q) { return q[0] + ' ' + Math.round(q[1]); }).join(' · ') : (v.legenda || ''); }
  function grafico(g, S) { if (g.cresce) S = S.slice().reverse(); /* o bloco de área da Relatórios › Visão geral: cartão, título e pergunta, e a lista de barras */
    var fmt = function (v, t) { if (g.tempo) return hhmm(v); if (g.decimal) return v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + (g.suf || ''); return g.pct ? (t ? Math.round(100 * v / t) : 0) + '%' : g.moeda ? (v < 0 ? '−' : '') + 'R$ ' + Math.round(Math.abs(v)).toLocaleString('pt-BR') : (g.sinal && v > 0 ? '+' : '') + pl(Math.round(v), g.uni); };
    var h;
    if (!S.length) h = '<p style="margin:0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">Sem dados no período.</p>';
    else if (g.tipo === 'perguntas') h = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--md-sys-space-12) var(--md-sys-space-16)">' + S.map(function (q) { var t = q[1].reduce(function (a, x) { return a + x[1]; }, 0) || 1;
      return '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)"><span style="font-size:var(--md-sys-typescale-label-medium-size);font-weight:700;color:var(--texto-secundario)">' + esc(q[0]) + '</span>' + q[1].map(function (x) { var m2 = Math.max.apply(null, q[1].map(function (y) { return y[1]; })); return linha(x[0], 100 * x[1] / t, Math.round(100 * x[1] / t) + '%', x[1] === m2 ? 0 : 1); }).join('') + '</div>'; }).join('') + '</div>';
    else { var t = S.reduce(function (a, q) { return a + Math.abs(q[1]); }, 0), mx = Math.max.apply(null, S.map(function (q) { return Math.abs(q[1]); })) || 1;
      h = '<div class="ds-grafico" data-ds="Gráfico de barras" data-variante="relatório">' + S.map(function (q) { return linha(q[0], 100 * Math.abs(q[1]) / (g.pct ? t || 1 : mx), fmt(q[1], t), Math.abs(q[1]) === mx ? 0 : 1); }).join('') + '</div>'; }
    return '<div data-ds="Bloco de relatório" data-tr-graf="' + esc(g.titulo) + '" style="background:var(--fundo-superficie);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);padding:var(--md-sys-space-16);display:flex;flex-direction:column;gap:var(--md-sys-space-12);min-width:0">' +
      '<div style="display:flex;flex-direction:column;gap:1px"><b style="font-size:var(--md-sys-typescale-title-small-size)">' + esc(g.titulo) + '</b>' + (g.pergunta ? '<span style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">' + esc(g.pergunta) + '</span>' : '') + '</div>' +
      '<div style="border-top:1px solid var(--borda-linha);padding-top:var(--md-sys-space-12)">' + h + '</div>' + (g.nota ? '<span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-terciario)">' + esc(g.nota) + '</span>' : '') + '</div>';
  }
  /* a linha de barra da Visão geral: rótulo, barra (a maior escura, as outras neutras) e valor. DS-GRAFICO (27/11): componente «Gráfico de barras»
     do DS, variante «relatório» (ds/grafico.css; os valores são os que estavam aqui em linha). Só a largura fica em linha (vem do dado) */
  function linha(rot, w, v, i) {
    return '<div class="ds-grafico-l"><span class="ds-grafico-rot">' + esc(rot) + '</span>' +
      '<span class="ds-grafico-trilho"><span' + (i ? '' : ' class="ds-grafico-maior"') + ' style="width:' + Math.max(0, Math.min(100, w)).toFixed(1) + '%"></span></span><b class="ds-grafico-v">' + esc(v) + '</b></div>';
  }
  function indicador(b, i, r, st, L, T) {
    var filtra = b.filtra !== false && r.sub && r.sub.length < L.length, on = st.ind === i;
    var dentro = '<div class="r122-in"><div class="r122-txt">'; /* SVC-1216-793: sem o visual, a célula não precisa mais do arranjo em linha; a grade é a de ds/relatorios-v142.css */ dentro += '<div class="r122-cab"><span class="r122-rot"><span>' + esc(b.rotulo) + '</span></span></div><div class="r122-num"><b>' + esc(r.valor) + '</b></div><div class="r122-rod">' + esc(r.comp) + '</div>' +
      (b.visual ? '<div class="r122-rod" style="margin-top:var(--md-sys-space-2)">' + esc(legenda(b.visual, r)) + '</div>' : '') + '</div></div>';
    if (!filtra) return '<div data-tr-ind="' + i + '" data-ds="Indicador visual" class="r122k est" style="cursor:default">' + dentro + '</div>';
    return '<button type="button" data-tr-ind="' + i + '" aria-pressed="' + on + '" data-ds="Indicador visual" class="r122k est" title="' + esc(b.rotulo + ': ' + r.comp + '. Clique para filtrar a tabela; de novo, para desfazer.') + '">' + dentro + '</button>';
  }
  /* «Agrupar» e «Ordenar» dizem o valor na dica e ganham o ponto quando ele não é o padrão (regras-gerais.feature) */
  function barraDiz(pg, T, st) { [['agr', 'Agrupar por: ', T.agrupar, st.agr], ['ord', 'Ordenar por: ', T.ordenar, st.ord && st.ord.op]].forEach(function (x) { var c = pg.querySelector('[data-tr-barra] [data-mt-' + x[0] + ']'), s = c && c.querySelector('select'), v; if (!s || !(x[2] || []).length) return; v = x[3] || x[2][0];
    s.value = v; c.title = s.title = x[1] + v; s.setAttribute('aria-label', x[1] + v); if (v !== x[2][0]) c.setAttribute('data-mt-escolha', ''); else c.removeAttribute('data-mt-escolha'); }); }
  function barra(T, st) {
    var ops = function (l, v) { return (l || []).map(function (o, i) { return '<option' + ((v ? o === v : !i) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); };
    return '<div data-tr-barra style="position:relative"><div class="mt-barra" data-ds="Barra de ferramentas"><label class="b">' + sy('search', 14) + '<input type="search" data-tr-busca value="' + esc(st.busca) + '" placeholder="' + esc(T.busca || 'Buscar') + '" aria-label="Buscar no relatório"></label>' +
      '<button type="button" data-tr-fil aria-label="Filtros" title="Filtros" aria-expanded="' + !!st.filAb + '"' + (st.filN ? ' style="color:var(--acao-primaria)"' : '') + '>' + sy('filter_alt', 16) + '</button>' +
      '<span class="mt-ord" data-mt-agr="" title="Agrupar por">' + sy('layers', 14) + '<select data-mt-agrsel="" aria-label="Agrupar por">' + ops(T.agrupar, st.agr) + '</select></span>' +
      '<span class="mt-ord" data-mt-ord="" title="Ordenar por">' + sy('swap_vert', 14) + '<select data-mt-ordsel="" aria-label="Ordenar por">' + ops(T.ordenar, st.ord && st.ord.op) + '</select></span>' +
      (perNoAlto() || T.semPeriodo ? '' : '<button type="button" class="per" aria-haspopup="dialog" aria-label="Período: ' + esc(st.per || T.periodo) + '" title="Período: ' + esc(st.per || T.periodo) + '">' + sy('calendar_today', 14) + '<span class="per-t">' + esc(st.per || T.periodo) + '</span></button>') +
      '<button type="button" class="mais" aria-haspopup="menu" aria-label="Mais opções" title="Mais opções">Mais opções<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"></circle><circle cx="12" cy="12" r="1.6"></circle><circle cx="19" cy="12" r="1.6"></circle></svg></button></div></div>';
  }
  /* REL-TOPO (Desenho W, 06/12; Maira 194240: «O compnente de periodo , está posicionado fora do padrão»; #1206-discovery-16 (b)): o Período sai da barra e vai ao alto da
     página, acima de tudo, como nas telas de área e na Visão geral (ficha periodo-no-alto.md). Sem o componente carregado, fica o botão na barra */
  function perNoAlto() { return !!(window.MOTOR_EXT && window.MOTOR_EXT.periodoEm && window.Periodo); }
  /* ---------- filtro: busca, Filtros (os campos que têm coluna), Período (coluna de data) e indicador ---------- */
  /* a linha está no período: a data dela, ou, com dataDe (Lista de projetos: da primeira à última OS), os dias dela cruzam o período. Projeto sem OS com data não tem período de que sair: fica
     (semData), senão «Aberta» e «Rascunho» nunca apareceriam */
  function noPer(o, T, st) { var b = ddmm(o[T.data]), a = T.dataDe ? ddmm(o[T.dataDe]) : b; return !b ? !!T.semData : (a || b) <= st.ate && b >= st.de; }
  /* REL-TOTAIS (Desenho W, 07/12; regra da Maira de 01/12, #1201-discovery-34 (c): «quando eu altero o periodo […] os indicadores abaixo refletem o periodo»): nos relatórios que guardam os
     totais da página e têm data na linha, topo.totais = [{ rot, calc, comp }] refaz cada total com as linhas do período, sem mudar a forma. Conta sobre a página inteira (_cheia), não sobre o
     estado em que um total clicado deixou só as linhas dele. Sem período escolhido ficam os números da página */
  function totaisPer(pg, T, st, tb) { if (!T.totais) return; if (!T._cheia || tb.L.length >= T._cheia.length) T._cheia = tb.L; if (!st.de && !T._totMud && !T.totaisFiltram) return; T._totMud = !!st.de;
    /* TICKETS-TOTAL (/ds-codigo, 07/12; relatorio-tickets.feature, «Totais do relatório»: «os totais contam dentro do período e dos filtros da barra»): com topo.totaisFiltram, contam também a busca, os Filtros
       e o Filtro avançado; clicar num total filtra a lista e, de novo, desfaz (aplica), sem trocar a página pela captura. O total clicado não muda a conta dos outros, como na v142 */
    var L = T.totaisFiltram ? tb.L.filter(function (o) { return passaBase(o, T, st); }) : T._cheia.filter(function (o) { return !st.de || noPer(o, T, st); }), cx = pg.querySelector((T.encaixe || {}).totais || '.r1-tiles');
    [].forEach.call(cx ? cx.children : [], function (c) { var r = c.querySelector('.r122-rot'), b = c.querySelector('.r122-num b'), q = r && T.totais.filter(function (x) { return x.rot === r.textContent.trim(); })[0]; if (!q || !b) return; if (c.tagName === 'BUTTON' && !c.hasAttribute('data-rel-rot')) c.setAttribute('data-rel-rot', c.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)); /* a chave do estado guardado (14-relatorios.js, relRot) */ b.textContent = calc(q.calc, L, T).valor; if (T.totaisFiltram && c.tagName === 'BUTTON') { c.setAttribute('data-tr-total', q.rot); c.setAttribute('aria-pressed', String(st.tot === q.rot)); } var k = c.querySelector('.r122-rod'); if (k && q.comp) k.textContent = calc(q.comp, L, T).valor; }); }
  function passaBase(o, T, st) {
    if (st.busca && !st.busca.toLowerCase().split(/\s+/).every(function (p) { return o.txt.indexOf(p) >= 0; })) return false; /* MIG-RELAT-008: palavra por palavra, em qualquer coluna, como a v142 */
    if (st.de && T.data && !noPer(o, T, st)) return false;
    if (st.av && st.av.on) return st.av.inc.filter(avCheia).every(function (r) { return avBate(o, r); }) && !st.av.exc.filter(avCheia).some(function (r) { return avBate(o, r); }); /* favc-01: no modo avançado só as regras valem */
    return Object.keys(st.fil || {}).every(function (k) { var col = (T.filtros || {})[k], v = st.fil[k]; if (col && col.valores) return !v || !col.valores[v] || col.valores[v].indexOf(String(o[col.col] || '')) >= 0; if (col && typeof col === 'object') return !v || grupoDe(col, v).some(function (n) { var p = String(o[col.col] || ''); return p === n || p.indexOf(n + ' - ') === 0; /* «Ana Silveira - Técnica» */ }); return !col || !v || String(o[col] || '').toLowerCase().indexOf(v.toLowerCase()) >= 0; });
  }
  /* MIG-RELAT-026 (Desenho W, 05/12): filtro por grupo de pessoas. filtros: { «Equipe»: { col: «Colaborador», grupos: «equipes» } } = a linha passa
     quando a pessoa da coluna está no grupo escolhido; os grupos vêm do motor (MOTOR_EXT.equipes: as Equipes da base de exemplo, as mesmas de
     Configurações › Cadastro › Equipes), e as opções do campo capturado da v142 (equipes que a base não tem) dão lugar a elas */
  function grupos(col) { return col && col.grupos === 'equipes' && M.equipes ? M.equipes() : []; }
  function grupoDe(col, nome) { var g = grupos(col).filter(function (x) { return x.nome === nome; })[0]; return g ? g.tecnicos || [] : []; }
  function campos(w, T) { /* os campos do painel capturado ganham nome acessível (o rótulo) e, quando o filtro é por grupo, as opções da base */
    w.querySelectorAll('select[data-r1-f]').forEach(function (s) { var k = s.getAttribute('data-r1-f'), col = (T.filtros || {})[k]; if (!s.getAttribute('aria-label')) s.setAttribute('aria-label', k);
      if (col && typeof col === 'object' && grupos(col).length) s.innerHTML = '<option>Todas</option>' + grupos(col).map(function (x) { return '<option>' + esc(x.nome) + '</option>'; }).join(''); });
  }
  /* 07/12 MIG-RELAT-010 e 037 (/ds-codigo, #1207-maestro-w-10): o «Filtro avançado» dos relatórios é a peça do DS (favc-03, ds-referencia/componentes/filtro-avancado.json), a mesma das colunas da Agenda
     (a-planejar.js) e das telas (01b-nucleo-lista.js, MIG-LISTA-2), com as classes dela (ds/lista-em-coluna.css). Os campos são as colunas da tabela. Incluir: bate com todas; Excluir: some se bater
     com qualquer uma (favc-12); Valor vazio não conta (favc-13); digitar filtra na hora (favc-05); voltar ao simples guarda as regras (favc-06 e -17) */
  var AV_CONDS = ['é', 'não é', 'contém', 'começa com'];
  function avNorm(x) { return String(x == null ? '' : x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[▸▾]/g, '').replace(/\s+/g, ' ').trim(); }
  function avCheia(r) { return !!avNorm(r.v); }
  function avBate(o, r) { var v = avNorm(r.v), x = avNorm(o[r.c]); return r.k === 'é' ? x === v : r.k === 'não é' ? x !== v : r.k === 'começa com' ? x.indexOf(v) === 0 : x.indexOf(v) >= 0; }
  function avCampos(id) { var tb = tabela(document.querySelector('[data-rel-pag="' + id + '"]')); return tb ? tb.cab.filter(function (n) { return n && !/^(Ação|Ver anexo)$/.test(n); }) : []; } /* coluna de botão não é dado (#1207-desenho-revisao-16 (3)) */
  function avNova(id) { return { c: avCampos(id)[0] || '', k: 'contém', v: '' }; }
  function avHtml(id) { var A = ST[id].av, C = avCampos(id), op = function (L, v) { return L.map(function (c) { return '<option' + (c === v ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join(''); };
    return '<div class="ap-fpop" data-tr-av role="group" aria-label="Filtro avançado" style="position:static;display:grid;gap:var(--md-sys-space-8);max-width:560px;width:100%;box-shadow:none;overflow:visible"><b class="ap-modo">Filtro avançado</b>' + [['inc', 'Incluir', 'Mostrar só o que bate com'], ['exc', 'Excluir', 'Esconder o que bate com']].map(function (g) {
      return '<div class="ap-avg" data-tr-avg="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span>' + A[g[0]].map(function (r, i) { var ix = g[0] + '|' + i;
        return '<div class="ap-avr"><select aria-label="Campo" data-tr-avk="c" data-tr-avi="' + ix + '">' + op(C, r.c) + '</select><select aria-label="Condição" data-tr-avk="k" data-tr-avi="' + ix + '">' + op(AV_CONDS, r.k) + '</select><input type="text" aria-label="Valor" placeholder="Valor" autocomplete="off" data-tr-avk="v" data-tr-avi="' + ix + '" value="' + esc(r.v) + '"><button type="button" data-tr-avx="' + ix + '" aria-label="Tirar a regra ' + (i + 1) + ' de ' + g[1] + '">×</button></div>'; }).join('') +
        '<button type="button" class="ap-lp" data-tr-avadd="' + g[0] + '">+ Adicionar regra</button></div>'; }).join('') + '<button type="button" class="ap-lp" data-tr-avmodo>Voltar ao filtro simples</button>' + (A.inc.concat(A.exc).some(avCheia) ? '<button type="button" class="ap-lp" data-tr-avlimpa>Limpar filtro</button>' : '') + '</div>'; }
  /* o painel de Filtros no topo: o simples (capturado) ou o avançado (a peça) */
  /* 18/12 (PM do Service, SVC-1216-656; frente F, o montador de relatório da Maira; vindo de maira-1212 «EST-REL2 VOLTA LIMPAR», Desenho W2 16/12, Revisão W
     #1216-desenho-revisao-32/-33): relatório montado pelo motor, sem telas/<id>-estados.json (Clientes atendidos, Orçamentos, a montagem própria de OS, Clientes
     e Equipamentos e a de Colaboradores; 14e, 14f e 14g), não tinha painel de Filtros: o botão abria vazio, sem «Limpar». Aqui o painel é o mesmo do capturado
     (a Barra de filtros): um campo por topo.filtros com os valores da coluna (no filtro por grupo, «Equipe», as equipes da base, pelo campos() abaixo), e «Limpar»
     e «Aplicar», que seguem o tratador comum (Limpar = limpaTudo). Componente comum: regra #1208-apresentacao-41, a registrar no mural, ao PM de DS */
  function filDosDados(T) { var F = T.filtros || {}, L = T._todas || [], ks = Object.keys(F).filter(function (k) { return typeof F[k] === 'string' || (F[k] && F[k].grupos === 'equipes'); });
    return '<section class="r1-cx" data-ds="Barra de filtros" aria-label="Filtros do relatório">' + (ks.length ? '<div class="r1-fil">' + ks.map(function (k) { var vs = []; if (typeof F[k] === 'string') L.forEach(function (o) { var v = String(o[F[k]] || '').trim(); if (v && vs.indexOf(v) < 0) vs.push(v); }); vs.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
      return '<label>' + esc(k) + '<select data-r1-f="' + esc(k) + '"><option selected="">' + (typeof F[k] === 'string' ? 'Todos' : 'Todas') + '</option>' + vs.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>' : '') +
      '<div style="display:flex;gap:var(--md-sys-space-8);justify-content:flex-end"><button type="button" class="r1-bt" data-r1="limpar">Limpar</button>' + (ks.length ? '<button type="button" class="r1-pri" data-r1="aplicar">Aplicar</button>' : '') + '</div></section>'; }
  function painelFil(id) { var st = ST[id], w = document.querySelector('[data-tr-filw]'); if (!w) return; w.innerHTML = !st.filAb ? '' : st.av.on ? avHtml(id) : EST[id] || (SEMEST[id] ? filDosDados(st.T || {}) : ''); w.style.marginTop = w.innerHTML ? '16px' : '0'; if (st.filAb && !st.av.on) { campos(w, st.T || {}); repoe(w, st); } }
  /* quantos filtros valem agora: no avançado, as regras preenchidas (favc-15); no simples, os que têm coluna nesta tabela. O nome do botão é o das listas, «Filtros (N)» */
  function filConta(id) { var st = ST[id], F = st.T.filtros || {}; st.filN = st.av.on ? st.av.inc.concat(st.av.exc).filter(avCheia).length : Object.keys(st.fil || {}).filter(function (k) { return st.fil[k] && F[k] && !(F[k].valores && !F[k].valores[st.fil[k]]); }).length;
    var b = document.querySelector('[data-tr-fil]'), r = 'Filtros' + (st.filN ? ' (' + st.filN + ')' : ''); if (b) { b.setAttribute('aria-label', r); b.title = r; b.setAttribute('aria-expanded', String(!!st.filAb)); b.style.color = st.filN ? 'var(--acao-primaria)' : ''; } }
  var VER = [['tudo', 'Lista e indicadores'], ['lista', 'Só a lista']];
  function verMarca(menu, st) { [].forEach.call(menu.querySelectorAll('[data-tr-ver]'), function (b) { var v = VER.filter(function (x) { return x[0] === b.getAttribute('data-tr-ver'); })[0], on = (st.ver || 'tudo') === v[0]; b.setAttribute('aria-checked', String(on)); b.innerHTML = esc(v[1]) + (on ? sy('check', 16) : ''); }); }
  /* esconde e mostra um bloco da página sem perder o display que ele tinha (os totais do Financeiro são uma grade escrita no elemento: apagada, viravam uma coluna; visto na foto) */
  function esconde(e, sim) { if (sim) { if (!e.hasAttribute('data-tr-dsp')) e.setAttribute('data-tr-dsp', e.style.display || ''); e.style.display = 'none'; } else if (e.hasAttribute('data-tr-dsp')) { e.style.display = e.getAttribute('data-tr-dsp'); e.removeAttribute('data-tr-dsp'); } }
  function painelCabe() { return window.innerHeight >= 850 && window.innerWidth >= 1440; } /* SVC-1216-794: o painel nasce aberto só onde ele e a lista cabem juntos */
  function aplica(id) {
    var pg = document.querySelector('[data-rel-pag="' + id + '"]'), T = ST[id] && ST[id].T; if (!pg || !T) return;
    var st = ST[id], tb = tabela(pg); if (!tb) return;
    T._todas = tb.L; T._c0 = tb.cab[0]; T._tot = tb.tot; totaisPer(pg, T, st, tb);
    var B = tb.L.filter(function (o) { return passaBase(o, T, st); }), base = T.recalcula ? B : tb.L;
    var R = T.indicadores.map(function (b) { return calc(b.calc, base, T); });
    var vis = st.ind != null && R[st.ind] && R[st.ind].sub ? B.filter(function (o) { return R[st.ind].sub.indexOf(o) >= 0; }) : B, qt = st.tot && (T.totais || []).filter(function (x) { return x.rot === st.tot; })[0]; if (qt) vis = vis.filter(function (o) { return onde(o, qt.calc.onde); });
    tb.L.forEach(function (o) { o.tr.hidden = vis.indexOf(o) < 0; });
    ordena(tb, T, st); agrupa(tb, T, st); ordTitulos(tb, T, st); arruma(tb, T, st); ordAria(tb, st); agrLinhas(tb, T, st, vis); barraDiz(pg, T, st); if (M.loteReconta) M.loteReconta(); filConta(id);
    var vz = pg.querySelector('[data-tr-vazio]'), cxT = tb.t.closest('.r1-tw') || tb.t; if (vis.length && vz) vz.remove(); else if (!vis.length && !vz) cxT.insertAdjacentHTML('afterend', '<p class="mt-vazio" data-tr-vazio>Nenhum item.</p>'); /* MIG-RELAT-012: a frase de vazio da regra (#1110-discovery-9 (3)); «Limpar filtro» fica junto da barra */
    if (tb.tot && T.rodape !== false) { var col = 0; [].forEach.call(tb.tot.tr.querySelectorAll('td[data-ci]'), function (td) { var h = tb.cab[col], R = (T.rodape || {})[h]; col += td.colSpan || 1;
      if (td === tb.tot.tr.querySelector('td[data-ci]') && /^Total · \d+/.test(td.getAttribute('data-v'))) { td.textContent = td.getAttribute('data-v').replace(/\d+/, vis.length).replace(/· 1 (\S+)s$/, '· 1 $1'); td.setAttribute('data-h', esc(td.textContent)); return; }
      var v0 = td.getAttribute('data-v') || '', s = R || td !== tb.tot.tr.querySelector('td[data-ci]') ? soma(v0, h, vis, T) : null; if (s != null) { td.textContent = s; td.setAttribute('data-h', esc(s)); } }); }
    var w = pg.querySelector('[data-tr-topo]');
    var faixa = '<div role="group" aria-label="Indicadores de desempenho" class="r122l fin-linha" data-ds="Linha de indicadores" data-comp="B" data-r122-linha="relatorio">' + T.indicadores.map(function (b, i) { return indicador(b, i, R[i], st, base, T); }).join('') + '</div>';
    var M0 = T.perDaCaptura && st.de && T.data ? tb.L.filter(function (o) { return noPer(o, T, st); }).length : tb.L.length; /* o período escolhido é o recorte da página, não um filtro a limpar */
    var filtrado = vis.length < M0 ? '<p data-tr-filtrado role="status" style="margin:var(--md-sys-space-8) 0 0;font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">Mostrando ' + vis.length + ' de ' + M0 + (st.ind != null ? ' · ' + esc(T.indicadores[st.ind].rotulo) : qt ? ' · ' + esc(qt.rot) : '') + ' · <button type="button" class="r1-lk" data-tr-limpa>Limpar filtro</button></p>' : '';
    var pe = pg.querySelector('[data-tr-pe]'); if (pe) pe.remove(); if (ordTem(T) && !filtrado && vis.length) { var nL = vis.filter(function (o) { return o.tr.querySelectorAll('td[data-ci]').length === tb.cab.length; }).length; cxT.insertAdjacentHTML('afterend', '<div class="ds-tabela-pe" data-tr-pe=""><span>Mostrando ' + nL + ' de ' + nL + '</span></div>'); } /* com filtro quem diz é a linha de cima; a linha do grupo não conta */
    /* 18/12 (PM do Service, SVC-1216-794; design, padrão v2; relatorios.feature «Desenho do conteúdo do relatório» e graf-20 do DS): o painel volta a ter «Esconder painel» e
       «Mostrar painel» à direita do título (aria-expanded), e nasce fechado quando a janela é baixa (menos de 850 de altura ou de 1440 de largura: a 1366x768 a lista
       começava a 712, abaixo da dobra); fechado, o título diz os nomes dos gráficos. A 1920x889 nasce aberto, como era. A escolha vale para aquele relatório
       enquanto a página está aberta. Nenhum gráfico sai */
    var painel = !(T.painel || []).length ? '' : '<div style="margin-top:var(--md-sys-space-16)" data-tr-pain=""><div class="tr-pcab"><div class="tr-ptit"><b style="font-size:var(--md-sys-typescale-title-small-size)">Painel do período</b>' +
      (st.aberto ? '' : '<span class="tr-pres">' + esc(T.painel.map(function (k) { return T.graficos[k].titulo; }).join(' · ')) + '</span>') + '</div>' +
      '<button type="button" class="ds-botao-texto" data-ds="Botão de texto" data-tr-painel="" aria-expanded="' + !!st.aberto + '">' + (st.aberto ? 'Esconder painel' : 'Mostrar painel') + '</button></div>' +
      (st.aberto ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:var(--md-sys-space-16);margin-top:var(--md-sys-space-8)">' + T.painel.map(function (k) { return grafico(T.graficos[k], serie(T.graficos[k].calc, base, T)); }).join('') + '</div>' : '') + '</div>';
    if (!T.indicadores.length) faixa = '';
    w.querySelector('[data-tr-faixa]').innerHTML = !T.indicadores.length ? '' : '<p style="margin:0 0 var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)"><b style="color:var(--texto-principal)">Desempenho no período</b> · ' + esc(T.pergunta) + '</p>' + faixa;
    w.querySelector('[data-tr-painelw]').innerHTML = painel;
    var so = st.ver === 'lista', tt = T.manterTotais && pg.querySelector((T.encaixe || {}).totais || '.r1-tiles'); if (tt) esconde(tt, so); var tq = pg.querySelector('[data-tr-perg]'); if (tq) esconde(tq, so); (T.graficosDaPagina || []).forEach(function (g) { [].forEach.call(pg.querySelectorAll('section'), function (x) { if (!x.closest('[data-tr-topo]') && x.textContent.trim().indexOf(g) === 0) esconde(x, so); }); }); if (so) { w.querySelector('[data-tr-faixa]').innerHTML = ''; w.querySelector('[data-tr-painelw]').innerHTML = ''; }
    w.style.display = so || (!T.indicadores.length && !painel) ? 'none' : ''; var mg = pg.querySelector('[data-tr-msg]'); if (mg) mg.innerHTML = filtrado; /* sem faixa nem painel: o topo não ocupa lugar */
  }
  /* ---------- monta na página do relatório (depois do motor) ---------- */
  /* volta da leitura (#1206-desenho-revisao-56): a barra desceu e o ⋯ abria para fora da janela. A mesma regra da âncora dos menus do motor (mtAncora, 05-acoes-fluxo.js, que só atende
     .mt-menu): abre embaixo do botão; se não couber, em cima; nunca atrás do cabeçalho fixo; mais alto que a área, rola */
  function menuPoe(m) {
    if (!m || m.hidden) return; var bt = m.parentNode.querySelector('.mais'); if (!bt) return; m.style.transform = ''; m.style.maxHeight = ''; m.style.overflowY = '';
    var tp = document.getElementById('topo'), T0 = (tp ? tp.getBoundingClientRect().bottom : 0) + 8, HB = window.innerHeight - 8;
    if (m.getBoundingClientRect().height > HB - T0) { m.style.maxHeight = (HB - T0) + 'px'; m.style.overflowY = 'auto'; }
    var b = bt.getBoundingClientRect(), r = m.getBoundingClientRect(), y = b.bottom + 4; if (y + r.height > HB) y = b.top - 4 - r.height >= T0 ? b.top - 4 - r.height : Math.max(T0, HB - r.height);
    m.style.transform = 'translateY(' + Math.round(y - r.top) + 'px)'; }
  var aVista = function (e) { if (!e || !e.scrollIntoView) return; var r = e.getBoundingClientRect(), tp = document.getElementById('topo'); if (r.top < (tp ? tp.getBoundingClientRect().bottom : 0) || r.bottom > window.innerHeight) e.scrollIntoView({ block: 'center' }); }; /* Filtros e Colunas: fora da janela ou atrás do cabeçalho fixo, a página rola até o painel */
  function monta(t, m) {
    var T = t.topo, pg = m.querySelector('[data-rel-pag]'); if (!T || !pg) return;
    var st = ST[t.id] || (ST[t.id] = { busca: '', fil: {}, filN: 0, av: { on: false, inc: [], exc: [] }, ind: null, aberto: T.painelAberto === false ? false : T.painelAberto === true || painelCabe(), filAb: false, ab: {}, colOff: {} }); st.T = T;
    var EN = T.encaixe || {}, rb = pg.querySelector(EN.barra || '.r1-barra'), ti = pg.querySelector(EN.totais || '.r1-tiles'); if (!rb || rb.closest('[data-tr-barra]')) return; if (T.manterTotais) ti = null; /* a página guarda o bloco de números dela (ex.: Fluxo de caixa, dado que a tabela não tem) */ if (!ti) { ti = document.createElement('div'); rb.parentNode.insertBefore(ti, rb.nextSibling); } /* relatório sem totais: o topo entra logo depois da barra */
    /* 24/11 (123235): o período do topo é o PER do núcleo (o mesmo componente e o mesmo estado dos outros relatórios e das telas de área) */
    var M = window.MOTOR_EXT || {}, pr = M.periodoDe ? M.periodoDe(t.id) : null; if (M.periodoDe) { st.de = pr && pr.de || null; st.ate = pr && pr.ate || null; st.per = pr && pr.rotulo || null; }
    var menu = rb.querySelector('.r1-menu');
    /* parte 2: os relatórios do Financeiro, do Estoque e de Projetos só traziam o menu no estado aberto da captura; aqui os itens vêm da configuração (exporta), no mesmo menu dos outros */
    if (!menu && T.exporta) { menu = document.createElement('div'); menu.className = 'r1-menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Mais opções do relatório'); menu.innerHTML = T.exporta.map(function (gr) { return '<b>' + esc(gr[0]) + '</b>' + gr[1].map(function (x) { return '<button type="button" role="menuitem">' + esc(x) + '</button>'; }).join(''); }).join(''); }
    var d = document.createElement('div'); d.innerHTML = barra(T, st); var nb = d.firstElementChild;
    var tp0 = null; if (perNoAlto() && !T.semPeriodo) { /* semPeriodo: a página é o saldo de agora (Estoque por colaborador) */ tp0 = document.createElement('div'); tp0.className = 'rel-per agl-per'; tp0.setAttribute('data-tr-per', ''); tp0.setAttribute('data-rel-per', ''); tp0.setAttribute('data-ds', 'Período'); tp0.setAttribute('data-rel-per-padrao', T.periodo || 'Todo o período'); var rz = pg.firstElementChild, v0 = rz.firstElementChild; rz.insertBefore(tp0, rz.firstChild); if (v0 && v0 !== tp0 && !v0.children.length && !v0.textContent.trim()) v0.style.display = 'none'; /* o bloco vazio da captura abria um vão a mais (foto) */ }
    if (tp0) { var tpEl = tp0, muda = function (r) { st.de = r && r.de || null; st.ate = r && r.ate || null; st.per = r ? M.periodoDe(t.id).rotulo : null; aplica(t.id);
      var nv = tpEl.cloneNode(false); tpEl.replaceWith(nv); tpEl = nv; M.periodoEm(tpEl, t.id, muda); }; M.periodoEm(tpEl, t.id, muda); } /* volta da leitura da Revisão W2 (25/11): cada desenho troca o elemento por um clone raso (sem ouvintes), senão cada clique somava um ouvinte e «›» andava 1, 2, 3… períodos */ /* muda: refaz a lista do topo (aplica) e redesenha o componente com o rótulo novo */
    if (menu && !menu.querySelector('[data-tr-colunas]')) menu.insertAdjacentHTML('beforeend', '<b>Tabela</b><button type="button" role="menuitem" data-tr-colunas>Colunas</button>');
    /* 194252 (Maira): «no modo lista , o usuário deve poder escolher nos 3 pontinhos o que quer ver, se só a lista, ou lista e indicadores»; o nome é o do ⋯ das listas («Visualização») */
    if (menu && !menu.querySelector('[data-tr-ver]')) menu.insertAdjacentHTML('afterbegin', '<b>Visualização</b>' + VER.map(function (v) { return '<button type="button" role="menuitemradio" data-tr-ver="' + v[0] + '" aria-checked="false" style="display:flex;justify-content:space-between;align-items:center">' + esc(v[1]) + '</button>'; }).join(''));
    if (menu) verMarca(menu, st);
    if (menu) { menu.hidden = !MENU; menu.style.cssText += ';position:absolute;right:0;top:100%;z-index:30'; nb.appendChild(menu); }
    var fl = document.createElement('div'); fl.setAttribute('data-tr-filw', '');
    var w = document.createElement('div'); w.setAttribute('data-tr-topo', t.id); w.setAttribute('data-ds', 'Topo de relatório'); w.innerHTML = '<div data-tr-faixa></div><div data-tr-painelw></div>';
    var cb = document.createElement('div'); cb.style.cssText = 'display:flex;flex-direction:column'; cb.appendChild(nb); cb.appendChild(fl); var ms = document.createElement('div'); ms.setAttribute('data-tr-msg', ''); cb.appendChild(ms); /* «Mostrando N de M» fica junto da barra */
    if (!pg.querySelector('[data-r111]')) { nb.setAttribute('data-r111', ''); ms.setAttribute('data-r111', ''); } /* o estilo do menu e dos links dos relatórios é preso a esse atributo */
    /* a barra fica abaixo dos indicadores, como nas telas de área (Maira 194244, «posicionamento»; #1206-discovery-20 e -25, que superam a RL-3 de 14/11). Na página que guarda os
       totais dela, abaixo deles e do gráfico da página (graficosDaPagina) */
    var bl = rb.parentNode, tx = bl.previousElementSibling; if (tx && tx.tagName === 'P' && T.encaixe && T.encaixe.barra) tx.style.marginBottom = 'var(--md-sys-space-16)'; /* o texto de abertura vinha colado no bloco de baixo */
    if (T.barra === 'acima') { rb.replaceWith(cb); ti.replaceWith(w); }
    else if (T.manterTotais) { var rf = pg.querySelector(EN.totais || '.r1-tiles'); (T.graficosDaPagina || []).forEach(function (g) { [].forEach.call(pg.querySelectorAll('section'), function (x) { if (x.textContent.trim().indexOf(g) === 0 && rf && (rf.compareDocumentPosition(x) & 4)) rf = x; }); }); rb.replaceWith(w); ti.remove(); (rf || w).insertAdjacentElement('afterend', cb); }
    else { rb.replaceWith(w); ti.replaceWith(cb); }
    /* 16/12 (PM do Service, SVC-1216-310; DS único trel-09: «De cima para baixo: o Período, o título «Desempenho no período · <pergunta do relatório>», a linha de indicadores…»): a página que guarda
       os totais dela (manterTotais) não tinha o título, porque ele só vinha com os indicadores do topo. Agora vem acima dos totais dela, com o mesmo desenho; sem Período (semPeriodo), diz «Agora» */
    var tq = T.manterTotais && T.pergunta && !pg.querySelector('[data-tr-perg]') && pg.querySelector(EN.totais || '.r1-tiles'); if (tq) tq.insertAdjacentHTML('beforebegin', '<p data-tr-perg="" style="margin:0 0 var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)"><b style="color:var(--texto-principal)">' + (T.semPeriodo ? 'Agora' : 'Desempenho no período') + '</b> · ' + esc(T.pergunta) + '</p>'); if (tq) { var gq = parseFloat(getComputedStyle(tq.parentNode).rowGap) || 0; if (gq) tq.previousElementSibling.style.marginBottom = 'calc(var(--md-sys-space-8) - ' + gq + 'px)'; } /* o bloco é coluna com vão: o título fica a 8 dos totais, como nos outros relatórios */
    (T.substitui || []).forEach(function (tt) { pg.querySelectorAll('section.r1-cx').forEach(function (x) { if (!x.closest('[data-tr-topo]') && x.firstElementChild && x.firstElementChild.textContent.trim() === tt) x.style.display = 'none'; }); });
    if (!(t.id in EST) && t.semEstados) { EST[t.id] = null; SEMEST[t.id] = 1; } /* SVC-1216-656: a tela montada pelo motor diz que não tem os estados (relTelaNova, 14e): sem o pedido que daria 404 */
    if (!(t.id in EST)) { EST[t.id] = null; fetch('telas/' + t.id + '-estados.json').then(function (r) { return r.json(); }).then(function (j) { var e = (j.estados || []).filter(function (x) { return x.rot === 'Filtros'; })[0], h = e && e.trecho || '', i = h.indexOf('r1-fil');
      if (i > 0) { var a = Math.max(h.lastIndexOf('<section', i), 0), x = document.createElement('div'); x.innerHTML = h.slice(a); var f = x.querySelector('.r1-fil'); f = f && (f.closest('section') || f); EST[t.id] = f ? f.outerHTML : null; }
      else if (h) { var y = document.createElement('div'); y.innerHTML = h; var bf = [].filter.call(y.querySelectorAll('[data-ds="Barra de filtros"]'), function (z) { return z.querySelector('select, input'); })[0]; if (bf) EST[t.id] = bf.outerHTML; } }).catch(function () { SEMEST[t.id] = 1; }); }
    aplica(t.id); painelFil(t.id); menuPoe(menu);
  }
  M.pagina = function (t, m) { var r = antes ? antes(t, m) : false; if (r && t && t.topo && t.foto && !M.topoPula) monta(t, m); return r; };
  M.topoRefaz = function (id) { aplica(id); };
  M.topoMonta = function (t) { var m = document.querySelector('#conteudo'); if (t && t.topo && m) monta(t, m); };
  /* ---------- cliques e busca (só nos elementos do topo; o resto segue no motor) ---------- */
  var idDe = function (e) { var p = e.closest('[data-rel-pag]'); return p && p.getAttribute('data-rel-pag'); };
  window.addEventListener('change', function (e) { var s = e.target; if (!s.matches || !s.matches('[data-tr-barra] [data-mt-ordsel]')) return; var id = idDe(s), st = ST[id]; if (!st || !ordTem(st.T)) return; e.stopImmediatePropagation(); st.ord = { op: s.value, dir: null }; aplica(id); }, true);
  window.addEventListener('change', function (e) { var s = e.target; if (!s.matches || !s.matches('[data-tr-barra] [data-mt-agrsel]')) return; var id = idDe(s), st = ST[id]; if (!st) return; e.stopImmediatePropagation(); st.agr = s.value; st.agrF = {}; aplica(id); }, true);
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tr-agr]'); if (!b) return; var id = idDe(b), st = ST[id], k = b.getAttribute('data-tr-agr'); if (!st) return; e.stopImmediatePropagation(); e.preventDefault(); (st.agrF = st.agrF || {})[k] = !st.agrF[k]; aplica(id);
    var f = [].filter.call(document.querySelectorAll('[data-tr-agr]'), function (x) { return x.getAttribute('data-tr-agr') === k; })[0]; if (f) f.focus({ preventScroll: true }); }, true);
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-tr-ordt]'); if (!b) return; var id = idDe(b), st = ST[id]; if (!st) return; e.stopImmediatePropagation(); e.preventDefault(); var op = b.getAttribute('data-tr-ordt'); st.ord = { op: op, dir: st.ord && st.ord.op === op ? (st.ord.dir === 'asc' ? 'desc' : 'asc') : null };
    aplica(id); var s = document.querySelector('[data-tr-barra] [data-mt-ordsel]'); if (s) s.value = op; var f = [].filter.call(document.querySelectorAll('[data-tr-ordt]'), function (x) { return x.getAttribute('data-tr-ordt') === op && x.offsetParent !== null; })[0]; if (f) f.focus({ preventScroll: true }); }, true);
  window.addEventListener('input', function (e) { if (!e.target.matches('[data-tr-busca]')) return; var id = idDe(e.target); ST[id].busca = e.target.value; aplica(id); }, true);
  /* na janela, em captura: roda antes do clique do motor nas páginas de relatório (que mostraria «em migração») */
  window.addEventListener('click', function (e) {
    var g = e.target, id = idDe(g), st = id && ST[id]; if (!st) return;
    if (g.closest('.per-dlg') || g.closest('button.per') || g.closest('[data-rel-per]')) return; /* Período: o componente padrão do motor (perAbre) */
    if (g.closest('[data-tr-ab]')) { e.stopPropagation(); e.preventDefault(); var k = g.closest('[data-tr-ab]').getAttribute('data-tr-ab'); st.ab[k] = !st.ab[k]; aplica(id); return; }
    var tt1 = g.closest('[data-tr-total]'); if (tt1) { e.stopPropagation(); e.preventDefault(); var rt = tt1.getAttribute('data-tr-total'); st.tot = st.tot === rt ? null : rt; aplica(id); return; }
    var nb = g.closest('[data-tr-barra]'), tp = g.closest('[data-tr-topo],[data-tr-msg]'), fw = g.closest('[data-tr-filw]'), cw = g.closest('[data-tr-colw]'); if (!nb && !tp && !fw && !cw) return;
    if (cw) { e.stopPropagation(); var cx = g.closest('input'); if (cx) { st.colOff[cx.value] = !cx.checked; aplica(id); colunas(id); return; } if (g.closest('[data-tr-colfecha]')) { st.colAb = false; colunas(id); } return; }
    if (g.closest('select, input')) { e.stopPropagation(); return; }
    e.stopPropagation(); e.preventDefault();
    var m = document.querySelector('[data-tr-barra] .r1-menu');
    if (nb && g.closest('.mais') && m) { MENU = !MENU; m.hidden = !MENU; if (MENU && M.relMenuAbre) M.relMenuAbre(m); menuPoe(m); return; }
    if (nb && g.closest('.r1-menu') && !g.closest('button')) return; /* o título do grupo não é item: clicar nele fechava o menu e dizia «Ação em lote» sai como no sistema atual (08/12) */
    MENU = false; if (m) m.hidden = true;
    var ve = nb && g.closest('[data-tr-ver]'); if (ve) { st.ver = ve.getAttribute('data-tr-ver'); if (st.ver === 'lista') st.ind = st.tot = null; /* sem indicador à vista, o filtro dele sai junto */ verMarca(m, st); aplica(id); return; }
    if (nb && g.closest('[data-tr-colunas]')) { st.colAb = !st.colAb; colunas(id); aVista(document.querySelector('[data-tr-colw]')); return; }
    if (nb && g.closest('button[disabled]')) return; /* item desligado (Tickets › Exportar PDF dos selecionados, sem seleção) */
    if (nb && g.closest('.r1-menu') && M.relEstadoMenu && M.relEstadoMenu(id, g.closest('button') ? g.closest('button').textContent.trim() : '')) return;
    if (nb && g.closest('.r1-menu')) { var avC = M.relAvisoDe ? M.relAvisoDe(id, g.textContent.trim()) : ''; aviso(avC || '«' + g.textContent.trim() + '» sai como no sistema atual.'); return; } /* REL-AV: o aviso capturado da v142 quando há; genérico só sem ele */
    if (nb && g.closest('[data-tr-fil]') && !EST[id] && M.relEstadoTopo) { st.filAb = !st.filAb; if (M.relEstadoTopo(id, 'Filtros')) { var f1 = [].filter.call(document.querySelectorAll('[data-rel-pag] select, [data-rel-pag] input'), function (x) { return !x.closest('[data-tr-barra], table'); })[0]; aVista(f1 && (f1.closest('label') || f1).parentNode); return; } st.filAb = !st.filAb; } /* o painel de Filtros dessas páginas é um estado da página inteira */
    if (nb && g.closest('[data-tr-fil]')) { st.filAb = !st.filAb; painelFil(id); filConta(id); if (st.filAb) aVista(document.querySelector('[data-tr-filw]')); return; }
    if (fw) { var bt = g.closest('button'); if (!bt) return; var r = bt.textContent.trim(), A = st.av, ax;
      var foco = function (q) { var f = document.querySelector('[data-tr-filw] ' + q); if (f) f.focus({ preventScroll: true }); };
      if (!A.on && /^Filtro avançado/.test(r)) { A.on = true; if (!A.inc.length && !A.exc.length) A.inc.push(avNova(id)); painelFil(id); aplica(id); foco('[data-tr-avk="v"]'); aVista(document.querySelector('[data-tr-filw]')); return; } /* favc-04: já vem uma regra em Incluir */
      if (bt.hasAttribute('data-tr-avmodo')) { A.on = false; painelFil(id); aplica(id); return; }
      if ((ax = bt.getAttribute('data-tr-avadd'))) { A[ax].push(avNova(id)); painelFil(id); foco('[data-tr-avi="' + ax + '|' + (A[ax].length - 1) + '"][data-tr-avk="v"]'); aVista(document.querySelector('[data-tr-filw]')); return; }
      if ((ax = bt.getAttribute('data-tr-avx'))) { ax = ax.split('|'); A[ax[0]].splice(+ax[1], 1); painelFil(id); aplica(id); foco('[data-tr-avadd="' + ax[0] + '"]'); return; }
      if (bt.hasAttribute('data-tr-avlimpa')) { A.inc = []; A.exc = []; painelFil(id); aplica(id); return; }
      if (/^(×|Fechar filtros)$/.test(r) || /^Fechar/.test(bt.getAttribute('aria-label') || '')) { st.filAb = false; painelFil(id); filConta(id); return; }
      if (r === 'Aplicar') { st.fil = {}; lerFiltros(fw, st); st.filAb = false; painelFil(id); aplica(id); return; }
      if (r === 'Limpar') { limpaTudo(st); painelFil(id); aplica(id); return; } /* MIG-RELAT-009: zera filtros, indicador e busca, como a v142; o período fica */
      aviso('«' + r + '» em migração para o protótipo novo.'); return; }
    if (g.closest('[data-tr-painel]')) { st.aberto = !st.aberto; aplica(id); var pb = document.querySelector('[data-rel-pag="' + id + '"] [data-tr-painel]'); if (pb) pb.focus({ preventScroll: true }); return; } /* SVC-1216-794 */
    var ind = g.closest('button[data-tr-ind]'); if (ind) { var i = +ind.getAttribute('data-tr-ind'); st.ind = st.ind === i ? null : i; aplica(id); return; }
    if (g.closest('[data-tr-limpa]')) { limpaTudo(st); if (!st.T.perDaCaptura) st.de = st.ate = null; painelFil(id); aplica(id); return; }
    if (nb) aviso('«' + ((g.closest('button') || {}).getAttribute && g.closest('button').getAttribute('aria-label') || '') + '» em migração para o protótipo novo.');
  }, true);
  function limpaTudo(st) { st.ind = null; st.tot = null; st.busca = ''; st.fil = {}; st.av.inc = []; st.av.exc = []; var bi = document.querySelector('[data-tr-busca]'); if (bi) bi.value = ''; }
  /* o que muda dentro do painel: a regra do avançado filtra na hora; o painel sem «Aplicar» (Financeiro, Estoque e Projetos) também, como na v142 */
  function filMuda(e) { var c = e.target, fw = c.closest && c.closest('[data-tr-filw]'), id = fw && idDe(fw), st = id && ST[id]; if (!st) return; var ix = c.getAttribute('data-tr-avi');
    if (ix) { if (e.type === 'change' && c.tagName !== 'SELECT') return; var x = ix.split('|'), tinha = st.av.inc.concat(st.av.exc).some(avCheia); st.av[x[0]][+x[1]][c.getAttribute('data-tr-avk')] = c.value; aplica(id);
      if (tinha !== st.av.inc.concat(st.av.exc).some(avCheia)) { painelFil(id); var f = document.querySelector('[data-tr-filw] [data-tr-avi="' + ix + '"][data-tr-avk="v"]'); if (f) { f.focus({ preventScroll: true }); try { f.setSelectionRange(f.value.length, f.value.length); } catch (z) {} } } return; } /* «Limpar filtro» entra com a 1ª regra preenchida; o foco volta ao campo (favc-23) */
    if ([].some.call(fw.querySelectorAll('button'), function (b) { return b.textContent.trim() === 'Aplicar'; })) return; st.fil = {}; lerFiltros(fw, st); aplica(id); }
  window.addEventListener('change', filMuda, true); window.addEventListener('input', filMuda, true);
  function colunas(id) { /* «Colunas»: o usuário escolhe o que aparece; o que não cabe vai para a linha aberta (▾); a exportação leva todas */
    var st = ST[id], w = document.querySelector('[data-tr-filw]'); if (!w) return; var o = w.parentNode.querySelector('[data-tr-colw]'); if (o) o.remove(); if (!st.colAb) return;
    var tb = tabela(document.querySelector('[data-rel-pag="' + id + '"]')); if (!tb) return;
    var d = document.createElement('div'); d.setAttribute('data-tr-colw', ''); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Colunas da tabela');
    d.style.cssText = 'margin-top:var(--md-sys-space-16);padding:var(--md-sys-space-12) var(--md-sys-space-16);background:var(--fundo-superficie);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);display:flex;flex-direction:column;gap:var(--md-sys-space-8)';
    d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:var(--md-sys-typescale-title-small-size)">Colunas</b><button type="button" class="r1-lk" data-tr-colfecha>Fechar</button></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--md-sys-space-4) var(--md-sys-space-16)">' + tb.cab.filter(function (n, i) { return i && !/^Ação$/.test(n); }).map(function (n) { var na = st.fora && st.fora[n] === 'cabe';
        return '<label style="display:flex;gap:var(--md-sys-space-8);align-items:center;font-size:var(--md-sys-typescale-body-small-size)"><input type="checkbox" value="' + esc(n) + '"' + (st.colOff[n] ? '' : ' checked') + '>' + esc(n) + (na ? ' <span style="color:var(--texto-secundario)">(na linha aberta: não cabe)</span>' : '') + '</label>'; }).join('') + '</div>' +
      '<span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)">O que não cabe na largura fica na linha aberta (▾). A exportação sai sempre com todas as colunas.</span>';
    w.parentNode.insertBefore(d, w.nextSibling);
  }
  window.addEventListener('resize', function () { var p = document.querySelector('[data-rel-pag]'); if (p && ST[p.getAttribute('data-rel-pag')]) aplica(p.getAttribute('data-rel-pag')); });
  function lerFiltros(fw, st) { /* cada campo do painel: o rótulo é o texto do pai antes do controle */
    fw.querySelectorAll('select, input').forEach(function (c) { var p = c.closest('label') || c.parentElement, r = (p.textContent || '').replace(c.textContent || '', '').trim().split('\n')[0].trim(); var v = c.tagName === 'SELECT' ? (/^Tod[oa]s$/.test(c.value) ? '' : c.value) : c.value.trim(); if (r) st.fil[r] = v; });
  }
  function repoe(w, st) { Object.keys(st.fil || {}).forEach(function (k) { w.querySelectorAll('select, input').forEach(function (c) { var p = c.closest('label') || c.parentElement; if ((p.textContent || '').replace(c.textContent || '', '').trim().split('\n')[0].trim() === k) { if (st.fil[k] || c.tagName !== 'SELECT') c.value = st.fil[k] || ''; else c.selectedIndex = 0; } }); }); } /* «Todas», «Ativos»: a primeira opção */
  /* Período: o motor abre o componente padrão (perAbre) e guarda o intervalo; aqui, no Aplicar, lê os dias marcados no próprio diálogo */
  window.addEventListener('click', function (e) {
    var a = e.target.closest('.per-dlg [data-per="aplicar"]'); if (!a) return; var pg = document.querySelector('[data-rel-pag]'), id = pg && pg.getAttribute('data-rel-pag'), st = id && ST[id]; if (!st) return;
    var D = [].map.call(a.closest('.per-dlg').querySelectorAll('[data-per^="dia:"][aria-pressed="true"]'), function (x) { return x.getAttribute('data-per').slice(4, 14); }).sort();
    if (D.length) { st.de = D[0]; st.ate = D[D.length - 1]; var f = function (d) { return d.slice(8, 10) + '/' + d.slice(5, 7); }; st.per = st.de === st.ate ? f(st.de) : f(st.de) + ' – ' + f(st.ate); }
    else { st.de = st.ate = null; st.per = null; }
    setTimeout(function () { aplica(id); var b = document.querySelector('[data-tr-barra] button.per'); if (b) { var r = st.per || st.T.periodo; b.setAttribute('aria-label', 'Período: ' + r); b.title = 'Período: ' + r; var pt = b.querySelector('.per-t'); if (pt) pt.textContent = r; } }, 0);
  }, true);
  function aviso(x) { var p = document.querySelector('[data-rel-pag]'); if (!p) return; var v = document.querySelector('.rel-aviso'); if (v) v.remove(); p.insertAdjacentHTML('afterend', '<p class="rel-aviso" role="status">' + esc(x) + '</p>'); setTimeout(function () { var q = document.querySelector('.rel-aviso'); if (q) q.remove(); }, 4000); }
  if (M.relRefaz) M.relRefaz();
})();
