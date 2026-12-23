/* ===== dre (sob demanda) ===== LOTE 5 da conferência de tela (10/12/2026; D-105, D-106; lacunas-centros-dre.md; regras em relatorio-dre-gerencial.feature).
   Carregado pelo 08h2 quando a DRE gerencial ou o relatório de Centros de custo abre. A página continua a foto da v142 (14-relatorios.js, de outra área: só
   leitura); este arquivo refaz o que muda com o dado. Produção, Auvo_Suite origin/master: DIX = Areas/Sistema/Views/DreGerencial/Index.cshtml;
   DJS = Scripts/Pages/dre-gerencial/dreGerencial.js.
   Entrega 5a, a DRE principal:
   - período: o mesmo componente Período dos relatórios, com Mês, Trimestre e Ano no lugar de Dia, Semana e Mês (os atalhos «Este mês», «Mês anterior»,
     «Este trimestre» e «Este ano», DJS:32-37), e o intervalo livre no calendário (o «Personalizado»). Abre em «Este mês». O personalizado vai até 24 meses
     para trás, sem data futura e com no máximo 366 dias («O período solicitado excede o limite de dias permitido.»);
   - Filtros (Regime, Conta bancária, Centro de custo, Comparativo): valem só no «Aplicar»; «Limpar» volta ao padrão e refaz na hora (DIX:77-170);
   - «Totais do período» com «Entenda os indicadores» e o subtítulo do escopo (DIX:258-300; DJS:276-318) e os cinco cartões com as dicas (DIX:300-360);
   - a faixa dos avisos de categoria sem classificação e de contas sem categoria (DIX:27-50);
   - a tabela: receitas, linhas automáticas, despesas nos quatro blocos por comportamento, com subtotal só no bloco de mais de uma linha, TOTAL, margem de
     contribuição, resultado e ponto de equilíbrio (DJS:36-72, 225-250, 500-600); abrir e fechar as categorias; «Localizar categoria…» na busca da barra;
   - os estados carregando, vazio e erro (DIX:560-575).
   Entrega 5b1: «Comparar períodos» (Período 2 e Período 3 no painel, colunas por período com a variação, cartões com «vs <período>»; DJS:142-200, 402-760,
   950-990, 2049-2160; DIX:178-235) e «Previsto vs Realizado» (Previsto, Realizado e Diferença no regime escolhido; DJS:756-950, 990-1030).
   DADO DE EXEMPLO (fictício): os valores por categoria e mês saem das sementes abaixo; as categorias, o comportamento e os centros são os dos cadastros do
   protótipo (MOTOR_EXT.finCad, 08d). Só tela: ao recarregar, volta o exemplo */
(function () {
  var M = window.MOTOR_EXT, A = M && M.nfatApi, P = M && M.dreApi; if (!A || !P || M.dre) return;
  var esc = A.esc, ID = 'relatorio-dre';
  var TX = function (x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); };
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* ---------- o dado de exemplo ----------
     cada semente: lado (r receita, d despesa), principal (null = sem categoria), filha (null = direto na principal), valor de setembro/2026 em competência,
     lançamentos no mês, de quem é a conta no centro de custo (CEN) e na conta bancária (CTA), rec = recorrente (o mesmo valor todo mês, já lançado no futuro),
     ate = último mês com lançamento (a categoria que saiu do cadastro), meses = só nesses meses */
  /* hk: a chave das contas do exemplo. A categoria se chamava «Receitas de serviços» até a correção da D-153 (22/12), que deixou só «Receita de serviços»; a chave antiga
     fica só aqui, para os valores e os lançamentos do exemplo não mudarem com o nome */
  var H_RS = 'Receitas de serviços';
  var SEM = [
    { l: 'r', p: 'Receita de serviços', hk: H_RS, f: 'Manutenção preventiva', v: 14200, n: 9, c: 'rec' },
    { l: 'r', p: 'Receita de serviços', hk: H_RS, f: 'Contrato de manutenção', v: 9800, n: 6, c: 'rec', rec: 1 },
    { l: 'r', p: 'Receita de serviços', hk: H_RS, f: null, v: 1769, n: 2, c: 'rec' },
    { l: 'r', p: 'Venda de peças', f: null, v: 7531, n: 5, c: 'rec' },
    { l: 'r', p: 'Contratos', f: null, v: 6200, n: 4, c: 'rec', rec: 1 },
    { l: 'r', p: 'Serviços', f: null, v: 4600, n: 3, c: 'rec' },
    { l: 'r', p: null, f: null, v: 320, n: 1, c: 'sem', meses: ['2026-03', '2026-07', '2026-10', '2025-10', '2025-11'] },
    { l: 'd', p: 'Despesas de campo', f: 'Deslocamento', v: 3213, n: 12, c: 'campo' },
    { l: 'd', p: 'Despesas de campo', f: 'Alimentação da equipe', v: 1420, n: 8, c: 'campo' },
    { l: 'd', p: 'Peças e insumos', f: 'Peças', v: 8900, n: 10, c: 'campo' },
    { l: 'd', p: 'Peças e insumos', f: 'Gás refrigerante', v: 2345, n: 4, c: 'campo' },
    { l: 'd', p: 'Despesa da equipe', f: null, v: 1887, n: 3, c: 'equipe' },
    { l: 'd', p: 'Aluguel', f: null, v: 4200, n: 1, c: 'rateio', cta: 'um', rec: 1 },
    { l: 'd', p: 'Telefonia', f: null, v: 1100, n: 2, c: 'adm', cta: 'um', rec: 1 },
    { l: 'd', p: 'Terceiros', f: null, v: 6055, n: 3, c: 'campo' },
    { l: 'd', p: 'Manutenção de veículos', f: null, v: 640, n: 1, c: 'campo', comp: 1, ate: '2026-09' }, /* saiu do cadastro: fica na DRE com o selo «removida» */
    { l: 'd', p: null, f: null, v: 400, n: 2, c: 'sem' }
  ];
  /* linhas automáticas (DJS:56-65; regra «Linhas automáticas de juros, multas, descontos e impostos retidos»): saem das baixas, sem categoria no cadastro; b = bloco fixo */
  var AUTO = [
    { k: 'jr', nome: 'Juros e Multas Recebidos', l: 'r', v: 150, n: 3, c: 'rec', dica: 'Consolida os valores de acréscimos, juros e multas cobrados por atraso, informados na conta ou no recebimento. O clique sobre o valor abre a visualização detalhada, exibindo apenas o encargo isolado do saldo principal do lançamento original.' },
    { k: 'do', nome: 'Descontos obtidos', l: 'r', v: 120, n: 2, c: 'campo', dica: 'Consolida os descontos recebidos dos fornecedores informados na conta ou no pagamento de contas a pagar. O valor principal da conta continua na sua categoria de despesa, e o desconto aparece aqui como receita. O clique sobre o valor abre a visualização detalhada, exibindo apenas o desconto de cada conta paga.' },
    { k: 'tb', nome: 'Tarifas Bancárias', l: 'd', b: 2, v: 200, n: 14, c: 'adm', dica: 'Consolida as taxas operacionais deduzidas por meios de pagamento (boletos, cartões e Pix) sobre as transações recebidas. O clique sobre o valor abre a visualização detalhada, discriminando o custo da tarifa por transação.' },
    { k: 'dc', nome: 'Descontos concedidos', l: 'd', b: 2, v: 310, n: 4, c: 'rec', dica: 'Consolida os descontos dados aos clientes informados na conta ou no recebimento de contas a receber. O valor principal da conta continua na sua categoria de receita, e o desconto aparece aqui como despesa. O clique sobre o valor abre a visualização detalhada, exibindo apenas o desconto de cada conta recebida.' },
    { k: 'ir', nome: 'Impostos retidos', l: 'd', b: 2, v: 540, n: 3, c: 'rec', dica: 'Consolida os impostos retidos na nota, como o ISS retido, gravados na conta a receber. A receita continua pelo valor cheio da nota na sua categoria, e o valor retido aparece aqui como despesa. O clique sobre o valor abre a visualização detalhada, exibindo o valor retido de cada recebimento.' },
    { k: 'jp', nome: 'Juros e Multas Pagos', l: 'd', b: 3, v: 95, n: 2, c: 'adm', dica: 'Consolida os valores de encargos, juros e multas pagos em decorrência de liquidações em atraso no Contas a Pagar, informados na conta ou no pagamento. O clique sobre o valor abre a visualização detalhada para conferência dos encargos isolados, de forma independente das categorias operacionais principais.' }
  ];
  /* a parte de cada centro (pelo nome do cadastro); o que sobra é «sem centro de custo». O aluguel é rateado */
  var CEN = { rec: { 'Equipe Norte': 0.48, 'Equipe Sul': 0.40 }, campo: { 'Equipe Norte': 0.52, 'Equipe Sul': 0.43 }, equipe: { 'Comercial': 0.70, 'Equipe Norte': 0.15, 'Equipe Sul': 0.15 },
    rateio: { 'Administrativo': 0.5, 'Comercial': 0.5 }, adm: { 'Administrativo': 1 }, sem: {} };
  var CTA = { def: { 'Banco do Brasil · 12345-6': 0.62, 'Conta digital': 0.28, 'Caixa interno': 0.10 }, um: { 'Banco do Brasil · 12345-6': 1 } };
  var SAZ = [0.78, 0.80, 0.86, 0.90, 0.93, 0.95, 0.97, 0.99, 1, 1.03, 0.99, 1.02], ANO = { 2024: 0.80, 2025: 0.86, 2026: 1 }, INICIO = '2024-10';
  var COMP = { 1: 'Custo Direto', 2: 'Custo Variável', 3: 'Custo Fixo', 0: 'Não classificada' };
  var COMP_DICA = { 1: 'Gastos diretamente atrelados à execução operacional de serviços ou Ordens de Serviço, como peças aplicadas, combustível de campo e mão de obra direta.',
    2: 'Despesas que oscilam em proporção direta ao volume faturado, como comissões de vendas, impostos incidentes sobre a nota e tarifas de intermediação financeira.',
    3: 'Custos de manutenção da estrutura organizacional que não variam em função do volume de vendas, como aluguel de sede, softwares de gestão, internet e pessoal administrativo.',
    0: 'Lançamentos sem comportamento operacional definido (Direto, Variável ou Fixo). A classificação é feita no cadastro de Categorias; no Ponto de Equilíbrio, esses valores contam como despesas fixas.' };

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function ym(y, m) { return y + '-' + String(m).padStart(2, '0'); }
  function dim(y, m) { return new Date(y, m, 0).getDate(); }
  function iso(y, m, d) { return ym(y, m) + '-' + String(d).padStart(2, '0'); }
  function hoje() { return P.hoje(); }
  /* valor de uma semente num mês, em competência; cheio = o mês inteiro (o caixa do mês corrente usa a estimativa cheia) */
  function compMes(s, y, m, cheio) { var k = ym(y, m), hj = hoje().slice(0, 7); if (k < INICIO) return 0; if (s.ate && k > s.ate) return 0; if (s.meses && s.meses.indexOf(k) < 0) return 0;
    var auto = !!s.k; if (k > hj) return s.rec && !auto ? base(s, y, m) : 0;
    if (k === hj && !cheio) return s.rec && !auto ? base(s, y, m) : base(s, y, m) * (auto ? 0.3 : 0.45);
    return base(s, y, m); }
  function base(s, y, m) { var r = s.rec ? 1 : SAZ[m - 1] * (0.92 + (hash((s.hk || s.p || s.k || 'sem') + (s.f || '') + s.l + y + m) % 1000) / 1000 * 0.16); return s.v * (ANO[y] || 1) * r; }
  /* em caixa, o que se baixou no mês: a maior parte da competência do mês e o resto da do mês anterior; o mês corrente só até hoje; o futuro não tem baixa */
  function caixaMes(s, y, m) { var k = ym(y, m), hj = hoje(); if (k > hj.slice(0, 7)) return 0; var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
    var v = 0.85 * compMes(s, y, m, true) + 0.15 * compMes(s, py, pm, true); if (k === hj.slice(0, 7)) v *= (+hj.slice(8, 10)) / dim(y, m); return v; }
  /* Previsto vs Realizado (regra «Previsto vs Realizado: o que é cada lado»): em Competência, o Previsto é o valor das contas com competência no período e o
     Realizado são as baixas delas; em Caixa, o Previsto é o valor das contas com vencimento no período e o Realizado são as baixas com data no período (o caixa
     acima). No Previsto, os encargos saem da própria conta: o desconto e o acréscimo informados nela (metade, no exemplo) e o imposto retido da conta a receber já
     quitada, até o que não foi recebido (auvo.internal, LancamentosRelatorioQueries.cs:731-736 e 766-771; ExportacaoDreGerencialQueries.cs:210-211): no exemplo, o mesmo do Realizado em Competência. A tarifa bancária, nunca */
  var AUTO_PREV = { jr: 0.5, jp: 0.5, do: 0.5, dc: 0.5, tb: 0, ir: 1 };
  function fr(s, y, m, a, b) { return a + (hash('real' + (s.hk || s.p || s.k || 'sem') + (s.f || '') + s.l + y + m) % 1000) / 1000 * (b - a); }
  function prevMes(s, y, m, reg) { var f = s.k ? (AUTO_PREV[s.k] || 0) : 1; if (!f) return 0;
    if (s.k === 'ir') { if (reg !== 'caixa') return realMes(s, y, m); var qy = m === 1 ? y - 1 : y, qm = m === 1 ? 12 : m - 1; return 0.7 * realMes(s, y, m) + 0.3 * realMes(s, qy, qm); } /* em Caixa, pelo vencimento: 70% do retido já quitado do mês e 30% do anterior (o retido só existe na conta quitada, por isso a base é a do Realizado, não a compMes das outras linhas) */
    if (reg === 'caixa') { var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1; return f * (0.7 * compMes(s, y, m, true) + 0.3 * compMes(s, py, pm, true)); }
    return f * compMes(s, y, m); }
  function realMes(s, y, m, reg) { if (reg === 'caixa') return caixaMes(s, y, m); var k = ym(y, m), hj = hoje(); if (k > hj.slice(0, 7)) return 0; var v = compMes(s, y, m);
    if (s.k) return k === hj.slice(0, 7) ? v * 0.5 : v;
    if (k === hj.slice(0, 7)) return v * (+hj.slice(8, 10)) / dim(y, m);
    return v * (s.l === 'r' ? fr(s, y, m, 0.86, 1) : fr(s, y, m, 0.92, 1)); }
  /* os meses do intervalo, com a fração de cada um (dias do intervalo no mês ÷ dias do mês) */
  function fatias(de, ate) { var L = [], y = +de.slice(0, 4), m = +de.slice(5, 7);
    while (ym(y, m) <= ate.slice(0, 7)) { var d0 = iso(y, m, 1), d1 = iso(y, m, dim(y, m)), a = de > d0 ? de : d0, b = ate < d1 ? ate : d1;
      var f = (Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5) + 1) / dim(y, m); if (f > 0) L.push({ y: y, m: m, f: f }); m++; if (m > 12) { m = 1; y++; } }
    return L; }
  function parteCentro(s, centro) { var mp = CEN[s.c] || {}; return centro ? (mp[centro] || 0) : 1; }
  function semCentro(s) { var mp = CEN[s.c] || {}, t = 0; (cad().todos || cad().centros).forEach(function (c) { t += mp[c.nome] || 0; }); return Math.max(0, 1 - t); }
  function parteConta(s, conta) { return conta ? ((CTA[s.cta || 'def'] || {})[conta] || 0) : 1; }
  /* uma semente no período e nos filtros: { v, n } */
  function mesV(s, y, m, F) { return F.lado === 'prev' ? prevMes(s, y, m, F.regime) : F.lado === 'real' ? realMes(s, y, m, F.regime) : F.regime === 'caixa' ? caixaMes(s, y, m) : compMes(s, y, m); }
  function nf(s, F) { return (s.c === 'rateio' ? (parteCentro(s, F.centro) ? 1 : 0) : parteCentro(s, F.centro)) * parteConta(s, F.conta); } /* quantas contas entram: a rateada entra inteira em cada centro dela */
  function soma(s, F) { var v = 0, n = 0, fc = parteCentro(s, F.centro) * parteConta(s, F.conta);
    if (!fc) return { v: 0, n: 0 };
    fatias(F.de, F.ate).forEach(function (x) { var mv = mesV(s, x.y, x.m, F); if (!mv) return; v += mv * x.f; n += s.n * x.f; });
    v = Math.round(v * fc * 100) / 100; return { v: v, n: v ? Math.max(1, Math.round(n * nf(s, F))) : 0 }; }

  /* ---------- os cadastros (08d) ---------- */
  function cad() { return M.finCad ? M.finCad() : { cats: [], centros: [] }; }
  /* a apuração: linhas da tabela, totais e avisos */
  function apura(F) {
    var C = cad(), cats = C.cats, princ = function (nome, tipo) { return cats.filter(function (c) { return c.nivel === 0 && c.tipo === tipo && c.nome === nome; })[0]; };
    var temFilha = function (nome, tipo) { return cats.some(function (c) { return c.tipo === tipo && c.nivel > 0 && c.raiz === nome; }); };
    var existeFilha = function (raiz, nome, tipo) { return cats.some(function (c) { return c.tipo === tipo && c.nivel > 0 && c.raiz === raiz && c.nome === nome; }); };
    var R = { r: [], d: [], semR: 0, semD: 0, naoClass: 0, semCentro: 0 }, maes = {};
    SEM.forEach(function (s) { var x = soma(s, F); if (F.centro) R.semCentro += soma(s, { de: F.de, ate: F.ate, regime: F.regime, conta: F.conta, lado: F.lado }).v * semCentro(s);
      if (!x.v) return; var tipo = s.l === 'r' ? 'receita' : 'despesa';
      if (!s.p) { (s.l === 'r' ? R.r : R.d).push({ nome: 'Sem categoria', v: x.v, sem: 1, comp: 0, filhas: [] }); if (s.l === 'r') R.semR += x.n; else R.semD += x.n; return; }
      var k = s.l + '|' + s.p, cp = princ(s.p, tipo), mae = maes[k];
      if (!mae) { mae = maes[k] = { nome: s.p, v: 0, filhas: [], removida: !cp, comp: s.l === 'd' ? (cp ? (cp.comp || 0) : (s.comp || 0)) : null, ord: cp ? cats.indexOf(cp) : 999 }; (s.l === 'r' ? R.r : R.d).push(mae); }
      mae.v += x.v;
      if (s.f) mae.filhas.push({ nome: s.f, v: x.v, removida: !!cp && !existeFilha(s.p, s.f, tipo) });
      else if (cp && temFilha(s.p, tipo)) mae.filhas.push({ nome: 'Sem categoria detalhada', v: x.v, detalhe: 1 });
      else mae.direto = (mae.direto || 0) + x.v; });
    AUTO.forEach(function (s) { var x = soma(s, F); if (F.centro) R.semCentro += soma(s, { de: F.de, ate: F.ate, regime: F.regime, conta: F.conta, lado: F.lado }).v * semCentro(s);
      if (!x.v) return; (s.l === 'r' ? R.r : R.d).push({ nome: s.nome, v: x.v, auto: s, comp: s.l === 'd' ? s.b : null, filhas: [] }); });
    [R.r, R.d].forEach(function (L) { L.forEach(function (x) { x.v = Math.round(x.v * 100) / 100; if (x.filhas.length && x.direto) { x.filhas.push({ nome: 'Sem categoria detalhada', v: x.direto, detalhe: 1 }); } });
      L.sort(function (a, b) { var g = function (x) { return x.sem ? 3 : x.auto ? 2 : 1; }; return g(a) - g(b) || (a.ord || 0) - (b.ord || 0); }); });
    R.naoClass = R.d.filter(function (x) { return !x.sem && !x.auto && !x.removida && x.comp === 0; }).length;
    R.totR = R.r.reduce(function (a, x) { return a + x.v; }, 0); R.totD = R.d.reduce(function (a, x) { return a + x.v; }, 0);
    R.sub = { 0: 0, 1: 0, 2: 0, 3: 0 }; R.d.forEach(function (x) { R.sub[x.comp || 0] += x.v; });
    R.res = R.totR - R.totD; R.mc = R.totR - R.sub[1] - R.sub[2];
    R.pe = R.totR > 0 && R.mc / R.totR > 0 ? Math.round((R.sub[3] + R.sub[0]) / (R.mc / R.totR) * 100) / 100 : null;
    R.semCentro = Math.round(R.semCentro * 100) / 100; return R; }

  /* ---------- formato (DJS:113-140) ---------- */
  function num(v) { var n = Math.round(v * 100) / 100; return (n < 0 ? '-' : '') + Math.abs(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function brl(v) { if (v == null) return '—'; var s = num(v); return s.charAt(0) === '-' ? '-R$ ' + s.slice(1) : 'R$ ' + s; }
  function pct(v) { return v == null ? '—' : num(v) + '%'; }
  function br(d) { return d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4); }

  /* ---------- o estado ---------- */
  var PADRAO = { regime: 'competencia', conta: '', centro: '', comp: 'off', p2: 'anterior', p2de: '', p3: '', p3de: '' };
  var DRE = { per: null, modo: 'mes', ap: copia(PADRAO), ras: copia(PADRAO), ab: {}, q: '', bi: -1, carrega: false };
  function copia(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function uni(tp, ref) { var y = +ref.slice(0, 4), m = +ref.slice(5, 7);
    if (tp === 'tri') { var q = Math.floor((m - 1) / 3) * 3; return { de: iso(y, q + 1, 1), ate: iso(y, q + 3, dim(y, q + 3)) }; }
    if (tp === 'ano') return { de: iso(y, 1, 1), ate: iso(y, 12, 31) };
    return { de: iso(y, m, 1), ate: iso(y, m, dim(y, m)) }; }
  /* o limite de trás: 24 meses antes de hoje (DIX: o calendário do personalizado) */
  function limite() { var h = hoje(); return (+h.slice(0, 4) - 2) + h.slice(4); }
  function poe(tp, ref) { var r = uni(tp, ref); DRE.per = r; DRE.modo = tp; P.per(ID, { de: r.de, ate: r.ate, tipo: tp === 'mes' ? 'mes' : null }); }
  function vizinho(n) { var tp = DRE.modo === 'pers' ? 'mes' : DRE.modo, k = tp === 'mes' ? 1 : tp === 'tri' ? 3 : 12, d = new Date(+DRE.per.de.slice(0, 4), +DRE.per.de.slice(5, 7) - 1 + n * k, 1);
    return uni(tp, iso(d.getFullYear(), d.getMonth() + 1, 1)); }
  function podeIr(n) { var r = vizinho(n); return n < 0 ? r.de >= limite() : r.de <= hoje(); }
  /* o nome do período: o atalho da produção quando é um deles; senão, as datas (DJS:300-311) */
  function atalho() { var r = DRE.per, h = hoje(), um = uni('mes', h), mAnt = new Date(+h.slice(0, 4), +h.slice(5, 7) - 2, 1), ant = uni('mes', iso(mAnt.getFullYear(), mAnt.getMonth() + 1, 1));
    if (DRE.modo === 'mes' && r.de === um.de) return 'Este mês'; if (DRE.modo === 'mes' && r.de === ant.de) return 'Mês anterior';
    if (DRE.modo === 'tri' && r.de === uni('tri', h).de) return 'Este trimestre'; if (DRE.modo === 'ano' && r.de === uni('ano', h).de) return 'Este ano';
    return br(r.de) + ' a ' + br(r.ate); }
  function rotulo() { var r = DRE.per, y = r.de.slice(0, 4);
    if (DRE.modo === 'mes') return MESES[+r.de.slice(5, 7) - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' de ' + y;
    if (DRE.modo === 'tri') return (Math.floor((+r.de.slice(5, 7) - 1) / 3) + 1) + 'º trimestre de ' + y;
    if (DRE.modo === 'ano') return 'Ano de ' + y; return br(r.de) + ' a ' + br(r.ate); }
  function filtro() { return { de: DRE.per.de, ate: DRE.per.ate, regime: DRE.ap.regime, conta: DRE.ap.conta, centro: DRE.ap.centro }; }
  function nomeCentro(c) { return c.nome + (c.cod ? ' (' + c.cod + ')' : ''); }

  /* ---------- o período (componente Período dos relatórios) ---------- */
  function sincroniza() {
    var r = P.per(ID);
    if (!DRE.per) { poe('mes', hoje()); return; } /* abre em «Este mês» (DJS:32; regra «Filtros da DRE») */
    if (r && r.de === DRE.per.de && r.ate === DRE.per.ate) return;
    if (!r) { poe(DRE.modo === 'pers' ? 'mes' : DRE.modo, hoje()); return; } /* «Limpar período» do calendário: volta a «Este mês» */
    /* o intervalo escolhido no calendário (o «Personalizado»): os dias depois de hoje e os de antes de 24 meses já vêm desligados no calendário (MOTOR_EXT.perLim, abaixo;
       dreGerencial.js:2668-2681); acima de 366 dias, a recusa do servidor da produção (FiltroDreGerencialValidator.cs:59-60) */
    var dias = Math.round((new Date(r.ate + 'T12:00') - new Date(r.de + 'T12:00')) / 864e5) + 1, er = '';
    if (dias > 366) er = 'O período solicitado excede o limite de dias permitido.';
    if (er) { P.per(ID, { de: DRE.per.de, ate: DRE.per.ate, tipo: DRE.modo === 'mes' ? 'mes' : null }); M.aviso(er); return; }
    DRE.per = { de: r.de, ate: r.ate }; DRE.modo = r.tipo === 'mes' ? 'mes' : 'pers'; carregar(); }
  function periodo(pg) {
    var el = pg.querySelector('[data-rel-per]'); if (!el) return; var bs = el.querySelectorAll('[data-agm-m]'), rot = el.querySelector('.agm-per-rot'), hj = el.querySelector('[data-agm-hoje]'), h = hoje();
    var nomes = ['Mês', 'Trimestre', 'Ano'], tps = ['mes', 'tri', 'ano'];
    [].forEach.call(bs, function (b, i) { if (i > 2) return; if (TX(b) !== nomes[i]) b.textContent = nomes[i]; b.setAttribute('data-dre-m', tps[i]); var on = DRE.modo === tps[i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    if (rot && TX(rot) !== rotulo()) { rot.textContent = rotulo(); rot.setAttribute('aria-label', 'Período: ' + rotulo() + '. Escolher o período no calendário'); rot.title = 'Período: ' + rotulo() + '. Escolher o período no calendário'; }
    if (hj) { var on = h >= DRE.per.de && h <= DRE.per.ate; hj.setAttribute('aria-pressed', String(on)); hj.classList.toggle('on', on); }
    [].forEach.call(el.querySelectorAll('[data-agm-nav]'), function (b) { var n = +b.getAttribute('data-agm-nav') < 0 ? -1 : 1, ok = podeIr(n); b.disabled = !ok; b.setAttribute('aria-disabled', String(!ok)); }); }

  /* ---------- o desenho ---------- */
  var S_CEL = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);border-bottom:1px solid var(--borda-linha);';
  var S_SEC = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-small-size);letter-spacing:.02em;background:var(--fundo-sutil);';
  var S_TOT = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);font-weight:600;border-top:1px solid var(--borda-sutil);border-bottom:1px solid var(--borda-linha);';
  var S_FIM = 'padding:var(--md-sys-space-12);font-size:var(--md-sys-typescale-body-medium-size);background:var(--fundo-sutil);';
  var S_PEQ = 'display:block;font-size:var(--md-sys-typescale-label-small-size);font-weight:400;color:var(--texto-secundario)';
  function tri(t, x, r) { return A.tri({ titulo: t, texto: x }, r || t); }
  function linha(x, lado, totR, k) {
    var nome = esc(x.nome) + (x.removida ? ' <span data-dre-selo="" style="margin-left:var(--md-sys-space-4);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">removida</span>' : '');
    var ab = !!DRE.ab[k], tem = x.filhas.length > 0, p = totR > 0 && x.v > 0 ? pct(x.v / totR * 100) : (totR === 0 ? '—' : '');
    var cel0 = tem ? '<button type="button" data-dre-ab="' + esc(k) + '" aria-expanded="' + ab + '" style="cursor:pointer;font-family:inherit;background:none;border:0;padding:0;text-align:left;color:var(--texto-principal);font-weight:500;font-size:inherit;display:inline-flex;gap:var(--md-sys-space-4);align-items:center"><span aria-hidden="true" data-dre-seta="" style="display:inline-block;width:var(--md-sys-space-12)">' + (ab ? '▾' : '▸') + '</span>' + nome + '</button>'
      : '<span style="display:inline-block;width:var(--md-sys-space-16)"></span>' + (x.auto ? '<i>' + nome + '</i>' + tri(x.nome, x.auto.dica) : nome);
    var h = '<tr data-dre-l="" data-dre-nome="' + esc(x.nome) + '"' + (tem ? ' data-dre-mae="' + esc(k) + '" style="cursor:pointer"' : '') + '><td style="' + S_CEL + 'text-align:left">' + cel0 + '</td><td style="' + S_CEL + 'text-align:right">' + (tem ? brl(x.v) : vbt(brl(x.v), lado, x.sem ? '' : x.nome, '', 0)) + '</td><td style="' + S_CEL + 'text-align:right">' + p + '</td></tr>';
    x.filhas.forEach(function (f) { var pf = totR > 0 && f.v > 0 ? pct(f.v / totR * 100) : (totR === 0 ? '—' : '');
      var nf = esc(f.nome) + (f.removida ? ' <span data-dre-selo="" style="margin-left:var(--md-sys-space-4);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">removida</span>' : '') +
        (f.detalhe ? tri('Sem categoria detalhada', 'Valores lançados diretamente na categoria principal, sem especificar uma subcategoria. Para detalhar este valor, edite o lançamento no menu financeiro e selecione uma subcategoria específica.') : '');
      h += '<tr data-dre-l="" data-dre-nome="' + esc(f.nome) + '" data-dre-de="' + esc(k) + '"' + (ab ? '' : ' hidden') + '><td style="' + S_CEL + 'text-align:left;padding-left:calc(var(--md-sys-space-12) + var(--md-sys-space-24));color:var(--texto-secundario)">' + nf + '</td><td style="' + S_CEL + 'text-align:right;color:var(--texto-secundario)">' + vbt(brl(f.v), lado, x.nome, f.detalhe ? '*' : f.nome, 0) + '</td><td style="' + S_CEL + 'text-align:right;color:var(--texto-secundario)">' + pf + '</td></tr>'; });
    return h; }
  function tabela(R) {
    var t = R.totR, h = '<tr><td colspan="3" style="' + S_SEC + '"><b>RECEITAS</b></td></tr>';
    R.r.forEach(function (x) { h += linha(x, 'r', t, 'r|' + x.nome); });
    h += '<tr><td style="' + S_TOT + '">TOTAL RECEITAS</td><td style="' + S_TOT + 'text-align:right">' + brl(t) + '</td><td style="' + S_TOT + 'text-align:right">' + (t > 0 ? '100,00%' : '—') + '</td></tr>';
    h += '<tr><td colspan="3" style="' + S_SEC + '"><b>DESPESAS</b></td></tr>';
    [1, 2, 3, 0].forEach(function (c) { var L = R.d.filter(function (x) { return (x.comp || 0) === c; }); if (!L.length) return;
      if (c === 0) L.sort(function (a, b) { return (a.sem ? 1 : 0) - (b.sem ? 1 : 0); }); /* «Não classificada» fica por último, com «Sem categoria» no fim */
      h += '<tr data-dre-bloco="' + c + '"><td colspan="3" style="padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-4) var(--md-sys-space-24);font-size:var(--md-sys-typescale-body-small-size);font-weight:600;color:var(--texto-secundario);border-bottom:1px solid var(--borda-linha)">' + COMP[c] + tri(COMP[c], COMP_DICA[c]) + '</td></tr>';
      L.forEach(function (x) { h += linha(x, 'd', t, 'd|' + x.nome); });
      if (L.length > 1) h += '<tr data-dre-sub=""><td style="' + S_CEL + 'text-align:left;padding-left:var(--md-sys-space-24)"><em>Subtotal ' + COMP[c] + '</em></td><td style="' + S_CEL + 'text-align:right"><em>' + brl(R.sub[c]) + '</em></td><td style="' + S_CEL + 'text-align:right"><em>' + (t > 0 ? pct(R.sub[c] / t * 100) : '—') + '</em></td></tr>'; });
    h += '<tr><td style="' + S_TOT + '">TOTAL DESPESAS</td><td style="' + S_TOT + 'text-align:right">' + brl(R.totD) + '</td><td style="' + S_TOT + 'text-align:right">' + (t > 0 ? pct(R.totD / t * 100) : '—') + '</td></tr>';
    var cor = R.res >= 0 ? 'var(--sucesso-texto)' : 'var(--risco-texto)', nc = R.sub[0];
    h += '<tr><td style="' + S_FIM + 'text-align:left"><b>MARGEM DE CONTRIBUIÇÃO</b><small style="' + S_PEQ + '">(Receita − Custo Direto − Custo Variável)</small></td><td style="' + S_FIM + 'text-align:right"><b>' + brl(R.mc) + '</b></td><td style="' + S_FIM + 'text-align:right"><b>' + (t > 0 ? pct(R.mc / t * 100) : '—') + '</b></td></tr>' +
      '<tr><td style="' + S_FIM + 'text-align:left"><b>RESULTADO DO PERÍODO</b></td><td style="' + S_FIM + 'text-align:right;color:' + cor + '"><b>' + brl(R.res) + '</b></td><td style="' + S_FIM + 'text-align:right"><b title="Margem líquida: Resultado ÷ Receita">' + (t > 0 ? pct(R.res / t * 100) : '—') + '</b>' + tri('Margem líquida', 'Margem líquida: Resultado ÷ Receita') + '</td></tr>' +
      '<tr><td style="' + S_FIM + 'text-align:left"><b>PONTO DE EQUILÍBRIO</b><small style="' + S_PEQ + '">faturamento mínimo para cobrir as despesas fixas' + (nc > 0 ? ', contando ' + brl(nc) + ' de despesas não classificadas como fixas' : '') + '</small></td><td style="' + S_FIM + 'text-align:right"><b>' + brl(R.pe) + '</b></td><td style="' + S_FIM + '"></td></tr>';
    return h; }
  /* ---------- «Comparar períodos» e «Previsto vs Realizado» (LOTE 5b1) ---------- */
  function dd(x) { return new Date(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10)); }
  function isoD(d) { return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  function dias(iv) { return Math.round((dd(iv.ate) - dd(iv.de)) / 864e5) + 1; }
  function mesInteiro(iv) { return iv.de.slice(8) === '01' && +iv.ate.slice(8) === dim(+iv.ate.slice(0, 4), +iv.ate.slice(5, 7)); }
  /* o período comparado (DJS:2131-2160): no do ano, as mesmas datas n anos antes; em meses inteiros, n blocos de meses; senão, n vezes a duração em dias */
  function desloca(iv, n, modo) { var a = dd(iv.de), b = dd(iv.ate);
    if (modo === 'ano') return { de: isoD(new Date(a.getFullYear() - n, a.getMonth(), a.getDate())), ate: isoD(new Date(b.getFullYear() - n, b.getMonth(), b.getDate())) };
    if (mesInteiro(iv)) { var k = ((b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1) * n; return { de: isoD(new Date(a.getFullYear(), a.getMonth() - k, 1)), ate: isoD(new Date(b.getFullYear(), b.getMonth() - k + 1, 0)) }; }
    var L = dias(iv) * n; return { de: isoD(new Date(a.getFullYear(), a.getMonth(), a.getDate() - L)), ate: isoD(new Date(b.getFullYear(), b.getMonth(), b.getDate() - L)) }; }
  /* o Período n (1, 2 ou 3) pelo que está escolhido em src (o aplicado ou o rascunho do painel); no Personalizado, só a data inicial: a final dá a duração do Período 1 */
  function perN(n, src) { var p1 = DRE.per, t = src['p' + n]; if (n === 1) return p1; if (!t) return null;
    if (t === 'pers') { var de = src['p' + n + 'de']; if (!de) return { de: '', ate: '' }; var a = dd(de); return { de: de, ate: isoD(new Date(a.getFullYear(), a.getMonth(), a.getDate() + dias(p1) - 1)) }; }
    return desloca(p1, n - 1, t === 'ano' ? 'ano' : 'bloco'); }
  function mesAno(x) { return MESES[+x.slice(5, 7) - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + '/' + x.slice(0, 4); }
  function resumo(iv) { if (!iv || !iv.de) return '—'; if (mesInteiro(iv)) { var a = mesAno(iv.de), b = mesAno(iv.ate); return a === b ? a : a + ' – ' + b; } return br(iv.de) + ' a ' + br(iv.ate); }
  function sobrepoe(a, b) { return !!(a && b && a.de && b.de && a.de <= b.ate && b.de <= a.ate); }
  /* junta as apurações (uma por coluna) numa linha por categoria, com um valor por coluna */
  function une(Rs) { var n = Rs.length, z = function () { return Rs.map(function () { return 0; }); }, X = { r: [], d: [] }, ix = {};
    Rs.forEach(function (R, i) { ['r', 'd'].forEach(function (l) { R[l].forEach(function (x) { var k = l + '|' + x.nome, u = ix[k];
      if (!u) { u = ix[k] = { nome: x.nome, vs: z(), filhas: [], fi: {}, comp: x.comp, auto: x.auto, sem: x.sem, removida: x.removida, ord: x.ord }; X[l].push(u); }
      u.vs[i] += x.v; x.filhas.forEach(function (g) { var h = u.fi[g.nome]; if (!h) { h = u.fi[g.nome] = { nome: g.nome, vs: z(), detalhe: g.detalhe, removida: g.removida }; u.filhas.push(h); } h.vs[i] += g.v; }); }); }); });
    [X.r, X.d].forEach(function (L) { L.sort(function (a, b) { var g = function (x) { return x.sem ? 3 : x.auto ? 2 : 1; }, o = function (x) { return x.auto ? AUTO.indexOf(x.auto) : x.ord || 0; }; return g(a) - g(b) || o(a) - o(b); }); }); /* a linha que falta numa coluna não muda a ordem: as automáticas na ordem delas */
    var c = function (k) { return Rs.map(function (R) { return R[k]; }); }; X.n = n; X.totR = c('totR'); X.totD = c('totD'); X.res = c('res'); X.mc = c('mc'); X.pe = c('pe');
    X.sub = { 0: [], 1: [], 2: [], 3: [] }; Rs.forEach(function (R) { [0, 1, 2, 3].forEach(function (k) { X.sub[k].push(R.sub[k]); }); });
    X.mg = Rs.map(function (R) { return R.totR > 0 ? R.res / R.totR * 100 : null; }); return X; }
  var VERDE = 'var(--sucesso-texto)', VERM = 'var(--risco-texto)', CINZA = 'var(--texto-secundario)';
  function cor(c, x) { return '<span style="color:' + c + '">' + x + '</span>'; }
  /* a variação do Período 1 sobre o comparado (DJS:142-180): «—» quando o comparado é zero ou o sinal troca; na despesa, subir é vermelho */
  function variacao(ant, at, desp) {
    if ((ant < 0 && at > 0) || (ant > 0 && at < 0)) { var tx = (at > 0 ? 'De prejuízo para lucro' : 'De lucro para prejuízo') + '. A variação percentual não se aplica quando o sinal muda.'; return '<span title="' + tx + '" aria-label="—. ' + tx + '" style="color:' + CINZA + '">—</span>'; }
    if (!ant) return cor(CINZA, '—'); var p = (at - ant) / Math.abs(ant) * 100, bom = desp ? p < 0 : p > 0, ruim = desp ? p > 0 : p < 0;
    return cor(bom ? VERDE : ruim ? VERM : CINZA, (p > 0 ? '↑' : p < 0 ? '↓' : '→') + ' ' + (p >= 0 ? '+' : '') + num(p) + '%'); }
  /* margem em pontos percentuais (DJS:181-200) */
  function pp(ant, at) { if (ant == null || at == null) return cor(CINZA, '—'); var d = Math.round((at - ant) * 100) / 100; return cor(d > 0 ? VERDE : d < 0 ? VERM : CINZA, (d > 0 ? '↑' : d < 0 ? '↓' : '→') + ' ' + (d >= 0 ? '+' : '') + num(d) + 'pp'); }
  /* Realizado − Previsto (DJS:768-790): receita negativa em vermelho; despesa por categoria em cinza; subtotal, TOTAL e linha automática de despesa decidem (estourou vermelho) */
  function dif(pv, rl, tp) { var d = Math.round((rl - pv) * 100) / 100; if (!d) return cor(CINZA, brl(0));
    return cor(tp === 'dc' ? CINZA : tp === 'dd' ? (d > 0 ? VERM : VERDE) : (d < 0 ? VERM : VERDE), (d > 0 ? '+' : '') + brl(d)); }
  function td(x, c, st) { return '<td style="' + S_CEL + 'text-align:right;white-space:nowrap' + (c ? ';color:' + c : '') + (st || '') + '">' + x + '</td>'; }
  /* as células de valor de uma linha: no Comparar, o valor de cada período e, depois do 2º e do 3º, a variação; no Previsto vs Realizado, os dois lados e a diferença */
  function celsN(vs, lado, modo, tp, fil, id) { var c0 = fil ? CINZA : '', V = function (v, i) { return id ? vbt(brl(v), lado, id[0], id[1], i) : brl(v); };
    if (modo === 'prevreal') return td(V(vs[0], 0), CINZA) + td(V(vs[1], 1), c0) + td(dif(vs[0], vs[1], tp || (lado === 'r' ? 'r' : 'dc')));
    return vs.map(function (v, i) { return td(V(v, i), c0) + (i ? td(variacao(v, vs[0], lado === 'd')) : ''); }).join(''); }
  function nomeCel(x, k, tem) { var ab = !!DRE.ab[k], sel = x.removida ? ' <span data-dre-selo="" style="margin-left:var(--md-sys-space-4);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">removida</span>' : '', nome = esc(x.nome) + sel;
    return tem ? '<button type="button" data-dre-ab="' + esc(k) + '" aria-expanded="' + ab + '" style="cursor:pointer;font-family:inherit;background:none;border:0;padding:0;text-align:left;color:var(--texto-principal);font-weight:500;font-size:inherit;display:inline-flex;gap:var(--md-sys-space-4);align-items:center"><span aria-hidden="true" data-dre-seta="" style="display:inline-block;width:var(--md-sys-space-12)">' + (ab ? '▾' : '▸') + '</span>' + nome + '</button>'
      : '<span style="display:inline-block;width:var(--md-sys-space-16)"></span>' + (x.auto ? '<i>' + nome + '</i>' + tri(x.nome, x.auto.dica) : nome); }
  function linhaN(x, lado, k, modo) { var tem = x.filhas.length > 0, ab = !!DRE.ab[k], tp = modo === 'prevreal' && lado === 'd' && x.auto ? 'dd' : null;
    var h = '<tr data-dre-l="" data-dre-nome="' + esc(x.nome) + '"' + (tem ? ' data-dre-mae="' + esc(k) + '" style="cursor:pointer"' : '') + '><td style="' + S_CEL + 'text-align:left">' + nomeCel(x, k, tem) + '</td>' + celsN(x.vs, lado, modo, tp, false, tem ? null : [x.sem ? '' : x.nome, '']) + '</tr>';
    x.filhas.forEach(function (g) { var ng = esc(g.nome) + (g.removida ? ' <span data-dre-selo="" style="margin-left:var(--md-sys-space-4);padding:0 var(--md-sys-space-4);border-radius:var(--md-sys-shape-corner-extra-small);background:var(--fundo-sutil);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">removida</span>' : '') +
        (g.detalhe ? tri('Sem categoria detalhada', 'Valores lançados diretamente na categoria principal, sem especificar uma subcategoria. Para detalhar este valor, edite o lançamento no menu financeiro e selecione uma subcategoria específica.') : '');
      h += '<tr data-dre-l="" data-dre-nome="' + esc(g.nome) + '" data-dre-de="' + esc(k) + '"' + (ab ? '' : ' hidden') + '><td style="' + S_CEL + 'text-align:left;padding-left:calc(var(--md-sys-space-12) + var(--md-sys-space-24));color:var(--texto-secundario)">' + ng + '</td>' + celsN(g.vs, lado, modo, null, true, [x.nome, g.detalhe ? '*' : g.nome]) + '</tr>'; });
    return h; }
  var S_TH = 'padding:var(--md-sys-space-8) var(--md-sys-space-12);font-size:var(--md-sys-typescale-label-medium-size);font-weight:600;color:var(--texto-secundario);border-bottom:1px solid var(--borda-linha);vertical-align:bottom;white-space:nowrap;';
  function cab2(a, b) { return '<span style="display:block;color:var(--texto-principal)">' + a + '</span><span style="display:block;font-weight:400;font-size:var(--md-sys-typescale-label-small-size)">' + b + '</span>'; }
  /* o cabeçalho: no Comparar, o mês em negrito e as datas embaixo, e «Variação» com «vs <período>» (DJS:419-424, 2058-2070) */
  function cabecaN(modo, Ps) { var reg = DRE.ap.regime === 'caixa' ? 'Caixa' : 'Competência', h = '<tr><th scope="col" style="' + S_TH + 'text-align:left">Categoria</th>';
    if (modo === 'prevreal') return h + '<th scope="col" style="' + S_TH + 'text-align:right">Previsto (' + reg + ')</th><th scope="col" style="' + S_TH + 'text-align:right;color:var(--texto-principal)">Realizado (' + reg + ')</th><th scope="col" style="' + S_TH + 'text-align:right">Diferença (R$)</th></tr>';
    Ps.forEach(function (iv, i) { var a = mesAno(iv.de), b = mesAno(iv.ate); h += '<th scope="col" style="' + S_TH + 'text-align:right">' + cab2(a === b ? a : a + ' – ' + b, br(iv.de) + ' a ' + br(iv.ate)) + '</th>' + (i ? '<th scope="col" style="' + S_TH + 'text-align:right">' + cab2('Variação', 'vs ' + esc(resumo(iv))) + '</th>' : ''); });
    return h + '</tr>'; }
  function tabelaN(X, modo) { var nc = modo === 'prevreal' ? 4 : 2 * X.n, h = '<tr><td colspan="' + nc + '" style="' + S_SEC + '"><b>RECEITAS</b></td></tr>';
    var tot = function (rot, vs, lado, tp, din) { return '<tr><td style="' + S_TOT + '">' + rot + '</td>' + (modo === 'prevreal' ? td('<b>' + brl(vs[0]) + '</b>', CINZA, ';' + S_TOT) + td('<b>' + brl(vs[1]) + '</b>', din ? (vs[1] >= 0 ? VERDE : VERM) : '', ';' + S_TOT) + td('<b>' + dif(vs[0], vs[1], tp) + '</b>', '', ';' + S_TOT)
      : vs.map(function (v, i) { return td('<b>' + brl(v) + '</b>', din ? (v >= 0 ? VERDE : VERM) : '', ';' + S_TOT) + (i ? td(variacao(v, vs[0], lado === 'd'), '', ';' + S_TOT) : ''); }).join('')) + '</tr>'; };
    X.r.forEach(function (x) { h += linhaN(x, 'r', 'r|' + x.nome, modo); });
    h += tot('TOTAL RECEITAS', X.totR, 'r', 'r') + '<tr><td colspan="' + nc + '" style="' + S_SEC + '"><b>DESPESAS</b></td></tr>';
    [1, 2, 3, 0].forEach(function (c) { var L = X.d.filter(function (x) { return (x.comp || 0) === c; }); if (!L.length) return; if (c === 0) L.sort(function (a, b) { return (a.sem ? 1 : 0) - (b.sem ? 1 : 0); });
      h += '<tr data-dre-bloco="' + c + '"><td colspan="' + nc + '" style="padding:var(--md-sys-space-8) var(--md-sys-space-12) var(--md-sys-space-4) var(--md-sys-space-24);font-size:var(--md-sys-typescale-body-small-size);font-weight:600;color:var(--texto-secundario);border-bottom:1px solid var(--borda-linha)">' + COMP[c] + tri(COMP[c], COMP_DICA[c]) + '</td></tr>';
      L.forEach(function (x) { h += linhaN(x, 'd', 'd|' + x.nome, modo); });
      if (L.length > 1) { var sv = X.sub[c]; h += '<tr data-dre-sub=""><td style="' + S_CEL + 'text-align:left;padding-left:var(--md-sys-space-24)"><em>Subtotal ' + COMP[c] + '</em></td>' + (modo === 'prevreal' ? td('<em>' + brl(sv[0]) + '</em>', CINZA) + td('<em>' + brl(sv[1]) + '</em>') + td('<em>' + dif(sv[0], sv[1], 'dd') + '</em>')
        : sv.map(function (v, i) { return td('<em>' + brl(v) + '</em>') + (i ? td(variacao(v, sv[0], true)) : ''); }).join('')) + '</tr>'; } });
    h += tot('TOTAL DESPESAS', X.totD, 'd', 'dd');
    var fim = function (rot, cels, peq) { return '<tr><td style="' + S_FIM + 'text-align:left"><b>' + rot + '</b>' + (peq ? '<small style="' + S_PEQ + '">' + peq + '</small>' : '') + '</td>' + cels + '</tr>'; };
    var tf = function (x, c) { return '<td style="' + S_FIM + 'text-align:right;white-space:nowrap' + (c ? ';color:' + c : '') + '"><b>' + x + '</b></td>'; };
    var so1 = function () { var h2 = ''; for (var p = 1; p < X.n; p++) h2 += tf('<span title="Só no Período 1" aria-label="Só no Período 1">—</span>', CINZA) + tf(''); return h2; };
    var mgTx = function (i) { return X.totR[i] > 0 ? pct(X.mg[i]) : '—'; }, mgCor = function (i) { return X.totR[i] > 0 ? (X.mg[i] >= 0 ? VERDE : VERM) : CINZA; };
    if (modo === 'prevreal') return h + fim('RESULTADO DO PERÍODO', tf(brl(X.res[0]), CINZA) + tf(brl(X.res[1]), X.res[1] >= 0 ? VERDE : VERM) + tf(dif(X.res[0], X.res[1], 'r'))) +
      fim('MARGEM LÍQUIDA', tf(mgTx(0), CINZA) + tf(mgTx(1), mgCor(1)) + tf(X.totR[0] > 0 && X.totR[1] > 0 ? pp(X.mg[0], X.mg[1]).replace(/[↑↓→] /, '') : cor(CINZA, '—')));
    var nc0 = X.sub[0][0];
    return h + fim('MARGEM DE CONTRIBUIÇÃO', tf(brl(X.mc[0])) + so1()) +
      fim('RESULTADO DO PERÍODO', X.res.map(function (v, i) { return tf(brl(v), v >= 0 ? VERDE : VERM) + (i ? tf(variacao(v, X.res[0], false)) : ''); }).join('')) +
      fim('MARGEM LÍQUIDA', X.mg.map(function (v, i) { return tf(mgTx(i), mgCor(i)) + (i ? tf(X.totR[0] > 0 && X.totR[i] > 0 ? pp(v, X.mg[0]) : cor(CINZA, '—')) : ''); }).join('')) +
      fim('PONTO DE EQUILÍBRIO', tf(brl(X.pe[0])) + so1(), 'faturamento mínimo para cobrir as despesas fixas' + (nc0 > 0 ? ', contando ' + brl(nc0) + ' de despesas não classificadas como fixas' : '')); }
  /* os cartões: no Comparar, o Período 1 e uma linha por período comparado; no Previsto vs Realizado, o Realizado, a diferença e «Previsto: …» (DJS:954-1030) */
  function cartoesN(X, modo, Ps) { var t = X.totR, l = function (x) { return '<span style="display:block">' + x + '</span>'; };
    var mcS = function (i) { return t[i] > 0 ? pct(X.mc[i] / t[i] * 100) + ' da receita' : '—'; };
    if (modo === 'prevreal') { var pr = function (v0, v1, tp) { return l('<b>' + dif(v0, v1, tp) + '</b>') + l('Previsto: ' + brl(v0)); };
      return cartao('Total Receitas (R$)', 'Soma das receitas no período, de acordo com o regime e os filtros aplicados.', brl(t[1]), '', pr(t[0], t[1], 'r')) +
        cartao('Total Despesas (R$)', 'Soma das despesas no período, de acordo com o regime e os filtros aplicados.', brl(X.totD[1]), '', pr(X.totD[0], X.totD[1], 'dd')) +
        cartao('Resultado do Período (R$)', 'Diferença absoluta entre o total de receitas e o total de despesas no período selecionado.', brl(X.res[1]), '', pr(X.res[0], X.res[1], 'r')) +
        cartao('Margem Líquida', 'Percentual do resultado líquido em relação à receita total. Indica a parcela de cada real faturado que se converte em lucro após todas as deduções.', t[1] > 0 ? pct(X.mg[1]) : '—', '', l('<b>' + (t[0] > 0 && t[1] > 0 ? pp(X.mg[0], X.mg[1]).replace(/[↑↓→] /, '') : cor(CINZA, '—')) + '</b>') + l('Previsto: ' + (t[0] > 0 ? pct(X.mg[0]) : '—'))) +
        cartao('Margem de Contribuição', 'Receita total subtraída dos custos diretos e despesas variáveis. Indica o montante disponível para cobrir a estrutura fixa e gerar lucro.', brl(X.mc[1]), mcS(1)); }
    var vs = function (vals, desp) { var h = ''; for (var k = 1; k < X.n; k++) h += l(variacao(vals[k], vals[0], desp) + ' <span style="color:' + CINZA + '">vs ' + esc(resumo(Ps[k])) + '</span>'); return h; };
    var mgv = ''; for (var k = 1; k < X.n; k++) mgv += l((t[0] > 0 && t[k] > 0 ? pp(X.mg[k], X.mg[0]) : cor(CINZA, '—')) + ' <span style="color:' + CINZA + '">vs ' + esc(resumo(Ps[k])) + '</span>');
    return cartao('Total Receitas (R$)', 'Soma das receitas no período, de acordo com o regime e os filtros aplicados.', brl(t[0]), '', vs(t, false)) +
      cartao('Total Despesas (R$)', 'Soma das despesas no período, de acordo com o regime e os filtros aplicados.', brl(X.totD[0]), '', vs(X.totD, true)) +
      cartao('Resultado do Período (R$)', 'Diferença absoluta entre o total de receitas e o total de despesas no período selecionado.', brl(X.res[0]), '', vs(X.res, false)) +
      cartao('Margem Líquida', 'Percentual do resultado líquido em relação à receita total. Indica a parcela de cada real faturado que se converte em lucro após todas as deduções.', t[0] > 0 ? pct(X.mg[0]) : '—', '', mgv) +
      cartao('Margem de Contribuição', 'Receita total subtraída dos custos diretos e despesas variáveis. Indica o montante disponível para cobrir a estrutura fixa e gerar lucro.', brl(X.mc[0]), mcS(0)); }
  /* as colunas que o modo aplicado pede */
  function colunas() { var m = DRE.ap.comp, F = filtro();
    if (m === 'on') { var Ps = [1, 2, 3].map(function (n) { return perN(n, DRE.ap); }).filter(function (p) { return p && p.de; });
      return { modo: 'on', Ps: Ps, X: une(Ps.map(function (p) { return apura({ de: p.de, ate: p.ate, regime: F.regime, conta: F.conta, centro: F.centro }); })) }; }
    if (m === 'prevreal') return { modo: 'prevreal', Ps: [DRE.per], X: une([apura(copia2(F, { lado: 'prev' })), apura(copia2(F, { lado: 'real' }))]) };
    return null; }
  function copia2(a, b) { var r = copia(a); for (var k in b) r[k] = b[k]; return r; }
  function cartao(rot, dica, val, sub, subH) { return '<div class="r122k info"><div class="r122-cab"><div class="r122-rot"><span>' + esc(rot) + '</span>' + tri(rot.replace(/ \(R\$\)$/, ''), dica) + '</div></div><div class="r122-nx"><div class="r122-num"><b>' + esc(val) + '</b></div></div><span class="r122-rod" data-rod-p=""' + (subH != null ? ' style="display:block;-webkit-line-clamp:unset;overflow:visible;white-space:normal"' : '') + '>' + (subH != null ? subH : esc(sub || '')) + '</span></div>'; }
  function cartoes(R) { var t = R && R.totR, z = !R;
    return cartao('Total Receitas (R$)', 'Soma das receitas no período, de acordo com o regime e os filtros aplicados.', z ? '—' : brl(t)) +
      cartao('Total Despesas (R$)', 'Soma das despesas no período, de acordo com o regime e os filtros aplicados.', z ? '—' : brl(R.totD)) +
      cartao('Resultado do Período (R$)', 'Diferença absoluta entre o total de receitas e o total de despesas no período selecionado.', z ? '—' : brl(R.res)) +
      cartao('Margem Líquida', 'Percentual do resultado líquido em relação à receita total. Indica a parcela de cada real faturado que se converte em lucro após todas as deduções.', z || !(t > 0) ? '—' : pct(R.res / t * 100)) +
      cartao('Margem de Contribuição', 'Receita total subtraída dos custos diretos e despesas variáveis. Indica o montante disponível para cobrir a estrutura fixa e gerar lucro.', z ? '—' : brl(R.mc), z ? '' : t > 0 ? pct(R.mc / t * 100) + ' da receita' : '—'); }
  /* o subtítulo (DJS:2008-2040): no Comparar, «A comparar <P1> com <P2> [e <P3>]»; no Previsto vs Realizado, «(Previsto vs Realizado)» depois do regime */
  function escopo(R, K) { var C = cad(), reg = ' — Regime de ' + (DRE.ap.regime === 'caixa' ? 'Caixa' : 'Competência'), s;
    if (K && K.modo === 'on') { var q = function (p) { return br(p.de) + ' a ' + br(p.ate); }; s = 'A comparar ' + q(K.Ps[0]) + ' com ' + K.Ps.slice(1).map(q).join(' e ') + reg; }
    else s = atalho() + reg + (K && K.modo === 'prevreal' ? ' (Previsto vs Realizado)' : '');
    if (DRE.ap.conta) s += ' — ' + DRE.ap.conta;
    if (DRE.ap.centro) { var c = C.centros.filter(function (x) { return x.nome === DRE.ap.centro; })[0]; s += ' — ' + (c ? nomeCentro(c) : DRE.ap.centro); if (R && R.semCentro > 0) s += ' — não inclui ' + brl(R.semCentro) + ' de lançamentos sem centro de custo'; }
    return s; }
  function faixa(R) { if (!R) return ''; var it = [];
    if (R.naoClass) it.push('<span><b>' + R.naoClass + '</b> ' + (R.naoClass === 1 ? 'categoria de despesa sem classificação' : 'categorias de despesa sem classificação') + tri('Sem classificação', 'As despesas sem classificação não entram na Margem de Contribuição e, no Ponto de Equilíbrio, são contadas como fixas enquanto não forem classificadas.') + ' <button type="button" class="det-link" data-dre-ir="classificar" style="font-size:inherit">Classificar →</button></span>');
    if (R.semD) it.push('<span><b>' + R.semD + '</b> ' + (R.semD === 1 ? 'despesa sem categoria no período' : 'despesas sem categoria no período') + ' <button type="button" class="det-link" data-dre-cat="d" style="font-size:inherit">Categorizar →</button></span>');
    if (R.semR) it.push('<span><b>' + R.semR + '</b> ' + (R.semR === 1 ? 'receita sem categoria no período' : 'receitas sem categoria no período') + ' <button type="button" class="det-link" data-dre-cat="r" style="font-size:inherit">Categorizar →</button></span>');
    if (!it.length) return '';
    return '<div data-dre-faixa="" role="status" style="display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-8) var(--md-sys-space-24);margin:0 0 var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-left:4px solid var(--atencao-solido);background:var(--atencao-fundo);color:var(--texto-principal);border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-body-small-size)">' + it.join('') + '</div>'; }
  var LEG_IND = { titulo: 'Entenda os indicadores', texto: 'Total Receitas: soma das receitas do período no regime escolhido (serviços, vendas e outras). Total Despesas: soma dos custos e despesas do período no regime escolhido. Resultado do Período: Receitas − Despesas. Positivo = lucro; negativo = prejuízo. Margem Líquida: percentual do Resultado sobre a Receita. Quanto de cada R$ 1 vira lucro. Margem de Contribuição: Receita − Custos Diretos − Custos Variáveis. Quanto sobra para cobrir os custos fixos e gerar lucro.',
    faltas: [{ tipo: 'Comparações e tendência', x: 'Quando o modo Comparar períodos está ligado, cada card compara o Período 1 com cada período seguinte, no regime escolhido. Aumento de despesa aparece em vermelho, e a margem líquida varia em pontos percentuais (pp). Quando o resultado troca de sinal (prejuízo para lucro ou o inverso), a variação aparece como —.' },
      { tipo: 'Previsto vs Realizado', x: 'Os dois lados seguem o regime escolhido: previsto é o total das contas do período (em Caixa, pelo vencimento) e realizado é o que já foi liquidado. A diferença é Realizado − Previsto: em receitas, negativa em vermelho; em despesas, cinza; nos subtotais de despesa e nas linhas automáticas de despesa, vermelho quando estourou e verde quando economizou.' },
      { tipo: 'Cards', x: 'Posicionar o ponteiro sobre o card para exibir a definição resumida.' }] };
  var LEG_TAB = { titulo: 'Entenda a tabela', texto: 'Receitas: categorias-pai de receita (Serviços, Vendas…) com suas filhas detalhadas ao expandir. Despesas: agrupadas em 4 subseções por comportamento; o ícone ao lado de cada subgrupo exibe a definição. Utilizar o controle (›) ou os botões Expandir e Recolher para abrir as subcategorias. O clique no valor abre os lançamentos.',
    faltas: [{ tipo: 'Indicadores finais', x: 'Margem de Contribuição: Receita − Custo Direto − Variável. Quanto sobra para cobrir os Custos Fixos. Ponto de Equilíbrio: faturamento mínimo necessário para cobrir os Custos Fixos e zerar o resultado. Despesas não classificadas contam como fixas nesse cálculo.' },
      { tipo: 'Linhas automáticas', x: 'Juros e Multas Recebidos, Descontos obtidos, Tarifas Bancárias, Descontos concedidos, Impostos retidos e Juros e Multas Pagos são calculados a partir dos encargos das parcelas liquidadas, sem categoria própria no cadastro. Sem categoria detalhada reúne os valores lançados direto na categoria principal, sem subcategoria.' },
      { tipo: 'Rateio por centro de custo', x: 'Custos compartilhados (como Aluguel, Energia e Internet) são fracionados entre os centros de custo destinatários. A tabela exibe o valor consolidado da categoria; o detalhamento lista uma linha por centro de custo, com o percentual e o valor original do lançamento. Com um centro no filtro, entram só as contas dele e, nas compartilhadas, a parte dele.' }] };

  /* ---------- o gráfico «Evolução dos últimos 6 meses» (LOTE 5b2b; DIX:373-442, DJS:1045-1105, :1167-1189 e :1460-1470) ----------
     a janela é sempre o mês atual e os 5 anteriores, contados de hoje, no regime, na conta e no centro aplicados; não muda com o período nem com o comparativo.
     Cada mês soma como a tabela, com as linhas automáticas (DRQ:169-214). Eixo em reais compacto (R$ 4,5k); sem nenhum valor, de R$ 0 a R$ 1.000 */
  var MESES_G = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var LEG_GRAF = { titulo: 'Entenda o gráfico', texto: 'Barras verdes: total de receitas do mês, no regime escolhido. Barras vermelhas: total de despesas do mês, no regime escolhido. Linha roxa: resultado líquido do mês (Receitas − Despesas).',
    faltas: [{ tipo: 'Janela exibida', x: 'O mês atual e os 5 anteriores, no mesmo regime, Conta bancária e Centro de custo dos filtros aplicados.' }, { tipo: 'Valores do mês', x: 'Posicionar o ponteiro sobre o gráfico para exibir os valores detalhados do mês.' }] };
  var ROXO = 'var(--acao-primaria)', GW = 1040, GH = 252, GX0 = 76, GX1 = 1028, GY0 = 12, GY1 = 220;
  function eixo(v) { var a = Math.abs(v), t = a < 1000 ? String(Math.round(a)) : String(Number((a / 1000).toFixed(2))).replace('.', ',') + 'k'; return (v < 0 && t !== '0' ? '-' : '') + 'R$ ' + t; }
  function evolucao() { var h = hoje(), y = +h.slice(0, 4), m = +h.slice(5, 7), L = [];
    for (var k = 5; k >= 0; k--) { var d = new Date(y, m - 1 - k, 1), yy = d.getFullYear(), mm = d.getMonth() + 1, R = apura({ de: iso(yy, mm, 1), ate: iso(yy, mm, dim(yy, mm)), regime: DRE.ap.regime, conta: DRE.ap.conta, centro: DRE.ap.centro });
      var r = Math.round(R.totR * 100) / 100, dp = Math.round(R.totD * 100) / 100; L.push({ rot: MESES_G[mm - 1] + '/' + yy, r: r, d: dp, s: Math.round((r - dp) * 100) / 100 }); }
    return L; }
  function passo(x) { var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), q = x / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
  var S_TXG = 'font-size:var(--md-sys-typescale-label-small-size);fill:var(--texto-secundario)';
  function marcaCor(cor, linha) { return '<span aria-hidden="true" style="display:inline-block;flex:none;width:var(--md-sys-space-12);' + (linha ? 'height:0;border-top:2px solid ' + cor : 'height:var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-extra-small);border:2px solid ' + cor + ';background:color-mix(in srgb, ' + cor + ' 22%, transparent)') + ';box-sizing:border-box"></span>'; }
  function grafico(L) {
    var vs = [].concat.apply([], L.map(function (x) { return [x.r, x.d, x.s]; })), sem = vs.every(function (v) { return !v; });
    var lo = sem ? 0 : Math.min(0, Math.min.apply(null, vs)), hi = sem ? 1000 : Math.max(0, Math.max.apply(null, vs)), st = sem ? 250 : passo((hi - lo) / 4);
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; if (hi === lo) hi = lo + st;
    var Y = function (v) { return Math.round((GY1 - (v - lo) / (hi - lo) * (GY1 - GY0)) * 10) / 10; }, gu = (GX1 - GX0) / L.length, bw = Math.min(36, gu / 2 - 12), y0 = Y(0);
    var h = '<svg viewBox="0 0 ' + GW + ' ' + GH + '" width="100%" role="group" aria-label="Evolução dos últimos 6 meses: receitas, despesas e resultado por mês" style="display:block;overflow:visible">';
    for (var v = lo; v <= hi + st / 2; v += st) { var yv = Y(v); h += '<line x1="' + GX0 + '" x2="' + GX1 + '" y1="' + yv + '" y2="' + yv + '" style="stroke:var(--borda-linha);stroke-width:' + (v === 0 && lo < 0 ? 2 : 1) + '"></line><text x="' + (GX0 - 10) + '" y="' + (yv + 4) + '" text-anchor="end" style="' + S_TXG + '">' + eixo(v) + '</text>'; }
    var bar = function (val, x0, cor) { var yv = Y(val), t = Math.min(yv, y0), hh = Math.abs(y0 - yv); return hh ? '<rect x="' + x0 + '" y="' + t + '" width="' + bw + '" height="' + hh + '" style="fill:' + cor + ';fill-opacity:.22;stroke:' + cor + ';stroke-width:2"></rect>' : ''; };
    L.forEach(function (x, i) { var cx = GX0 + gu * (i + .5);
      h += '<g data-dre-gm="' + i + '" tabindex="0" role="img" aria-label="' + esc(x.rot + ': Receitas ' + brl(x.r) + ', Despesas ' + brl(x.d) + ', Resultado ' + brl(x.s)) + '" style="outline:none;cursor:default">' +
        '<rect data-dre-gh="" x="' + (GX0 + gu * i + 2) + '" y="' + GY0 + '" width="' + (gu - 4) + '" height="' + (GY1 - GY0) + '" rx="4" style="fill:var(--fundo-sutil);fill-opacity:0"></rect>' +
        bar(x.r, cx - bw - 3, VERDE) + bar(x.d, cx + 3, VERM) +
        '<text x="' + cx + '" y="' + (GY1 + 20) + '" text-anchor="middle" style="' + S_TXG + '">' + esc(x.rot) + '</text></g>'; });
    var pts = L.map(function (x, i) { return [GX0 + gu * (i + .5), Y(x.s)]; });
    h += '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" style="fill:none;stroke:' + ROXO + ';stroke-width:2;pointer-events:none"></polyline>' +
      pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" style="fill:' + ROXO + ';pointer-events:none"></circle>'; }).join('') + '</svg>';
    h += '<div aria-hidden="true" style="display:flex;justify-content:center;flex-wrap:wrap;gap:var(--md-sys-space-16);margin-top:var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)">' +
      [['Receitas', VERDE], ['Despesas', VERM], ['Resultado', ROXO, 1]].map(function (x) { return '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)">' + marcaCor(x[1], x[2]) + x[0] + '</span>'; }).join('') + '</div>';
    return h + '<div data-dre-gtip="" role="tooltip" hidden style="position:absolute;z-index:2;min-width:calc(var(--md-sys-space-24) * 9);padding:var(--md-sys-space-12);display:none;flex-direction:column;gap:var(--md-sys-space-4);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium);box-shadow:var(--md-sys-elevation-level2);pointer-events:none;font-size:var(--md-sys-typescale-body-small-size)"></div>'; }
  function gDica(w, g) { var tip = w.querySelector('[data-dre-gtip]'); if (!tip) return;
    [].forEach.call(w.querySelectorAll('[data-dre-gh]'), function (r) { r.style.fillOpacity = '0'; });
    if (!g || !w._L) { tip.hidden = true; tip.style.display = 'none'; return; } /* 5c: o display do estilo vencia o hidden, e a dica vazia ficava à vista embaixo do gráfico */
    var i = +g.getAttribute('data-dre-gm'), x = w._L[i], reg = DRE.ap.regime === 'caixa' ? 'Caixa' : 'Competência', hl = g.querySelector('[data-dre-gh]'); if (!x) return; if (hl) hl.style.fillOpacity = '1';
    var lin = function (rot, cor, v, linha, vc) { return '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8)' + (linha ? ';margin-top:var(--md-sys-space-4);padding-top:var(--md-sys-space-4);border-top:1px solid var(--borda-linha)' : '') + '">' + marcaCor(cor, linha) + '<span style="flex:1;color:var(--texto-secundario)">' + rot + '</span><b style="white-space:nowrap' + (vc ? ';color:' + vc : '') + '">' + brl(v) + '</b></div>'; };
    tip.innerHTML = '<b>' + esc(x.rot) + '</b><span style="font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);margin-bottom:var(--md-sys-space-4)">Regime de ' + reg + '</span>' +
      lin('Receitas', VERDE, x.r) + lin('Despesas', VERM, x.d) + lin('Resultado', ROXO, x.s, 1, x.s > 0 ? VERDE : x.s < 0 ? VERM : '');
    tip.hidden = false; tip.style.display = 'flex'; var sv = w.querySelector('svg'), k = sv ? sv.getBoundingClientRect().width / GW : 1, gu = (GX1 - GX0) / w._L.length, tw = tip.offsetWidth;
    var esq = (GX0 + gu * i) * k, dir = (GX0 + gu * (i + 1)) * k, l = dir + 8; if (l + tw > w.clientWidth) l = esq - tw - 8; tip.style.left = Math.max(0, l) + 'px'; tip.style.top = Math.round(GY0 * k) + 'px'; }
  function desenhaGraf(pg) { var w = pg.querySelector('[data-dre-gw]'), es = pg.querySelector('[data-dre-gesc]'); if (!w) return;
    var L = evolucao(); w._L = L; w.innerHTML = grafico(L);
    if (es) { var p = ['Regime de ' + (DRE.ap.regime === 'caixa' ? 'Caixa' : 'Competência')], c = DRE.ap.centro && cad().centros.filter(function (x) { return x.nome === DRE.ap.centro; })[0];
      if (DRE.ap.conta) p.push(DRE.ap.conta); if (DRE.ap.centro) p.push(c ? nomeCentro(c) : DRE.ap.centro); es.textContent = p.join(' — '); }
    if (!w._ev) { w._ev = 1; var ve = function (e) { gDica(w, e.target && e.target.closest ? e.target.closest('[data-dre-gm]') : null); };
      w.addEventListener('mouseover', ve); w.addEventListener('focusin', ve); w.addEventListener('mouseleave', function () { gDica(w, null); });
      w.addEventListener('focusout', function (e) { if (!w.contains(e.relatedTarget)) gDica(w, null); }); } }

  /* monta uma vez por desenho da página (a foto volta a cada conteudo()); atualiza() refaz o que depende do dado */
  function monta(pg) {
    var ind = pg.querySelector('[data-rel-ind]'); if (!ind) return false;
    ind.insertAdjacentHTML('beforebegin', '<div data-dre-fx=""></div><div data-dre-tot="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-2);margin:0 0 var(--md-sys-space-8)"><div style="display:flex;align-items:center;gap:var(--md-sys-space-4)"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Totais do período</b>' + A.tri(LEG_IND, 'os indicadores') + '</div><span data-dre-esc="" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)"></span></div>');
    var secs = pg.querySelectorAll('section'), sec = [].filter.call(secs, function (s) { return /Detalhamento por Categoria/.test(TX(s.querySelector('b'))); })[0], tb = sec && sec.querySelector('table');
    if (sec) { var dv = document.createElement('div'); [].forEach.call(sec.attributes, function (a) { dv.setAttribute(a.name, a.value); }); while (sec.firstChild) dv.appendChild(sec.firstChild); sec.replaceWith(dv); sec = dv; /* o Topo de relatório lê «section table» (encaixe.tabela) e mostraria todas as linhas a cada busca, período ou redimensionar; as linhas são desta tela */
      sec.setAttribute('data-dre-sec', ''); var cab = sec.firstElementChild, tt = cab && cab.querySelector('b');
      if (tt && !tt.parentNode.querySelector('.ds-trico-bt')) { var w = document.createElement('span'); w.style.cssText = 'display:inline-flex;align-items:center;gap:var(--md-sys-space-4)'; tt.parentNode.insertBefore(w, tt); w.appendChild(tt); w.insertAdjacentHTML('beforeend', A.tri(LEG_TAB, 'a tabela')); }
      [].forEach.call(cab ? cab.querySelectorAll('button') : [], function (b) { var tx = TX(b); if (/^Expandir/.test(tx)) { b.textContent = 'Expandir todas'; b.setAttribute('data-dre-exp', '1'); } else if (/^Recolher/.test(tx)) { b.textContent = 'Recolher todas'; b.setAttribute('data-dre-exp', '0'); } }); }
    var gs = [].filter.call(pg.querySelectorAll('section'), function (s) { return TX(s.querySelector('b')) === 'Evolução'; })[0];
    if (gs) { gs.setAttribute('data-dre-graf', ''); gs.innerHTML = '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:var(--md-sys-space-12);flex-wrap:wrap"><span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)"><b role="heading" aria-level="2" style="font-size:var(--md-sys-typescale-title-small-size)">Evolução dos últimos 6 meses</b>' + A.tri(LEG_GRAF, 'o gráfico') + '</span><span data-dre-gesc="" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)"></span></div><div data-dre-gw="" style="position:relative"></div>'; }
    if (tb) { var th = tb.tHead && tb.tHead.rows[0] && tb.tHead.rows[0].cells[2]; if (th && !th.querySelector('.ds-trico-bt')) th.insertAdjacentHTML('beforeend', tri('% sobre Receita', 'Análise vertical: percentual que a categoria representa sobre o total de receitas do período.')); }
    return true; }
  function atualiza(pg) {
    var ind = pg.querySelector('[data-rel-ind]'), sec = pg.querySelector('[data-dre-sec]'), tb = sec && sec.querySelector('table'), fx = pg.querySelector('[data-dre-fx]'), es = pg.querySelector('[data-dre-esc]');
    var R = DRE.carrega ? null : apura(filtro()), K = R ? colunas() : null, X = K && K.X, vaz = !!R && (X ? !X.r.length && !X.d.length : !R.r.length && !R.d.length);
    var nc = !DRE.ap.comp || DRE.ap.comp === 'off' ? 3 : DRE.ap.comp === 'prevreal' ? 4 : 2 * Math.max(2, [2, 3].filter(function (n) { return DRE.ap['p' + n]; }).length + 1);
    if (es) es.textContent = escopo(R, K);
    if (fx) fx.innerHTML = faixa(R); /* os avisos e o «não inclui» do centro seguem o Período 1 (no Previsto vs Realizado, o regime do filtro), como na produção */
    if (ind) ind.innerHTML = K ? cartoesN(X, K.modo, K.Ps) : cartoes(R);
    if (R) desenhaGraf(pg); /* o gráfico não depende do período nem do comparativo, só do regime, da conta e do centro aplicados */
    if (tb) { var corpo = tb.tBodies[0] || tb.appendChild(document.createElement('tbody')), vz = sec.querySelector('[data-dre-vazio]');
      if (tb.tHead) { if (tb._th0 == null) tb._th0 = tb.tHead.innerHTML; var th = K ? cabecaN(K.modo, K.Ps) : tb._th0; if (tb._thv !== th) { tb.tHead.innerHTML = th; tb._thv = th; } }
      if (!R) corpo.innerHTML = '<tr><td colspan="' + nc + '" role="status" style="' + S_CEL + 'text-align:center;color:var(--texto-secundario)">Carregando dados...</td></tr>';
      else corpo.innerHTML = vaz ? '' : K ? tabelaN(X, K.modo) : tabela(R);
      tb.hidden = vaz; if (vaz && !vz) tb.parentNode.insertAdjacentHTML('afterend', '<section class="ds-vazio" data-ds="Estado vazio" data-dre-vazio=""><p class="ds-vazio-tx"><b>Nenhum lançamento encontrado</b></p><p class="ds-vazio-tx">É possível ajustar os filtros ou ampliar o período de análise.</p></section>'); else if (!vaz && vz) vz.remove();
      [].forEach.call(sec.querySelectorAll('[data-dre-exp]'), function (b) { b.hidden = vaz || !R; }); }
    var bl = pg.querySelector('.mt-barra label.b'); if (bl) bl.style.display = vaz ? 'none' : ''; [].forEach.call(pg.querySelectorAll('[data-dre-bw]'), function (x) { x.style.display = vaz || !DRE.q ? 'none' : 'inline-flex'; }); /* display no elemento: o atributo hidden perde para o display escrito nele */
    if (R && !vaz) marca(pg, false); }
  /* «Carregando dados...»: a tela nunca mostra R$ 0,00 antes de a apuração chegar (DIX:560-575) */
  function carregar() { DRE.carrega = true; clearTimeout(DRE._t); DRE._t = setTimeout(function () { DRE.carrega = false; var pg = pagina(); if (pg) atualiza(pg); }, 350); }

  /* ---------- Filtros: valem no «Aplicar» ---------- */
  function filtros(pg) {
    var w = pg.querySelector('[data-tr-filw]'); if (!w) return; var C = cad(), x = M.cbx && M.cbx(), contas = x ? x.FC : [];
    var sel = function (k) { return w.querySelector('select[data-rb-f="' + k + '"]'); };
    /* 18/12 (D-115, item 11; AT-9310): busca nas listas longas, como a produção (sob-demanda/filtro-busca.js) */ var fb_conta = sel('conta'); if (fb_conta && !fb_conta.hasAttribute('data-fbusca')) fb_conta.setAttribute('data-fbusca', ''); var fb_centro = sel('centro'); if (fb_centro && !fb_centro.hasAttribute('data-fbusca')) fb_centro.setAttribute('data-fbusca', ''); if (!M.fbusca && M.sob) M.sob('fbusca', 'config-validacoes');
    var s0 = sel('regime'); if (s0 && !s0.hasAttribute('data-dre-op')) { s0.setAttribute('data-dre-op', '');
      var sc = sel('conta'), sk = sel('centro'), sr = sel('regime'), sp = sel('comp');
      if (sr) { sr.innerHTML = '<option value="competencia">Competência</option><option value="caixa">Caixa</option>'; dicaRot(sr, 'Regime', 'Competência: considera receitas e despesas com base na data do fato gerador, independentemente da liquidação. Caixa: considera apenas os valores efetivamente pagos ou recebidos no período selecionado.'); }
      if (sp) { sp.innerHTML = '<option value="off">Não comparar</option><option value="on">Comparar períodos</option><option value="prevreal">Previsto vs Realizado</option>'; dicaRot(sp, 'Comparativo', 'Comparar períodos: o Período 1 contra até dois períodos equivalentes, no regime escolhido. Previsto vs Realizado: no mesmo regime, o total das contas do período (previsto) contra o que já foi liquidado (realizado).'); }
      if (sc) sc.innerHTML = '<option value="">Todas</option>' + contas.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('');
      if (sk) { var gr = {}, ord = []; C.centros.forEach(function (c) { var g = c.grupo || ''; if (!gr[g]) { gr[g] = []; ord.push(g); } gr[g].push(c); });
        var op = function (c) { return '<option value="' + esc(c.nome) + '">' + esc(nomeCentro(c)) + '</option>'; };
        sk.innerHTML = '<option value="">Todos</option>' + (ord.length === 1 && ord[0] === '' ? C.centros.map(op).join('') : ord.filter(Boolean).concat(gr[''] ? [''] : []).map(function (g) { return '<optgroup label="' + esc(g || 'Sem grupo') + '">' + gr[g].map(op).join('') + '</optgroup>'; }).join('')); }
      [].forEach.call(w.querySelectorAll('button'), function (b) { if (/^Filtro avançado/.test(TX(b))) b.remove(); }); /* a DRE da produção não tem (DIX:77-170) */
      var lp = [].filter.call(w.querySelectorAll('button'), function (b) { return TX(b) === 'Limpar'; })[0];
      if (lp) { lp.setAttribute('data-dre-limpa', ''); lp.insertAdjacentHTML('afterend', '<button type="button" class="cr-b1" data-dre-aplica="" style="margin-left:var(--md-sys-space-8)">Aplicar</button>'); } }
    ['regime', 'conta', 'centro', 'comp'].forEach(function (k) { var s = sel(k); if (s && s.value !== DRE.ras[k]) s.value = DRE.ras[k]; });
    linhaCmp(w); }
  var DICA_CMP = 'As datas de comparação acompanham automaticamente a duração do período principal. No modo Personalizado, escolha apenas a data inicial.';
  var SOBREPOE = 'Aviso: há interseção de datas entre os períodos selecionados. Os mesmos lançamentos serão contabilizados em mais de uma coluna, impactando os percentuais de variação.';
  /* Período 2 e Período 3, com o intervalo no rótulo de cada opção; no Personalizado, só a data inicial (a final acompanha a duração do Período 1) */
  function ALERTA() { return A.ic('fin-alerta').replace('<svg ', '<svg style="width:var(--md-sys-space-16);height:var(--md-sys-space-16)" '); } /* o svg do ícone não traz tamanho */
  function linhaCmp(w) {
    var on = DRE.ras.comp === 'on', ln = w.querySelector('[data-dre-cmp]');
    if (!on) { if (ln) ln.remove(); return; }
    var chave = [DRE.per.de, DRE.per.ate, DRE.ras.p2, DRE.ras.p2de, DRE.ras.p3, DRE.ras.p3de].join('|'); if (ln && ln.getAttribute('data-dre-cmp') === chave) return;
    var s0 = w.querySelector('select[data-rb-f="comp"]'), lb = s0 && s0.closest('label'), lin = lb && lb.parentNode; if (!lin) return;
    var LS = esc(lb.getAttribute('style') || ''), SS = esc(s0.getAttribute('style') || ''); /* o mesmo desenho dos campos do painel (Regime, Conta bancária, Centro de custo, Comparativo) */
    var p1 = DRE.per, opc = function (n) { var L = n === 2 ? [['anterior', 'Período anterior'], ['ano', 'Mesmo período do ano anterior'], ['pers', 'Personalizado']] : [['', 'Não comparar'], ['anterior', 'Dois períodos antes'], ['ano', 'Dois anos antes'], ['pers', 'Personalizado']];
      return L.map(function (o) { var iv = o[0] && o[0] !== 'pers' ? perN(n, copia2(DRE.ras, (function () { var z = {}; z['p' + n] = o[0]; return z; })())) : null;
        return '<option value="' + o[0] + '"' + (DRE.ras['p' + n] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + (iv ? ' (' + esc(resumo(iv)) + ')' : '') + '</option>'; }).join(''); };
    var bloco = function (n) { var t = DRE.ras['p' + n], iv = perN(n, DRE.ras), h = '<label style="' + LS + '"><span>' + (n === 2 ? 'Período 2' : 'Período 3 (opcional)') + '</span><select style="' + SS + '" data-dre-pn="' + n + '" aria-label="' + (n === 2 ? 'Período 2' : 'Período 3') + '">' + opc(n) + '</select></label>';
      if (t === 'pers') h += '<div style="' + LS + '"><span>Datas ' + n + '</span><span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8)"><input type="date" style="' + SS + '" data-dre-pd="' + n + '" aria-label="Data inicial do Período ' + n + '" min="' + limite() + '" max="' + hoje() + '" value="' + esc(DRE.ras['p' + n + 'de'] || '') + '"><span>até</span>' +
        '<input type="text" readonly tabindex="-1" aria-label="Data final do Período ' + n + ', calculada automaticamente" title="Calculado automaticamente — mesma duração (em dias) do Período 1" placeholder="automático" value="' + (iv && iv.ate ? br(iv.ate) : '') + '" style="' + SS + ';width:calc(var(--md-sys-space-24) * 5);color:var(--texto-secundario);background:var(--fundo-sutil)">' +
        (sobrepoe(iv, p1) ? '<span role="img" aria-label="' + SOBREPOE + '" title="' + SOBREPOE + '" style="display:inline-flex;color:var(--atencao-texto)">' + ALERTA() + '</span>' : '') + '</span></div>';
      else if (sobrepoe(iv, p1)) h += '<span role="img" aria-label="' + SOBREPOE + '" title="' + SOBREPOE + '" style="display:inline-flex;color:var(--atencao-texto)">' + ALERTA() + '</span>';
      return h; };
    var html = '<div data-dre-cmp="' + esc(chave) + '" style="display:flex;flex-wrap:wrap;align-items:center;gap:var(--md-sys-space-12) var(--md-sys-space-16);margin-top:var(--md-sys-space-12)">' + bloco(2) + bloco(3) + tri('Comparação', DICA_CMP) + '</div>';
    if (ln) { var foco = document.activeElement, fk = foco && foco.closest && ln.contains(foco) ? (foco.getAttribute('data-dre-pn') ? '[data-dre-pn="' + foco.getAttribute('data-dre-pn') + '"]' : foco.getAttribute('data-dre-pd') ? '[data-dre-pd="' + foco.getAttribute('data-dre-pd') + '"]' : '') : '';
      ln.outerHTML = html; if (fk) { var nf = w.querySelector('[data-dre-cmp] ' + fk); if (nf) nf.focus(); } return; }
    lin.insertAdjacentHTML('afterend', html); }
  function dicaRot(s, rot, tx) { var l = s.closest('label'); if (!l || l.querySelector('.ds-trico-bt')) return; var n = [].filter.call(l.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim() === rot; })[0];
    var w = document.createElement('span'); w.style.cssText = 'display:inline-flex;align-items:center'; w.innerHTML = esc(rot) + tri(rot, tx); if (n) l.replaceChild(w, n); else l.insertBefore(w, s); }

  /* ---------- «Localizar categoria…» na busca da barra (DJS:2330-2400) ---------- */
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[\d.\s-]+/, '').trim(); }
  function busca(pg) {
    var i = pg.querySelector('.mt-barra input[data-tr-busca]'); if (!i) return;
    if (!i.hasAttribute('data-dre-bu')) { i.setAttribute('data-dre-bu', ''); i.placeholder = 'Localizar categoria…'; i.setAttribute('aria-label', 'Localizar categoria na tabela'); i.value = DRE.q;
      var l = i.closest('label'); if (l) l.insertAdjacentHTML('afterend', '<span data-dre-bw="" style="display:' + (DRE.q ? 'inline-flex' : 'none') + ';align-items:center;gap:var(--md-sys-space-4)"><span data-dre-bc="" role="status" aria-live="polite" style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario);white-space:nowrap"></span>' +
        '<button type="button" data-dre-bn="-1" aria-label="Resultado anterior (Shift+Enter)" title="Resultado anterior (Shift+Enter)"><span style="display:inline-flex;transform:rotate(180deg)">' + A.ic('chevron') + '</span></button>' +
        '<button type="button" data-dre-bn="1" aria-label="Próximo resultado (Enter)" title="Próximo resultado (Enter)">' + A.ic('chevron') + '</button>' +
        '<button type="button" data-dre-bx="" aria-label="Limpar (Esc)" title="Limpar (Esc)"><span aria-hidden="true">×</span></button></span>'); } }
  function linhas(pg) { return [].slice.call(pg.querySelectorAll('[data-dre-sec] tr[data-dre-l]')); }
  /* destaca os resultados; anda = ir ao próximo (1) ou ao anterior (-1), abrindo a principal recolhida e rolando até ele */
  function marca(pg, anda) {
    var q = norm(DRE.q), L = linhas(pg), achou = q ? L.filter(function (r) { return norm(r.getAttribute('data-dre-nome')).indexOf(q) >= 0; }) : [];
    L.forEach(function (r) { var on = achou.indexOf(r) >= 0; r.style.background = on ? 'var(--atencao-fundo)' : ''; r.style.outline = ''; });
    if (!achou.length) DRE.bi = -1; else if (anda) DRE.bi = DRE.bi < 0 ? (anda > 0 ? 0 : achou.length - 1) : (DRE.bi + anda + achou.length) % achou.length; else if (DRE.bi >= achou.length) DRE.bi = -1;
    var cur = DRE.bi >= 0 ? achou[DRE.bi] : null;
    if (cur) { var de = cur.getAttribute('data-dre-de'); if (de && !DRE.ab[de]) abre(pg, de, true); cur.style.outline = '2px solid var(--borda-foco)'; cur.style.outlineOffset = '-2px'; if (anda) cur.scrollIntoView({ block: 'center' }); }
    var bc = pg.querySelector('[data-dre-bc]'), bw = pg.querySelector('[data-dre-bw]');
    if (bw) bw.style.display = q ? 'inline-flex' : 'none';
    if (bc) bc.textContent = !q ? '' : !achou.length ? 'Nenhum' : cur ? (DRE.bi + 1) + ' de ' + achou.length : achou.length + (achou.length === 1 ? ' resultado' : ' resultados');
    [].forEach.call(pg.querySelectorAll('[data-dre-bn]'), function (b) { b.disabled = !achou.length; b.setAttribute('aria-disabled', String(!achou.length)); }); }
  function abre(pg, k, sim) { DRE.ab[k] = sim; var b = pg.querySelector('[data-dre-ab="' + CSS.escape(k) + '"]');
    if (b) { b.setAttribute('aria-expanded', String(sim)); var s = b.querySelector('[data-dre-seta]'); if (s) s.textContent = sim ? '▾' : '▸'; }
    [].forEach.call(pg.querySelectorAll('tr[data-dre-de="' + CSS.escape(k) + '"]'), function (r) { r.hidden = !sim; }); }

  function pagina() { var t = A.E().tela; return t && t.id === ID ? document.querySelector('#conteudo [data-rel-pag="' + ID + '"]') : null; }
  function pinta() {
    var pg = pagina(); if (!pg) return;
    sincroniza(); periodo(pg);
    if (!pg.hasAttribute('data-dre')) { if (!monta(pg)) return; pg.setAttribute('data-dre', ''); atualiza(pg);
      if (DRE.volta) { var vt = DRE.volta; DRE.volta = null; carregar(); setTimeout(function () { if (pagina()) detAbre(vt.v, vt.pag); }, 420); } }
    filtros(pg); busca(pg); }


  /* ---------- o detalhamento dos lançamentos (LOTE 5b2a): mora em sob-demanda/dre-det.js (RG-3, #1211-discovery-4), pedido logo que este arquivo carrega ----------
     Aqui ficam o botão do valor (vbt), que a tabela desenha, e a porta de entrada: um clique antes de o arquivo chegar fica na fila e abre quando ele carrega */
  var DETQ = null;
  function vbt(txt, lado, mae, filha, col) { var nome = filha === '*' ? 'Sem categoria detalhada' : filha || mae || 'Sem categoria';
    return '<button type="button" data-dre-v="' + esc([lado, mae, filha, col].join('|')) + '" aria-label="Ver os lançamentos de ' + esc(nome) + ': ' + txt + '" title="Ver os lançamentos" style="cursor:pointer;font:inherit;color:inherit;background:none;border:0;padding:0;text-decoration:underline dotted;text-underline-offset:3px">' + txt + '</button>'; }
  function detAbre(v, pag) { if (M.dreDet) { M.dreDet.abre(v, pag); return; } DETQ = [v, pag]; if (M.sob) M.sob('dreDet', 'dre-det'); }
  /* ---------- cliques e teclas ----------
     Os ouvintes da janela, em captura, estão no 08h2 (MOTOR_EXT.dreApi): o motor carrega antes do Topo de relatório (componentes/topo-relatorio.js), que também ouve a
     janela em captura e trataria os botões do painel de Filtros e a busca da barra como dele. Aqui se decide o que é da DRE; o resto segue para ele e para o 14-relatorios */
  function para(e) { e.stopImmediatePropagation(); e.preventDefault(); }
  function clique(e, pg, t) { var b;
    if ((b = t.closest('.ds-trico-bt'))) { para(e); P.dica(b); return; } /* a dica do núcleo, aberta daqui: o Topo (no painel) e o 14-relatorios (no resto da foto) leriam o botão como «em migração» */
    if (!t.closest('.ds-trico')) P.dica(null);
    if ((b = t.closest('[data-rel-per] [data-agm-m]'))) { para(e); var tp = b.getAttribute('data-dre-m') || 'mes', h = hoje(), ref = h >= DRE.per.de && h <= DRE.per.ate ? h : DRE.per.de; poe(tp, ref); carregar(); P.redesenha(); return; }
    if ((b = t.closest('[data-rel-per] [data-agm-nav]'))) { para(e); var n = +b.getAttribute('data-agm-nav') < 0 ? -1 : 1; if (!podeIr(n)) return; var r = vizinho(n); poe(DRE.modo === 'pers' ? 'mes' : DRE.modo, r.de); carregar(); P.redesenha(); return; }
    if (t.closest('[data-rel-per] [data-agm-hoje]')) { para(e); poe(DRE.modo === 'pers' ? 'mes' : DRE.modo, hoje()); carregar(); P.redesenha(); return; }
    if ((b = t.closest('[data-dre-ab]'))) { para(e); var k = b.getAttribute('data-dre-ab'); abre(pg, k, !DRE.ab[k]); return; }
    if ((b = t.closest('tr[data-dre-mae]')) && !t.closest('button, a, input, select')) { para(e); var km = b.getAttribute('data-dre-mae'); abre(pg, km, !DRE.ab[km]); return; } /* 5b2c (volta da conferência): a linha inteira da principal abre e fecha, como a produção (bindExpandCollapse, DJS:1269); o valor dela não detalha (DJS:2483) */
    if ((b = t.closest('[data-dre-exp]'))) { para(e); var on = b.getAttribute('data-dre-exp') === '1'; [].forEach.call(pg.querySelectorAll('[data-dre-ab]'), function (x) { abre(pg, x.getAttribute('data-dre-ab'), on); }); marca(pg, false); return; }
    if ((b = t.closest('[data-dre-bn]'))) { para(e); marca(pg, +b.getAttribute('data-dre-bn')); return; }
    if (t.closest('[data-dre-ir="classificar"]')) { para(e); P.abre('config-categorias-financeiras'); return; }
    if ((b = t.closest('[data-dre-v]'))) { para(e); detAbre(b.getAttribute('data-dre-v')); return; }
    if ((b = t.closest('[data-dre-cat]'))) { para(e); detAbre(b.getAttribute('data-dre-cat') + '|||' + (DRE.ap.comp === 'prevreal' && DRE.ap.regime === 'caixa' ? 1 : 0)); return; } /* «Categorizar →»: o detalhamento de «Sem categoria» daquele lado, no período principal; no Previsto vs Realizado, o lado em que o aviso foi contado (DJS:1394 e 2499-2508): em Competência, o Previsto (as contas), em Caixa, o Realizado (as baixas) */
    if (t.closest('[data-dre-aplica]')) { para(e); if (DRE.ras.comp === 'on') { var falta = [2, 3].filter(function (n) { return DRE.ras['p' + n] === 'pers' && !DRE.ras['p' + n + 'de']; })[0];
        if (falta) { M.aviso('Escolha a data inicial do Período ' + falta + '.'); var di = pg.querySelector('[data-dre-pd="' + falta + '"]'); if (di) di.focus(); return; } }
      DRE.ap = copia(DRE.ras); carregar(); P.redesenha(); return; }
    if (t.closest('[data-dre-limpa]')) { para(e); DRE.ap = copia(PADRAO); DRE.ras = copia(PADRAO); DRE.q = ''; DRE.bi = -1; poe('mes', hoje()); carregar(); P.redesenha(); return; } /* o padrão: Competência, Este mês, todas as contas e todos os centros, sem comparar; esvazia a busca (DJS:2390-2420, limparFiltrosDre, AT-1201) */
    if (t.closest('[data-dre-bx]')) { para(e); limpaBusca(pg); return; }
  }
  function ev(e) {
    var pg = pagina(), t = e.target; if (!pg || !t || !t.closest) return;
    if (M.dreDet && M.dreDet.aberto() && (t.closest('.ds-dialogo-veu[data-dre-det]') || (e.type === 'keydown' && e.key === 'Escape'))) { M.dreDet.ev(e, t); return; } /* a janela fica fora da página (no body) */
    if (!pg.contains(t)) return;
    if (e.type === 'click') { clique(e, pg, t); return; }
    if (e.type === 'change' || (e.type === 'input' && t.matches('[data-dre-pd]'))) { var w = pg.querySelector('[data-tr-filw]');
      if (t.matches('select[data-rb-f]')) { e.stopImmediatePropagation(); DRE.ras[t.getAttribute('data-rb-f')] = t.value; if (w) linhaCmp(w); }
      else if (t.matches('[data-dre-pn]')) { e.stopImmediatePropagation(); DRE.ras['p' + t.getAttribute('data-dre-pn')] = t.value; if (w) linhaCmp(w); }
      else if (t.matches('[data-dre-pd]')) { e.stopImmediatePropagation(); if (e.type === 'change') { var v = t.value; if (v && (v < limite() || v > hoje())) { t.value = DRE.ras['p' + t.getAttribute('data-dre-pd') + 'de'] || ''; return; } /* fora de min e max: o calendário da produção não aceita o dia, e a data volta à anterior */
        DRE.ras['p' + t.getAttribute('data-dre-pd') + 'de'] = v; if (w) linhaCmp(w); } }
      return; } /* vale no «Aplicar» */
    if (!t.matches('[data-dre-bu]')) return;
    if (e.type === 'input') { e.stopImmediatePropagation(); DRE.q = t.value; DRE.bi = -1; marca(pg, false); return; } /* enquanto digita, destaca e conta; a tela não rola */
    if (e.key === 'Enter') { para(e); marca(pg, e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape') { para(e); limpaBusca(pg); } }
  function limpaBusca(pg) { var i = pg.querySelector('[data-dre-bu]'); if (i) { i.value = ''; i.focus(); } DRE.q = ''; DRE.bi = -1; marca(pg, false); }

  M.perLim = M.perLim || {}; M.perLim[ID] = function () { return { min: limite(), max: hoje() }; }; /* o calendário do período desliga os dias fora disso (01-nucleo, perDialogo) */
  window.addEventListener('hashchange', function () { if (DRE.volta && !/^#(relatorio-dre|detalhe\/)/.test(location.hash)) DRE.volta = null; }); /* saiu da conta para outra tela: a volta ao detalhamento não vale mais */
  /* ---------- 5b2c · exportar (DJS:1477-1546; DPR:100-105) ----------
     «Exportar em Excel» e «Exportar em PDF», no «Mais opções» do Topo de relatório. O arquivo leva o que está aplicado (regime, período, conta, centro, modo
     e as categorias abertas), não o que mudou sem «Aplicar». O nome é o da produção: DRE-Gerencial-<Competencia ou Caixa>-aaaa-mm-dd-aaaa-mm-dd.xlsx (ou .pdf),
     com as datas do período principal. Avisos da produção: «Aguarde a DRE carregar para exportar.» e «Arquivo "<nome>" sendo gerado.», que não dispara duas
     vezes; ao terminar, o padrão do protótipo (05j): o arquivo fica no sino, em Download. Falha: ?exemplo=exportar-falha dá a mensagem genérica da produção.
     O gancho é o que o Topo já chama antes do aviso capturado (M.relEstadoMenu; componentes/topo-relatorio.js e 14-relatorios.js ficam como estão) */
  var EXP = 0;
  function exporta(rot) { var pdf = /PDF$/.test(rot);
    if (DRE.carrega || !DRE.per) { M.aviso('Aguarde a DRE carregar para exportar.'); return; }
    if (EXP) return; EXP = 1;
    var nome = 'DRE-Gerencial-' + (DRE.ap.regime === 'caixa' ? 'Caixa' : 'Competencia') + '-' + DRE.per.de + '-' + DRE.per.ate + (pdf ? '.pdf' : '.xlsx');
    M.aviso('Arquivo "' + nome + '" sendo gerado.');
    setTimeout(function () { EXP = 0;
      if (/[?&]exemplo=exportar-falha\b/.test(location.search + location.hash)) M.aviso('Não foi possível gerar o arquivo. Tente novamente.');
      else M.aviso('Arquivo ' + nome + ' gerado. Ele fica no sino, em Download.'); }, 1200); }
  if (M.relEstadoMenu && !M.relEstadoMenu.dre) { var rem0 = M.relEstadoMenu; M.relEstadoMenu = function (id, rot) { if (id === ID && /^Exportar em (Excel|PDF)$/.test(rot)) { exporta(rot); return true; } return rem0.apply(this, arguments); }; M.relEstadoMenu.dre = 1; }
  /* LOTE 5c: o relatório de Centros de custo (sob-demanda/centros.js) usa o mesmo dado de exemplo, a mesma soma e o mesmo desenho (MOTOR_EXT.dre.api; o gráfico do 5c2 usa o eixo e a marca da legenda deste; o detalhamento do 5c3, os lançamentos e as contas deste); o «sem centro» acima conta os centros inativos como centro */
  M.dre = { pinta: pinta, ev: ev, api: { SEM: SEM, AUTO: AUTO, CEN: CEN, soma: soma, cad: cad, hash: hash, num: num, brl: brl, pct: pct, br: br, iso: iso, dim: dim, ym: ym, hoje: hoje, uni: uni, MESES: MESES, TX: TX,
    tri: tri, dicaRot: dicaRot, cartao: cartao, para: para, norm: norm, VERDE: VERDE, VERM: VERM, CINZA: CINZA, ROXO: ROXO, S_CEL: S_CEL, S_TH: S_TH, S_TOT: S_TOT, S_FIM: S_FIM, S_PEQ: S_PEQ, S_SEC: S_SEC, eixo: eixo, passo: passo, marca: marcaCor, S_TXG: S_TXG,
    lancs: function () { return M.dreDet ? M.dreDet.lancs.apply(null, arguments) : []; }, contaDe: function () { return M.dreDet ? M.dreDet.contaDe.apply(null, arguments) : null; }, resumo: resumo,
    /* para o sob-demanda/dre-det.js */
    A: A, P: P, esc: esc, DRE: DRE, filtro: filtro, CTA: CTA, dd: dd, isoD: isoD, mesV: mesV, fatias: fatias, perN: perN, copia2: copia2, cor: cor,
    detFila: function () { var q = DETQ; DETQ = null; return q; } } };
  pinta();
  if (M.sob) M.sob('dreDet', 'dre-det');
  if (A.E().tela && A.E().tela.id === 'relatorio-centros' && M.sob) M.sob('centros', 'centros'); /* aberto pelo relatório de Centros: o 08h2 só o pede depois que este arquivo carregou */
})();
