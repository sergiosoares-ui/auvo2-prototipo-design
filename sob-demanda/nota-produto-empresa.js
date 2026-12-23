/* sob-demanda/nota-produto-empresa.js · a nota de produto (NF-e) de cada empresa emitente da Nota fiscal em passos: o passo 3 «Peças e produtos». LOTE 10d da conferência
   de tela (PM do Financeiro, 11/12/2026; itens 9 a 11 de lacunas-configuracoes-lixeira; D-44, D-47, D-87, D-104, D-105, D-106). Carregado por nota-servico.js quando a empresa
   abre do passo 3. Regra: regras/cadastro-nota-fiscal-em-passos.feature, cenários «nota de produto» e «autorizados a baixar o XML (autXML)»; regras/cadastro-natureza-de-operacao.feature,
   «as colunas da lista de produto e o aviso da lista de serviço» e «Filtro por regime na lista de naturezas de produto».
   Produção (Auvo_Suite origin/master 2bfeb14cdc; auvo.internal df692f459): AbaNotaFiscal.cshtml (ANF) :1224-1391 (a configuração de produto) e :1502-1575 (autXML);
   configuracoesNotaFiscal.js (CNF) :536-545 (só dígitos), :999-1018 (o que a caixa desliga), :1684-1692 (certificado), :2500-2600 (a lista de naturezas), :4839-4920 (importar XML);
   configuracoesNotaFiscalAutXml.js (AUX); AbaNaturezaOperacaoProduto.cshtml (ANO); servidor: ImportarXmlConfiguracaoAutomaticaCommandHandler.cs (IXH), ConfiguracaoProdutoAplicador.cs
   (CPA), RegrasAutorizadoXmlNFe.cs (RAX), SalvarAutorizadosXmlNFeCommandHandler.cs (SAX), NaturezaOperacaoCommandHandler.cs (NOH) e ConfiguracaoNFCliente.cs:740-756 (quem vê o IBS/CBS).
   - a parte tem «Autorizados a baixar o XML» (a «Tag autXML» da produção) e «Importar XML da última nota», «Ativar emissão de NF-e», «Numeração e série», «Naturezas de operação»,
     «Cálculo de IBS/CBS» (Lucro Presumido, Lucro Real, Simples com excesso de sublimite e Simples no regime híbrido) e o logotipo da NF-e. Grava no «Salvar» da empresa, menos o XML
     importado e o logotipo, que valem na hora, e os autorizados, que gravam no «Salvar» da própria janela, como na produção;
   - as naturezas são da conta inteira (NOH:158-161): a lista é a de produto do cadastro Natureza de operação, com a busca por descrição ou CFOP, o tipo, o regime (só com empresas
     ativas das duas famílias) e as colunas Tipo e Finalidade; «Nova natureza de operação» e «Editar» abrem a janela do cadastro (sob-demanda/natureza-operacao.js), já de produto;
   - simulado: o XML importado preenche série 1, nº 2043 e a inscrição estadual 254879631 quando vazios e cadastra a natureza «Remessa para conserto» (CFOP 5.915) quando ainda
     não existe; para exercitar as recusas, XML com «servico» ou «nfse» no nome é de nota de serviço, com «outra» é de outra empresa, e arquivo que não termina em .xml não é lido;
   - não simulado (a regra vale, fica para a engenharia): a base no eNotas (o lote obrigatório, sem o XML e sem os autorizados), o CNPJ da SEFAZ-BA nos autorizados (nenhuma
     empresa de exemplo é da Bahia), a paginação de 10 da lista de naturezas (o exemplo tem menos de 10), a recusa do provedor e a falha ao carregar ou gravar. */
(function () {
  'use strict'; /* guardião do DS (14/12/2026): a cor do logotipo de exemplo vem do token, lido na hora (a imagem é um data: SVG e não lê var()) */ function tkCor(v, r) { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || r; } catch (e) { return r; } }
  var X = window.MOTOR_EXT, N = X && X.nem && X.nem.api, U = X && X.nsv && X.nsv.u; if (!N || !U) return;
  var esc = N.esc, $ = N.$, cp = U.cp, ck = U.ck, sec = U.sec;
  var FIN = ['Normal', 'Complementar', 'Ajuste', 'Devolução'];
  var TX = {
    xml: 'Importa o XML da última NF-e emitida e preenche automaticamente os campos ainda vazios com os dados identificados na nota (série, numeração e natureza de operação com CFOP). Campos já preenchidos não são alterados.',
    xmlNfse: 'O arquivo enviado não é um XML de NF-e (nota de produto). Importe o XML da última NF-e emitida.',
    xmlOff: 'Marque «Ativar emissão de NF-e» para importar o XML da nota de produto.',
    xmlOutro2: 'Nenhum dado foi importado. Importe o XML da última NF-e emitida por esta empresa.',
    num: 'O número informado deve ser o próximo número de nota a ser emitida. Após isso, a contagem será feita pelo próprio sistema, porém se alguma nota for emitida fora do Auvo o número da nota precisa ser informado novamente para alinhamento.',
    cert: 'Certificado Digital é Obrigatório',
    nat: 'Definem os parâmetros tributários da NF-e no momento da emissão.', natVazio: 'Nenhuma natureza de operação cadastrada.', natNada: 'Nenhuma natureza de operação encontrada.',
    ibs: 'O provedor de emissão calcula as alíquotas e os valores da Reforma Tributária junto à SEFAZ.',
    ibsAj: 'As alíquotas e os valores de IBS/CBS são calculados pelo provedor de emissão junto à SEFAZ, a partir do NCM, da base de cálculo, do CST e da Classificação Tributária de cada item. Desmarque para informar tudo manualmente. Em cada nota é possível desligar o cálculo sem alterar esta configuração. Vale apenas para a NF-e de produto; a NFS-e usa as alíquotas definidas em Códigos de serviço e alíquotas.',
    logo: 'Formatos: JPG ou PNG (máximo 64kB). Dimensões: 340x120px.',
    naoP: 'Esta empresa não emite nota de produto (NF-e). Para emitir, marque «Notas de produto» no passo 1 · Regime e dados da empresa.',
    autIntro: 'Informe o CNPJ ou CPF de quem pode baixar o XML das NF-e emitidas por esta empresa, como o contador. Emitente e destinatário já têm acesso e não precisam ser informados.',
    autAviso: 'A autorização aplica-se apenas a notas emitidas após o cadastro. Documentos já emitidos não retroagem, mesmo em casos de carta de correção.',
    aut0: 'Informe o CNPJ ou o CPF do autorizado.', autFin: 'Marque ao menos uma finalidade. Documento sem finalidade não vale para nota nenhuma.',
    autInv: 'CNPJ ou CPF inválido. Confira os dígitos informados.', autDup: 'Este documento já está na lista.',
    autLim: 'A NF-e aceita no máximo 10 autorizados a baixar o XML e a lista chegou ao limite. Remova um documento para incluir outro.',
    autVazio: 'Nenhum autorizado cadastrado.', autPend: 'Você tem alterações não salvas nos autorizados a baixar o XML. Deseja salvar antes de sair?'
  };
  function lg(t, c) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="340" height="120" viewBox="0 0 340 120"><rect width="340" height="120" rx="10" fill="' + c + '"/><text x="170" y="74" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="white" text-anchor="middle">' + t + '</text></svg>'); }
  /* a configuração de produto de exemplo de cada empresa que emite NF-e, pelo CNPJ (fictícia); o contador autorizado tem CNPJ de exemplo válido */
  var INI = {
    '12.345.678/0001-90': { on: true, ie: '254879631', serie: '1', num: '2042', lote: '', calc: true, logos: [{ n: 'logo-frescor-nfe.png', src: lg('Frescor Clima', tkCor('--status-azul', 'teal')) }], logo: 0,
      aut: [{ doc: '11.444.777/0001-61', desc: 'Contador', fin: FIN.slice() }] },
    '11.222.333/0001-81': { on: true, ie: '256114890', serie: '1', num: '815', lote: '', calc: true, logos: [], logo: -1, aut: [] }
  };
  var NE = null, S3 = { q: '', t: '', r: '' }, AX = null; /* NE: a empresa aberta no passo 3; S3: a busca e os filtros das naturezas; AX: a janela dos autorizados */
  function base(e) { return { on: !!e.p, ie: '', serie: '', num: '', lote: '', calc: true, logos: [], logo: -1, aut: [] }; }
  function ini(e) { if (!e.nfe) e.nfe = Object.assign(base(e), INI[e.cnpj] ? { salva: true } : {}, INI[e.cnpj] ? JSON.parse(JSON.stringify(INI[e.cnpj])) : {}); return e.nfe; }
  function csosn(r) { return r === 'Simples Nacional' || r === 'MEI'; } /* a família de regime, como nota-empresas.js (CNF:110-113) */
  function ibsVis(e) { return ['Lucro Presumido', 'Lucro Real', N.REG[1]].indexOf(e.reg) >= 0 || (e.reg === N.REG[0] && !!e.hib); } /* ENT:740-756 */
  function duas() { var at = N.EMP.filter(function (e) { return e.ativa && e.reg; }); return at.some(function (e) { return csosn(e.reg); }) && at.some(function (e) { return !csosn(e.reg); }); }
  function css() { U.css(); if ($('#npe-css')) return; var s = document.createElement('style'); s.id = 'npe-css';
    s.textContent = '#axm-fundo{position:fixed;inset:0;z-index:9050;background:var(--veu)}#axm-aba{z-index:9051}.npe-fins{display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8) var(--md-sys-space-16)}';
    document.head.appendChild(s); }

  /* ---------- a parte do passo 3 (ANF:1224-1391) ---------- */
  function corpo(F, e) { if (!e.p) return '<p class="nem-nota" role="note">' + esc(TX.naoP) + '</p>';
    var v = F.v, off = !v.on, er = F.err.on;
    var on = '<div class="cr-c' + (er ? ' err' : '') + '"><label class="cr-chk"><input type="checkbox" id="nem-on" data-nem="on"' + (v.on ? ' checked' : '') + (er ? ' aria-invalid="true" aria-describedby="nem-on-m"' : '') + '><span>Ativar emissão de NF-e</span></label>' +
      (er ? '<span class="m" id="nem-on-m" role="alert">' + esc(er) + '</span>' : '') + '</div>';
    /* «Autorizados a baixar o XML» só com a configuração da NF-e já salva (ANF:1230-1235) */
    var h = sec('Configuração de produto (NF-e)', '', U.xmlBt(TX.xml, v.salva ? '<button type="button" class="cr-b0" data-npe-aut="">Autorizados a baixar o XML</button>' : '') + on);
    h += sec('Numeração e série', '', cp(F, 'ie', 'Inscrição Estadual', { req: 1, dis: off, max: 15, par: 1, im: 'numeric' }) + cp(F, 'num', 'Nº sequencial da NF-e', { req: 1, dis: off, max: 9, par: 1, im: 'numeric', aj: TX.num }) +
      cp(F, 'serie', 'Série da Nota Fiscal', { req: 1, dis: off, max: 5, par: 1, im: 'numeric' }) + cp(F, 'lote', 'Lote da Nota Fiscal', { dis: off, max: 10, par: 1, im: 'numeric' }));
    h += sec('Naturezas de operação', TX.nat, filtros() + '<div id="npe-nat" class="cr-c">' + tabela() + '</div><p class="cr-sr" role="status" id="npe-nat-st"></p>', '<button type="button" class="cr-b0" data-npe-natnova="">Nova natureza de operação</button>');
    if (ibsVis(e)) h += sec('Cálculo de IBS/CBS', TX.ibs, ck(F, 'calc', 'Calcular IBS/CBS automaticamente na emissão', { aj: [TX.ibsAj] }));
    return h + sec('Logotipo da nota de produto NF-e', '', U.logoUp(F, 'Arquivo do logotipo', TX.logo)); }
  var OB = [['ie', 'Inscrição Estadual', 'a inscrição estadual'], ['num', 'Nº sequencial da NF-e', 'o nº sequencial da NF-e'], ['serie', 'Série da Nota Fiscal', 'a série da nota fiscal']];
  function obr(v, e) { return !e.p || !v.on ? [] : OB.filter(function (o) { return !String(v[o[0]] || '').trim(); }); }
  /* o certificado é exigido com a NF-e ligada, antes dos campos (CNF:1684-1692) */
  function valida(F, e) { var E = {}; if (e.p && F.v.on && !e.cert) E.on = TX.cert; obr(F.v, e).forEach(function (o) { E[o[0]] = 'Preencha ' + o[2] + '.'; }); return E; }
  var MAX = { ie: 15, num: 9, serie: 5, lote: 10 };
  function masc(k, x) { return MAX[k] ? String(x).replace(/\D/g, '').slice(0, MAX[k]) : x; } /* só dígitos (input-somente-numero, CNF:536-545) */

  /* ---------- as naturezas de operação de produto da conta (ANO:20-76; CNF:2500-2600) ---------- */
  function nats() { var g = ((N.A.D().ajustes || {}).cadastros || {})['natureza-de-operacao']; return (g && g[0] && g[0].linhas || []).filter(function (l) { return l.s === 'Produto'; }); }
  function dNat(l) { var x = (X.natureza && X.natureza.dados(l.t)) || {}, t = String(x.tipo || ''), f = String(x.fin || '').charAt(0);
    return { t: l.t, tipo: /Entrada/.test(t) ? 'Entrada' : /Saída/.test(t) ? 'Saída' : '--', fin: { 1: 'NF-e Normal', 2: 'NF-e Complementar', 3: 'NF-e Ajuste', 4: 'Devolução' }[f] || '--',
      cfop: (l.d || [])[0] || '', reg: x.reg || 'Regime normal' }; }
  function opc(id, rot, ops, val) { return '<div class="cr-c par"><select id="' + id + '" aria-label="' + esc(rot) + '">' + ops.map(function (o, i) { var x = i ? o : ''; return '<option value="' + esc(x) + '"' + (val === x ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>'; }
  function filtros() { return '<div class="cr-c"><input type="search" id="npe-q" aria-label="Buscar por descrição ou CFOP" placeholder="Buscar por descrição ou CFOP..." value="' + esc(S3.q) + '"></div>' +
      opc('npe-t', 'Tipo da operação', ['Todos os tipos', 'Entrada', 'Saída'], S3.t) + (duas() ? opc('npe-r', 'Regime tributário', ['Todos os regimes', 'Regime normal', 'Simples Nacional e MEI'], S3.r) : ''); }
  function tabela() { var d = duas(), todas = nats().map(dNat), q = S3.q.trim().toLowerCase(), qd = q.replace(/\D/g, ''), r = d ? S3.r : '';
    var ls = todas.filter(function (n) { return (!S3.t || n.tipo === S3.t) && (!r || n.reg === r) && (!q || [n.t, n.tipo, n.fin, n.cfop, d ? n.reg : ''].join(' ').toLowerCase().indexOf(q) >= 0 || (qd && n.cfop.replace(/\D/g, '').indexOf(qd) >= 0)); });
    S3.st = q || S3.t || r ? ls.length + (ls.length === 1 ? ' natureza encontrada' : ' naturezas encontradas') : '';
    var cols = ['Descrição'].concat(d ? ['Regime tributário'] : [], ['Tipo', 'Finalidade', 'CFOP padrão']);
    return '<table class="ds-anx" aria-label="Naturezas de operação"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '<th scope="col"><span class="cr-sr">Ações</span></th></tr></thead><tbody>' +
      (ls.length ? ls.map(function (n) { return '<tr><td class="ds-anx-nome">' + esc(n.t) + '</td>' + (d ? '<td>' + esc(n.reg) + '</td>' : '') + '<td>' + esc(n.tipo) + '</td><td>' + esc(n.fin) + '</td><td>' + esc(n.cfop || '--') + '</td>' +
        '<td><button type="button" class="cr-link" data-npe-nat="' + esc(n.t) + '" aria-label="' + esc('Editar natureza de operação: ' + n.t) + '">Editar</button></td></tr>'; }).join('')
        : '<tr><td colspan="' + (cols.length + 1) + '" class="d">' + esc(todas.length ? TX.natNada : TX.natVazio) + '</td></tr>') + '</tbody></table>'; }
  /* o aviso da contagem fica fora da tabela, para o leitor de tela ler a troca do texto, e não um elemento novo */
  function natLista() { var c = $('#npe-nat'), st = $('#npe-nat-st'); if (c) c.innerHTML = tabela(); if (st) st.textContent = S3.st; }
  /* a natureza é da conta e guarda o próprio regime: no Editar vale o dela, o mesmo da coluna da lista; a empresa aberta só decide o padrão da Nova natureza (volta 1 do 10d) */
  function natAbre(nome) { if (X.natureza) X.natureza.abre(nome, '', nome ? { reg: ((X.natureza.dados(nome) || {}).reg) || 'Regime normal' } : { tn: 'Produto' }); }
  /* enquanto a empresa do passo 3 está aberta, a janela da natureza segue as empresas dela (o regime, como ?exemplo=duas-familias e ?exemplo=simples do cadastro), avisa por cima
     da aba e, ao salvar ou excluir, a lista da parte se redesenha com o foco de volta */
  var NA = X.natApi;
  if (NA && !NA.npe) { NA.npe = 1; var ex0 = NA.ex, red0 = NA.redesenha, av0 = NA.aviso;
    NA.ex = function (k) { if (!NE) return ex0.apply(this, arguments); return k === 'duas-familias' ? duas() : k === 'simples' ? csosn(NE.reg) : false; };
    NA.aviso = function (t) { if (NE) NA.avisoSobre(t); else av0.apply(this, arguments); };
    NA.redesenha = function () { red0.apply(this, arguments); if (!NE || !N.F()) return; var a = document.activeElement, k = a && a.getAttribute && a.getAttribute('data-npe-nat'); natLista();
      var f = (k && [].filter.call(document.querySelectorAll('#nem-fic [data-npe-nat]'), function (b) { return b.getAttribute('data-npe-nat') === k; })[0]) || $('#nem-fic [data-npe-natnova]'); if (f) f.focus(); }; }
  document.addEventListener('input', function (ev) { if (ev.target.id !== 'npe-q') return; S3.q = ev.target.value; natLista(); }, true);
  document.addEventListener('change', function (ev) { var x = ev.target; if (x.id === 'npe-t') S3.t = x.value; else if (x.id === 'npe-r') S3.r = x.value; else return; natLista(); }, true);

  /* ---------- autorizados a baixar o XML (tag autXML; ANF:1502-1575, AUX, RAX, SAX) ---------- */
  function dgt(s) { return String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  function msk(v, m) { for (var r = '', i = 0, j = 0; j < m.length && i < v.length; j++) r += /[0A]/.test(m[j]) ? v[i++] : m[j]; return r; }
  function mDoc(x) { var d = dgt(x).slice(0, 14); return /[A-Z]/.test(d) || d.length > 11 ? msk(d, 'AA.AAA.AAA/AAAA-00') : msk(d, '000.000.000-00'); } /* CPF ou CNPJ, com o alfanumérico (AUX:62-80) */
  function cpfOk(d) { if (!/^\d{11}$/.test(d) || /^(\d)\1+$/.test(d)) return false; var v = d.split('').map(Number), k, s, r;
    for (k = 9; k <= 10; k++) { s = 0; for (var i = 0; i < k; i++) s += v[i] * (k + 1 - i); r = s * 10 % 11; if (r === 10) r = 0; if (r !== v[k]) return false; } return true; }
  function cnpjOk(d) { if (!/^[0-9A-Z]{12}\d{2}$/.test(d) || /^(.)\1+$/.test(d)) return false; var v = d.split('').map(function (c) { return c.charCodeAt(0) - 48; }), w = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    for (var k = 12; k <= 13; k++) { var s = 0; for (var i = 0; i < k; i++) s += v[i] * w[i + 13 - k]; var r = s % 11; if ((r < 2 ? 0 : 11 - r) !== v[k]) return false; } return true; }
  function docOk(d) { return d.length === 11 ? cpfOk(d) : d.length === 14 && cnpjOk(d); }
  function axAbre(F, e) { css(); AX = { F: F, e: e, l: JSON.parse(JSON.stringify(F.v.aut || [])), ed: -1, doc: '', desc: '', fin: FIN.slice(), err: {}, volta: document.activeElement }; AX.orig = JSON.stringify(AX.l);
    document.body.insertAdjacentHTML('beforeend', '<div id="axm-fundo"></div><section id="axm-aba" class="cr" role="dialog" aria-modal="true" aria-labelledby="axm-tt" data-ds="Aba de ação" data-cr-sobre="" tabindex="-1">' +
      '<header class="cr-topo"><div><h2 id="axm-tt">Autorizados a baixar o XML</h2><div class="s">' + esc('Tag autXML · ' + N.nome(e)) + '</div></div><button type="button" class="cr-x" aria-label="Fechar" data-axm-x="">×</button></header>' +
      '<div class="cr-corpo"><div data-cr-col="principal" data-axm-c=""></div></div><footer class="cr-rod" data-ds="Rodapé com botões"><button type="button" class="cr-b0" data-axm-x="">Cancelar</button><button type="button" class="cr-b1" data-axm-ok="">Salvar</button></footer></section>');
    axDesenha('#axm-doc'); }
  function axDesenha(foco) { var c = $('#axm-aba [data-axm-c]'); if (!c) return; var A = AX, ed = A.ed >= 0, er = A.err;
    var campo = function (k, rot, max, ph) { var id = 'axm-' + k, m = er[k]; return '<div class="cr-c par' + (m ? ' err' : '') + '"><label for="' + id + '">' + esc(rot) + '</label><input type="text" id="' + id + '" data-axm="' + k + '" maxlength="' + max + '" placeholder="' + esc(ph) + '" value="' + esc(A[k]) + '"' +
      (m ? ' aria-invalid="true" aria-describedby="' + id + '-m"' : '') + '>' + (m ? '<span class="m" id="' + id + '-m" role="alert">' + esc(m) + '</span>' : '') + '</div>'; };
    var fins = '<div class="cr-c' + (er.fin ? ' err' : '') + '" role="group" aria-labelledby="axm-fin-l"' + (er.fin ? ' aria-describedby="axm-fin-m"' : '') + '><span class="lb" id="axm-fin-l">Finalidades da nota</span><div class="npe-fins">' +
      FIN.map(function (f, i) { return '<label class="cr-chk"><input type="checkbox" data-axm-fin="' + i + '"' + (A.fin.indexOf(f) >= 0 ? ' checked' : '') + '><span>' + esc(f) + '</span></label>'; }).join('') + '</div>' +
      (er.fin ? '<span class="m" id="axm-fin-m" role="alert">' + esc(er.fin) + '</span>' : '') + '</div>';
    var bt = '<div class="cr-c"><div class="nem-lin"><button type="button" class="cr-b0" data-axm-add="">' + (ed ? 'Atualizar' : 'Adicionar') + '</button>' + (ed ? '<button type="button" class="cr-b0" data-axm-cancela="">Cancelar</button>' : '') + '</div></div>';
    var tb = '<table class="ds-anx" aria-label="Autorizados a baixar o XML"><thead><tr><th scope="col">CNPJ ou CPF</th><th scope="col">Descrição</th><th scope="col">Finalidades</th><th scope="col">Ações</th></tr></thead><tbody>' +
      (A.l.length ? A.l.map(function (a, i) { return '<tr><td>' + esc(a.doc) + '</td><td>' + esc(a.desc || '—') + '</td><td>' + esc(a.fin.join(', ')) + '</td><td><div class="nem-lin">' +
        '<button type="button" class="cr-link" data-axm-ed="' + i + '" aria-label="' + esc('Editar ' + a.doc) + '">Editar</button><button type="button" class="cr-link" data-axm-rm="' + i + '" aria-label="' + esc('Remover ' + a.doc) + '">Remover</button></div></td></tr>'; }).join('')
        : '<tr><td colspan="4" class="d">' + esc(TX.autVazio) + '</td></tr>') + '</tbody></table>';
    c.innerHTML = '<p class="nsv-sub">' + esc(TX.autIntro) + '</p><p class="nem-nota" role="note">' + esc(TX.autAviso) + '</p>' +
      sec(ed ? 'Editar autorização' : 'Adicionar nova autorização', '', campo('doc', 'CNPJ ou CPF', 18, 'Com ou sem pontuação') + campo('desc', 'Descrição', 60, 'Ex.: contador, matriz do cliente') + fins + bt) +
      '<section class="cr-sec">' + tb + '</section>';
    var f = foco && $(foco); if (f) f.focus(); }
  function axLimpa() { AX.ed = -1; AX.doc = ''; AX.desc = ''; AX.fin = FIN.slice(); AX.err = {}; }
  /* Adicionar ou Atualizar: as recusas da tela, nesta ordem (AUX:185-207); o limite conta todos (RAX:83-92) */
  function axAdd() { var A = AX, d = dgt(A.doc), E = {};
    if (!d) E.doc = TX.aut0; else if (!A.fin.length) E.fin = TX.autFin; else if (!docOk(d)) E.doc = TX.autInv;
    else if (A.l.some(function (x, i) { return i !== A.ed && dgt(x.doc) === d; })) E.doc = TX.autDup; else if (A.ed < 0 && A.l.length >= 10) E.doc = TX.autLim;
    A.err = E; if (E.doc || E.fin) { axDesenha(E.fin ? '#axm-aba [data-axm-fin="0"]' : '#axm-doc'); return false; }
    var it = { doc: d.length === 11 ? msk(d, '000.000.000-00') : msk(d, 'AA.AAA.AAA/AAAA-00'), desc: String(A.desc).trim(), fin: A.fin.slice() }; if (A.ed >= 0) A.l[A.ed] = it; else A.l.push(it);
    axLimpa(); axDesenha('#axm-doc'); return true; }
  function axPend() { return JSON.stringify(AX.l) !== AX.orig || !!String(AX.doc).trim() || !!String(AX.desc).trim(); }
  /* Salvar: grava a lista inteira na hora, sem o Salvar da empresa; o documento digitado e ainda não incluído entra (AUX:279-310) */
  function axSalva() { var A = AX; if (String(A.doc).trim() && !axAdd()) return; var F = A.F, l = JSON.stringify(A.l);
    if (N.F() === F) { ini(N.EMP[F.i]).aut = JSON.parse(l); F.v.aut = JSON.parse(l); var o = JSON.parse(F.orig); o.aut = JSON.parse(l); F.orig = JSON.stringify(o); }
    axFecha(true); N.sobre('Autorizados salvos'); }
  function axFecha(forca) { if (!AX) return;
    if (!forca && axPend()) { N.dl({ tt: 'Alterações não salvas', corpo: '<p class="ds-dialogo-tx">' + esc(TX.autPend) + '</p>', bts: [['Continuar editando', 'cr-b0', 'x'], ['Sair sem salvar', 'cr-b0', 'sai'], ['Salvar e sair', 'cr-b1', 'ok']],
      faz: function (b) { N.fechaDl(); if (b === 'ok') axSalva(); else if (b === 'sai') axFecha(true); else { var a = $('#axm-aba'); if (a) a.focus(); } } }); return; }
    ['#axm-fundo', '#axm-aba'].forEach(function (s) { var x = $(s); if (x) x.remove(); }); var v = AX.volta; AX = null; if (v && v.isConnected && v.focus) v.focus(); else { var b = $('#nem-fic [data-npe-aut]'); if (b) b.focus(); } }
  window.addEventListener('click', function (ev) { var g = ev.target, b; if (!AX || !g || !g.closest || !g.closest('#axm-aba')) return;
    if (g.closest('[data-axm-x]')) axFecha(); else if (g.closest('[data-axm-ok]')) axSalva(); else if (g.closest('[data-axm-add]')) axAdd();
    else if (g.closest('[data-axm-cancela]')) { var i = AX.ed; axLimpa(); axDesenha('#axm-aba [data-axm-ed="' + i + '"]'); }
    else if ((b = g.closest('[data-axm-ed]'))) { var j = +b.getAttribute('data-axm-ed'), a = AX.l[j]; AX.ed = j; AX.doc = a.doc; AX.desc = a.desc; AX.fin = a.fin.slice(); AX.err = {}; axDesenha('#axm-doc'); }
    else if ((b = g.closest('[data-axm-rm]'))) { var k = +b.getAttribute('data-axm-rm'); AX.l.splice(k, 1); if (AX.ed === k) axLimpa(); else if (AX.ed > k) AX.ed--; /* sem confirmação, só na memória (AUX:159-169) */
      axDesenha(AX.l.length ? '#axm-aba [data-axm-rm="' + Math.min(k, AX.l.length - 1) + '"]' : '#axm-doc'); } });
  document.addEventListener('input', function (ev) { var x = ev.target, k = AX && x.getAttribute && x.getAttribute('data-axm'); if (!k) return;
    if (k === 'doc') { var m = mDoc(x.value); if (m !== x.value) x.value = m; } AX[k] = x.value;
    if (AX.err[k]) { delete AX.err[k]; x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); var c = x.closest('.cr-c'), s = c && c.querySelector('.m'); if (c) c.classList.remove('err'); if (s) s.remove(); } }, true);
  document.addEventListener('change', function (ev) { var x = ev.target; if (!AX || !x.hasAttribute || !x.hasAttribute('data-axm-fin')) return;
    AX.fin = FIN.filter(function (f, i) { var c = $('#axm-aba [data-axm-fin="' + i + '"]'); return c && c.checked; }); if (AX.err.fin && AX.fin.length) { delete AX.err.fin; axDesenha('#axm-aba [data-axm-fin="' + x.getAttribute('data-axm-fin') + '"]'); } }, true);
  /* o fundo não fecha (aba-25); Esc é o Cancelar, que pergunta com alteração pendente; Enter nos campos é o Adicionar; o Tab roda dentro da janela */
  window.addEventListener('keydown', function (e) { var ab = $('#axm-aba'); if (!ab || $('.ds-dialogo-veu')) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); axFecha(); return; }
    if (e.key === 'Enter' && e.target.hasAttribute && e.target.hasAttribute('data-axm')) { e.preventDefault(); axAdd(); return; }
    if (e.key !== 'Tab') return; var f = [].filter.call(ab.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])'), function (x) { return x.getClientRects().length; }), i = f.indexOf(document.activeElement);
    if (f.length && (e.shiftKey ? i <= 0 : (i < 0 || i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }, true);

  /* ---------- o passo 3 da página: o resumo de cada empresa ativa que emite nota de produto (D-47 item 38) ---------- */
  function resumo() { var g = ((N.A.D().ajustes || {}).cadastros || {})['nota-fiscal-em-passos'], ls = g && g[0] && g[0].linhas, l = ls && ls.filter(function (x) { return x.t.charAt(0) === '3'; })[0]; if (!l) return;
    var at = N.EMP.filter(function (e) { return e.ativa && e.p; }), n = 0; at.forEach(function (e) { n += obr(ini(e), e).length; });
    l.s = n ? 'Falta em ' + n : 'Feito'; l.d = [at.length ? at.map(res3).join(' · ') + '.' : 'Nenhuma empresa ativa emite nota de produto (NF-e).']; }
  /* o resumo do passo 3 é o da Revisão de hoje: Inscrição Estadual, Nº, Série e Lote (D-47 item 38; CNF:3478-3520) */
  function res3(e) { var v = ini(e), n = (e.fant || N.nome(e)) + ': '; if (!v.on) return n + 'NF-e desligada';
    return n + 'série ' + (v.serie || '—') + ', nº ' + (v.num || '—') + ', IE ' + (v.ie || '—') + (v.lote ? ', lote ' + v.lote : ''); }

  /* o passo 3 lê o tipo e a finalidade das naturezas da janela do cadastro: carrega antes de abrir, pelo mesmo script do 08d (#nop-js) */
  function pronto(cb) { if (X.natureza) return true; var s = $('#nop-js');
    if (!s) { var q = (($('#nsv-js') || {}).src || '').split('?')[1]; s = document.createElement('script'); s.id = 'nop-js'; s.src = 'sob-demanda/natureza-operacao.js' + (q ? '?' + q : ''); document.head.appendChild(s); }
    s.addEventListener('load', function () { cb(); }, { once: true }); return false; }
  X.npe = { pinta: function () {}, pronto: pronto, resumo: resumo,
    dados: function (e) { return JSON.parse(JSON.stringify(ini(e))); },
    entra: function (F, e) { css(); NE = e; S3 = { q: '', t: '', r: '' }; },
    sai: function () { NE = null; },
    corpo: corpo, valida: valida, masc: masc,
    falta: function (F, e) { return obr(F.v, e).map(function (o) { return o[1]; }); },
    muda: function (F, k) { if (k !== 'on') return false; F.err = {}; return true; },
    /* o XML da última nota, pelo mesmo fluxo da NFS-e (nota-servico.js): recusa o de serviço, preenche os vazios e cadastra a natureza (CPA:51-144; IXH:163-184, :206-222) */
    xml: function (e) { return { tipo: /servi[cç]o|nfse/i, tErr: TX.xmlNfse, off: TX.xmlOff, out2: TX.xmlOutro2, sv: ini(e), fills: [['serie', '1'], ['num', '2043'], ['ie', '254879631']],
      depois: function () { if (X.natureza && X.natureza.cria && X.natureza.cria('Remessa para conserto', { tipo: '1 - Saída', fin: '1 - Normal', dest: '1 - Operação interna', pres: '9 - Outros', reg: csosn(e.reg) ? 'Simples Nacional e MEI' : 'Regime normal' }, '5.915')) natLista(); } }; },
    clica: function (g, F) { var b;
      if (g.closest('[data-npe-aut]')) { axAbre(F, N.EMP[F.i]); return; }
      if (g.closest('[data-npe-natnova]')) { natAbre(''); return; }
      if ((b = g.closest('[data-npe-nat]'))) natAbre(b.getAttribute('data-npe-nat')); } };
  if (X.npeQuer) { var q0 = X.npeQuer; X.npeQuer = null; if (pronto(q0)) q0(); }
})();
