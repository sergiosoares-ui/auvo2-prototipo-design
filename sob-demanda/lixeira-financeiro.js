/* ===== Lixeira do Financeiro (sob demanda) ===== LOTE 10e da conferência de tela (11/12/2026; D-44, D-88, D-105, D-106; lacunas-configuracoes-lixeira, itens 18 a 20;
   regras em lixeira-financeiro.feature). A «Recuperação de dados» da produção (Auvo_Suite origin/master): IDX = Areas/Sistema/Views/Lixeira/Index.cshtml; LJS = Scripts/Pages/lixeira/lixeira.js;
   LFJ = Scripts/Pages/lixeira/lixeira-fornecedor.js; MFA, MCO e MFO = Auvo_Componentes/Mapeadores/MapeadorDe{Fatura,Contrato,Fornecedor}Lixeira.cs; RFA, RCO e RFO = Servicos/Lixeira/Restaurador*.
   Com só o tipo Fatura, Contrato ou Fornecedor escolhido no «Filtros» da Lixeira (o gancho está no ajLixeira, motor/10-ajustes.js), a lista é a da produção:
   - as colunas do tipo (LJS:339-440; LFJ:51-62), ordenação por qualquer coluna («Excluído por» pela data), 10, 20 ou 50 por página (LJS:782);
   - os filtros do tipo, com Buscar e Limpar (IDX:432-440, :747-790, :860-910, :912-952), aqui no alto da lista, como os das Conciliações pendentes (sob-demanda/conc-pendentes.js);
     Grupo de clientes, Categoria e Forma de pagamento da fatura não filtram na produção (nunca são enviados) e não entram;
   - a linha travada, com o motivo no lugar do «Restaurar» e a caixa desligada (LJS:163-195, :739-785; LFJ:12-22, :41-49, :64-120);
   - as janelas da produção: «Restaurar registro» por tipo (LJS:1844-1903, :2710-2765; LFJ:123-142), «Restaurar dependência» (LJS:1885-1902, :2730-2765),
     «Restaurar registros» com o resumo em blocos (LJS:1910-2008, :2770-2860; LFJ:145-232) e o resultado (LJS:2013-2060, :2871-2915; LFJ:254-273), sem «Desfazer» (D-57, item 78).
   As caixas seguem ocultas até «⋯ › Ação em lote» (regras-gerais.feature). Os exemplos daqui entram na lista única da Lixeira quando ela abre. Só front, como o resto da Lixeira:
   o que volta sai da lista enquanto a página está aberta. A F-1158 simula a tela desatualizada: a parcela foi paga depois que a lista abriu e o servidor recusa na hora de restaurar. */
(function () {
  var X = window.MOTOR_EXT, L = X.ajLix, AJ = L.AJ, esc = L.esc;
  var D = function () { return (X.nfatApi && X.nfatApi.D && X.nfatApi.D()) || {}; };
  var NR = 'Não registrado', CORTE = 'Fatura e contrato excluídos antes de 01/07/2026 não aparecem aqui. Para recuperar, fale com o suporte.';
  var SUB = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';
  /* ----- dados do protótipo (fictícios); em = dd/mm/aaaa hh:mm; a fatura não guarda quem excluiu (MFA:12-21) e a data é a da última alteração ----- */
  function fa(cod, cli, doc, ass, val, st, em, cpor, cem, o) { return Object.assign({ t: 'Fatura', cod: cod, cli: cli, doc: doc, ass: ass, val: val, st: st, em: em, por: NR, cpor: cpor, cem: cem, obs: '', nota: '', contas: 1 }, o || {}); }
  function co(cod, cli, doc, val, sit, ini, fim, em, por, resp, o) { return Object.assign({ t: 'Contrato', cod: cod, cli: cli, doc: doc, val: val, sit: sit, ini: ini, fim: fim, em: em, por: por, resp: resp, contas: 1 }, o || {}); }
  function fo(nome, doc, tel, mail, st, em, por, o) { return Object.assign({ t: 'Fornecedor', nome: nome, doc: doc, tel: tel, mail: mail, st: st, em: em, por: por, ext: '', razao: '', end: '', obs: '', seg: '', cad: '' }, o || {}); }
  var PPQ = [['Padaria Pão Quente', 'cliente']];
  var EX = [
    fa('F-1150', 'Padaria Pão Quente', '45.987.321/0001-08', 'Manutenção preventiva de outubro', 1280, 'Aguardando pagamento', '06/10/2026 10:03', 'Valmir Dias', '01/10/2026', { obs: 'Cobrar junto com a visita de novembro.', nota: 'O cliente pediu boleto.', contas: 2, deps: PPQ.concat([['Capacitor 45 µF', 'produto']]) }),
    fa('F-1141', 'Clínica Vida Sul', '21.654.987/0001-30', 'Instalação de split 12.000 BTUs', 3450, 'Aguardando pagamento', '29/09/2026 16:12', 'Marina Kloss', '15/09/2026', { contas: 3, trava: 'banco' }),
    fa('F-1145', 'Restaurante Maré Alta', '33.741.852/0001-66', 'Higienização da cozinha', 980, 'Paga', '27/09/2026 09:40', 'Valmir Dias', '10/09/2026', { parcRec: 1 }),
    fa('F-1176', 'Hotel Vista da Lagoa', '52.369.147/0001-21', 'Troca de compressor', 5600, 'Pagamento em atraso', '25/09/2026 14:25', 'Valmir Dias', '02/09/2026', { contas: 2, numUso: true, formaExc: true, nota: 'Parcelar em duas vezes.' }),
    fa('F-1152', 'Academia Corpo Forte', '18.258.369/0001-47', 'PMOC de setembro', 1800, 'Aguardando pagamento', '22/09/2026 11:08', 'Marina Kloss', '01/09/2026', { trava: 'conta' }),
    fa('F-1158', 'Lima ME', '123.456.789-09', 'Visita técnica', 350, 'Aguardando pagamento', '19/09/2026 17:30', 'Valmir Dias', '18/09/2026', { tarde: 'Parcela paga pelo banco' }),
    fa('F-1134', 'Colégio Santa Inês', '64.852.963/0001-12', 'Revisão dos splits das salas', 2240, 'Rascunho', '15/09/2026 10:02', 'Marina Kloss', '14/09/2026', { contas: 0, obs: 'Esperando a aprovação da diretoria.' }),
    fa('F-1129', 'Escritório Nunes Advocacia', '27.159.753/0001-84', 'Limpeza de dutos', 1150, 'Paga', '11/09/2026 15:47', 'Valmir Dias', '28/08/2026'),
    fa('F-1126', 'Hospital São Lucas', '71.486.259/0001-03', 'Manutenção corretiva da UTI', 7300, 'Pagamento em atraso', '05/09/2026 08:55', 'Valmir Dias', '20/08/2026', { contas: 2 }),
    fa('F-1119', 'Padaria Bom Grão', '39.628.517/0001-55', 'Recarga de gás', 420, 'Paga', '28/08/2026 13:20', 'Marina Kloss', '25/08/2026'),
    fa('F-1112', 'Clínica Alvorada', '14.725.836/0001-90', 'Instalação de exaustor', 2890, 'Aguardando pagamento', '14/08/2026 09:10', 'Valmir Dias', '01/08/2026', { contas: 2 }),
    co('A-205', 'Padaria Pão Quente', '45.987.321/0001-08', 890, 'Adimplente', '01/03/2026', '28/02/2027', '06/10/2026 10:04', 'Valmir Dias', 'Valmir Dias', { contas: 5, deps: PPQ }),
    co('A-198', 'Colégio Santa Inês', '64.852.963/0001-12', 800, 'Inadimplente', '01/02/2026', '31/01/2027', '30/09/2026 11:20', 'Marina Kloss', 'Marina Kloss', { contas: 4, trava: 'conta' }),
    co('A-211', 'Hospital São Lucas', '71.486.259/0001-03', 4200, 'Novo contrato', '01/10/2026', '30/09/2027', '24/09/2026 16:05', 'Valmir Dias', 'Valmir Dias', { contas: 0, formaExc: true, catExc: true }),
    co('A-299', 'Escritório Nunes Advocacia', '27.159.753/0001-84', 1500, 'Adimplente', '01/07/2026', '30/06/2027', '18/09/2026 09:30', NR, 'Marina Kloss', { contas: 3, numUso: true }),
    fo('Ar Frio Peças', '89.012.345/0001-07', '(48) 3224-5180', 'contato@arfriopecas.com.br', 'Ativo', '02/10/2026 10:40', 'Valmir Dias', { ext: 'F-090', razao: 'Ar Frio Peças e Componentes Ltda.', end: 'Rua Felipe Schmidt, 820, Centro, Florianópolis/SC', obs: 'Peças de reposição de split.', seg: 'Peças', cad: '12/05/2025' }),
    fo('Refrigás Distribuidora', '34.567.890/0002-11', '(48) 3025-1144', 'compras@refrigas.com.br', 'Inativo', '28/09/2026 09:12', 'Marina Kloss', { razao: 'Refrigás Distribuidora Comércio Ltda.', end: 'Rua Bocaiúva, 1500, Centro, Florianópolis/SC', seg: 'Gases', cad: '20/01/2024' }),
    fo('Climatiza Peças', '90.123.456/0001-60', '(48) 3348-7720', 'vendas@climatizapecas.com.br', 'Ativo', '25/09/2026 15:30', 'Valmir Dias', { ext: 'F-104', razao: 'Climatiza Peças Ltda.', end: 'Avenida Rio Branco, 404, Centro, Florianópolis/SC', seg: 'Peças', cad: '08/08/2025' }),
    fo('Gelo Norte Refrigeração', '01.234.567/0001-89', '(47) 3433-9081', '', 'Inativo', '22/09/2026 11:05', NR, { razao: 'Gelo Norte Refrigeração Ltda.', end: 'Rua XV de Novembro, 77, Centro, Joinville/SC', obs: 'Parou de atender a região.', seg: 'Serviços', cad: '17/03/2023' }),
    fo('Termotécnica Instaladora', '12.987.654/0001-32', '(48) 3266-4410', 'obras@termotecnica.com.br', 'Ativo', '20/09/2026 14:00', 'Valmir Dias', { razao: 'Termotécnica Instaladora Ltda.', end: 'Rua Lauro Linhares, 2010, Trindade, Florianópolis/SC', seg: 'Serviços', cad: '05/06/2025' }),
    fo('TERMOTÉCNICA INSTALADORA', '12.987.654/0001-32', '(48) 3266-4410', '', 'Ativo', '12/08/2026 10:20', 'Marina Kloss', { razao: 'Termotécnica Instaladora Ltda.', seg: 'Serviços', cad: '02/02/2024' })
  ];
  /* o fornecedor ativo de cada conflito: o código externo e o «Cadastrado em» (o resto vem do cadastro, dados.json › admin.fornecedores; sob-demanda/fornecedor.js) */
  var ATV = { 'Frio Sul': ['F-101', '14/03/2023'], 'Refrigás Distribuidora': ['F-102', '03/02/2025'], 'Elétrica Ponto Certo': ['F-103', '22/07/2024'], 'Cobre Forte': ['F-104', '09/11/2022'], 'Posto Rota 116': ['F-105', '30/06/2025'] };
  function nomeItem(r) { return r.t === 'Fornecedor' ? r.nome : r.t + ' ' + r.cod + ' · ' + r.cli; }
  var REG = {};
  EX.forEach(function (r) { r.item = nomeItem(r); REG[r.item] = r; });
  (function () { var LX = L.de(), tem = {}; LX.forEach(function (l) { tem[l.item] = 1; });
    EX.forEach(function (r) { if (!tem[r.item]) LX.push({ item: r.item, tipo: r.t, como: r.t === 'Fatura' ? 'Excluída no Financeiro' : r.t === 'Contrato' ? 'Excluído no Comercial' : 'Excluído no cadastro', em: r.em.slice(0, 5) + ' ' + r.em.slice(11), por: r.por }); }); })();
  /* a linha que não tem exemplo daqui (ex.: o fornecedor removido pelo «Remover todos» nesta sessão) usa o que a lista única sabe */
  function deriva(l) { var y = new Date().getFullYear(), em = /^\d\d\/\d\d /.test(l.em || '') ? l.em.slice(0, 5) + '/' + y + ' ' + l.em.slice(6) : '', r;
    if (l.tipo === 'Fornecedor') { var a = ((D().admin || {}).fornecedores || []).filter(function (x) { return x.titulo === l.item; })[0] || {};
      r = fo(l.item, a.doc || '', a.tel || '', a.email || '', a.st === 'Inativo' ? 'Inativo' : 'Ativo', em, l.por || NR, { ext: (ATV[l.item] || [])[0] || '', cad: (ATV[l.item] || [])[1] || '' }); }
    else { var m = /^(?:Fatura|Contrato) (\S+) · (.+)$/.exec(l.item) || [, l.item, '']; r = l.tipo === 'Fatura' ? fa(m[1], m[2], '', '', 0, '', em, '', '') : co(m[1], m[2], '', 0, '', '', '', em, l.por || NR, ''); }
    r.item = l.item; return r; }
  function rec(l) { return REG[l.item] || (REG[l.item] = deriva(l)); }
  /* ----- utilidades ----- */
  function brl(v) { return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function dk(s) { var m = /(\d\d)\/(\d\d)\/(\d{4})(?: (\d\d):(\d\d))?/.exec(s || ''); return m ? m[3] + m[2] + m[1] + (m[4] || '00') + (m[5] || '00') : ''; } /* dd/mm/aaaa hh:mm → aaaammddhhmm */
  function ik(s) { return String(s || '').replace(/-/g, ''); } /* aaaa-mm-dd do campo de data → aaaammdd */
  function dbr(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : s; }
  function num(s) { var t = String(s || '').replace(/[^\d,.-]/g, ''); if (!t) return null; if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isNaN(n) ? null : n; }
  function pl(n, um, v) { return n + ' ' + (n === 1 ? um : v); }
  function $(s) { return document.querySelector(s); }
  /* ----- as colunas da produção (LJS:339-440; LFJ:51-62) ----- */
  var COL = {
    Fatura: [['cod', 'Código'], ['cli', 'Cliente'], ['ass', 'Assunto'], ['val', 'Valor'], ['st', 'Status'], ['por', 'Excluído por']],
    Contrato: [['cli', 'Cliente'], ['cod', 'Código'], ['val', 'Valor'], ['sit', 'Situação financeira'], ['ini', 'Início'], ['fim', 'Encerramento'], ['por', 'Excluído por']],
    Fornecedor: [['nome', 'Fornecedor'], ['doc', 'CPF / CNPJ'], ['tel', 'Telefone'], ['mail', 'E-mail'], ['st', 'Status'], ['por', 'Excluído por']] };
  var GRADE = { Fatura: 'minmax(80px,.5fr) minmax(120px,1.2fr) minmax(120px,1.3fr) 112px minmax(176px,1fr) 128px 128px',
    Contrato: 'minmax(120px,1.3fr) 76px 108px minmax(128px,.9fr) 88px 120px 128px 128px',
    Fornecedor: 'minmax(130px,1.2fr) 150px 124px minmax(140px,1.2fr) 72px 128px 128px' };
  var GEN = { Fatura: ['a', 'fatura', 'da fatura'], Contrato: ['o', 'contrato', 'do contrato'], Fornecedor: ['o', 'fornecedor', 'do fornecedor'] };
  function vis(r, k) { return k === 'val' ? brl(r.val) : k === 'por' ? r.por + ' ' + (r.t === 'Fatura' || r.por !== NR ? r.em : '') : r[k] || ''; }
  function chave(r, k) { return k === 'val' ? r.val || 0 : k === 'por' ? dk(r.em) : k === 'ini' || k === 'fim' ? dk(r[k]) : norm(r[k]); }
  /* ----- os filtros (IDX:432-440 e o bloco de cada tipo) ----- */
  var ST = { Fatura: ['Rascunho', 'Aguardando pagamento', 'Pagamento em atraso', 'Paga'], Contrato: ['Adimplente', 'Inadimplente', 'Novo contrato'], Fornecedor: ['Ativo', 'Inativo'] };
  function campos(t, rs) { var quem = function (k) { var v = {}; rs.forEach(function (r) { if (r[k] && r[k] !== NR) v[r[k]] = 1; }); return Object.keys(v).sort(function (a, b) { return a.localeCompare(b, 'pt'); }); };
    var c = [['por', 'Excluído por', 'sel', quem('por')], ['em', 'Data de exclusão', 'per']];
    if (t === 'Fatura') return c.concat([['cod', 'Código da fatura', 'cod'], ['cli', 'Cliente', 'tx'], ['st', 'Status', 'sel', ST.Fatura], ['doc', 'CPF / CNPJ', 'doc'], ['val', 'Valor', 'val'], ['cpor', 'Criado por', 'sel', quem('cpor')],
      ['cem', 'Data de criação', 'per'], ['ass', 'Assunto', 'tx'], ['obs', 'Observação', 'tx'], ['nota', 'Nota interna', 'tx']]);
    if (t === 'Contrato') return c.concat([['cod', 'Código do contrato', 'cod'], ['cli', 'Cliente', 'tx'], ['doc', 'CPF / CNPJ', 'doc'], ['val', 'Valor', 'val'], ['resp', 'Responsável', 'sel', quem('resp')], ['per', 'Período do contrato', 'per'], ['sit', 'Situação financeira', 'sel', ST.Contrato]]);
    return c.concat([['ext', 'Código externo', 'tx'], ['razao', 'Razão social', 'tx'], ['doc', 'CPF / CNPJ', 'doc'], ['tel', 'Telefone', 'doc'], ['mail', 'E-mail', 'tx'], ['end', 'Endereço', 'tx'], ['obs', 'Observação', 'tx'], ['seg', 'Segmento', 'tx'], ['cad', 'Data de cadastro', 'per'], ['st', 'Status', 'sel', ST.Fornecedor]]); }
  var S = { t: '', q: '', pg: 1, tam: 10, ord: { Fatura: ['por', -1], Contrato: ['por', -1], Fornecedor: ['nome', 1] }, ab: false, F: { Fatura: {}, Contrato: {}, Fornecedor: {} }, R: { Fatura: {}, Contrato: {}, Fornecedor: {} }, tarde: {}, foco: null, todas: '' }; /* todas: a seleção de todas as páginas (a chave é a lista filtrada; muda a lista, cai) */
  function passa(r, c, F) { var k = c[0], v = F[k], de = F[k + 'De'], ate = F[k + 'Ate'];
    if (c[2] === 'per') { if (!de && !ate) return true; if (k === 'per') return (!de || dk(r.fim).slice(0, 8) >= ik(de)) && (!ate || dk(r.ini).slice(0, 8) <= ik(ate)); var x = dk(r[k]).slice(0, 8); return !!x && (!de || x >= ik(de)) && (!ate || x <= ik(ate)); }
    if (c[2] === 'val') { var mn = num(F.valMin), mx = num(F.valMax); return (mn == null || r.val >= mn) && (mx == null || r.val <= mx); }
    if (!v || !String(v).trim()) return true;
    if (c[2] === 'sel') return r[k] === v;
    if (c[2] === 'doc') { var dg = String(v).replace(/\D/g, ''); return !dg || String(r[k] || '').replace(/\D/g, '').indexOf(dg) >= 0; }
    if (c[2] === 'cod') return String(v).split(',').map(norm).filter(Boolean).some(function (y) { return norm(r.cod) === y || (y.replace(/\D/g, '') && r.cod.replace(/\D/g, '') === y.replace(/\D/g, '')); });
    return norm(r[k]).indexOf(norm(v)) >= 0; }
  function ativos(t, cs) { var F = S.F[t], a = [];
    cs.forEach(function (c) { var k = c[0];
      if (c[2] === 'per') { if (F[k + 'De'] || F[k + 'Ate']) a.push([k, c[1] + ': ' + (F[k + 'De'] && F[k + 'Ate'] ? dbr(F[k + 'De']) + ' a ' + dbr(F[k + 'Ate']) : F[k + 'De'] ? 'a partir de ' + dbr(F[k + 'De']) : 'até ' + dbr(F[k + 'Ate']))]); }
      else if (c[2] === 'val') { var mn = num(F.valMin), mx = num(F.valMax); if (mn != null || mx != null) a.push([k, 'Valor: ' + (mn != null && mx != null ? 'de ' + brl(mn) + ' a ' + brl(mx) : mn != null ? 'a partir de ' + brl(mn) : 'até ' + brl(mx))]); }
      else if (F[k] && String(F[k]).trim()) a.push([k, c[1] + ': ' + String(F[k]).trim()]); });
    return a; }
  function tira(t, k) { [S.F[t], S.R[t]].forEach(function (o) { delete o[k]; delete o[k + 'De']; delete o[k + 'Ate']; if (k === 'val') { delete o.valMin; delete o.valMax; } }); }
  /* ----- a linha travada (LJS:163-195 e :739-785; LFJ:12-22; MFO:105-135, RFO:98-160) ----- */
  function lixo() { var on = {}; L.de().forEach(function (l) { if (!AJ.lixRest[l.item]) on[l.item] = l; }); return on; }
  function fornAtivos() { var Dd = D(), out = [];
    ((Dd.admin || {}).fornecedores || []).forEach(function (x) { if (X.sumiu && X.sumiu(x)) return; out.push({ nome: x.titulo, doc: x.doc || '', ext: (ATV[x.titulo] || [])[0] || '', cad: (ATV[x.titulo] || [])[1] || '' }); });
    Object.keys(AJ.lixRest).forEach(function (it) { var r = REG[it]; if (r && r.t === 'Fornecedor') out.push({ nome: r.nome, doc: r.doc, ext: r.ext, cad: r.cad, de: r }); }); /* o que voltou nesta sessão já é fornecedor ativo */
    return out; }
  function trava(r) {
    if (r.t === 'Fatura') { if (r.trava === 'banco' || S.tarde[r.item]) return { m: 'Parcela paga pelo banco', x: 'Uma parcela foi paga por boleto ou Pix. O valor já entrou na conta e o recebimento não pode ser desfeito. A recuperação desta fatura é feita pelo suporte.' };
      if (r.trava === 'conta') return { m: 'Conta bancária excluída', x: 'A conta bancária de uma das contas a receber da fatura foi excluída.' }; return null; }
    if (r.t === 'Contrato') return r.trava === 'conta' ? { m: 'Conta bancária excluída', x: 'A conta bancária de uma das contas a receber do contrato foi excluída.', e: 'O contrato ' + r.cod + ' não foi restaurado: a conta bancária de uma das contas a receber do contrato foi excluída.' } : null;
    var A = fornAtivos().filter(function (a) { return a.de !== r; }), n = A.filter(function (a) { return norm(a.nome) === norm(r.nome); })[0];
    if (n) return { m: 'Nome já em uso', x: 'Já existe um fornecedor ativo com este nome.', a: n };
    var c = r.ext && A.filter(function (a) { return a.ext && norm(a.ext) === norm(r.ext); })[0];
    return c ? { m: 'Código externo já em uso', x: 'Já existe um fornecedor ativo com este código externo.', a: c, cod: 1 } : null; }
  /* o que depende de outro registro ainda na Lixeira (LJS:1885-1902; RFA:129-150; RCO:71-80) */
  function deps(r, on) { return (r.deps || []).filter(function (d) { return on[d[0]]; }); }
  /* ----- a lista do tipo ----- */
  function linhas(t) { var on = lixo(), rs = Object.keys(on).filter(function (it) { return on[it].tipo === t; }).map(function (it) { return rec(on[it]); });
    return rs.filter(function (r) { return r.t === t; }); }
  function lista(t, todos) { var cs = campos(t, todos), F = S.F[t], q = norm(AJ.busca), o = S.ord[t];
    var rs = todos.filter(function (r) { return (!q || norm(COL[t].map(function (c) { return vis(r, c[0]); }).join(' ')).indexOf(q) >= 0) && cs.every(function (c) { return passa(r, c, F); }); });
    return rs.sort(function (a, b) { var x = chave(a, o[0]), y = chave(b, o[0]); return (x < y ? -1 : x > y ? 1 : 0) * o[1] || (dk(b.em) < dk(a.em) ? -1 : 1); }); }
  function celula(r, k) { if (k === 'val') return '<span role="cell" style="text-align:right;padding-right:var(--md-sys-space-12)">' + esc(brl(r.val)) + '</span>';
    if (k === 'por') return '<span role="cell" style="white-space:normal;line-height:1.3"><span style="display:block">' + esc(r.por) + '</span>' + (r.t === 'Fatura' || r.por !== NR ? '<span style="display:block;white-space:nowrap;' + SUB + '">' + esc(r.em) + '</span>' : '') + '</span>';
    return '<span role="cell" title="' + esc(r[k] || '') + '">' + esc(r[k] || '—') + '</span>'; }
  function acao(r, tv) { var rot = r.t === 'Fornecedor' ? r.nome : r.cod;
    if (!tv) return '<span role="cell" style="white-space:normal"><button type="button" class="cr-b0 ds-compacto" data-lxf-um="' + esc(r.item) + '" aria-label="' + esc('Restaurar ' + GEN[r.t][1] + ' ' + rot) + '">Restaurar</button></span>';
    return '<span role="cell" style="white-space:normal;line-height:1.3"><span style="display:block;' + SUB + '" title="' + esc(tv.x) + '">' + esc(tv.m) + '</span><span class="cr-sr">' + esc(tv.x) + '</span>' +
      (tv.a ? '<button type="button" class="det-link" data-lxf-ver="' + esc(r.item) + '" style="' + SUB.replace('color:var(--texto-secundario)', '') + '">Ver fornecedor ativo</button>' : '') + '</span>'; }
  function corpo(t) {
    if (S.t !== t) { S.t = t; S.pg = 1; S.ab = false; } if (S.q !== AJ.busca) { S.q = AJ.busca; S.pg = 1; }
    var todos = linhas(t), cs = campos(t, todos), ls = lista(t, todos), n = ls.length, np = Math.max(1, Math.ceil(n / S.tam)); S.pg = Math.min(Math.max(1, S.pg), np);
    var i0 = (S.pg - 1) * S.tam, pg = ls.slice(i0, i0 + S.tam), tvs = {}; ls.forEach(function (r) { tvs[r.item] = trava(r); if (tvs[r.item]) delete AJ.sel['lix|' + r.item]; });
    var podem = ls.filter(function (r) { return !tvs[r.item]; }), pp = pg.filter(function (r) { return !tvs[r.item]; }), sel = function (r) { return !!AJ.sel['lix|' + r.item]; }, nSel = podem.filter(sel).length, chave = t + '|' + ls.map(function (r) { return r.item; }).join(','), todas = S.todas === chave && podem.every(sel); if (!todas) S.todas = '';
    var at = ativos(t, cs), rotF = 'Filtros ' + GEN[t][2] + (at.length ? ' (' + at.length + ')' : ''), lote = AJ.lixLote, grade = (lote ? '40px ' : '') + GRADE[t];
    var h = '<div data-lxf-t="' + esc(t) + '" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' +
      '<div style="display:flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap"><span style="flex:1;min-width:0">' + (at.length ? '<span class="ds-filtros-ativos" role="status" style="margin:0">' + at.map(function (x) {
        return '<button type="button" class="ds-chip-filtro" data-lxf-tira="' + esc(x[0]) + '" aria-label="' + esc('Tirar o filtro ' + x[1]) + '">' + esc(x[1]) + '<span aria-hidden="true">×</span></button>'; }).join('') + '</span>' : '') + '</span>' +
      '<button type="button" class="fin-bt" data-lxf-ab="" aria-controls="lxf-pn" aria-expanded="' + S.ab + '" aria-label="' + esc(rotF) + '" style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)' + (at.length ? ';background:var(--fundo-selecionado)' : '') + '">' + L.ic('filtro') + '<span>' + esc(rotF) + '</span></button></div>' +
      (S.ab ? painel(t, cs) : '');
    /* volta 1 do 10e (conferência, 12/12): como a produção (LJS:2986-3014), «Selecionar todos os N» conta toda a lista filtrada, e a seleção de todas as páginas leva também as
       travadas, que o resumo mostra no bloco «Não podem ser restaurados» e o resultado conta como «não puderam ser restaurados» (LJS:1967-1968, :2826-2827; LFJ:147-148) */
    if (lote) { var paginaToda = !todas && pp.length && pp.every(sel) && n > pp.length;
      h += '<div class="ds-lote" data-modo="linha" data-ds="Ação em lote" role="region" aria-label="Ações em lote"><span class="ds-lote-cont" aria-live="polite">' +
        esc(todas ? 'Todos os ' + n + ' registros estão selecionados.' : paginaToda ? 'Os ' + pp.length + ' registros desta página que podem ser restaurados estão selecionados.' : X.loteTexto(nSel, podem.length, 'registros', 'o')) + '</span>' +
        (todas ? '<button type="button" class="ds-lote-link" data-lxf-nenhum="">Limpar seleção.</button>' : paginaToda ? '<button type="button" class="ds-lote-link" data-lxf-todas="">Selecionar todos os ' + n + ' registros.</button>' : nSel && nSel === podem.length ? '<button type="button" class="ds-lote-link" data-lxf-nenhum="">Desmarcar os ' + nSel + '</button>' : '') +
        '<span class="ds-lote-acoes"><button type="button" data-lxf-rest=""' + (nSel || todas ? '' : ' disabled') + '>Restaurar</button></span><button type="button" class="ds-lote-limpar" data-aj-lixlote="">Limpar</button></div>'; }
    if (t !== 'Fornecedor') h += '<p style="margin:0;' + SUB + '">' + esc(CORTE) + '</p>';
    var o = S.ord[t];
    h += '<div class="aj-lixt' + (lote ? '' : ' sem-lote') + '" role="table" aria-label="' + esc('Lixeira: ' + t) + '" aria-rowcount="' + (n + 1) + '"><div class="aj-lixl cab" role="row" style="grid-template-columns:' + grade + ';padding-left:' + (lote ? '0' : 'var(--md-sys-space-12)') + '">' +
      (lote ? '<span role="columnheader"><input type="checkbox" aria-label="Selecionar os desta página que podem ser restaurados" data-lxf-pag=""' + (pp.length && pp.every(sel) ? ' checked' : '') + (pp.length ? '' : ' disabled') + '></span>' : '') +
      COL[t].map(function (c) { var on = o[0] === c[0], so = on ? (o[1] > 0 ? 'ascending' : 'descending') : 'none';
        return '<span role="columnheader" aria-sort="' + so + '" style="white-space:normal;line-height:1.2' + (c[0] === 'val' ? ';text-align:right;padding-right:var(--md-sys-space-12)' : '') + '"><button type="button" data-lxf-ord="' + c[0] + '" title="' + esc('Ordenar por ' + c[1]) + '" style="all:unset;position:relative;cursor:pointer;display:inline-flex;align-items:center;gap:var(--md-sys-space-4)">' + esc(c[1]) +
          '<span aria-hidden="true" style="' + (on ? '' : 'opacity:.35') + '">' + (on && o[1] < 0 ? '↓' : '↑') + '</span></button></span>'; }).join('') + '<span role="columnheader"><span class="cr-sr">Ação</span></span></div>' +
      pg.map(function (r) { var tv = tvs[r.item], mk = sel(r);
        return '<div class="aj-lixl' + (lote && mk ? ' ds-lote-marcado' : '') + '" role="row" style="grid-template-columns:' + grade + ';min-height:48px;padding-left:' + (lote ? '0' : 'var(--md-sys-space-12)') + '">' +
          (lote ? '<span role="cell"><input type="checkbox" data-lxf-ck="' + esc(r.item) + '" aria-label="' + esc('Selecionar ' + (r.t === 'Fornecedor' ? r.nome : r.cod + ' · ' + r.cli)) + '"' + (mk ? ' checked' : '') + (tv ? ' disabled title="' + esc('Não pode ser restaurado: ' + tv.m) + '"' : '') + '></span>' : '') +
          COL[t].map(function (c) { return celula(r, c[0]); }).join('') + acao(r, tv) + '</div>'; }).join('') +
      (n ? '' : '<p class="aj-vz">Nenhum registro encontrado.</p>') + '</div>';
    h += '<nav aria-label="' + esc('Páginas da Lixeira: ' + t) + '" style="display:flex;align-items:center;justify-content:space-between;gap:var(--md-sys-space-8);flex-wrap:wrap;' + SUB + '">' +
      '<label style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8)"><span class="cr-c" style="display:inline-flex"><select data-lxf-tam="" aria-label="Resultados por página" style="width:auto">' + [10, 20, 50].map(function (k) { return '<option' + (k === S.tam ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></span>resultados por página</label>' +
      '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4);flex-wrap:wrap"><span role="status" style="margin-right:var(--md-sys-space-8)">' + (n ? 'Mostrando ' + (i0 + 1) + ' a ' + (i0 + pg.length) + ' de ' + pl(n, 'registro', 'registros') : '0 registros') + '</span>' +
      pgBt('ant', 'Anterior', false, S.pg <= 1) + nums(np, S.pg).map(function (k) { return k === '…' ? '<span aria-hidden="true">…</span>' : pgBt(k, k, k === S.pg, false, 'Página ' + k); }).join('') + pgBt('prox', 'Próximo', false, S.pg >= np) + '</span></nav></div>';
    return h; }
  function nums(np, c) { var Lx = [], i; if (np <= 7) { for (i = 1; i <= np; i++) Lx.push(i); return Lx; } Lx.push(1); if (c > 3) Lx.push('…'); for (i = Math.max(2, c - 1); i <= Math.min(np - 1, c + 1); i++) Lx.push(i); if (c < np - 2) Lx.push('…'); Lx.push(np); return Lx; }
  function pgBt(v, r, on, dis, lab) { return '<button type="button" class="' + (on ? 'cr-b1' : 'cr-b0') + ' ds-compacto" data-lxf-pg="' + v + '"' + (on ? ' aria-current="page"' : '') + (dis ? ' aria-disabled="true"' : '') + (lab ? ' aria-label="' + esc(lab) + '"' : '') + '>' + r + '</button>'; }
  function painel(t, cs) { var R = S.R[t], cp = function (id, rot, html, fl) { return '<div class="cr-c" style="flex:' + (fl || '1 1 180px') + '"><label for="' + id + '">' + rot + '</label>' + html + '</div>'; },
      inp = function (k, tp, ph) { return '<input id="lxf-c-' + k + '" data-lxf-c="' + k + '" type="' + (tp || 'text') + '" autocomplete="off"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' value="' + esc(R[k] || '') + '">'; };
    return '<section id="lxf-pn" role="region" aria-label="' + esc('Filtros ' + GEN[t][2]) + '" style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--md-sys-space-12);padding:var(--md-sys-space-12);border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-superficie)">' +
      cs.map(function (c) { var k = c[0];
        if (c[2] === 'sel') return cp('lxf-c-' + k, c[1], '<select id="lxf-c-' + k + '" data-lxf-c="' + k + '"><option value="">Todos</option>' + c[3].map(function (o) { return '<option' + (R[k] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>');
        if (c[2] === 'per') return cp('lxf-c-' + k + 'De', c[1] + ': de', inp(k + 'De', 'date'), '1 1 150px') + cp('lxf-c-' + k + 'Ate', c[1] + ': até', inp(k + 'Ate', 'date'), '1 1 150px');
        if (c[2] === 'val') return cp('lxf-c-valMin', 'Valor mínimo', inp('valMin', 'text', 'R$ 0,00'), '1 1 130px') + cp('lxf-c-valMax', 'Valor máximo', inp('valMax', 'text', 'R$ 0,00'), '1 1 130px');
        return cp('lxf-c-' + k, c[1], inp(k, 'text', c[2] === 'cod' ? (t === 'Fatura' ? 'Ex.: F-1141, F-1145' : 'Ex.: A-198, A-211') : '')); }).join('') +
      '<span style="display:flex;gap:var(--md-sys-space-8);margin-left:auto"><button type="button" class="fin-bt" data-lxf-limpa="">Limpar</button><button type="button" class="fin-bt pri" data-lxf-busca="">Buscar</button></span></section>'; }
  /* ----- as janelas ----- */
  function janela(o) { var v0 = $('[data-lxf-dl]'); if (v0) v0.remove(); var de = document.activeElement;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-lxf-dl=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="lxf-dl-tt" aria-describedby="lxf-dl-tx" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="lxf-dl-tt">' + esc(o.tt) + '</h2><div class="ds-dialogo-tx" id="lxf-dl-tx" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + o.html + '</div>' +
      '<footer class="ds-dialogo-rod">' + o.bts.map(function (b, i) { return '<button type="button" class="' + (b[2] ? 'cr-b1' : 'cr-b0') + '" data-lxf-dlb="' + i + '">' + esc(b[0]) + '</button>'; }).join('') + '</footer></section></div>');
    var v = $('[data-lxf-dl]'), fecha = function () { v.remove(); var f = S.foco && S.foco(); if (f) f.focus(); else if (de && de.isConnected) de.focus(); S.foco = null; };
    v.addEventListener('click', function (e) { var b = e.target.closest('[data-lxf-dlb]'); if (!b || b.disabled) return; var f = o.bts[+b.getAttribute('data-lxf-dlb')][1]; if (!f) fecha(); else f(fecha, b); });
    v.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); if (!v.querySelector('button[disabled]')) fecha(); return; }
      if (e.key === 'Tab') { var fs = [].slice.call(v.querySelectorAll('button:not([disabled])')), i = fs.indexOf(document.activeElement); if (!fs.length) return; if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); } } });
    var bs = v.querySelectorAll('footer button'); bs[bs.length - 1].focus(); return v; }
  function ul(L0) { return L0.length ? '<ul style="margin:0;padding-left:var(--md-sys-space-16);display:grid;gap:var(--md-sys-space-4)">' + L0.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''; }
  function p(x) { return '<p style="margin:0">' + x + '</p>'; }
  /* os avisos de um registro (LJS:1844-1866 fatura; :2715-2727 contrato; LFJ:123-142 fornecedor) */
  function avisos(r) {
    if (r.t === 'Fornecedor') return [esc('O fornecedor volta com a situação ' + r.st + '.')];
    var a = [];
    if (r.t === 'Contrato' && !r.contas) a.push('Nenhuma conta a receber estava ativa na exclusão. O contrato volta sem recebimentos e o botão Gerar recebimentos fica disponível.');
    else if (r.contas) a.push(r.contas === 1 ? '1 conta a receber volta junto.' : r.contas + ' contas a receber voltam junto.');
    if (r.numUso) a.push('Este registro será restaurado com o próximo número disponível.');
    if (r.parcRec) a.push(r.parcRec === 1 ? '1 parcela tinha recebimento registrado e volta em aberto. Se o valor já foi recebido, registre o recebimento novamente.' : r.parcRec + ' parcelas tinham recebimento registrado e voltam em aberto. Se o valor já foi recebido, registre o recebimento novamente.');
    if (r.formaExc) a.push(r.t === 'Fatura' ? 'A forma de pagamento desta fatura foi excluída. A fatura volta sem forma de pagamento. Escolha outra ao editar.' : 'A forma de pagamento do contrato foi excluída. Antes de gerar recebimentos, escolha outra forma de pagamento no contrato.');
    if (r.catExc) a.push('A categoria do contrato foi excluída. Antes de gerar recebimentos, escolha outra categoria no contrato.');
    return a.map(esc); }
  function pergunta(r) { return r.t === 'Fatura' ? 'Deseja restaurar a fatura ' + r.cod + ' – ' + r.cli + '?' : r.t === 'Contrato' ? 'Deseja restaurar o contrato ' + r.cod + ' – ' + r.cli + '?' : 'Deseja restaurar o fornecedor ' + r.nome + '?'; }
  function depRot(d) { return esc(d[0]) + ' (' + d[1] + ')'; }
  /* um registro, pelo «Restaurar» da linha */
  function um(item) { var r = REG[item]; if (!r || trava(r)) return;
    S.foco = function () { return $('#conteudo [data-lxf-um="' + (window.CSS && CSS.escape ? CSS.escape(item) : item) + '"]') || $('#conteudo [data-lxf-ab]'); }; /* Cancelar volta ao «Restaurar» da linha */
    janela({ tt: 'Restaurar registro', html: p(esc(pergunta(r))) + ul(avisos(r)), bts: [['Cancelar'], ['Restaurar', function (fecha) { var ds = deps(r, lixo());
      if (!ds.length) return envia([r], [], fecha);
      fecha(); janela({ tt: 'Restaurar dependência', html: p('Para restaurar este registro, também é necessário restaurar:') + ul(ds.map(depRot)) + p('Deseja restaurar tudo?'),
        bts: [['Não'], ['Sim, restaurar tudo', function (f2) { envia([r], ds, f2); }, 1]] }); }, 1]] }); }
  /* vários, pelo «Restaurar» da Ação em lote: o resumo em blocos (LJS:1910-2008, :2770-2860; LFJ:145-232) */
  function varios(t, marc) { var on = lixo();
    if (!marc.length) { L.aviso('Marque na tabela o que quer restaurar.'); return; }
    var ok = [], no = [], dep = [], dl = {}, mot = {};
    if (t === 'Fornecedor') { var maisNovo = {}; marc.forEach(function (r) { var k = norm(r.nome); if (!maisNovo[k] || dk(r.em) > dk(maisNovo[k].em)) maisNovo[k] = r; });
      marc.forEach(function (r) { var tv = trava(r) || (maisNovo[norm(r.nome)] !== r ? { m: 'Nome já em uso' } : null); if (tv) { no.push(r); mot[tv.m] = (mot[tv.m] || 0) + 1; } else ok.push(r); }); } /* RFO:98-160: entre excluídos iguais, volta o excluído por último */
    else marc.forEach(function (r) { var tv = trava(r); if (tv) { no.push(r); mot[tv.m] = (mot[tv.m] || 0) + 1; return; } ok.push(r); var ds = deps(r, on); if (ds.length) { dep.push(r); ds.forEach(function (d) { dl[d[0]] = d; }); } });
    var dls = Object.keys(dl).map(function (k) { return dl[k]; }), livres = ok.filter(function (r) { return dep.indexOf(r) < 0; }), soma = function (k) { return livres.reduce(function (s, r) { return s + (r[k] === true ? 1 : +r[k] || 0); }, 0); }, blocos = [];
    /* volta 2 do 10e (conferência, 12/12): o bloco 1 leva só os livres, sem dependência nem trava, e as contas, o número em uso, as parcelas, a forma e a categoria
       somam só sobre eles (LJS:1985-2003 fatura, :2836-2856 contrato); o que depende de outro fica só no bloco 2. O envio continua com todos os que podem voltar */
    if (livres.length) { var lin = [];
      if (t === 'Fornecedor') { var ni = ok.filter(function (r) { return r.st === 'Inativo'; }).length; if (ni) lin.push(ni === 1 ? '1 volta com a situação Inativo.' : ni + ' voltam com a situação Inativo.'); }
      else { var nc = soma('contas'); if (nc) lin.push(nc === 1 ? '1 conta a receber volta junto.' : nc + ' contas a receber voltam junto.');
        if (soma('numUso')) lin.push(soma('numUso') + ' registro(s) recebem o próximo número disponível.');
        if (t === 'Fatura') { if (soma('parcRec')) lin.push(soma('parcRec') + ' parcela(s) com recebimento registrado voltam em aberto.'); if (soma('formaExc')) lin.push(soma('formaExc') + ' fatura(s) voltam sem forma de pagamento.'); }
        else { if (soma('formaExc')) lin.push(soma('formaExc') + ' contrato(s) precisam de outra forma de pagamento antes de gerar recebimentos.'); if (soma('catExc')) lin.push(soma('catExc') + ' contrato(s) precisam de outra categoria antes de gerar recebimentos.'); } }
      blocos.push(p('<b>Podem ser restaurados: ' + livres.length + '</b>') + ul(lin.map(esc))); }
    if (dep.length) blocos.push(p('<b>Dependem de outro registro: ' + dep.length + '</b>') + p('Também serão restaurados:') + ul(dls.map(depRot)));
    if (no.length) blocos.push(p('<b>Não podem ser restaurados: ' + no.length + '</b>') + ul(Object.keys(mot).map(function (m) { return esc(m) + ': ' + mot[m]; })) + p('Estes registros continuam na Lixeira.'));
    S.foco = function () { return $('#conteudo [data-lxf-rest]') || $('#conteudo [data-aj-lixrest]') || $('#conteudo [data-lxf-ab]'); };
    if (!ok.length) return janela({ tt: 'Não foi possível restaurar', html: blocos.join(''), bts: [['Fechar']] });
    janela({ tt: 'Restaurar registros', html: blocos.join(''), bts: [['Cancelar'], [dls.length ? 'Sim, restaurar tudo' : 'Restaurar', function (fecha) { envia(ok, dls, fecha, no.length); }, 1]] }); }
  /* o envio: o botão fica desligado (LJS:2013-2023); a fatura que o servidor recusa na hora volta com a mensagem dela (RFA:69-75; FRH:110-119); o resultado (LJS:2013-2060; LFJ:254-273) */
  function envia(rs, ds, fecha, ficam) { var v = $('[data-lxf-dl]'); if (v) [].forEach.call(v.querySelectorAll('footer button'), function (b) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); if (b.classList.contains('cr-b1')) b.textContent = 'Restaurando…'; });
    setTimeout(function () { var ok = [], msgs = [];
      ds.forEach(function (d) { AJ.lixRest[d[0]] = 1; }); /* o que depende volta antes (RFA:129-150; RCO:71-80) */
      rs.forEach(function (r) { delete AJ.sel['lix|' + r.item]; if (r.tarde && !S.tarde[r.item]) { S.tarde[r.item] = 1; msgs.push('Fatura ' + r.cod + ': ' + r.tarde); return; } AJ.lixRest[r.item] = 1; ok.push(r); });
      var nao = msgs.length + (ficam || 0), lin = []; fecha(); L.pinta();
      if (ok.length) lin.push(ok.length === 1 ? '1 registro restaurado com sucesso.' : ok.length + ' registros restaurados com sucesso.');
      if (nao) lin.push(nao === 1 ? '1 registro não pôde ser restaurado e continua na Lixeira.' : nao + ' registros não puderam ser restaurados e continuam na Lixeira.');
      if (!ok.length && rs[0] && rs[0].t === 'Fornecedor') lin.push('Nenhum registro foi restaurado.');
      S.foco = function () { return $('#conteudo [data-lxf-ab]') || $('#conteudo [data-aj-lixrest]'); };
      janela({ tt: ok.length ? 'Restaurado!' : 'Não foi possível restaurar', html: lin.map(function (x) { return p(esc(x)); }).join('') + ul(msgs.map(esc)), bts: [['Fechar']] }); }, 600); }
  /* «Ver fornecedor ativo» (LFJ:88-120) */
  function ver(item) { var r = REG[item], tv = r && trava(r); if (!tv || !tv.a) return; var a = tv.a;
    S.foco = function () { return $('#conteudo [data-lxf-ver="' + (window.CSS && CSS.escape ? CSS.escape(item) : item) + '"]'); };
    var dd = function (k, v) { return '<div style="display:flex;gap:var(--md-sys-space-8)"><dt style="min-width:120px;color:var(--texto-secundario)">' + k + '</dt><dd style="margin:0">' + esc(v || '—') + '</dd></div>'; };
    janela({ tt: 'Fornecedor já cadastrado', html: p(esc((tv.cod ? 'Já existe um fornecedor ativo com este código externo.' : 'Já existe um fornecedor ativo com este nome.') + ' Por isso, ' + r.nome + ' não pode ser restaurado.')) +
      '<section aria-label="Fornecedor ativo" style="border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);padding:var(--md-sys-space-12)"><p style="margin:0 0 var(--md-sys-space-8)"><b>Fornecedor ativo</b></p><dl style="margin:0;display:grid;gap:var(--md-sys-space-4)">' +
      dd('Nome', a.nome) + dd('CPF / CNPJ', a.doc) + (tv.cod ? dd('Código externo', a.ext) : '') + dd('Cadastrado em', a.cad) + '</dl></section>', bts: [['Fechar']] }); }
  /* ----- cliques e campos ----- */
  function naTela() { return !!$('#conteudo [data-lxf-t]'); }
  document.addEventListener('click', function (e) { var t = e.target; if (!t.closest || !naTela() && !t.closest('[data-lxf-t]')) return; var b;
    if ((b = t.closest('[data-lxf-um]'))) { um(b.getAttribute('data-lxf-um')); return; }
    if ((b = t.closest('[data-lxf-ver]'))) { ver(b.getAttribute('data-lxf-ver')); return; }
    if (t.closest('[data-lxf-rest]')) { var lt = linhas(S.t), lf = lista(S.t, lt); varios(S.t, S.todas ? lf : lt.filter(function (r) { return AJ.sel['lix|' + r.item]; })); return; }
    if ((b = t.closest('[data-lxf-ord]'))) { var k = b.getAttribute('data-lxf-ord'), o = S.ord[S.t]; S.ord[S.t] = [k, o[0] === k ? -o[1] : k === 'por' ? -1 : 1]; S.pg = 1; L.pinta(); var f = $('#conteudo [data-lxf-ord="' + k + '"]'); if (f) f.focus(); return; }
    if ((b = t.closest('[data-lxf-pg]'))) { if (b.getAttribute('aria-disabled') === 'true') return; var v = b.getAttribute('data-lxf-pg'); S.pg = v === 'ant' ? S.pg - 1 : v === 'prox' ? S.pg + 1 : +v; L.pinta(); var f2 = $('#conteudo [data-lxf-pg="' + v + '"]:not([aria-disabled="true"])') || $('#conteudo [data-lxf-pg][aria-current]'); if (f2) f2.focus(); return; }
    if (t.closest('[data-lxf-ab]')) { S.ab = !S.ab; if (S.ab) S.R[S.t] = Object.assign({}, S.F[S.t]); L.pinta(); var f3 = S.ab ? $('#lxf-pn input, #lxf-pn select') : $('#conteudo [data-lxf-ab]'); if (f3) f3.focus(); return; }
    if (t.closest('[data-lxf-busca]')) { S.F[S.t] = Object.assign({}, S.R[S.t]); S.pg = 1; S.ab = false; L.pinta(); var f4 = $('#conteudo [data-lxf-ab]'); if (f4) f4.focus(); return; } /* «Buscar» aplica e fecha (conciliacoesPendentes.js:228-246, o mesmo jeito) */
    if (t.closest('[data-lxf-limpa]')) { S.F[S.t] = {}; S.R[S.t] = {}; S.pg = 1; L.pinta(); var f5 = $('#lxf-pn input, #lxf-pn select'); if (f5) f5.focus(); return; }
    if ((b = t.closest('[data-lxf-tira]'))) { tira(S.t, b.getAttribute('data-lxf-tira')); S.pg = 1; L.pinta(); var f6 = $('#conteudo [data-lxf-tira]') || $('#conteudo [data-lxf-ab]'); if (f6) f6.focus(); return; }
    if (t.closest('[data-lxf-todas]')) { var la = lista(S.t, linhas(S.t)); la.forEach(function (r) { if (!trava(r)) AJ.sel['lix|' + r.item] = true; }); S.todas = S.t + '|' + la.map(function (r) { return r.item; }).join(','); L.pinta(); return; }
    if (t.closest('[data-lxf-nenhum]')) { S.todas = ''; linhas(S.t).forEach(function (r) { delete AJ.sel['lix|' + r.item]; }); L.pinta(); } });
  document.addEventListener('change', function (e) { var t = e.target; if (!t.matches) return;
    if (t.matches('[data-lxf-ck]')) { var it = t.getAttribute('data-lxf-ck'); if (t.checked) AJ.sel['lix|' + it] = true; else delete AJ.sel['lix|' + it]; L.pinta(); var f = $('#conteudo [data-lxf-ck="' + (window.CSS && CSS.escape ? CSS.escape(it) : it) + '"]'); if (f) f.focus(); return; }
    if (t.matches('[data-lxf-pag]')) { var pgL = [].map.call(document.querySelectorAll('#conteudo [data-lxf-ck]:not([disabled])'), function (x) { return x.getAttribute('data-lxf-ck'); }); pgL.forEach(function (it2) { if (t.checked) AJ.sel['lix|' + it2] = true; else delete AJ.sel['lix|' + it2]; }); L.pinta(); var f1 = $('#conteudo [data-lxf-pag]'); if (f1) f1.focus(); return; }
    if (t.matches('[data-lxf-tam]')) { S.tam = +t.value; S.pg = 1; L.pinta(); var f2 = $('#conteudo [data-lxf-tam]'); if (f2) f2.focus(); return; }
    if (t.matches('[data-lxf-c]')) S.R[S.t][t.getAttribute('data-lxf-c')] = t.value; });
  document.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('input[data-lxf-c]')) S.R[S.t][t.getAttribute('data-lxf-c')] = t.value; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('#lxf-pn input')) { e.preventDefault(); var b = $('#lxf-pn [data-lxf-busca]'); if (b) b.click(); } });
  /* a lista única (sem tipo ou com vários): o «Restaurar» da Ação em lote manda para cá o que tem fatura, contrato ou fornecedor; um tipo por vez, como as tabelas da produção */
  function restaura(marc) { var ts = {}; marc.forEach(function (l) { ts[l.tipo] = 1; }); var k = Object.keys(ts);
    if (k.length > 1) { L.aviso('Para restaurar fatura, contrato ou fornecedor, escolha só esse tipo no Filtros.'); return; }
    varios(k[0], marc.map(rec)); }
  X.lxf = { corpo: corpo, restaura: restaura, pinta: function () { L.pinta(); } };
  L.pinta();
})();
