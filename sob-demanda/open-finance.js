/* ===== open-finance (sob demanda) ===== OF-1 e OF-2 da paridade D-115 (17/12/2026; pacote FIN-5, AT-6177 na produção 3.90.0, PR 15929). Regra em open-finance.feature e
   cadastro-contas-bancarias.feature.
   Produção (Auvo_Suite origin/master, Solucao/Auvo_Web/): EE = Scripts/Pages/open-finance/estadoExtrato.js; LOF = Scripts/Pages/open-finance/listaContasOpenFinance.js;
   OFC = Scripts/Pages/open-finance/openFinanceComum.js; GOF = Scripts/Pages/open-finance/gerenciadorOpenFinance.js; CNB = Scripts/Pages/open-finance/conectarBanco.js;
   MCB = Areas/Sistema/Views/ContasBancarias/OpenFinance/ModalConectarBanco.cshtml; CBJ = Scripts/Pages/conta-bancaria/contasBancarias.js; CBI = Areas/Sistema/Views/ContasBancarias/Index.cshtml.
   OF-1 (a lista de contas bancárias):
   - Origem do extrato: a Caixa mostra «—»; a conta sem conexão, «Arquivo OFX»; a conectada, o selo do estado, a ação e a linha de detalhe (LOF:59-71; EE:12-18, :102-140, :184-205).
   - «No banco: R$ …» abaixo do «Saldo no Auvo», com a dica da hora em que o banco informou (LOF:72-85).
   - O aviso acima da lista quando há pedido aguardando aprovação, com «Já aprovou? Atualizar» (LOF:106-130; CBI:112); a ação e o selo só para quem pode gerenciar Open Finance (LOF:27-29, :50-57).
   OF-2 (as conexões):
   - A página Open Finance (GOF; Views/OpenFinance/Index.cshtml): cabeçalho, resumo, as conexões com as contas autorizadas, o aviso e o ⋮ de cada situação, o estado vazio.
   - Nova conexão (CNB:133-748; MCB): Banco → Autorização (titular e documento), a janela de autorização do banco e o resultado.
   - Reconectar e Atualizar contas autorizadas (CNB:918-1123), com a pergunta da conta vinculada que não foi marcada no banco; Encerrar conexão (GOF:459-519); Já aprovou? Atualizar (GOF:521-564).
   - A conta nova a partir de uma conta conectada (US-12; CBM:112-147; cadastroContaOpenFinance.js): os textos e a lista aqui (M.of.form), o formulário em bancos.js.
   OF-3a (a página da conta, US-13 e US-17): a conta migrada (entrada, corte), a migração (FORM.mig, migrar, migrado) e a volta para OFX (confirmaVolta, volta); a página em open-finance-conta.js.
   SIMULAÇÃO (D-113, ponto 2): nenhuma conexão de verdade e nenhuma chamada ao provedor; o nome e a marca do provedor não aparecem. A janela do banco é um quadro «Simulação do banco
   (só no protótipo)» dentro da janela do Auvo, com as contas que o banco compartilha, «Exigir a aprovação de outro responsável», «Autorizar no banco» e «Fechar a janela do banco».
   O logo do banco vem do provedor na produção (imagemUrl); aqui, as iniciais do banco (o mesmo avatar da lista).
   DADO DE EXEMPLO (fictício): a conexão com o Banco do Brasil, titular CNPJ 11.222.333/0001-81, com a conta corrente vinculada à «Banco do Brasil · 12345-6» e uma poupança ainda sem conta
   no Auvo. ?exemplo=of-atualizando, of-aguardando, of-atencao, of-atencao-recente (menos de 7 dias, sem a faixa), of-revogada (a Atenção com a autorização revogada no banco), of-desconectada, of-nao-marcada ou of-instabilidade troca o
   estado dela; ?exemplo=of-criada, a conta criada pela conta conectada (a do exemplo é migrada, corte em 01/10/2026); ?exemplo=of-migrar, a conta ainda por OFX (com of-ofx-antigo, o último
   OFX tem mais de 12 meses); ?exemplo=of-recebedora, a mesma conta recebendo o AuvoPay, com o último OFX de mais de 12 meses (migra com o corte em 12 meses); ?exemplo=of-vazio, a empresa sem conexão; ?exemplo=sem-open-finance simula o usuário sem a permissão «Gerenciar Open Finance». Só tela: ao recarregar, o exemplo volta */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  /* D-139 (20/12, pedido do PO): o símbolo do Open Finance da produção (Content/Pages/open-finance/img, o colorido), usado nos quatro lugares (o botão do topo, motor/08v;
     aqui, o cartão da página; sob-demanda/bancos.js, a Origem do extrato). Decorativo: alt vazio e aria-hidden, o nome segue escrito ao lado.
     D-143 (20/12, conferência; peso do primeiro carregamento): saiu do motor/08v para cá sem mudar; o botão do topo nasce com uma imagem vazia de 16 por 18 e ganha o símbolo aqui */
  var OF_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="228 213 343 374"><path fill="#3F3F3F" d="M548.28,343.77c-14.25-24.74-34.07-44.33-59.47-58.76c-22.36-12.7-46.06-19.81-71.09-21.33v72.33c20.36,1.81,37.39,9.88,51.09,24.21c15.67,16.4,23.52,37.72,23.52,63.96c0,26.25-7.98,47.7-23.94,64.38c-15.96,16.69-35.96,25.02-59.99,25.02c-21.98,0-40.46-6.92-55.45-20.72l-51.31,51.31C331.4,571.39,366.75,585,407.7,585c29.81,0,57.08-7.07,81.82-21.22c24.98-14.29,44.67-34.17,59.04-59.65c13.58-24.06,20.88-51.39,21.07-79.02C569.84,395.98,562.72,368.86,548.28,343.77z"/><path fill="#4A7E94" d="M351.76,357.87c13.24-12.74,29.12-20.01,47.63-21.8V215c-47.21,3.46-92.04,26.16-123.48,67.03L351.76,357.87z"/><path fill="#4A7E94" d="M325.57,416.8c1.06-17.12,5.84-32.07,14.36-44.83l-77.08-77.08c-26.69,37.27-36.3,84.78-31.18,121.9H325.57z"/><path fill="#4A7E94" d="M325.81,435.13h-94.13c7.19,42.85,31.23,74.79,57.09,95.99l52.08-52.08C332.3,466.69,327.3,452.05,325.81,435.13z"/></svg>';
  /* br: o símbolo branco, para fundo preenchido (D-139, ajuste: a produção usa o branco no botão preenchido) */
  window.MOTOR_EXT.ofLogo = function (w, h, st, br) { return '<img src="data:image/svg+xml,' + encodeURIComponent(br ? OF_SVG.replace(/fill="#[0-9A-F]{6}"/gi, 'fill="#FFFFFF"') : OF_SVG) + '" alt="" aria-hidden="true" width="' + w + '" height="' + h + '" data-of-logo="" style="flex:none;display:block' + (st ? ';' + st : '') + '">'; };
  [].forEach.call(document.querySelectorAll('img[data-of-logo-vaga]'), function (i) { var d = document.createElement('div'); d.innerHTML = M.ofLogo(16, 18); i.src = d.firstChild.src; i.removeAttribute('data-of-logo-vaga'); });

  function ex(k) { return new RegExp('[?&]exemplo=[^#&]*' + k).test(location.search + location.hash); }
  function $(s) { return document.querySelector(s); }
  var REV = ex('of-revogada'), EST = REV ? 'atencao' : ['atualizando', 'aguardando', 'atencao', 'desconectada', 'nao-marcada', 'instabilidade'].filter(function (k) { return ex('of-' + k); })[0] || 'conectada';
  /* as contas do Auvo com conexão: banco (o nome que o banco manda), agência e conta (vêm do banco), o saldo informado pelo banco e as datas do estado */
  var OF = { 'Banco do Brasil · 12345-6': { estado: EST, banco: 'Banco do Brasil', ag: '3421-7', cc: '12345-6', saldoBanco: 9840.12, hora: '08:15', rev: REV, desde: '15/12', encerra: '22/12', encerraC: '22/12/2026', desdeC: '15/12/2026',
    /* OF-3a: como a conta entrou no Open Finance (Migrada ou Criada) e o ponto de corte (EE:205-206); ?exemplo=of-criada, a conta criada a partir da conta conectada */
    entrada: ex('of-criada') ? 'Criada' : 'Migrada', corte: '2026-10-01' } };
  /* a Atenção conta os dias no estado: a faixa da página da conta só a partir do 7º dia seguido, e o encerramento é o início do estado mais 30 dias (US-19, NT-07 e cenários 07 e 08;
     o MostrarFaixa vem do serviço, EstadoDaContaOpenFinanceDTO.cs:26 e estadoExtrato.js:143-146). ?exemplo=of-atencao, há 10 dias; ?exemplo=of-atencao-recente, há 3 dias, só o selo e a ação */
  if (ex('of-atencao-recente')) EST = 'atencao';
  if (EST === 'atencao') (function (o) { var n = ex('of-atencao-recente') ? 3 : 10, d = function (k) { var x = new Date(); x.setDate(x.getDate() + k); return x; },
    dm = function (x) { return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); }, ini = d(-n), fim = d(30 - n);
    o.estado = 'atencao'; o.dias = n; o.desde = dm(ini); o.desdeC = dm(ini) + '/' + ini.getFullYear(); o.encerra = dm(fim); o.encerraC = dm(fim) + '/' + fim.getFullYear(); })(OF['Banco do Brasil · 12345-6']);
  /* as conexões da empresa (GOF:1-3, a lista que o servidor devolve): banco, titular, situação, datas e as contas autorizadas no banco (só conta corrente e poupança, GOF:161-165) */
  var SIT_DE = { conectada: 'Conectada', atualizando: 'Conectada', 'nao-marcada': 'Conectada', aguardando: 'AguardandoAprovacao', atencao: 'Atencao', desconectada: 'Desconectada', instabilidade: 'InstabilidadeNoBanco' };
  var CX = ex('of-vazio') ? [] : [{ id: 'c1', banco: 'Banco do Brasil', codigo: '001', tipo: 'PJ', doc: '11222333000181', sit: SIT_DE[EST], em: '15/12', pedido: '15/12', encerra: '22/12',
    contas: [{ id: 'k1', tb: 'Corrente', ag: '3421-7', num: '12345-6', auvo: 'Banco do Brasil · 12345-6', fora: EST === 'nao-marcada' }, { id: 'k2', tb: 'Poupança', ag: '3421-7', num: '98765-4', auvo: '' }] }];
  /* ?exemplo=of-outra-conexao: o mesmo Banco do Brasil por outro titular (CPF fictício), com a conta corrente que já tem conta no Auvo pela primeira conexão */
  if (ex('of-outra-conexao') && CX.length) CX.push({ id: 'c2', banco: 'Banco do Brasil', codigo: '001', tipo: 'PF', doc: '52998224725', sit: 'Conectada', em: '16/12', pedido: '16/12', encerra: '23/12', contas: [{ id: 'k3', tb: 'Corrente', ag: '3421-7', num: '12345-6', auvo: '' }] });
  if (ex('of-vazio')) OF = {};
  /* ?exemplo=of-migrar: a «Banco do Brasil · 12345-6» ainda por arquivo OFX, com a conta corrente e a poupança do banco disponíveis (US-13); com of-ofx-antigo, o último OFX tem mais de 12 meses */
  if (ex('of-migrar') || ex('of-recebedora')) { OF = {}; CX.forEach(function (c) { c.contas.forEach(function (k) { k.auvo = ''; k.fora = false; }); }); }
  var NSEQ = 1, DESTAQUE = null;
  /* o catálogo de bancos da Nova conexão (CNB:137-171, do servidor; aqui, os da lista de instituições do cadastro) */
  var BANCOS = [['001', 'Banco do Brasil'], ['033', 'Santander'], ['077', 'Banco Inter'], ['104', 'Caixa Econômica Federal'], ['237', 'Bradesco'], ['260', 'Nubank'], ['336', 'C6 Bank'], ['341', 'Itaú Unibanco'], ['748', 'Sicredi'], ['756', 'Sicoob']]
    .sort(function (a, b) { return a[1].localeCompare(b[1], 'pt-BR'); });
  /* os tons das pílulas da produção (cb-pill-verde, -azul, -amarelo, -laranja, -cinza; EE:12-18), com os tokens do DS */
  var TOM = { verde: 'background:var(--sucesso-bg);color:var(--sucesso-texto)', azul: 'background:var(--status-azul-claro);color:var(--status-azul)', amarelo: 'background:var(--atencao-fundo);color:var(--atencao-texto)',
    laranja: 'background:var(--risco-fundo);color:var(--risco-texto)', cinza: '' };
  function pilula(t, tom, dica, x) { return '<span class="det-tag" data-of-pil="' + tom + '"' + (dica ? ' title="' + esc(dica) + '"' : '') + ' style="white-space:nowrap;' + (TOM[tom] || '') + '"' + (x || '') + '>' + esc(t) + '</span>'; }
  function sub(t, dica, x) { return t ? '<span data-of-sub=""' + (dica ? ' title="' + esc(dica) + '"' : '') + ' style="display:block;font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario);font-weight:400"' + (x || '') + '>' + esc(t) + '</span>' : ''; }
  /* «o banco Itaú», «no Banco do Brasil»: o nome que já começa com «Banco» não repete a palavra (OFC:133-151) */
  function semArt(n) { n = String(n || '').trim(); return !n ? 'banco' : /^banco(\s|$)/i.test(n) ? n : 'banco ' + n; }
  function pode() { return !ex('sem-open-finance'); }
  function aviso0(t) { M.aviso(t); }
  /* a situação da conexão leva ao estado de cada conta do Auvo ligada a ela (EE:12-18; GOF:15-21) */
  function sinc() { CX.forEach(function (c) { c.contas.forEach(function (k) { var o = k.auvo && OF[k.auvo]; if (!o) return;
    o.estado = c.sit === 'Conectada' ? (k.fora ? 'nao-marcada' : o.estado === 'atualizando' ? 'atualizando' : 'conectada') : { AguardandoAprovacao: 'aguardando', Atencao: 'atencao', Desconectada: 'desconectada', InstabilidadeNoBanco: 'instabilidade' }[c.sit]; o.cx = c.id; }); }); }
  sinc();
  /* a modalidade que o Open Finance do banco não atende (CNB:355-361; o catálogo vem do servidor com conectorPJ e conectorPF). SIMULAÇÃO: ?exemplo=of-sem-pj ou of-sem-pf tira a modalidade de todos os bancos */
  var SEMCON = { PJ: 'O Open Finance deste banco não atende conta de pessoa jurídica.', PF: 'O Open Finance deste banco não atende conta de pessoa física.' };
  function semCon(t) { return !!t && ex('of-sem-' + t.toLowerCase()); }
  /* a mesma conta do banco já vinculada por outra conexão (GOF:204-218, mesmaContaVinculadaA): uma conta do banco, uma conta do Auvo */
  function porOutra(c, k) { var r = ''; CX.forEach(function (o) { if (o !== c && o.codigo === c.codigo) o.contas.forEach(function (y) { if (y.auvo && y.ag === k.ag && y.num === k.num) r = y.auvo; }); }); return r; }
  function cxDe(id) { return CX.filter(function (c) { return c.id === id; })[0] || null; }
  function cxDaConta(n) { return CX.filter(function (c) { return c.contas.some(function (k) { return k.auvo === n; }); })[0] || null; }
  /* o estado como as telas desenham (EE:184-205): selo, tom, detalhe, dica e ação */
  function descreve(n) { var o = OF[n]; if (!o) return null; var b = o.banco;
    var T = {
      conectada: ['Conectada', 'verde', 'Conectada ao banco', 'O extrato está chegando pelo Open Finance.'],
      atualizando: ['Atualizando', 'azul', 'Atualização em andamento', 'Uma sincronização com o banco está em andamento.'],
      aguardando: ['Aguardando aprovação', 'amarelo', 'Desde ' + o.desde + ' · encerra em ' + o.encerra, 'O banco exige que mais um responsável aprove o compartilhamento. Sem aprovação até ' + o.encerraC + ', o pedido é encerrado.', 'Já aprovou? Atualizar'],
      atencao: ['Atenção', 'laranja', 'Parou de atualizar em ' + o.desde, (o.rev ? 'A autorização de compartilhamento foi revogada no banco' : 'A conexão com o banco precisa ser refeita') + '. Reconecte a conta para voltar a receber o extrato. Sem ação, a conexão é encerrada em ' + o.encerraC + '.', 'Reconectar'],
      desconectada: ['Desconectada', 'cinza', 'Desconectada em ' + o.desde, 'A conexão com o banco foi encerrada em ' + o.desdeC + '. Reconecte a conta para voltar a receber o extrato.', 'Reconectar'],
      'nao-marcada': ['Desconectada', 'cinza', 'Não foi marcada no banco', 'A conta não foi marcada na última autorização no banco. Atualize as contas autorizadas para voltar a receber o extrato.', 'Atualizar contas autorizadas'],
      instabilidade: ['Instabilidade no banco', 'cinza', 'Instabilidade desde ' + o.desde, 'O Open Finance do ' + semArt(b) + ' está com instabilidade. O extrato volta a ser atualizado quando o banco normalizar.']
    }[o.estado];
    return { estado: o.estado, texto: T[0], tom: T[1], detalhe: T[2], dica: T[3], acao: T[4] || '', o: o }; }
  /* o motivo da Atenção (EE:96-100): «A autorização de compartilhamento foi revogada no banco», quando o banco avisou com certeza, ou «A conexão com o banco precisa ser refeita» */
  /* a célula «Origem do extrato» (LOF:59-71). A ação ao lado do selo só na conta ativa, que não é Caixa, e para quem pode gerenciar (LOF:27-29, :50-57): «Já aprovou? Atualizar»,
     «Reconectar» ou «Atualizar contas autorizadas» (OF-2: as duas últimas abrem a janela do banco, como na página Open Finance) */
  function origem(n, caixa, ativa) { if (caixa) return '<span style="color:var(--texto-secundario)">—</span>'; var e = descreve(n);
    if (!e) return pilula('Arquivo OFX', 'cinza');
    var ac = e.acao && pode() && ativa !== false ? ' <button type="button" class="det-link" data-of-acao="' + esc(e.estado) + '" data-of-conta="' + esc(n) + '">' + esc(e.acao) + '</button>' : '';
    return '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8);flex-wrap:wrap">' + pilula(e.texto, e.tom, e.dica) + ac + '</span>' + sub(e.detalhe); }
  /* «No banco: R$ …» abaixo do saldo, com a hora em que o banco informou (LOF:72-85); antes da primeira sincronização, nada */
  function noBanco(n, brl) { var e = descreve(n); if (!e || e.o.saldoBanco == null) return ''; return sub('No banco: ' + brl(e.o.saldoBanco), 'Saldo informado pelo banco hoje às ' + e.o.hora, ' data-of-nobanco=""'); }
  /* o aviso acima da lista: o primeiro pedido aguardando aprovação (LOF:106-130) */
  function aviso() { var lz = document.querySelector('#conteudo .aj-lista'); if (!lz) return; var at = document.querySelector('#conteudo [data-of-aviso]'),
      n = Object.keys(OF).filter(function (k) { return OF[k].estado === 'aguardando'; })[0], o = n && OF[n];
    if (!o || !pode()) { if (at) at.remove(); return; }
    if (at) return;
    lz.insertAdjacentHTML('beforebegin', '<div class="ds-aviso" role="status" data-of-aviso="" style="display:flex;align-items:center;gap:var(--md-sys-space-12);padding:var(--md-sys-space-12) var(--md-sys-space-16);margin-bottom:var(--md-sys-space-12);border-radius:var(--canto-caixa);' + TOM.amarelo + '">' +
      A.ic('fin-alerta').replace('<svg ', '<svg style="flex:none;width:var(--md-sys-space-24);height:var(--md-sys-space-24)" ') /* volta da conferência (17/12, bloqueio 1): o svg do ícone não traz tamanho; o mesmo jeito do dre.js */ + '<span style="display:flex;flex-direction:column;flex:1"><b>Aguardando aprovação no ' + esc(semArt(o.banco)) + '</b><span>Pedido feito em ' + esc(o.desde) + ' · encerra em ' + esc(o.encerra) + ' sem aprovação</span></span>' +
      '<button type="button" class="det-link" data-of-acao="aguardando" data-of-conta="' + esc(n) + '">Já aprovou? Atualizar</button></div>'); }
  /* o avatar da instituição (CBJ:997-999; LOF:132-141, o logo que o banco manda): aqui as iniciais do banco; na Caixa, o ícone; sem banco, o ícone do banco */
  function avatar(nome, caixa, tam) { var w = tam || 'var(--md-sys-space-24)', b = 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:' + w + ';height:' + w + ';border-radius:50%;background:var(--fundo-faixa);color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-small-size);font-weight:700';
    var ini = String(nome || '').split(/\s+/).filter(function (w) { return w.length > 2 || /^[A-Z]/.test(w); }).map(function (w) { return w.charAt(0).toUpperCase(); }).join('').slice(0, 2);
    return '<span aria-hidden="true" data-of-avatar="" style="' + b + '">' + (caixa || !ini ? A.ic(caixa ? 'financeiro' : 'banco').replace('<svg ', '<svg style="width:var(--md-sys-space-16);height:var(--md-sys-space-16)" ') : esc(ini)) + '</span>'; }
  /* a conta conectada trava instituição, tipo da conta no banco e modalidade (CBJ:913-939) */
  function travado(n) { var o = OF[n]; return o ? 'Instituição financeira, tipo da conta no banco e modalidade vêm do banco pelo Open Finance e não podem ser alterados. Agência ' + o.ag + ' · Conta ' + o.cc + '.' : ''; }

  /* ---------- a página Open Finance (GOF; Views/OpenFinance/Index.cshtml e ContasBancarias/OpenFinance/PaginaOpenFinance.cshtml) ---------- */
  var SIT = { Conectada: ['Conectada', 'verde'], Atencao: ['Atenção', 'laranja'], InstabilidadeNoBanco: ['Instabilidade no banco', 'cinza'], AguardandoAprovacao: ['Aguardando aprovação', 'amarelo'], Desconectada: ['Desconectada', 'cinza'] };
  /* as ações do ⋮ por situação (GOF:23-29; o servidor diz quais valem: R2 da AT-7110 e cenário 06 da AT-7111) */
  var ACOES = { Conectada: ['atualizar', 'encerrar'], InstabilidadeNoBanco: ['atualizar', 'encerrar'], Atencao: ['reconectar', 'encerrar'], AguardandoAprovacao: ['encerrar'], Desconectada: ['reconectar'] };
  var ROT = { atualizar: 'Atualizar contas autorizadas', reconectar: 'Reconectar', encerrar: 'Encerrar conexão' };
  function docFmt(d) { d = String(d || '').replace(/[^0-9A-Za-z]/g, ''); return d.length === 14 ? d.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, '$1.$2.$3/$4-$5') : d.length === 11 ? d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : d; }
  function podeCriar(c) { return c.sit === 'Conectada' || c.sit === 'InstabilidadeNoBanco'; }
  function resumo() { var r = { at: 0, vi: 0, di: 0, pe: 0 }; CX.forEach(function (c) { if (c.sit !== 'Desconectada') r.at++;
    c.contas.forEach(function (k) { if (k.auvo) r.vi++; else if (podeCriar(c) && !porOutra(c, k)) r.di++; });
    if (c.sit === 'Atencao' || c.sit === 'AguardandoAprovacao' || c.contas.some(function (k) { return k.auvo && k.fora; })) r.pe++; }); return r; }
  function nomes(l) { l = l.slice(); var u = l.pop(); return l.length ? l.join(', ') + ' e ' + u : (u || ''); }
  var CARD = 'border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-medium);background:var(--fundo-superficie);padding:var(--md-sys-space-16)';
  var PEQ = 'font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)';
  /* o aviso de cada situação (GOF:130-159) */
  function avisoCx(c) { var bt = function (k) { return ACOES[c.sit].indexOf(k) >= 0 ? '<button type="button" class="cr-b1" data-of-cx-acao="' + k + '">' + esc(ROT[k]) + '</button>' : ''; }, tx = '', b = '', tom = '';
    if (c.sit === 'AguardandoAprovacao') { tx = 'Outro responsável da empresa precisa aprovar o compartilhamento no app do banco. Sem aprovação, o pedido é encerrado em ' + c.encerra + '.'; b = '<button type="button" class="det-link" data-of-cx-acao="aprovacao">Já aprovou? Atualizar</button>'; tom = 'amarelo'; }
    else if (c.sit === 'Atencao') { tx = 'A conexão parou de atualizar e precisa ser reconectada. Tudo o que já foi importado e conciliado permanece.'; b = bt('reconectar'); tom = 'laranja'; }
    else if (c.sit === 'Desconectada') { tx = 'A conexão foi encerrada, e as contas vinculadas deixaram de receber o extrato. Tudo o que já foi importado e conciliado permanece, e ao reconectar as contas voltam a receber o extrato.'; b = bt('reconectar'); tom = 'cinza'; }
    else if (c.sit === 'InstabilidadeNoBanco') { tx = 'O Open Finance do ' + semArt(c.banco) + ' está com instabilidade. O extrato volta a ser atualizado quando o banco normalizar.'; tom = 'cinza'; }
    else { var f = c.contas.filter(function (k) { return k.auvo && k.fora; }).map(function (k) { return k.auvo; });
      if (f.length) { tx = f.length === 1 ? 'A conta ' + f[0] + ' não foi marcada na última autorização no banco e está Desconectada. O extrato volta quando a autorização for refeita com a conta marcada.'
        : 'As contas ' + nomes(f) + ' não foram marcadas na última autorização no banco e estão Desconectadas. O extrato volta quando a autorização for refeita com as contas marcadas.'; b = bt('atualizar'); tom = 'laranja'; } }
    if (!tx) return '';
    return '<div data-of-cx-aviso="" style="display:flex;align-items:center;gap:var(--md-sys-space-12);flex-wrap:wrap;margin-top:var(--md-sys-space-12);padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);' + (TOM[tom] || 'background:var(--fundo-sutil)') + '"><span style="flex:1;min-width:var(--md-sys-space-32)">' + esc(tx) + '</span>' + b + '</div>'; }
  /* as contas autorizadas (GOF:161-245): Conta no banco, Agência, Número e Conta no Auvo */
  function contaLinha(k, c) { var auvo = k.auvo ? '<button type="button" class="det-link" data-of-abre-conta="' + esc(k.auvo) + '">' + esc(k.auvo) + '</button>' : '<span style="color:var(--texto-secundario)">Ainda não criada</span>', ac = '';
    if (k.auvo && k.fora) { auvo += ' ' + pilula('Desconectada', 'cinza'); ac = '<span style="' + PEQ + '">Não foi marcada no banco</span>'; }
    else if (!k.auvo && porOutra(c, k)) auvo = '<span style="color:var(--texto-secundario)">' + esc('Já tem conta no Auvo: ' + porOutra(c, k) + ' (por outra conexão)') + '</span>';
    else if (!k.auvo) ac = podeCriar(c) ? '<button type="button" class="cr-b0" data-of-criar="' + esc(k.id) + '">+ Criar conta no Auvo</button>' : '<span style="' + PEQ + '">Disponível depois de reconectar</span>';
    var td = 'padding:var(--md-sys-space-8);border-top:1px solid var(--borda-linha);vertical-align:middle';
    return '<tr data-of-k="' + esc(k.id) + '"><td style="' + td + '"><b>' + (k.tb === 'Poupança' ? 'Poupança' : 'Conta corrente') + '</b></td><td style="' + td + '">' + esc(k.ag) + '</td><td style="' + td + '">' + esc(k.num) + '</td><td style="' + td + '">' + auvo + '</td><td style="' + td + ';text-align:right">' + ac + '</td></tr>'; }
  function contasCx(c) { if (!c.contas.length) return ''; var th = 'text-align:left;padding:var(--md-sys-space-8);font-size:var(--md-sys-typescale-label-small-size);color:var(--texto-secundario);font-weight:600';
    return '<div style="overflow-x:auto;margin-top:var(--md-sys-space-12)"><table style="width:100%;border-collapse:collapse" aria-label="Contas autorizadas no ' + esc(semArt(c.banco)) + '"><thead><tr><th style="' + th + '">Conta no banco</th><th style="' + th + '">Agência</th><th style="' + th + '">Número</th><th style="' + th + '">Conta no Auvo</th><th style="' + th + '"><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Ação</span></th></tr></thead><tbody>' +
      c.contas.map(function (k) { return contaLinha(k, c); }).join('') + '</tbody></table></div>'; }
  function menuCx(c) { var a = ACOES[c.sit]; return '<div style="position:relative;display:inline-block"><button type="button" class="cr-b0" data-of-cx-menu="" aria-haspopup="true" aria-expanded="false" aria-label="Ações da conexão com o ' + esc(semArt(c.banco)) + '" style="min-width:var(--altura-32)">⋮</button>' +
      '<div role="menu" data-of-cx-itens="" hidden style="position:absolute;right:0;top:100%;z-index:5;min-width:max-content;padding:var(--md-sys-space-4) 0;border:1px solid var(--borda-sutil);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-superficie);box-shadow:var(--sombra-2)">' +
      a.map(function (k) { return '<button type="button" role="menuitem" data-of-cx-acao="' + k + '" style="display:block;width:100%;text-align:left;padding:var(--md-sys-space-8) var(--md-sys-space-16);background:none;border:0;cursor:pointer;color:' + (k === 'encerrar' ? 'var(--risco-texto)' : 'var(--texto-principal)') + '">' + esc(ROT[k]) + '</button>'; }).join('') + '</div></div>'; }
  function cxHtml(c) { var s = SIT[c.sit], lin = (c.tipo === 'PF' ? 'CPF ' : 'CNPJ ') + docFmt(c.doc) + ' · ' + (c.sit === 'AguardandoAprovacao' ? 'Pedido feito em ' + c.pedido : 'Conectada em ' + c.em);
    return '<section data-of-cx="' + esc(c.id) + '" aria-label="Conexão com o ' + esc(semArt(c.banco)) + '" style="' + CARD + (c.id === DESTAQUE ? ';outline:2px solid var(--borda-foco)' : '') + (c.sit === 'Desconectada' ? ';background:var(--fundo-sutil)' : '') + '">' +
      '<div style="display:flex;align-items:center;gap:var(--md-sys-space-12)">' + avatar(c.banco, false, 'var(--md-sys-space-32)') + '<span style="flex:1;min-width:0;display:flex;flex-direction:column"><b>' + esc(c.banco) + '</b><span style="' + PEQ + '">' + esc(lin) + '</span></span>' +
      pilula(s[0], s[1]) + menuCx(c) + '</div>' + avisoCx(c) + contasCx(c) + '</section>'; }
  function vazioHtml() { var p = function (n, t, x) { return '<li style="display:flex;gap:var(--md-sys-space-12);align-items:flex-start"><b style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--md-sys-space-24);height:var(--md-sys-space-24);border-radius:50%;background:var(--fundo-faixa)">' + n + '</b><span style="display:flex;flex-direction:column"><span>' + esc(t) + '</span><small style="' + PEQ + '">' + esc(x) + '</small></span></li>'; };
    return '<section data-of-vazio="" style="' + CARD + ';display:flex;flex-direction:column;gap:var(--md-sys-space-12)"><b>Nenhuma conexão com banco</b><span>Conecte o banco para trazer o extrato pelo Open Finance. Depois, cada conta autorizada vira uma conta no Auvo.</span>' +
      '<ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + p(1, 'Conectar o banco', 'Escolha o banco, informe o titular e autorize na janela de autorização do banco.') + p(2, 'Criar as contas no Auvo', 'Cada conta autorizada vira uma conta do Auvo, com o extrato a partir da data escolhida.') + p(3, 'Extrato sem arquivo', 'Os lançamentos chegam sozinhos e entram na conciliação.') + '</ol>' +
      '<p style="margin:0;' + PEQ + '">Conta que já existe no Auvo não é criada de novo: depois de conectar o banco, abra a conta em Bancos e use Migrar para Open Finance. Só as contas conectadas do mesmo banco da conta aparecem para escolher, para garantir que é a mesma conta que recebia o arquivo OFX.</p>' +
      '<span><button type="button" class="cr-b1" data-of-nova="">+ Nova conexão</button></span></section>'; }
  function pagina() { var h = $('#conteudo [data-of-pag]'); if (!h) return; var r = resumo(), it = function (n, um, v, at) { return '<span data-of-res="" style="display:flex;flex-direction:column;align-items:flex-start;min-width:var(--md-sys-space-32)"><b style="font-size:var(--texto-tamanho-20);' + (at ? 'color:var(--risco-texto)' : '') + '">' + n + '</b><span style="' + PEQ + '">' + esc(n === 1 ? um : v) + '</span></span>'; };
    h.innerHTML = '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-16);padding:var(--md-sys-space-16) 0">' +
      '<span><button type="button" class="det-volta" data-of-volta="" aria-label="Voltar à lista de contas bancárias" title="Voltar à lista de contas bancárias">← Voltar</button></span>' +
      '<section style="' + CARD + ';display:flex;gap:var(--md-sys-space-24);flex-wrap:wrap;align-items:center"><span style="flex:1;min-width:16rem;display:flex;gap:var(--md-sys-space-16);align-items:flex-start">' + (window.MOTOR_EXT.ofLogo ? window.MOTOR_EXT.ofLogo(40, 44) : '') /* D-139: o símbolo à esquerda do título, como a produção (PaginaOpenFinance.cshtml:5) */ + '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--md-sys-space-4)"><h2 style="margin:0;font-size:var(--md-sys-typescale-title-medium-size)">Conexões com os bancos</h2>' +
      '<span style="' + PEQ + '">Cada conexão é a autorização que o banco dá para o Auvo ler o extrato das contas da empresa. A partir das contas autorizadas, as contas são criadas no Auvo e o extrato passa a chegar sozinho.</span></span></span>' +
      '<span data-of-resumo="" style="display:flex;gap:var(--md-sys-space-24);flex-wrap:wrap">' + it(r.at, 'conexão ativa', 'conexões ativas') + it(r.vi, 'conta vinculada', 'contas vinculadas') + it(r.di, 'conta disponível', 'contas disponíveis') + it(r.pe, 'com pendência', 'com pendência', r.pe > 0) + '</span></section>' +
      '<div data-of-lista="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-12)">' + (CX.length ? CX.slice().sort(function (a, b) { return a.banco.localeCompare(b.banco, 'pt-BR'); }).map(cxHtml).join('') : vazioHtml()) + '</div></div>';
    var d = DESTAQUE && h.querySelector('[data-of-cx="' + DESTAQUE + '"]'); if (d) { d.scrollIntoView({ block: 'nearest' }); var at = DESTAQUE; setTimeout(function () { if (DESTAQUE === at) { DESTAQUE = null; var e = $('#conteudo [data-of-cx="' + at + '"]'); if (e) e.style.outline = ''; } }, 6000); } }
  /* depois de cada mudança: a página e a lista que estiverem à vista */
  function redesenha() { sinc(); var t = (A.E().tela || {}).id; if (t === 'open-finance') pagina(); else { var x = M.cbx && M.cbx(); if (x) x.desenha(); } }

  /* ---------- a janela (Diálogo do DS) ---------- */
  function veu(tit, corpo, rod, larga) { fechaVeu(); document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of-veu=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="of-veu-tt" data-ds="Diálogo"' + (larga ? ' style="max-width:min(44rem,calc(100vw - 2rem));width:100%"' : '') + '>' +
      '<h2 class="ds-dialogo-tt" id="of-veu-tt">' + esc(tit) + '</h2><div data-of-veu-corpo="">' + corpo + '</div><footer class="ds-dialogo-rod">' + rod + '</footer></section></div>'); }
  function fechaVeu() { var v = $('.ds-dialogo-veu[data-of-veu]'); if (v) v.remove(); }

  /* ---------- Nova conexão (CNB:133-748; MCB): Banco → Autorização ---------- */
  var W = null;
  function nova() { if (!pode()) return; W = { passo: 'banco', banco: null, busca: '', tipo: '', doc: '', etapa: 'titular', erro: '', fim: null, t: 0 }; wDesenha(); var b = $('#of-busca'); if (b) b.focus(); }
  function docLimpo(s) { return String(s || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase(); }
  function docMask(s, t) { var d = docLimpo(s); if (t === 'PF') { d = d.replace(/\D/g, '').slice(0, 11); return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2'); }
    d = d.slice(0, 14); var p = [[2, '.'], [5, '.'], [8, '/'], [12, '-']], r = ''; for (var i = 0; i < d.length; i++) { p.forEach(function (x) { if (x[0] === i) r += x[1]; }); r += d[i]; } return r; }
  function docOk() { var d = docLimpo(W.doc); return W.tipo === 'PF' ? /^\d{11}$/.test(d) : W.tipo === 'PJ' && /^[A-Z0-9]{12}\d{2}$/.test(d); }
  function rotDoc() { return W.tipo === 'PF' ? 'CPF' : 'CNPJ'; }
  /* a conexão ativa que já existe no banco para o mesmo titular (CNB:298-345: o servidor confere; aqui, as conexões da página) */
  function existente() { if (!W.banco || !docOk()) return null; var d = docLimpo(W.doc); return CX.filter(function (c) { return c.codigo === W.banco[0] && c.tipo === W.tipo && docLimpo(c.doc) === d && c.sit !== 'Desconectada'; })[0] || null; }
  function wDesenha() { var bn = W.banco ? W.banco[1] : '', ab = W.passo === 'autorizacao', tit = W.etapa === 'titular', c = '', rod = '', erro = W.erro ? '<p role="alert" data-of-erro="" style="margin:var(--md-sys-space-8) 0 0;padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);' + TOM.laranja + '">' + esc(W.erro) + '</p>' : '';
    var passo = function (i, k, r) { var at = W.passo === k, feito = k === 'banco' && ab; return '<li' + (at ? ' aria-current="step"' : '') + ' style="display:flex;align-items:center;gap:var(--md-sys-space-8);' + (at ? 'font-weight:600' : 'color:var(--texto-secundario)') + '"><b style="display:inline-flex;align-items:center;justify-content:center;width:var(--md-sys-space-24);height:var(--md-sys-space-24);border-radius:50%;' + (at || feito ? 'background:var(--acao-primaria);color:var(--texto-sobre-acao)' : 'background:var(--fundo-faixa)') + '">' + (feito ? '✓' : i) + '</b>' + r + '</li>'; };
    c += '<ol aria-label="Etapas da conexão" style="list-style:none;margin:0 0 var(--md-sys-space-16);padding:0;display:flex;gap:var(--md-sys-space-24)">' + passo(1, 'banco', 'Banco') + passo(2, 'autorizacao', 'Autorização') + '</ol>';
    if (!ab) { var tm = W.busca.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), L = BANCOS.filter(function (b) { return !tm || b[1].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().indexOf(tm) >= 0 || b[0].indexOf(tm) >= 0; });
      /* D-139: a marca «openfinance» à direita da pergunta, 36 px de altura; até 575 px, sobe para cima dela com 26 px (ds/financeiro.css, .of-pergunta; ModalConectarBanco.cshtml:19, conectarBanco.css:63 e 73) */
      c += '<div class="of-pergunta"><div><p style="margin:0;font-weight:600">Em qual banco está a conta?</p><p style="margin:var(--md-sys-space-4) 0 var(--md-sys-space-12);' + PEQ + '">A autorização é feita no próprio banco, pelo Open Finance. O Auvo não pede, não vê e não guarda a senha do banco.</p></div><img class="of-marca" src="ds/marca/open-finance-marca.jpg" alt="" aria-hidden="true"></div>' +
        '<input type="text" id="of-busca" autocomplete="off" placeholder="Buscar banco pelo nome ou código" aria-label="Buscar banco" value="' + esc(W.busca) + '" style="width:100%;box-sizing:border-box;height:var(--altura-32);padding:0 var(--md-sys-space-8);border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-small)">' +
        '<div data-of-bancos="" style="margin-top:var(--md-sys-space-12);display:grid;grid-template-columns:repeat(auto-fill,minmax(12rem,1fr));gap:var(--md-sys-space-8);max-height:18rem;overflow:auto">' + (L.length ? L.map(function (b) { var on = W.banco && W.banco[0] === b[0];
          return '<button type="button" data-of-banco="' + b[0] + '" aria-pressed="' + on + '" title="' + esc(b[1]) + '" style="display:flex;align-items:center;gap:var(--md-sys-space-8);text-align:left;padding:var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-small);cursor:pointer;background:' + (on ? 'var(--fundo-selecionado)' : 'var(--fundo-superficie)') + ';border:1px solid ' + (on ? 'var(--acao-primaria)' : 'var(--borda-sutil)') + '">' + avatar(b[1], false, 'var(--md-sys-space-32)') + '<span style="display:flex;flex-direction:column"><b>' + esc(b[1]) + '</b><span style="' + PEQ + '">Código ' + b[0] + '</span></span></button>'; }).join('') : '<p style="' + PEQ + '">Nenhum banco encontrado com esse nome.</p>') + '</div>' + erro;
      rod = '<button type="button" class="cr-b0" data-of-w="cancelar" style="margin-right:auto">Cancelar</button><button type="button" class="cr-b1" data-of-w="avancar">Avançar</button>'; }
    else if (tit) { var x = existente(), rd = function (v, r) { var sc = semCon(v); return '<label style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4);cursor:' + (sc ? 'not-allowed;opacity:var(--md-sys-state-disabled-content-opacity)' : 'pointer') + '"' + (sc ? ' title="' + esc(SEMCON[v]) + '"' : '') + '><input type="radio" name="of-tipo" value="' + v + '"' + (W.tipo === v && !sc ? ' checked' : '') + (sc ? ' disabled aria-describedby="of-semcon-' + v + '"' : '') + ' style="accent-color:var(--acao-primaria)">' + r + '</label>'; };
      if (semCon(W.tipo)) { W.tipo = ''; W.doc = ''; } /* CNB:355-361: a modalidade sem conector fica desabilitada, e a marcada que deixou de existir sai */
      c += '<p style="margin:0;font-weight:600">Quem é o titular da conta no ' + esc(semArt(bn)) + '?</p><p style="margin:var(--md-sys-space-4) 0 var(--md-sys-space-12);' + PEQ + '">O documento do titular segue preenchido para o Open Finance e evita duas conexões do mesmo titular no mesmo banco.</p>' +
        '<div style="display:flex;gap:var(--md-sys-space-24);flex-wrap:wrap"><fieldset style="border:0;margin:0;padding:0"><legend style="font-weight:600;margin-bottom:var(--md-sys-space-4)">Modalidade da conta *</legend><span style="display:flex;gap:var(--md-sys-space-16)">' + rd('PJ', 'Pessoa Jurídica') + rd('PF', 'Pessoa Física') + '</span>' + ['PJ', 'PF'].filter(semCon).map(function (v) { return '<span id="of-semcon-' + v + '" style="display:block;margin-top:var(--md-sys-space-4);' + PEQ + '">' + esc(SEMCON[v]) + '</span>'; }).join('') + '</fieldset>' +
        (W.tipo ? '<label style="display:flex;flex-direction:column;gap:var(--md-sys-space-4)"><span style="font-weight:600">' + rotDoc() + ' do titular *</span><input type="text" id="of-doc" autocomplete="off" inputmode="' + (W.tipo === 'PF' ? 'numeric' : 'text') + '" value="' + esc(W.doc) + '" placeholder="' + (W.tipo === 'PF' ? '000.000.000-00' : '00.000.000/0000-00') + '" style="height:var(--altura-32);padding:0 var(--md-sys-space-8);border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-small)"></label>' : '') + '</div>' +
        (x ? '<p role="status" data-of-existente="" style="margin:var(--md-sys-space-12) 0 0;padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-sutil)">Já existe uma conexão com o ' + esc(semArt(bn)) + ' para este ' + rotDoc() + '. As contas autorizadas nela já podem virar contas no Auvo, sem conectar de novo. <button type="button" class="det-link" data-of-ver="' + esc(x.id) + '">Ver conexão</button></p>' : '') + erro;
      rod = '<button type="button" class="cr-b0" data-of-w="cancelar" style="margin-right:auto">Cancelar</button><button type="button" class="cr-b0" data-of-w="voltar">Voltar</button><button type="button" class="cr-b1" data-of-w="continuar">Continuar</button>'; }
    else { c += W.etapa === 'banco' ? simulaHtml(bn, contasDoBanco(), false) : '<div role="status" style="text-align:center;padding:var(--md-sys-space-16) 0"><p style="margin:0;font-weight:600">' + esc(W.fim[0]) + '</p>' + (W.fim[1] ? '<p style="margin:var(--md-sys-space-8) 0 0;' + PEQ + '">' + esc(W.fim[1]) + '</p>' : '') + (W.fim[2] ? '<p style="margin:var(--md-sys-space-12) 0 0"><button type="button" class="cr-b0" data-of-w="reabrir">' + esc(W.fim[2]) + '</button></p>' : '') + '</div>';
      rod = '<button type="button" class="cr-b0" data-of-w="cancelar" style="margin-right:auto">Cancelar</button><button type="button" class="cr-b0" data-of-w="voltar">Voltar</button>'; }
    veu('Nova conexão' + (bn ? ' · ' + bn : ''), c, rod, true); }
  /* as contas que o banco compartilha na simulação: conta corrente, poupança e um cartão de crédito, que não aparece no Auvo (GOF:161-165) */
  function contasDoBanco() { return [{ tb: 'Corrente', ag: '1234-5', num: '23456-7', on: true }, { tb: 'Poupança', ag: '1234-5', num: '34567-8', on: true }, { tb: 'Cartão', num: 'final 4321', on: true }]; }
  /* «Simulação do banco (só no protótipo)»: no lugar da janela de autorização do banco, que abre sobre a tela (CNB:500-560) */
  function simulaHtml(bn, contas, conexao) { var ck = function (k, i) { var r = k.tb === 'Cartão' ? 'Cartão de crédito ' + k.num : (k.tb === 'Poupança' ? 'Poupança' : 'Conta corrente') + ' · agência ' + k.ag + ' · conta ' + k.num + (k.nova ? ' (aberta agora no banco)' : '');
      return '<label style="display:flex;align-items:center;gap:var(--md-sys-space-8);cursor:pointer"><input type="checkbox" data-of-sim-conta="' + i + '"' + (k.on ? ' checked' : '') + ' style="accent-color:var(--acao-primaria)">' + esc(r) + '</label>'; };
    return '<p style="margin:0 0 var(--md-sys-space-12);' + PEQ + '">' + (conexao ? 'A janela de autorização do banco abre sobre esta tela, já com o banco e o documento do titular. O login e a autorização são feitos no banco.' : 'O login e a autorização são feitos no banco. Ao concluir, a conexão aparece no Open Finance com as contas autorizadas.') + '</p>' +
      '<div data-of-sim-caixa="" style="border:1px dashed var(--borda-campo);border-radius:var(--md-sys-shape-corner-medium);padding:var(--md-sys-space-12);display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' +
      '<span style="' + PEQ + ';font-weight:600">Simulação do banco (só no protótipo)</span><span>O ' + esc(semArt(bn)) + ' pede a sua autorização para compartilhar com o Auvo:</span>' + contas.map(ck).join('') +
      '<label style="display:flex;align-items:center;gap:var(--md-sys-space-8);cursor:pointer;margin-top:var(--md-sys-space-4)"><input type="checkbox" data-of-sim-aprov="" style="accent-color:var(--acao-primaria)">Exigir a aprovação de outro responsável da empresa</label>' +
      '<span style="display:flex;gap:var(--md-sys-space-8);flex-wrap:wrap;margin-top:var(--md-sys-space-4)"><button type="button" class="cr-b1" data-of-sim="autorizar">Autorizar no banco</button><button type="button" class="cr-b0" data-of-sim="fechar">Fechar a janela do banco</button></span></div>'; }
  function simLe() { var v = $('.ds-dialogo-veu[data-of-veu]'); return { marcadas: [].map.call(v.querySelectorAll('[data-of-sim-conta]'), function (x) { return x.checked; }), aprov: !!v.querySelector('[data-of-sim-aprov]:checked') }; }
  function hoje() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function maisDias(n) { var d = new Date(); d.setDate(d.getDate() + n); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function wAvanca() { W.erro = '';
    if (W.passo === 'banco') { if (!W.banco) { W.erro = 'Escolha o banco para continuar.'; wDesenha(); return; } W.passo = 'autorizacao'; W.etapa = 'titular'; wDesenha(); return; }
    if (!W.tipo) W.erro = 'Escolha a modalidade da conta: pessoa jurídica ou pessoa física.'; else if (!docOk()) W.erro = 'Informe o ' + rotDoc() + ' completo do titular.'; else if (existente()) W.erro = 'Já existe uma conexão com o ' + semArt(W.banco[1]) + ' para este ' + rotDoc() + '. Use a conexão que já existe.';
    if (W.erro) { wDesenha(); var dd = $('#of-doc'); if (dd) { dd.focus(); dd.setSelectionRange(dd.value.length, dd.value.length); } return; }
    W.etapa = 'banco'; wDesenha(); }
  /* o fim da autorização na Nova conexão (CNB:626-738): sem conta corrente nem poupança, recusada; com a aprovação pendente, Aguardando aprovação; senão, Conectada */
  function wAutoriza() { var s = simLe(), cs = contasDoBanco().filter(function (k, i) { return s.marcadas[i] && k.tb !== 'Cartão'; }), bn = W.banco[1];
    if (!cs.length && !s.aprov) { W.etapa = 'fim'; W.fim = ['Nenhuma conta corrente ou poupança foi autorizada nesse banco.', '', 'Tentar de novo']; wDesenha(); return; }
    var c = { id: 'n' + (NSEQ++), banco: bn, codigo: W.banco[0], tipo: W.tipo, doc: docLimpo(W.doc), sit: s.aprov ? 'AguardandoAprovacao' : 'Conectada', em: hoje(), pedido: hoje(), encerra: maisDias(7),
      contas: s.aprov ? [] : cs.map(function (k, i) { return { id: 'kn' + NSEQ + '-' + i, tb: k.tb, ag: k.ag, num: k.num, auvo: '' }; }) };
    c.espera = s.aprov ? cs.map(function (k, i) { return { id: 'kn' + NSEQ + '-' + i, tb: k.tb, ag: k.ag, num: k.num, auvo: '' }; }) : null;
    CX.push(c); DESTAQUE = c.id; fechaVeu(); W = null;
    var tx = s.aprov ? 'O ' + semArt(bn) + ' exige que outro responsável da empresa aprove o compartilhamento no app do banco. A conexão fica como Aguardando aprovação.'
      : 'Conexão com o ' + semArt(bn) + ' concluída. Se a conta já existe no Auvo com arquivo OFX, use Migrar para manter o histórico. Se não existe, crie a conta no Auvo.';
    if ((A.E().tela || {}).id === 'open-finance') pagina(); else location.hash = '#open-finance'; aviso0(tx); }
  function wFecha() { W.etapa = 'fim'; W.fim = ['A autorização foi interrompida', 'Nada foi alterado no Auvo. A conexão pode continuar de onde parou.', 'Continuar conexão']; wDesenha(); }

  /* ---------- Reconectar e Atualizar contas autorizadas (CNB:918-1123) ---------- */
  var R = null;
  function daConexao(fin, id) { var c = cxDe(id); if (!c || !pode()) return; var vinc = c.contas.map(function (k) { return { tb: k.tb, ag: k.ag, num: k.num, on: true, k: k }; });
    if (fin === 'atualizar' || c.sit === 'Desconectada') vinc.push({ tb: 'Corrente', ag: c.contas[0] ? c.contas[0].ag : '1234-5', num: '45678-9', on: false, nova: true });
    R = { fin: fin, id: id, contas: vinc }; veu((fin === 'reconectar' ? 'Reconectar' : 'Atualizar contas autorizadas') + ' · ' + c.banco, simulaHtml(c.banco, vinc, true), '<button type="button" class="cr-b0" data-of-sim="fechar">Fechar</button>', true); }
  function rAutoriza() { var s = simLe(), c = cxDe(R.id), fin = R.fin, novas = []; if (!c) return; fechaVeu();
    if (s.aprov) { c.sit = 'AguardandoAprovacao'; c.pedido = hoje(); c.encerra = maisDias(7); R = null; redesenha(); aviso0('O banco pediu a aprovação de outro responsável da empresa no app do banco. A conexão fica como Aguardando aprovação.'); return; }
    var nm = [];
    R.contas.forEach(function (x, i) { var on = s.marcadas[i]; if (x.k) { if (on) x.k.fora = false; else if (x.k.auvo) nm.push(x.k); else c.contas.splice(c.contas.indexOf(x.k), 1); } else if (on) { var k = { id: 'kr' + (NSEQ++), tb: x.tb, ag: x.ag, num: x.num, auvo: '' }; c.contas.push(k); novas.push(k); } });
    c.sit = 'Conectada'; if (fin === 'reconectar') c.em = hoje(); Object.keys(OF).forEach(function (n) { if (OF[n].cx === c.id) { OF[n].estado = 'conectada'; OF[n].dias = 0; } }); R = null; redesenha();
    if (fin === 'reconectar') aviso0('Conexão restabelecida. O extrato volta a ser atualizado.');
    else if (!nm.length && novas.length) aviso0('Contas autorizadas atualizadas. As contas novas já aparecem na conexão.');
    else if (!nm.length) aviso0('A autorização foi atualizada. Conta aberta recentemente no banco pode levar até 7 dias para aparecer aqui.');
    if (nm.length) naoMarcadas(c, nm); }
  /* a conta vinculada que não foi marcada no banco só muda se o usuário continuar sem ela (CNB:1062-1115) */
  function naoMarcadas(c, ks) { var um = ks.length === 1, n = nomes(ks.map(function (k) { return k.auvo; }));
    A.dialogo({ titulo: um ? 'A conta ' + n + ' não foi marcada no banco' : 'As contas ' + n + ' não foram marcadas no banco',
      efeito: um ? 'Se continuar, ela fica Desconectada e deixa de receber o extrato até uma nova autorização com a conta marcada. Tudo o que já foi importado e conciliado permanece.'
        : 'Se continuar, elas ficam Desconectadas e deixam de receber o extrato até uma nova autorização com as contas marcadas. Tudo o que já foi importado e conciliado permanece.',
      rotulo: um ? 'Continuar sem a conta' : 'Continuar sem as contas', atalho: { rotulo: 'Refazer a autorização', go: function () { daConexao('atualizar', c.id); } },
      acao: function () { ks.forEach(function (k) { k.fora = true; }); redesenha(); aviso0(um ? 'A conta ' + n + ' ficou Desconectada. O extrato volta quando a autorização for refeita com a conta marcada.' : 'As contas ' + n + ' ficaram Desconectadas. O extrato volta quando a autorização for refeita com as contas marcadas.'); } }); }
  /* Encerrar conexão (GOF:459-519): o texto diz as contas vinculadas; o foco começa no botão que não encerra */
  function encerrar(id) { var c = cxDe(id); if (!c) return; var v = c.contas.filter(function (k) { return k.auvo; }).map(function (k) { return k.auvo; });
    A.dialogo({ titulo: 'Encerrar a conexão com o ' + semArt(c.banco) + '?', risco: true, rotulo: 'Encerrar conexão',
      efeito: !v.length ? 'A autorização é encerrada no banco. Tudo o que já foi importado e conciliado permanece. Para voltar a receber o extrato, é preciso reconectar e autorizar de novo no banco.'
        : (v.length === 1 ? 'A autorização é encerrada no banco. A conta ' + v[0] + ' fica Desconectada e deixa de receber o extrato.' : 'A autorização é encerrada no banco. As contas ' + nomes(v) + ' ficam Desconectadas e deixam de receber o extrato.') +
          ' Tudo o que já foi importado e conciliado permanece, e os vínculos com as contas do Auvo são mantidos. Para voltar a receber o extrato, é preciso reconectar e autorizar de novo no banco.',
      acao: function () { c.sit = 'Desconectada'; Object.keys(OF).forEach(function (n) { if (OF[n].cx === c.id) { OF[n].desde = hoje(); OF[n].desdeC = hoje() + '/' + new Date().getFullYear(); } }); redesenha(); aviso0('Conexão com o ' + semArt(c.banco) + ' encerrada.'); } }); }
  /* Já aprovou? Atualizar (GOF:521-564; EE:237-258): a simulação responde que o banco aprovou */
  function aprovou(c) { if (!c) return; c.sit = 'Conectada'; c.em = hoje(); if (c.espera) { c.contas = c.contas.concat(c.espera); c.espera = null; } DESTAQUE = c.id; redesenha(); aviso0('Aprovação registrada no banco. As contas autorizadas já podem ser criadas no Auvo.'); }

  /* ---------- cliques ---------- */
  window.addEventListener('input', function (e) { var t = e.target; if (!W) return;
    if (t.id === 'of-busca') { W.busca = t.value; var p = t.selectionStart; wDesenha(); var b = $('#of-busca'); if (b) { b.focus(); b.setSelectionRange(p, p); } }
    else if (t.id === 'of-doc') { W.doc = docMask(t.value, W.tipo); W.erro = ''; var tem = !!$('[data-of-existente]'); t.value = W.doc; if (!!existente() !== tem) { wDesenha(); var d = $('#of-doc'); if (d) { d.focus(); d.setSelectionRange(d.value.length, d.value.length); } } } }, true);
  window.addEventListener('change', function (e) { var t = e.target; if (W && t.name === 'of-tipo') { W.tipo = t.value; W.doc = ''; W.erro = ''; wDesenha(); var d = $('#of-doc'); if (d) d.focus(); } }, true);
  window.addEventListener('click', function (e) { var t = e.target, b;
    if (!t.closest) return;
    if ((b = t.closest('[data-of-acao]'))) { e.stopImmediatePropagation(); e.preventDefault(); var n = b.getAttribute('data-of-conta'), o = OF[n], c = cxDaConta(n); if (!o) return;
      var k = b.getAttribute('data-of-acao'); if (k === 'aguardando') { if (c) aprovou(c); else { o.estado = 'conectada'; aviso0('Aprovação registrada no banco. As contas autorizadas já podem ser criadas no Auvo.'); redesenha(); } }
      else if (c) daConexao(k === 'nao-marcada' ? 'atualizar' : 'reconectar', c.id); else { try { sessionStorage.setItem('of-de', (A.E().tela || {}).id || ''); } catch (er) { } location.hash = '#open-finance'; } return; } /* sem a conexão achada, a ação leva à página Open Finance, onde as ações da conexão estão */
    if (t.closest('[data-of-nova]')) { e.preventDefault(); nova(); return; }
    if (t.closest('[data-of-volta]')) { e.preventDefault(); location.hash = '#' + (sessionStorage.getItem('of-de') || 'cadastro-contas-bancarias'); return; }
    if ((b = t.closest('[data-of-cx-menu]'))) { e.preventDefault(); var mn = b.parentNode.querySelector('[data-of-cx-itens]'), ab = mn.hidden; [].forEach.call(document.querySelectorAll('[data-of-cx-itens]'), function (x) { x.hidden = true; x.parentNode.firstChild.setAttribute('aria-expanded', 'false'); });
      mn.hidden = !ab; b.setAttribute('aria-expanded', String(ab)); if (ab) mn.querySelector('button').focus(); return; }
    if (!t.closest('[data-of-cx-itens]')) [].forEach.call(document.querySelectorAll('[data-of-cx-itens]'), function (x) { if (!x.hidden) { x.hidden = true; x.parentNode.firstChild.setAttribute('aria-expanded', 'false'); } });
    if ((b = t.closest('[data-of-cx-acao]'))) { e.preventDefault(); var id = b.closest('[data-of-cx]').getAttribute('data-of-cx'), a = b.getAttribute('data-of-cx-acao');
      if (a === 'encerrar') encerrar(id); else if (a === 'aprovacao') aprovou(cxDe(id)); else daConexao(a, id); return; }
    if ((b = t.closest('[data-of-abre-conta]'))) { e.preventDefault(); var nm = b.getAttribute('data-of-abre-conta'), x = M.cbx && M.cbx(), i = x ? x.cs.map(function (k) { return k.nome || k.t; }).indexOf(nm) : -1; if (i >= 0) x.abre(i); else location.hash = '#conciliacao'; return; }
    if ((b = t.closest('[data-of-criar]'))) { e.preventDefault(); if (M.ofCria) M.ofCria(b.closest('[data-of-cx]').getAttribute('data-of-cx'), b.getAttribute('data-of-criar')); return; }
    var v = t.closest('.ds-dialogo-veu[data-of-veu]'); if (!v) return;
    if ((b = t.closest('[data-of-banco]'))) { var bc = BANCOS.filter(function (x) { return x[0] === b.getAttribute('data-of-banco'); })[0]; if (!W.banco || W.banco[0] !== bc[0]) { W.tipo = ''; W.doc = ''; } W.banco = bc; W.erro = ''; wDesenha(); var f = $('[data-of-banco="' + bc[0] + '"]'); if (f) f.focus(); if (e.detail === 2) wAvanca(); return; }
    if ((b = t.closest('[data-of-ver]'))) { DESTAQUE = b.getAttribute('data-of-ver'); fechaVeu(); W = null; if ((A.E().tela || {}).id === 'open-finance') pagina(); else location.hash = '#open-finance'; return; }
    if ((b = t.closest('[data-of-w]'))) { var w = b.getAttribute('data-of-w');
      if (w === 'cancelar') { fechaVeu(); W = null; } else if (w === 'avancar' || w === 'continuar') wAvanca();
      else if (w === 'voltar') { if (W.passo === 'autorizacao' && W.etapa !== 'titular') W.etapa = 'titular'; else W.passo = 'banco'; W.erro = ''; wDesenha(); }
      else if (w === 'reabrir') { W.etapa = 'banco'; wDesenha(); } return; }
    if ((b = t.closest('[data-of-sim]'))) { var s = b.getAttribute('data-of-sim');
      if (R) { if (s === 'autorizar') rAutoriza(); else { var f0 = R.fin; R = null; fechaVeu(); aviso0(f0 === 'reconectar' ? 'A reconexão não foi concluída. Nada foi alterado na conta.' : 'A atualização das contas autorizadas não foi concluída. Nada foi alterado.'); } }
      else if (W) { if (s === 'autorizar') wAutoriza(); else wFecha(); } return; }
    if (t === v) { fechaVeu(); W = null; R = null; } }, true);
  window.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if ($('.ds-dialogo-veu[data-of-veu]')) { e.stopImmediatePropagation(); fechaVeu(); if (R) aviso0(R.fin === 'reconectar' ? 'A reconexão não foi concluída. Nada foi alterado na conta.' : 'A atualização das contas autorizadas não foi concluída. Nada foi alterado.'); W = null; R = null; return; }
    var mn = [].filter.call(document.querySelectorAll('[data-of-cx-itens]'), function (x) { return !x.hidden; })[0]; if (mn) { mn.hidden = true; mn.parentNode.firstChild.setAttribute('aria-expanded', 'false'); mn.parentNode.firstChild.focus(); } }, true);

  /* ----- US-12 (AT-7108): a conta nova nasce de uma conta conectada (ModalContaBancaria.cshtml:112-147; CCO = cadastroContaOpenFinance.js; o formulário é o do bancos.js) -----
     «Origem do extrato»: Open Finance (Recomendado) ou Arquivo OFX, com as ajudas de CCO:182-195; a origem vem em Open Finance quando há conta disponível (CCO:631-640).
     «Conta conectada *», no rótulo de CCO:267-270, e «Trazer lançamentos a partir de *»: 90 dias atrás, de 12 meses atrás até hoje (CCO:441-449, :391-394, :477-481).
     Escolhida a conta, instituição, tipo no banco e modalidade vêm dela e travam (CCO:508-526). Sem saldo inicial nem data (CCO:225-229): o saldo é o do banco no dia escolhido.
     Sem conta disponível, o aviso e «Abrir Open Finance» (CCO:552-556). O «+ Criar conta no Auvo» da página abre o cadastro com a conta já escolhida (CCO:814-820).
     Ao salvar, a conta liga à conexão, e o aviso é o do servidor (OpenFinanceController.cs:631-643). SIMULAÇÃO: as contas disponíveis são as das conexões deste exemplo */
  var PRE = null;
  function dispo() { var r = []; if (!pode()) return r; CX.forEach(function (c) { if (podeCriar(c)) c.contas.forEach(function (k) { if (!k.auvo && !porOutra(c, k)) r.push({ ch: c.id + '|' + k.id, cx: c.id, k: k.id, banco: c.banco, codigo: c.codigo, tb: k.tb, ag: k.ag, num: k.num, pf: c.tipo === 'PF', doc: docFmt(c.doc) }); }); }); return r; }
  function isoD(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function brD(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  var FORM = {
    lista: dispo,
    pre: function () { var p = PRE; PRE = null; return p; },
    rotulo: function (d) { return d.banco + ' · ' + (d.tb === 'Poupança' ? 'Poupança' : 'Conta corrente') + ' · Agência ' + d.ag + ' · Conta ' + d.num + ' · ' + (d.pf ? 'CPF ' : 'CNPJ ') + d.doc; },
    corte: function () { var h = new Date(); h = new Date(h.getFullYear(), h.getMonth(), h.getDate()); var i = new Date(h.getTime()), mn = new Date(h.getTime()); i.setDate(i.getDate() - 90); mn.setMonth(mn.getMonth() - 12); return { def: isoD(i), min: isoD(mn), max: isoD(h) }; },
    ajOf: 'O extrato chega sozinho pelo Open Finance, várias vezes ao dia. Escolha a conta conectada que vira esta conta no Auvo.',
    ajOfx: 'O extrato entra pela importação de arquivo OFX na página da conta.',
    ajCorte: function (c) { return 'O Open Finance traz no máximo os últimos 12 meses: escolha um dia de ' + brD(c.min) + ' até hoje. Os lançamentos do banco entram a partir deste dia, e o saldo inicial é o saldo do banco nesse dia.'; },
    foraCorte: function (c) { return 'Escolha um dia de ' + brD(c.min) + ' até hoje: o Open Finance traz no máximo os últimos 12 meses.'; },
    trava: function (d) { return 'Instituição financeira, tipo da conta no banco e modalidade vêm do banco pelo Open Finance e não podem ser alterados. Agência ' + d.ag + ' · Conta ' + d.num + '.'; },
    sem: 'Nenhuma conta conectada está disponível. Conecte o banco em Open Finance e volte aqui.',
    salvo: function (d, nome) { M.of.liga(d.cx, d.k, nome); DESTAQUE = d.cx; return 'Conta conectada ao ' + semArt(d.banco) + '. A primeira carga do extrato está em andamento.'; }
  };
  /* ----- OF-3a, US-13 (AT-7109): Migrar para Open Finance e Voltar para arquivo OFX -----
     Quem pode migrar: as contas elegíveis vêm do serviço (EE:262-293, /OpenFinance/ObterContasElegiveisMigracao; roda no serviço Auvo.OpenFinance, fora dos repositórios lidos).
     Aqui: conta ATIVA do tipo Conta, de arquivo OFX e sem conta conectada (MigracaoOpenFinanceDTO.cs:15), para quem pode gerenciar Open Finance. A conta que recebe o AuvoPay
     ou o PJBank também migra (Translate.resx:27620-27621, openFinanceSemConexaoAjuda; no protótipo, a conta marcada AuvoPay; ?exemplo=of-recebedora marca a do Banco do Brasil).
     O ponto de corte (CCO:383-410; MigracaoOpenFinanceDTO.cs:29-44, UltimaLinhaOfx, DozeMesesRecebedora, SaldoInicial, NoventaDias, NaoPodeMigrar): o dia seguinte à linha de OFX
     mais recente da conta, fixo; a linha com mais de 12 meses não migra, e a janela «Esta conta não pode migrar para o Open Finance» abre no lugar (CNB:759-793;
     ModalContaSemConexao.cshtml), fora a recebedora, que migra com o corte fixo em 12 meses atrás (corteDozeMeses); sem OFX, a data do saldo inicial (no mínimo 12 meses atrás)
     ou, sem ela, 90 dias atrás, editável (corteSemOfx).
     A conta conectada: só as disponíveis do mesmo banco da conta; sem instituição, de todos (US-13). Ao salvar, o aviso da conta conectada (ContasBancariasController.cs:439).
     A volta (CCO:182-185, :665-704; ContasBancariasController.cs:441-490): a confirmação com a palavra digitada e «A conta voltou para arquivo OFX.» */
  var MIGP = false;
  function isoMais(iso, n) { var p = iso.split('-'), d = new Date(+p[0], p[1] - 1, +p[2] + n); return isoD(d); }
  function ultimaOfx(n) { if (ex('of-ofx-antigo') || ex('of-recebedora')) return '2025-10-31'; var cs = ((A.D() || {}).financeiro || {}).conciliacao, c = cs && (cs.contas || []).filter(function (x) { return (x.nome || x.t) === n; })[0], ds = [];
    if (!c) return ''; (c.secoes || []).forEach(function (x) { (x.linhas || []).forEach(function (l) { ds.push(l.data); }); }); (c.conciliados || []).forEach(function (l) { ds.push(l.data); });
    ds = ds.filter(function (x) { return /^\d{2}\/\d{2}$/.test(x || ''); }).map(function (x) { return '2026-' + x.slice(3) + '-' + x.slice(0, 2); }).sort(); return ds.length ? ds[ds.length - 1] : ''; }
  function recebedora(n) { var x = M.cbx && M.cbx(); if (!x) return false;
    if (ex('of-recebedora') && !RECM) { RECM = true; Object.keys(x.CB).forEach(function (k) { if (x.CB[k].tag === 'AuvoPay') x.CB[k].tag = ''; }); (x.CB['Banco do Brasil · 12345-6'] = x.CB['Banco do Brasil · 12345-6'] || {}).tag = 'AuvoPay'; }
    return !!(x.CB[n] && x.CB[n].tag === 'AuvoPay'); }
  var RECM = false;
  function migCorte(n, dSaldo) { var u = ultimaOfx(n), c0 = FORM.corte();
    if (u && u < c0.min) return recebedora(n) ? { def: c0.min, min: c0.min, max: c0.min, fixo: true, ult: u, tx: 'Limite de 12 meses do Open Finance. O período entre o último arquivo OFX (' + brD(u) + ') e esta data fica sem extrato, e arquivos OFX desse período continuam aceitos. Tudo o que já foi importado e conciliado permanece.' } : { nao: true, ult: u };
    if (u) { var d = isoMais(u, 1); return { def: d, min: d, max: d, fixo: true, ult: u, tx: 'Dia seguinte ao último lançamento importado por arquivo OFX (' + brD(u) + '). Tudo o que já foi importado e conciliado permanece, e arquivos OFX continuam aceitos para períodos anteriores a este dia. O último dia do arquivo é completado com os lançamentos que entraram no banco depois da exportação, quando eles podem ser identificados com certeza.' }; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(dSaldo || '')) c0.def = dSaldo < c0.min ? c0.min : dSaldo > c0.max ? c0.max : dSaldo;
    c0.tx = 'Sem arquivo OFX importado, a data vem do saldo inicial da conta, ou de 90 dias atrás, e pode ser alterada para um dia de ' + brD(c0.min) + ' até hoje, limite de 12 meses do Open Finance.'; return c0; }
  function cxContaVoltaOutras(n) { var c = cxDaConta(n); return c ? c.contas.filter(function (k) { return k.auvo && k.auvo !== n; }).map(function (k) { return k.auvo; }) : []; }
  function volta(n) { var c = cxDaConta(n); if (!c) { delete OF[n]; return; } var u = !cxContaVoltaOutras(n).length; c.contas.forEach(function (k) { if (k.auvo === n) { k.auvo = ''; k.fora = false; } }); delete OF[n];
    if (u) c.sit = 'Desconectada'; sinc(); } /* sem outra conta do Auvo, a conexão é encerrada no banco, como em Encerrar conexão (US-13; US-15) */
  /* a confirmação com a palavra digitada (OFC:170-207, «Digite confirmar para completar a ação»); no 2.0, o botão só libera com a palavra (regras-gerais.feature, «Confirmação com a palavra digitada») */
  function confirmaVolta(n, ok) { var v0 = $('.ds-dialogo-veu[data-of-vtofx]'); if (v0) v0.remove(); var outras = cxContaVoltaOutras(n).length > 0;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of-vtofx=""><section class="ds-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="of-vt-tt" aria-describedby="of-vt-tx">' +
      '<h2 class="ds-dialogo-tt" id="of-vt-tt">Voltar para arquivo OFX?</h2><div id="of-vt-tx"><p class="ds-dialogo-tx">A conta <b>' + esc(n) + '</b> sai do Open Finance e volta ao estado em que estava antes da migração.</p>' +
      '<p class="ds-dialogo-tx">' + (outras ? 'A conexão continua ativa para as outras contas.' : 'A autorização é encerrada no banco. Para voltar ao Open Finance depois, será preciso autorizar de novo no banco.') +
      ' Os lançamentos trazidos pelo Open Finance e as conciliações feitas com eles são desfeitos: registros criados nessas conciliações são <b>removidos permanentemente</b> e os que já existiam voltam a ficar pendentes. O ajuste do saldo inicial é desfeito e a importação de arquivo OFX volta a valer para qualquer período, inclusive depois do ponto de corte. <b>Esta ação não pode ser desfeita.</b></p></div>' +
      '<div class="cr-c" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4)"><label for="of-vt-pal">Digite <b>confirmar</b> para completar a ação</label><input id="of-vt-pal" autocomplete="off" placeholder="confirmar"></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-of-vt-volta="">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-of-vt-ok="" aria-disabled="true">Voltar para OFX</button></footer></section></div>');
    var vv = $('.ds-dialogo-veu[data-of-vtofx]'), fecha = function () { vv.remove(); document.removeEventListener('keydown', esq, true); }, esq = function (e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); } };
    document.addEventListener('keydown', esq, true); vv._n = n;
    vv.addEventListener('input', function () { vv.querySelector('[data-of-vt-ok]').setAttribute('aria-disabled', String($('#of-vt-pal').value.trim() !== 'confirmar')); });
    vv.addEventListener('click', function (e) { var g = e.target; e.stopPropagation(); if (g.closest('[data-of-vt-ok]')) { if (g.closest('[data-of-vt-ok]').getAttribute('aria-disabled') === 'true') { $('#of-vt-pal').focus(); return; } fecha(); ok(); }
      else if (g.closest('[data-of-vt-volta]') || !g.closest('.ds-dialogo')) fecha(); });
    $('#of-vt-pal').focus(); }
  /* a janela da conta que não pode migrar (ModalContaSemConexao.cshtml; Translate.resx, openFinanceSemConexao*): Fechar e Abrir Open Finance */
  function semMigrar(n, u) { var v0 = $('.ds-dialogo-veu[data-of-semmig]'); if (v0) v0.remove();
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-of-semmig=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="of-sm-tt">' +
      '<h2 class="ds-dialogo-tt" id="of-sm-tt">Esta conta não pode migrar para o Open Finance</h2><p class="ds-dialogo-tx"><b>Extrato anterior a 12 meses</b></p>' +
      '<p class="ds-dialogo-tx">O último extrato da conta <b>' + esc(n) + '</b> termina em <b>' + esc(brD(u)) + '</b>, há mais de 12 meses. O banco só disponibiliza os últimos 12 meses pelo Open Finance: ficaria um período sem extrato e os saldos não fechariam.</p>' +
      '<p class="ds-dialogo-tx"><b>O caminho recomendado</b></p><ol class="ds-dialogo-tx"><li>Conectar o banco na página Open Finance.</li><li>Criar uma conta nova no Auvo a partir da conta conectada.</li><li>Inativar esta conta: os lançamentos em aberto e as formas de pagamento passam para a nova; os recebimentos já registrados ficam aqui.</li></ol>' +
      '<p class="ds-dialogo-tx" style="color:var(--texto-secundario)">Contas que recebem o AuvoPay ou o PJBank podem migrar para o Open Finance mesmo assim, com o ponto de corte em 12 meses e aviso do período sem extrato.</p>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-of-sm-fecha="">Fechar</button><button type="button" class="cr-b1" data-of-sm-abre="">Abrir Open Finance</button></footer></section></div>');
    var vv = $('.ds-dialogo-veu[data-of-semmig]'), fecha = function () { vv.remove(); document.removeEventListener('keydown', esq, true); }, esq = function (e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); fecha(); } };
    document.addEventListener('keydown', esq, true);
    vv.addEventListener('click', function (e) { var g = e.target; if (g.closest('[data-of-sm-abre]')) { fecha(); try { sessionStorage.setItem('of-de', (A.E().tela || {}).id || 'conciliacao'); } catch (x) {} location.hash = '#open-finance'; }
      else if (g.closest('[data-of-sm-fecha]') || !g.closest('.ds-dialogo')) fecha(); });
    vv.querySelector('[data-of-sm-fecha]').focus(); }
  FORM.podeMigrar = function (n) { var x = M.cbx && M.cbx(), t = x && x.CB[n] && x.CB[n].tipo; return pode() && !!n && !OF[n] && t !== 'Caixa' && !/^Caixa/.test(n) && ativaA(n); };
  FORM.migrar = function (n, abre) { var c = migCorte(n); if (c.nao) { semMigrar(n, c.ult); return; } MIGP = true; abre(); };
  FORM.mig = function (n, inst, dSaldo) { var b = String(inst || ''), L = dispo().filter(function (d) { return !b || b.indexOf(d.codigo + ' ') === 0 || b.indexOf(d.banco) >= 0; }), nb = b.replace(/^\d+\s*-?\s*/, '');
    return { lista: L, c: migCorte(n, dSaldo), pedido: (function () { var p = MIGP; MIGP = false; return p; })(),
      sem: nb ? 'Nenhuma conta conectada ' + (/^banco(\s|$)/i.test(nb) ? 'do ' + nb : 'do banco ' + nb) + ' está disponível. Conecte o banco em Open Finance e volte aqui.' : FORM.sem }; };
  FORM.ajMig = 'A conta passa a receber o extrato pelo Open Finance. Escolha a conta conectada que corresponde a ela.';
  FORM.avisoMig = 'Para migrar, escolha a conta conectada que corresponde a esta conta.';
  FORM.escolhaMig = 'Escolha a conta conectada que corresponde a esta conta.';
  FORM.ajVolta = 'Ao salvar, a conta volta ao estado de antes da migração para o Open Finance: os lançamentos trazidos pelo Open Finance e as conciliações feitas com eles são desfeitos, o ajuste do saldo inicial é desfeito e a importação de arquivo OFX volta a valer para qualquer período.';
  FORM.migrado = function (d, n, corte) { var tx = FORM.salvo(d, n); if (OF[n]) { OF[n].entrada = 'Migrada'; OF[n].corte = corte; } return tx; };
  FORM.entrada = function (n) { return OF[n] ? OF[n].entrada || 'Criada' : ''; };
  FORM.confirmaVolta = confirmaVolta;
  FORM.volta = function (n) { volta(n); return 'A conta voltou para arquivo OFX.'; };
  /* ----- US-15 (AT-7111, AT-9622): inativar, excluir e reativar a conta do Auvo com Open Finance -----
     O texto: listaContasOpenFinance.js:266-305 (o parágrafo do «Atenção!» de inativar e o aviso do excluir). Quem decide: ContasBancariasController.cs:145-160 e :535-577 (a conexão da conta,
     as outras contas ATIVAS dela e a situação; conexão desconectada não avisa no excluir). O efeito vem do serviço (ConferirUso, ContasBancariasController.cs:493-509; roda no serviço
     Auvo.OpenFinance, fora dos repositórios lidos): a excluída solta a conta do banco, que volta a «Ainda não criada»; a conexão sem conta ativa é encerrada no banco; a inativada mantém o
     vínculo, e a reativada volta a receber o extrato se a conexão está viva ou fica Desconectada, com Reconectar, se ela foi encerrada (US-15, cenários 09 e 10) */
  var F1 = 'A conta deixa de receber o extrato pelo Open Finance. Tudo o que já foi importado e conciliado permanece.', UNI = 'Esta é a única conta desta conexão, e a autorização é encerrada no banco. Para voltar a receber o extrato, será preciso autorizar de novo no banco.';
  function ativaA(n) { return M.cbAtiva ? M.cbAtiva(n) : true; }
  function outrasDe(c, n) { return c.contas.filter(function (k) { return k.auvo && k.auvo !== n && ativaA(k.auvo); }).map(function (k) { return k.auvo; }); }
  function inativaTx(n) { var c = OF[n] && cxDaConta(n); if (!c) return ''; var o = outrasDe(c, n);
    return o.length ? F1 + ' ' + (o.length === 1 ? 'A conta ' + o[0] + ' continua recebendo o extrato normalmente.' : 'As contas ' + nomes(o) + ' continuam recebendo o extrato normalmente.') : c.sit !== 'Desconectada' ? F1 + ' ' + UNI : F1; }
  function excluiAv(n) { var c = OF[n] && cxDaConta(n); if (!c || c.sit === 'Desconectada') return ''; var u = !outrasDe(c, n).length;
    return '<p class="ds-dialogo-tx" data-of-excl="" role="note" style="padding:var(--md-sys-space-8) var(--md-sys-space-12);border-radius:var(--md-sys-shape-corner-small);' + (u ? TOM.laranja : 'background:var(--fundo-sutil)') + '">' + esc(u ? UNI : 'A conta deixa de receber o extrato pelo Open Finance. As outras contas da conexão continuam recebendo normalmente.') + '</p>'; }
  function saiu(n, modo) { var c = cxDaConta(n); if (!c) { if (modo === 'excluir') delete OF[n]; return; } var u = !outrasDe(c, n).length;
    if (modo === 'excluir') { c.contas.forEach(function (k) { if (k.auvo === n) { k.auvo = ''; k.fora = false; } }); delete OF[n]; }
    if (u && c.sit !== 'Desconectada') { c.sit = 'Desconectada'; Object.keys(OF).forEach(function (q) { if (OF[q].cx === c.id) { OF[q].desde = hoje(); OF[q].desdeC = hoje() + '/' + new Date().getFullYear(); } }); }
    sinc(); }
  /* a conta renomeada no cadastro leva o vínculo junto (o estado e a conta conectada são da conta, não do nome) */
  function renomeia(de, para) { if (!OF[de] || de === para) return; OF[para] = OF[de]; delete OF[de]; CX.forEach(function (c) { c.contas.forEach(function (k) { if (k.auvo === de) k.auvo = para; }); }); }
  /* «+ Criar conta no Auvo» (GOF:213-219): o cadastro da conta nova, com a conta conectada já escolhida */
  M.ofCria = function (cxId, kId) { PRE = cxId + '|' + kId; M.sob('banc', 'bancos'); M.capAbre('tela|cadastro-contas-bancarias|+ Nova conta bancária'); };
  M.of = { pinta: function () { if ((A.E().tela || {}).id === 'open-finance') pagina(); else if (M.banc) M.banc.pinta(); }, pagina: pagina, nova: nova, descreve: descreve, origem: origem, avatar: avatar, noBanco: noBanco, aviso: aviso, pilula: pilula, sub: sub, pode: pode, travado: travado, form: FORM,
    conectada: function (n) { return !!OF[n]; }, inativaTx: inativaTx, excluiAv: excluiAv, saiu: saiu, voltou: function () { sinc(); }, renomeia: renomeia, conexoes: function () { return CX; }, liga: function (cxId, kId, nome) { var c = cxDe(cxId), k = c && c.contas.filter(function (y) { return y.id === kId; })[0]; if (!k) return; k.auvo = nome;
      OF[nome] = { estado: 'conectada', banco: c.banco, ag: k.ag, cc: k.num, saldoBanco: null, hora: '', rev: false, desde: hoje(), encerra: '', encerraC: '', desdeC: '', cx: c.id }; sinc(); } };
  M.of.pinta();
})();
