/* ===== cobranca-recorrente-1 (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026): o primeiro carregamento volta ao teto de 4,63 MB (#1112-discovery-7 e -8).
   A cobrança recorrente (o contrato de hoje; até 12/12 nos módulos 08s a 08x do motor) mora em três arquivos de até 100 KB (RG-3), carregados em cadeia quando a lista,
   a página ou o cadastro abre: este (a lista e a página, eram 08s e 08t), cobranca-recorrente-2.js (as janelas e a parcela, 08u e 08v) e cobranca-recorrente-3.js (a nota e o
   cadastro, 08w e 08x). O gancho fica em motor/08s-financeiro-cobranca-recorrente-ganchos.js: segura o pedido da lista e do cadastro, pinta de novo a página e registra os
   ouvintes e os encadeamentos do MOTOR_EXT na mesma ordem e no mesmo momento de antes; daqui vai só a função. O código é o mesmo dos módulos, na mesma ordem. O que ele usa do
   motor chega pela ponte window.MOTOR_EXT.crecApi (copiado ao carregar; FILJ é lido na hora); o que um arquivo usa do outro passa por window.MOTOR_EXT.crecNS.
   Regras: contratos.feature e detalhe-contrato.feature.
   Nos comentários, 08s a 08x são os módulos de antes, que viraram seções: 08s (financeiro-cobranca-recorrente) e 08t (-pagina) em cobranca-recorrente-1.js;
   08u (-janelas) e 08v (-parcela) em cobranca-recorrente-2.js; 08w (-nota) e 08x (-cadastro) em cobranca-recorrente-3.js. */
(function () { 'use strict'; var XM = window.MOTOR_EXT, RCX = XM && XM.crecApi; if (!RCX || XM.crec1) return;
  var NS = XM.crecNS = XM.crecNS || { ev: [] };
  function crecEv(i, f) { NS.ev[i] = f; } /* o ouvinte fica registrado no motor, na ordem de antes; daqui vai só a função */
  var MA = RCX.api();
  var $ = MA.$, ACB = MA.ACB, D = MA.D, E = MA.E, FIL = MA.FIL, FILS = MA.FILS, FX_VEUS = MA.FX_VEUS, NENHUM = MA.NENHUM, PER = MA.PER, V = MA.V, acxAviso = MA.acxAviso, acxLote = MA.acxLote,
    conteudo = MA.conteudo, detAvisa = MA.detAvisa, detCopia = MA.detCopia, esc = MA.esc, filPassa = MA.filPassa, finBRL = MA.finBRL, fxVeu = MA.fxVeu, fxVeuFecha = MA.fxVeuFecha, ic = MA.ic,
    pega = MA.pega, perHoje = MA.perHoje, LA = MA.LA, laFecha = MA.laFecha, laLimpa = MA.laLimpa, perPassa = MA.perPassa, stCss = MA.stCss, triBt = MA.triBt;
  /* o que vem dos arquivos de depois: chamado só em uso, quando os três já chegaram */
  function crvTrata() { return NS.crvTrata.apply(this, arguments); }
  function crvVai() { return NS.crvVai.apply(this, arguments); }
  function crwAbre() { return NS.crwAbre.apply(this, arguments); }
  function filj() { return RCX.filj(); } /* o motor só carrega telas/filtros.json com a primeira lista: lido na hora */
  /* ===== financeiro-cobranca-recorrente ===== Financeiro › Cobranças recorrentes: o contrato da produção em tela própria (D-96 do PM do Financeiro,
     09/12/2026; nome provisório). Dado em dados.json › financeiro.cobrancasRecorrentes; tela em telas/cobrancas-recorrentes.json; página em
     telas/detalhe-cobranca-recorrente.json. Regras: contratos.feature e detalhe-contrato.feature (cenários @COM-2), lidas com a D-87: o que a
     produção não tem não entra (status Ativo, Suspenso e Encerrado, como StatusContratoModel.TextoSelo; «Parcela», como a produção diz).
     O que este módulo faz na lista:
     (1) o seletor de período da faixa e o Agrupar ficam, como nas outras telas do Financeiro: são recursos gerais das listas do núcleo (D-104, 09/12/2026);
     (2) «Mais opções» da barra com Importar, Exportar, Exportar parcelas (Index.cshtml: Importar contratos, Exportar contratos e Exportar parcelas)
         e «Ação em lote» (o caminho do 2.0 para as Ações em massa da produção, acoesEmMassaFinanceiro.js:3-4);
     (3) o painel de Filtros da produção (Index.cshtml:110-215; FiltroContratoDTO.cs:26-60), na ordem dela. Situação financeira, Status, Destinatários,
         Responsável, Centro de custo e Pendências vêm de telas/filtros.json; código, cliente, CPF/CNPJ, datas e valor saem do dado. Cada campo
         preenchido vira um filtro do núcleo (FIL/FILJ, 01b), e o botão conta como nas outras telas (filN);
     (4) a etiqueta do card na cor neutra (no Financeiro a etiqueta é vermelha, financeiro.css) e a vigência que termina em até 30 dias em destaque,
         como a ct-vigencia-fim da produção (contratoLista.js). */
  var CRR_ID = 'cobrancas-recorrentes', CRR = { filAb: false, fil: {}, rasc: null, mais: false, ord: 0 };
  var CRR_SEL = ['Situação financeira', 'Status', 'Destinatários da cobrança', 'Pendências'], CRR_MULT = { 'Responsável': 'Responsáveis', 'Centro de custo': 'Centro de custo' };
  function crrNaLista() { return !!E.tela && E.tela.id === CRR_ID; }
  function crrRecs() { return pega(D, 'financeiro.cobrancasRecorrentes') || []; }
  function crrIso(br) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(String(br || '').trim()); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function crrDig(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }
  function crrNum(s) { var x = String(s == null ? '' : s).trim(); if (!x) return null; x = x.replace(/[^\d,.-]/g, ''); if (x.indexOf(',') >= 0) x = x.replace(/\./g, '').replace(',', '.'); var n = parseFloat(x); return isNaN(n) ? null : n; }
  /* 12/12 (volta 33): Mínimo e Máximo com a máscara monetária da produção (Index.cshtml:140-143, classe monetario: «000.000.000.000.000,00», da direita); «1.000» não vira mais 1 */
  function crrMoeda(v) { var d = String(v == null ? '' : v).replace(/\D/g, ''); while (d.length > 3 && d.charAt(0) === '0') d = d.slice(1); d = d.slice(0, 17); return d.length <= 2 ? d : d.slice(0, -2).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + d.slice(-2); }
  /* 12/12 (volta 34): a lista abre pelo início da vigência, do mais recente para o mais antigo, como a produção (contratos.js:661, order [[7, "desc"]]; ContratoQueries.cs:339);
     o «Ordenar por» da barra passa a ordenar (antes não fazia nada); o empate, pelo código mais novo.
     13/12 (D-111, item 63 de a-definir-COM-2): cada coluna da produção nos dois sentidos, como opção do «Ordenar por» (ContratoQueries.cs:330-360: código, cliente, valor,
     situação financeira, SLA, início e fim da vigência); a 1ª opção é a ordem de abertura da produção */
  var CRR_ORD_DESC = [1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];
  function crrOrdena(L) { if (!L || !L.sort) return; var o = CRR.ord || 0, cod = function (c) { return +crrDig((c.d || {}).id) || 0; }, cmp = function (x, y) { return x < y ? -1 : x > y ? 1 : 0; },
      txt = function (f) { return function (c) { return String((c.d || {})[f] || ''); }; }, ini = function (c) { return crrIso(((c.d || {}).cad || {}).ini); }, val = function (c) { return +(c.d || {}).valorN || 0; },
      sla = function (c) { return +crrDig(((c.d || {}).cad || {}).sla) || 0; }, fim = function (c) { return crrIso(((c.d || {}).cad || {}).fim); },
      k = [ini, ini, cod, cod, txt('cli'), txt('cli'), val, val, txt('sitFin'), txt('sitFin'), sla, sla, fim, fim][o] || ini, tx = o === 4 || o === 5 || o === 8 || o === 9;
    L.sort(function (a, b) { var x = k(a), y = k(b), r = tx ? x.localeCompare(y, 'pt-BR', { sensitivity: 'base' }) : cmp(x, y); return (CRR_ORD_DESC[o] ? -r : r) || cod(b) - cod(a); }); }
  function crrCss() { if (document.getElementById('crr-estilo')) return; var s = document.createElement('style'); s.id = 'crr-estilo'; s.textContent = [
    '#conteudo:has([data-r122-linha="cobrancas-recorrentes"]) [data-v1-org] [data-ds-zona="alertas"] .mt-et[data-tag]{background:var(--fundo-sutil);color:var(--texto-principal);box-shadow:inset 0 0 0 1px var(--borda-sutil)}',
    '#conteudo [data-ds-zona="celula"][data-tipo="vigencia-fim"]>span:first-child{color:var(--status-amarelo-texto);font-weight:600}',
    '.crr-fil{box-sizing:border-box;margin:0 0 var(--md-sys-space-16);padding:var(--md-sys-space-16);background:var(--fundo-superficie);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium)}',
    '.crr-fil-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--md-sys-space-16) var(--md-sys-space-24);align-items:start}',
    '.crr-fil-col{display:flex;flex-direction:column;gap:var(--md-sys-space-12)}',
    '.crr-fil .ds-grupo{margin:0}',
    '.crr-fil .crr-par{display:grid;grid-template-columns:1fr 1fr;gap:var(--md-sys-space-8)}',
    '.crr-fil-rod{display:flex;justify-content:flex-end;gap:var(--md-sys-space-8);margin-top:var(--md-sys-space-16)}',
    '.crr-imp .crr-imp-l{display:flex;flex-direction:column;gap:var(--md-sys-space-4);margin-top:var(--md-sys-space-16)}',
    '.crr-imp .crr-imp-m{display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-12);margin-top:var(--md-sys-space-8)}',
    '.crr-imp .crr-res-tab{margin-top:var(--md-sys-space-8)}.crr-imp .crr-res-av{margin-top:var(--md-sys-space-16)}.crr-imp .crr-res-falhas{color:var(--risco-texto)}' /* o número de avisos fica na cor do texto: o --atencao-texto sobre branco dá 1,92:1 */
  ].join('\n'); document.head.appendChild(s); }

  /* (3) os filtros. Os campos que saem do dado entram no núcleo com nome interno («crr:…», que a busca da barra não sugere) e uma opção só («v»)
     com os cards que passam; os de lista (Responsável, Centro de custo) juntam as opções marcadas */
  function crrOps(k) { var j = filj() && filj()[CRR_ID]; return j && j.f && j.f[k] ? Object.keys(j.f[k]).filter(function (o) { return o !== 'v'; }) : []; }
  function crrCasa(r, F) { var R = [], c = r.cad || {};
    if (String(F.cod || '').trim()) { var cs = F.cod.split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); R.push(['Código', cs.indexOf(String(r.id).toLowerCase()) >= 0 || cs.indexOf(crrDig(r.id)) >= 0]); }
    if (F.cli) R.push(['Cliente', r.cli === F.cli]);
    if (crrDig(F.doc)) R.push(['CPF / CNPJ', crrDig(r.doc).indexOf(crrDig(F.doc)) >= 0]);
    var vm = crrNum(F.vDe) || null, vx = crrNum(F.vAte) || null; /* 12/12 (volta 33): 0 é sem limite, como a produção (ContratoExpressions.cs:100-101) */ if (vm != null || vx != null) R.push(['Valor', (vm == null || r.valorN >= vm) && (vx == null || r.valorN <= vx)]);
    var ini = crrIso(c.ini), fim = crrIso(c.fim), cad = crrIso(c.criado);
    if (F.pDe || F.pAte) R.push(['Período do contrato', (!F.pDe || ini >= F.pDe) && (!F.pAte || fim <= F.pAte)]); /* D-105 item 7 (10/12): a vigência inteira dentro do período, como a produção (auvo.internal ContratoExpressions.cs:92-93: DataInicioVigencia >= início e DataFimVigencia <= fim); antes, a vigência que cruzava o período */
    if (F.fDe || F.fAte) R.push(['Fim da vigência', (!F.fDe || fim >= F.fDe) && (!F.fAte || fim <= F.fAte)]);
    if (F.cDe || F.cAte) R.push(['Data de cadastro', (!F.cDe || cad >= F.cDe) && (!F.cAte || cad <= F.cAte)]);
    return R; }
  function crrFilAplica() { var j = filj()[CRR_ID] = filj()[CRR_ID] || { f: {} }, F = CRR.fil, fl = FIL[CRR_ID] = FIL[CRR_ID] || {};
    Object.keys(j.f).forEach(function (k) { if (k.indexOf('crr:') === 0) { delete j.f[k]; delete fl[k]; } });
    var por = {}; crrRecs().forEach(function (r) { crrCasa(r, F).forEach(function (x) { var k = 'crr:' + x[0]; por[k] = por[k] || []; if (x[1]) por[k].push('recorrente:' + r.id); }); });
    Object.keys(por).forEach(function (k) { j.f[k] = { v: por[k] }; fl[k] = 'v'; });
    CRR_SEL.forEach(function (k) { if (F[k]) fl[k] = F[k]; else delete fl[k]; });
    Object.keys(CRR_MULT).forEach(function (k) { var jk = CRR_MULT[k], vs = F[k] || [], ch = []; delete fl[jk]; /* a escolha única que a busca da barra liga */
      if (!vs.length) return; vs.forEach(function (v) { ((j.f[jk] || {})[v] || []).forEach(function (c) { if (ch.indexOf(c) < 0) ch.push(c); }); });
      j.f['crr:' + k] = { v: ch }; fl['crr:' + k] = 'v'; });
    Object.keys(FILS).forEach(function (x) { if (x.indexOf(CRR_ID + '|') === 0) delete FILS[x]; }); }
  /* o rascunho do painel: o que está aplicado, inclusive o que o indicador ou a busca ligaram */
  function crrRascDe() { var R = JSON.parse(JSON.stringify(CRR.fil)), fl = FIL[CRR_ID] || {};
    CRR_SEL.forEach(function (k) { R[k] = fl[k] || ''; });
    Object.keys(CRR_MULT).forEach(function (k) { var jk = CRR_MULT[k]; if (fl[jk]) R[k] = [fl[jk]]; else if (!fl['crr:' + k]) R[k] = []; }); return R; }
  function crrPainel() { var R = CRR.rasc || (CRR.rasc = crrRascDe());
    var cp = function (id, rot, campo, apoio) { return '<div class="cr-c"><label class="lb" for="' + id + '">' + esc(rot) + '</label>' + campo + (apoio ? '<small class="ds-campo-apoio" id="' + id + '-a">' + esc(apoio) + '</small>' : '') + '</div>'; };
    var tx = function (id, c, extra) { return '<input type="text" id="' + id + '" data-crr-c="' + c + '" value="' + esc(R[c] || '') + '" autocomplete="off"' + (extra || '') + '>'; };
    var dt = function (id, c) { return '<input type="date" id="' + id + '" data-crr-c="' + c + '" value="' + esc(R[c] || '') + '">'; };
    var de = function (tit, a, b) { return '<fieldset class="ds-grupo"><legend>' + esc(tit) + '</legend><div class="crr-par">' + cp('crr-f-' + a, 'De', dt('crr-f-' + a, a)) + cp('crr-f-' + b, 'Até', dt('crr-f-' + b, b)) + '</div></fieldset>'; };
    var sl = function (id, c, rot, ops, vazio) { return cp(id, rot, '<select id="' + id + '" data-crr-c="' + c + '"><option value="">' + esc(vazio) + '</option>' + ops.map(function (o) { return '<option' + (R[c] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'); };
    var ck = function (c, ops) { return '<fieldset class="ds-grupo"><legend>' + esc(c) + '</legend>' + ops.map(function (o) { return '<label class="cr-chk"><input type="checkbox" style="accent-color:var(--acao-primaria)" data-crr-c="' + c + '" value="' + esc(o) + '"' + ((R[c] || []).indexOf(o) >= 0 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('') + '</fieldset>'; };
    var clis = []; crrRecs().forEach(function (r) { if (clis.indexOf(r.cli) < 0) clis.push(r.cli); }); clis.sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    return '<section class="crr-fil" id="crr-fil" role="region" aria-label="Filtros das cobranças recorrentes"><div class="crr-fil-g"><div class="crr-fil-col">' +
      cp('crr-f-cod', 'Código', tx('crr-f-cod', 'cod', ' aria-describedby="crr-f-cod-a"'), 'Utilize vírgula para buscar por mais de um código') +
      sl('crr-f-cli', 'cli', 'Cliente', clis, 'Selecione') + cp('crr-f-doc', 'CPF / CNPJ', tx('crr-f-doc', 'doc', ' inputmode="numeric"')) +
      '<fieldset class="ds-grupo"><legend>Valor</legend><div class="crr-par">' + cp('crr-f-vDe', 'Mínimo', tx('crr-f-vDe', 'vDe', ' inputmode="decimal"')) + cp('crr-f-vAte', 'Máximo', tx('crr-f-vAte', 'vAte', ' inputmode="decimal"')) + '</div></fieldset>' +
      ck('Responsável', crrOps('Responsáveis')) + '</div><div class="crr-fil-col">' +
      de('Período do contrato', 'pDe', 'pAte') + de('Fim da vigência', 'fDe', 'fAte') + de('Data de cadastro', 'cDe', 'cAte') + '</div><div class="crr-fil-col">' +
      sl('crr-f-sit', 'Situação financeira', 'Situação financeira', crrOps('Situação financeira'), 'Selecione') + sl('crr-f-st', 'Status', 'Status', crrOps('Status'), 'Selecione') +
      sl('crr-f-dest', 'Destinatários da cobrança', 'Destinatários da cobrança', crrOps('Destinatários da cobrança'), 'Todos') + ck('Centro de custo', crrOps('Centro de custo')) +
      sl('crr-f-pend', 'Pendências', 'Pendências', crrOps('Pendências'), 'Todas') +
      '</div></div><div class="crr-fil-rod"><button type="button" class="cr-b0" data-crr-fil-limpa="">Limpar</button><button type="button" class="cr-b1" data-crr-fil-ok="">Buscar</button></div></section>'; }
  /* 12/12: o chip do filtro guardado com nome interno («crr:Cliente: v») diz o que foi escolhido («Cliente: Lima ME»); tirado o chip, o painel esquece o campo (antes, o
     Buscar seguinte ligava de novo o filtro tirado) */
  var CRR_CAMPOS = { 'Código': ['cod'], 'Cliente': ['cli'], 'CPF / CNPJ': ['doc'], 'Valor': ['vDe', 'vAte'], 'Período do contrato': ['pDe', 'pAte'], 'Fim da vigência': ['fDe', 'fAte'], 'Data de cadastro': ['cDe', 'cAte'], 'Responsável': ['Responsável'], 'Centro de custo': ['Centro de custo'] };
  function crrChip(k, v) { if (String(k).indexOf('crr:') !== 0) return null; var n = k.slice(4), F = CRR.fil, d = function (x) { return x ? String(x).split('-').reverse().join('/') : ''; }, rs = function (x) { return crrNum(x) ? 'R$ ' + x : ''; },
      en = function (a, b) { return a && b ? a + ' a ' + b : a ? 'a partir de ' + a : b ? 'até ' + b : ''; },
      tx = { 'Código': F.cod, 'Cliente': F.cli, 'CPF / CNPJ': F.doc, 'Valor': en(rs(F.vDe), rs(F.vAte)), 'Período do contrato': en(d(F.pDe), d(F.pAte)), 'Fim da vigência': en(d(F.fDe), d(F.fAte)), 'Data de cadastro': en(d(F.cDe), d(F.cAte)), 'Responsável': (F['Responsável'] || []).join(', '), 'Centro de custo': (F['Centro de custo'] || []).join(', ') }[n];
    return [n, tx || v]; }
  function crrFilSinc() { var fl = FIL[CRR_ID] || {}, mudou = false; Object.keys(CRR_CAMPOS).forEach(function (n) { if (!fl['crr:' + n]) CRR_CAMPOS[n].forEach(function (c) { if (c in CRR.fil) { delete CRR.fil[c]; mudou = true; } }); }); if (mudou) CRR.rasc = null; }
  function crrRascLe(x) { var R = CRR.rasc = CRR.rasc || crrRascDe(), c = x.getAttribute('data-crr-c');
    if (x.type === 'checkbox') { var A = R[c] = (R[c] || []).filter(function (v) { return v !== x.value; }); if (x.checked) A.push(x.value); } else R[c] = x.value; }

  /* acabamento da lista montada (MOTOR_EXT.depois, 01b): o painel aberto e o botão Filtros que diz se está aberto */
  function crrDepois(t, m) { crrCss(); var bt = m.querySelector('.fin-barra button.fin-txt0'), os = m.querySelector('.fin-barra select[aria-label^="Ordenar por"]');
    if (os) { os.selectedIndex = CRR.ord || 0; var ot = 'Ordenar por: ' + os.value, ol = os.closest('.fin-sel'); os.setAttribute('aria-label', ot); os.title = ot; if (ol) { ol.title = ot; if (CRR.ord) ol.setAttribute('data-mt-escolha', ''); else ol.removeAttribute('data-mt-escolha'); } }
    if (bt) { bt.setAttribute('aria-expanded', String(CRR.filAb)); if (CRR.filAb) bt.setAttribute('aria-controls', 'crr-fil'); else bt.removeAttribute('aria-controls'); }
    var br = m.querySelector('.fin-barra'); if (br && CRR.filAb && !m.querySelector('#crr-fil')) br.insertAdjacentHTML('afterend', crrPainel()); }
  /* D-109: o encadeamento do MOTOR_EXT.depois fica no motor (08s-financeiro-cobranca-recorrente-ganchos.js) e chama NS.depois (fim de cobranca-recorrente-1.js) */

  /* D-96, entrega 4a: os indicadores do alto saem do dado (eram fixos em telas/cobrancas-recorrentes.json), para contar a cobrança recorrente nova, a excluída e a que mudou de status */
  /* D-105 item 7 (10/12, PM do Financeiro): os indicadores seguem a lista: contam só as cobranças recorrentes do período da barra e dos Filtros (o mesmo perPassa e filPassa do núcleo) */
  function crrKpis(F, t) { var B = F && F.linha && F.linha.blocos, L = crrRecs().filter(function (r) { var c = { d: r, chave: 'recorrente:' + r.id }; return !t || perPassa(t, c) && filPassa(t, c); }); if (B) B.forEach(function (b) { if (b.per0 == null) b.per0 = b.per || ''; b.per = b.per0 === 'agora' && t && PER[t.id] ? 'no período' : b.per0; }); /* com período escolhido, o «agora» do indicador vira «no período» */ if (!B || B.length < 5) return; var n = L.length, cnt = function (f) { return L.filter(f).length; }, un = function (k) { return k === 1 ? 'cobrança' : 'cobranças'; }, pl = function (k, a, b) { return k + ' ' + (k === 1 ? a : b); };
    var men = function (l) { return l.reduce(function (s, r) { return s + r.valorN / ((r.cad.parc || {}).passo || 1); }, 0); }, at = cnt(function (r) { return r.st === 'Ativo'; }), su = cnt(function (r) { return r.st === 'Suspenso'; }), en = cnt(function (r) { return r.st === 'Encerrado'; });
    B[0].n = n; B[0].uni = un(n); B[0].rod = pl(at, 'ativa', 'ativas') + ' · ' + pl(su, 'suspensa', 'suspensas') + ' · ' + pl(en, 'encerrada', 'encerradas'); B[0].dica = 'Cobranças recorrentes por status: Ativo ' + at + ', Suspenso ' + su + ', Encerrado ' + en + '. Clique para ver todas.';
    if (B[0].anel && B[0].anel.length === 3) { B[0].anel[0][0] = at; B[0].anel[1][0] = su; B[0].anel[2][0] = en; } B[1].n = finBRL(men(L.filter(function (r) { return r.st !== 'Encerrado'; }))).replace(/^R\$\s*/, '');
    var ina = L.filter(function (r) { return r.sitFin === 'Inadimplente'; }), pe = L.filter(function (r) { return r.pendN; }), vt = L.filter(function (r) { return r.vigTerm; }), np = pe.reduce(function (s, r) { return s + r.pendN; }, 0);
    var br = function (b, k) { b.n = k; b.uni = un(k); if (b.barra && b.barra.length === 2) { b.barra[0][0] = k; b.barra[1][0] = n - k; } };
    br(B[2], ina.length); B[2].rodCrit = finBRL(men(ina)) + ' por mês'; br(B[3], pe.length); B[3].rodCrit = np === 1 ? '1 pendência' : np + ' pendências'; br(B[4], vt.length);
    /* 12/12 (volta 36): o indicador com zero não leva a uma lista vazia; fica cinza e só de leitura, com a frase da produção (contratoLista.js:208-223), e o filtro rápido
       que zerou cai em Todas (08-financeiro.js, montaLista; ContratoListagemQueries.cs:111-115) */
    var zr = function (b, k, fr, di) { if (b.dica0 == null) { b.dica0 = b.dica; b.crit0 = !!b.crit; b.rod0 = b.rod || ''; } b.zero = k ? null : fr; b.crit = k ? b.crit0 : false; b.dica = k ? b.dica0 : di; b.rod = k ? b.rod0 : ''; if (!k) b.rodCrit = ''; };
    zr(B[2], ina.length, 'Todas em dia', 'Nenhuma cobrança inadimplente: todas as cobranças estão em dia.'); zr(B[3], pe.length, 'Boletos e notas em dia', 'Nenhuma cobrança com pendência: boletos e notas em dia.');
    zr(B[4], vt.length, '', 'Nenhuma cobrança com a vigência terminando nos próximos 30 dias.'); }
   /* D-109: o encadeamento do MOTOR_EXT.montaLista fica no motor (ganchos) e chama NS.lista (fim de cobranca-recorrente-1.js) */

  /* (2) Mais opções da barra */
  var CRR_MAIS = ['Importar', 'Exportar', 'Exportar parcelas', 'Ação em lote'];
  function crrMaisFecha(foco) { var x = $('.crr-mais'); if (x) x.remove(); CRR.mais = false; var b = $('#conteudo .fin-barra button.mais'); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function crrExporta() { var n = document.querySelectorAll('#conteudo [data-mt-card]').length; /* planilhaContratos.js: «Gerando a planilha dos {n} contratos filtrados» */
    acxAviso(n === 1 ? 'Gerando a planilha da cobrança recorrente filtrada' : 'Gerando a planilha das ' + n + ' cobranças recorrentes filtradas'); }
  FX_VEUS.push('data-crr-imp'); /* o Tab fica preso no diálogo, como nos outros do Financeiro (08b) */
  function crrImporta() { /* ImportarContratos.cshtml; Translate.resx contratosImportacaoNota */
    fxVeu('data-crr-imp', 'Importar cobranças recorrentes', '<div class="crr-imp"><p class="ds-dialogo-tx">Até 500 cobranças recorrentes por arquivo, com vigência de até 5 anos. Linha com código existente atualiza essa cobrança recorrente; sem código ou com código novo, cria. Para atualizar, exporte as cobranças recorrentes, ajuste a planilha e importe de volta. Clientes, formas de pagamento, categorias e serviços precisam estar cadastrados.</p>' +
      '<div class="crr-imp-m"><span>Planilha modelo para importação</span><button type="button" class="cr-b0" data-crr-imp-modelo="">Download da planilha</button></div>' +
      '<div class="crr-imp-l"><label class="lb" for="crr-imp-arq">Selecione o arquivo de importação</label><input type="file" id="crr-imp-arq" accept=".xlsx"></div></div>',
      '<button type="button" class="cr-b0" data-crr-imp-b="0">Cancelar</button><button type="button" class="cr-b1" data-crr-imp-b="1">Importar planilha</button>', 'dialog', '#crr-imp-arq'); }
  /* D-96 entrega 3b: o Resultado da validação (ResultadoImportacaoContratos.cshtml; planilhaContratos.js:158-352; janela 14 de financeiro/conferencia-tela/d96-janelas-producao.md).
     Aparece quando há falha, aviso ou nada a gravar: o arquivo e o resumo, Falhas e Avisos com Visualizar (Linha, Coluna e Motivo), a planilha com inválidos
     para baixar, o que acontece com a cobrança, e Importar válidos, que grava só as linhas prontas. O protótipo não lê a planilha: o resultado é um exemplo fictício
     (10 linhas, 2 com falha, 1 com aviso), e a cobrança segue a antecedência da geração do documento do protótipo (30 dias no exemplo; segue a automação dos contratos, 08t › crpDiasDoc) */
  var CRR_RES = { falhas: [[4, 'Cliente', 'Cliente não cadastrado. Cadastre o cliente antes de importar.'], [9, 'Data de início', 'Data inválida. Use o formato dd/mm/aaaa.']],
    avisos: [[6, 'Forma de pagamento', 'A conta da forma de pagamento não está vinculada ao AuvoPay: as parcelas dessa linha não geram boleto.']] };
  FX_VEUS.push('data-crr-res');
  function crrResTab(k, L, rot) { var cs = ' style="grid-template-columns:64px 160px minmax(0,1fr)"';
    return '<div class="st-tab crr-res-tab" role="table" id="crr-res-' + k + '" aria-label="' + rot + '" hidden><div class="li-cab" role="row"' + cs + '><span role="columnheader">Linha</span><span role="columnheader">Coluna</span><span role="columnheader">Motivo</span></div>' +
      L.map(function (x) { return '<div class="li-lin" role="row"' + cs + '><span role="cell">' + x[0] + '</span><span role="cell">' + esc(x[1]) + '</span><span role="cell">' + esc(x[2]) + '</span></div>'; }).join('') + '</div>'; }
  function crrResultado(arq) { var F = CRR_RES.falhas, A = CRR_RES.avisos; stCss();
    var lin = function (k, n, rot, L) { return '<div class="crr-imp-m"><span><b class="crr-res-n' + (n ? ' crr-res-' + k : '') + '">' + n + '</b> ' + rot + '</span><button type="button" class="cr-b0" data-crr-res-ver="' + k + '" data-crr-res-rot="' + rot + '" aria-label="Visualizar ' + rot + '" aria-expanded="false" aria-controls="crr-res-' + k + '"' + (n ? '' : ' disabled') + '>Visualizar</button></div>' + (n ? crrResTab(k, L, rot.charAt(0).toUpperCase() + rot.slice(1)) : ''); };
    fxVeu('data-crr-res', 'Resultado da validação', '<div class="crr-imp"><p class="ds-dialogo-tx"><b>' + esc(arq) + '</b></p><p class="ds-dialogo-tx">8 de 10 linhas prontas para importar: 5 cobranças recorrentes novas e 3 atualizadas (1 com aviso). As 2 linhas com falha não serão importadas.</p>' +
      lin('falhas', F.length, F.length === 1 ? 'falha' : 'falhas', F) + lin('avisos', A.length, A.length === 1 ? 'aviso' : 'avisos', A) +
      '<div class="crr-imp-m"><span>Planilha com inválidos</span><button type="button" class="cr-b0" data-crr-res-inv=""' + (F.length ? '' : ' disabled') + '>Baixar</button></div>' +
      '<div class="st-aviso crr-res-av"><p>As 5 cobranças recorrentes novas terão 60 parcelas. Pela configuração de cobrança automática da empresa (30 dias antes do vencimento), 5 boletos e Pix são pedidos ao provedor na importação.</p><p>Nas cobranças recorrentes atualizadas, 14 parcelas a vencer passam ao valor novo e 2 continuam com o valor antigo por já terem boleto ou Pix.</p></div></div>',
      '<button type="button" class="cr-b0" data-crr-res-b="0">Cancelar</button><button type="button" class="cr-b1" data-crr-res-b="1">Importar válidos</button>', 'dialog', '[data-crr-res-b="0"]'); }

  crecEv(0, function (e) { var g = e.target, b; if (!g || !g.closest) return;
    if (g.closest('.ds-dialogo-veu[data-crr-imp]')) {
      if (g.closest('[data-crr-imp-modelo]')) { e.stopImmediatePropagation(); acxAviso('Gerando arquivo para download'); return; }
      if ((b = g.closest('[data-crr-imp-b]'))) { e.stopImmediatePropagation(); if (b.getAttribute('data-crr-imp-b') === '0') { fxVeuFecha('data-crr-imp'); return; }
        var f = $('#crr-imp-arq'); if (!f || !f.files || !f.files.length || !/\.xlsx$/i.test(f.files[0].name)) { acxAviso('Selecione uma planilha .xlsx, no formato do modelo.'); if (f) f.focus(); return; }
        var nm = f.files[0].name; fxVeuFecha('data-crr-imp'); acxAviso('Validando dados da planilha'); setTimeout(function () { crrResultado(nm); }, 600); return; } /* planilhaContratos.js; o resultado vem a seguir (D-96 entrega 3b) */
      if (g.classList.contains('ds-dialogo-veu')) { e.stopImmediatePropagation(); fxVeuFecha('data-crr-imp'); } return; }
    if (g.closest('.ds-dialogo-veu[data-crr-res]')) { e.stopImmediatePropagation();
      if ((b = g.closest('[data-crr-res-ver]'))) { var tb = $('#crr-res-' + b.getAttribute('data-crr-res-ver')), ab = b.getAttribute('aria-expanded') !== 'true'; if (tb) tb.hidden = !ab; b.setAttribute('aria-expanded', String(ab)); b.textContent = ab ? 'Ocultar' : 'Visualizar'; b.setAttribute('aria-label', b.textContent + ' ' + b.getAttribute('data-crr-res-rot')); return; }
      if (g.closest('[data-crr-res-inv]')) { acxAviso('Download iniciado: planilha com as linhas inválidas.'); return; }
      if ((b = g.closest('[data-crr-res-b]'))) { fxVeuFecha('data-crr-res'); if (b.getAttribute('data-crr-res-b') === '1') acxAviso('5 cobranças recorrentes criadas e 3 atualizadas. 5 boletos e Pix pedidos ao provedor.'); return; }
      return; } /* o clique no fundo não descarta a importação */
    if (!crrNaLista()) return;
    if ((b = g.closest('.crr-mais [data-crr-mais]'))) { e.stopImmediatePropagation(); e.preventDefault(); var it = b.getAttribute('data-crr-mais'); crrMaisFecha(it === 'Importar'); /* o foco vai ao Mais opções, e a importação e o resultado o devolvem a ele ao fechar (fxVeu) */
      if (it === 'Importar') return crrImporta(); if (it === 'Ação em lote') return acxLote(); return crrExporta(); }
    if ((b = g.closest('#conteudo .fin-barra button.mais'))) { e.stopImmediatePropagation(); e.preventDefault(); if (CRR.mais) return crrMaisFecha(true); CRR.mais = true; b.setAttribute('aria-expanded', 'true');
      b.insertAdjacentHTML('afterend', '<div class="mt-menu acx-menu crr-mais" role="menu" aria-label="Mais opções">' + CRR_MAIS.map(function (x) { return '<button type="button" role="menuitem" data-crr-mais="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>');
      var p = $('.crr-mais [role=menuitem]'); if (p) p.focus(); return; }
    if (CRR.mais && !g.closest('.crr-mais')) crrMaisFecha();
    if (g.closest('#conteudo .fin-barra button.fin-txt0')) { e.stopImmediatePropagation(); e.preventDefault(); CRR.filAb = !CRR.filAb; CRR.rasc = null; conteudo(); var f0 = CRR.filAb ? $('#crr-f-cod') : $('#conteudo .fin-barra button.fin-txt0'); if (f0) f0.focus(); return; }
    if (g.closest('#crr-fil [data-crr-fil-ok]')) { e.stopImmediatePropagation(); var R = CRR.rasc || crrRascDe(); CRR.fil = JSON.parse(JSON.stringify(R)); crrFilAplica(); CRR.rasc = null; conteudo(); var ok = $('#crr-fil [data-crr-fil-ok]'); if (ok) ok.focus(); return; }
    if (g.closest('#crr-fil [data-crr-fil-limpa]')) { e.stopImmediatePropagation(); CRR.fil = {}; crrFilAplica(); CRR.rasc = null; conteudo(); var lp = $('#crr-fil [data-crr-fil-limpa]'); if (lp) lp.focus(); return; }
  });
  crecEv(1, function (e) { var x = e.target; if (x && x.matches && crrNaLista() && x.matches('#conteudo .fin-barra select[aria-label^="Ordenar por"]')) { CRR.ord = x.selectedIndex; conteudo(); return; } /* volta 34 */
    if (x && x.closest && x.closest('#crr-fil') && x.hasAttribute('data-crr-c')) crrRascLe(x); });
  crecEv(2, function (e) { var x = e.target; if (x && x.closest && x.closest('#crr-fil') && x.hasAttribute('data-crr-c') && x.type !== 'checkbox') { if (/^v(De|Ate)$/.test(x.getAttribute('data-crr-c'))) x.value = crrMoeda(x.value); crrRascLe(x); } });
  crecEv(3, function (e) { var x = e.target;
    if (e.key === 'Enter' && x && x.closest && x.closest('#crr-fil') && x.tagName === 'INPUT' && x.type !== 'checkbox') { e.preventDefault(); var ok = $('#crr-fil [data-crr-fil-ok]'); if (ok) ok.click(); return; }
    if (e.key !== 'Escape') return;
    if ($('.ds-dialogo-veu[data-crr-imp]')) { e.stopImmediatePropagation(); fxVeuFecha('data-crr-imp'); return; }
    if ($('.ds-dialogo-veu[data-crr-res]')) { e.stopImmediatePropagation(); fxVeuFecha('data-crr-res'); return; } /* Esc = Cancelar: descarta a importação */
    if (CRR.mais) { e.stopImmediatePropagation(); crrMaisFecha(true); }
  });

  /* ===== financeiro-cobranca-recorrente-pagina ===== A página da cobrança recorrente (D-96 do PM do Financeiro, 09/12/2026; nome provisório): o que a
     página do contrato da produção mostra (Contrato.cshtml), no molde da página de detalhes do protótipo (ds-referencia/componentes/pagina-detalhes.json):
     abas Resumo · Notas fiscais · Valores · Anexos · Atividades (det-15, det-16, det-17), cadastro no Resumo (det-34) e o aviso no alto do Resumo, como o
     alerta da OS crítica (11-detalhe.js, data-det-bloco="alerta"). O Resumo traz o cadastro (telas/detalhe-cobranca-recorrente.json) e, por este módulo, os
     avisos (_AvisosContrato.cshtml), os blocos Cobrança e Nota fiscal (Configuracoes.cshtml), as Pendências (_PendenciasContrato.cshtml; regra e textos de
     CalculadoraPendenciasContrato.cs e ResumoPendenciasContrato.cs) e as Últimas atividades (det-44). Valores (_ResumoContrato, _BarraParcelas, Recebimentos),
     Notas fiscais (_NotasFiscaisContrato, ResumoNotasContrato.cs) e Atividades (HistoricoContrato) são deste módulo. Textos da produção (Translate.resx), com
     «cobrança recorrente» no lugar de «contrato»; o que o sistema faz sozinho aparece como «Automático» (det-31). Parcelas e notas: dados.json › cad.parc e
     cad.nf, dado fictício conferido com o card (situação financeira, pendências, próxima parcela). Os itens do ⋮ da parcela e as ações que mudam o registro
     abrem as janelas do 08u e do 08v, e «Adicionar nota fiscal de serviço» (NotaFiscal.cshtml, btnAddNotaFiscalServico) abre a Nova nota de serviço com a parcela (08w). Valores traz a
     coluna Retenções só quando alguma parcela tem retenção (Recebimentos.cshtml, contratoPossuiRetencao; A receber = valor menos a retenção) e o quadro
     Observação (Valores.cshtml: «Sem observação», «Adicionar», «Editar», até 10.000 caracteres), editado no próprio bloco. O Excluir do «Mais opções» e do ⋮
     da lista só aparece sem parcela recebida e sem boleto ou Pix ativo (BotoesAcao.cshtml, podeExcluir): é o dado «mais» de cada cobrança. */
  var CRP_OBJ = 'Cobrança recorrente', CRP = { id: null, chip: 'todas', nchip: 'todas', pm: null, disp: {}, dispP: {}, pPag: 0, alvo: null, foco: null, obs: {}, obsEd: null };
  var CRP_DIAS_DOC = 30; /* antecedência da geração do boleto ou Pix na configuração da empresa (DiasAntesVencimento), no exemplo */
  /* entrega 4c: a antecedência vem da automação «Cobrança automática dos contratos» (08y) quando a geração é «Habilitado: Antes da data de Vencimento»; nas outras escolhas fica a do
     exemplo. Com a geração desabilitada, não há pendência de boleto ou Pix atrasado (CalculadoraPendenciasContrato.cs:143-165: configuração desligada, nunca há atraso) */
  function crpDiasDoc() { var o = typeof ACB === 'object' && ACB && ACB.contrato; return o && o.momento === 2 && o.diasGer > 0 ? o.diasGer : CRP_DIAS_DOC; }
  function crpGerLigada() { var o = typeof ACB === 'object' && ACB && ACB.contrato; return !o || o.momento !== 0; }
  var CRP_AUTO = 'Automático';
  function crpRec(id) { return (pega(D, 'financeiro.cobrancasRecorrentes') || []).filter(function (r) { return r.id === id; })[0] || null; }
  function crpPag() { var t = E.tela; if (!t || !t.detalhe || t.detalhe.objeto !== CRP_OBJ || !t.card || !t.card.d) return null; return crpRec(t.card.d.id); }
  function crpBr(iso) { return /^\d{4}-\d\d-\d\d/.test(iso || '') ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function crpIso(br) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(String(br || '')); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }
  function crpMes(iso, k) { var y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1 + k, d = +iso.slice(8, 10); y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var ult = new Date(y, m + 1, 0).getDate(); return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + Math.min(d, ult)).slice(-2); } /* no mês sem o dia, o último dia (contratosConfigTooltipDiaCobranca) */
  function crpSoma(iso, n) { var x = new Date(iso + 'T12:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function crpDias(de, ate) { return Math.round((new Date(ate + 'T12:00') - new Date(de + 'T12:00')) / 864e5); }
  function crpDiasTx(n) { return n === 1 ? '1 dia' : n + ' dias'; }
  function crpLista(ns) { return ns.length < 2 ? ns.join('') : ns.slice(0, -1).join(', ') + ' e ' + ns[ns.length - 1]; } /* JuntarComE */
  function crpDoc(r) { var f = r.cad.forma; return f === 'Boleto' ? 'Boleto' : f === 'Pix' ? 'Pix' : ''; }
  function crpDocMin(doc) { return doc === 'Boleto' ? 'boleto' : doc; } /* contratoPendenciaDocBoleto, contratoPendenciaDocPix */

  /* as parcelas: vencimento no dia da cobrança, a partir da data base; o boleto ou Pix sai crpDiasDoc() dias antes do vencimento (o que está em semDoc não saiu).
     ed = a parcela pode ser alterada (EhEditavel: não recebida, sem boleto ou Pix emitido e não vencida; contratosRecebimentosTooltipCadeado) */
  function crpParcelas(r) { var P = r.cad.parc || { n: 0 }, hj = perHoje(), doc = crpDoc(r), L = [];
    var VV = P.venc, nP = VV ? VV.length : P.n; /* D-96 entrega 3: depois de suspender, reativar, encerrar, renovar ou reajustar, as parcelas ficam uma a uma em P.venc e P.val (08u) */
    for (var i = 1; i <= nP; i++) { var venc = VV ? VV[i - 1] : crpMes(P.p1, (i - 1) * (P.passo || 1)), vb = P.val ? P.val[i - 1] : r.valorN, aj = (P.aj || {})[i], vl = aj ? Math.round((vb + aj.a - aj.d) * 100) / 100 : vb, rec = (P.rec || []).indexOf(i) >= 0, dd = crpDias(hj, venc), ret = +(P.ret || 0), cd = (P.cancD || []).indexOf(i) >= 0, rc = (P.recus || []).indexOf(i) >= 0; /* recus: o banco recusou a geração do boleto ou Pix (DocumentoCobrancaCriado Erro, ParcelasContratoModel.Cobranca) */
      /* D-96 entrega 3b (08v): o acréscimo e o desconto da parcela (aj) entram no total; o recebimento registrado à mão (pg), inteiro ou em parte, não é o boleto pago, e a parcela recebida em parte (pp) sai da geração do documento.
         Cada recebimento quita valor + acréscimo + desconto (lq) e o cliente pagou valor + acréscimo − desconto (pago), como o 08b e a produção (modalContaReceber.js: valorLiquidado e valorPagoCliente) */
      var pg = (P.pg || {})[i] || [], pago = Math.round(pg.reduce(function (s, x) { return s + x.v + (x.a || 0) - (x.d || 0); }, 0) * 100) / 100, lq = Math.round(pg.reduce(function (s, x) { return s + x.v + (x.a || 0) + (x.d || 0); }, 0) * 100) / 100, man = pg.length > 0, pp = man && !rec;
      var dI = rec && P.fDe && P.fDe[i] || doc; /* fDe: a forma com que a parcela recebida foi paga, que não muda quando a forma da cobrança recorrente é trocada (08x) */
      var ds = !dI ? '' : rec ? (man ? '' : 'pago') : cd || pp && (P.emit || []).indexOf(i) < 0 ? '' : rc && (P.emit || []).indexOf(i) < 0 ? 'recusado' : (P.emit || []).indexOf(i) >= 0 || (P.semDoc || []).indexOf(i) < 0 && dd <= crpDiasDoc() ? 'emitido' : '';
      L.push({ n: i, v: vl, ret: ret, liq: vl - ret, pago: rec ? vl - ret : pago, ar: rec ? 0 : Math.max(0, Math.round((vl - ret - lq) * 100) / 100), man: man, pp: pp, cd: cd, venc: venc, dd: dd, rec: rec, em: rec ? (P.recEm && P.recEm[i]) || venc : '', ds: ds, g: rec ? 'recebidas' : dd < 0 ? 'vencidas' : 'aberto',
        sit: rec ? 'Recebida' : pp ? 'Recebida em parte' : dd < 0 ? 'Vencida há ' + crpDiasTx(-dd) : dd === 0 ? 'Vence hoje' : 'A vencer', doc: dI, cob: ds ? dI + ' ' + (ds === 'pago' ? 'pago' : ds === 'recusado' ? 'recusado' : 'emitido') : cd ? doc + ' cancelado' : '—',
        ed: !(rec || pp || ds === 'emitido' || dd < 0) }); }
    return L; }
  /* as notas: uma por parcela recebida (após o recebimento) ou no dia da parcela, geradas pelo sistema; erro = a nota deu erro; canc = cancelada pelo
     responsável 2 dias depois e emitida de novo por ele (CriadoPor: o sistema ou o usuário, ResumoNotasContrato.cs) */
  function crpNotas(r, L) { var nf = r.cad.nf || {}, N = [], k = nf.num || 0, M = (nf.man || []).slice(); /* man: as notas criadas pelo usuário na aba (08w, D-96 entrega 3c), as mais novas no alto */
    if (nf.modo === 'nao' || nf.modo === 'manual') return M.reverse();
    L.forEach(function (p) { if (!p.rec) return; var dt = nf.modo === 'dia' ? p.venc : p.em;
      if ((nf.erro || []).indexOf(p.n) >= 0) { N.push({ st: 'Com erro', p: p.n, dt: dt, por: CRP_AUTO }); return; }
      var cc = (nf.canc || []).indexOf(p.n) >= 0; if (cc) N.push({ st: 'Cancelada', num: k++, p: p.n, dt: dt, por: CRP_AUTO, cancEm: crpSoma(dt, 2) });
      N.push({ st: 'Emitida', num: k++, p: p.n, dt: cc ? crpSoma(dt, 2) : dt, por: cc ? r.resp : CRP_AUTO }); });
    return N.concat(M).reverse(); }
  /* as pendências (CalculadoraPendenciasContrato.cs), na ordem das parcelas: parcela recebida sem nota emitida, com a geração automática ligada; boleto
     ou Pix que passou da data prevista pela configuração (vencimento menos a antecedência) sem ser gerado */
  /* D-115, bloco 2 (17/12/2026; US-05 e US-04 do AT-8421, AT-8623 e AT-8622): a nota da parcela não sai sem e-mail (contratoPendenciaCausaSemEmailNota e
     contratoPendenciaOrientacaoSemEmailNota, Translate.resx) e o e-mail da nota não entregue vira pendência (contratoPendenciaTituloEmailNotaNaoEntregue e
     contratoPendenciaTextoEmailNotaNaoEntregue; CalculadoraPendenciasListagem.cs:263). A régua e o aviso do provedor de e-mail não rodam no protótipo:
     simulados com ?exemplo=sem-email-nota (a parcela recebida sem nota) e ?exemplo=email-nao-entregue (a última nota emitida) */
  var CRP_SEM_EMAIL = 'O cliente e o contrato não possuem e-mail para receber a nota fiscal. Informe os destinatários da cobrança no contrato ou o e-mail de cobrança no cadastro do cliente.';
  function crpEx(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  /* ?exemplo=geracao-dia: simula a geração da nota em dia do mês (o único contrato do exemplo com ela, A-305, não tem parcela vencida nem sem boleto), para ver o «Venceu em …» e o selo «… nota fiscal e boleto ou Pix»; o Resumo continua com a geração gravada */
  function crpModo(r) { return crpEx('geracao-dia') ? 'dia' : (r.cad.nf || {}).modo; }
  /* D-115, item 12 (18/12/2026; AT-7501, PR 15627; CalculadoraPendenciasContrato.cs:51-55, :95-150 e :400-500): a suspensa e a encerrada não têm pendência; a causa da nota,
     na ordem da emissão (recusa gravada, serviço removido, sem código fiscal, sem e-mail no PlugNotas, cadastro do cliente), com a orientação de cada uma; o boleto ou Pix
     atrasado ou não gerado só com a forma ativa e a conta dela vinculada ao AuvoPay ou ao PJBank. O protótipo não tem esses estados no dado: ?exemplo=nota-recusada,
     servico-removido, sem-codigo-fiscal, cadastro-cliente, forma-inativa (ou conta-sem-vinculo) */
  function crpFormaOk() { return !crpEx('forma-inativa') && !crpEx('conta-sem-vinculo'); }
  function crpCausa(r, p, N) { var sv = (r.cad.servs || []).map(function (x) { return String(x[0] || '').trim().replace(/\.$/, ''); }).filter(Boolean), ce = N.some(function (x) { return x.p === p.n && x.st === 'Com erro'; });
    if (ce && crpEx('nota-recusada')) return 'A nota foi recusada. Motivo: Código de tributação do município inválido. Corrija e transmita a nota de novo.';
    if (crpEx('servico-removido') && sv.length) return sv.length === 1 || !crpEx('servicos-removidos') ? 'O serviço ' + sv[0] + ' está removido. Troque o serviço no contrato e emita a nota.' : sv.length + ' serviços do contrato estão removidos. Troque os serviços no contrato e emita a nota.';
    if (crpEx('sem-codigo-fiscal') && sv.length) return 'O serviço ' + sv[0] + ' não tem código fiscal. Cadastre o código fiscal do serviço e emita a nota.';
    if (crpEx('sem-email-nota')) return CRP_SEM_EMAIL;
    if (crpEx('cadastro-cliente')) return 'Faltam no cadastro do cliente: logradouro e bairro. Complete o cadastro do cliente e emita a nota.';
    return 'Emita a nota fiscal pela parcela.'; }
  function crpPend(r, L, N) { var nf = r.cad.nf || {}, doc = crpDoc(r), X = []; var semEm = crpEx('sem-email-nota'); if (r.st === 'Suspenso' || r.st === 'Encerrado') return X;
    L.forEach(function (p) {
      if (p.rec && nf.modo !== 'nao' && nf.modo !== 'manual' && !N.some(function (x) { return x.p === p.n && x.st === 'Emitida'; })) X.push({ n: p.n, k: 'nota', t: 'Parcela ' + p.n + ' sem nota fiscal', d: 'Recebida em ' + crpBr(p.em) + ' e ainda sem nota fiscal emitida. ' + crpCausa(r, p, N), ver: 'Ver nota' });
      /* a vencida (contratoPendenciaTextoSemNotaVencida): na geração em dia do mês, a parcela vencida sem nota; mostrada só no exemplo sem e-mail */
      else if (semEm && !p.rec && p.g === 'vencidas' && crpModo(r) === 'dia' && !N.some(function (x) { return x.p === p.n && x.st === 'Emitida'; })) X.push({ n: p.n, k: 'nota', t: 'Parcela ' + p.n + ' sem nota fiscal', d: 'Venceu em ' + crpBr(p.venc) + ' e ainda sem nota fiscal emitida. ' + CRP_SEM_EMAIL, ver: 'Ver nota' });
      if (p.ds === 'recusado' && crpFormaOk()) { var dr = crpDocMin(doc); X.push({ n: p.n, k: 'doc', erro: 1, doc: doc, t: 'Parcela ' + p.n + ': ' + dr + ' não gerado', d: 'O ' + dr + ' não foi gerado. Gere o ' + dr + ' pela parcela.', ver: 'Ver parcela' }); } /* contratoPendenciaTituloDocErro (CalculadoraPendenciasContrato.cs:82-96) */
      if (!p.rec && !p.pp && doc && !p.ds && crpGerLigada() && crpFormaOk() && p.dd < crpDiasDoc()) { var dm = crpDocMin(doc); X.push({ n: p.n, k: 'doc', doc: doc, t: 'Parcela ' + p.n + ' sem ' + dm, d: 'Ainda sem ' + dm + '. Pela configuração, ele seria gerado em ' + crpBr(crpSoma(p.venc, -crpDiasDoc())) + '. Gere o ' + dm + ' pela parcela.', ver: 'Ver parcela' }); } });
    /* uma pendência por parcela (CalculadoraPendenciasContrato.cs:567-612): endereços por vírgula; o motivo uma vez quando é o mesmo, «endereço: motivo» quando difere;
       sem o número da nota, contratoPendenciaTextoEmailNotaNaoEntregueSemNumero; o botão é «Ver parcela» (AcaoPendenciaContrato.VerParcela). Sai com um novo envio entregue */
    var ne = crpEx('email-nao-entregue') ? N.filter(function (x) { return x.st === 'Emitida'; })[0] : null;
    if (ne) { var ds = (r.cad.dest || []).slice(0, 2), mt = ['O endereço de e-mail não existe no servidor de destino.', 'A caixa de entrada do destinatário está cheia.'], sn = crpEx('email-nao-entregue-sem-numero');
      if (!ds.length) ds = ['financeiro@cliente.example.com.br'];
      var mo = ds.length > 1 ? ds.map(function (m, i) { return m + ': ' + mt[i]; }).join(' ') : mt[0];
      X.push({ n: ne.p, k: 'email', t: 'E-mail da nota não entregue', d: 'Parcela ' + ne.p + ': o e-mail da nota fiscal' + (sn ? '' : ' nº ' + ne.num) + ' não foi entregue para ' + ds.join(', ') + '. ' + mo + ' Atualize os destinatários da cobrança e reenvie a nota pela parcela.', ver: 'Ver parcela' }); }
    return X; }
  function crpTudo(r) { var P0 = r.cad.parc; if (crpEx('parcelas-faltando') && P0 && !r.pf3) { r.pf3 = 1; if (P0.venc && P0.venc.length > 3) { P0.venc = P0.venc.slice(0, -3); if (P0.val) P0.val = P0.val.slice(0, -3); P0.n = P0.venc.length; } else if (!P0.venc && P0.n > 3) P0.n -= 3; } /* ?exemplo=parcelas-faltando: as 3 últimas parcelas saem, uma vez */
    var L = crpParcelas(r), N = crpNotas(r, L); return { L: L, N: N, X: crpPend(r, L, N) }; }

  function crpCss() { if (!document.getElementById('li-css')) { var lc = document.createElement('style'); lc.id = 'li-css'; lc.textContent = '@import url("ds/itens.css' + V + '");'; document.head.appendChild(lc); } /* o ds/itens.css entra sob demanda, como no 08m */
    if (document.getElementById('crp-estilo')) return; var s = document.createElement('style'); s.id = 'crp-estilo'; s.textContent = [
    '.det-pag[data-det-pagina="Cobrança recorrente"] .det-vinc li{justify-content:flex-start;gap:var(--md-sys-space-4)}', /* UI-1 (7): rótulo e nome juntos */
    '.crp-bts{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8);margin-top:var(--md-sys-space-8)}',
    '.det-pag[data-det-pagina="Cobrança recorrente"] .det-corpo > section.det-alerta[data-det-bloco="alerta"]{margin-bottom:var(--md-sys-space-24)}', /* D-124 (19/12/2026): os 24 do «Desenho comum» entre o aviso do alto e os blocos (encostava no Vínculos e no apoio) */
    '.det-pag[data-det-pagina="Cobrança recorrente"] .det-menu [role=menuitem][aria-disabled=true]{opacity:var(--md-sys-state-disabled-content-opacity);cursor:not-allowed}', /* D-124: o «Editar» da encerrada, desativado com a dica da produção */
    '.crp-res{margin:0 0 var(--md-sys-space-16)}.crp-res .r122k{cursor:default}.crp-res [data-crp-tom="risco"] .r122-num b{color:var(--risco-texto)}',
    '.crp-res .r122-ext span{font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.crp-res .r122-ext .det-link{font-size:var(--md-sys-typescale-body-small-size)}',
    '.crp-chips{margin:0 0 var(--md-sys-space-12)}',
    '.crp-tab .li-cab,.crp-tab .li-lin{gap:var(--md-sys-space-8)}.crp-tab .li-lin[data-crp-alvo]{background:var(--fundo-selecionado)}',
    '.crp-tab .li-tp{display:block}.crp-risco{color:var(--risco-texto)}.crp-tab .li-acoes .det-link+.det-link{margin-left:var(--md-sys-space-12)}',
    '.crp-pag{display:flex;justify-content:space-between;align-items:center;gap:var(--md-sys-space-12);margin-top:var(--md-sys-space-8);font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}.crp-pag button+button{margin-left:var(--md-sys-space-12)}.crp-pag button[disabled]{opacity:.38;cursor:default}',
    '.crp-obs{white-space:pre-wrap;overflow-wrap:anywhere}.crp-obs-ed textarea{box-sizing:border-box;width:100%;resize:vertical}'
  ].join('\n'); document.head.appendChild(s); }

  /* os avisos da produção (_AvisosContrato.cshtml), no alto do Resumo, com a peça do alerta da página (det-alerta) */
  function crpAvisos(r, T) { var c = r.cad, h = '', al = function (tit, tx, bts) { return '<section class="det-bl det-alerta" data-det-bloco="alerta" role="note"><b>' + esc(tit) + '</b>' + (tx ? '<p class="det-p">' + esc(tx) + '</p>' : '') + (bts ? '<div class="crp-bts">' + bts + '</div>' : '') + '</section>'; };
    var bt = function (x, at, prim) { return '<button type="button" class="' + (prim ? 'cr-b1' : 'det-bt2') + '" ' + at + '>' + esc(x) + '</button>'; };
    if (!T.L.length && r.st !== 'Encerrado') h += al('Esta cobrança recorrente ainda não tem parcelas.', 'Sem elas, não são gerados boletos, Pix nem notas fiscais automáticas.', bt('Gerar parcelas', 'data-crx-gerar=""', true)); /* AvisosParcelasContrato.cs; D-96, entrega 4a: o 08x gera */
    var fa = crpFalta(r, T); if (fa) h += al('As parcelas geradas vão até ' + crpBr(fa.ult) + ', e a vigência vai até ' + c.fim + '.', 'Depois de ' + crpBr(fa.ult) + ', não são gerados boletos, Pix nem notas fiscais automáticas.', bt('Dispensar', 'data-crp-disp=""') + bt('Gerar parcelas', 'data-crp-falta=""', true));
    if (r.st === 'Encerrado') { var fv = c.motivo === 'Fim da vigência';
      var ve = T.L.filter(function (p) { return !p.rec && p.venc < crpIso(c.enc || c.fim); }).map(function (p) { return p.n; }); /* contratoAvisoEncerradoVencidaUma, contratoAvisoEncerradoVencidasVarias */
      h += al('Cobrança recorrente encerrada em ' + (c.enc || c.fim) + '.', (fv ? 'Motivo: ' + c.motivo + '. Nenhuma rotina de boleto, Pix ou nota considera a cobrança recorrente.' : 'Motivo: ' + c.motivo + '. As parcelas a partir dessa data foram removidas e nenhuma rotina de boleto, Pix ou nota considera a cobrança recorrente.') +
        (ve.length === 1 ? ' A parcela ' + ve[0] + ', vencida antes do encerramento, continua em aberto.' : ve.length ? ' As parcelas ' + crpLista(ve) + ', vencidas antes do encerramento, continuam em aberto.' : '')); }
    if (r.st === 'Suspenso') { var ate = c.suspAte, vt = ate ? crpSoma(crpIso(ate), 1) : '', px = vt && T.L.filter(function (p) { return !p.rec && p.venc >= vt; })[0]; /* contratoAvisoSuspensoPeriodo*, contratoAvisoRetorno* */
      h += al(ate ? 'Cobrança recorrente suspensa de ' + c.susp + ' a ' + ate + '.' : 'Cobrança recorrente suspensa desde ' + c.susp + ', sem data de retorno.', (ate ? 'As parcelas desse período foram removidas' : 'As parcelas a partir dessa data foram removidas') + ' e nenhuma rotina de boleto, Pix ou nota considera a cobrança recorrente.' +
        (vt ? ' Em ' + crpBr(vt) + ', a cobrança recorrente volta ao status Ativo sozinha' + (px ? ' e segue com a parcela ' + px.n + '.' : '.') : ''), bt('Reativar', 'data-crj="Reativar"', true)); }
    if (r.st === 'Ativo' && c.suspAg) h += al(c.suspAg.ate ? 'Suspensão agendada de ' + c.suspAg.de + ' a ' + c.suspAg.ate + '.' : 'Suspensão agendada a partir de ' + c.suspAg.de + '.', c.suspAg.ate ? 'As parcelas desse período foram removidas.' : 'As parcelas a partir dessa data foram removidas. A cobrança recorrente fica suspensa até ser reativada.'); /* contratoAvisoSuspensaoAgendada* */
    if (r.st === 'Ativo' && c.encAg && !CRP.disp[r.id]) h += al('Encerramento agendado para ' + c.encAg.d + '. Motivo: ' + c.encAg.m + '.', ''); /* contratoStatusDetalheEncerramentoAgendado (na produção, no detalhe do status) */
    var fim = crpIso(c.fim), df = fim ? crpDias(perHoje(), fim) : -1;
    if (r.st === 'Ativo' && df >= 0 && df <= 30 && !(c.encAg && !CRP.disp[r.id])) { var ds = CRP.disp[r.id];
      if (ds) h += al('Renovação dispensada por você em ' + ds + '.', 'A cobrança recorrente será encerrada em ' + c.fim + ', no fim da vigência.', bt('Renovar', 'data-crj="Renovar"', true));
      else h += al(df === 0 ? 'A vigência termina hoje, ' + c.fim + '.' : 'A vigência termina em ' + c.fim + ', em ' + crpDiasTx(df) + '.', 'Sem renovação, a cobrança recorrente é encerrada nesse dia e deixa de gerar cobranças.', bt('Não renovar', 'data-crj="Não renovar"') + bt('Renovar', 'data-crj="Renovar"', true)); }
    if (T.X.length) { var cnt = function (f) { return T.X.filter(f).length; }, partes = [], pb = cnt(function (x) { return x.k === 'doc' && !x.erro && x.doc === 'Boleto'; }), pp = cnt(function (x) { return x.k === 'doc' && !x.erro && x.doc === 'Pix'; }), pn = cnt(function (x) { return x.k === 'nota'; }), eb = cnt(function (x) { return x.erro && x.doc === 'Boleto'; }), ep = cnt(function (x) { return x.erro && x.doc === 'Pix'; });
      if (pb) partes.push(pb + ' sem boleto'); if (pp) partes.push(pp + ' sem Pix'); if (pn) partes.push(pn + ' sem nota fiscal'); if (eb) partes.push(eb + ' com boleto não gerado'); if (ep) partes.push(ep + ' com Pix não gerado'); /* ResumoPendenciasContrato.cs: a contagem por tipo */
      h += al(T.X.length === 1 ? 'Esta cobrança recorrente tem 1 pendência' : 'Esta cobrança recorrente tem ' + T.X.length + ' pendências', partes.length ? 'Parcelas: ' + crpLista(partes) + '.' : '', bt('Ver pendências', 'data-crp-ir="crp-pendencias"')); }
    return h; }

  /* D-115, item 12 (AT-6791 e AT-7501): com parcelas só até antes do fim da vigência (a próxima venceria até o fim), o aviso de parcelas faltando, na cobrança Ativa sem
     suspensão nem encerramento agendados. «Dispensar» (só para quem edita; o protótipo não simula o perfil) o tira para todos enquanto a última parcela e o fim da vigência forem os
     da dispensa; o de sem parcelas nunca se dispensa. ?exemplo=parcelas-faltando tira as 3 últimas parcelas da cobrança aberta, para ver o aviso */
  function crpFalta(r, T) { var c = r.cad, fim = crpIso(c.fim); if (r.st !== 'Ativo' || c.suspAg || c.encAg || !T.L.length || !fim) return null;
    var ult = T.L.map(function (p) { return p.venc; }).sort().pop(), prox = crpMes(ult, (c.parc && c.parc.passo) || 1); if (prox > fim) return null;
    if (CRP.dispP[r.id] === ult + '|' + fim) return null; return { ult: ult, fim: fim }; }
  /* indicador só de leitura (r122k info); zero em cinza (.zero); dica pelo Tooltip rico do DS */
  function crpInd(rot, num, ext, o) { o = o || {}; return '<div class="r122k info' + (o.zero ? ' zero' : '') + '" data-ds="Indicador visual"' + (o.tom ? ' data-crp-tom="' + o.tom + '"' : '') + '><div class="r122-cab"><span class="r122-rot"><span>' + esc(rot) + '</span>' + (o.dica ? ' ' + triBt({ titulo: rot, texto: o.dica }, rot) : '') + '</span></div><div class="r122-nx"><div class="r122-num"><b>' + esc(num) + '</b></div><div class="r122-ext">' + ext + '</div></div></div>'; }
  function crpChips(F, at, atual, rot) { return '<div class="ds-chips crp-chips" role="radiogroup" aria-label="' + esc(rot) + '" data-ds="Chip de escolha única">' + F.map(function (f) { var on = atual === f[0]; return '<button type="button" class="ds-chip-filtro" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" ' + at + '="' + esc(f[0]) + '">' + esc(f[1]) + ' <span class="ds-chip-v">' + f[2] + '</span></button>'; }).join('') + '</div>'; }
  function crpTab(rot, cols, cab, linhas) { return '<div class="crp-tab" role="table" aria-label="' + esc(rot) + '"><div class="li-cab" role="row" style="grid-template-columns:' + cols + '">' + cab.map(function (c) { return '<span role="columnheader"' + (c[1] ? ' class="' + c[1] + '"' : '') + '>' + esc(c[0]) + '</span>'; }).join('') + '</div>' + linhas + '</div>'; }

  /* Valores: o resumo em cinco indicadores, os filtros rápidos das parcelas, as parcelas e os serviços */
  function crpValores(r, T) { var L = T.L, n = L.length, tot = 0, vr = 0, vv = 0, rec = 0, ven = L.filter(function (p) { return p.g === 'vencidas'; }), prox = L.filter(function (p) { return !p.rec && p.dd >= 0; })[0];
    var liqT = 0, temRet = L.some(function (p) { return p.ret > 0; }); L.forEach(function (p) { tot += p.v; liqT += p.liq; if (p.rec) { vr += p.liq; rec++; } else { vr += p.pago; if (p.dd < 0) vv += p.ar; } });
    var sp = function (x) { return '<span>' + esc(x) + '</span>'; };
    var res = '<div class="r122l crp-res" role="group" aria-label="Resumo dos valores" data-ds="Linha de indicadores" data-comp="A" data-r122-sem-rod="">' +
      crpInd('Valor total', finBRL(tot), sp(!n ? 'Sem parcelas' : n === 1 ? '1 parcela de ' + finBRL(L[0].v) : n + ' parcelas de ' + finBRL(L[0].v)), { zero: !tot }) +
      crpInd('Recebido', finBRL(vr), sp(n === 1 ? rec + ' de 1 parcela' : rec + ' de ' + n + ' parcelas'), { zero: !vr }) +
      crpInd('A receber', finBRL(liqT - vr), sp(temRet ? 'Valor restante, já sem as retenções' : 'Valor restante'), { zero: !(liqT - vr) }) +
      crpInd('Vencido', finBRL(vv), sp(!ven.length ? 'Nada vencido' : (ven.length === 1 ? '1 parcela, há ' : ven.length + ' parcelas, há ') + crpDiasTx(-ven[0].dd)), vv > 0 ? { tom: 'risco' } : { zero: true }) +
      crpInd('Próximo vencimento', prox ? crpBr(prox.venc) : '—', sp(prox ? 'Parcela ' + prox.n + ' · ' + (prox.dd === 0 ? 'vence hoje' : prox.dd === 1 ? 'vence amanhã' : 'em ' + prox.dd + ' dias') : 'Sem parcela a vencer'), { zero: !prox }) + '</div>';
    var doc = crpDoc(r), semD = L.filter(function (p) { return !p.rec && !p.pp && doc && (!p.ds || p.ds === 'recusado'); }) /* o recusado também (ParcelasContratoModel.SemDocumento) */, F = [['todas', 'Todas', n], ['aberto', 'Em aberto', n - rec], ['vencidas', 'Vencidas', ven.length], ['semdoc', 'Sem documento', semD.length], ['recebidas', 'Recebidas', rec]].filter(function (f) { return f[0] === 'todas' || f[2]; });
    if (!F.some(function (f) { return f[0] === CRP.chip; })) CRP.chip = 'todas';
    var vis = L.filter(function (p) { return CRP.chip === 'todas' || (CRP.chip === 'aberto' ? !p.rec : CRP.chip === 'semdoc' ? semD.indexOf(p) >= 0 : p.g === CRP.chip); });
    var cols = '72px 112px ' + (temRet ? '104px ' : '') + '104px 112px 120px minmax(0,1fr) minmax(0,1fr) 40px';
    /* D-115, bloco 2 (17/12/2026; US-09 do AT-8421, AT-8627; ParcelasContratoModel.cs:411-470 e TextosEsperaNota, :550-583): o selo da parcela cujo primeiro
       e-mail espera, com relógio, na coluna Cobrança, conforme «Primeiro e-mail aguarda» dos contratos (financeiro.config.esperaPrimeiroContrato) e o que ainda falta
       na parcela: «Cobrança aguardando nota fiscal», «… boleto ou Pix» ou «… nota fiscal e boleto ou Pix»; some quando o e-mail sai. A régua não roda no protótipo:
       com ?exemplo=aguardando-nota, a primeira parcela em aberto em que ainda falta algo. Sem PlugNotas, a parte da nota não conta (acbEspReal, 08y); também não
       conta no contrato que gera a nota após o recebimento ou não emite nota, nem na parcela que já tem nota Emitida (US-09, cenário 12); sem nada faltando, não há selo */
    var cfg = pega(D, 'financeiro.config') || {}, espC = window.MOTOR_EXT.acbEspReal ? window.MOTOR_EXT.acbEspReal(cfg.esperaPrimeiroContrato) : (cfg.esperaPrimeiroContrato || 'Não aguarda'),
      espN = /^Nota fiscal/.test(espC), espB = /oleto ou Pix$/.test(espC), espNf = crpModo(r), espF = function (p) { var fn = espN && espNf !== 'apos' && espNf !== 'nao' && !T.N.some(function (x) { return x.p === p.n && x.st === 'Emitida'; }), fb = espB && p.ds !== 'emitido'; return fn || fb ? { n: fn, b: fb } : null; },
      espP = /[?&]exemplo=[^#&]*aguardando-nota/.test(location.search + location.hash) ? L.filter(function (p) { return !p.rec && espF(p); })[0] : null, esp = espP ? espP.n : null, espQ = espP ? espF(espP) : null,
      espLim = cfg.esperaLimiteContrato || 'Até o vencimento', espDi = +cfg.esperaDiasContrato || 5,
      espSel = espQ ? (espQ.n && espQ.b ? 'Cobrança aguardando nota fiscal e boleto ou Pix' : espQ.b ? 'Cobrança aguardando boleto ou Pix' : 'Cobrança aguardando nota fiscal') : '',
      espFal = espQ ? (espQ.n && espQ.b ? 'a nota fiscal ser autorizada e o boleto ou Pix ser gerado' : espQ.b ? 'o boleto ou Pix ser gerado' : 'a nota fiscal ser autorizada') : '',
      espTx = 'O primeiro e-mail de cobrança desta parcela aguarda ' + espFal + (espLim === 'Sem limite' ? ', pois não há limite de espera configurado.' : espLim === 'Dias após o vencimento' ? (espDi === 1 ? ', até 1 dia após o vencimento.' : ', até ' + espDi + ' dias após o vencimento.') : ', até o vencimento.');
    var lin = vis.map(function (p) { var ab = CRP.pm === p.n, rot = 'parcela ' + p.n + '/' + n;
      return '<div class="li-lin" role="row" data-crp-parc="' + p.n + '" tabindex="-1"' + (CRP.alvo === p.n ? ' data-crp-alvo=""' : '') + ' style="grid-template-columns:' + cols + '"><span role="cell" data-rot="Número">' + p.n + '/' + n + '</span>' +
        '<span role="cell" class="li-n" data-rot="Total">' + esc(finBRL(p.v)) + '</span>' + (temRet ? '<span role="cell" class="li-n" data-rot="Retenções">' + esc(finBRL(p.ret)) + '</span>' : '') + '<span role="cell" data-rot="Vencimento">' + esc(crpBr(p.venc)) + '</span><span role="cell" class="li-n" data-rot="A receber">' + esc(finBRL(p.ar)) + '</span>' +
        '<span role="cell" data-rot="Data recebimento">' + esc(p.rec ? crpBr(p.em) : '—') + '</span><span role="cell" data-rot="Cobrança">' + (esp === p.n ? '<span class="crp-espera" data-crp-espera="" title="' + esc(espTx) + '" tabindex="0" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4);color:var(--texto-secundario)">' + ic('st-aguardando') + esc(espSel) + '</span>' : (p.ds === 'recusado' ? '<span class="crp-rec" tabindex="0" title="' + esc('O ' + crpDocMin(p.doc) + ' não foi gerado. ' + (crpEx('conta-sem-vinculo') ? 'A conta da forma de pagamento não tem vínculo com o AuvoPay nem com o PJBank.' : 'Gere o ' + crpDocMin(p.doc) + ' pela parcela.')) + '">' + esc(p.cob) + '</span>' : esc(p.cob))) + '</span><span role="cell" data-rot="Situação"' + (p.g === 'vencidas' ? ' class="crp-risco"' : '') + '>' + esc(p.sit) + '</span>' +
        '<span role="cell" class="li-acoes"><span class="ds-lote-mn"><button type="button" class="li-bt" data-crp-pm="' + p.n + '" aria-haspopup="menu" aria-expanded="' + ab + '" aria-label="Mais ações da ' + rot + '">' + ic('mais-v') + '</button>' +
        (ab ? '<span class="ds-lote-menu" role="menu" data-crp-menu="" aria-label="Mais ações da ' + rot + '">' + crpMenuParc(r, p).map(function (x) { return '<button type="button" role="menuitem" data-crp-pa="' + esc(x) + '" data-crp-n="' + p.n + '">' + esc(x) + '</button>'; }).join('') + '</span>' : '') + '</span></span></div>'; }).join('');
    var parc = '<section class="det-bl" data-det-bloco="crp-parcelas"><div class="det-blcab"><h3>Parcelas<span class="det-n">' + n + '</span></h3>' + (semD.length ? '<button type="button" class="det-bt2" data-crj="Gerar documentos de cobrança">Gerar documentos de cobrança</button>' : '') + '</div>' +
      (n ? crpChips(F, 'data-crp-chip', CRP.chip, 'Filtrar as parcelas') + crpTab('Parcelas', cols, [['Número'], ['Total', 'li-n']].concat(temRet ? [['Retenções', 'li-n']] : []).concat([['Vencimento'], ['A receber', 'li-n'], ['Data recebimento'], ['Cobrança'], ['Situação'], ['']]), lin) : NENHUM) + '</section>';
    var S = r.cad.servs || [], cs = 'minmax(0,1fr) 104px 160px 160px', st = 0;
    var sl = S.map(function (s) { var v = s[1] * s[2]; st += v; return '<div class="li-lin" role="row" style="grid-template-columns:' + cs + '"><span role="cell" data-rot="Serviço">' + esc(s[0]) + '</span><span role="cell" class="li-n" data-rot="Quantidade">' + s[1] + '</span><span role="cell" class="li-n" data-rot="Valor unitário (R$)">' + esc(finBRL(s[2]).replace('R$ ', '')) + '</span><span role="cell" class="li-n" data-rot="Valor total (R$)">' + esc(finBRL(v).replace('R$ ', '')) + '</span></div>'; }).join('');
    var serv = '<section class="det-bl" data-det-bloco="crp-servicos"><div class="det-blcab"><h3>Serviços<span class="det-n">' + S.length + '</span></h3></div>' +
      (S.length ? crpTab('Serviços', cs, [['Serviço'], ['Quantidade', 'li-n'], ['Valor unitário (R$)', 'li-n'], ['Valor total (R$)', 'li-n']], sl + '<div class="li-lin" role="row" style="grid-template-columns:' + cs + '"><span role="cell">Total por parcela</span><span role="cell"></span><span role="cell"></span><span role="cell" class="li-tot">' + esc(finBRL(st)) + '</span></div>') : NENHUM) + '</section>';
    return res + parc + serv + crpObs(r); }
  /* Observação da cobrança recorrente (Valores.cshtml:136-160): vazia, «Sem observação» e «Adicionar»; preenchida, o texto e «Editar»; a edição é no
     próprio bloco (cr-c e os botões do DS, como 11-detalhe-editar), até 10.000 caracteres, com «Escreva aqui» */
  function crpObs(r) { var o = CRP.obs[r.id] != null ? CRP.obs[r.id] : (r.cad.obs || '');
    if (CRP.obsEd === r.id) return '<section class="det-bl det-ed crp-obs-ed" data-det-bloco="crp-obs"><div class="det-blcab"><h3 id="crp-obs-h">Observação</h3></div><div class="det-ed-c"><div class="cr-c">' +
      '<textarea id="crp-obs-tx" rows="5" maxlength="10000" placeholder="Escreva aqui" aria-labelledby="crp-obs-h">' + esc(o) + '</textarea></div></div>' +
      '<div class="det-ed-rod"><button type="button" class="cr-b0" data-crp-obs="cancela">Cancelar</button><button type="button" class="cr-b1" data-crp-obs="salva">Salvar</button></div></section>';
    return '<section class="det-bl" data-det-bloco="crp-obs"><div class="det-blcab"><h3>Observação</h3><button type="button" class="det-bt2" data-crp-obs="abre" aria-label="' + (o ? 'Editar' : 'Adicionar') + ' observação">' + (o ? 'Editar' : 'Adicionar') + '</button></div>' +
      (o ? '<p class="det-p crp-obs">' + esc(o) + '</p>' : '<p class="det-vz">Sem observação</p>') + '</section>'; }
  /* o ⋮ da parcela, pelo estado dela (Recebimentos.cshtml, _CobrancaParcela.cshtml) */
  /* o ⋮ da parcela, na ordem da produção (Recebimentos.cshtml:140-226): no alto, o documento (Baixar, Copiar, Gerar, Gerar novo depois do cancelado, Gerar de novo
     depois do recusado); embaixo, a parcela não recebida, inteira ou em parte: Editar sem documento emitido, Cancelar documento com ele, Marcar como recebido,
     Desmarcar e Emitir recibo na recebida em parte, e Enviar cobrança por e-mail sempre. Com o documento emitido, vencido ou não, não há Marcar como recebido
     (DocumentoCobrancaCriado != Criado: para receber à mão, cancela-se o documento antes) nem Gerar novo (D-104) */
  function crpMenuParc(r, p) { var doc = crpDoc(r), M = [];
    if (p.rec) { if (p.ds === 'pago') M.push('Baixar ' + crpDocMin(p.doc || doc) + ' (PDF)'); else M.push('Desmarcar como recebido'); M.push('Emitir recibo de pagamento'); return M; }
    var px = doc === 'Pix', em = p.ds === 'emitido';
    if (em) M.push('Baixar ' + crpDocMin(doc) + ' (PDF)', px ? 'Copiar código Pix' : 'Copiar linha digitável');
    if (p.cd) M.push('Baixar ' + crpDocMin(doc) + ' cancelado (PDF)');
    if (doc && !p.pp) { if (p.ds === 'recusado') M.push(px ? 'Gerar Pix de novo' : 'Gerar boleto de novo'); else if (!p.ds) M.push(p.cd ? 'Gerar novo ' + (px ? 'Pix' : 'boleto') : px ? 'Gerar PIX' : 'Gerar boleto'); } /* a recebida em parte não gera (EntraNaGeracao) */
    if (em) M.push('Cancelar documento de cobrança'); else M.push('Editar', 'Marcar como recebido'); if (p.pp && !em) M.push('Desmarcar como recebido', 'Emitir recibo de pagamento');
    M.push('Enviar cobrança por e-mail'); return M; }

  /* Notas fiscais: o quadro, os filtros rápidos e a lista (_NotasFiscaisContrato.cshtml) */
  function crpNotasAba(r, T) { var nf = r.cad.nf || {}, L = T.L, N = T.N, nao = nf.modo === 'nao', man = nf.modo === 'manual', prox = L.filter(function (p) { return !p.rec; })[0];
    var em = N.filter(function (x) { return x.st === 'Emitida'; }).length, er = N.filter(function (x) { return x.st === 'Com erro'; }).length, ca = N.filter(function (x) { return x.st === 'Cancelada'; }).length;
    var recs = L.filter(function (p) { return p.rec; }), sem = nao ? [] : recs.filter(function (p) { return !N.some(function (x) { return x.p === p.n && x.st === 'Emitida'; }); }).map(function (p) { return p.n; });
    var pTit = nao ? 'Sem emissão' : man ? 'Emissão manual' : !prox ? '—' : nf.modo === 'dia' ? crpBr(prox.venc.slice(0, 8) + ('0' + nf.dia).slice(-2)) : 'Parcela ' + prox.n;
    var pDet = nao ? 'A cobrança recorrente não emite nota fiscal' : man ? 'A nota é emitida só pelo usuário' : !prox ? 'Todas as parcelas foram recebidas' : nf.modo === 'dia' ? 'Parcela ' + prox.n : 'Emitida após o recebimento de cada parcela';
    var ger = nao ? 'Não emite' : man ? 'Manual' : nf.modo === 'dia' ? 'Todo dia ' + nf.dia : 'Após o recebimento';
    var semDet = nao ? '' : !recs.length ? 'Nenhuma parcela recebida' : !sem.length ? 'Todas com nota emitida' : (sem.length === 1 ? 'Parcela ' : 'Parcelas ') + (sem.length > 3 ? sem.slice(0, 2).join(', ') + ' e mais ' + (sem.length - 2) : crpLista(sem));
    var sp = function (x) { return x ? '<span>' + esc(x) + '</span>' : ''; };
    var q = '<div class="r122l crp-res" role="group" aria-label="Resumo das notas fiscais" data-ds="Linha de indicadores" data-comp="A" data-r122-sem-rod="">' +
      crpInd('Próxima emissão prevista', pTit, sp(pDet), { zero: nao || !prox }) + crpInd('Geração automática', ger, '<button type="button" class="det-link" data-crp-ir="crp-nota">Ver no Resumo</button>') +
      crpInd('Notas emitidas', String(em), sp(em ? 'Todas geradas pelas parcelas' : 'Nenhuma nota emitida'), { zero: !em, dica: 'Conta as notas emitidas para a cobrança recorrente, não as parcelas. Um mês com duas parcelas gera duas notas. Nota cancelada não entra.' }) +
      crpInd('Parcelas recebidas sem nota', nao ? '—' : String(sem.length), sp(semDet), sem.length ? { tom: 'risco' } : { zero: true }) + '</div>';
    var nst = function (s) { return N.filter(function (x) { return x.st === s; }).length; }, F = [['todas', 'Todas', N.length], ['Emitida', 'Emitidas', em], ['Envio pendente', 'Envio pendente', nst('Envio pendente')], ['Em transmissão', 'Em transmissão', nst('Em transmissão')], ['Com erro', 'Com erro', er], ['Cancelada', 'Canceladas', ca]].filter(function (f) { return f[0] === 'todas' || f[2]; });
    if (!F.some(function (f) { return f[0] === CRP.nchip; })) CRP.nchip = 'todas';
    var vis = N.filter(function (x) { return CRP.nchip === 'todas' || x.st === CRP.nchip; }), cols = 'minmax(0,1fr) 120px 140px 140px 96px';
    var lin = vis.map(function (x) { return '<div class="li-lin" role="row" style="grid-template-columns:' + cols + '"><span role="cell" data-rot="Status"><span' + (x.st === 'Com erro' ? ' class="crp-risco"' : '') + '>' + esc(x.st) + '</span>' + (x.num ? '<span class="li-tp">Número NF ' + x.num + '</span>' : '') + '</span>' +
      '<span role="cell" data-rot="Parcela">' + (x.p ? 'Parcela ' + x.p : 'Sem parcela') + '</span><span role="cell" data-rot="Criado por">' + esc(x.por) + '</span><span role="cell" data-rot="Data de criação">' + esc(crpBr(x.dt)) + '</span><span role="cell" class="li-acoes">' +
      (x.st !== 'Emitida' && x.st !== 'Cancelada' ? '' : '<button type="button" class="det-link" data-crp-nf="pdf" aria-label="Download PDF da nota ' + x.num + '" title="Download PDF">PDF</button><button type="button" class="det-link" data-crp-nf="xml" aria-label="Download XML da nota ' + x.num + '" title="Download XML">XML</button>') + '</span></div>'; }).join('');
    var lista = !N.length ? NENHUM : crpChips(F, 'data-crp-nchip', CRP.nchip, 'Filtrar as notas fiscais') + crpTab('Notas fiscais de serviço', cols, [['Status'], ['Parcela'], ['Criado por'], ['Data de criação'], ['']], lin);
    return q + '<section class="det-bl" data-det-bloco="crp-notas"><div class="det-blcab"><h3>Notas fiscais de serviço<span class="det-n">' + N.length + '</span></h3><button type="button" class="det-bt2" data-crw-add="">Adicionar nota fiscal de serviço</button></div>' + lista + '</section>'; }

  /* Atividades (HistoricoContrato.cshtml: Data, Atividade, Responsável), no componente Atividades (det-43, det-44): o que aconteceu e, embaixo, quem e quando */
  function crpAtiv(r, T) { var c = r.cad, A = [[crpIso(c.criado), 'Cobrança recorrente criada', c.por || r.resp]];
    if (c.copia) A.push([crpIso(c.criado), 'Cópia da cobrança recorrente ' + c.copia, c.por || r.resp]); if (c.agoraNao) A.push([crpIso(c.criado), 'Parcelas não geradas. Escolhido «Agora não» ao salvar a cobrança recorrente.', c.por || r.resp]); /* D-96, entrega 4a (08x) */
    T.L.forEach(function (p) { if (p.rec) A.push([p.em, 'Parcela ' + p.n + ' recebida', p.ds === 'pago' ? CRP_AUTO : r.resp]); });
    T.N.slice().reverse().forEach(function (x) { A.push([x.dt, x.st === 'Com erro' ? 'Nota fiscal da parcela ' + x.p + ' com erro na emissão' : 'Nota fiscal ' + x.num + ' da parcela ' + x.p + ' emitida', x.por]);
      if (x.st === 'Cancelada') A.push([x.cancEm, 'Nota fiscal ' + x.num + ' da parcela ' + x.p + ' cancelada', r.resp]); });
    if (c.susp) A.push([crpIso(c.susp), 'Cobrança recorrente suspensa', r.resp]);
    if (r.st === 'Encerrado') A.push([crpIso(c.enc || c.fim), c.motivo === 'Fim da vigência' ? 'Cobrança recorrente encerrada no fim da vigência' : 'Cobrança recorrente encerrada. Motivo: ' + c.motivo, c.motivo === 'Fim da vigência' ? CRP_AUTO : r.resp]);
    if (CRP.disp[r.id]) A.push([perHoje(), 'Renovação dispensada', 'Você']);
    A.forEach(function (x, i) { x[3] = i; }); A.sort(function (a, b) { return a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : b[3] - a[3]; }); /* no mesmo dia, o que veio depois primeiro */
    return A; }
  function crpAtivUl(A) { return '<ul class="det-ativ">' + A.map(function (x) { return '<li><b>' + esc(x[1]) + '</b><span>' + esc(x[2] + ' · ' + crpBr(x[0])) + '</span></li>'; }).join('') + '</ul>'; }
  function crpAtivPoe(sec, A) { if (!sec) return; var vz = sec.querySelector('.det-vz'), ul = sec.querySelector('ul.det-ativ'); if (ul) ul.remove(); if (vz) vz.remove(); sec.insertAdjacentHTML('beforeend', A.length ? crpAtivUl(A) : NENHUM); }

  /* Pendências (_PendenciasContrato.cshtml), na coluna de apoio do Resumo, só com pendência; a ajuda da produção na dica do título */
  function crpPendBl(T) { if (!T.X.length) return '';
    return '<section class="det-bl" data-det-bloco="crp-pendencias" tabindex="-1"><div class="det-blcab"><h3>Pendências<span class="det-n">' + T.X.length + '</span> ' + triBt({ titulo: 'Pendências', texto: 'Calculadas ao abrir a cobrança recorrente. Somem sozinhas quando o boleto é gerado, a nota é emitida ou a parcela é recebida.' }, 'as pendências') + '</h3></div>' +
      crpPendUl(T) + '</section>'; }
  /* 10 por página, com a contagem e as páginas embaixo, sem busca nem ordem (D-115, item 12; contratoPainel.js:38-52) */
  function crpPendUl(T) { var n = T.X.length, np = Math.ceil(n / 10), pg = Math.min(CRP.pPag, np - 1), de = pg * 10, ate = Math.min(n, de + 10);
    return '<ul class="det-ativ" data-crp-pul="">' + T.X.slice(de, ate).map(function (x) { return '<li><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span><p><button type="button" class="det-link" data-crp-ver="' + (x.erro ? 'doc' : x.k) + '" data-crp-n="' + x.n + '">' + esc(x.ver) + '</button></p></li>'; }).join('') + '</ul>' +
      (np > 1 ? '<div class="crp-pag" data-crp-pager=""><span aria-live="polite">Mostrando ' + (de + 1) + ' a ' + ate + ' de ' + n + '</span><span><button type="button" class="det-link" data-crp-pg="' + (pg - 1) + '"' + (pg ? '' : ' disabled') + '>Anterior</button><button type="button" class="det-link" data-crp-pg="' + (pg + 1) + '"' + (pg < np - 1 ? '' : ' disabled') + '>Próxima</button></span></div>' : ''); }

  /* Cobrança e Nota fiscal (Configuracoes.cshtml), no Resumo depois do cadastro e com a mesma peça dele (detCopia, 3 colunas); mudam pela edição da
     cobrança recorrente, não no bloco (como a Fatura, det-49) */
  function crpBloco(t, k, L) { var fl = [], cc = 0, yy = 0;
    L.forEach(function (x) { var sp = Math.min(3, x[2] || 1); if (cc + sp > 3) { cc = 0; yy += 40; } fl.push({ k: 'r', x: x[0], l: 17 + cc * 300, w: sp * 300 - 14, y: yy }, { k: 'v', x: x[1] || '—', l: 17 + cc * 300, w: sp * 300 - 14, y: yy + 16 }); cc += sp; if (cc >= 3) { cc = 0; yy += 40; } });
    return detCopia({ t: t, folhas: fl }).replace('<section class="det-bl" data-det-bloco="copia"', '<section class="det-bl" data-det-bloco="' + k + '" tabindex="-1"'); }
  function crpCfg(r) { var c = r.cad, nf = c.nf || {}, P = c.parc || {}, modo = { apos: 'Gerar automaticamente após o recebimento', dia: 'Gerar automaticamente em dia do mês', manual: 'Gerar manualmente', nao: 'Não emitir nota fiscal' }[nf.modo] || '—';
    var cob = [['Forma de pagamento', c.forma], ['Periodicidade', r.per], ['Dia da cobrança', 'Todo dia ' + c.dia], ['Data base da cobrança', c.base ? c.base + ' · Primeira parcela em ' + crpBr(P.p1) : ''], ['Categoria', c.cat], ['Centro de custo', c.cc], ['Destinatários da cobrança', (c.dest || []).length ? c.dest.join(', ') : 'Nenhum destinatário. Sem destinatário, o envio automático da cobrança não inclui esta cobrança recorrente.' /* entrega 4b: campoDestinatariosCobranca.js:383-389; o envio automático está ligado no exemplo (08x, CRX_ENVIO_AUTO) */, 3]];
    /* D-115, bloco 2 (17/12; US-10): a regra própria, com a linha de apoio (Contratos/Configuracoes.cshtml) */
    var XE = window.MOTOR_EXT, rg = function (k, v) { var o = XE.fneOps ? XE.fneOps(k, 'contrato') : ['']; return (v || o[0]) + ' · ' + (v && v !== o[0] ? 'Só para este contrato' : 'Segue as Configurações gerais'); };
    cob.push(['E-mail de cobrança automático', rg('email', c.regraEmail), 3]);
    var nota = [['Geração automática da NFS-e', modo]].concat(XE.fnePlug && !XE.fnePlug() ? [] : [['Envio da nota fiscal', rg('nota', c.regraNota)]]).concat(nf.modo === 'nao' ? [] : (nf.modo === 'dia' ? [['Dia da emissão', 'Todo dia ' + nf.dia]] : []).concat([['Retenção de ISS', nf.iss ? 'Descontada do valor a cobrar' : 'Não descontada do valor a cobrar'], ['Observação na nota', nf.obs || 'Sem observação'], ['Empresa emitente', nf.emp], ['Local da prestação do serviço', nf.mun ? nf.mun + '/' + nf.uf : '']]));
    return crpBloco('Cobrança', 'crp-cobranca', cob) + crpBloco('Nota fiscal', 'crp-nota', nota); }

  function crpResumo(m, r, T, corpo) { var col = m.querySelector('.det-duas > .det-col:not(.det-apoio)') || corpo.querySelector('.det-col'), ap = m.querySelector('.det-apoio');
    corpo.insertAdjacentHTML('afterbegin', crpAvisos(r, T));
    var cad = col && [].filter.call(col.querySelectorAll(':scope > section'), function (s) { var h = s.querySelector('h3'); return h && /^Cadastro d/.test(h.textContent.trim()); })[0];
    if (cad) cad.insertAdjacentHTML('afterend', crpCfg(r)); else if (col) col.insertAdjacentHTML('beforeend', crpCfg(r));
    if (ap) { ap.insertAdjacentHTML('afterbegin', crpPendBl(T)); crpAtivPoe(ap.querySelector('section[data-det-bloco="atividades"]'), crpAtiv(r, T).slice(0, 3)); } }

  function crpPagina(t, m) { var r = crpPag(); if (!r) return; if (CRP.id !== r.id) { CRP.id = r.id; CRP.chip = CRP.nchip = 'todas'; CRP.pm = CRP.alvo = CRP.obsEd = null; } crpCss();
    var T = crpTudo(r), sel = m.querySelector('.det-abas [role=tab][aria-selected="true"]'), aba = sel ? sel.getAttribute('data-det-aba') : 'Resumo', corpo = m.querySelector('.det-corpo');
    if (corpo) { if (aba === 'Resumo') crpResumo(m, r, T, corpo);
      else if (aba === 'Valores' || aba === 'Notas fiscais') corpo.innerHTML = '<div class="det-col">' + (aba === 'Valores' ? crpValores(r, T) : crpNotasAba(r, T)) + '</div>';
      else if (aba === 'Atividades') crpAtivPoe(corpo.querySelector('section[data-det-bloco="atividades"]'), crpAtiv(r, T)); }
    if (r.st === 'Encerrado') [].forEach.call(m.querySelectorAll('[data-det-editar^="recorrente:"]'), function (b) { b.setAttribute('aria-disabled', 'true'); b.title = 'Cobrança recorrente encerrada não pode ser editada.'; }); /* D-96, entrega 4a: o Editar abre o cadastro (08x), menos na encerrada */
    if (CRP.alvo != null) { var al = m.querySelector('[data-crp-parc="' + CRP.alvo + '"]'); CRP.alvo = null; if (al) setTimeout(function () { al.scrollIntoView({ block: 'center' }); al.focus(); }, 0); }
    if (CRP.foco) { var fs = CRP.foco; CRP.foco = null; setTimeout(function () { var f = $(fs); if (f) { if (f.tagName === 'SECTION') f.scrollIntoView({ block: 'center' }); f.focus(); } }, 0); } }
  /* D-109: o encadeamento do MOTOR_EXT.pagina fica no motor (ganchos) e chama NS.pagina (fim de cobranca-recorrente-1.js); a página aberta antes deste arquivo chegar se pinta de novo quando ele chega */

  function crpAba(nome) { var b = $('#conteudo .det-abas [data-det-aba="' + nome + '"]'); if (b) b.click(); }
  crecEv(4, function (e) { var g = e.target, b; if (!g || !g.closest || !crpPag()) return;
    if ((b = g.closest('#conteudo [data-crp-pa]'))) { e.stopImmediatePropagation(); e.preventDefault(); var x = b.getAttribute('data-crp-pa'), n = b.getAttribute('data-crp-n'); CRP.pm = null; CRP.foco = '#conteudo [data-crp-pm="' + n + '"]';
      if (/^Baixar |^Emitir recibo/.test(x)) { conteudo(); acxAviso('Gerando arquivo para download'); return; }
      if (/^Copiar /.test(x)) { conteudo(); acxAviso(x === 'Copiar código Pix' ? 'Código Pix copiado.' : 'Linha digitável copiada.'); return; }
      if (crvTrata(x)) { CRP.foco = null; conteudo(); crvVai(x, crpPag(), +n); return; } /* D-96 entrega 3b: as janelas e as confirmações da parcela (08v) */
      detAvisa(x); return; }
    if ((b = g.closest('#conteudo [data-crp-pm]'))) { e.stopImmediatePropagation(); e.preventDefault(); var k = +b.getAttribute('data-crp-pm'); CRP.pm = CRP.pm === k ? null : k; CRP.foco = CRP.pm ? '#conteudo [data-crp-menu] [role=menuitem]' : '#conteudo [data-crp-pm="' + k + '"]'; conteudo(); return; }
    if (CRP.pm != null && !g.closest('[data-crp-menu]')) { e.stopImmediatePropagation(); e.preventDefault(); CRP.pm = null; conteudo(); return; } /* o clique fora só fecha o menu (HOJ-09) */
    if ((b = g.closest('#conteudo [data-crp-chip]'))) { e.stopImmediatePropagation(); CRP.chip = b.getAttribute('data-crp-chip'); CRP.foco = '#conteudo [data-crp-chip="' + CRP.chip + '"]'; conteudo(); return; }
    if ((b = g.closest('#conteudo [data-crp-nchip]'))) { e.stopImmediatePropagation(); CRP.nchip = b.getAttribute('data-crp-nchip'); CRP.foco = '#conteudo [data-crp-nchip="' + CRP.nchip + '"]'; conteudo(); return; }
    if ((b = g.closest('#conteudo [data-crp-ir]'))) { e.stopImmediatePropagation(); e.preventDefault(); var alvo = '#conteudo [data-det-bloco="' + b.getAttribute('data-crp-ir') + '"]', sa = $('#conteudo .det-abas [aria-selected="true"]');
      if (sa && sa.getAttribute('data-det-aba') === 'Resumo') { var s0 = $(alvo); if (s0) { s0.scrollIntoView({ block: 'center' }); s0.focus(); } return; }
      CRP.foco = alvo; crpAba('Resumo'); return; }
    if ((b = g.closest('#conteudo [data-crp-pg]'))) { e.stopImmediatePropagation(); e.preventDefault(); if (b.disabled) return; var rp = crpPag(); if (!rp) return; CRP.pPag = +b.getAttribute('data-crp-pg');
      var sp = $('#conteudo [data-det-bloco="crp-pendencias"]'), TP = crpTudo(rp); if (sp) { var u = sp.querySelector('[data-crp-pul]'), pq = sp.querySelector('[data-crp-pager]'); if (pq) pq.remove(); if (u) u.outerHTML = crpPendUl(TP); var nb = sp.querySelector('[data-crp-pg="' + b.getAttribute('data-crp-pg') + '"]:not([disabled])') || sp.querySelector('[data-crp-pg]:not([disabled])'); if (nb) nb.focus(); } return; }
    if ((b = g.closest('#conteudo [data-crp-disp]'))) { e.stopImmediatePropagation(); e.preventDefault(); var rd = crpPag(), fd = rd && crpFalta(rd, crpTudo(rd)); if (!fd) return; CRP.dispP[rd.id] = fd.ult + '|' + fd.fim; CRP.foco = '#conteudo [data-det-aba][aria-selected="true"]'; conteudo(); return; }
    if ((b = g.closest('#conteudo [data-crp-falta]'))) { e.stopImmediatePropagation(); e.preventDefault(); var rg = crpPag(), Tg = rg && crpTudo(rg), fg = rg && crpFalta(rg, Tg); if (!fg || !NS.crpFaltaGera) return; NS.crpFaltaGera(rg, Tg, fg); return; }
    if ((b = g.closest('#conteudo [data-crp-ver]'))) { e.stopImmediatePropagation(); e.preventDefault(); var nv = +b.getAttribute('data-crp-n');
      if (b.getAttribute('data-crp-ver') === 'nota') { var rr = crpPag(), TT = rr && crpTudo(rr); CRP.nchip = TT && TT.N.some(function (z) { return z.p === nv && z.st === 'Com erro'; }) ? 'Com erro' : 'todas'; crpAba('Notas fiscais'); return; }
      CRP.chip = 'todas'; CRP.alvo = nv; crpAba('Valores'); return; }
    if (g.closest('#conteudo [data-crw-add]')) { e.stopImmediatePropagation(); e.preventDefault(); CRP.foco = null; crwAbre(crpPag()); return; } /* D-96 entrega 3c: a Nova nota de serviço com a parcela (08w) */
    if ((b = g.closest('#conteudo [data-crp-msg]'))) { e.stopImmediatePropagation(); e.preventDefault(); detAvisa(b.getAttribute('data-crp-msg')); return; } /* o aviso padrão, como os itens do «Mais opções» */
    if ((b = g.closest('#conteudo [data-crp-obs]'))) { e.stopImmediatePropagation(); e.preventDefault(); var oa = b.getAttribute('data-crp-obs'), ro = crpPag();
      if (oa === 'abre') { CRP.obsEd = ro.id; CRP.foco = '#crp-obs-tx'; conteudo(); return; }
      if (oa === 'salva') { var tx = $('#crp-obs-tx'); CRP.obs[ro.id] = tx ? tx.value.trim() : ''; }
      CRP.obsEd = null; CRP.foco = '#conteudo [data-crp-obs="abre"]'; conteudo(); return; }
    if ((b = g.closest('#conteudo [data-crp-nf]'))) { e.stopImmediatePropagation(); acxAviso('Gerando arquivo para download'); return; }
  });
  /* teclado: Esc fecha o ⋮ e devolve o foco; setas, Home e End no menu e nos filtros rápidos (escolha única: a seta já escolhe) */
  crecEv(5, function (e) { if (!crpPag()) return; var t = e.target, mv = function (L, i) { var j = e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (/Right|Down/.test(e.key) ? 1 : -1) + L.length) % L.length; return L[j]; };
    if (e.key === 'Escape' && CRP.pm != null) { e.stopImmediatePropagation(); var k = CRP.pm; CRP.pm = null; CRP.foco = '#conteudo [data-crp-pm="' + k + '"]'; conteudo(); return; }
    if (e.key === 'Escape' && CRP.obsEd && t && t.id === 'crp-obs-tx') { e.stopImmediatePropagation(); CRP.obsEd = null; CRP.foco = '#conteudo [data-crp-obs="abre"]'; conteudo(); return; }
    var mn = t && t.closest && t.closest('#conteudo [data-crp-menu]');
    if (mn && /^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); var bs = [].slice.call(mn.querySelectorAll('[role=menuitem]')); mv(bs, bs.indexOf(t)).focus(); return; }
    var ch = t && t.closest && t.closest('#conteudo [data-crp-chip], #conteudo [data-crp-nchip]');
    if (ch && /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); var cs = [].slice.call(ch.parentNode.querySelectorAll('[role=radio]')); mv(cs, cs.indexOf(ch)).click(); }
  });

  /* ===== 12/12 (2ª passada da conferência, volta 25; PM do Financeiro, D-44): Ações em massa da lista, como a produção. Fontes: Auvo_Suite contratos.js:688-760 (os botões) e
     1043-1110 (as confirmações), 1135-1320 (os campos da nota e do boleto), 1407-1540 (o envio e o resultado); envioSemDestinatarios.js:43-84; acoesEmMassaFinanceiro.js:65-330;
     ContratosController.cs:2068-2178; NotaFiscalController.cs:2549-2580; auvo.internal ContratoCommandHandle.cs:1244-1290 (boleto até a data), CobrancasEmMassaCommandHandler.cs:68-85
     e 263 (cobranças em aberto; sem cobrança ativa conta a cobrança recorrente), SelecaoLimpezaFinanceira.cs:228-298 e ImpactoLimpezaFinanceira.cs:140-170 (o Excluir em massa é o da
     limpeza, AT-5097: leva as parcelas, cancela o boleto/Pix não pago e apaga o recebimento lançado; não é o Excluir da página). O diálogo e a palavra são os do lote (05c,
     MOTOR_EXT.loteAbre; telas/acoes/lote-acoes.json › cobrancas-recorrentes); daqui vêm os números, o campo de cada ação, a validação, o resultado e a mudança no dado ===== */
  var CRR_LT = ['Enviar cobrança por e-mail', 'Gerar nota fiscal', 'Gerar documentos de cobrança', 'Cancelar cobranças', 'Excluir'];
  /* 13/12 (D-111, item 64 de a-definir-COM-2): como a produção, «Gerar nota fiscal» só para quem pode criar e transmitir nota (contratos.js:731-735) e «Gerar documentos
     de cobrança» só com forma de pagamento ativa em conta PJBank ou AuvoPay (contratos.js:737; FaturasController.cs:1336). O protótipo não simula perfil: as duas faltas
     se veem pelo endereço, #cobrancas-recorrentes?exemplo=sem-transmitir e ?exemplo=sem-conta-boleto (vários com vírgula) */
  function crrEx(k) { return String(window.MOTOR_EXT.crecEx || '').split(',').indexOf(k) >= 0; } /* guardado pelo gancho da lista (08s) */
  window.MOTOR_EXT.loteEsconde = function (x) { var t = E.tela; if (!t || t.id !== 'cobrancas-recorrentes') return false; return x === 'Gerar nota fiscal' ? crrEx('sem-transmitir') : x === 'Gerar documentos de cobrança' ? crrEx('sem-conta-boleto') : false; };
  function crrPl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function crrLtMarc() { var L = crrRecs(); return [].filter.call(document.querySelectorAll('#conteudo [data-mt-card]'), function (k) { var c = k.querySelector('input[type="checkbox"]'); return c && c.checked; })
    .map(function (k) { var id = String(k.getAttribute('data-mt-card') || '').split(':')[1]; return L.filter(function (r) { return r.id === id; })[0]; }).filter(Boolean); }
  function crrLtDe(K) { var L = crrRecs(); return ((K && K.entra) || []).map(function (it) { var id = String(it.chave || '').split(':')[1]; return L.filter(function (r) { return r.id === id; })[0]; }).filter(Boolean); }
  function crrLtAb(r) { return crpTudo(r).L.filter(function (p) { return p.ds === 'emitido'; }); } /* o boleto ou Pix em aberto (não pago) */
  function crrLtDl() { return $('.ds-dialogo-veu[data-la] .ds-dialogo'); }
  function crrLtCampo(h) { var dl = crrLtDl(), pw = dl && dl.querySelector('#la-palavra'), cp = pw && pw.closest('.cr-c'); if (cp) cp.insertAdjacentHTML('beforebegin', h); }
  function crrLtLimpa() { if (MA.FIN) MA.FIN.sel = {}; if (laLimpa) laLimpa(); conteudo(); } /* a seleção sai, como na produção (idsContratosSelecionados = []): a da lista do Financeiro (FIN.sel) e a do lote (05c) */
  /* o Excluir: os números e o «Antes de excluir, o sistema vai:» do resumo da produção (painelExclusao e blocoAntesDeExcluir, case contratos) */
  function crrLtExcTx(rs, base) { var nc = 0, fu = 0, cb = 0, rc = 0, hj = perHoje();
    rs.forEach(function (r) { crpTudo(r).L.forEach(function (p) { nc++; if (!p.rec && !p.pp && p.venc >= hj) fu++; if (p.ds === 'emitido') cb++; if (p.rec || p.pp) rc++; }); });
    var a = []; if (fu) a.push('apagar ' + crrPl(fu, 'conta futura já gerada por essas cobranças recorrentes e ainda em aberto', 'contas futuras já geradas por essas cobranças recorrentes e ainda em aberto'));
    if (cb) a.push('cancelar ' + crrPl(cb, 'boleto/Pix que ainda não foi pago', 'boletos/Pix que ainda não foram pagos'));
    if (rc) a.push('apagar o recebimento já lançado em ' + crrPl(rc, 'conta (recebida total ou parcialmente)', 'contas (recebidas total ou parcialmente)'));
    return crrPl(rs.length, 'cobrança recorrente', 'cobranças recorrentes') + ' e ' + crrPl(nc, 'conta a receber vinculada', 'contas a receber vinculadas') + '. ' + (a.length ? 'Antes de excluir, o sistema vai: ' + a.join('; ') + '. ' : '') + base; }
  function crrLote(x) { if (CRR_LT.indexOf(x) < 0) return false; var rs = crrLtMarc();
    if (x === 'Cancelar cobranças' && !rs.some(function (r) { return crrLtAb(r).length; })) { acxAviso('Nenhuma cobrança em aberto nos registros selecionados.'); return true; } /* sem cobrança em aberto, a confirmação não abre (acoesEmMassaFinanceiro.js:257-260) */
    XM.loteAbre(x); var dl = crrLtDl(), tx = dl && dl.querySelector('#la-dl-tx'); if (!dl) return true;
    if (tx && x === 'Cancelar cobranças') { var em = 0, sem = 0; rs.forEach(function (r) { var k = crrLtAb(r).length; em += k; if (!k) sem++; });
      tx.textContent = crrPl(em, 'cobrança em aberto a cancelar', 'cobranças em aberto a cancelar') + '; ' + sem + ' sem cobrança ativa (nada a fazer). ' + tx.textContent; }
    if (tx && x === 'Excluir') tx.textContent = crrLtExcTx(rs, tx.textContent);
    if (x === 'Gerar nota fiscal') crrLtCampo('<div class="cr-c"><label for="crr-lt-nf">Gerar notas fiscais para as cobranças recorrentes que: <i class="req" aria-hidden="true">*</i></label><select id="crr-lt-nf" aria-required="true"><option value="">Selecione</option>' +
      '<option value="1">Possuem recebimentos com vencimento no mês vigente e ainda não possuem nenhuma nota fiscal autorizada emitida no mesmo período.</option><option value="2">Possuem recebimentos com vencimento no mês vigente, independentemente de possuírem ou não notas fiscais autorizadas emitidas no mesmo período.</option></select></div>');
    if (x === 'Gerar documentos de cobrança') crrLtCampo('<div class="cr-c"><label for="crr-lt-ate">Gerar boletos até a data <i class="req" aria-hidden="true">*</i></label><input id="crr-lt-ate" type="date" min="' + perHoje() + '" aria-required="true"></div>');
    return true; }
  /* depois da palavra: o resultado e o dado, como a produção. Fase de captura na janela: roda antes do 05c (documento) */
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-la-dl-ok]'), K = LA && LA.k; if (!b || b.getAttribute('aria-disabled') === 'true' || !E.tela || E.tela.id !== 'cobrancas-recorrentes' || !K || CRR_LT.indexOf(K.rot) < 0) return;
    var rs = crrLtDe(K), x = K.rot, hj = perHoje(), pare = function (m, f) { e.stopImmediatePropagation(); e.preventDefault(); acxAviso(m); if (f) f.focus(); }, fim = function (m) { e.stopImmediatePropagation(); e.preventDefault(); laFecha(); crrLtLimpa(); if (m) acxAviso(m); };
    var toca = function (r) { if (NS.crjVisual) { NS.crjVisual(r); r.mais = NS.crjMais(r); } };
    if (x === 'Gerar nota fiscal') { var op = $('#crr-lt-nf'); if (!op || !op.value) { pare('Selecione uma das opções de cobranças recorrentes para gerar notas fiscais.', op); return; }
      var mes = hj.slice(0, 7), quem = MA.anxQuem ? MA.anxQuem() : 'Você';
      rs.forEach(function (r) { var nf = r.cad.nf = r.cad.nf || {}, T = crpTudo(r), ps = T.L.filter(function (p) { return String(p.venc).slice(0, 7) === mes; }); if (!ps.length) return;
        if (op.value === '1' && T.N.some(function (n) { return n.st === 'Emitida' && String(n.dt).slice(0, 7) === mes; })) return;
        nf.man = (nf.man || []).concat(ps.map(function (p) { return { st: 'Em transmissão', p: p.n, dt: hj, por: quem }; })); });
      fim('Nota(s) fiscal(is) gerada(s) com sucesso'); return; } /* NotaFiscalController.cs:2577, notaFiscalGeradaComSucesso */
    if (x === 'Gerar documentos de cobrança') { var di = $('#crr-lt-ate'); if (!di || !di.value) { pare('Nenhuma data selecionada', di); return; } if (di.value < hj) { pare('Selecione uma data igual ou posterior à de hoje.', di); return; }
      rs.forEach(function (r) { if (!crpDoc(r)) return; var P = r.cad.parc, tira = function (l, n) { return (l || []).filter(function (k) { return k !== n; }); }, mu = 0;
        crpTudo(r).L.forEach(function (p) { if (p.rec || p.pp || p.ds === 'emitido' || p.venc < hj || p.venc > di.value) return; P.emit = tira(P.emit, p.n).concat([p.n]); P.semDoc = tira(P.semDoc, p.n); P.cancD = tira(P.cancD, p.n); P.recus = tira(P.recus, p.n); mu = 1; }); if (mu) toca(r); });
      fim('A solicitação de criação do(s) documento(s) de cobrança(s) foi gerada com sucesso, acesse a(s) cobrança(s) recorrente(s) para acompanhar o retorno'); return; } /* contratosControllerSolicitacaoCriacaoDocumentoSucesso */
    if (x === 'Enviar cobrança por e-mail') { var env = 0, sd = [], er = [];
      rs.slice().sort(function (a, c) { return a.id < c.id ? -1 : 1; }).forEach(function (r) { if (!crpTudo(r).L.some(function (p) { return !p.rec; })) return; /* sem parcela em aberto: fica fora em silêncio */
        var ds = (r.cad.dest || []).map(function (m) { return String(m || '').trim(); }).filter(Boolean), inv = ds.filter(function (m) { return !/^[^\s@]+@[^\s@]+$/.test(m); })[0];
        if (!ds.length) sd.push(r); else if (inv) er.push('#' + r.id + ' - E-mail inválido: ' + inv); else env++; });
      fim(env === 1 ? '1 e-mail de cobrança enviado.' : env + ' e-mails de cobrança enviados.');
      if (sd.length || er.length) MA.stDialogo(sd.length ? 'Envio sem destinatários' : 'E-mail de cobrança não enviado', (sd.length ? '<p class="ds-dialogo-tx">' + esc((sd.length === 1 ? '1 cobrança recorrente não recebeu o e-mail de cobrança por não ter destinatários da cobrança.' : sd.length + ' cobranças recorrentes não receberam o e-mail de cobrança por não terem destinatários da cobrança.') + ' Informe os destinatários na cobrança recorrente e envie novamente.') + '</p>' +
        '<ul class="ds-dialogo-tx" style="padding-left:var(--md-sys-space-16)">' + sd.map(function (r) { return '<li>' + esc(r.id + ' · ' + r.cli) + '</li>'; }).join('') + '</ul>' : '') + (er.length ? '<ul class="ds-dialogo-tx" style="padding-left:var(--md-sys-space-16)">' + er.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : ''), [['Fechar', 'cr-b1', null]], 'dialog');
      return; } /* ContratosController.cs:2068-2150; envioSemDestinatarios.js */
    /* Cancelar cobranças e Excluir: o 05c mostra a aba do resultado; daqui saem o dado e o texto da produção (mostrarResultado, acoesEmMassaFinanceiro.js:406-435) */
    var t = null;
    if (x === 'Cancelar cobranças') { var c = 0; rs.forEach(function (r) { var ab = crrLtAb(r), P = r.cad.parc; if (!ab.length) return; ab.forEach(function (p) { P.cancD = (P.cancD || []).filter(function (k) { return k !== p.n; }).concat([p.n]); P.emit = (P.emit || []).filter(function (k) { return k !== p.n; }); c++; }); toca(r); });
      t = ['Cancelamento concluído', crrPl(c, 'cobrança cancelada.', 'cobranças canceladas.')]; }
    if (x === 'Excluir') { var L = crrRecs(); rs.forEach(function (r) { var i = L.indexOf(r); if (i >= 0) L.splice(i, 1); }); t = ['Exclusão concluída', crrPl(rs.length, 'registro excluído.', 'registros excluídos.')]; }
    setTimeout(function () { var a = $('#cr-aba[data-la]'), h = a && a.querySelector('.cr-topo h2'), p = a && a.querySelector('[data-la-res]'); if (h && t) { h.textContent = t[0]; a.setAttribute('aria-label', t[0]); } if (p && t) p.textContent = t[1]; crrLtLimpa(); }, 0);
  }, true);

  /* ===== D-109: o que os outros arquivos e o motor usam ===== */
  NS.CRP = CRP; NS.CRP_OBJ = CRP_OBJ; NS.crpAtiv = crpAtiv; NS.crpAtivUl = crpAtivUl; NS.crpBr = crpBr; NS.crpDias = crpDias; NS.crpDiasDoc = crpDiasDoc; NS.crpDiasTx = crpDiasTx; NS.crpDoc = crpDoc; NS.crpDocMin = crpDocMin; NS.crpIso = crpIso; NS.crpLista = crpLista; NS.crpMes = crpMes; NS.crpPag = crpPag; NS.crpParcelas = crpParcelas; NS.crpRec = crpRec; NS.crpSoma = crpSoma; NS.crpTab = crpTab; NS.crpTudo = crpTudo;
  NS.depois = function (t, m) { try { crrDepois(t, m); } catch (e) { if (window.console) console.error('[cobranca-recorrente] lista', e); } }; /* acabamento da lista montada (era o MOTOR_EXT.depois do 08s) */
  NS.lote = crrLote; /* volta 25: o MOTOR_EXT.finLote do motor (ganchos) chama */
  NS.chip = crrChip; NS.lista = function (t, todos) { try { crrOrdena(todos); crrFilSinc(); crrRecs().forEach(function (r) { r.quando = crrIso((r.cad || {}).fim); }); /* D-105 item 7: o período da barra filtra pelo fim da vigência (produção: contratos.js:376-398, tipoData fimVigencia); a tela abre sem período, com todas */ crrKpis(t.fin, t); } catch (e) { if (window.console) console.error('[cobranca-recorrente] indicadores', e); } }; /* era o MOTOR_EXT.montaLista do 08s */
  NS.pagina = function (t, m) { try { crpPagina(t, m); } catch (e) { if (window.console) console.error('[cobranca-recorrente] página', e); } }; /* era o MOTOR_EXT.pagina do 08t */
  XM.crec1 = { pinta: function () {} }; XM.sob('crec2', 'cobranca-recorrente-2');
})();
