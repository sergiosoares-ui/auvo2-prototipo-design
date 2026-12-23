/* ===== centros (sob demanda) ===== LOTE 5c da conferência de tela (11/12/2026; D-105, D-106; regras em relatorio-centros-de-custo.feature).
   Carregado pelo 08h2 (ou pelo fim do dre.js) quando o relatório de Centros de custo abre; usa o dado de exemplo, a soma e os formatos do dre.js
   (MOTOR_EXT.dre.api). A página continua a foto da v142 (14-relatorios.js, de outra área: só leitura); este arquivo refaz o que muda com o dado.
   Produção, Auvo_Suite origin/master: CIX = Areas/Sistema/Views/CentroDeCusto/Relatorio.cshtml; CJS = Scripts/Pages/centro-de-custo/relatorioCentroCusto.js;
   auvo.internal: RCQ = Queries/RelatorioCentroCustoQueries.cs; ACR = Relatorios/ArvoreCategoriasRelatorio.cs.
   Entrega 5c1:
   - período: o mesmo componente da DRE (Mês, Trimestre e Ano; «Este mês» ao abrir), o intervalo livre no calendário até 24 meses para trás, sem data futura e com
     no máximo 12 meses («O período pode ter no máximo 12 meses.», PeriodoRelatorioCentroCusto.cs);
   - Filtros (Regime, Centro com «Sem centro de custo», Grupo com «Sem grupo», Tipo; só o que está ativo): valem no «Aplicar»; «Limpar» volta ao padrão e refaz (CIX:43-135, CJS:162-200);
   - «Resultado por centro de custo» com o subtítulo do período e do regime e o aviso dos centros inativos (CIX:141-144, CJS:415-482);
   - os quatro cartões, com as contagens, a cor do resultado e o filtro rápido dos deficitários (CIX:146-191, CJS:178-184 e 484-545);
   - a tabela «Detalhamento por centro»: um centro por linha (código, «apoio»), «% do total» sobre as despesas, a árvore de categorias em dois níveis com a
     quantidade, «Sem categoria detalhada» e «Sem categoria», a linha «Sem centro de custo» e o «Total do período»; Expandir e Recolher todos; vazio e carregando
     (CJS:1344-1534; ACR:100-122). A busca, o «Agrupar por» e o «Ordenar por» da barra são do protótipo (a produção não tem) e agem sobre as linhas.
   O valor de cada centro (RCQ, ValorComposto): o valor da conta mais o acréscimo, menos o desconto e, em Competência, a retenção; a tarifa bancária não entra.
   No exemplo, os acréscimos, descontos e retenções das linhas automáticas da DRE caem nas categorias do mesmo lado e do mesmo dono, na proporção de cada uma.
   Entrega 5c2: o gráfico «Comparativo por centro», com «Resultado» (barras e linha) e «Composição» (a pizza das despesas ou das receitas), a legenda
   «Entenda o gráfico», as dicas e o vazio (CIX:195-293; CJS:550-611 e 744-1340); ver o bloco do gráfico abaixo.
   Entrega 5c3: o detalhamento ao clicar na categoria, com «Ver todas em Contas a Receber» e «… a Pagar», e o «Exportar em Excel» e «Exportar em PDF» (CIX:359-428;
   CJS:1540-1798 e 1934-1957); a nota «Período de até 12 meses. O PDF leva até 60 centros na tabela.» da foto sai (a produção não tem). Ver os blocos 5c3 abaixo.
   ?exemplo=deficitario deixa a Equipe Sul com resultado negativo. Só tela: ao recarregar, volta o exemplo */
(function () {
  var M = window.MOTOR_EXT, A = M && M.nfatApi, P = M && M.dreApi, X = M && M.dre && M.dre.api; if (!A || !P || !X || M.centros) return;
  var esc = A.esc, ID = 'relatorio-centros', TX = X.TX, num = X.num, br = X.br, iso = X.iso, dim = X.dim, hoje = X.hoje, uni = X.uni, norm = X.norm, tri = X.tri;
  if (/[?&]exemplo=deficitario\b/.test(location.search + location.hash)) X.CEN.rec = { 'Equipe Norte': 0.8, 'Equipe Sul': 0.08 };

  /* ---------- a apuração (RCQ:60-142) ---------- */
  function cad() { return X.cad(); }
  var AJ = { jr: ['r', 1], dc: ['r', -1], ir: ['r', -1], jp: ['d', 1], do: ['d', -1] }; /* tb (tarifa bancária) não entra no valor composto */
  function fSem(s) { var mp = X.CEN[s.c] || {}, t = 0; (cad().todos || cad().centros).forEach(function (c) { t += mp[c.nome] || 0; }); return Math.max(0, 1 - t); }
  /* os lançamentos de um centro (nome) ou dos sem centro (null), por semente: { s, v, n } */
  function lancs(F, nome) {
    var base = function (s) { if (nome) return X.soma(s, { de: F.de, ate: F.ate, regime: F.regime, centro: nome });
      var r = X.soma(s, { de: F.de, ate: F.ate, regime: F.regime }), f = fSem(s), v = Math.round(r.v * f * 100) / 100; return { v: v, n: v ? Math.max(1, Math.round(r.n * f)) : 0 }; };
    var L = []; X.SEM.forEach(function (s) { var r = base(s); if (r.v) L.push({ s: s, v: r.v, n: r.n }); });
    X.AUTO.forEach(function (a) { var aj = AJ[a.k]; if (!aj || (a.k === 'ir' && F.regime === 'caixa')) return; var r = base(a); if (!r.v) return; /* em Caixa a baixa já grava o valor sem a retenção (RCQ, RetencaoQueSai) */
      var alvo = L.filter(function (x) { return x.s.l === aj[0] && x.s.c === a.c; }), t = alvo.reduce(function (z, x) { return z + x.v; }, 0); if (!t) return;
      alvo.forEach(function (x) { x.aj = (x.aj || 0) + aj[1] * r.v * x.v / t; }); });
    L.forEach(function (x) { x.v = Math.round((x.v + (x.aj || 0)) * 100) / 100; }); return L.filter(function (x) { return x.v; }); }
  /* a árvore de categorias (ACR:100-122): as principais em ordem alfabética; entre as filhas, «Sem categoria detalhada» primeiro; «Sem categoria» no fim */
  function ordem(a, b) { var x = norm(a.nome), y = norm(b.nome); return x < y ? -1 : x > y ? 1 : a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0; }
  function arvore(L) {
    var cats = cad().cats, ps = {}, lista = [], sc = null;
    var princ = function (nome, tipo) { return cats.filter(function (c) { return c.nivel === 0 && c.tipo === tipo && c.nome === nome; })[0]; };
    var temFilha = function (nome, tipo) { return cats.some(function (c) { return c.tipo === tipo && c.nivel > 0 && c.raiz === nome; }); };
    var existeFilha = function (raiz, nome, tipo) { return cats.some(function (c) { return c.tipo === tipo && c.nivel > 0 && c.raiz === raiz && c.nome === nome; }); };
    var soma = function (no, x) { if (x.s.l === 'r') no.r += x.v; else no.d += x.v; no.n += x.n; };
    L.forEach(function (x) { var s = x.s, tipo = s.l === 'r' ? 'receita' : 'despesa';
      if (!s.p) { if (!sc) sc = { k: 'sc', nome: 'Sem categoria', sc: 1, r: 0, d: 0, n: 0, filhas: [] }; soma(sc, x); return; }
      var k = s.l + '|' + s.p, cp = princ(s.p, tipo), no = ps[k];
      if (!no) { no = ps[k] = { k: k, nome: s.p, removida: !cp, r: 0, d: 0, n: 0, filhas: [], fk: {} }; lista.push(no); }
      soma(no, x);
      var fk = s.f ? 'f|' + s.f : cp && temFilha(s.p, tipo) ? 'sd' : null; if (!fk) return;
      var f = no.fk[fk]; if (!f) { f = no.fk[fk] = fk === 'sd' ? { k: k + '|sd', nome: 'Sem categoria detalhada', sd: 1, r: 0, d: 0, n: 0 } : { k: k + '|' + s.f, nome: s.f, removida: !!cp && !existeFilha(s.p, s.f, tipo), r: 0, d: 0, n: 0 }; no.filhas.push(f); }
      soma(f, x); });
    lista.sort(ordem); lista.forEach(function (no) { no.filhas.sort(function (a, b) { return (a.sd ? 0 : 1) - (b.sd ? 0 : 1) || ordem(a, b); }); });
    if (sc) lista.push(sc);
    var r2 = function (no) { no.r = Math.round(no.r * 100) / 100; no.d = Math.round(no.d * 100) / 100; (no.filhas || []).forEach(r2); }; lista.forEach(r2);
    return lista; }
  function linhaDe(c, L) { var cats = arvore(L), r = 0, d = 0, n = 0; cats.forEach(function (x) { r += x.r; d += x.d; n += x.n; });
    r = Math.round(r * 100) / 100; d = Math.round(d * 100) / 100; return { nome: c ? c.nome : 'Sem centro de custo', cod: c ? c.cod || '' : '', nat: c ? c.nat : '', grupo: c ? c.grupo || '' : '', tipo: c ? c.tipo || '' : '', sem: !c, r: r, d: d, res: Math.round((r - d) * 100) / 100, n: n, cats: cats }; }
  function noFiltro(c, F) { if (F.grupo === '__sem' ? !!c.grupo : F.grupo && c.grupo !== F.grupo) return false; return !F.tipo || c.tipo === F.tipo; }
  function apura(F) {
    var C = cad(), todos = C.todos || C.centros.map(function (c) { return { nome: c.nome, cod: c.cod, grupo: c.grupo, nat: c.nat, tipo: c.tipo, ativo: true }; }), R = { linhas: [], inativo: 0 };
    todos.forEach(function (c) { if (!noFiltro(c, F)) return;
      if (c.ativo === false) { if (!F.centro) lancs(F, c.nome).forEach(function (x) { R.inativo += x.v; }); return; } /* centro inativo: fica de fora, e o subtítulo diz quanto (RCQ:127-135; só com o centro em «Todos») */
      if (F.centro === '__sem' || (F.centro && F.centro !== c.nome)) return;
      var L = lancs(F, c.nome); if (L.length) R.linhas.push(linhaDe(c, L)); }); /* o centro sem lançamento no período não tem linha */
    R.linhas.sort(function (a, b) { return b.res - a.res || (a.nome < b.nome ? -1 : a.nome > b.nome ? 1 : 0); }); /* RCQ:107-110: o melhor resultado primeiro; no empate, o nome */
    if (!F.grupo && !F.tipo && (!F.centro || F.centro === '__sem')) { var Ls = lancs(F, null); if (Ls.length) R.linhas.push(linhaDe(null, Ls)); } /* RCQ:112-126 */
    R.inativo = Math.round(R.inativo * 100) / 100; return R; }

  /* ---------- formato (CJS:1853-1882) ---------- */
  function pct1(v) { return (Math.round(v * 10) / 10).toFixed(1).replace('.', ','); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  var VAZIO = '<span style="color:' + X.CINZA + '">—</span>';
  function cor(c, v) { return '<span style="color:' + c + '">' + num(v) + '</span>'; }
  function res(v) { return cor(v > 0 ? X.VERDE : v < 0 ? X.VERM : X.CINZA, v); }

  /* ---------- o estado ---------- */
  var PADRAO = { regime: 'competencia', centro: '', grupo: '', tipo: '' };
  var CC = { per: null, modo: 'mes', ap: copia(PADRAO), ras: copia(PADRAO), ab: {}, q: '', def: false, agr: 'Sem agrupar', ord: 'Resultado', carrega: false, R: null, gm: 'resultado', pm: 'despesas', oc: {} };
  function copia(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function filtro() { return { de: CC.per.de, ate: CC.per.ate, regime: CC.ap.regime, centro: CC.ap.centro, grupo: CC.ap.grupo, tipo: CC.ap.tipo }; }
  function dados() { if (CC.carrega) return null; if (!CC.R) CC.R = apura(filtro()); return CC.R; }

  /* ---------- o período (o componente da DRE; CJS:69-125 e 367-396) ---------- */
  function limite() { var h = hoje(); return (+h.slice(0, 4) - 2) + h.slice(4); }
  function poe(tp, ref) { var r = uni(tp, ref); CC.per = r; CC.modo = tp; CC.R = null; P.per(ID, { de: r.de, ate: r.ate, tipo: tp === 'mes' ? 'mes' : null }); }
  function vizinho(n) { var tp = CC.modo === 'pers' ? 'mes' : CC.modo, k = tp === 'mes' ? 1 : tp === 'tri' ? 3 : 12, d = new Date(+CC.per.de.slice(0, 4), +CC.per.de.slice(5, 7) - 1 + n * k, 1);
    return uni(tp, iso(d.getFullYear(), d.getMonth() + 1, 1)); }
  function podeIr(n) { var r = vizinho(n); return n < 0 ? r.de >= limite() : r.de <= hoje(); }
  /* o nome do período no subtítulo (CJS:1825-1838): o rótulo do atalho; senão, as datas */
  function atalho() { var r = CC.per, h = hoje(), mAnt = new Date(+h.slice(0, 4), +h.slice(5, 7) - 2, 1), ant = uni('mes', iso(mAnt.getFullYear(), mAnt.getMonth() + 1, 1));
    if (CC.modo === 'mes' && r.de === uni('mes', h).de) return 'Este mês'; if (CC.modo === 'mes' && r.de === ant.de) return 'Mês anterior';
    if (CC.modo === 'tri' && r.de === uni('tri', h).de) return 'Este trimestre'; if (CC.modo === 'ano' && r.de === uni('ano', h).de) return 'Este ano';
    return br(r.de) + ' a ' + br(r.ate); }
  function rotulo() { var r = CC.per, y = r.de.slice(0, 4);
    if (CC.modo === 'mes') return X.MESES[+r.de.slice(5, 7) - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' de ' + y;
    if (CC.modo === 'tri') return (Math.floor((+r.de.slice(5, 7) - 1) / 3) + 1) + 'º trimestre de ' + y;
    if (CC.modo === 'ano') return 'Ano de ' + y; return br(r.de) + ' a ' + br(r.ate); }
  /* o fim até 12 meses depois do início (PeriodoRelatorioCentroCusto.cs:7-11) */
  function maisDoze(de) { var y = +de.slice(0, 4) + 1, m = +de.slice(5, 7), d = Math.min(+de.slice(8, 10), dim(y, m)); return iso(y, m, d); }
  function sincroniza() {
    var r = P.per(ID);
    if (!CC.per) { poe('mes', hoje()); return; } /* abre aplicado, em «Este mês» (CJS:66) */
    if (r && r.de === CC.per.de && r.ate === CC.per.ate) return;
    if (!r) { poe(CC.modo === 'pers' ? 'mes' : CC.modo, hoje()); return; } /* «Limpar período» do calendário: volta a «Este mês» */
    if (r.ate > maisDoze(r.de)) { P.per(ID, { de: CC.per.de, ate: CC.per.ate, tipo: CC.modo === 'mes' ? 'mes' : null }); M.aviso('O período pode ter no máximo 12 meses.'); return; }
    CC.per = { de: r.de, ate: r.ate }; CC.modo = r.tipo === 'mes' ? 'mes' : 'pers'; carregar(); }
  function periodo(pg) {
    var el = pg.querySelector('[data-rel-per]'); if (!el) return; var bs = el.querySelectorAll('[data-agm-m]'), rot = el.querySelector('.agm-per-rot'), hj = el.querySelector('[data-agm-hoje]'), h = hoje();
    var nomes = ['Mês', 'Trimestre', 'Ano'], tps = ['mes', 'tri', 'ano'];
    [].forEach.call(bs, function (b, i) { if (i > 2) return; if (TX(b) !== nomes[i]) b.textContent = nomes[i]; b.setAttribute('data-cc-m', tps[i]); var on = CC.modo === tps[i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    if (rot && TX(rot) !== rotulo()) { rot.textContent = rotulo(); rot.setAttribute('aria-label', 'Período: ' + rotulo() + '. Escolher o período no calendário'); rot.title = 'Período: ' + rotulo() + '. Escolher o período no calendário'; }
    if (hj) { var on = h >= CC.per.de && h <= CC.per.ate; hj.setAttribute('aria-pressed', String(on)); hj.classList.toggle('on', on); }
    [].forEach.call(el.querySelectorAll('[data-agm-nav]'), function (b) { var n = +b.getAttribute('data-agm-nav') < 0 ? -1 : 1, ok = podeIr(n); b.disabled = !ok; b.setAttribute('aria-disabled', String(!ok)); }); }

  /* ---------- os cartões (CIX:146-191; CJS:499-545) ---------- */
  var DICA_REC = 'Soma das receitas no período, de acordo com o regime e os filtros aplicados.', DICA_DES = 'Soma das despesas no período, de acordo com o regime e os filtros aplicados.';
  var DICA_RES = 'Diferença entre receitas e despesas. Indica o saldo do período (verde para positivo, vermelho para negativo).';
  var DICA_DEF = 'Exibe centros produtivos onde a despesa superou a receita. Centros de apoio não entram, porque só reúnem custos de suporte. Clique para filtrar a tabela e o gráfico.';
  function totais(L) { var T = { r: 0, d: 0, cr: 0, cd: 0, def: 0, prod: 0 };
    L.forEach(function (c) { T.r += c.r; T.d += c.d; if (c.sem) return; if (c.r > 0) T.cr++; if (c.d > 0) T.cd++; if (c.nat === 'produtivo') { T.prod++; if (c.res < 0) T.def++; } });
    T.r = Math.round(T.r * 100) / 100; T.d = Math.round(T.d * 100) / 100; T.res = Math.round((T.r - T.d) * 100) / 100; return T; }
  function cartoes(R) { var z = !R, T = R ? totais(R.linhas) : null;
    var cRes = z ? '' : T.res > 0 ? 'var(--sucesso-texto)' : T.res < 0 ? 'var(--risco-texto)' : 'var(--r-dado)';
    var res0 = X.cartao('Resultado líquido (R$)', DICA_RES, z ? '—' : num(T.res), '', 'Receitas <em>menos</em> despesas');
    if (cRes) res0 = res0.replace('<div class="r122k info"', '<div class="r122k info" data-cc-res="" style="border-top-color:' + cRes + '"'); /* a cor da borda segue o sinal (CJS:525-536); o valor fica na cor do texto, como a produção */
    var def = z ? '—' : String(T.def), dica = tri('Centros deficitários', DICA_DEF);
    return X.cartao('Total de receitas (R$)', DICA_REC, z ? '—' : num(T.r), z ? '' : plural(T.cr, 'centro', 'centros') + ' com receita') +
      X.cartao('Total de despesas (R$)', DICA_DES, z ? '—' : num(T.d), z ? '' : plural(T.cd, 'centro', 'centros') + ' com despesa') + res0 +
      '<div class="r122k crit' + (!z && !T.def ? ' zero' : '') + '" data-ds="Indicador visual" role="button" tabindex="0" data-cc-def="" aria-pressed="' + CC.def + '" aria-label="Centros deficitários: ' + def + (z ? '' : ', de ' + plural(T.prod, 'centro produtivo', 'centros produtivos')) + '. Filtrar a tabela" style="cursor:pointer' + (CC.def ? ';background:var(--risco-fundo)' : '') + '">' +
      '<div class="r122-cab"><div class="r122-rot"><span>Centros deficitários</span>' + dica + '</div></div><div class="r122-nx"><div class="r122-num"><b>' + def + '</b></div></div><span class="r122-rod" data-rod-p="">' + (z ? '' : 'de ' + plural(T.prod, 'centro produtivo', 'centros produtivos')) + '</span></div>'; }
  function escopo(R) { var s = atalho() + ' — Regime de ' + (CC.ap.regime === 'caixa' ? 'Caixa' : 'Competência'); if (R && R.inativo) s += ' — não inclui ' + X.brl(R.inativo) + ' de lançamentos em centros inativos'; return s; }

  /* ---------- a tabela (CJS:1344-1534) ---------- */
  var S_CEL = X.S_CEL, S_V = S_CEL + 'text-align:right;white-space:nowrap;', S_TH = X.S_TH;
  var S_SUB = 'padding:var(--md-sys-space-4) var(--md-sys-space-12);font-size:var(--md-sys-typescale-label-small-size);font-weight:600;color:var(--texto-secundario);background:var(--fundo-sutil);border-bottom:1px solid var(--borda-linha);';
  var S_BT = 'cursor:pointer;font-family:inherit;background:none;border:0;padding:0;text-align:left;color:var(--texto-principal);font-size:inherit;display:inline-flex;gap:var(--md-sys-space-4);align-items:center;';
  var SELO = 'margin-left:var(--md-sys-space-4);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600';
  var DICA_SD = 'Valores lançados diretamente na categoria principal, sem especificar uma subcategoria. Para detalhar este valor, edite o lançamento no menu financeiro e selecione uma subcategoria específica.';
  var DICA_TAB = 'Exibe o balanço de cada centro de custo movimentado no período. O ícone › expande a visualização por categoria, e a seleção da categoria detalha os lançamentos individuais.';
  var DICA_PCT = 'Representa a proporção de cada centro nas despesas totais do período. Facilita a identificação dos maiores focos de gastos.';
  function seta(ab) { return '<span aria-hidden="true" data-cc-seta="" style="display:inline-block;width:var(--md-sys-space-12)">' + (ab ? '▾' : '▸') + '</span>'; }
  function vazio0() { return '<span style="display:inline-block;width:var(--md-sys-space-16)"></span>'; }
  function qtd(n) { return ' <span style="color:var(--texto-secundario);font-weight:400">(' + n + ')</span>'; }
  function nomeNo(no) { return esc(no.nome + (no.removida ? ' (removida)' : '')); }
  function ddBt(kd, nome, h) { return '<button type="button" data-cc-dd="' + esc(kd) + '" aria-label="Ver os lançamentos de ' + esc(nome) + '" style="' + S_BT + 'color:inherit">' + h + '</button>'; } /* 5c3: o teclado chega à linha que detalha */
  function cab(rot, pad, kd, oculto) { return '<tr data-cc-de="' + esc(kd) + '"' + (oculto ? ' hidden' : '') + '><td style="' + S_SUB + 'text-align:left;padding-left:' + pad + '">' + rot + '</td><td style="' + S_SUB + 'text-align:right">Receitas (R$)</td><td style="' + S_SUB + 'text-align:right">Despesas (R$)</td><td style="' + S_SUB + 'text-align:right">Resultado (R$)</td><td style="' + S_SUB + '"></td></tr>'; }
  function vals(no) { return '<td style="' + S_V + '">' + (no.r ? num(no.r) : VAZIO) + '</td><td style="' + S_V + '">' + (no.d ? num(no.d) : VAZIO) + '</td><td style="' + S_V + '">' + res(Math.round((no.r - no.d) * 100) / 100) + '</td><td style="' + S_CEL + '"></td>'; }
  var PAD1 = 'calc(var(--md-sys-space-12) + var(--md-sys-space-24))', PAD2 = 'calc(var(--md-sys-space-12) + var(--md-sys-space-24) * 2)';
  function linhaC(c, totD) {
    var k = 'c|' + c.nome, tem = c.cats.length > 0, ab = !!CC.ab[k];
    var nome = '<span>' + esc(c.nome) + '</span>' + (c.cod ? ' <span style="color:var(--texto-secundario);font-weight:400">(' + esc(c.cod) + ')</span>' : '') + (!c.sem && c.nat === 'apoio' ? '<span data-cc-apoio="" style="' + SELO + '">apoio</span>' : '');
    var c0 = tem ? '<button type="button" data-cc-ab="' + esc(k) + '" aria-expanded="' + ab + '" aria-label="' + esc(c.nome) + (ab ? ': recolher categorias' : ': ver categorias') + '" style="' + S_BT + 'font-weight:500">' + seta(ab) + nome + '</button>' : vazio0() + nome;
    var h = '<tr data-cc-l="" data-cc-nome="' + esc(c.nome) + '"' + (c.sem ? ' data-cc-sem=""' : '') + (tem ? ' data-cc-mae="' + esc(k) + '" style="cursor:pointer"' : '') + '><td style="' + S_CEL + 'text-align:left;font-weight:500">' + c0 + '</td>' +
      '<td style="' + S_V + '">' + (c.r ? cor(X.VERDE, c.r) : VAZIO) + '</td><td style="' + S_V + '">' + (c.d ? cor(X.VERM, c.d) : VAZIO) + '</td><td style="' + S_V + '">' + res(c.res) + '</td>' +
      '<td style="' + S_V + '">' + (totD > 0 ? pct1(c.d / totD * 100) + '%' : '–') + '</td></tr>';
    if (!tem) return h;
    h += cab('Categoria', PAD1, k, !ab);
    c.cats.forEach(function (no) { var kc = k + '|' + no.k, tf = no.filhas.length > 0, abc = !!CC.ab[kc];
      var n0 = nomeNo(no) + qtd(no.n);
      h += '<tr data-cc-de="' + esc(k) + '"' + (tf ? ' data-cc-mae="' + esc(kc) + '" style="cursor:pointer"' : ' data-cc-dd="' + esc(kc) + '" title="Visualizar lançamentos da categoria" style="cursor:pointer"') + (ab ? '' : ' hidden') + '><td style="' + S_CEL + 'text-align:left;padding-left:' + PAD1 + '">' +
        (tf ? '<button type="button" data-cc-ab="' + esc(kc) + '" aria-expanded="' + abc + '" aria-label="' + esc(no.nome) + (abc ? ': recolher subcategorias' : ': ver subcategorias') + '" style="' + S_BT + '">' + seta(abc) + '<span>' + n0 + '</span></button>' : vazio0() + ddBt(kc, txtNo(no), n0)) + '</td>' + vals(no) + '</tr>';
      if (!tf) return;
      h += cab('Subcategoria', PAD2, kc, !(ab && abc));
      no.filhas.forEach(function (f) { var kf = k + '|' + f.k; h += '<tr data-cc-de="' + esc(kc) + '" data-cc-dd="' + esc(kf) + '"' + (f.sd ? '' : ' title="Visualizar lançamentos da categoria"') + ' style="cursor:pointer"' + (ab && abc ? '' : ' hidden') + '><td style="' + S_CEL + 'text-align:left;padding-left:' + PAD2 + ';color:var(--texto-secundario)">' + ddBt(kf, txtNo(f), nomeNo(f) + qtd(f.n)) + (f.sd ? tri('Sem categoria detalhada', DICA_SD) : '') + '</td>' + vals(f) + '</tr>'; }); }); /* CJS:1501 e 1525: a linha detalha; a «Sem categoria detalhada» também, sem o title */
    return h; }
  /* o que a tabela mostra: o filtro rápido dos deficitários (CJS:484-494) e a busca, o agrupar e o ordenar da barra do protótipo */
  function mostra(R) {
    var q = norm(CC.q), L = R.linhas.filter(function (c) { if (CC.def && (c.sem || c.nat !== 'produtivo' || !(c.res < 0))) return false; return !q || norm(c.nome + ' ' + c.cod).indexOf(q) >= 0; });
    if (CC.ord !== 'Resultado') { var f = CC.ord === 'Receitas' ? 'r' : 'd'; L.sort(function (a, b) { return (a.sem ? 1 : 0) - (b.sem ? 1 : 0) || b[f] - a[f] || (a.nome < b.nome ? -1 : 1); }); }
    return L; }
  function corpo(L) {
    var totD = 0, totR = 0; L.forEach(function (c) { totD += c.d; totR += c.r; }); totD = Math.round(totD * 100) / 100; totR = Math.round(totR * 100) / 100;
    var h = '';
    if (CC.agr === 'Sem agrupar') L.forEach(function (c) { h += linhaC(c, totD); });
    else { var campo = CC.agr === 'Grupo' ? 'grupo' : 'tipo', vazioG = CC.agr === 'Grupo' ? 'Sem grupo' : 'Sem tipo', gs = [], por = {};
      L.forEach(function (c) { if (c.sem) return; var g = c[campo] || ''; if (!por[g]) { por[g] = []; gs.push(g); } por[g].push(c); });
      gs.sort(function (a, b) { return (a ? 0 : 1) - (b ? 0 : 1) || (norm(a) < norm(b) ? -1 : 1); });
      gs.forEach(function (g) { h += '<tr data-cc-g=""><td colspan="5" style="' + X.S_SEC + '"><b>' + esc(g || vazioG) + '</b> <span style="color:var(--texto-secundario)">(' + por[g].length + ')</span></td></tr>'; por[g].forEach(function (c) { h += linhaC(c, totD); }); });
      L.filter(function (c) { return c.sem; }).forEach(function (c) { h += linhaC(c, totD); }); }
    var tres = Math.round((totR - totD) * 100) / 100;
    h += '<tr data-cc-tot=""><td style="' + X.S_TOT + 'text-align:left">Total do período</td><td style="' + X.S_TOT + 'text-align:right;white-space:nowrap">' + (totR ? cor(X.VERDE, totR) : num(0)) + '</td><td style="' + X.S_TOT + 'text-align:right;white-space:nowrap">' + (totD ? cor(X.VERM, totD) : num(0)) + '</td>' +
      '<td style="' + X.S_TOT + 'text-align:right;white-space:nowrap">' + res(tres) + '</td><td style="' + X.S_TOT + 'text-align:right">' + (totD > 0 ? '100,0%' : '–') + '</td></tr>';
    return h; }
  function tabela(pg) {
    var sec = pg.querySelector('[data-cc-sec]'), tb = sec && sec.querySelector('table'); if (!tb) return; var R = dados(), corpoT = tb.tBodies[0] || tb.appendChild(document.createElement('tbody')), vz = sec.querySelector('[data-cc-vazio]');
    var L = R ? mostra(R) : null, vaz = !!R && !L.length;
    if (!R) corpoT.innerHTML = '<tr><td colspan="5" role="status" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Carregando relatório...</td></tr>';
    else corpoT.innerHTML = vaz ? '' : corpo(L);
    tb.hidden = vaz; if (vaz && !vz) tb.parentNode.insertAdjacentHTML('afterend', '<section class="ds-vazio" data-ds="Estado vazio" data-cc-vazio=""><p class="ds-vazio-tx"><b>Nenhum centro encontrado com os filtros aplicados</b></p><p class="ds-vazio-tx">Ajuste os filtros e tente novamente.</p></section>'); else if (!vaz && vz) vz.remove();
    [].forEach.call(sec.querySelectorAll('[data-cc-exp]'), function (b) { b.style.display = vaz || !R ? 'none' : ''; }); } /* CJS:1349: somem com a tabela vazia (display no elemento: o hidden perde para o display escrito nele) */

  /* ---------- o gráfico «Comparativo por centro» (CIX:195-293; CJS:550-611, 744-1060 e 1086-1330) ----------
     Resultado: por centro, a barra verde das receitas, a vermelha das despesas (para baixo do zero) e a linha roxa do resultado, na ordem da tabela e sem o
     «Sem centro de custo» (não é centro para comparar). Composição: a pizza das despesas ou das receitas, os 7 maiores com fatia própria, os demais em
     «Outros (N)» (sobrando um só, ele fica com a fatia) e o «Sem centro de custo» por último; a legenda ao lado tira e põe a fatia. Os dois seguem o filtro
     rápido dos deficitários (CJS:489-494); a busca, o «Agrupar por» e o «Ordenar por» do protótipo agem só na tabela.
     Cor das fatias: o DS não tem paleta de categorias para gráfico (falta no DS); ficam os tons do roxo, como a rosca da Dashboard financeira (08j), um tom
     fixo por centro nos dois tipos (CJS:998-1012). O «%» de cada fatia fica na legenda e na dica, e não dentro da fatia. */
  var LEG_G = { titulo: 'Entenda o gráfico', texto: '', faltas: [ /* CIX:206-245: os dois modos e, no fim, a frase do mouse (nota da conferência do 5c2) */
    { tipo: 'Modo «Resultado»', x: 'Barras verdes: Total de receitas do centro no período. Barras vermelhas: Total de despesas do centro no período. Linha roxa: Resultado líquido (receitas − despesas) por centro.' },
    { tipo: 'Modo «Composição»', x: 'Pizza: Participação relativa de cada centro no total de despesas ou receitas do período, conforme o tipo selecionado.' },
    { tipo: '', x: 'Passe o mouse sobre o gráfico para ver valores detalhados.' }] };
  var PR = X.ROXO, GW = 1040, GH = 252, GX0 = 84, GX1 = 1028, GY0 = 12, GY1 = 220, TOP = 7, PZ = 220;
  var mixS = function (p) { return 'color-mix(in srgb,' + PR + ' ' + p + '%,var(--fundo-superficie))'; }, mixE = function (p) { return 'color-mix(in srgb,' + PR + ' ' + p + '%,var(--texto-principal))'; };
  var TONS = [PR, mixS(78), mixS(58), mixS(42), mixS(28), mixE(72), mixE(48), mixS(88), mixS(68), mixS(50), mixS(35)], C_OUT = 'var(--borda-campo-linha)', C_SEM = 'var(--texto-secundario)';
  var S_TS = 'font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario)';
  var S_NOTA = 'margin-top:var(--md-sys-space-4);padding-top:var(--md-sys-space-4);border-top:1px dashed var(--borda-linha);color:var(--texto-secundario);';
  var S_LEG = 'cursor:pointer;font-family:inherit;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal);background:none;border:0;border-radius:var(--md-sys-shape-corner-small);padding:var(--md-sys-space-4) var(--md-sys-space-8);width:100%;display:flex;align-items:center;gap:var(--md-sys-space-8);text-align:left;';
  var VAZIO_G = '<div class="ds-vazio" data-ds="Estado vazio" data-cc-gvazio=""><p class="ds-vazio-tx"><b>Nenhum centro encontrado com os filtros aplicados</b></p><p class="ds-vazio-tx">Ajuste os filtros e tente novamente.</p></div>';
  var TIP = '<div data-cc-gtip="" role="tooltip" hidden style="position:absolute;z-index:2;min-width:calc(var(--md-sys-space-24) * 9);max-width:calc(var(--md-sys-space-24) * 12);padding:var(--md-sys-space-12);display:none;flex-direction:column;gap:var(--md-sys-space-4);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);box-shadow:var(--md-sys-elevation-level2);pointer-events:none;font-size:var(--md-sys-typescale-body-small-size)"></div>';
  function gTitulo() { return CC.gm === 'composicao' ? 'Composição de ' + CC.pm + ' por centro' : 'Comparativo por centro'; }
  function gDados() { var R = dados(); return R && R.linhas.filter(function (c) { return !CC.def || (!c.sem && c.nat === 'produtivo' && c.res < 0); }); }
  function apoio(c) { return c && !c.sem && c.nat === 'apoio' ? '<span style="' + SELO + '">apoio</span>' : ''; }
  function quad(cor) { return '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-12);height:var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-extra-small);background:' + cor + ';opacity:.6"></span>'; } /* a marca da barra, na mesma cor dela */
  function ponto(cor) { return '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-12);height:var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-full);background:' + cor + '"></span>'; }
  function tl(rot, mk, val, sep, vc) { return '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8)' + (sep ? ';margin-top:var(--md-sys-space-4);padding-top:var(--md-sys-space-4);border-top:1px solid var(--borda-linha)' : '') + '">' + (mk || '') +
    '<span style="flex:1;min-width:0;color:var(--texto-secundario)">' + rot + '</span><b style="white-space:nowrap' + (vc ? ';color:' + vc : '') + '">' + val + '</b></div>'; }

  /* Resultado (CJS:744-860): um eixo só, em reais; a barra tem no máximo 48 (CJS:17 e 842-847) */
  function barras(L) {
    var vs = [].concat.apply([], L.map(function (c) { return [c.r, -c.d, c.res]; })), lo = Math.min(0, Math.min.apply(null, vs)), hi = Math.max(0, Math.max.apply(null, vs)); if (hi === lo) hi = lo + 1000;
    var st = X.passo((hi - lo) / 4); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi === lo) hi = lo + st;
    var Y = function (v) { return Math.round((GY1 - (v - lo) / (hi - lo) * (GY1 - GY0)) * 10) / 10; }, gu = (GX1 - GX0) / L.length, bw = Math.max(4, Math.min(48, gu * 0.36)), y0 = Y(0), mx = Math.max(4, Math.floor((gu - 8) / 7));
    var bar = function (v, x0, cor) { var yv = Y(v), t = Math.min(yv, y0), hh = Math.abs(y0 - yv); return hh ? '<rect x="' + x0 + '" y="' + t + '" width="' + bw + '" height="' + hh + '" style="fill:' + cor + ';fill-opacity:.6"></rect>' : ''; };
    var h = '<svg viewBox="0 0 ' + GW + ' ' + GH + '" width="100%" role="group" aria-label="Comparativo por centro: receitas, despesas e resultado de cada centro" style="display:block;overflow:visible">';
    for (var v = lo; v <= hi + st / 2; v += st) { var yv = Y(v); h += '<line x1="' + GX0 + '" x2="' + GX1 + '" y1="' + yv + '" y2="' + yv + '" style="stroke:' + (v === 0 ? 'var(--borda-campo-linha)' : 'var(--borda-linha)') + '"></line><text x="' + (GX0 - 10) + '" y="' + (yv + 4) + '" text-anchor="end" style="' + X.S_TXG + '">' + X.eixo(v) + '</text>'; }
    L.forEach(function (c, i) { var cx = GX0 + gu * (i + .5), nm = c.nome.length > mx ? c.nome.slice(0, mx - 1) + '…' : c.nome;
      h += '<g data-cc-gi="' + i + '" tabindex="0" role="img" aria-label="' + esc(c.nome + (c.nat === 'apoio' ? ' (apoio)' : '') + ': Receitas ' + X.brl(c.r) + ', Despesas ' + X.brl(c.d) + ', Resultado ' + X.brl(c.res)) + '" style="outline:none;cursor:default">' +
        '<rect data-cc-gh="" x="' + (GX0 + gu * i + 2) + '" y="' + GY0 + '" width="' + (gu - 4) + '" height="' + (GY1 - GY0) + '" rx="4" style="fill:var(--fundo-sutil);fill-opacity:0"></rect>' +
        bar(c.r, cx - bw - 1, X.VERDE) + bar(-c.d, cx + 1, X.VERM) + '<text x="' + cx + '" y="' + (GY1 + 20) + '" text-anchor="middle" style="' + X.S_TXG + '">' + esc(nm) + '</text></g>'; });
    var pts = L.map(function (c, i) { return [Math.round((GX0 + gu * (i + .5)) * 10) / 10, Y(c.res)]; });
    h += pts.slice(1).map(function (q, i) { var p = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.sqrt(dx * dx + dy * dy) || 1, ox = -dy / n * 1.25, oy = dx / n * 1.25, f = function (x, y) { return (Math.round(x * 10) / 10) + ',' + (Math.round(y * 10) / 10); }; /* a linha do resultado em faixa preenchida de 2,5 (o guardião reserva o traço aos ícones); as juntas ficam sob os pontos */
      return '<polygon points="' + [f(p[0] + ox, p[1] + oy), f(q[0] + ox, q[1] + oy), f(q[0] - ox, q[1] - oy), f(p[0] - ox, p[1] - oy)].join(' ') + '" style="fill:' + PR + ';pointer-events:none"></polygon>'; }).join('') +
      pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" style="fill:var(--fundo-superficie);pointer-events:none"></circle><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" style="fill:' + PR + ';pointer-events:none"></circle>'; }).join('') + '</svg>';
    return h + '<div aria-hidden="true" style="display:flex;justify-content:center;flex-wrap:wrap;gap:var(--md-sys-space-16);margin-top:var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)">' +
      [['Receitas', quad(X.VERDE)], ['Despesas', quad(X.VERM)], ['Resultado', X.marca(PR, 1)]].map(function (x) { return '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)">' + x[1] + x[0] + '</span>'; }).join('') + '</div>'; }
  function dicaBar(c) { /* CJS:1086-1130: «Deficitário» só no centro produtivo; o de apoio leva «apoio» no nome */
    return '<b>' + esc(c.nome) + apoio(c) + '</b>' + (c.tipo ? '<span style="' + S_TS + '">' + esc(c.tipo) + '</span>' : '') +
      (c.nat === 'produtivo' && c.res < 0 ? '<span style="align-self:flex-start;padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--risco-fundo);color:var(--risco-texto);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">Deficitário</span>' : '') +
      tl('Receitas', quad(X.VERDE), X.brl(c.r)) + tl('Despesas', quad(X.VERM), X.brl(c.d)) + tl('Resultado', X.marca(PR, 1), X.brl(c.res), 1, c.res > 0 ? X.VERDE : c.res < 0 ? X.VERM : ''); }

  /* Composição (CJS:870-1060): a cor segue o centro, não a posição; vale nos dois tipos */
  function tonsDe(L) { var f = {}, cores = {};
    ['d', 'r'].forEach(function (m) { var cs = L.filter(function (c) { return !c.sem && c[m] > 0; }).sort(function (a, b) { return b[m] - a[m] || ordem(a, b); }), lim = cs.length === TOP + 1 ? cs.length : TOP; cs.slice(0, lim).forEach(function (c) { f[c.nome] = c; }); });
    Object.keys(f).map(function (n) { return f[n]; }).sort(function (a, b) { return (b.r + b.d) - (a.r + a.d) || ordem(a, b); }).forEach(function (c, i) { cores[c.nome] = TONS[Math.min(i, TONS.length - 1)]; });
    return cores; }
  function fatias(L) { var m = CC.pm === 'receitas' ? 'r' : 'd', com = L.filter(function (c) { return c[m] > 0; }), cs = com.filter(function (c) { return !c.sem; }).sort(function (a, b) { return b[m] - a[m] || ordem(a, b); });
    var sem = com.filter(function (c) { return c.sem; })[0], cores = tonsDe(L), top = cs.slice(0, TOP), resto = cs.slice(TOP), F = [], um = function (c) { F.push({ k: 'c|' + c.nome, rot: c.nome, v: c[m], cor: cores[c.nome] || TONS[TONS.length - 1], c: c }); };
    top.forEach(um);
    if (resto.length > 1) F.push({ k: 'outros', rot: 'Outros (' + resto.length + ')', v: Math.round(resto.reduce(function (s, c) { return s + c[m]; }, 0) * 100) / 100, cor: C_OUT, cs: resto });
    else if (resto.length === 1) um(resto[0]);
    if (sem) F.push({ k: 'sem', rot: 'Sem centro de custo', v: sem[m], cor: C_SEM, c: sem, sem: 1 });
    return F; }
  function visTot(F) { return Math.round(F.reduce(function (s, f) { return s + (CC.oc[f.k] ? 0 : f.v); }, 0) * 100) / 100; }
  function arco(c, R, r, a0, a1) { if (a1 - a0 >= 2 * Math.PI - 1e-6) a1 = a0 + 2 * Math.PI - 1e-4;
    var p = function (rad, a) { return (c + rad * Math.cos(a)).toFixed(2) + ' ' + (c + rad * Math.sin(a)).toFixed(2); }, g = a1 - a0 > Math.PI ? 1 : 0;
    return 'M' + p(R, a0) + 'A' + R + ' ' + R + ' 0 ' + g + ' 1 ' + p(R, a1) + 'L' + p(r, a1) + 'A' + r + ' ' + r + ' 0 ' + g + ' 0 ' + p(r, a0) + 'Z'; }
  function pizza(F) { var rm = CC.pm === 'receitas' ? 'Receitas' : 'Despesas', tot = visTot(F), noc = F.filter(function (f) { return CC.oc[f.k]; }).length, c = PZ / 2, R = c - 4, r = Math.round(R * 0.6), a = -Math.PI / 2, sv = '';
    var p = function (v) { return tot > 0 ? pct1(v / tot * 100) : '0,0'; };
    if (tot <= 0) sv = '<path d="' + arco(c, R, r, a, a + 2 * Math.PI) + '" style="fill:var(--borda-linha)"></path>';
    else { F.forEach(function (f, i) { if (CC.oc[f.k]) return; var b = a + f.v / tot * 2 * Math.PI; sv += '<path data-cc-gf="' + i + '" d="' + arco(c, R, r, a, b) + '" style="fill:' + f.cor + ';stroke:var(--fundo-superficie)"></path>'; a = b; });
      var tt = 'R$ ' + num(tot); /* CJS:722-738: o total das fatias à vista, no meio da rosca */
      sv += '<text x="' + c + '" y="' + (c - 2) + '" text-anchor="middle" style="font-size:var(--md-sys-typescale-' + (tt.length > 13 ? 'title-small' : 'title-medium') + '-size);font-weight:700;fill:var(--texto-principal)">' + tt + '</text>' +
        '<text x="' + c + '" y="' + (c + 18) + '" text-anchor="middle" style="' + X.S_TXG + '">' + (noc ? 'Total visível (' + noc + ' ' + (noc === 1 ? 'oculta' : 'ocultas') + ')' : 'Total de ' + rm) + '</text>'; }
    var rot = 'Composição de ' + CC.pm + ' por centro' + (tot > 0 ? ': ' + F.filter(function (f) { return !CC.oc[f.k]; }).map(function (f) { return f.rot + ' ' + p(f.v) + '%'; }).join(', ') : '');
    var seg = '<span class="ds-seg" role="radiogroup" aria-label="Tipo da composição">' + [['despesas', 'Despesas'], ['receitas', 'Receitas']].map(function (x) { return '<button type="button" role="radio" aria-checked="' + (CC.pm === x[0]) + '" data-cc-pm="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span>';
    var leg = !F.length ? '<p style="margin:0;padding:var(--md-sys-space-12);text-align:center;font-style:italic;color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)">Sem ' + CC.pm + ' no período</p>' :
      '<ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--md-sys-space-2)">' + F.map(function (f, i) { var oc = !!CC.oc[f.k];
        return '<li><button type="button" data-cc-lf="' + i + '" aria-label="' + esc(f.rot + (oc ? ', oculta no gráfico. Mostrar no gráfico' : ', ' + p(f.v) + '%. Ocultar do gráfico')) + '" style="' + S_LEG + (oc ? 'opacity:.55;' : '') + '">' + ponto(f.cor) +
          '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' + (oc ? ';text-decoration:line-through' : '') + '">' + esc(f.rot) + '</span><span style="color:var(--texto-secundario);white-space:nowrap">' + (oc ? '' : p(f.v) + '%') + '</span></button></li>'; }).join('') + '</ul>';
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-24)"><div style="flex:none;width:' + PZ + 'px;height:' + PZ + 'px"><svg viewBox="0 0 ' + PZ + ' ' + PZ + '" width="' + PZ + '" height="' + PZ + '" role="img" aria-label="' + esc(rot) + '" style="display:block">' + sv + '</svg></div>' +
      '<div style="flex:0 1 calc(var(--md-sys-space-24) * 16);min-width:0;display:flex;flex-direction:column;gap:var(--md-sys-space-12)">' + seg + leg + '</div></div>'; }
  function dicaFatia(F, i, leg) { /* CJS:1166-1270 */
    var f = F[i], m = CC.pm === 'receitas' ? 'r' : 'd', rm = CC.pm === 'receitas' ? 'Receitas' : 'Despesas', tot = visTot(F), oc = !!CC.oc[f.k], p = function (v) { return tot > 0 ? pct1(v / tot * 100) : '0,0'; }, pc = oc ? '' : tl('% do total', '', p(f.v) + '%'), h;
    if (f.sem) h = '<b>Sem centro de custo</b><span style="' + S_TS + '">' + rm + ' não alocadas</span>' + tl(rm, ponto(f.cor), X.brl(f.v)) + pc + '<span style="' + S_NOTA + 'font-style:italic">Lançamentos sem centro de custo atribuído (ex: folha, impostos).</span>';
    else if (f.cs) h = '<b>Outros centros (' + f.cs.length + ')</b><span style="' + S_TS + '">Agrupamento dos menores</span>' + tl('Total somado', ponto(f.cor), X.brl(f.v)) + pc +
      '<span style="' + S_NOTA + 'font-style:italic">Centros de menor participação foram somados aqui para deixar o gráfico mais legível. Veja todos eles na tabela «Detalhamento por centro» abaixo.</span>' +
      '<span style="' + S_NOTA + 'font-weight:600;font-size:var(--md-sys-typescale-label-small-size)">INCLUI</span>' + f.cs.slice(0, 5).map(function (c) { return tl(esc(c.nome), '', p(c[m]) + '%'); }).join('') +
      (f.cs.length > 5 ? '<span style="color:var(--texto-secundario);font-style:italic">…e mais ' + (f.cs.length - 5) + '</span>' : '');
    else h = '<b>' + esc(f.rot) + apoio(f.c) + '</b>' + (f.c.tipo ? '<span style="' + S_TS + '">' + esc(f.c.tipo) + '</span>' : '') + tl(rm, ponto(f.cor), X.brl(f.v)) + pc;
    return h + (leg ? '<span style="' + S_NOTA + 'color:var(--acao-primaria);font-weight:600">' + (oc ? 'Clique para mostrar no gráfico' : 'Clique para ocultar do gráfico') + '</span>' : ''); }

  /* a dica: na barra, ao lado da coluna do centro (como a DRE); na fatia, sobre o ponteiro; na legenda, ao lado do item (CJS:1272-1340) */
  function gDica(w, tp, i, e, el) { var tip = w.querySelector('[data-cc-gtip]'); if (!tip) return;
    [].forEach.call(w.querySelectorAll('[data-cc-gh]'), function (r) { r.style.fillOpacity = '0'; });
    var h = tp === 'b' ? w._L && w._L[i] && dicaBar(w._L[i]) : tp ? w._F && w._F[i] && dicaFatia(w._F, i, tp === 'l') : '';
    if (!h) { tip.hidden = true; tip.style.display = 'none'; return; }
    tip.innerHTML = h; tip.hidden = false; tip.style.display = 'flex'; var wr = w.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, l, t;
    if (tp === 'b') { var g = w.querySelector('[data-cc-gi="' + i + '"]'), hl = g && g.querySelector('[data-cc-gh]'), sv = w.querySelector('svg'), k = sv ? sv.getBoundingClientRect().width / GW : 1, gu = (GX1 - GX0) / w._L.length; if (hl) hl.style.fillOpacity = '1';
      l = (GX0 + gu * (i + 1)) * k + 8; if (l + tw > w.clientWidth) l = (GX0 + gu * i) * k - tw - 8; t = GY0 * k; }
    else if (tp === 'l' && el) { var rr = el.getBoundingClientRect(); l = rr.left - wr.left - tw - 12; if (l < 0) l = rr.right - wr.left + 12; t = rr.top - wr.top + rr.height / 2 - th / 2; }
    else { l = e.clientX - wr.left - tw / 2; t = e.clientY - wr.top - th - 14; if (t < 0) t = e.clientY - wr.top + 18; }
    tip.style.left = Math.round(Math.max(0, Math.min(l, w.clientWidth - tw))) + 'px'; tip.style.top = Math.round(Math.max(0, t)) + 'px'; }
  function gLiga(w) { if (w._ev) return; w._ev = 1;
    var ve = function (e) { var t = e.target, g; if (!t || !t.closest) return gDica(w);
      if ((g = t.closest('[data-cc-gi]'))) gDica(w, 'b', +g.getAttribute('data-cc-gi'), e);
      else if ((g = t.closest('[data-cc-gf]'))) gDica(w, 'f', +g.getAttribute('data-cc-gf'), e);
      else if ((g = t.closest('[data-cc-lf]'))) gDica(w, 'l', +g.getAttribute('data-cc-lf'), e, g);
      else gDica(w); };
    w.addEventListener('mouseover', ve); w.addEventListener('focusin', ve); w.addEventListener('mousemove', function (e) { if (e.target.closest && e.target.closest('[data-cc-gf]')) ve(e); });
    w.addEventListener('mouseleave', function () { gDica(w); }); w.addEventListener('focusout', function (e) { if (!w.contains(e.relatedTarget)) gDica(w); }); }
  function grafico(pg) { var gs = pg.querySelector('[data-cc-graf]'), w = gs && gs.querySelector('[data-cc-gw]'); if (!w) return;
    var tt = gs.querySelector('[data-cc-gtit]'); if (tt) tt.textContent = gTitulo();
    [].forEach.call(gs.querySelectorAll('[data-cc-gm]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-cc-gm') === CC.gm)); });
    var L = gDados(); w._L = null; w._F = null;
    if (!L) { w.innerHTML = '<p style="margin:0;padding:var(--md-sys-space-32) 0;text-align:center;color:var(--texto-secundario)">Carregando relatório...</p>'; return; }
    var comp = CC.gm === 'composicao', LM = comp ? L : L.filter(function (c) { return !c.sem; });
    if (!LM.length) { w.innerHTML = VAZIO_G; return; } /* CJS:577-588: sem centros, a mensagem da tabela no lugar do gráfico */
    if (comp) { w._F = fatias(L); w.innerHTML = pizza(w._F) + TIP; } else { w._L = LM; w.innerHTML = barras(LM) + TIP; }
    gLiga(w); }
  function montaGraf(pg) { var gs = [].filter.call(pg.querySelectorAll('section'), function (s) { return TX(s.querySelector('b')) === 'Gráfico'; })[0]; if (!gs) return;
    gs.setAttribute('data-cc-graf', '');
    gs.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);flex-wrap:wrap"><span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)"><b role="heading" aria-level="2" data-cc-gtit="" style="font-size:var(--md-sys-typescale-title-small-size)">' + gTitulo() + '</b>' + A.tri(LEG_G, 'o gráfico') + '</span>' +
      '<span class="ds-seg" role="radiogroup" aria-label="Modo do gráfico">' + [['resultado', 'Resultado'], ['composicao', 'Composição']].map(function (x) { return '<button type="button" role="radio" aria-checked="' + (CC.gm === x[0]) + '" data-cc-gm="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></div>' +
      '<div data-cc-gw="" style="position:relative"></div>'; }

  /* monta uma vez por desenho da página (a foto volta a cada conteudo()); atualiza() refaz o que depende do dado */
  function monta(pg) {
    var ind = pg.querySelector('[data-rel-ind]'); if (!ind) return false;
    ind.insertAdjacentHTML('beforebegin', '<div data-cc-topo="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-2);margin:0 0 var(--md-sys-space-8)"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Resultado por centro de custo</b><span data-cc-esc="" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)"></span></div>');
    var sec = [].filter.call(pg.querySelectorAll('section'), function (s) { return TX(s.querySelector('b')) === 'Centros de custo'; })[0], tb = sec && sec.querySelector('table');
    if (sec) { var dv = document.createElement('div'); [].forEach.call(sec.attributes, function (a) { dv.setAttribute(a.name, a.value); }); while (sec.firstChild) dv.appendChild(sec.firstChild); sec.replaceWith(dv); sec = dv; /* o Topo de relatório lê «section table» e mostraria as linhas da foto a cada busca, período ou redimensionar; as linhas são desta tela */
      sec.setAttribute('data-cc-sec', ''); var cb = sec.firstElementChild, tt = cb && cb.querySelector('b');
      if (tt) { tt.textContent = 'Detalhamento por centro'; var w = document.createElement('span'); w.style.cssText = 'display:inline-flex;align-items:center;gap:var(--md-sys-space-4)'; tt.parentNode.insertBefore(w, tt); w.appendChild(tt); w.insertAdjacentHTML('beforeend', tri('Detalhamento por centro', DICA_TAB));
        var bs = 'cursor:pointer;font-family:inherit;font-weight:600;color:var(--acao-primaria);background:none;border:0;padding:0;font-size:var(--md-sys-typescale-body-small-size)';
        cb.insertAdjacentHTML('beforeend', '<span style="display:flex;gap:var(--md-sys-space-12)"><button type="button" data-cc-exp="1" style="' + bs + '">Expandir todos</button><button type="button" data-cc-exp="0" style="' + bs + '">Recolher todos</button></span>'); } }
    if (tb) { if (tb.tFoot) tb.deleteTFoot(); var th = tb.tHead && tb.tHead.rows[0] && tb.tHead.rows[0].cells[4]; if (th && !th.querySelector('.ds-trico-bt')) th.insertAdjacentHTML('beforeend', tri('% do total', DICA_PCT)); }
    [].forEach.call(pg.querySelectorAll('span'), function (s) { if (/^Período de até 12 meses\./.test(TX(s))) s.remove(); }); /* 5c3: a nota da foto não existe na produção; o limite de 12 meses tem a mensagem do período e o de 60 centros fica dentro do PDF */
    montaGraf(pg); return true; }
  function atualiza(pg) {
    var R = dados(), ind = pg.querySelector('[data-rel-ind]'), es = pg.querySelector('[data-cc-esc]');
    if (es) es.textContent = escopo(R);
    if (ind) ind.innerHTML = cartoes(R); /* os cartões somam todas as linhas e não mudam com o filtro rápido (CJS:178-184) */
    tabela(pg); grafico(pg); }
  /* «Carregando relatório...» (CJS:133-147): a tela nunca mostra zero antes de a apuração chegar */
  function carregar() { CC.carrega = true; CC.R = null; CC.gm = 'resultado'; CC.oc = {}; /* a cada apuração o gráfico volta a «Resultado» (CJS:441-446); o tipo da pizza fica */ clearTimeout(CC._t); CC._t = setTimeout(function () { CC.carrega = false; var pg = pagina(); if (pg) atualiza(pg); }, 350); }

  /* ---------- Filtros: valem no «Aplicar» (CIX:43-135; CJS:162-200 e 391-413) ---------- */
  function filtros(pg) {
    var w = pg.querySelector('[data-tr-filw]'); if (!w) return; var C = cad(), sel = function (k) { return w.querySelector('select[data-rb-f="' + k + '"]'); };
    /* 18/12 (D-115, item 11; AT-9310): busca nas listas longas, como a produção (sob-demanda/filtro-busca.js) */ var fb_centro = sel('centro'); if (fb_centro && !fb_centro.hasAttribute('data-fbusca')) fb_centro.setAttribute('data-fbusca', ''); var fb_grupo = sel('grupo'); if (fb_grupo && !fb_grupo.hasAttribute('data-fbusca')) fb_grupo.setAttribute('data-fbusca', ''); var fb_tipo = sel('tipo'); if (fb_tipo && !fb_tipo.hasAttribute('data-fbusca')) fb_tipo.setAttribute('data-fbusca', ''); if (!M.fbusca && M.sob) M.sob('fbusca', 'config-validacoes');
    var sr = sel('regime'); if (sr && !sr.hasAttribute('data-cc-op')) { sr.setAttribute('data-cc-op', '');
      var sk = sel('centro'), sg = sel('grupo'), st = sel('tipo'), op = function (v, t) { return '<option value="' + esc(v) + '">' + esc(t) + '</option>'; };
      sr.innerHTML = op('competencia', 'Competência') + op('caixa', 'Caixa'); X.dicaRot(sr, 'Regime', 'Competência: considera a data de competência das contas, independentemente do pagamento. Caixa: contabiliza apenas os valores efetivamente pagos ou recebidos no período.');
      if (sk) sk.innerHTML = op('', 'Todos') + op('__sem', 'Sem centro de custo') + C.centros.map(function (c) { return op(c.nome, c.nome); }).join(''); /* só os ativos, pelo nome, sem o código (CIX:65-79, @centro.Descricao; volta da conferência do 5c1) */
      if (sg) sg.innerHTML = op('', 'Todos') + op('__sem', 'Sem grupo') + (C.grupos || []).map(function (g) { return op(g, g); }).join('');
      if (st) st.innerHTML = op('', 'Todos') + (C.tipos || []).map(function (t) { return op(t, t); }).join('');
      [].forEach.call(w.querySelectorAll('button'), function (b) { if (/^Filtro avançado/.test(TX(b))) b.remove(); }); /* a produção não tem */
      var lp = [].filter.call(w.querySelectorAll('button'), function (b) { return TX(b) === 'Limpar'; })[0];
      if (lp) { lp.setAttribute('data-cc-limpa', ''); lp.insertAdjacentHTML('afterend', '<button type="button" class="cr-b1" data-cc-aplica="" style="margin-left:var(--md-sys-space-8)">Aplicar</button>'); } }
    ['regime', 'centro', 'grupo', 'tipo'].forEach(function (k) { var s = sel(k); if (s && s.value !== CC.ras[k]) s.value = CC.ras[k]; }); }
  /* a barra: a busca, o «Agrupar por» e o «Ordenar por» guardam o que estava escolhido quando a foto volta */
  function barra(pg) { var i = pg.querySelector('.mt-barra input[data-tr-busca]'), ag = pg.querySelector('select[data-mt-agrsel]'), or = pg.querySelector('select[data-mt-ordsel]');
    if (i && !i.hasAttribute('data-cc-bu')) { i.setAttribute('data-cc-bu', ''); i.setAttribute('aria-label', 'Buscar centro de custo'); i.value = CC.q; }
    if (ag && ag.value !== CC.agr) ag.value = CC.agr; if (or && or.value !== CC.ord) or.value = CC.ord; }

  function pagina() { var t = A.E().tela; return t && t.id === ID ? document.querySelector('#conteudo [data-rel-pag="' + ID + '"]') : null; }
  function pinta() {
    var pg = pagina(); if (!pg) return;
    sincroniza(); periodo(pg);
    if (!pg.hasAttribute('data-cc')) { if (!monta(pg)) return; pg.setAttribute('data-cc', ''); if (!CC.carrega) CC.R = null; atualiza(pg); } /* a página desenhada de novo (aberta pelo menu, inclusive) refaz o cálculo, como a produção, que busca no servidor a cada abertura (volta da conferência do 5c1) */
    filtros(pg); barra(pg); }

  /* ---------- cliques e teclas: os ouvintes da janela, em captura, estão no 08h2 (antes do Topo de relatório) ---------- */
  var para = X.para;
  function abre(pg, k) { CC.ab[k] = !CC.ab[k]; tabela(pg); var b = pg.querySelector('[data-cc-ab="' + CSS.escape(k) + '"]'); if (b) b.focus(); }
  function filtroDef(pg) { CC.def = !CC.def; CC.gm = 'resultado'; CC.oc = {}; grafico(pg); /* CJS:179-183: o filtro rápido redesenha o gráfico em «Resultado» */ var ind = pg.querySelector('[data-rel-ind]'); if (ind) ind.innerHTML = cartoes(dados()); tabela(pg); var b = pg.querySelector('[data-cc-def]'); if (b) b.focus(); }
  function clique(e, pg, t) { var b;
    if ((b = t.closest('.ds-trico-bt'))) { para(e); P.dica(b); return; } /* a dica do núcleo, aberta daqui: o Topo e o 14-relatorios leriam o botão como «em migração» */
    if (!t.closest('.ds-trico')) P.dica(null);
    if ((b = t.closest('[data-rel-per] [data-agm-m]'))) { para(e); var tp = b.getAttribute('data-cc-m') || 'mes', h = hoje(), ref = h >= CC.per.de && h <= CC.per.ate ? h : CC.per.de; poe(tp, ref); carregar(); P.redesenha(); return; }
    if ((b = t.closest('[data-rel-per] [data-agm-nav]'))) { para(e); var n = +b.getAttribute('data-agm-nav') < 0 ? -1 : 1; if (!podeIr(n)) return; poe(CC.modo === 'pers' ? 'mes' : CC.modo, vizinho(n).de); carregar(); P.redesenha(); return; }
    if (t.closest('[data-rel-per] [data-agm-hoje]')) { para(e); poe(CC.modo === 'pers' ? 'mes' : CC.modo, hoje()); carregar(); P.redesenha(); return; }
    if ((b = t.closest('[data-cc-def]'))) { para(e); filtroDef(pg); return; }
    if ((b = t.closest('[data-cc-gm]'))) { para(e); var gm = b.getAttribute('data-cc-gm'); if (gm !== CC.gm) { CC.gm = gm; CC.oc = {}; grafico(pg); } return; } /* CJS:202-211 */
    if ((b = t.closest('[data-cc-pm]'))) { para(e); var pm = b.getAttribute('data-cc-pm'); if (pm !== CC.pm) { CC.pm = pm; CC.oc = {}; grafico(pg); var bp = pg.querySelector('[data-cc-pm="' + pm + '"]'); if (bp) bp.focus(); } return; } /* CJS:322-331 */
    if ((b = t.closest('[data-cc-lf]'))) { para(e); var gw = pg.querySelector('[data-cc-gw]'), fi = +b.getAttribute('data-cc-lf'), fa = gw && gw._F && gw._F[fi]; if (!fa) return; CC.oc[fa.k] = !CC.oc[fa.k]; grafico(pg); var bl = pg.querySelector('[data-cc-lf="' + fi + '"]'); if (bl) bl.focus(); return; } /* CJS:334-345: a legenda tira e põe a fatia */
    if ((b = t.closest('[data-cc-ab]'))) { para(e); abre(pg, b.getAttribute('data-cc-ab')); return; }
    if ((b = t.closest('[data-cc-dd]'))) { para(e); ddAbre(b.getAttribute('data-cc-dd')); return; } /* 5c3: CJS:285-290 */
    if ((b = t.closest('tr[data-cc-mae]')) && !t.closest('button, a, input, select')) { para(e); abre(pg, b.getAttribute('data-cc-mae')); return; } /* a linha inteira do centro e da principal com filhas abre e fecha (CJS:246-273) */
    if ((b = t.closest('[data-cc-exp]'))) { para(e); var on = b.getAttribute('data-cc-exp') === '1', R = dados(); CC.ab = {}; /* CJS:309-319: todos os centros e as principais com filhas */
      if (on && R) mostra(R).forEach(function (c) { var k = 'c|' + c.nome; if (!c.cats.length) return; CC.ab[k] = true; c.cats.forEach(function (no) { if (no.filhas.length) CC.ab[k + '|' + no.k] = true; }); });
      tabela(pg); return; }
    if (t.closest('[data-cc-aplica]')) { para(e); CC.ap = copia(CC.ras); CC.def = false; CC.ab = {}; carregar(); P.redesenha(); return; } /* «Aplicar» desliga o filtro rápido (CJS:435-437) */
    if (t.closest('[data-cc-limpa]')) { para(e); CC.ap = copia(PADRAO); CC.ras = copia(PADRAO); CC.def = false; CC.ab = {}; poe('mes', hoje()); carregar(); P.redesenha(); return; } /* «Limpar»: Este mês, Competência, todos os centros, grupos e tipos, e refaz na hora (CJS:186-200) */
  }
  function ev(e) {
    var pg = pagina(), t = e.target; if (!pg || !t || !t.closest) return;
    if (DD && (t.closest('.ds-dialogo-veu[data-cc-ddv]') || (e.type === 'keydown' && e.key === 'Escape'))) { ddEv(e, t); return; } /* a janela do detalhamento fica fora da página (no body) */
    if (!pg.contains(t)) return;
    if (e.type === 'click') { clique(e, pg, t); return; }
    if (e.type === 'keydown' && t.matches('[data-cc-def]') && (e.key === 'Enter' || e.key === ' ')) { para(e); filtroDef(pg); return; }
    if (t.matches('select[data-rb-f]')) { if (e.type === 'keydown' && t.hasAttribute('data-fbusca')) return; /* a tecla abre a lista com busca (filtro-busca.js) */ e.stopImmediatePropagation(); if (e.type === 'change') CC.ras[t.getAttribute('data-rb-f')] = t.value; return; } /* vale no «Aplicar» */
    if (t.matches('select[data-mt-agrsel], select[data-mt-ordsel]')) { e.stopImmediatePropagation(); if (e.type === 'change') { if (t.matches('[data-mt-agrsel]')) CC.agr = t.value; else CC.ord = t.value; tabela(pg); } return; }
    if (t.matches('input[data-tr-busca]')) { e.stopImmediatePropagation(); if (e.type === 'input') { CC.q = t.value; tabela(pg); } else if (e.type === 'keydown' && e.key === 'Escape' && t.value) { e.preventDefault(); t.value = ''; CC.q = ''; tabela(pg); } } }

  /* ---------- 5c3 · o detalhamento de uma categoria (CIX:359-428; CJS:285-290, 1540-1734 e 1934-1957; RCQ:147-240) ----------
     Abre ao clicar na categoria sem subcategorias, na subcategoria, em «Sem categoria detalhada» e em «Sem categoria»; a principal com filhas só expande.
     Os lançamentos são os do dre.js (o mesmo nome, descrição, data e selo de rateio), do centro (ou só os sem centro) e com o valor composto do centro:
     os de cada lado somam o valor do nó, com o acréscimo, o desconto e a retenção dentro, como a tabela. As linhas não abrem a conta (CJS:300-301) */
  var DD = null;
  var S_Q = 'display:flex;flex-direction:column;gap:var(--md-sys-space-4);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);min-width:0';
  var S_QR = 'font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)', S_QV = 'font-size:var(--md-sys-typescale-title-medium-size);font-weight:600';
  var S_CORTE = 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
  var S_PILL = 'padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600';
  function txtNo(no) { return no.nome + (no.removida ? ' (removida)' : ''); }
  function pctR(p) { return String(Math.round(p * 10000) / 10000).replace('.', ','); } /* CJS:1868-1872: até 4 casas, sem zeros à direita */
  function ddNo(key) { var R = dados(); if (!R) return null;
    for (var i = 0; i < R.linhas.length; i++) { var c = R.linhas[i], p = 'c|' + c.nome + '|'; if (key.indexOf(p) !== 0) continue; var r = key.slice(p.length);
      for (var j = 0; j < c.cats.length; j++) { var no = c.cats[j]; if (no.k === r && !no.filhas.length) return { c: c, cam: [no] };
        for (var z = 0; z < no.filhas.length; z++) if (no.filhas[z].k === r) return { c: c, cam: [no, no.filhas[z]] }; } }
    return null; }
  function ddF(c) { var F = { de: CC.per.de, ate: CC.per.ate, regime: CC.ap.regime }; if (c.sem) F.semCentro = true; else F.centro = c.nome; return F; }
  /* os sem centro: de cada conta, a parte que nenhum centro leva (a mesma conta da tabela, fSem); a conta rateada é toda de centros */
  function semC(L, F) { var por = [], gr = [];
    L.forEach(function (x) { if (x.rat) return; var g = por.indexOf(x.cs); if (g < 0) { por.push(x.cs); gr.push([]); g = por.length - 1; } gr[g].push(x); });
    var out = []; por.forEach(function (s, g) { var r = X.soma(s, { de: F.de, ate: F.ate, regime: F.regime }), f = fSem(s), v = Math.round(r.v * f * 100) / 100, k = v ? Math.max(1, Math.round(r.n * f)) : 0;
      out.push.apply(out, gr[g].slice().sort(function (a, b) { return X.hash(a.chave) - X.hash(b.chave); }).slice(0, k)); });
    return out; }
  function ddLancs(c, cam) { var F = ddF(c), no = cam[cam.length - 1], p = cam[0], q = cam[1], L = [];
    var vem = function (l, mae, filha) { var it = X.lancs(l, mae, filha, F); if (c.sem) it = semC(it, F); L.push.apply(L, it); };
    if (p.sc) { vem('r', '', ''); vem('d', '', ''); } else vem(p.k.charAt(0), p.nome, q ? (q.sd ? '*' : q.nome) : '');
    ['r', 'd'].forEach(function (sd) { var T = sd === 'r' ? no.r : no.d, its = L.filter(function (x) { return x.sec === sd; }), S = its.reduce(function (a, x) { return a + x.v; }, 0), ac = 0; if (!S) return;
      its.forEach(function (x, i) { var f = T / S; x.v = i === its.length - 1 ? Math.round((T - ac) * 100) / 100 : Math.round(x.v * f * 100) / 100; ac += x.v; if (x.rat) x.rat.orig = Math.round(x.rat.orig * f * 100) / 100; }); });
    L.forEach(function (x) { x.chave += '|cc|' + c.nome; }); /* a conta de exemplo é deste centro: não se confunde com a da DRE (contaDe) */
    return L.filter(function (x) { return x.v; }).sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; }); }
  function ddAbre(key) { var f = ddNo(key); if (!f) return; ddFecha(true);
    DD = { key: key, c: f.c, cam: f.cam, no: f.cam[f.cam.length - 1], pag: 0, L: null, cx: CC.ap.regime === 'caixa', foco: document.activeElement };
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-cc-ddv=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="cc-dd-tt" data-ds="Diálogo" style="width:calc(var(--md-sys-space-24) * 40);max-height:calc(100vh - var(--md-sys-space-32) * 2);overflow:auto"></section></div>');
    ddDesenha(); var x = document.querySelector('[data-cc-ddv] [data-cc-ddx]'); if (x) x.focus();
    DD.t = setTimeout(function () { if (!DD) return;
      if (/[?&]exemplo=lancamentos-falha\b/.test(location.search + location.hash)) { DD.L = []; M.aviso('Não foi possível carregar os lançamentos.'); } /* CJS:1620 */
      else DD.L = ddLancs(DD.c, DD.cam);
      ddDesenha(); }, 350); }
  function ddFecha(sem) { var v = document.querySelector('.ds-dialogo-veu[data-cc-ddv]'); if (v) v.remove(); var d = DD; if (d) clearTimeout(d.t); DD = null;
    if (!sem && d) { var b = document.querySelector('#conteudo button[data-cc-dd="' + CSS.escape(d.key) + '"]') || (d.foco && d.foco.isConnected ? d.foco : null); if (b) b.focus(); } }
  /* CJS:1934-1943: em Caixa, a data do pagamento ou do recebimento conforme os lados do nó, e as duas quando ele tem os dois (ou nenhum) */
  function ddData() { var no = DD.no; if (!DD.cx) return 'Data'; return (no.r !== 0) === (no.d !== 0) ? 'Data de pagamento/\u200brecebimento' : no.r ? 'Data de recebimento' : 'Data de pagamento'; }
  function ddDesenha() { var sec = document.querySelector('[data-cc-ddv] .ds-dialogo'); if (!sec || !DD) return;
    var L = DD.L, no = DD.no, rs = Math.round((no.r - no.d) * 100) / 100, brl = X.brl;
    var q = function (rot, v, c) { return '<div style="' + S_Q + '"><span style="' + S_QR + '">' + rot + '</span><span style="' + S_QV + ';color:' + c + '">' + brl(v) + '</span></div>'; };
    var h = '<h2 class="ds-dialogo-tt" id="cc-dd-tt">' + esc([DD.c.nome].concat(DD.cam.map(txtNo)).join(' / ')) + '</h2>' +
      '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8)"><b>' + esc(DD.c.nome) + '</b>' + (DD.c.tipo ? '<span style="' + S_PILL + '">' + esc(DD.c.tipo) + '</span>' : '') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-12)">' + q('Receitas', no.r, X.VERDE) + q('Despesas', no.d, X.VERM) + q('Resultado', rs, rs > 0 ? X.VERDE : rs < 0 ? X.VERM : X.CINZA) + '</div>';
    var th = function (x, al, ws) { return '<th scope="col" style="' + S_TH + 'text-align:' + (al || 'left') + (ws ? ';white-space:normal' : '') + '">' + x + '</th>'; };
    h += '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:20%"><col><col style="width:17%"><col style="width:' + (DD.cx ? '18%' : '13%') + '"><col style="width:15%"></colgroup><thead><tr>' +
      th('Nome') + th('Descrição') + th('Categoria') + th(ddData(), 0, 1) + th('Valor', 'right') + '</tr></thead><tbody>';
    if (!L) h += '<tr><td colspan="5" role="status" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Carregando lançamentos...</td></tr>';
    else if (!L.length) h += '<tr><td colspan="5" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Nenhum registro encontrado</td></tr>';
    else L.slice(DD.pag * 7, DD.pag * 7 + 7).forEach(function (x) {
      var nome = x.nome === '—' && !x.tipo ? VAZIO : '<span data-cc-corte="" style="' + S_CORTE + '">' + esc(x.nome) + '</span>' + (x.tipo ? '<small style="' + X.S_PEQ + '">' + x.tipo + '</small>' : '');
      var rat = x.rat ? '<span style="display:inline-block;margin-top:var(--md-sys-space-4);max-width:100%;' + S_PILL + '">Rateio · ' + pctR(x.rat.pct) + '% de ' + brl(x.rat.orig) + '</span>' : ''; /* CJS:1640-1655: sem o nome do centro (o detalhamento já é de um) */
      var cat = x.cat ? x.cat + (x.rem ? ' (removida)' : '') : 'Sem categoria'; /* CJS:1918-1921 */
      h += '<tr><td style="' + S_CEL + '">' + nome + '</td><td style="' + S_CEL + '"><span data-cc-corte="" style="' + S_CORTE + '">' + esc(x.desc) + '</span>' + rat + '</td>' +
        '<td style="' + S_CEL + '"><span data-cc-corte="" style="' + S_CORTE + '">' + esc(cat) + '</span></td><td style="' + S_CEL + 'white-space:nowrap">' + br(x.data) + '</td>' +
        '<td style="' + S_CEL + 'text-align:right;white-space:nowrap;color:' + (x.sec === 'r' ? X.VERDE : X.VERM) + '">' + brl(x.v) + '</td></tr>'; });
    h += '</tbody></table></div>';
    if (L) { var np = Math.max(1, Math.ceil(L.length / 7)), a = L.length ? DD.pag * 7 + 1 : 0, b = Math.min(L.length, DD.pag * 7 + 7), /* CJS:1695-1705: «registros», 7 por página */
        pb = function (k, rot, off) { return '<button type="button" class="cr-b0" data-cc-pg="' + k + '"' + (off ? ' disabled aria-disabled="true" style="cursor:default;opacity:var(--md-sys-state-disabled-content-opacity)"' : '') + '>' + rot + '</button>'; };
      h += '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8)"><span role="status" style="' + S_QR + '">Mostrando ' + a + ' até ' + b + ' de ' + L.length + ' registros</span><span style="display:inline-flex;gap:var(--md-sys-space-4)">' +
        pb('primeiro', 'Primeiro', !DD.pag) + pb('anterior', 'Anterior', !DD.pag) + pb('proximo', 'Próximo', DD.pag >= np - 1) + pb('ultimo', 'Último', DD.pag >= np - 1) + '</span></div>'; }
    /* CIX:417-425 e CJS:1571-1575: um botão por lado com valor no nó (o protótipo tem um usuário só, que vê as duas listas) */
    h += '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-cc-ddx="">Fechar</button>' + (no.r !== 0 ? '<button type="button" class="cr-b1" data-cc-todas="r">Ver todas em Contas a Receber</button>' : '') + (no.d !== 0 ? '<button type="button" class="cr-b1" data-cc-todas="d">Ver todas em Contas a Pagar</button>' : '') + '</footer>';
    var foco = document.activeElement, fk = foco && sec.contains(foco) ? (foco.getAttribute('data-cc-pg') ? '[data-cc-pg="' + foco.getAttribute('data-cc-pg') + '"]' : foco.hasAttribute('data-cc-ddx') ? '[data-cc-ddx]' : '') : '';
    sec.innerHTML = h; [].forEach.call(sec.querySelectorAll('[data-cc-corte]'), function (c) { if (c.scrollWidth > c.clientWidth) c.title = c.textContent; }); /* CJS:1718-1734: o texto completo só no que foi cortado */
    if (fk) { var f2 = sec.querySelector(fk); if (f2 && !f2.disabled) f2.focus(); else { var dx = sec.querySelector('[data-cc-ddx]'); if (dx) dx.focus(); } } }
  function ddPag(k) { if (!DD || !DD.L) return; var np = Math.ceil(DD.L.length / 7); DD.pag = k === 'primeiro' ? 0 : k === 'anterior' ? Math.max(0, DD.pag - 1) : k === 'proximo' ? Math.min(np - 1, DD.pag + 1) : np - 1; ddDesenha(); }
  /* «Ver todas» (CJS:1945-1957: período, tipo de data, centro ou «sem centro» e as categorias do nó): no protótipo, Contas a receber ou a pagar (o Fluxo de caixa do 2.0)
     só com as contas do nó, pelo recorte do núcleo (?so=), com o filtro «Do relatório de Centros de custo: <centro> / <categoria> · <período>» e o × que o tira */
  function ddTodas(sd) { if (!DD) return; var F = ddF(DD.c), ks = [];
    ddLancs(DD.c, DD.cam).forEach(function (x) { if (x.sec !== sd) return; var c = X.contaDe(x, F); if (c && ks.indexOf('conta:' + c.id) < 0) ks.push('conta:' + c.id); });
    var rot = [DD.c.nome].concat(DD.cam.map(txtNo)).join(' / ') + ' · ' + X.resumo({ de: CC.per.de, ate: CC.per.ate });
    ddFecha(true); location.hash = '#fluxo-de-caixa?ind=' + (sd === 'r' ? 'a-receber' : 'a-pagar') + '&so=' + encodeURIComponent(ks.join(',')) + '&rot=' + encodeURIComponent(rot) + '&de=relatorio-centros'; }
  function ddEv(e, t) { var b;
    if (e.type === 'keydown') { if (e.key === 'Escape') { para(e); ddFecha(); } return; }
    if (e.type !== 'click') return;
    if (!t.closest('.ds-dialogo') || t.closest('[data-cc-ddx]')) { para(e); ddFecha(); return; }
    if ((b = t.closest('[data-cc-pg]'))) { para(e); ddPag(b.getAttribute('data-cc-pg')); return; }
    if ((b = t.closest('[data-cc-todas]'))) { para(e); ddTodas(b.getAttribute('data-cc-todas')); return; }
    e.stopImmediatePropagation(); }
  window.addEventListener('hashchange', function () { if (DD && !/^#relatorio-centros/.test(location.hash)) ddFecha(true); });

  /* ---------- 5c3 · exportar (CJS:1741-1798; ParametrosRelatorioCentroCusto.cs:62-68) ----------
     «Exportar em Excel» e «Exportar em PDF», no «Mais opções» do Topo de relatório (na produção, dois botões no alto da página). O arquivo leva o que está
     aplicado; o nome é o da produção: Relatorio-Centro-Custo-<Competencia ou Caixa>-aaaammdd-aaaammdd.xlsx (ou .pdf). «Gerando Excel...» (ou PDF), sem
     disparar duas vezes; ao terminar, o padrão do protótipo (05j): o arquivo fica no sino, em Download. ?exemplo=exportar-falha dá a mensagem da produção.
     O PDF corta a tabela nos 60 centros de menor resultado, com a nota dentro do arquivo (GeradorCentroCustoPdf.cs:22 e :193-198) */
  var EXP = 0;
  function exporta(rot) { var tp = /PDF$/.test(rot) ? 'PDF' : 'Excel';
    if (EXP) return;
    if (!CC.per) { M.aviso('Aplique os filtros antes de exportar.'); return; }
    EXP = 1; var d8 = function (x) { return x.replace(/-/g, ''); }, nome = 'Relatorio-Centro-Custo-' + (CC.ap.regime === 'caixa' ? 'Caixa' : 'Competencia') + '-' + d8(CC.per.de) + '-' + d8(CC.per.ate) + (tp === 'PDF' ? '.pdf' : '.xlsx');
    M.aviso('Gerando ' + tp + '...');
    setTimeout(function () { EXP = 0;
      if (/[?&]exemplo=exportar-falha\b/.test(location.search + location.hash)) M.aviso('Não foi possível gerar o ' + tp + '. Tente novamente.');
      else M.aviso('Arquivo ' + nome + ' gerado. Ele fica no sino, em Download.'); }, 1200); }
  if (M.relEstadoMenu && !M.relEstadoMenu.centros) { var rem0 = M.relEstadoMenu; M.relEstadoMenu = function (id, rot) { if (id === ID && /^Exportar em (Excel|PDF)$/.test(rot)) { exporta(rot); return true; } return rem0.apply(this, arguments); }; M.relEstadoMenu.dre = rem0.dre; M.relEstadoMenu.centros = 1; }

  M.perLim = M.perLim || {}; M.perLim[ID] = function () { return { min: limite(), max: hoje() }; }; /* o calendário desliga os dias fora dos 24 meses e o futuro (CJS:69-125) */
  M.centros = { pinta: pinta, ev: ev };
  pinta();
})();
