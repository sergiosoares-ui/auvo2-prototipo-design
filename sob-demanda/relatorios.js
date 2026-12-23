/* ===== relatorios (sob demanda) ===== 18/12/2026, PM do Service (peso do leve; régua do time de produto, #1112-discovery-7 e -8, e D-109: primeiro
   carregamento até 4,63 MB). Com as seis frentes do estudo da Maira juntas (ramo pm/service/integra-maira-2026-12-18, ponta 9225914c2), o primeiro
   carregamento foi a 4,80 MB. Aqui mora o CORPO de quatro módulos do motor que só os Relatórios usam, sem mudar o que eles fazem: motor/14c-relatorio-km.js
     (Km rodado › editar o km informado), motor/14e-rel-montar.js (a faixa «Montar relatório» de Colaboradores e a montagem própria «relatorio-colab»,
     SVC-1216-652 e -656), motor/14f-rel-prontos.js («Relatórios prontos» na Visão geral, Clientes atendidos e Orçamentos, SVC-1216-650 e -651) e
     motor/14g-rel-criador.js («Mudar este relatório», a montagem própria de OS, Clientes e Equipamentos e «Meus relatórios», SVC-1216-653 a -656).
   No motor, nos mesmos módulos e no mesmo lugar da ordem, fica o que tem de existir desde o começo: as telas montadas (relTelaNova), os ganchos da cadeia
   (MOTOR_EXT.pagina, colArea, relGuardado e os ouvintes, que chamam as funções daqui) e o gancho do abreTela (fim do 14g): o 1º relatório espera este
   arquivo e o Topo de relatório (componentes/topo-relatorio.js, que saiu do index.html), do jeito do Mapa e do Calendário da Agenda (03-agenda ›
   agvScripts). Sem rede, a tela abre como sem eles. Usa o motor pela ponte MOTOR_EXT.relApi (14e-rel-montar.js), com os mesmos nomes de antes. O texto
   abaixo é o dos módulos; mudou só a casca: o embrulho do gancho virou função (rmPagina, rpPagina, rcPagina, rcColArea, que recebem o gancho de antes), o
   ouvinte virou função em OUVE, e o dado «montar» da relatorio-colab vem para cá. */
(function () {
  var A = window.MOTOR_EXT && window.MOTOR_EXT.relApi; if (!A || window.MOTOR_EXT.relMont) return;
  var E = A.E, D = A.D(), TELAS = A.TELAS, esc = A.esc, ic = A.ic, pega = A.pega, OUVE = { rm: {}, rc: {}, rkm: {} };
  function conteudo() { return A.conteudo(); }
  function relVerPor(id) { return A.relVerPor(id); }
  function relKmTab() { return A.relKmTab(); }
  function catTela() { return A.catTela(); }
  function acxAviso() { return A.acxAviso.apply(null, arguments); }
  /* o dado de exemplo da montagem própria de Colaboradores (era o 5º argumento do relTelaNova('relatorio-colab'), 14e) */
  if (TELAS['relatorio-colab'] && !TELAS['relatorio-colab'].montar) TELAS['relatorio-colab'].montar = {"periodo":"Esta semana, 05/10 – 10/10","custoKm":1.2,"os":[{"dia":"05/10","sem":"Seg","col":"Ana Silveira","ex":310,"de":70,"pa":60,"os":9901,"cli":"Hospital São Lucas","tipo":"Preventiva","ki":40,"ks":41,"ke":5,"kd":8},{"dia":"05/10","sem":"Seg","col":"Carlos Mendes","ex":230,"de":40,"pa":60,"os":9902,"cli":"Hospital São Lucas","tipo":"Preventiva","ki":16,"ks":17,"ke":2,"kd":3},{"dia":"05/10","sem":"Seg","col":"Carlos Mendes","ex":150,"de":35,"pa":0,"os":9903,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Preventiva","ki":14,"ks":14,"ke":2,"kd":3},{"dia":"05/10","sem":"Seg","col":"Lucas Machado","ex":280,"de":50,"pa":60,"os":9904,"cli":"Academia Corpo Forte","tipo":"Corretiva","ki":19,"ks":21,"ke":2,"kd":3},{"dia":"05/10","sem":"Seg","col":"Paulo Antunes","ex":220,"de":40,"pa":60,"os":9905,"cli":"Padaria Bom Grão","tipo":"Corretiva","ki":13,"ks":14,"ke":2,"kd":2},{"dia":"05/10","sem":"Seg","col":"Paulo Antunes","ex":145,"de":40,"pa":0,"os":9906,"cli":"Hospital São Lucas","tipo":"Instalação","ki":13,"ks":14,"ke":2,"kd":2},{"dia":"05/10","sem":"Seg","col":"Rafael Souza","ex":205,"de":35,"pa":60,"os":9907,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Higienização","ki":14,"ks":14,"ke":2,"kd":3},{"dia":"05/10","sem":"Seg","col":"Rafael Souza","ex":140,"de":35,"pa":0,"os":9908,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Preventiva","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"06/10","sem":"Ter","col":"Ana Silveira","ex":300,"de":65,"pa":60,"os":9909,"cli":"Academia Corpo Forte","tipo":"Preventiva","ki":38,"ks":38,"ke":5,"kd":7},{"dia":"06/10","sem":"Ter","col":"Carlos Mendes","ex":215,"de":40,"pa":60,"os":9910,"cli":"Clínica Vida Sul","tipo":"Preventiva","ki":16,"ks":17,"ke":2,"kd":3},{"dia":"06/10","sem":"Ter","col":"Carlos Mendes","ex":145,"de":40,"pa":0,"os":9911,"cli":"Hospital São Lucas","tipo":"Corretiva","ki":15,"ks":16,"ke":2,"kd":3},{"dia":"06/10","sem":"Ter","col":"Lucas Machado","ex":290,"de":55,"pa":60,"os":9912,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Corretiva","ki":21,"ks":23,"ke":3,"kd":3},{"dia":"06/10","sem":"Ter","col":"Paulo Antunes","ex":340,"de":75,"pa":60,"os":9913,"cli":"Academia Corpo Forte","tipo":"Instalação","ki":25,"ks":26,"ke":3,"kd":4},{"dia":"06/10","sem":"Ter","col":"Rafael Souza","ex":330,"de":65,"pa":60,"os":9914,"cli":"Padaria Bom Grão","tipo":"Higienização","ki":27,"ks":26,"ke":3,"kd":4},{"dia":"07/10","sem":"Qua","col":"Ana Silveira","ex":335,"de":55,"pa":45,"os":9915,"cli":"Clínica Vida Sul","tipo":"Preventiva","ki":32,"ks":33,"ke":4,"kd":6},{"dia":"07/10","sem":"Qua","col":"Carlos Mendes","ex":220,"de":35,"pa":45,"os":9916,"cli":"Hospital São Lucas","tipo":"Preventiva","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"07/10","sem":"Qua","col":"Carlos Mendes","ex":145,"de":35,"pa":0,"os":9917,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Corretiva","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"07/10","sem":"Qua","col":"Lucas Machado","ex":285,"de":60,"pa":45,"os":9918,"cli":"Academia Corpo Forte","tipo":"Corretiva","ki":23,"ks":25,"ke":3,"kd":4},{"dia":"07/10","sem":"Qua","col":"Paulo Antunes","ex":345,"de":90,"pa":45,"os":9919,"cli":"Padaria Bom Grão","tipo":"Instalação","ki":30,"ks":31,"ke":3,"kd":5},{"dia":"07/10","sem":"Qua","col":"Rafael Souza","ex":355,"de":75,"pa":45,"os":9920,"cli":"Hospital São Lucas","tipo":"Higienização","ki":31,"ks":31,"ke":3,"kd":5},{"dia":"08/10","sem":"Qui","col":"Ana Silveira","ex":330,"de":60,"pa":60,"os":9921,"cli":"Hospital São Lucas","tipo":"Preventiva","ki":35,"ks":35,"ke":5,"kd":6},{"dia":"08/10","sem":"Qui","col":"Carlos Mendes","ex":235,"de":40,"pa":60,"os":9922,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Preventiva","ki":15,"ks":16,"ke":2,"kd":3},{"dia":"08/10","sem":"Qui","col":"Carlos Mendes","ex":155,"de":45,"pa":0,"os":9923,"cli":"Academia Corpo Forte","tipo":"Preventiva","ki":17,"ks":19,"ke":2,"kd":3},{"dia":"08/10","sem":"Qui","col":"Lucas Machado","ex":300,"de":50,"pa":60,"os":9924,"cli":"Clínica Vida Sul","tipo":"Corretiva","ki":19,"ks":21,"ke":2,"kd":3},{"dia":"08/10","sem":"Qui","col":"Paulo Antunes","ex":225,"de":30,"pa":60,"os":9925,"cli":"Hospital São Lucas","tipo":"Corretiva","ki":10,"ks":10,"ke":1,"kd":2},{"dia":"08/10","sem":"Qui","col":"Paulo Antunes","ex":150,"de":30,"pa":0,"os":9926,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Instalação","ki":10,"ks":10,"ke":1,"kd":1},{"dia":"08/10","sem":"Qui","col":"Rafael Souza","ex":210,"de":35,"pa":60,"os":9927,"cli":"Academia Corpo Forte","tipo":"Higienização","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"08/10","sem":"Qui","col":"Rafael Souza","ex":140,"de":35,"pa":0,"os":9928,"cli":"Padaria Bom Grão","tipo":"Preventiva","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"09/10","sem":"Sex","col":"Ana Silveira","ex":190,"de":40,"pa":30,"os":9929,"cli":"Clínica Vida Sul","tipo":"Preventiva","ki":23,"ks":24,"ke":3,"kd":4},{"dia":"09/10","sem":"Sex","col":"Carlos Mendes","ex":230,"de":55,"pa":40,"os":9930,"cli":"Hospital São Lucas","tipo":"Preventiva","ki":21,"ks":23,"ke":2,"kd":4},{"dia":"09/10","sem":"Sex","col":"Lucas Machado","ex":165,"de":35,"pa":20,"os":9931,"cli":"Rede Bom Preço Supermercados (12 lojas)","tipo":"Corretiva","ki":14,"ks":14,"ke":2,"kd":2},{"dia":"09/10","sem":"Sex","col":"Paulo Antunes","ex":185,"de":60,"pa":45,"os":9932,"cli":"Academia Corpo Forte","tipo":"Corretiva","ki":20,"ks":21,"ke":2,"kd":3},{"dia":"09/10","sem":"Sex","col":"Rafael Souza","ex":180,"de":45,"pa":30,"os":9933,"cli":"Padaria Bom Grão","tipo":"Instalação","ki":19,"ks":18,"ke":2,"kd":3}],"ponto":{"Ana Silveira":{"esp":1800,"trab":1720,"ext":0,"fal":80,"faltas":0,"dias":5},"Carlos Mendes":{"esp":1920,"trab":1990,"ext":70,"fal":0,"faltas":0,"dias":5},"Paulo Antunes":{"esp":1920,"trab":1880,"ext":0,"fal":40,"faltas":0,"dias":5},"Lucas Machado":{"esp":1800,"trab":1565,"ext":0,"fal":235,"faltas":0,"dias":5},"Rafael Souza":{"esp":1680,"trab":1815,"ext":135,"fal":0,"faltas":0,"dias":5}},"app":{"Ana Silveira":{"gps":"Ligado","net":"Conectado","bat":"78%","ver":"4.12.0"},"Carlos Mendes":{"gps":"Ligado","net":"Conectado","bat":"64%","ver":"4.12.0"},"Paulo Antunes":{"gps":"Desligado","net":"Conectado","bat":"41%","ver":"4.11.2"},"Lucas Machado":{"gps":"Ligado","net":"Sem internet","bat":"22%","ver":"4.11.2"},"Rafael Souza":{"gps":"Ligado","net":"Conectado","bat":"87%","ver":"4.12.0"}},"estoque":{"Ana Silveira":{"un":9,"prod":2},"Bruno Rocha":{"un":6,"prod":1},"Carlos Mendes":{"un":4,"prod":2},"Lucas Machado":{"un":8,"prod":1},"Paulo Antunes":{"un":6,"prod":3},"Rafael Souza":{"un":3,"prod":1}}};
  /* ===== 14c-relatorio-km ===== */

  /* ===== relatorio-km ===== (RELAT-6 029, /ds-codigo, 07/12; #1207-maestro-w-20 (3)) */
  /* Relatórios › Km rodado › Ver detalhe (relatorio-km.feature, «Editar o km informado de uma OS»): edita-se o km informado, na própria célula, e o valor da OS se recalcula; o valor em reais não se edita. No lugar do «Alterar
     valor» da v142. A forma é a da célula que já existia, com o que o bloco editável da página de detalhe faz (11-detalhe-editar): foco no campo, Enter salva, Esc e «Cancelar» voltam, e o foco volta ao botão. O valor por km é o
     da própria linha. A coluna «Km informado» da tabela de cima e o indicador «Informado × sistema» acompanham; o «Valor» de cima não, porque no exemplo ele é calculado pelo km total. Vale na sessão. Só tela */
  var RKM = {}, rkmNum = function (x) { return parseFloat(String(x).replace(/[^0-9,.-]/g, '').replace(/[.](?=[0-9]{3})/g, '').replace(',', '.')); }, rkmKm = function (n) { return String(Math.round(n * 10) / 10).replace('.', ',') + ' km'; }, rkmRs = function (n) { return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  function rkmCols(t) { var h = [].map.call(t.querySelectorAll('thead th'), function (x) { return x.textContent.trim(); }); return { km: h.indexOf('Km informado'), vl: h.indexOf('Valor da OS') }; }
  function rkmPoe(tr, c, n) { if (!tr._rkm) { var k0 = rkmNum(tr.cells[c.km].textContent), v0 = rkmNum(tr.cells[c.vl].textContent); tr._rkm = { k: k0, t: k0 ? v0 / k0 : 0 }; } var r = tr._rkm; tr.cells[c.km].textContent = rkmKm(n == null ? r.k : n); tr.cells[c.vl].textContent = rkmRs((n == null ? r.k : n) * r.t); }
  function rkmDetalhe() { var k = relKmTab(), c = k && rkmCols(k.t); if (!k || c.km < 0 || c.vl < 0) return; [].forEach.call(k.t.querySelectorAll('tbody tr'), function (tr) { var b = tr.querySelector('[data-r1-kmval]'); if (!b) return; var i = b.getAttribute('data-r1-kmval'), g = RKM[k.quem + '|' + i]; b.textContent = 'Editar km informado'; if (g) rkmPoe(tr, c, g.n); }); }
  /* 15/12 D-111 (CAD-9-4; relatorios-colaboradores.feature «O km informado não tem aprovação»): o detalhe capturado (relatorio-km-estados.json) trazia «Status», «Aprovar» e «Reprovar»; saem aqui, sem mexer na captura (as âncoras dos estados dependem dela); o km informado se corrige pelo «Editar km informado» */
  function rkmSemAprova() { var k = relKmTab(); if (!k) return; var t = k.t; if (k.col >= 0) [].forEach.call(t.querySelectorAll('tr'), function (tr) { var x = tr.cells[k.col]; if (x) x.remove(); });
    [].forEach.call(t.querySelectorAll('[data-r1-kmap],[data-r1-kmrp]'), function (b) { var n = b.nextSibling; if (n && n.nodeType === 3 && /^\s*·\s*$/.test(n.nodeValue)) n.remove(); b.remove(); });
    var nt = t.closest('[data-r1-km-det]').querySelector('.r1-nota'); if (nt) nt.textContent = nt.textContent.replace('Aprovar ou reprovar vale para o km informado pelo técnico no app.', 'Corrigir o km informado de uma OS refaz o valor dela e o do colaborador.'); }
  /* a tabela de cima: o Topo refaz a célula pelo data-h e conta pelo data-v */
  function rkmCima() { var pg = document.querySelector('[data-rel-pag="relatorio-km"]'), t = pg && [].filter.call(pg.querySelectorAll('table'), function (x) { return !x.closest('[data-r1-km-det]') && x.querySelector('tbody tr'); })[0], cb, ci; if (!t) return false; cb = [].map.call(t.querySelectorAll('thead th'), function (x) { return (x.getAttribute('data-col') || x.textContent).trim(); }); ci = cb.indexOf('Km informado'); if (ci < 0) return false;
    [].forEach.call(t.querySelectorAll('tbody tr:not([data-tr-aberta])'), function (tr) { var q = tr.cells[0], td = tr.cells[ci], nm, d = 0; if (!q || !td) return; nm = (q.getAttribute('data-v') || q.textContent).trim(); Object.keys(RKM).forEach(function (k) { if (k.split('|')[0] === nm) d += RKM[k].n - RKM[k].k; }); if (td._rkm0 == null) td._rkm0 = rkmNum(td.getAttribute('data-v') || td.textContent); var x = rkmKm(td._rkm0 + d); if (td.hasAttribute('data-h')) { td.setAttribute('data-h', x); td.setAttribute('data-v', x); } td.textContent = x; }); return true; }
  function rkmTudo() { if (catTela() !== 'relatorio-km') return; rkmSemAprova(); rkmDetalhe(); if (Object.keys(RKM).length && rkmCima() && window.MOTOR_EXT.topoRefaz && document.querySelector('[data-tr-barra]')) window.MOTOR_EXT.topoRefaz('relatorio-km'); }
  function rkmFecha(tr, foco) { var c = rkmCols(tr.closest('table')), k = relKmTab(), b = tr.querySelector('[data-r1-kmval]'), g = RKM[k.quem + '|' + b.getAttribute('data-r1-kmval')]; rkmPoe(tr, c, g ? g.n : null); if (foco) b.focus(); }
  function rkmEdita(b) { var tr = b.closest('tr'), c = rkmCols(tr.closest('table')), td = tr.cells[c.km], ab = tr.closest('table').querySelector('[data-rkm-in]'), v; if (ab) { v = ab.closest('tr'); rkmFecha(v, false); if (v === tr) { b.focus(); return; } } rkmPoe(tr, c, rkmNum(td.textContent)); v = td.textContent.replace(' km', '');
    td.innerHTML = '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap;justify-content:flex-end"><input type="text" inputmode="decimal" data-rkm-in aria-label="Km informado da OS ' + esc(tr.cells[1].textContent.trim()) + '" value="' + esc(v) + '" style="width:72px;height:var(--altura-32);box-sizing:border-box;font:inherit;text-align:right;border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-extra-small-increased);padding:0 var(--md-sys-space-8)"> km <button type="button" class="r1-lk" data-rkm-ok>Salvar</button><button type="button" class="r1-lk" data-rkm-nao>Cancelar</button></span>'; var i = td.querySelector('input'); i.focus(); i.select(); }
  function rkmSalva(tr) { var c = rkmCols(tr.closest('table')), td = tr.cells[c.km], i = td.querySelector('[data-rkm-in]'), tx = i.value.trim(), n = /^[0-9]{1,5}([.,][0-9])?$/.test(tx) ? rkmNum(tx.replace('.', ',')) : NaN, k = relKmTab(), ch = k.quem + '|' + tr.querySelector('[data-r1-kmval]').getAttribute('data-r1-kmval'), er = td.querySelector('[data-rkm-er]');
    if (isNaN(n)) { i.setAttribute('aria-invalid', 'true'); i.style.borderColor = 'var(--risco-texto)'; if (!er) { td.insertAdjacentHTML('beforeend', '<div data-rkm-er id="rkm-er" role="alert" style="color:var(--risco-texto);font-size:var(--md-sys-typescale-label-medium-size);font-weight:600;white-space:normal">Use um número, como 18 ou 18,5.</div>'); i.setAttribute('aria-describedby', 'rkm-er'); } i.focus(); return; }
    var an = RKM[ch], era = an ? an.n : tr._rkm.k; if (n === era) { rkmFecha(tr, true); return; } RKM[ch] = { n: n, k: tr._rkm.k }; rkmFecha(tr, true); rkmTudo(); acxAviso('Km informado alterado. Desfazer', function () { if (an) RKM[ch] = an; else delete RKM[ch]; var q = relKmTab(), b = q && q.quem === k.quem && q.t.querySelector('[data-r1-kmval="' + ch.split('|')[1] + '"]'); if (b) rkmPoe(b.closest('tr'), rkmCols(q.t), an ? an.n : null); rkmCima(); if (catTela() === 'relatorio-km') window.MOTOR_EXT.topoRefaz('relatorio-km'); }); }
  OUVE.rkm.click = function (e) { var b = e.target && e.target.closest && e.target.closest('[data-r1-km-det] button'); if (!b) return; var a = b.hasAttribute('data-r1-kmval') ? 1 : b.hasAttribute('data-rkm-ok') ? 2 : b.hasAttribute('data-rkm-nao') ? 3 : 0; if (!a) return; e.stopImmediatePropagation(); e.preventDefault(); if (a === 1) rkmEdita(b); else if (a === 2) rkmSalva(b.closest('tr')); else rkmFecha(b.closest('tr'), true); };
  OUVE.rkm.keydown = function (e) { var i = e.target && e.target.matches && e.target.matches('[data-rkm-in]') ? e.target : null; if (!i || (e.key !== 'Enter' && e.key !== 'Escape')) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.key === 'Enter') rkmSalva(i.closest('tr')); else rkmFecha(i.closest('tr'), true); };
  /* ===== fim relatorio-km ===== */
  /* ===== 14e-rel-montar (o cabeçalho segue no motor) ===== */
  /* Maira, 15/12 12h27, literal: «Faça um estudo de como poderiamos unificar todos os relatorio de colaborador, em uma interface que gerasse diferentes os
     diferentes relatorios que tem hoje, possibilitando mais cruzamentos.» Estudo estudos/relatorios-colaborador-2026-12-15, PROPOSTA B («Montar relatório», sem
     «Salvar»); handoff docs/estado/handoff-desenho-2026-12-15-tres-do-ramo.md, pedido 2. TOCA REGRA DE NEGÓCIO: sim (à /gherkin, pelo mural).
     O QUE FAZ
     - [Service, 18/12, SVC-1216-652: a coluna de Relatórios MANTÉM o grupo «Colaboradores» com os seis itens, na ordem de hoje (relatorios-colaboradores.feature
       «Onde ficam os relatórios de Colaboradores»); no ramo da Maira o grupo virou UM item, com «telas» = as seis + a montagem. A montagem própria não tem item:
       chega-se a ela pela faixa.]
     - Em cima de cada um dos seis relatórios de hoje e da montagem entra a faixa «Montar relatório»: «Começar de» (os seis, escolha única) e, numa linha,
       «O que medir» (Tempo, Ponto, Km, App, Estoque) × «Por» (Colaborador, Equipe, Dia, Cliente, Tipo de OS, OS) × «Ver como» (Tabela, Barras, Dia a dia).
     - Montagem igual a um dos seis = a tela de hoje, inteira (colunas, indicadores, filtros, detalhe, arquivos): nada dela muda. O período vai junto (relVerPor).
     - Montagem diferente = a tela «relatorio-colab», gerada aqui com o MESMO Topo de relatório (componentes/topo-relatorio.js): a tabela é somada das 33 OS de
       exemplo de telas/relatorio-colab.json › montar (SIMULADO; fecha com os totais das seis telas) e indicadores, painel, busca, ordenar e Colunas são os do DS.
     - Combinação que não existe fica desligada, com o motivo na dica e na linha de apoio: Ponto só por Colaborador ou Equipe; App e Estoque só por Colaborador;
       «Barras» não vale por OS nem por Dia nem só com App; «Dia a dia» abre cada linha por dia e só vale com Tempo e Km, fora de «Por: Dia» e «Por: OS».
       O bloqueio é dos dois lados e nada se desmarca sozinho; a última medida não desliga.
     - Sem «Salvar» (RP-004, fora do v1): a montagem própria vale enquanto a aba do navegador está aberta (sessionStorage).
     FALTA NO DS (declarado no mural): a faixa «Montar relatório» como organismo (aqui: Chip de filtro de escolha única, Botões segmentados e campo de lista, que
     existem); o Seletor com rótulo ao lado, fora da barra. Textos: design-escrita; movimento: design-microinteracao (.12s da casa; sem movimento com
     prefers-reduced-motion). Robô fixo: lotes/rel-montar-1215/rel-montar.mjs */
  var RM_PRE = [
    { tela: 'relatorio-horas', nome: 'Apontamento de horas', med: ['Tempo'], por: 'OS', ver: 'Tabela' },
    { tela: 'relatorio-ponto', nome: 'Relatório de ponto', med: ['Ponto'], por: 'Colaborador', ver: 'Tabela' },
    { tela: 'relatorio-horas-dia', nome: 'Horas trabalhadas por colaborador', med: ['Tempo'], por: 'Colaborador', ver: 'Dia a dia' },
    { tela: 'relatorio-mon', nome: 'Monitoramento', med: ['App'], por: 'Colaborador', ver: 'Tabela' },
    { tela: 'relatorio-km', nome: 'Km rodado', med: ['Km'], por: 'Colaborador', ver: 'Tabela' },
    { tela: 'relatorio-estoque-colab', nome: 'Estoque por colaborador', med: ['Estoque'], por: 'Colaborador', ver: 'Tabela' }];
  var RM_MED = [['Tempo', 'Execução, deslocamento e pausas'], ['Ponto', 'Esperado, extras, faltantes e saldo'], ['Km', 'Total e valor do km'], ['App', 'GPS, internet, bateria e versão'], ['Estoque', 'Unidades com cada colaborador']];
  var RM_POR = ['Colaborador', 'Equipe', 'Dia', 'Cliente', 'Tipo de OS', 'OS'], RM_VER = [['Tabela', 'Números linha a linha, com total'], ['Barras', 'Quem tem mais e quem tem menos'], ['Dia a dia', 'Cada linha aberta por dia do período']];
  var RM_SO = { Ponto: ['Colaborador', 'Equipe'], App: ['Colaborador'], Estoque: ['Colaborador'] };
  var RM_MOT = { Ponto: 'O ponto é do dia inteiro do colaborador e não se divide por OS. Escolha «Colaborador» ou «Equipe».', App: 'O App só se mede por colaborador: é o último registro de cada aparelho. Escolha «Colaborador».', Estoque: 'O Estoque só se mede por colaborador: é o saldo de hoje de cada um. Escolha «Colaborador».' };
  var RM_UNI = { Colaborador: ['colaborador', 'colaboradores'], Equipe: ['equipe', 'equipes'], Dia: ['dia', 'dias'], Cliente: ['cliente', 'clientes'], 'Tipo de OS': ['tipo de OS', 'tipos de OS'], OS: ['OS', 'OS'] };
  var RM_IND1 = { Colaborador: ['Colaboradores', 'com registro no período'], Equipe: ['Equipes', 'com OS no período'], Dia: ['Dias com OS', 'no período'], Cliente: ['Clientes atendidos', 'com OS no período'], 'Tipo de OS': ['Tipos de OS', 'com OS no período'], OS: ['OS no período', 'com registro de tempo ou km'] };
  var RM_PERG = { 'Tempo+Km|Cliente': 'Quanto tempo e quanto km cada cliente exigiu da equipe?', 'Tempo+Km|Tipo de OS': 'Que tipo de OS pede mais tempo e mais km da equipe?', 'Ponto+Km|Colaborador': 'Quem rodou mais e ficou devendo horas no período?', 'Tempo|Dia': 'Como o tempo da equipe se distribui pelos dias do período?', 'Km|OS': 'Quanto rodamos em cada OS no período?' };
  var RM = { med: ['Tempo', 'Km'], por: 'Cliente', ver: 'Tabela' }, RM_FIL = {}, RM_FOCO = null, RM_DIZ = '';
  try { var rmS = JSON.parse(sessionStorage.getItem('rm-montagem') || 'null'); if (rmS && rmS.med && rmS.med.length && RM_POR.indexOf(rmS.por) >= 0) RM = { med: rmS.med.filter(function (m) { return RM_MED.some(function (x) { return x[0] === m; }); }), por: rmS.por, ver: rmS.ver }; if (!RM.med.length) RM.med = ['Tempo', 'Km']; } catch (e) {}
  function rmEhTela(id) { return id === 'relatorio-colab' || RM_PRE.some(function (p) { return p.tela === id; }); }
  function rmPre(id) { return RM_PRE.filter(function (p) { return p.tela === id; })[0] || null; }
  function rmOrd(med) { return RM_MED.map(function (x) { return x[0]; }).filter(function (m) { return med.indexOf(m) >= 0; }); }
  function rmIgual(st) { var k = rmOrd(st.med).join('+'); return RM_PRE.filter(function (p) { return p.med.join('+') === k && p.por === st.por && p.ver === st.ver; })[0] || null; }
  function rmEstado(t) { var p = rmPre(t.id); return p ? { med: p.med.slice(), por: p.por, ver: p.ver } : { med: rmOrd(RM.med), por: RM.por, ver: RM.ver }; }
  /* por que uma opção está desligada ('' = ligada) */
  function rmMedMot(m, st) { return st.med.indexOf(m) < 0 && RM_SO[m] && RM_SO[m].indexOf(st.por) < 0 ? RM_MOT[m] : st.med.length === 1 && st.med[0] === m ? 'Escolha ao menos uma medida: marque outra antes de desmarcar esta.' : ''; }
  function rmPorMot(p, st) { var m = st.med.filter(function (x) { return RM_SO[x] && RM_SO[x].indexOf(p) < 0; })[0]; return m ? 'desmarque ' + m + ' para medir por ' + p : ''; }
  function rmVerMot(v, st) { var so = function (L) { return st.med.every(function (m) { return L.indexOf(m) >= 0; }); };
    if (v === 'Barras') return st.por === 'OS' ? 'São OS demais para comparar em barras. Escolha outro «Por».' : st.por === 'Dia' ? 'Por Dia já mostra o dia a dia. Escolha «Tabela».' : so(['App']) ? 'O App mostra estado, não quantidade. Escolha «Tabela».' : '';
    if (v === 'Dia a dia') return st.por === 'Dia' ? 'Já há uma linha por dia. Escolha «Tabela».' : st.por === 'OS' ? 'Cada OS já tem o dia dela. Escolha «Tabela».' : !so(['Tempo', 'Km']) ? 'Dia a dia só vale com Tempo e Km: Ponto fecha no período, e App e Estoque não têm período.' : '';
    return ''; }
  function rmNome(st) { var m = rmOrd(st.med), j = m.length > 1 ? m.slice(0, -1).join(', ') + ' e ' + m[m.length - 1] : m[0]; return j + ' por ' + (st.por === 'OS' || st.por === 'Tipo de OS' ? st.por : st.por.toLowerCase()) + (st.ver === 'Barras' ? ', em barras' : st.ver === 'Dia a dia' ? ', dia a dia' : ''); }
  /* ---------- a faixa ---------- */
  function rmFaixa(t) {
    var st = rmEstado(t), ig = rmIgual(st), h = '<div class="rm" data-rm="" data-ds="falta no DS: Montar relatório" role="group" aria-label="Montar relatório">';
    h += '<div class="rm-l"><b class="rm-rot" id="rm-r1">Começar de</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rm-r1">' + RM_PRE.map(function (p, i) { var on = ig === p;
      return '<button type="button" role="radio" aria-checked="' + on + '" tabindex="' + (on || (!ig && !i) ? 0 : -1) + '" data-rm-pre="' + p.tela + '">' + esc(p.nome) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rm-r2">O que medir</b><div class="ds-seg" data-ds="Botões segmentados" role="group" aria-labelledby="rm-r2">' + RM_MED.map(function (m) { var on = st.med.indexOf(m[0]) >= 0, mot = rmMedMot(m[0], st), off = mot && !on;
      return '<button type="button" aria-pressed="' + on + '"' + (off ? ' aria-disabled="true"' : '') + ' data-rm-med="' + m[0] + '" title="' + esc(off ? mot : m[1]) + '">' + m[0] + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rm-r3">Por</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rm-r3" data-rm-por="">' + RM_POR.map(function (p) { var on = p === st.por, mot = on ? '' : rmPorMot(p, st);
      return '<button type="button" role="radio" aria-checked="' + on + '"' + (mot ? ' aria-disabled="true"' : '') + ' tabindex="' + (on ? 0 : -1) + '" data-rm-porv="' + p + '" title="' + esc(mot || 'Uma linha por ' + (p === 'OS' || p === 'Tipo de OS' ? p : p.toLowerCase())) + '">' + p + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rm-r4">Ver como</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rm-r4">' + RM_VER.map(function (v) { var on = st.ver === v[0], mot = on ? '' : rmVerMot(v[0], st);
      return '<button type="button" role="radio" aria-checked="' + on + '"' + (mot ? ' aria-disabled="true"' : '') + ' tabindex="' + (on ? 0 : -1) + '" data-rm-ver="' + v[0] + '" title="' + esc(mot || v[1]) + '">' + v[0] + '</button>'; }).join('') + '</div></div>';
    var fil = t.id === 'relatorio-colab' ? ['Colaborador', 'Equipe'].filter(function (k) { return RM_FIL[k]; }).map(function (k) { return k + ': ' + RM_FIL[k]; }).join(' · ') : '';
    h += '<p class="rm-diz" role="status" aria-live="polite" data-rm-diz="">' + esc(RM_DIZ || (ig ? '' : 'Montagem própria: ' + rmNome(st) + '. Ela não fica guardada ao fechar o navegador.' + (fil ? ' Filtrado por ' + fil + '.' : ''))) + '</p></div>';
    RM_DIZ = ''; return h;
  }
  function rmPoe(t, m) {
    var pg = m.querySelector('[data-rel-pag]'); if (!pg || pg.querySelector('[data-rm]')) return; var area = pg.querySelector('[data-r111]'), d = document.createElement('div'); d.innerHTML = rmFaixa(t); d = d.firstChild;
    if (area && area.parentNode) area.parentNode.insertBefore(d, area); else { var rz = pg.firstElementChild || pg; rz.insertBefore(d, rz.firstChild); }
    if (t.id === 'relatorio-colab') { var s = document.querySelector('#topo .tt [data-v1-titulo-item]'), sub = s && s.closest('span[style*="column"]'); sub = sub && [].filter.call(sub.children, function (x) { return /text-overflow/.test(x.getAttribute('style') || ''); })[0]; if (sub) { var n = rmNome(rmEstado(t)); sub.textContent = n.charAt(0).toUpperCase() + n.slice(1); } }
    if (RM_FOCO) { var f = d.querySelector(RM_FOCO); RM_FOCO = null; if (f) f.focus({ preventScroll: true }); }
  }
  /* ---------- a montagem própria: a tabela, somada das OS de exemplo ---------- */
  function rmHM(x) { return Math.floor(x / 60) + ' h ' + String(Math.round(x % 60)).padStart(2, '0'); }
  function rmMonta(t) {
    var st = rmEstado(t), MO = t.montar || {}, tem = function (m) { return st.med.indexOf(m) >= 0; }, dd = st.ver === 'Dia a dia', por = st.por, eqDe = {}, EQ = window.MOTOR_EXT.equipes ? window.MOTOR_EXT.equipes() : [];
    EQ.forEach(function (e) { (e.tecnicos || []).forEach(function (n) { eqDe[n] = e.nome; }); });
    var passa = function (col) { return (!RM_FIL.Colaborador || col === RM_FIL.Colaborador) && (!RM_FIL.Equipe || eqDe[col] === RM_FIL.Equipe); };
    var ch = { Colaborador: function (o) { return o.col; }, Equipe: function (o) { return eqDe[o.col] || 'Sem equipe'; }, Dia: function (o) { return o.dia + ' · ' + o.sem; }, Cliente: function (o) { return o.cli; }, 'Tipo de OS': function (o) { return o.tipo; }, OS: function (o) { return String(o.os); } }[por];
    var G = {}, ordG = [], pega0 = function (k, dia) { var kk = (dia ? dia + '|' : '') + k; if (!G[kk]) { G[kk] = { k: k, dia: dia, n: 0, ex: 0, de: 0, pa: 0, ki: 0, ks: 0, ke: 0, kd: 0, cols: {}, o: null }; ordG.push(kk); } return G[kk]; };
    if (tem('Tempo') || tem('Km')) (MO.os || []).filter(function (o) { return passa(o.col); }).forEach(function (o) { var g = pega0(ch(o), dd ? o.dia + ' · ' + o.sem : ''); g.n++; g.o = o; g.cols[o.col] = 1; ['ex', 'de', 'pa', 'ki', 'ks', 'ke', 'kd'].forEach(function (c) { g[c] += o[c] || 0; }); });
    var deCol = function (mapa) { Object.keys(mapa || {}).filter(passa).forEach(function (c) { pega0(por === 'Equipe' ? eqDe[c] || 'Sem equipe' : c, '').cols[c] = 1; }); };
    if (tem('Ponto')) deCol(MO.ponto); if (tem('App')) deCol(MO.app); if (tem('Estoque')) deCol(MO.estoque);
    var cab = [], num = {}, add = function (n, ehNum) { cab.push(n); if (ehNum) num[n] = 1; }, soKm = st.med.length === 1 && tem('Km'), vKm = soKm ? 'Valor' : 'Valor do km', custo = MO.custoKm || 1.2;
    if (dd) add('Dia'); add(por); if (por === 'OS') { add('Data'); add('Cliente'); add('Colaborador'); }
    if ((tem('Tempo') || tem('Km')) && por !== 'OS') add('OS', 1);
    if (tem('Tempo')) ['Em execução', 'Em deslocamento', 'Pausas', 'Tempo total'].forEach(function (c) { add(c, 1); });
    if (tem('Ponto')) ['Horas esperadas', 'Trabalhado', 'Extras', 'Faltantes', 'Saldo', 'Faltas'].forEach(function (c) { add(c, 1); });
    if (tem('Km')) { (soKm ? ['Km informado', 'Km do sistema', 'Km entre OS', 'Km total', 'Km em deslocamento', vKm] : ['Km total', 'Km em deslocamento', vKm]).forEach(function (c) { add(c, 1); }); if (por !== 'OS') add('Km por OS', 1); }
    if (tem('App')) ['GPS', 'Internet', 'Bateria', 'Versão do aplicativo'].forEach(function (c) { add(c); });
    if (tem('Estoque')) ['Unidades', 'Produtos diferentes'].forEach(function (c) { add(c, 1); });
    var br2 = function (v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }, dec = function (v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
    var sal = function (x) { return (x < 0 ? '−' : '+') + rmHM(Math.abs(x)); }, T = { n: 0, ex: 0, de: 0, pa: 0, ki: 0, ks: 0, ke: 0, kd: 0, esp: 0, trab: 0, ext: 0, fal: 0, faltas: 0, un: 0, prod: 0 };
    var val = function (g) { var cs = Object.keys(g.cols), P = { esp: 0, trab: 0, ext: 0, fal: 0, faltas: 0, tem: 0 }, A = (MO.app || {})[g.k], S = { un: 0, prod: 0, tem: 0 };
      cs.forEach(function (c) { var p = (MO.ponto || {})[c]; if (p) { P.tem = 1; ['esp', 'trab', 'ext', 'fal', 'faltas'].forEach(function (x) { P[x] += p[x]; }); } var e = (MO.estoque || {})[c]; if (e) { S.tem = 1; S.un += e.un; S.prod += e.prod; } });
      var kt = g.ks + g.ke, V = { 'Dia': g.dia, OS: String(g.n), Data: g.o ? g.o.dia : '—', Cliente: g.o ? g.o.cli : '—', Colaborador: g.o ? g.o.col : '—',
        'Em execução': rmHM(g.ex), 'Em deslocamento': rmHM(g.de), 'Pausas': rmHM(g.pa), 'Tempo total': rmHM(g.ex + g.de + g.pa),
        'Horas esperadas': P.tem ? rmHM(P.esp) : '—', 'Trabalhado': P.tem ? rmHM(P.trab) : '—', 'Extras': P.tem ? rmHM(P.ext) : '—', 'Faltantes': P.tem ? rmHM(P.fal) : '—', 'Saldo': P.tem ? sal(P.ext - P.fal) : '—', 'Faltas': P.tem ? String(P.faltas) : '—',
        'Km informado': g.ki + ' km', 'Km do sistema': g.ks + ' km', 'Km entre OS': g.ke + ' km', 'Km total': kt + ' km', 'Km em deslocamento': g.kd + ' km', 'Km por OS': g.n ? dec(kt / g.n) + ' km' : '—',
        'GPS': A ? A.gps : '—', 'Internet': A ? A.net : '—', 'Bateria': A ? A.bat : '—', 'Versão do aplicativo': A ? A.ver : '—', 'Unidades': S.tem ? S.un + ' un.' : '—', 'Produtos diferentes': S.tem ? String(S.prod) : '—' };
      V[vKm] = br2(kt * custo); V[por] = g.k; if (!g.n && (tem('Tempo') || tem('Km'))) ['OS', 'Em execução', 'Em deslocamento', 'Pausas', 'Tempo total', 'Km informado', 'Km do sistema', 'Km entre OS', 'Km total', 'Km em deslocamento', vKm].forEach(function (c) { V[c] = '—'; });
      ['n', 'ex', 'de', 'pa', 'ki', 'ks', 'ke', 'kd'].forEach(function (x) { T[x] += g[x]; }); ['esp', 'trab', 'ext', 'fal', 'faltas'].forEach(function (x) { T[x] += P[x]; }); T.un += S.un; T.prod += S.prod; return V; };
    var td = function (c, v, tg) { return [tg || 'td', num[c] ? { 'class': 'n' } : {}, v == null ? '' : v]; };
    var corpoL = ordG.map(function (kk) { var V = val(G[kk]); return ['tr'].concat(cab.map(function (c) { return td(c, V[c]); })); });
    var kT = T.ks + T.ke, TV = { OS: String(T.n), 'Em execução': rmHM(T.ex), 'Em deslocamento': rmHM(T.de), 'Pausas': rmHM(T.pa), 'Tempo total': rmHM(T.ex + T.de + T.pa), 'Horas esperadas': rmHM(T.esp), 'Trabalhado': rmHM(T.trab), 'Extras': rmHM(T.ext), 'Faltantes': rmHM(T.fal), 'Saldo': '—', 'Faltas': String(T.faltas),
      'Km informado': T.ki + ' km', 'Km do sistema': T.ks + ' km', 'Km entre OS': T.ke + ' km', 'Km total': kT + ' km', 'Km em deslocamento': T.kd + ' km', 'Km por OS': '—', 'Unidades': T.un + ' un.', 'Produtos diferentes': '' };
    TV[vKm] = br2(kT * custo); if (por === 'OS') TV.OS = '';
    var pe = ['tr'].concat(cab.map(function (c, i) { return td(c, i ? (TV[c] == null ? '' : TV[c]) : 'Total'); }));
    var tabela = ['table', ['thead', ['tr'].concat(cab.map(function (c) { return td(c, c, 'th'); }))], ['tbody'].concat(corpoL), ['tfoot', pe]];
    t.foto.corpo = [['div', { 'data-era-main': '', style: 'width:100%;max-width:1920px;margin:0 auto;padding:var(--md-sys-space-24) var(--md-sys-space-24) var(--md-sys-space-32);box-sizing:border-box;display:flex;flex-direction:column;gap:var(--md-sys-space-24)' },
      ['div', { 'data-v1-tela-desenho': 'REL-MONTAR', style: 'display:flex;flex-direction:column;gap:var(--md-sys-space-16);max-width:1280px;min-width:0' },
        ['div', { 'data-r111': '', 'data-ds': 'Tela de área' }, ['div', { 'class': 'r1-barra', role: 'toolbar', 'aria-label': 'Barra de ferramentas do relatório' }], ['div', { 'class': 'r1-tiles' }],
          ['section', { 'class': 'r1-cx', style: 'padding:var(--md-sys-space-8) var(--md-sys-space-8) var(--md-sys-space-4)' }, ['div', { 'class': 'r1-tw' }, tabela]]]]]];
    /* o Topo de relatório: indicadores (o 1º conta as linhas; os outros 3 vêm das medidas, em rodízio), painel e barra */
    var gr = dd ? 'Dia' : por, grN = dd ? 'dia' : (por === 'OS' || por === 'Tipo de OS' ? por : por.toLowerCase()), uni = dd ? ['linha', 'linhas'] : RM_UNI[por], temCol = cab.indexOf('Colaborador') >= 0, hoje = st.med.every(function (m) { return m === 'App' || m === 'Estoque'; });
    var IND = { Tempo: [{ rotulo: 'Em execução', calc: { fn: 'somaTempo', col: 'Em execução', uni: uni } }, { rotulo: 'Em deslocamento', calc: { fn: 'somaTempo', col: 'Em deslocamento', uni: uni } }, { rotulo: 'Pausas', calc: { fn: 'somaTempo', col: 'Pausas', uni: uni } }],
      Ponto: [{ rotulo: 'Trabalhado', calc: { fn: 'somaTempo', col: 'Trabalhado', uni: uni } }, { rotulo: 'Horas esperadas', calc: { fn: 'somaTempo', col: 'Horas esperadas', uni: uni } }, { rotulo: 'Faltantes', calc: { fn: 'somaTempo', col: 'Faltantes', uni: uni } }],
      Km: [{ rotulo: 'Km total', calc: { fn: 'soma', col: 'Km total', uni: 'km' } }, { rotulo: 'Valor do km', calc: { fn: 'soma', col: vKm, moeda: true, comp: br2(custo) + ' por km' } }, { rotulo: 'Km em deslocamento', calc: { fn: 'pctDe', a: 'Km em deslocamento', b: 'Km total', uni: 'km', ra: 'Deslocamento', rb: 'km total' } }],
      App: [{ rotulo: 'GPS desligado', calc: { fn: 'conta', onde: { GPS: { em: ['Desligado'] } }, uni: ['colaborador', 'colaboradores'] } }, { rotulo: 'Sem internet', calc: { fn: 'conta', onde: { Internet: { em: ['Sem internet'] } }, uni: ['colaborador', 'colaboradores'] } }, { rotulo: 'App desatualizado', calc: { fn: 'conta', onde: { 'Versão do aplicativo': { em: ['4.11.2'] } }, uni: ['colaborador', 'colaboradores'] } }],
      Estoque: [{ rotulo: 'Unidades com a equipe', calc: { fn: 'soma', col: 'Unidades', uni: 'un.', comp: 'saldo de hoje' } }] };
    var GRA = { Tempo: [['tex', { titulo: 'Tempo em execução, por ' + grN, pergunta: 'Onde a equipe passou mais tempo?', calc: { fn: 'tempoPor', grupo: gr, col: 'Em execução' }, tempo: true }], ['tde', { titulo: 'Tempo em deslocamento, por ' + grN, pergunta: 'Onde se gasta mais tempo no caminho?', calc: { fn: 'tempoPor', grupo: gr, col: 'Em deslocamento' }, tempo: true }]],
      Ponto: [['ptr', { titulo: 'Trabalhado, por ' + grN, pergunta: 'Quem trabalhou mais no período?', calc: { fn: 'tempoPor', grupo: gr, col: 'Trabalhado' }, tempo: true }], ['pfa', { titulo: 'Horas faltantes, por ' + grN, pergunta: 'Quem ficou devendo horas?', calc: { fn: 'tempoPor', grupo: gr, col: 'Faltantes' }, tempo: true }]],
      Km: [['kto', { titulo: 'Km total, por ' + grN, pergunta: 'Onde mais se rodou no período?', calc: { fn: 'somaGrupo', grupo: gr, col: 'Km total' }, uni: ['km', 'km'] }], ['kva', { titulo: 'Valor do km, por ' + grN, pergunta: 'Para onde vai o custo do km?', calc: { fn: 'somaGrupo', grupo: gr, col: vKm }, moeda: true }]],
      App: [['ane', { titulo: 'Internet dos aparelhos', pergunta: 'Quantos aparelhos estão sem internet?', calc: { fn: 'contaPor', col: 'Internet' }, uni: ['colaborador', 'colaboradores'] }], ['agp', { titulo: 'GPS dos aparelhos', pergunta: 'Quantos aparelhos estão com o GPS desligado?', calc: { fn: 'contaPor', col: 'GPS' }, uni: ['colaborador', 'colaboradores'] }]],
      Estoque: [['eun', { titulo: 'Unidades, por colaborador', pergunta: 'Com quem está o material hoje?', calc: { fn: 'somaGrupo', grupo: 'Colaborador', col: 'Unidades' }, uni: ['un.', 'un.'] }]] };
    var inds = [{ rotulo: RM_IND1[por][0], calc: { fn: 'distintos', col: por, comp: hoje ? 'hoje' : RM_IND1[por][1] }, filtra: false }], filas = st.med.map(function (m) { return IND[m].slice(); }), i = 0;
    while (inds.length < 4 && filas.some(function (f) { return f.length; })) { var f = filas[i % filas.length]; i++; if (f.length) inds.push(f.shift()); }
    var graf = {}, painel = [], gf = st.med.map(function (m) { return GRA[m].slice(); }), lim = st.ver === 'Barras' ? 6 : 2; i = 0;
    while (painel.length < lim && gf.some(function (f) { return f.length; })) { var q = gf[i % gf.length]; i++; if (q.length) { var x = q.shift(); graf[x[0]] = x[1]; painel.push(x[0]); } }
    var chave = rmOrd(st.med).join('+') + '|' + por, m1 = cab.filter(function (c) { return num[c] && c !== 'OS'; })[0];
    t.topo = { pergunta: RM_PERG[chave] || 'Como estão ' + rmOrd(st.med).join(', ').replace(/, ([^,]+)$/, ' e $1') + ' por ' + grN + (hoje ? ' hoje?' : ' no período?'), barra: 'abaixo', recalcula: true, busca: 'Buscar ' + RM_UNI[por][0], agrupar: por === 'Colaborador' && !dd ? ['Sem agrupar', 'Equipe'] : ['Sem agrupar'],
      agruparCol: { Equipe: { col: 'Colaborador', grupos: 'equipes' } }, ordenar: (m1 ? [m1] : []).concat(dd ? ['Dia', por] : [por]), periodo: MO.periodo || 'Todo o período', perDaCaptura: true, semPeriodo: hoje,
      filtros: temCol ? { Colaborador: 'Colaborador', Equipe: { col: 'Colaborador', grupos: 'equipes' } } : { Equipe: { col: '—', grupos: 'equipes' } }, rodape: { 'Km por OS': { texto: '—' }, 'Saldo': { texto: '—' }, 'Produtos diferentes': { texto: '' } },
      exporta: [['Exportar', ['Exportar em Excel']]], indicadores: inds, graficos: graf, painel: painel, tabela: {} };
  }
  /* ---------- liga na página (antes do Topo de relatório, que monta depois do motor) ---------- */
  function rmPagina(t, m, rmPagAntes) {
    if (t && t.id === 'relatorio-colab' && t.montar && t.foto) rmMonta(t);
    var r = rmPagAntes ? rmPagAntes(t, m) : false; if (r && t && rmEhTela(t.id) && t.foto && !window.MOTOR_EXT.topoPula) rmPoe(t, m); /* 18/12 (Service, frente F): fora enquanto um estado capturado da v142 se aplica (14-relatorios › relAplicaT, topoPula): o estado acha o alvo pelo texto e pela posição dos filhos da página, e a faixa e a barra a mais o desviavam (o detalhe do Km rodado abria com uma segunda fila de indicadores, robô km-detalhe) */ return r;
  }
  /* a mudança: igual a um dos seis → a tela dele (o período vai junto); senão → a montagem própria */
  function rmMuda(st, foco, diz) {
    if (rmVerMot(st.ver, st)) { st.ver = 'Tabela'; diz = (diz ? diz + ' ' : '') + '«Ver como» voltou para Tabela.'; }
    st.med = rmOrd(st.med); var ig = rmIgual(st), id = ig ? ig.tela : 'relatorio-colab'; RM_FOCO = foco || null;
    if (!ig) { RM = { med: st.med, por: st.por, ver: st.ver }; try { sessionStorage.setItem('rm-montagem', JSON.stringify(RM)); } catch (e) {} RM_DIZ = diz ? diz + ' Montagem própria: ' + rmNome(st) + '.' : ''; }
    else RM_DIZ = diz || '';
    if (E.tela && E.tela.id === id) conteudo(); else relVerPor(id);
  }
  function rmAgora() { return E.tela && rmEhTela(E.tela.id) ? rmEstado(E.tela) : null; }
  function rmAvisa(x) { var p = document.querySelector('[data-rc-diz]') || document.querySelector('[data-rm-diz]'); if (p) p.textContent = x; } /* SVC-1216-792: com a linha de apoio no alto da faixa, o motivo vai para ela */
  OUVE.rm.click = function (e) {
    var g = e.target && e.target.closest ? e.target.closest('[data-rm] button') : null; if (!g) { rmFiltro(e); return; } var st = rmAgora(); if (!st) return; e.stopPropagation(); e.preventDefault();
    if (g.getAttribute('aria-disabled') === 'true') { rmAvisa(g.title); return; }
    var pre = g.getAttribute('data-rm-pre'), med = g.getAttribute('data-rm-med'), ver = g.getAttribute('data-rm-ver'), porv = g.getAttribute('data-rm-porv');
    if (porv) { if (porv === st.por) return; st.por = porv; rmMuda(st, '[data-rm-porv="' + porv + '"]'); return; } /* SVC-1216-792: o «Por» é segmentado (era <select> nativo) */
    if (pre) { if (E.tela.id === pre) return; var p = rmPre(pre); RM_FOCO = '[data-rm-pre="' + pre + '"]'; RM_DIZ = ''; relVerPor(p.tela); return; }
    if (med) { var on = st.med.indexOf(med) >= 0; if (on && st.med.length === 1) { rmAvisa('Escolha ao menos uma medida: marque outra antes de desmarcar esta.'); return; } st.med = on ? st.med.filter(function (x) { return x !== med; }) : st.med.concat(med); rmMuda(st, '[data-rm-med="' + med + '"]'); return; }
    if (ver) { if (ver === st.ver) return; st.ver = ver; rmMuda(st, '[data-rm-ver="' + ver + '"]'); }
  };
  OUVE.rm.change = function (e) { var s = e.target; if (!s || !s.matches || !s.matches('[data-rm-por]')) return; var st = rmAgora(); if (!st) return; e.stopPropagation(); st.por = s.value; rmMuda(st, '[data-rm-por]'); };
  /* teclado dos dois grupos de escolha única: as setas andam; Espaço ou Enter escolhem (o clique do botão) */
  OUVE.rm.keydown = function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-rm] [role="radiogroup"] [role="radio"], [data-rc] [role="radiogroup"] [role="radio"]') : null; if (!b || !/^Arrow(Left|Right|Up|Down)$|^Home$|^End$/.test(e.key)) return;
    var L = [].slice.call(b.parentNode.querySelectorAll('[role="radio"]')), i = L.indexOf(b), n = e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : (i + (/Right|Down/.test(e.key) ? 1 : -1) + L.length) % L.length; e.preventDefault(); e.stopPropagation();
    L.forEach(function (x, k) { x.tabIndex = k === n ? 0 : -1; }); L[n].focus(); };
  /* Filtros da montagem própria: Colaborador e Equipe valem ANTES da soma (a linha de um cliente só soma as OS de quem passou no filtro). O painel é o do Topo
     de relatório; aqui só se guarda o que foi escolhido e se refaz a tabela. Roda depois do tratador do topo (que fecha o painel) */
  function rmFiltro(e) { if (!E.tela || E.tela.id !== 'relatorio-colab') return; var g = e.target && e.target.closest ? e.target.closest('[data-tr-filw] button, [data-tr-limpa]') : null; if (!g) return; var r = g.textContent.trim(), fw = g.closest('[data-tr-filw]'), nv = null;
    if (fw && r === 'Aplicar') { nv = {}; [].forEach.call(fw.querySelectorAll('select[data-r1-f]'), function (s) { if (!/^Tod[oa]s$/.test(s.value)) nv[s.getAttribute('data-r1-f')] = s.value; }); }
    else if (r === 'Limpar' || g.hasAttribute('data-tr-limpa')) nv = {};
    if (!nv || JSON.stringify(nv) === JSON.stringify(RM_FIL)) return; RM_FIL = nv; setTimeout(function () { if (E.tela && E.tela.id === 'relatorio-colab') conteudo(); }, 0); }
  /* ===== 14f-rel-prontos ===== */
  /* Estudo estudos/relatorios-dois-niveis-2026-12-16 (decisoes-rel2.md; tela.html, op 1A). Propostas aprovadas:
     EST-REL2-1 (1A) e -2: no alto da Visão geral de Relatórios (tela «relatorios», sem item de gráfico escolhido na coluna), a seção «Relatórios
       prontos» com NOVE cartões iguais, na ordem do dado (brief, «Nível 1»), cada um com nome, a frase do que responde e o número do mês; o clique
       abre o relatório. Os gráficos por área de hoje ficam embaixo, intactos. Embaixo dos cartões, o Botão de texto «Todos os relatórios» (relatorio-todos).
     EST-REL2-6: dois prontos novos, com o selo «Novo»: «Clientes atendidos» (relatorio-clientes-atendidos) e «Orçamentos» (relatorio-orcamentos),
       gerados aqui com o MESMO Topo de relatório (componentes/topo-relatorio.js), a Linha de indicadores e a Tabela do DS, da base de exemplo
       (dados.json › tabelas.tarefas, tabelas.clientes, tabelas.orcamentos). Na coluna: «Clientes atendidos» no grupo Clientes e o grupo novo Comercial.
     EST-REL2-7 (parte): a 390 os cartões ficam um embaixo do outro (grade auto-fill com mínimo em token, ds/relatorios.css .rp-grade).
     FORA deste lote: «Mudar este relatório», «Guardar»/«Meus relatórios» (lote B) e a edição no lugar. A faixa de Colaboradores não muda.
     TRAVA (estudos/relatorios-legado-2026-12-16/cobertura.md): nenhum item da coluna por área sai nem muda de lugar (o grupo novo entra no fim).
     FALTA NO DS (declarado): o «Cartão do relatório pronto» (contorno --borda-linha e canto --canto-card, como o bloco da Visão geral) e o selo
     «Novo» (contorno --borda-secundaria, texto --acao-primaria). Robô fixo: lotes/rel2-1216/robo-rel2.mjs */
  /* Os números dos sete prontos que já existem são os do estudo (SIMULADO: o estudo os tirou do protótipo e do uso medido; não se recalculam
     com o período). Os dos dois novos saem da base de exemplo, pela mesma conta da tela deles (rpLinhasCli, rpLinhasOrc). */
  var RP = [
    { id: 'relatorio-da-os', tela: 'hoje?ind=finalizada', nome: 'Relatório da OS', frase: 'O documento que o cliente recebe, OS por OS.', num: '104', uni: 'enviados · 8 sem envio', nota: 'Abre na página da OS' },
    { id: 'os-do-periodo', tela: 'relatorio-tarefas', nome: 'OS do período', frase: 'Quais OS foram feitas e se o relatório chegou ao cliente.', num: '128', uni: 'OS' },
    { id: 'questionarios', tela: 'relatorio-quest', nome: 'Questionários', frase: 'As respostas dos questionários das OS.', num: '97', uni: 'respondidos' },
    { id: 'equipe', tela: 'relatorio-horas', nome: 'O que a equipe fez', frase: 'Tempo, km e ponto de cada colaborador.', num: '312 h', uni: 'em 4 colaboradores' },
    { id: 'equipamentos', tela: 'relatorio-txe', nome: 'Equipamentos e PMOC', frase: 'Quais equipamentos foram atendidos e o PMOC de cada um.', num: '46', uni: 'equipamentos' },
    { id: 'clientes-atendidos', tela: 'relatorio-clientes-atendidos', nome: 'Clientes atendidos', frase: 'Quem você atendeu e quantas OS cada um teve.', novo: 1,
      conta: function () { var n = rpLinhasCli().length; return [String(n), n === 1 ? 'cliente' : 'clientes']; } },
    { id: 'financeiro', tela: 'dashboard-financeira', nome: 'Financeiro', frase: 'Quanto entrou e quanto saiu: DRE e fluxo de caixa.', num: 'R$ 84.320', uni: 'recebidos', nota: 'Com o módulo Financeiro' },
    { id: 'orcamentos', tela: 'relatorio-orcamentos', nome: 'Orçamentos', frase: 'Orçamentos enviados, aprovados e recusados.', novo: 1,
      conta: function () { var L = rpLinhasOrc(), env = L.filter(function (o) { return o.sit !== 'Em elaboração'; }).length, ap = L.filter(function (o) { return o.sit === 'Aprovado'; }).length; return [String(env), 'enviados · ' + ap + (ap === 1 ? ' aprovado' : ' aprovados')]; } },
    { id: 'tickets', tela: 'relatorio-tickets', nome: 'Tickets', frase: 'Os pedidos que chegaram pelo atendimento.', num: '38', uni: 'tickets' }];
  var RP_NOVAS = { 'relatorio-clientes-atendidos': 1, 'relatorio-orcamentos': 1 };
  /* ---------- a base de exemplo ---------- */
  function rpCli(c) { return /^c\d+$/.test(String(c || '')) ? (((pega(D, 'tabelas.clientes') || {})[c] || {}).nome || c) : String(c || '—'); }
  function rpBr(v) { return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rpData(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : '—'; }
  /* uma linha por Cliente com OS na base (tabelas.tarefas); Valor = soma do valor das OS que têm valor (as finalizadas) */
  function rpLinhasCli() { var G = {}, ord = [];
    (pega(D, 'tabelas.tarefas') || []).forEach(function (o) { var k = rpCli(o.cli); if (!G[k]) { G[k] = { cli: k, n: 0, fin: 0, v: 0 }; ord.push(k); } G[k].n++; if (o.st === 'Finalizada') G[k].fin++; G[k].v += Number(o.valor) || 0; });
    return ord.map(function (k) { return G[k]; }).sort(function (a, b) { return b.n - a.n || b.v - a.v || a.cli.localeCompare(b.cli); }); }
  /* uma linha por orçamento (tabelas.orcamentos). Sem «st» = o orçamento que virou contrato (Contratos › origem «Orç. …»): Aprovado */
  function rpLinhasOrc() { return (pega(D, 'tabelas.orcamentos') || []).map(function (o) { return { n: o.n, cli: rpCli(o.cli), tit: o.titulo || '—', sit: o.st || 'Aprovado', cri: o.criado, v: Number(o.valor) || 0 }; }); }
  /* ---------- as duas telas novas (o caminho da montagem de Colaboradores, 14e-rel-montar.js › rmMonta) ---------- */
  function rpMonta(t) {
    var cab, num, lin, pe, ind, graf, perg, busca, ord, fil;
    if (t.id === 'relatorio-clientes-atendidos') {
      var C = rpLinhasCli(), tn = 0, tv = 0; cab = ['Cliente', 'OS no período', 'Finalizadas', 'Valor']; num = { 'OS no período': 1, 'Finalizadas': 1, 'Valor': 1 };
      lin = C.map(function (g) { tn += g.n; tv += g.v; return [g.cli, String(g.n), String(g.fin), rpBr(g.v)]; }); pe = ['Total', String(tn), String(C.reduce(function (a, g) { return a + g.fin; }, 0)), rpBr(tv)];
      ind = [{ rotulo: 'Clientes atendidos', calc: { fn: 'distintos', col: 'Cliente', comp: 'com OS no período' }, filtra: false },
        { rotulo: 'OS', calc: { fn: 'soma', col: 'OS no período', uni: 'OS', comp: '{Finalizadas} finalizadas' } },
        { rotulo: 'Valor', calc: { fn: 'soma', col: 'Valor', moeda: true, comp: 'das OS finalizadas' } }];
      graf = { ocl: { titulo: 'OS, por cliente', pergunta: 'Quem mais pediu OS no período?', calc: { fn: 'somaGrupo', grupo: 'Cliente', col: 'OS no período' }, uni: ['OS', 'OS'] },
        vcl: { titulo: 'Valor, por cliente', pergunta: 'De quem veio o valor das OS?', calc: { fn: 'somaGrupo', grupo: 'Cliente', col: 'Valor' }, moeda: true } };
      perg = 'Quem você atendeu e quantas OS cada um teve?'; busca = 'Buscar cliente'; ord = ['OS no período', 'Valor', 'Cliente']; fil = { Cliente: 'Cliente' };
    } else {
      var O = rpLinhasOrc(), sv = 0; cab = ['Orçamento', 'Cliente', 'Título', 'Situação', 'Criado em', 'Valor']; num = { 'Valor': 1 };
      lin = O.map(function (o) { sv += o.v; return [String(o.n), o.cli, o.tit, o.sit, rpData(o.cri), rpBr(o.v)]; }); pe = ['Total', '', '', '', '', rpBr(sv)];
      var sitU = ['orçamento', 'orçamentos'], nEnv = O.filter(function (o) { return o.sit !== 'Em elaboração'; }).length, deEnv = 'de ' + nEnv + (nEnv === 1 ? ' enviado' : ' enviados');
      ind = [{ rotulo: 'Enviados', calc: { fn: 'conta', onde: { 'Situação': { fora: ['Em elaboração'] } }, uni: sitU, comp: 'de ' + O.length + ' orçamentos' } },
        { rotulo: 'Aprovados', calc: { fn: 'conta', onde: { 'Situação': { em: ['Aprovado'] } }, uni: sitU, comp: deEnv } },
        { rotulo: 'Recusados', calc: { fn: 'conta', onde: { 'Situação': { em: ['Recusado'] } }, uni: sitU, comp: deEnv } },
        { rotulo: 'Valor aprovado', calc: { fn: 'soma', col: 'Valor', moeda: true, onde: { 'Situação': { em: ['Aprovado'] } }, comp: 'dos orçamentos aprovados' } }];
      graf = { osi: { titulo: 'Orçamentos, por situação', pergunta: 'Quantos foram aprovados e quantos recusados?', calc: { fn: 'contaPor', col: 'Situação' }, uni: sitU },
        vsi: { titulo: 'Valor, por situação', pergunta: 'Quanto está em cada situação?', calc: { fn: 'somaGrupo', grupo: 'Situação', col: 'Valor' }, moeda: true } };
      perg = 'Quantos orçamentos foram enviados, aprovados e recusados?'; busca = 'Buscar orçamento ou cliente'; ord = ['Valor', 'Cliente', 'Situação']; /* «Criado em» fora: a data dd/mm/aaaa ordenava como texto (2025 antes de 2026) */ fil = { 'Situação': 'Situação', Cliente: 'Cliente' };
    }
    var td = function (c, v, tg) { return [tg || 'td', num[c] ? { 'class': 'n' } : {}, v == null ? '' : v]; };
    var tabela = ['table', ['thead', ['tr'].concat(cab.map(function (c) { return td(c, c, 'th'); }))], ['tbody'].concat(lin.map(function (l) { return ['tr'].concat(l.map(function (v, i) { return td(cab[i], v); })); })),
      ['tfoot', ['tr'].concat(pe.map(function (v, i) { return td(cab[i], v); }))]];
    t.foto.corpo = [['div', { 'data-era-main': '', style: 'width:100%;max-width:1920px;margin:0 auto;padding:var(--md-sys-space-24) var(--md-sys-space-24) var(--md-sys-space-32);box-sizing:border-box;display:flex;flex-direction:column;gap:var(--md-sys-space-24)' },
      ['div', { 'data-v1-tela-desenho': 'REL-PRONTO-NOVO', 'data-rel-pronto-tela': t.id, style: 'display:flex;flex-direction:column;gap:var(--md-sys-space-16);max-width:1280px;min-width:0' },
        ['div', { 'data-r111': '', 'data-ds': 'Tela de área' }, ['div', { 'class': 'r1-barra', role: 'toolbar', 'aria-label': 'Barra de ferramentas do relatório' }], ['div', { 'class': 'r1-tiles' }],
          ['section', { 'class': 'r1-cx', style: 'padding:var(--md-sys-space-8) var(--md-sys-space-8) var(--md-sys-space-4)' }, ['div', { 'class': 'r1-tw' }, tabela]]]]]];
    t.topo = { pergunta: perg, barra: 'abaixo', recalcula: true, busca: busca, agrupar: ['Sem agrupar'], ordenar: ord, periodo: 'Todo o período', perDaCaptura: true, filtros: fil,
      exporta: [['Exportar', ['Exportar em Excel']]], indicadores: ind, graficos: graf, painel: Object.keys(graf), tabela: {} };
  }
  /* ---------- a seção dos prontos, no alto da Visão geral ---------- */
  /* 18/12 (PM do Service, SVC-1216-791; design, padrão v2 § 4.1, § 7 e § 13): «Todos os relatórios» sai de baixo dos cartões e vai à direita do título da seção,
     como a ação de todo bloco (embaixo ele ficava 17 px para dentro do título, x=345 contra 328, num desenho diferente); o cartão ganha 4 linhas comuns à linha
     da grade (nome, frase, número, nota), e o número fica na mesma altura em todos os cartões da linha (a nota de «Relatório da OS» e «Financeiro» o empurrava
     para cima). A nota vazia é uma linha vazia. Nenhum cartão, número, nota, ordem ou destino muda. A Visão geral é comum: regra #1208-apresentacao-41 */
  function rpSecao() {
    return '<section class="rp" data-rel-prontos="" aria-labelledby="rp-tit"><div class="rp-topo"><div class="rp-cab"><h2 class="rp-tit" id="rp-tit">Relatórios prontos</h2>' +
      '<p class="rp-diz">Os relatórios mais usados. Abra e leia: não precisa montar nada.</p></div>' +
      '<button type="button" class="ds-botao-texto" data-ds="Botão de texto" data-rel-pronto-todos="">Todos os relatórios</button></div><div class="rp-grade">' + RP.map(function (p) {
        var n = p.conta ? p.conta() : [p.num, p.uni];
        return '<button type="button" class="rp-c" data-rel-pronto="' + esc(p.id) + '" data-rel-pronto-vai="' + esc(p.tela) + '" data-ds="falta no DS: Cartão do relatório pronto">' +
          '<span class="rp-nome">' + esc(p.nome) + (p.novo ? '<span class="rp-novo" data-ds="falta no DS: Selo Novo">Novo</span>' : '') + '</span>' +
          '<span class="rp-frase">' + esc(p.frase) + '</span><span class="rp-num"><span class="rp-n">' + esc(n[0]) + '</span> <span class="rp-u">' + esc(n[1]) + '</span></span>' +
          '<span class="rp-nota">' + esc(p.nota || '') + '</span></button>'; }).join('') + '</div></section>';
  }
  function rpPoe(m) {
    var pg = m.querySelector('[data-rel-pag="relatorios"]'); if (!pg || pg.querySelector('[data-rel-prontos]')) return;
    var rz = pg.firstElementChild; if (!rz) return; var per = [].filter.call(rz.children, function (x) { return x.hasAttribute('data-rel-per-alto'); })[0], d = document.createElement('div'); d.innerHTML = rpSecao(); d = d.firstChild;
    if (per && per.nextSibling) rz.insertBefore(d, per.nextSibling); else rz.insertBefore(d, rz.firstChild);
  }
  /* ---------- liga na página (as telas novas antes do Topo de relatório; a seção depois do desenho da Visão geral) ---------- */
  function rpPagina(t, m, rpPagAntes) {
    if (t && RP_NOVAS[t.id] && t.foto) rpMonta(t);
    var r = rpPagAntes ? rpPagAntes(t, m) : false;
    if (r && t && t.id === 'relatorios' && t.foto && !window.MOTOR_EXT.relGrafItem && !window.MOTOR_EXT.topoPula) rpPoe(m); /* 18/12 (Service): fora enquanto um estado capturado da v142 se aplica, como na 14e e na 14g */
    return r;
  }
  /* ===== 14g-rel-criador ===== */
  /* Estudo estudos/relatorios-dois-niveis-2026-12-16 (decisoes-rel2.md; tela.html, op 2B; escrita.md). Propostas aprovadas (#1216-discovery-56 (2)):
     EST-REL2-3 (2B): em cada pronto, o botão «Mudar este relatório» abre a faixa já preenchida com ele («Igual ao pronto»); «Fechar a montagem» fecha;
       mudou alguma escolha = «Montagem própria», com «Guardar este relatório» e «Voltar ao pronto». Colaboradores também passa a abrir a faixa pelo botão
       (a faixa de 15/12, 14e-rel-montar.js, fica igual; só nasce fechada nos seis prontos).
     EST-REL2-4: as mesmas três escolhas («O que medir» × «Por» × «Ver como») em OS, Clientes e Equipamentos; o «Por» de cada área está em RC_AREA
       (OS: o da tela do estudo; Clientes e Equipamentos: propostos aqui, a confirmar com a engenharia, como diz o estudo). TOCA REGRA DE NEGÓCIO (à /gherkin W).
     EST-REL2-5: «Guardar este relatório» pede só o nome e o guarda em «Meus relatórios», no alto da coluna, só para quem guardou (aqui: localStorage
       do navegador). O que mudar no guardado fica guardado nele. Quem vê o guardado é regra (à /gherkin W).
     EST-REL2-7: o criador só no computador: abaixo de 600 px o botão e a faixa somem (ds/relatorios.css, .rc-*); os prontos seguem.
     Os prontos com o botão são os que têm uma montagem equivalente: OS do período, Clientes atendidos, Equipamentos e PMOC (OS × Equipamentos) e os seis
     de Colaboradores. Questionários, Pesquisa de satisfação, PMOC, Tickets, Financeiro e Orçamentos ficam sem o botão (dado de outra forma; declarado).
     FALTA NO DS (declarado): a faixa «Montar relatório» (já declarada em 15/12) e o grupo «Meus relatórios» na Coluna (é o Grupo da Coluna, com itens
     da pessoa). O aviso de guardado com «Desfazer» fica na linha de apoio da faixa (o Aviso curto do DS depende do contexto da ação em lote).
     Números da montagem: base de exemplo (dados.json › tabelas.tarefas, clientes, equipamentos), SIMULADO. Robô fixo: lotes/rel2b-1216/robo-rel2b.mjs */
  var RC_AREA = {
    os: { med: [['Quantidade', 'Quantas OS'], ['Tempo', 'Horas de execução das OS'], ['Valor', 'Valor das OS finalizadas'], ['Envio ao cliente', 'Relatórios enviados e sem envio']],
      por: ['OS', 'Cliente', 'Colaborador', 'Tipo de OS', 'Dia', 'Mês'] },
    clientes: { med: [['Quantidade', 'Quantas OS cada um teve'], ['Valor', 'Valor das OS finalizadas'], ['Envio ao cliente', 'Relatórios enviados e sem envio']],
      por: ['Cliente', 'Como chegou', 'Cliente desde', 'Colaborador', 'Tipo de OS', 'Mês'] },
    equipamentos: { med: [['Quantidade', 'Quantos equipamentos'], ['OS', 'OS de cada equipamento'], ['Garantia', 'Em garantia e com a garantia vencida']],
      por: ['Equipamento', 'Cliente', 'Categoria', 'Situação'] } };
  var RC_PRE = [
    { tela: 'relatorio-tarefas', nome: 'OS do período', area: 'os', med: ['Quantidade', 'Envio ao cliente'], por: 'OS', ver: 'Tabela' },
    { tela: 'relatorio-clientes-atendidos', nome: 'Clientes atendidos', area: 'clientes', med: ['Quantidade', 'Valor'], por: 'Cliente', ver: 'Tabela' },
    { tela: 'relatorio-txe', nome: 'Equipamentos e PMOC', area: 'equipamentos', med: ['Quantidade'], por: 'Equipamento', ver: 'Tabela' }];
  var RC_HOJE = '2026-12-16', RC_ABRE = {}, RC_MEU = null, RC_DIZ = '', RC_FOCO = null, RC_DESF = null;
  var RC = { de: 'relatorio-tarefas', area: 'os', med: ['Quantidade', 'Valor'], por: 'Cliente', ver: 'Tabela' }, RC_COLDE = 'relatorio-horas';
  try { var rcS = JSON.parse(sessionStorage.getItem('rc-montagem') || 'null'); if (rcS && RC_AREA[rcS.area]) RC = rcS; } catch (e) {}
  function rcPre(id) { return RC_PRE.filter(function (p) { return p.tela === id; })[0] || null; }
  function rcOrd(area, med) { return RC_AREA[area].med.map(function (x) { return x[0]; }).filter(function (m) { return med.indexOf(m) >= 0; }); }
  function rcIgual(st) { var k = rcOrd(st.area, st.med).join('+'), ig = function (p) { return p.area === st.area && p.med.join('+') === k && p.por === st.por && p.ver === st.ver; };
    var de = rcPre(st.de); return de && ig(de) ? de : RC_PRE.filter(ig)[0] || null; }
  function rcEstado(t) { var p = rcPre(t.id); return p ? { de: p.tela, area: p.area, med: p.med.slice(), por: p.por, ver: p.ver } : { de: RC.de, area: RC.area, med: rcOrd(RC.area, RC.med), por: RC.por, ver: RC.ver }; }
  function rcVerMot(v, st) { return v === 'Barras' && (st.por === 'OS' || st.por === 'Equipamento') ? 'São ' + (st.por === 'OS' ? 'OS' : 'equipamentos') + ' demais para comparar em barras. Escolha outro «Por».' : ''; }
  function rcMin(p) { return p === 'OS' || p === 'Tipo de OS' ? p : p.toLowerCase(); }
  function rcNome(st) { var m = rcOrd(st.area, st.med), j = m.length > 1 ? m.slice(0, -1).join(', ') + ' e ' + m[m.length - 1] : m[0]; return j + ' por ' + rcMin(st.por) + (st.ver === 'Barras' ? ', em barras' : ''); }
  function rcArea(id) { return rcPre(id) ? rcPre(id).area : id === 'relatorio-criador' ? 'criador' : typeof rmEhTela === 'function' && rmEhTela(id) ? 'colab' : ''; }
  /* ---------- Meus relatórios (localStorage: só neste navegador, só de quem guardou) ---------- */
  var RC_MEM = null; /* sem localStorage (endereço file://, modo privado): vale enquanto a página está aberta */
  function rcMeus() { if (RC_MEM) return RC_MEM.slice(); try { var L = JSON.parse(localStorage.getItem('rc-meus') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function rcGrava(L) { try { localStorage.setItem('rc-meus', JSON.stringify(L)); RC_MEM = null; } catch (e) { RC_MEM = L.slice(); } }
  function rcMeu(id) { return rcMeus().filter(function (x) { return x.id === id; })[0] || null; }
  function rcAtualizaMeu(st) { if (!RC_MEU) return; var L = rcMeus(); L.forEach(function (x) { if (x.id === RC_MEU) x.st = st; }); rcGrava(L); }
  /* ---------- a base de exemplo ---------- */
  function rcCli(c) { return /^c\d+$/.test(String(c || '')) ? (((pega(D, 'tabelas.clientes') || {})[c] || {}).nome || c) : String(c || '—'); }
  function rcBr(v) { return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rcHM(x) { return Math.floor(x / 60) + ' h ' + String(Math.round(x % 60)).padStart(2, '0'); }
  function rcDur(o) { var m = /^(\d+)h(\d*)$/.exec(String(o.dur || '')), a = /^(\d\d):(\d\d)$/.exec(o.checkin || ''), b = /^(\d\d):(\d\d)$/.exec(o.checkout || '');
    return a && b ? Math.max(0, (+b[1] * 60 + +b[2]) - (+a[1] * 60 + +a[2])) : m ? +m[1] * 60 + (+m[2] || 0) : 0; }
  function rcData(o) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(o.data || o.fim || o.criada || '')); return m ? { dia: m[3] + '/' + m[2] + '/' + m[1], mes: m[2] + '/' + m[1] } : { dia: '—', mes: '—' }; }
  function rcLinhasOS() { var C = pega(D, 'tabelas.clientes') || {};
    return (pega(D, 'tabelas.tarefas') || []).map(function (o) { var d = rcData(o), c = C[o.cli] || {}, de = /^(\d{4})-(\d\d)/.exec(c.desde || '');
      return { OS: String(o.n), Cliente: rcCli(o.cli), Colaborador: o.tec || 'Sem colaborador', 'Tipo de OS': o.tipo || '—', Dia: d.dia, 'Mês': d.mes, 'Como chegou': c.como || '—', 'Cliente desde': de ? de[2] + '/' + de[1] : '—',
        st: o.st, min: rcDur(o), v: o.st === 'Finalizada' ? Number(o.valor) || 0 : 0, env: o.relatorio ? (o.relEnviado ? 1 : 0) : null }; }); }
  function rcLinhasEq() { var TA = pega(D, 'tabelas.tarefas') || [];
    return (pega(D, 'tabelas.equipamentos') || []).map(function (q) { return { Equipamento: q.nome, Cliente: q.cliente || rcCli((q.clientes || [])[0]), Categoria: q.categoria || '—', 'Situação': q.status || '—',
      os: TA.filter(function (o) { return (o.equip || []).some(function (s) { return String(s).indexOf(q.nome) === 0; }); }).length, gar: q.garantiaAte || '', ok: !!q.garantiaAte && q.garantiaAte >= RC_HOJE }; }); }
  /* ---------- a montagem própria: tabela e Topo de relatório (o caminho de 14e-rel-montar.js › rmMonta) ---------- */
  function rcMonta(t) {
    var st = rcEstado(t), tem = function (m) { return st.med.indexOf(m) >= 0; }, por = st.por, eq = st.area === 'equipamentos', um = eq ? por === 'Equipamento' : por === 'OS';
    var L = eq ? rcLinhasEq() : rcLinhasOS(), G = {}, ord = [];
    L.forEach(function (o) { var k = o[por] || '—'; if (!G[k]) { G[k] = { k: k, o: o, n: 0, min: 0, v: 0, env: 0, sem: 0, os: 0, gar: 0, ven: 0 }; ord.push(k); } var g = G[k];
      g.n++; g.min += o.min || 0; g.v += o.v || 0; if (o.env === 1) g.env++; if (o.env === 0) g.sem++; g.os += o.os || 0; if (o.gar) { if (o.ok) g.gar++; else g.ven++; } });
    if (por === 'Dia' || por === 'Mês') ord.sort(function (a, b) { var f = function (s) { return s.split('/').reverse().join(''); }; return f(a).localeCompare(f(b)); });
    else if (!um) ord.sort(function (a, b) { return G[b].n - G[a].n || String(a).localeCompare(String(b)); });
    var cab = [], num = {}, add = function (n, ehN) { cab.push(n); if (ehN) num[n] = 1; };
    add(por); if (um && !eq) { add('Data'); add('Cliente'); add('Colaborador'); } if (um && eq) { add('Cliente'); add('Categoria'); }
    if (eq) { if (tem('Quantidade') && !um) add('Equipamentos', 1); if (tem('OS')) add('OS', 1); if (tem('Garantia')) { if (um) add('Garantia até'); else { add('Em garantia', 1); add('Garantia vencida', 1); } } }
    else { if (tem('Quantidade')) { if (um) add('Situação'); else add('OS', 1); } if (tem('Tempo')) add('Tempo de execução', 1); if (tem('Valor')) add('Valor', 1);
      if (tem('Envio ao cliente')) { if (um) add('Relatório ao cliente'); else { add('Relatórios enviados', 1); add('Sem envio', 1); } } }
    var T = { n: 0, min: 0, v: 0, env: 0, sem: 0, os: 0, gar: 0, ven: 0 };
    var val = function (g) { var o = g.o; ['n', 'min', 'v', 'env', 'sem', 'os', 'gar', 'ven'].forEach(function (x) { T[x] += g[x]; });
      var gd = /^(\d{4})-(\d\d)-(\d\d)/.exec(o.gar || '');
      return { Data: o.Dia, Cliente: o.Cliente, Colaborador: o.Colaborador, Categoria: o.Categoria, 'Situação': o.st || o['Situação'], OS: String(eq ? g.os : g.n), Equipamentos: String(g.n), 'Tempo de execução': rcHM(g.min),
        Valor: rcBr(g.v), 'Relatório ao cliente': o.env === 1 ? 'Enviado' : o.env === 0 ? 'Não enviado' : '—', 'Relatórios enviados': String(g.env), 'Sem envio': String(g.sem),
        'Garantia até': gd ? gd[3] + '/' + gd[2] + '/' + gd[1] : '—', 'Em garantia': String(g.gar), 'Garantia vencida': String(g.ven) }; };
    var td = function (c, v, tg) { return [tg || 'td', num[c] ? { 'class': 'n' } : {}, v == null ? '' : v]; };
    var corpo = ord.map(function (k) { var V = val(G[k]); V[por] = k; return ['tr'].concat(cab.map(function (c) { return td(c, V[c]); })); });
    var TV = { OS: String(eq ? T.os : T.n), Equipamentos: String(T.n), 'Tempo de execução': rcHM(T.min), Valor: rcBr(T.v), 'Relatórios enviados': String(T.env), 'Sem envio': String(T.sem), 'Em garantia': String(T.gar), 'Garantia vencida': String(T.ven) };
    var pe = ['tr'].concat(cab.map(function (c, i) { return td(c, i ? (num[c] && TV[c] != null ? TV[c] : '') : 'Total'); }));
    t.foto.corpo = [['div', { 'data-era-main': '', style: 'width:100%;max-width:1920px;margin:0 auto;padding:var(--md-sys-space-24) var(--md-sys-space-24) var(--md-sys-space-32);box-sizing:border-box;display:flex;flex-direction:column;gap:var(--md-sys-space-24)' },
      ['div', { 'data-v1-tela-desenho': 'REL-CRIADOR', 'data-rc-tela': st.area, style: 'display:flex;flex-direction:column;gap:var(--md-sys-space-16);max-width:1280px;min-width:0' },
        ['div', { 'data-r111': '', 'data-ds': 'Tela de área' }, ['div', { 'class': 'r1-barra', role: 'toolbar', 'aria-label': 'Barra de ferramentas do relatório' }], ['div', { 'class': 'r1-tiles' }],
          ['section', { 'class': 'r1-cx', style: 'padding:var(--md-sys-space-8) var(--md-sys-space-8) var(--md-sys-space-4)' }, ['div', { 'class': 'r1-tw' }, ['table', ['thead', ['tr'].concat(cab.map(function (c) { return td(c, c, 'th'); }))], ['tbody'].concat(corpo), ['tfoot', pe]]]]]]]];
    var uni = { OS: ['OS', 'OS'], Cliente: ['cliente', 'clientes'], Colaborador: ['colaborador', 'colaboradores'], 'Tipo de OS': ['tipo de OS', 'tipos de OS'], Dia: ['dia', 'dias'], 'Mês': ['mês', 'meses'], 'Como chegou': ['origem', 'origens'], 'Cliente desde': ['mês', 'meses'], Equipamento: ['equipamento', 'equipamentos'], Categoria: ['categoria', 'categorias'], 'Situação': ['situação', 'situações'] }[por];
    var ind = [{ rotulo: { OS: 'OS no período', Cliente: 'Clientes', Colaborador: 'Colaboradores', 'Tipo de OS': 'Tipos de OS', Dia: 'Dias com OS', 'Mês': 'Meses', 'Como chegou': 'Origens', 'Cliente desde': 'Meses de entrada', Equipamento: 'Equipamentos', Categoria: 'Categorias', 'Situação': 'Situações' }[por] || por, calc: { fn: 'distintos', col: por, comp: eq ? 'cadastrados' : 'com OS no período' }, filtra: false }], graf = {}, painel = [];
    var gr = function (k, tit, perg, calc, x) { graf[k] = Object.assign({ titulo: tit + ', por ' + rcMin(por), pergunta: perg, calc: calc }, x || {}); painel.push(k); };
    if (!um && (cab.indexOf('OS') >= 0)) { ind.push({ rotulo: 'OS', calc: { fn: 'soma', col: 'OS', uni: 'OS' } }); gr('gos', 'OS', 'Onde há mais OS?', { fn: 'somaGrupo', grupo: por, col: 'OS' }, { uni: ['OS', 'OS'] }); }
    if (cab.indexOf('Tempo de execução') >= 0) { ind.push({ rotulo: 'Tempo de execução', calc: { fn: 'somaTempo', col: 'Tempo de execução', uni: uni } }); if (!um) gr('gte', 'Tempo de execução', 'Onde a equipe passou mais tempo?', { fn: 'tempoPor', grupo: por, col: 'Tempo de execução' }, { tempo: true }); }
    if (cab.indexOf('Valor') >= 0) { ind.push({ rotulo: 'Valor', calc: { fn: 'soma', col: 'Valor', moeda: true, comp: 'das OS finalizadas' } }); if (!um) gr('gva', 'Valor', 'De onde veio o valor das OS?', { fn: 'somaGrupo', grupo: por, col: 'Valor' }, { moeda: true }); }
    if (cab.indexOf('Relatórios enviados') >= 0) { ind.push({ rotulo: 'Relatórios enviados', calc: { fn: 'soma', col: 'Relatórios enviados', uni: 'relatórios' } }); gr('gen', 'Relatórios sem envio', 'Onde o relatório não chegou ao cliente?', { fn: 'somaGrupo', grupo: por, col: 'Sem envio' }, { uni: ['relatório', 'relatórios'] }); }
    if (cab.indexOf('Em garantia') >= 0) { ind.push({ rotulo: 'Em garantia', calc: { fn: 'soma', col: 'Em garantia', uni: 'equipamentos' } }); gr('gga', 'Garantia vencida', 'Onde a garantia já venceu?', { fn: 'somaGrupo', grupo: por, col: 'Garantia vencida' }, { uni: ['equipamento', 'equipamentos'] }); }
    if (cab.indexOf('Equipamentos') >= 0) gr('geq', 'Equipamentos', 'Onde estão os equipamentos?', { fn: 'somaGrupo', grupo: por, col: 'Equipamentos' }, { uni: ['equipamento', 'equipamentos'] });
    if (st.ver !== 'Barras') painel = painel.slice(0, 2);
    var col1 = cab.filter(function (c) { return num[c]; })[0];
    t.topo = { pergunta: 'Como estão ' + rcOrd(st.area, st.med).join(', ').replace(/, ([^,]+)$/, ' e $1').toLowerCase().replace(/\bos\b/, 'OS') + ' por ' + rcMin(por) + (eq ? ' hoje?' : ' no período?'), barra: 'abaixo', recalcula: true,
      busca: 'Buscar ' + uni[0], agrupar: ['Sem agrupar'], ordenar: (col1 ? [col1] : []).concat([por]), periodo: 'Todo o período', perDaCaptura: true, semPeriodo: eq,
      filtros: cab.indexOf('Cliente') >= 0 ? { Cliente: 'Cliente' } : {}, exporta: [['Exportar', ['Exportar em Excel']]], indicadores: ind.slice(0, 4), graficos: graf, painel: painel, tabela: {} };
  }
  /* ---------- a faixa (as mesmas peças da de Colaboradores; data-rc, para o ouvinte da 14e não a tratar) ---------- */
  /* 18/12 (PM do Service, SVC-1216-792; design, padrão v2 § 9 e § 5; relatorios.feature «Mudar este relatório»): a faixa tinha três controles para escolher
     (fichas com ✓ em «Começar de», segmentado em «O que medir» e «Ver como», <select> nativo em «Por») e «Fechar a montagem» como texto solto na linha da
     frase. Passa a ser: um controle só, os Botões segmentados do DS, uma escolha por linha com o rótulo numa coluna de 96; no alto da faixa o título
     «Montar relatório», as ações à direita (terciárias; «Guardar este relatório» secundária) e a linha de apoio embaixo do título. Nenhuma escolha, opção,
     motivo de desligado, ação ou frase sai. Vale para a faixa de OS, Clientes e Equipamentos (aqui) e para a de Colaboradores (rmFaixa) */
  function rcFaixa(t, bar) {
    var st = rcEstado(t), A = RC_AREA[st.area], ig = rcIgual(st), h = '<div class="rm" data-rc="" data-ds="falta no DS: Montar relatório" role="group" aria-label="Montar relatório">' + (bar || '');
    h += '<div class="rm-l"><b class="rm-rot" id="rc-r1">Começar de</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rc-r1">' + RC_PRE.map(function (p) { var on = ig ? ig === p : st.de === p.tela;
      return '<button type="button" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-rc-pre="' + p.tela + '">' + esc(p.nome) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rc-r2">O que medir</b><div class="ds-seg" data-ds="Botões segmentados" role="group" aria-labelledby="rc-r2">' + A.med.map(function (m) { var on = st.med.indexOf(m[0]) >= 0, so = on && st.med.length === 1;
      return '<button type="button" aria-pressed="' + on + '"' + (so ? ' aria-disabled="true"' : '') + ' data-rc-med="' + m[0] + '" title="' + esc(so ? 'Escolha ao menos uma medida: marque outra antes de desmarcar esta.' : m[1]) + '">' + m[0] + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rc-r3">Por</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rc-r3" data-rc-por="">' + A.por.map(function (p) { var on = p === st.por;
      return '<button type="button" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-rc-porv="' + p + '" title="Uma linha por ' + esc(rcMin(p)) + '">' + p + '</button>'; }).join('') + '</div></div>';
    h += '<div class="rm-l"><b class="rm-rot" id="rc-r4">Ver como</b><div class="ds-seg" data-ds="Botões segmentados" role="radiogroup" aria-labelledby="rc-r4">' + [['Tabela', 'Números linha a linha, com total'], ['Barras', 'Quem tem mais e quem tem menos']].map(function (v) { var on = st.ver === v[0], mot = on ? '' : rcVerMot(v[0], st);
      return '<button type="button" role="radio" aria-checked="' + on + '"' + (mot ? ' aria-disabled="true"' : '') + ' tabindex="' + (on ? 0 : -1) + '" data-rc-ver="' + v[0] + '" title="' + esc(mot || v[1]) + '">' + v[0] + '</button>'; }).join('') + '</div></div></div>';
    return h;
  }
  /* a linha de apoio e os botões da montagem (fora da faixa: o ouvinte da 14e trata todo botão de [data-rm]) */
  function rcFrase(ig, nome, de) { var M = RC_MEU && rcMeu(RC_MEU);
    if (M) return 'Guardado em «Meus relatórios» como «' + M.nome + '». O que mudar aqui fica guardado nele.';
    return ig ? 'Igual ao pronto «' + ig + '». Mude o que quiser: o pronto não muda.' : 'Montagem própria: ' + nome + ', a partir de «' + de + '».'; }
  function rcBarra(aberto, montado, frase) {
    var h = '<div class="rc-bar" data-rc-bar="">';
    if (!aberto) return h + '<button type="button" class="cr-b0" data-rc-abre="">Mudar este relatório</button></div>';
    var ac = montado ? '<span class="rc-acoes">' + (RC_MEU ? '' : '<button type="button" class="cr-b0" data-rc-guarda="">Guardar este relatório</button>') + '<button type="button" class="ds-botao-texto" data-ds="Botão de texto" data-rc-volta="">Voltar ao pronto</button></span>'
      : '<span class="rc-acoes"><button type="button" class="ds-botao-texto" data-ds="Botão de texto" data-rc-fecha="">Fechar a montagem</button></span>';
    h += '<div class="rc-cab"><h3 class="rc-tit">Montar relatório</h3>' + ac + '</div>'; /* SVC-1216-792: o título da faixa, com as ações à direita */
    h += '<p class="rc-diz" role="status" aria-live="polite" data-rc-diz="">' + esc(RC_DIZ || frase) + (RC_DESF ? ' <button type="button" class="ds-botao-texto" data-ds="Botão de texto" data-rc-desfaz="">Desfazer</button>' : '') + '</p>';
    RC_DIZ = '';
    return h + '</div>';
  }
  function rcSub(n) { var s = document.querySelector('#topo .tt [data-v1-titulo-item]'), sub = s && s.closest('span[style*="column"]'); sub = sub && [].filter.call(sub.children, function (x) { return /text-overflow/.test(x.getAttribute('style') || ''); })[0]; if (sub) sub.textContent = n.charAt(0).toUpperCase() + n.slice(1); }
  function rcPoe(t, m, ar) {
    var pg = m.querySelector('[data-rel-pag]'); if (!pg || pg.querySelector('[data-rc-bar]')) return;
    var area = pg.querySelector('[data-r111]'), rz = area && area.parentNode ? area.parentNode : (pg.firstElementChild || pg), antes = area && area.parentNode ? area : rz.firstChild, d = document.createElement('div');
    if (ar === 'colab') { /* a faixa de 15/12 já entrou (14e); aqui ela nasce fechada nos seis prontos e ganha a linha de apoio e os botões */
      var fx = pg.querySelector('[data-rm]'); if (!fx) return; var stc = rmEstado(t), igc = rmIgual(stc), mont = t.id === 'relatorio-colab', ab = mont || RC_ABRE.colab;
      if (!mont) RC_COLDE = t.id; fx.hidden = !ab; fx.setAttribute('data-rc-colab', '');
      var dz = fx.querySelector('[data-rm-diz]'), dtx = dz ? dz.textContent : ''; if (dz && (!dtx || /não fica guardada/.test(dtx))) dz.hidden = true;
      if (mont) rcAtualizaMeu(stc);
      d.innerHTML = rcBarra(ab, mont, dz && !dz.hidden && dtx ? dtx : rcFrase(igc ? igc.nome : '', rmNome(stc), (rmPre(RC_COLDE) || {}).nome || 'Apontamento de horas'));
      if (ab) { if (dz) dz.hidden = true; fx.insertBefore(d.firstChild, fx.firstChild); } else fx.parentNode.insertBefore(d.firstChild, fx); /* SVC-1216-792: aberta, no alto da faixa (a frase dela vai na linha de apoio da barra) */
    } else {
      var st = rcEstado(t), ig = rcIgual(st), mt = t.id === 'relatorio-criador', abr = mt || RC_ABRE.rc, fr = rcFrase(ig ? ig.nome : '', rcNome(st), (rcPre(st.de) || {}).nome || '');
      if (mt) rcAtualizaMeu(st);
      d.innerHTML = abr ? rcFaixa(t, rcBarra(abr, mt, fr)) : rcBarra(abr, mt, fr); while (d.firstChild) rz.insertBefore(d.firstChild, antes);
      if (mt) rcSub(rcNome(st));
    }
    /* 18/12 (PM do Service, SVC-1216-653; design): fechada, a barra é só o «Mudar este relatório»: vai para a linha do Período, à direita (ds/agendar.css, «rel-montador»),
       em vez de ocupar uma linha sozinha entre o Período e o relatório (no ramo da Maira, 36 px de altura a mais). Sem Período (Estoque por colaborador), fica onde está.
       Quem move é o rcBarPer, no colArea abaixo: o Período do relatório o Topo de relatório (componentes/topo-relatorio.js) só põe depois desta função */
    rcFoca(m);
  }
  /* o foco vai depois que a coluna da área (colArea) muda a página de lugar: mover o nó tira o foco */
  function rcFoca(m) { if (!RC_FOCO) return; var f = m.querySelector(RC_FOCO); if (!f) return; if (!m.querySelector('nav.aj-coln')) { setTimeout(function () { rcFoca(m); }, 0); return; } RC_FOCO = null; f.focus({ preventScroll: true }); }
  /* ---------- liga na página ---------- */
  function rcPagina(t, m, rcPagAntes) {
    var ar = t ? rcArea(t.id) : '';
    if (ar !== 'colab') RC_ABRE.colab = false; if (ar !== 'criador' && !rcPre(t && t.id)) RC_ABRE.rc = false;
    if (!t || (t.id !== 'relatorio-criador' && t.id !== 'relatorio-colab')) { RC_MEU = null; RC_DESF = null; }
    if (t && t.id === 'relatorio-criador' && t.foto) rcMonta(t);
    var r = rcPagAntes ? rcPagAntes(t, m) : false;
    if (r && t && t.foto && ar && !window.MOTOR_EXT.topoPula) rcPoe(t, m, ar); /* 18/12 (Service, frente F): fora enquanto um estado capturado da v142 se aplica (14-relatorios › relAplicaT, topoPula): o estado acha o alvo pelo texto e pela posição dos filhos da página, e a faixa e a barra a mais o desviavam (o detalhe do Km rodado abria com uma segunda fila de indicadores, robô km-detalhe) */
    return r;
  }
  /* ---------- «Meus relatórios» no alto da Coluna de Relatórios ---------- */
  function rcBarPer(m) { var rcb = m.querySelector('[data-rel-pag] [data-rc-bar]'), rcp = m.querySelector('[data-rel-pag] [data-rel-per]'); if (rcb && rcp && !rcb.querySelector('[data-rc-diz]') && rcb.parentNode !== rcp) rcp.appendChild(rcb); }
  var RC_COLF = false;
  function rcColArea(t, m, rcColAntes) {
    rcBarPer(m);
    var r = rcColAntes ? rcColAntes(t, m) : undefined, nav = m.querySelector('nav.aj-coln'), L = rcMeus(), velho = nav && nav.querySelector('[data-rc-meus]'); if (velho) velho.remove(); /* a coluna pode ficar de um desenho para o outro: o grupo se refaz sempre */
    rcFoca(m); if (!nav || !L.length) return r;
    var g = document.createElement('div'); g.className = 'aj-colg'; g.setAttribute('data-rc-meus', '');
    g.innerHTML = '<button type="button" class="aj-colsf" data-rc-meus-g="" aria-expanded="' + !RC_COLF + '" aria-controls="rc-meus-p"><span class="nm">Meus relatórios</span><span class="n">' + L.length + '</span><span class="sv" aria-hidden="true">' + ic('chevron') + '</span></button>' +
      '<div class="aj-colp" id="rc-meus-p" role="group" aria-label="Meus relatórios"' + (RC_COLF ? ' hidden' : '') + '>' + L.map(function (x) { return '<button type="button" data-rc-meu="' + esc(x.id) + '"' + (x.id === RC_MEU ? ' aria-current="page"' : '') + '>' + esc(x.nome) + '</button>'; }).join('') + '</div>';
    nav.insertBefore(g, nav.firstChild); return r;
  }
  /* ---------- as ações ---------- */
  function rcVai(id) { if (E.tela && E.tela.id === id) conteudo(); else relVerPor(id); }
  function rcMuda(st, foco) { if (rcVerMot(st.ver, st)) { st.ver = 'Tabela'; RC_DIZ = '«Ver como» voltou para Tabela.'; } st.med = rcOrd(st.area, st.med); var ig = rcIgual(st); RC_FOCO = foco || null; RC_ABRE.rc = true;
    if (!ig) { RC = st; try { sessionStorage.setItem('rc-montagem', JSON.stringify(RC)); } catch (e) {} } else RC_MEU = null; rcVai(ig ? ig.tela : 'relatorio-criador'); }
  function rcAbreMeu(id) { var M = rcMeu(id); if (!M) return; RC_MEU = id; RC_DESF = null;
    if (M.area === 'colab') { RM = { med: M.st.med.slice(), por: M.st.por, ver: M.st.ver }; try { sessionStorage.setItem('rm-montagem', JSON.stringify(RM)); } catch (e) {} RC_ABRE.colab = true; RC_COLDE = M.de || RC_COLDE; rcVai('relatorio-colab'); return; }
    RC = JSON.parse(JSON.stringify(M.st)); RC_ABRE.rc = true; try { sessionStorage.setItem('rc-montagem', JSON.stringify(RC)); } catch (e) {} rcVai('relatorio-criador'); }
  function rcDialogo() {
    var colab = E.tela.id === 'relatorio-colab', st = colab ? rmEstado(E.tela) : rcEstado(E.tela), nome = (colab ? rmNome(st) : rcNome(st)), w = document.createElement('div');
    nome = nome.charAt(0).toUpperCase() + nome.slice(1); w.className = 'ds-dialogo-veu'; w.setAttribute('data-rc-dlg', '');
    w.innerHTML = '<section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="rc-dlg-tt" aria-describedby="rc-dlg-tx"><h2 class="ds-dialogo-tt" id="rc-dlg-tt">Guardar este relatório</h2>' +
      '<p class="ds-dialogo-tx" id="rc-dlg-tx">Ele aparece em «Meus relatórios», no alto da coluna, só para você.</p><label class="cr-c"><span>Nome</span><input type="text" data-rc-nome="" maxlength="60" value="' + esc(nome) + '"></label>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-rc-dlg-x="">Cancelar</button><button type="button" class="cr-b1" data-rc-dlg-ok="">Guardar</button></footer></section>';
    document.body.appendChild(w); var i = w.querySelector('[data-rc-nome]'); i.focus(); i.select();
    w._st = st; w._area = colab ? 'colab' : st.area; w._de = colab ? RC_COLDE : st.de;
  }
  function rcFechaDlg(volta) { var w = document.querySelector('[data-rc-dlg]'); if (w) w.remove(); if (volta) { var b = document.querySelector('[data-rc-guarda]'); if (b) b.focus(); } }
  function rcGuarda() { var w = document.querySelector('[data-rc-dlg]'); if (!w) return; var n = w.querySelector('[data-rc-nome]').value.trim();
    if (!n) { var i = w.querySelector('[data-rc-nome]'); i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
    var L = rcMeus(), id = 'meu-' + Date.now().toString(36) + L.length; L.push({ id: id, nome: n, area: w._area, de: w._de, st: JSON.parse(JSON.stringify(w._st)) }); rcGrava(L);
    RC_MEU = id; RC_DESF = id; RC_FOCO = '[data-rc-desfaz]'; rcFechaDlg(); conteudo(); }
  OUVE.rc.click = function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var dl = t.closest('[data-rc-dlg]'); if (dl) { if (t.closest('[data-rc-dlg-ok]')) rcGuarda(); else if (t.closest('[data-rc-dlg-x]') || t === dl) rcFechaDlg(true); return; }
    var b = t.closest('[data-rc-bar] button, [data-rc] button, [data-rc-meus] button'); if (!b) return; e.stopImmediatePropagation(); e.preventDefault();
    if (b.hasAttribute('data-rc-meus-g')) { RC_COLF = !RC_COLF; b.setAttribute('aria-expanded', String(!RC_COLF)); var p = document.getElementById('rc-meus-p'); if (p) p.hidden = RC_COLF; return; }
    if (b.hasAttribute('data-rc-meu')) { rcAbreMeu(b.getAttribute('data-rc-meu')); return; }
    var colab = E.tela && rcArea(E.tela.id) === 'colab';
    if (b.hasAttribute('data-rc-abre')) { RC_ABRE[colab ? 'colab' : 'rc'] = true; RC_FOCO = colab ? '[data-rm] [data-rm-pre][aria-checked="true"]' : '[data-rc] [data-rc-pre][aria-checked="true"]'; conteudo(); return; }
    if (b.hasAttribute('data-rc-fecha')) { RC_ABRE[colab ? 'colab' : 'rc'] = false; RC_FOCO = '[data-rc-abre]'; conteudo(); return; }
    if (b.hasAttribute('data-rc-volta')) { RC_MEU = null; RC_DESF = null; if (colab) { RC_ABRE.colab = true; relVerPor(RC_COLDE); } else { RC_ABRE.rc = true; relVerPor(rcEstado(E.tela).de); } return; }
    if (b.hasAttribute('data-rc-guarda')) { rcDialogo(); return; }
    if (b.hasAttribute('data-rc-desfaz')) { var id = RC_DESF || RC_MEU; rcGrava(rcMeus().filter(function (x) { return x.id !== id; })); RC_DESF = null; RC_MEU = null; RC_DIZ = 'Não guardado: a montagem segue aberta.'; RC_FOCO = '[data-rc-guarda]'; conteudo(); return; }
    if (b.getAttribute('aria-disabled') === 'true') { var z = document.querySelector('[data-rc-diz]'); if (z) z.textContent = b.title; return; }
    var st = rcEstado(E.tela), pre = b.getAttribute('data-rc-pre'), med = b.getAttribute('data-rc-med'), ver = b.getAttribute('data-rc-ver'), porv = b.getAttribute('data-rc-porv');
    if (porv) { if (porv !== st.por) { RC_DESF = null; st.por = porv; rcMuda(st, '[data-rc-porv="' + porv + '"]'); } return; } /* SVC-1216-792: o «Por» é segmentado (era <select> nativo) */
    if (pre) { if (E.tela.id === pre) return; RC_MEU = null; RC_DESF = null; RC_ABRE.rc = true; RC_FOCO = '[data-rc-pre="' + pre + '"]'; relVerPor(pre); return; }
    RC_DESF = null;
    if (med) { var on = st.med.indexOf(med) >= 0; st.med = on ? st.med.filter(function (x) { return x !== med; }) : st.med.concat(med); rcMuda(st, '[data-rc-med="' + med + '"]'); return; }
    if (ver && ver !== st.ver) { st.ver = ver; rcMuda(st, '[data-rc-ver="' + ver + '"]'); }
  };
  OUVE.rc.change = function (e) { var s = e.target; if (!s || !s.matches || !s.matches('[data-rc-por]') || !E.tela) return; e.stopImmediatePropagation(); var st = rcEstado(E.tela); st.por = s.value; RC_DESF = null; rcMuda(st, '[data-rc-por]'); };
  OUVE.rc.keydown = function (e) { var w = document.querySelector('[data-rc-dlg]'); if (!w) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); rcFechaDlg(true); } else if (e.key === 'Enter' && e.target && e.target.matches && e.target.matches('[data-rc-nome]')) { e.preventDefault(); rcGuarda(); } };
  window.MOTOR_EXT.relMont = { rmPagina: rmPagina, rpPagina: rpPagina, rcPagina: rcPagina, rcColArea: rcColArea, rkmTudo: rkmTudo, ouve: OUVE };
})();
