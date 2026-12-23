/* ===== cobranca-recorrente-3 (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026). A nota fiscal da cobrança recorrente e o cadastro (eram os módulos 08w e 08x do motor),
   carregados depois de cobranca-recorrente-2.js. O último dos três: liga o conjunto (MOTOR_EXT.crec) e solta o pedido que esperou. A descrição está em cobranca-recorrente-1.js.
   Nos comentários, 08s a 08x são os módulos de antes, que viraram seções: 08s (financeiro-cobranca-recorrente) e 08t (-pagina) em cobranca-recorrente-1.js;
   08u (-janelas) e 08v (-parcela) em cobranca-recorrente-2.js; 08w (-nota) e 08x (-cadastro) em cobranca-recorrente-3.js. */
(function () { 'use strict'; var XM = window.MOTOR_EXT, RCX = XM && XM.crecApi; if (!RCX || XM.crec3) return;
  var NS = XM.crecNS; if (!NS) return;
  function crecEv(i, f) { NS.ev[i] = f; } /* o ouvinte fica registrado no motor, na ordem de antes; daqui vai só a função */
  var MA = RCX.api();
  var $ = MA.$, AJ = MA.AJ, CR = MA.CR, D = MA.D, E = MA.E, LI = MA.LI, abreTela = MA.abreTela, acbDias = MA.acbDias, acbLigada = MA.acbLigada, acxAviso = MA.acxAviso, anxQuem = MA.anxQuem,
    conteudo = MA.conteudo, crAbre = MA.crAbre, crAtualiza = MA.crAtualiza, crAuto = MA.crAuto, crDesenha = MA.crDesenha, crFalta = MA.crFalta, crFecha = MA.crFecha, crPoe = MA.crPoe, crT = MA.crT,
    crTodos = MA.crTodos, esc = MA.esc, finBRL = MA.finBRL, fvCentros = MA.fvCentros, fvCli = MA.fvCli, pega = MA.pega, perHoje = MA.perHoje, stCss = MA.stCss, stDialogo = MA.stDialogo;
  /* o que vem dos arquivos de antes (cobranca-recorrente-1 e -2.js) */
  var CRJ = NS.CRJ, CRP = NS.CRP, CRP_OBJ = NS.CRP_OBJ, crjAno = NS.crjAno, crjCal = NS.crjCal, crjDepois = NS.crjDepois, crjHoje = NS.crjHoje, crjJunta = NS.crjJunta, crjMais = NS.crjMais,
    crjMat = NS.crjMat, crjSync = NS.crjSync, crjTira = NS.crjTira, crjVisual = NS.crjVisual, crpAtiv = NS.crpAtiv, crpAtivUl = NS.crpAtivUl, crpBr = NS.crpBr, crpDiasDoc = NS.crpDiasDoc,
    crpDoc = NS.crpDoc, crpIso = NS.crpIso, crpMes = NS.crpMes, crpPag = NS.crpPag, crpRec = NS.crpRec, crpSoma = NS.crpSoma, crpTab = NS.crpTab, crpTudo = NS.crpTudo;
  /* ===== financeiro-cobranca-recorrente-nota ===== (PM do Financeiro, 09/12/2026; D-96, entrega 3c; regra em detalhe-contrato.feature, comentário «D-96, entrega 3c»)
     «Adicionar nota fiscal de serviço» na aba Notas fiscais da cobrança recorrente, como a produção (NotaFiscal.cshtml:31-61; ModalNotaFiscalServico.cshtml;
     contratoNotaFiscalServico.js; ContratosController.ParcelasParaNotaFiscal; janela 13 de financeiro/conferencia-tela/d96-janelas-producao.md):
     - abre a Nova nota de serviço do protótipo (12-criar.js e 13b-criar-nota-servico.js) com o tomador, os serviços, o município e a observação da cobrança
       recorrente, e o e-mail é o primeiro dos destinatários da cobrança;
     - no alto, o grupo «Cobrança recorrente» com a Parcela: «Parcela n/t · vence … · R$ …» (contratoNotaFiscalServico.js:99, sem a nota), e por último «Sem parcela (nota avulsa)»;
       começa na primeira parcela sem nota ativa (a cancelada não conta); a parcela que já tem nota pede confirmação («Emitir outra nota para a parcela n/t?»)
       e avisa, abaixo do campo, que a nota anterior continua;
     - serviço sem CNAE: a faixa da produção no alto («A NFS-e não é emitida enquanto houver serviço removido ou sem CNAE.»);
     - ao salvar, a nota entra na lista da aba: «Envio pendente» (Criar nota de serviço) ou «Em transmissão» (Criar e transmitir), com a parcela, ou «Sem parcela».
     Estado em memória, como o resto do protótipo; exemplos fictícios. */
  var CRW = { hook: false };
  function crwAtivas(N, n) { return N.filter(function (x) { return x.p === n && x.st !== 'Cancelada'; }); }
  function crwRot(L, n) { return n + '/' + L.length; }
  function crwAuto(r) { var m = (r.cad.nf || {}).modo; return m === 'apos' || m === 'dia'; }
  /* o endereço de cobrança vem em uma linha («Rua …, 120 · Bairro · Cidade/UF»). D-159 (22/12, B6): ou como o cliente o traz agora (cliEndCob, 12m): «Rua …, 120, Bairro, Cidade - UF, CEP, complemento» */
  function crwEnd(s, cli) { var K = (pega(D, 'comercial.clientes') || []).filter(function (x) { return (x.nome || x.titulo) === cli; })[0], t = (K && K.cobranca && K.cobranca.partes) || [];
    if (t.some(Boolean) && XM.cliEndCob(cli) === crT(s)) return { 'CEP': t[0], 'Número': t[1], 'Logradouro': t[2], 'Complemento': t[3], 'Bairro': t[4], 'Município': t[5], 'UF': t[6] }; /* é o endereço do cadastro: vai campo a campo */
    var m = / · /.test(s) ? null : /^(?:(.*), )?([^,]+) - ([A-Z]{2})(?:, (\d{5}-?\d{3}))?(?:, (.*))?$/.exec(crT(s)), q, k;
    if (m) { q = (m[1] || '').split(', '); k = q.map(function (x, n) { return n && /^(\d|s\/?n)/i.test(x); }).indexOf(true); return { 'Logradouro': q.slice(0, k > 0 ? k : 1).join(', '), 'Número': k > 0 ? q[k] : '', 'Bairro': q.slice(k > 0 ? k + 1 : 1).join(', '), 'Município': m[2], 'UF': m[3], 'CEP': m[4] || '', 'Complemento': m[5] || '' }; }
    var p = String(s || '').split(' · '), lg = p[0] || '', i = lg.lastIndexOf(', '), c = p.map(function (x, n) { return n > 1 && /(\/|, )[A-Z]{2}$/.test(x); }).indexOf(true), cm; if (c < 0) c = 2; cm = (p[c] || '').split(/\/|, /); /* o do cliente criado: «Rua, nº · complemento · bairro · Cidade, UF · CEP» */
    return { 'Logradouro': i > 0 ? lg.slice(0, i) : lg, 'Número': i > 0 ? lg.slice(i + 2) : '', 'Bairro': p[c - 1] || '', 'Município': cm[0] || '', 'UF': cm[1] || '', 'Complemento': p.slice(1, c - 1).join(', '), 'CEP': p.filter(function (x) { return /^\d{5}-?\d{3}$/.test(x); })[0] || '' }; }
  function crwCat() { return XM.catItens(0, 1); } /* D-150: os serviços da base de Configurações › Serviços (motor 10r), com os inativos já incluídos */
  function crwSemCnae() { return (CR.itens || []).filter(function (it) { var c = crwCat().filter(function (x) { return x.id === it.ref; })[0]; return !c || !c.cf; }).map(function (it) { return it.nome; }); }
  function crwCtx() { var c = CR.ab === 'nota-de-servico' && CR.ctx && CR.ctx.crp; return c || null; }

  function crwAbre(r) { if (!r) return; var T = crpTudo(r), ini = T.L.filter(function (p) { return !crwAtivas(T.N, p.n).length; })[0], nf = r.cad.nf || {};
    /* depois de cada desenho do formulário: o serviço ganha o código do catálogo antes do 13b contar os blocos, e o grupo da parcela entra no alto */
    if (!CRW.hook) { var ant = window.MOTOR_EXT.cobCr; window.MOTOR_EXT.cobCr = function () { crwRefs(); if (ant) ant.apply(this, arguments); crwPinta(); }; CRW.hook = true; }
    var itens = (r.cad.servs || []).map(function (s) { return s[0] + ' · ' + (s[1] === 1 ? '1 serviço' : String(s[1]).replace('.', ',') + ' serviços') + ' · ' + finBRL(s[1] * s[2]); }).join('; ');
    /* 12/12 (volta 30): sem UF e Município da prestação no cadastro (a produção não os exige), a nota vai com a cidade do cliente (ContaReceberCommandHandler.cs:4328) */
    var cf = !nf.mun && crxCliDe(crT(r.cli)), cmun = cf ? String(cf.end || '').split(' · ').pop() : '', cm = cmun && CR.j && CR.j.objetos && CR.j.objetos[CRX_OBJ] ? crxCampo('Município da prestação') : null;
    var cuf = cm && (cm.opcoes || []).indexOf(cmun) >= 0 ? 'SC' : ''; /* a UF, com a mesma conta do cliente no cadastro (crxCli): a cidade que está na lista é de SC */
    var en = crwEnd(r.cad.endCob, r.cli), val = Object.assign(en, { 'Cliente': r.cli, 'CPF/CNPJ': r.doc || '', 'CEP': en.CEP || r.cad.cep || '', 'E-mail': (r.cad.dest || [])[0] || '', 'Natureza da operação': 'Prestação de serviço',
      'UF da prestação': nf.uf || cuf, 'Município da prestação': nf.mun || cmun, 'Observação': nf.obs || '', 'Itens': itens }, nf.opc || {}); /* D-96, entrega 4a: os dados opcionais da nota vêm do cadastro (nf.opc, 08x); nf.iss é a retenção, não a incidência */
    crAbre('nota-de-servico', { val: val, vinc: ['Cobrança recorrente ' + r.id], contexto: { tit: r.id + ' · ' + r.titulo, cli: r.cli, ic: 'financeiro', crp: { id: r.id, n: ini ? ini.n : 0 } } }); }
  function crwRefs() { if (!crwCtx()) return; (CR.itens || []).forEach(function (it) { if (it.ref) return; var c = crwCat().filter(function (x) { return x.nome === it.nome; })[0]; if (c) it.ref = c.id; }); }

  function crwCampo(r, c) { var T = crpTudo(r), L = T.L, A = c.n ? crwAtivas(T.N, c.n) : [], ult = A[A.length - 1], au = crwAuto(r);
    var ops = L.map(function (p) { return '<option value="' + p.n + '"' + (p.n === c.n ? ' selected' : '') + '>' + esc('Parcela ' + crwRot(L, p.n) + ' · vence ' + crpBr(p.venc) + ' · ' + finBRL(p.v)) + '</option>'; }).join('') +
      '<option value="0"' + (c.n ? '' : ' selected') + '>Sem parcela (nota avulsa)</option>';
    var dica = !c.n ? 'A nota não fica ligada a nenhuma parcela.' : 'A nota fica ligada à parcela ' + crwRot(L, c.n) + '.' + (au ? ' A geração automática não emite outra nota para essa parcela.' : '');
    var seg = ult ? 'Segunda nota da parcela ' + crwRot(L, c.n) + '. ' + (ult.st === 'Com erro' ? 'A nota com erro continua na parcela.' : ult.st === 'Emitida' ? 'A nota ' + ult.num + ' continua valendo.' : 'A nota pendente continua na parcela.') : '';
    return '<div class="cr-c" data-crw-c><label for="crw-parc">Parcela <i class="req" aria-hidden="true">*</i></label><select id="crw-parc" aria-required="true" aria-describedby="crw-parc-d crw-parc-s">' + ops + '</select>' +
      '<div class="d" id="crw-parc-d">' + esc(dica) + '</div><div id="crw-parc-s" role="status">' + (seg ? '<div class="st-aviso st-at"><p>' + esc(seg) + '</p></div>' : '') + '</div></div>'; }
  function crwPinta() { var ab = $('#cr-aba'), c = crwCtx(), r = c && crpRec(c.id); if (!ab || !r || ab.querySelector('[data-crw]')) return; stCss();
    if (!document.getElementById('crw-css')) { var st = document.createElement('style'); st.id = 'crw-css'; st.textContent = '#cr-aba [data-crw] [data-crw-c]{grid-column:1/-1}#cr-aba [data-crw] .st-aviso{margin-top:var(--md-sys-space-8)}#cr-aba [data-crw] > .st-aviso{margin:0 0 var(--md-sys-space-12)}'; document.head.appendChild(st); }
    var g = ab.querySelector('section[data-cr-grupo]'); if (!g) return; var sem = crwSemCnae();
    g.insertAdjacentHTML('beforebegin', '<section class="cr-sec" data-crw=""><h3>Cobrança recorrente</h3>' +
      (sem.length ? '<div class="st-aviso st-at" role="note"><p>A NFS-e não é emitida enquanto houver serviço removido ou sem CNAE.</p>' + sem.map(function (s) { return '<p>' + esc('O serviço ' + s + ' não possui CNAE associado.') + '</p>'; }).join('') + '</div>' : '') +
      '<div class="cr-grade">' + crwCampo(r, c) + '</div></section>');
    /* a dica do e-mail (a da produção: «Esse é o primeiro dos e-mails definidos nas configurações do contrato.») */
    var em = ab.querySelector('[data-cr-campo="E-mail"]'), ei = em && em.querySelector('[data-cr-v]'); if (em && !em.querySelector('[data-crw-d]')) { em.insertAdjacentHTML('beforeend', '<div class="d" id="crw-em-d" data-crw-d>É o primeiro dos e-mails definidos nas configurações da cobrança recorrente.</div>');
      if (ei) ei.setAttribute('aria-describedby', ((ei.getAttribute('aria-describedby') || '') + ' crw-em-d').trim()); } }
  /* troca as opções, a dica e o aviso no lugar: o select e a região de status continuam os mesmos (o leitor de tela anuncia o aviso novo) */
  function crwSinc(foco) { var c = crwCtx(), r = c && crpRec(c.id), cx = $('#cr-aba [data-crw-c]'), s = cx && cx.querySelector('#crw-parc'); if (!s || !r) return; var t = document.createElement('div'); t.innerHTML = crwCampo(r, c);
    s.innerHTML = t.querySelector('#crw-parc').innerHTML; s.value = String(c.n); cx.querySelector('#crw-parc-d').textContent = t.querySelector('#crw-parc-d').textContent; cx.querySelector('#crw-parc-s').innerHTML = t.querySelector('#crw-parc-s').innerHTML; if (foco) s.focus(); }
  /* escolher a parcela que já tem nota pede confirmação; Voltar mantém a anterior */
  crecEv(11, function (e) { var x = e.target; if (!x || x.id !== 'crw-parc') return; e.stopImmediatePropagation(); var c = crwCtx(), r = c && crpRec(c.id); if (!r) return;
    var nv = +x.value, T = crpTudo(r), A = nv ? crwAtivas(T.N, nv) : [], u = A[A.length - 1];
    if (!u) { c.n = nv; return crwSinc(true); }
    x.value = String(c.n); var tx = u.st === 'Com erro' ? 'A parcela já tem uma nota com erro na transmissão.' : u.st === 'Emitida' ? 'A parcela já tem a nota ' + u.num + ' emitida.' : 'A parcela já tem uma nota pendente de envio.';
    stDialogo('Emitir outra nota para a parcela ' + crwRot(T.L, nv) + '?', '<p class="ds-dialogo-tx">' + esc(tx) + '</p>', [['Voltar', 'cr-b0', null], ['Emitir outra nota', 'cr-b1', function () { c.n = nv; crwSinc(true); }]], 'alertdialog'); });
  /* a nota salva entra na aba Notas fiscais (13b › nsvGrava chama antes de fechar o formulário) */
  window.MOTOR_EXT.nsvSalvou = function (tx) { var c = crwCtx(), r = c && crpRec(c.id); if (!r) return; var nf = r.cad.nf = r.cad.nf || {};
    nf.man = (nf.man || []).concat([{ st: tx ? 'Em transmissão' : 'Envio pendente', p: c.n, dt: crjHoje(), por: typeof anxQuem === 'function' ? anxQuem() : 'Você' }]);
    setTimeout(function () { crjSync(r); CRP.foco = '#conteudo [data-crw-add]'; conteudo(); }, 0); };

  /* ===== financeiro-cobranca-recorrente-cadastro ===== (PM do Financeiro, 09/12/2026; D-96, entrega 4a; regra em contratos.feature e detalhe-contrato.feature, comentário «D-96, entrega 4a»)
     O cadastro da cobrança recorrente (o contrato de hoje), como a produção (Auvo_Suite origin/master: CadastroContrato.cshtml, Configuracoes.cshtml, contratoDetalhe.js,
     ModalTrocarCliente.cshtml, ModalTrocaFormaPagamento.cshtml, AvisosParcelasContrato.cs), na aba de criar do 12-criar.js com o objeto «cobranca-recorrente» de telas/criar.json:
     - Nova cobrança recorrente (+ Novo › Financeiro): o próximo código livre, início e encerramento em hoje, data base no mês do início e o usuário como responsável;
       o cliente traz o CPF ou CNPJ (que fica travado quando o cadastro do cliente tem), os endereços, os destinatários, o local da prestação e o centro de custo;
     - a faixa da primeira parcela no alto da seção Cobrança (contratoDetalhe.js:1466-1520), só enquanto não há parcela;
     - ao salvar, as conferências da produção (contratoDetalhe.js:1640-1690), com a faixa «A cobrança recorrente não foi salva: n campos precisam de ajuste.»;
       na nova, com forma, categoria, periodicidade, dia e data base, «Gerar as parcelas agora?» (as duas respostas salvam) e a página da cobrança recorrente;
     - Duplicar (Mais opções): tudo menos o código, a assinatura, as parcelas, os anexos e o histórico; início no dia 1 do mês seguinte, fim um ano depois, e o aviso da cópia;
     - Editar (o «Editar» dos blocos da página): código fixo; com parcela recebida, cliente e datas travados; com parcela recebida ou boleto ou Pix emitido, periodicidade,
       dia e data base travados; sem parcela que possa mudar, só a forma de pagamento; a troca de cliente com boleto ou Pix emitido (AT-6792) e a troca de forma com
       parcela não paga (AT-6793) abrem as janelas da produção no lugar da confirmação; o fim novo gera as parcelas do período novo (AT-6791);
     - o aviso «Esta cobrança recorrente ainda não tem parcelas.» da página gera as parcelas, com as recusas do servidor;
     - (entrega 4b) «Exigir destinatários da cobrança recorrente» em Configurações › Contrato, a recusa sem destinatário e a pergunta «Salvar sem destinatários da cobrança?» (fim do arquivo).
     Estado em memória, como o resto do protótipo; exemplos fictícios. */
  var CRX = { err: {}, banner: false, li: null, troca: null };
  var CRX_OBJ = 'cobranca-recorrente', CRX_PASSO = { Mensal: 1, Bimestral: 2, Trimestral: 3, Semestral: 6, Anual: 12 };
  var CRX_NF = { 'Gerar manualmente': 'manual', 'Gerar automaticamente após o recebimento': 'apos', 'Gerar automaticamente em dia do mês': 'dia', 'Não emitir nota fiscal': 'nao' };
  var CRX_TRAVA_CLI = ['Cliente', 'CPF/CNPJ', 'Data de assinatura', 'Data de início', 'Data de encerramento'], CRX_TRAVA_CAL = ['Periodicidade', 'Dia da cobrança', 'Data base da cobrança'];
  var CRX_FAIXA_DICA = 'As datas de geração do boleto ou Pix e de envio da cobrança seguem a automação Cobrança automática dos contratos, em Sistema › Automações. A rotina age só no dia exato: se a data já passou, gere o boleto e envie a cobrança pelos três pontinhos da parcela.'; /* Translate.resx:25872, com o lugar novo: na produção a configuração fica em Configurações gerais; no 2.0, em Sistema › Automações (entrega 4c) */
  /* os dias do e-mail e do boleto ou Pix da faixa da primeira parcela vêm da automação de cobrança dos contratos (08y, acbDias; entrega 4c) */
  function crxEh() { return CR.ab === CRX_OBJ; }
  function crxX() { return (CR.ctx && CR.ctx.crx) || { modo: 'novo' }; }
  function crxRecs() { return pega(D, 'financeiro.cobrancasRecorrentes') || []; }
  function crxQuem() { return typeof anxQuem === 'function' ? anxQuem() : 'Você'; }
  function crxCampo(rot) { return crTodos(CR.j.objetos[CRX_OBJ]).filter(function (c) { return c.rotulo === rot; })[0]; }
  function crxCod() { var m = 0; crxRecs().concat(pega(D, 'comercial.contratos') || []).forEach(function (r) { var n = +((String(r.id || '').match(/\d+/) || [0])[0]); if (n > m) m = n; }); return 'A-' + (m + 1); }
  function crxMes(iso) { return iso ? iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function crxBase(s) { var m = /^(\d{2})\/(\d{4})$/.exec(crT(s)); return m && +m[1] >= 1 && +m[1] <= 12 ? m[2] + '-' + m[1] : ''; }
  function crxDia(s) { var t = crT(s); return /^\d{1,2}$/.test(t) && +t >= 1 && +t <= 31 ? +t : 0; }
  function crxNoMes(ym, d) { return ym + '-' + ('0' + Math.min(d, new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate())).slice(-2); }
  function crxP1(v) { var b = crxBase(v['Data base da cobrança']), d = crxDia(v['Dia da cobrança']); return b && d ? crxNoMes(b, d) : ''; }
  function crxCurta(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7); }
  function crxExtenso(ym) { return ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][+ym.slice(5, 7) - 1] + ' de ' + ym.slice(0, 4); }
  function crxDocDe(f) { return f === 'Boleto' ? 'boleto' : f === 'Pix' ? 'Pix' : ''; }
  function crxLim(ini) { return crpSoma(crjAno(ini, 5), -1); } /* _limiteVigencia: 5 anos depois do início, menos um dia */
  /* D-115, bloco 2 (17/12; US-10, AT-8628): a regra própria da cobrança recorrente, «E-mail de cobrança automático» logo abaixo dos destinatários e «Envio da nota fiscal»
     (Contratos/Configuracoes.cshtml; _CampoRegraEnvioDocumento.cshtml). Sem alteração, fica vazia e o contrato segue as Configurações gerais (08z, fneCampos com o contrato) */
  function crxRg(k) { var s = $('#cr-aba [data-fne-regra="' + k + '"]'), X = window.MOTOR_EXT; if (!s || !X.fneOps) return undefined; return s.value === '0' ? undefined : X.fneOps(k, 'contrato')[+s.value]; }
  function crxDest(v) { return crT(v['Destinatários da cobrança']).split(/[;,]/).map(crT).filter(Boolean); }
  function crxServs() { return (CR.itens || []).map(function (it) { return [it.nome, +it.q || 0, Math.round((+it.u || 0) * (1 - Math.min(+it.d || 0, 100) / 100) * 100) / 100]; }); }
  function crxTotal() { return LI.totais({ objeto: 'orcamento', itens: CR.itens || [], descontoGeral: CR.dg }).total; }
  function crxCliDe(nome) { return (pega(D, 'comercial.clientes') || []).some(function (q) { return (q.nome || q.titulo) === nome; }) ? fvCli(nome) : null; }

  /* as opções que vêm do dado: clientes, responsáveis (o usuário e a equipe), categorias de receita e centros de custo de receita; o valor do registro entra se faltar */
  function crxResps() { var l = [crxQuem()]; crxRecs().forEach(function (r) { if (r.resp && l.indexOf(r.resp) < 0) l.push(r.resp); });
    (pega(D, 'admin.colaboradores') || []).forEach(function (x) { var n = x.nome || x.titulo; if (n && !/exemplo/i.test(n) && l.indexOf(n) < 0) l.push(n); }); return l; }
  function crxOps(rot, L, v) { var c = crxCampo(rot); if (!c) return; L = L.slice(); if (v && L.indexOf(v) < 0) L.push(v); c.opcoes = L; }
  function crxPrep() { var v = CR.val; crxOps('Cliente', (pega(D, 'comercial.clientes') || []).filter(function (x) { return x.situacao !== 'Inativo' || (x.nome || x.titulo) === crT(v['Cliente']); }).map(function (x) { return x.nome || x.titulo; }), ''); /* D-149, complemento 2 (3): só os ativos, como o contrato da produção (contratoDetalhe.js:3150, ClientesAtivosIdNomeCodigo); a cobrança que já tem um inativo o mantém */
    crxOps('Responsável', crxResps(), v['Responsável']); crxOps('Categoria', [''].concat(window.MOTOR_EXT.finCat('receita')), v['Categoria']); /* D-153: as categorias de receita do cadastro (08d); o centro, fvCentros (13-aberto-fatura) */
    var vc = v['Centro de custo']; crxOps('Centro de custo', ['Sem centro de custo'].concat(fvCentros(/^Sem /.test(vc || '') ? '' : vc)), vc); } /* o gravado inativo, primeiro; a marca «(inativo)» entra no crxPinta. «Sem centro de custo» não é centro: não se repete no alto da lista (conferência de 22/12) */

  /* ---------- abrir: nova, cópia e edição ---------- */
  function crxVals(r) { var c = r.cad, nf = c.nf || {}, md = { apos: 'Gerar automaticamente após o recebimento', dia: 'Gerar automaticamente em dia do mês', manual: 'Gerar manualmente', nao: 'Não emitir nota fiscal' };
    return Object.assign({ 'Código': r.id, 'Descrição': r.titulo, 'Cliente': r.cli, 'CPF/CNPJ': r.doc || '', 'Data de assinatura': crpIso(c.ass), 'Data de início': crpIso(c.ini), 'Data de encerramento': crpIso(c.fim),
      'Responsável': r.resp, 'SLA': c.sla || '', 'Endereço de cobrança': c.endCob || '', 'Endereço de serviço': c.endServ || '', 'Observação': CRP.obs[r.id] != null ? CRP.obs[r.id] : (c.obs || ''),
      'Forma de pagamento': c.forma || '', 'Periodicidade': r.per, 'Dia da cobrança': c.dia ? String(c.dia) : '', 'Data base da cobrança': c.base || '', 'Destinatários da cobrança': (c.dest || []).join('; '),
      'Categoria': c.cat || '', 'Centro de custo': c.cc || '', 'Geração automática da NFS-e': md[nf.modo] || 'Gerar manualmente', 'Dia da emissão': nf.dia ? String(nf.dia) : '',
      'Descontar a retenção de ISS do valor a cobrar': nf.iss ? 'Sim' : 'Não', 'Observação na nota': nf.obs || '', 'UF da prestação': nf.uf || '', 'Município da prestação': nf.mun || '', 'Situação': r.st,
      'Itens': (c.servs || []).map(function (s) { return s[0] + ' · ' + (s[1] === 1 ? '1 serviço' : String(s[1]).replace('.', ',') + ' serviços') + ' · ' + finBRL(s[1] * s[2]); }).join('; ') }, nf.opc || {}); }
  /* Duplicar (contratoDetalhe.js, a cópia): o mesmo cliente, os serviços e a configuração; código novo, sem assinatura, início no dia 1 do mês seguinte e fim um ano depois */
  function crxCopia(r) { var v = crxVals(r), ini = crpMes(perHoje().slice(0, 8) + '01', 1);
    v['Código'] = crxCod(); delete v['Data de assinatura']; v['Data de início'] = ini; v['Data de encerramento'] = crpSoma(crjAno(ini, 1), -1); v['Data base da cobrança'] = crxMes(ini); v['Situação'] = 'Ativo';
    crAbre(CRX_OBJ, { val: v, contexto: { crx: { modo: 'copia', de: r.id, dg: r.cad.dg } } }); }
  function crxEdita(r) { var v = crxVals(r); crAbre(CRX_OBJ, { editar: { nome: r.id }, val: v, contexto: { tit: r.id + ' · ' + r.titulo, cli: r.cli, st: r.st, ic: 'financeiro', crx: { modo: 'editar', id: r.id, dg: r.cad.dg, v0: v } } }); }
  /* o 12-criar abre a aba e desenha; no primeiro desenho entram as opções do dado e os valores da nova (o retrato do «Descartar alterações?» é tirado depois) */
  function crxInicia() { var x = crxX(), v = CR.val, hj = perHoje(); v['§crx'] = '1'; CRX.err = {}; CRX.banner = false; CRX.troca = null;
    if (x.modo === 'novo') { v['Código'] = crxCod(); v['Data de início'] = hj; v['Data de encerramento'] = hj; v['Data base da cobrança'] = crxMes(hj); v['Responsável'] = crxQuem(); v['Centro de custo'] = 'Sem centro de custo'; CR.auto['Centro de custo'] = 'Sem centro de custo'; }
    if (x.dg) CR.dg = { tipo: x.dg.tipo, v: x.dg.v };
    var f = crxCliDe(v['Cliente']); v['§docTrava'] = f && f.doc ? '1' : '';
    crxPrep(); crDesenha('input:not([readonly]):not([type=radio]),select,textarea'); if (x.modo === 'novo' && f) crxCli(v['Cliente']); } /* D-159 (B6): aberta pelo cliente ou pelo projeto, traz os dados dele como na escolha */

  /* ---------- travas da edição ---------- */
  function crxRec() { var x = crxX(); return x.modo === 'editar' ? crpRec(x.id) : null; }
  function crxTravas() { var r = crxRec(), t = {}; if (!r) return t; var L = crpTudo(r).L; t['Código'] = '';
    if (L.length && !L.some(function (p) { return p.ed; })) { crTodos(CR.j.objetos[CRX_OBJ]).forEach(function (c) { if (c.rotulo && c.rotulo !== 'Forma de pagamento') t[c.rotulo] = 'Nenhuma parcela desta cobrança recorrente pode ser alterada: só a forma de pagamento pode ser trocada.'; }); t['Serviços'] = t['Código'] = ''; return t; }
    if (L.some(function (p) { return p.rec || p.pp; })) CRX_TRAVA_CLI.forEach(function (k) { t[k] = 'Com parcela recebida, cliente e datas não podem ser alterados.'; });
    if (L.some(function (p) { return p.rec || p.pp || p.ds === 'emitido' || p.ds === 'pago'; })) CRX_TRAVA_CAL.forEach(function (k) { t[k] = t[k] || ''; });
    return t; }
  function crxTudoTravado() { var r = crxRec(), L = r ? crpTudo(r).L : []; return !!L.length && !L.some(function (p) { return p.ed; }); }

  /* ---------- o que se pinta a cada desenho ---------- */
  function crxCss() { stCss(); if (document.getElementById('crx-css')) return; var s = document.createElement('style'); s.id = 'crx-css';
    s.textContent = '#cr-aba .crx-linha{grid-column:1/-1}#cr-aba .crx-avisos{display:flex;flex-direction:column;gap:var(--md-sys-space-8);margin:0 0 var(--md-sys-space-12)}' +
      '#cr-aba .st-aviso.crx-erro{border-left-color:var(--risco-texto);background:var(--risco-fundo)}#cr-aba .crx-risco{color:var(--risco-texto);font-weight:600}' +
      '#cr-aba #crx-faixa .crx-dica{color:var(--texto-secundario);font-size:var(--md-sys-typescale-label-medium-size)}.ds-dialogo .crp-tab{margin:var(--md-sys-space-8) 0 var(--md-sys-space-12)}' +
      /* o campo travado com o fundo do 08m e do 08o; a busca de serviços fica num grupo (.cr-c), e a lupa precisa do mesmo recuo do 13b */
      '#cr-aba .crx-trava{background:var(--fundo-sutil);color:var(--texto-secundario)}#cr-aba[data-cr="cobranca-recorrente"] .li-busca .li-in{padding-left:36px}';
    document.head.appendChild(s); }
  function crxNErros() { var f = CR.err ? crFalta(CR.j.objetos[CRX_OBJ]) : []; return f.length + Object.keys(CRX.err).filter(function (k) { return f.indexOf(k) < 0; }).length; }
  function crxBanTx(n) { return 'A cobrança recorrente não foi salva: ' + (n === 1 ? '1 campo precisa' : n + ' campos precisam') + ' de ajuste.'; }
  function crxBanSinc() { var b = $('#cr-aba [data-crx-ban]'); if (!b) return; var n = crxNErros(); if (!n) { b.remove(); CRX.banner = false; return; } b.querySelector('p').textContent = crxBanTx(n); }
  function crxErroPoe(rot, msg) { var el = $('#cr-aba [data-cr-v="' + rot + '"]'), cx = el ? el.closest('.cr-c') : $('#cr-aba [data-cr-campo="' + rot + '"]'); if (!cx) return;
    cx.classList.add('err'); if (el) el.setAttribute('aria-invalid', 'true'); var m = cx.querySelector('.m'); if (!m) { cx.insertAdjacentHTML('beforeend', '<div class="m" role="alert"></div>'); m = cx.querySelector('.m'); } m.textContent = msg; }
  function crxFaixaTx() { var v = CR.val, p1 = crxP1(v); if (!p1) return null; var hj = perHoje(), P = [], doc = crxDocDe(v['Forma de pagamento']);
    var nDoc = acbDias('doc'), nEm = acbDias('email');
    if (doc && nDoc != null) { var dg = crpSoma(p1, -nDoc); P.push(dg < hj ? { r: 1, t: doc + ' não é gerado sozinho (' + crxCurta(dg) + ' já passou)' } : { t: doc + ' gerado em ' + crxCurta(dg) }); }
    if (nEm != null) { var de = crpSoma(p1, -nEm); P.push(de < hj ? { r: 1, t: 'sem e-mail antes do vencimento (' + crxCurta(de) + ' já passou)' } : { t: 'cobrança por e-mail em ' + crxCurta(de) }); } /* contratoDetalhe.js:1486-1502: o boleto ou Pix só com a geração «Antes da data de Vencimento», o e-mail só com «Antes do vencimento» */
    var m = CRX_NF[v['Geração automática da NFS-e']];
    if (m === 'apos') P.push({ t: 'NFS-e emitida quando a parcela for recebida' }); else if (m === 'dia') P.push({ t: 'NFS-e emitida em ' + crxCurta(crxNoMes(p1.slice(0, 7), +v['Dia da emissão'] || 1)) }); else if (m === 'manual') P.push({ t: 'NFS-e emitida pelo usuário' });
    if (P.length) P[0].t = P[0].t.charAt(0).toUpperCase() + P[0].t.slice(1); return { p1: p1, P: P }; }
  function crxFaixa() { var r = crxRec(); if (r && crpTudo(r).L.length) return; var g = $('#cr-aba section[data-cr-grupo="Cobrança"] .cr-grade'); if (!g) return;
    var f = crxFaixaTx(), h = !f ? '<p>Preencha o dia da cobrança e a data base para ver quando sai a primeira cobrança.</p>' :
      '<p><b>' + esc('Primeira parcela vence em ' + crpBr(f.p1) + '.') + '</b>' + (f.P.length ? ' ' + f.P.map(function (x) { return x.r ? '<span class="crx-risco">' + esc(x.t) + '</span>' : esc(x.t); }).join(' · ') + '.' : '') + '</p><p class="crx-dica">' + esc(CRX_FAIXA_DICA) + '</p>';
    var el = g.querySelector('#crx-faixa'); if (el) { el.innerHTML = h; return; } g.insertAdjacentHTML('afterbegin', '<div class="st-aviso crx-linha" id="crx-faixa" role="status">' + h + '</div>'); }
  /* resposta 2 do a-definir-D153 (22/12): o centro gravado e depois inativado leva «(inativo)» no rótulo; o valor fica (o.value vira atributo antes de o texto mudar) */
  function crxCcMarca(ab) { var s = ab.querySelector('select[data-cr-v="Centro de custo"]'), R = window.MOTOR_EXT.finCcRot; if (s && R) [].forEach.call(s.options, function (o) { var t = R(o.value); if (o.text !== t) { o.value = o.value; o.text = t; } }); }
  function crxPinta() { var ab = $('#cr-aba'); if (!ab || !crxEh()) return; if (!CR.val['§crx']) return crxInicia(); crxCss(); crxCcMarca(ab); var x = crxX(), r = crxRec();
    if (x.modo === 'editar') { var tt = 'Editar cobrança recorrente ' + x.id, h2 = ab.querySelector('.cr-topo h2'); if (h2) { h2.textContent = tt; h2.title = tt; } ab.setAttribute('aria-label', tt); }
    if (CR.aba === 1) { var cp = ab.querySelector('.cr-corpo'); if (cp && r) cp.innerHTML = '<section class="det-bl" data-det-bloco="atividades">' + crpAtivUl(crpAtiv(r, crpTudo(r))) + '</section>'; return; }
    var tv = crxTravas(), msgs = []; if (CR.val['§docTrava'] && tv['CPF/CNPJ'] == null) tv['CPF/CNPJ'] = '';
    Object.keys(tv).forEach(function (k) { [].forEach.call(ab.querySelectorAll('[data-cr-v="' + k + '"]'), function (el) { el.classList.add('crx-trava'); if (el.tagName === 'SELECT' || el.type === 'radio') el.disabled = true; else { el.readOnly = true; el.setAttribute('aria-readonly', 'true'); } }); if (tv[k] && msgs.indexOf(tv[k]) < 0) msgs.push(tv[k]); });
    var livre = function () { var a = document.getElementById('cr-aba'), fo = document.activeElement; if (a && fo && a.contains(fo) && (fo.readOnly || fo.disabled)) { var fl = a.querySelector('input[data-cr-v]:not([readonly]):not([disabled]):not([type=radio]),select[data-cr-v]:not([disabled]),textarea[data-cr-v]:not([readonly])'); if (fl) fl.focus(); } }; livre(); setTimeout(livre, 0); /* o foco não fica em campo travado (o 12-criar põe o foco depois deste gancho) */
    var col = ab.querySelector('.cr-corpo.dados [data-cr-col="principal"]'); if (!col) return; var av = '', n = CRX.banner ? crxNErros() : 0;
    if (n) av += '<div class="st-aviso crx-erro" role="alert" data-crx-ban=""><p>' + esc(crxBanTx(n)) + '</p></div>';
    if (x.modo === 'copia') av += '<div class="st-aviso" role="note"><p>' + esc('Cópia da cobrança recorrente ' + x.de + ', com o mesmo cliente, serviços e configuração.') + '</p><p>Confira o cliente, as datas e a cobrança antes de salvar.</p></div>';
    if (msgs.length) av += '<div class="st-aviso" role="note">' + msgs.map(function (m) { return '<p>' + esc(m) + '</p>'; }).join('') + '</div>';
    if (av) col.insertAdjacentHTML('afterbegin', '<div class="crx-avisos">' + av + '</div>');
    if (x.modo !== 'editar') { var gs = ab.querySelector('section[data-cr-grupo="Serviços"] .cr-grade'); if (gs) gs.insertAdjacentHTML('afterbegin', '<div class="cr-c crx-linha"><div class="d">Ao salvar, o sistema pergunta se gera as parcelas agora, a partir dos serviços e da seção Cobrança.</div></div>'); }
    var di = ab.querySelector('[data-cr-v="Destinatários da cobrança"]'), dl = di && ab.querySelector('label[for="' + di.id + '"]'); /* entrega 4c: o asterisco com o Exigir ligado, como a fatura (13-aberto-fatura.js:82) e a produção (campoDestinatariosCobranca.js:337) */
    if (dl && crxExigeDest() && !dl.querySelector('.req')) { dl.insertAdjacentHTML('beforeend', ' <i class="req" aria-hidden="true">*</i>'); di.setAttribute('aria-required', 'true'); }
    var dc = di && di.closest('.cr-c'), XE = window.MOTOR_EXT, rr = crxRec(); if (dc && XE.fneCampos && !ab.querySelector('[data-fne-regra]')) { var c0 = rr ? rr.cad : {}; dc.insertAdjacentHTML('afterend', XE.fneCampos('crx-fne', { email: c0.regraEmail, nota: c0.regraNota }, 'contrato')); XE.fneLiga(ab); }
    crxFaixa(); Object.keys(CRX.err).forEach(function (k) { crxErroPoe(k, CRX.err[k]); }); crd(ab); }
  /* D-109: o encadeamento do MOTOR_EXT.cobCr e do LI.monta fica no motor (ganchos) e chama NS.cobCr e NS.liOp (fim de cobranca-recorrente-3.js) */
  /* D-115, item 5, parte do contrato (18/12/2026; AT-7014, PR 15907): «Descrição do serviço na nota», uma por serviço, no grupo Serviços da edição e do cadastro da cobrança recorrente
     (contratoValores.js:472-481, :535-552, :584-597). Só com a nota pelo PlugNotas (?exemplo=enotas a esconde). Começa no texto salvo na cobrança; sem ele, na descrição da nota do
     cadastro do serviço. «alterada nesta cobrança recorrente» quando o texto difere do cadastro; até 1.000 caracteres por serviço, com o contador do texto limpo. Vale para as notas da
     cobrança recorrente (a Nova nota de serviço da parcela já abre com ele: nota-campos.js, nfdCrp). Na produção o campo some no modo detalhe; aqui, sem parcela que possa mudar, fica só para leitura */
  var CRD_LIM = 1000, CRD_DICA = 'Vem do cadastro do serviço. Vale para as notas desta cobrança recorrente, sem mudar o cadastro. Os valores do serviço (Vl. Unit., Qtde, Vl. Liq.) entram antes deste texto, na emissão.';
  function crdOn() { return crxEh() && !/[?&]exemplo=[^#&]*enotas/.test(location.search + location.hash); }
  function crdLimpa(t) { var l = String(t == null ? '' : t).replace(/[\uD800-\uDFFF\uFEFF]/g, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/\r\n|\r/g, '\n').split('\n').map(function (x) { return x.trim(); });
    while (l.length && !l[0]) l.shift(); while (l.length && !l[l.length - 1]) l.pop(); return l.join('\n'); }
  function crdCad(nome) { var c = crwCat().filter(function (x) { return x.nome === nome; })[0]; return c ? String(c.descNfse || c.desc || '') : ''; }
  function crdT() { var t = CR.val['§crd']; if (!t || typeof t !== 'object') { var r = crxRec(), sd = r && r.cad.servD || {}; t = CR.val['§crd'] = {}; Object.keys(sd).forEach(function (k) { t[k] = sd[k]; }); } return t; }
  function crdNomes() { var v = []; (CR.itens || []).forEach(function (it) { if (it.nome && v.indexOf(it.nome) < 0) v.push(it.nome); }); return v; }
  function crdVal() { var T = crdT(), o = {}; crdNomes().forEach(function (n) { o[n] = T[n] == null ? crdCad(n) : crdLimpa(T[n]); }); return o; }
  function crd(ab) { var cx = ab.querySelector('[data-crd]'), nomes = crdNomes(); if (!crdOn() || !nomes.length || CR.aba === 1) { if (cx) cx.remove(); return; }
    var g = ab.querySelector('section[data-cr-grupo="Serviços"]'); if (!g) return; var T = crdT(), so = crxTudoTravado();
    if (!document.getElementById('crd-css')) { var st = document.createElement('style'); st.id = 'crd-css'; st.textContent = '#cr-aba .crd{grid-column:1/-1;display:flex;flex-direction:column;gap:var(--md-sys-space-8)}#cr-aba .crd-cab{font-weight:500;display:flex;align-items:center;gap:var(--md-sys-space-4)}' +
      '#cr-aba .crd-i{all:unset;position:relative;cursor:help;display:inline-flex;color:var(--acao-primaria)}#cr-aba .crd-i .ms{font-size:18px}#cr-aba .crd-i:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px;border-radius:50%}' +
      '#cr-aba .crd-s{display:flex;flex-direction:column;gap:var(--md-sys-space-4)}#cr-aba .crd-s label{color:var(--texto-secundario)}#cr-aba .crd-s textarea{box-sizing:border-box;width:100%;resize:vertical;font:inherit;padding:6px 10px;border:1px solid var(--borda-campo);border-radius:var(--canto-caixa);background:var(--fundo-superficie);color:inherit}' +
      '#cr-aba .crd-s textarea:focus-visible{outline:2px solid var(--borda-foco);outline-offset:1px}#cr-aba .crd-rod{display:flex;justify-content:space-between;gap:var(--md-sys-space-8);font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)}#cr-aba .crd-n{margin-left:auto}'; document.head.appendChild(st); }
    if (!cx) { var ob = g.querySelector('[data-cr-v="Observação"]'); ob = ob && ob.closest('.cr-c'); (ob || g).insertAdjacentHTML(ob ? 'beforebegin' : 'beforeend', '<div class="cr-c crd" data-crd="" data-cr-campo="Descrição do serviço na nota"><span class="crd-cab" id="crd-rot">Descrição do serviço na nota<button type="button" class="crd-i" aria-label="Ajuda: ' + esc(CRD_DICA) + '" title="' + esc(CRD_DICA) + '"><span class="ms" aria-hidden="true">info</span></button></span><div class="crd-l" role="group" aria-labelledby="crd-rot"></div></div>'); cx = ab.querySelector('[data-crd]'); }
    var L = cx.querySelector('.crd-l'), tem = {}; [].slice.call(L.querySelectorAll('[data-crd-s]')).forEach(function (d) { var n = d.getAttribute('data-crd-s'); if (nomes.indexOf(n) < 0 || tem[n]) d.remove(); else tem[n] = d; });
    nomes.forEach(function (n, i) { var d = tem[n], id = 'crd-' + i; if (!d) { if (T[n] == null) T[n] = crdCad(n);
        d = document.createElement('div'); d.className = 'crd-s'; d.setAttribute('data-crd-s', n); d.innerHTML = '<label for="' + id + '">' + esc(n) + '</label><textarea id="' + id + '" rows="2" maxlength="' + CRD_LIM + '" placeholder="Descreva o serviço prestado" data-crd-k=""></textarea><div class="crd-rod"><span data-crd-alt=""></span><span class="crd-n" data-crd-n=""></span></div>';
        d.querySelector('textarea').value = T[n]; d.querySelector('textarea').setAttribute('aria-describedby', id + '-n'); d.querySelector('[data-crd-n]').id = id + '-n'; }
      if (L.children[i] !== d) L.insertBefore(d, L.children[i] || null); var ta = d.querySelector('textarea'); ta.readOnly = so; if (so) ta.setAttribute('aria-readonly', 'true'); else ta.removeAttribute('aria-readonly'); crdRod(d, n); }); }
  function crdRod(d, n) { var t = crdLimpa(crdT()[n]); d.querySelector('[data-crd-alt]').textContent = t !== crdLimpa(crdCad(n)) ? 'alterada nesta cobrança recorrente' : ''; d.querySelector('[data-crd-n]').textContent = t.length + ' / ' + CRD_LIM; }
  window.addEventListener('input', function (e) { var t = e.target; if (!t || !t.matches || !t.matches('#cr-aba textarea[data-crd-k]')) return; e.stopImmediatePropagation(); var d = t.closest('[data-crd-s]'), n = d.getAttribute('data-crd-s'); crdT()[n] = t.value; crdRod(d, n); }, true);
  ['change', 'click'].forEach(function (ev) { window.addEventListener(ev, function (e) { var t = e.target; if (!crdOn() || !t || !t.closest || !t.closest('#cr-aba') || t.closest('[data-crd]')) return; setTimeout(function () { var ab = $('#cr-aba'); if (ab) crd(ab); }, 0); }); });
  function crxItensMudou() { var ab0 = $('#cr-aba'); if (ab0) setTimeout(function () { var a = $('#cr-aba'); if (a) crd(a); }, 0); if (CRX.err['Serviços'] && (CR.itens || []).length) { delete CRX.err['Serviços']; var cx = $('#cr-aba [data-cr-campo="Serviços"]'); if (cx) { cx.classList.remove('err'); var m = cx.querySelector('.m'); if (m) m.remove(); } crxBanSinc(); } }

  /* ---------- o cliente preenche o resto (D-26 43, como a fatura: fvCli) ---------- */
  function crxCli(nome) { var f = crxCliDe(crT(nome)), el = $('#cr-aba [data-cr-v="CPF/CNPJ"]'), x = crxX(); if (crxTravas()['Cliente'] != null) return;
    CR.val['§docTrava'] = f && f.doc ? '1' : ''; if (el && crxTravas()['CPF/CNPJ'] == null) { el.readOnly = !!(f && f.doc); if (el.readOnly) el.setAttribute('aria-readonly', 'true'); else el.removeAttribute('aria-readonly'); }
    if (!f) return; if (f.doc) crPoe('CPF/CNPJ', f.doc); crPoe('Endereço de cobrança', XM.cliEndCob(crT(nome))); crPoe('Endereço de serviço', String(f.end || '').replace(/^Sem endereço no cadastro$/, '')); crPoe('Destinatários da cobrança', f.dest || ''); /* D-159 (B6): o de cobrança vem dos dados de cobrança do cliente; e os três se refazem na troca de cliente, também na edição (contratoDetalhe.js:2389-2397 e :3096-3100) */
    var mun = String(f.end || '').split(' · ').pop(), cm = crxCampo('Município da prestação'); if (mun && cm && (cm.opcoes || []).indexOf(mun) >= 0) { crAuto('UF da prestação', 'SC'); crAuto('Município da prestação', mun); }
    if (x.modo !== 'editar' && f.centro) { var cc = $('#cr-aba select[data-cr-v="Centro de custo"]'); if (cc && ![].some.call(cc.options, function (o) { return o.value === f.centro; })) cc.insertAdjacentHTML('beforeend', '<option>' + esc(f.centro) + '</option>'); crAuto('Centro de custo', f.centro); }
    crAtualiza(); crxFaixa(); }
  /* _sugerirDataBase: na criação, data base vazia ou antes do mês do início vem com o mês do início */
  function crxBaseSug() { var ini = CR.val['Data de início']; if (!ini || crxX().modo === 'editar') return; var b = crxBase(CR.val['Data base da cobrança']); if (!b || b < ini.slice(0, 7)) crPoe('Data base da cobrança', crxMes(ini)); }
  ['input', 'change'].forEach(function (ev) { crecEv(12 + (ev === 'change' ? 1 : 0), function (e) { var x = e.target; if (!crxEh() || !x || !x.closest || !x.closest('#cr-aba') || !x.hasAttribute('data-cr-v')) return; var k = x.getAttribute('data-cr-v');
    if (CRX.err[k]) { delete CRX.err[k]; var cx = x.closest('.cr-c'); if (cx) { cx.classList.remove('err'); x.removeAttribute('aria-invalid'); var m = cx.querySelector('.m'); if (m) m.remove(); } }
    crxBanSinc();
    if (k === 'Cliente' && ev === 'input') crxCli(x.value);
    if (k === 'Data de início' && ev === 'change') crxBaseSug();
    if (k === 'Geração automática da NFS-e' && ev === 'change') return crDesenha('[data-cr-v="' + k + '"]'); /* o Dia da emissão aparece só no «em dia do mês» */
    if (/^(Dia da cobrança|Data base da cobrança|Forma de pagamento|Dia da emissão|Data de início)$/.test(k)) crxFaixa(); }); });

  /* ---------- conferências ao salvar (contratoDetalhe.js:1640-1690; ContratosController.Salvar) ---------- */
  function crxErros() { var v = CR.val, x = crxX(), tv = crxTravas(), E2 = {}, ini = v['Data de início'], fim = v['Data de encerramento'];
    var alt = function (k) { return x.modo !== 'editar' || crT((x.v0 || {})[k]) !== crT(v[k]); };
    /* os limites e o código repetido, como a produção (ContratosController.cs:1251-1306, ContratoValidatorBase.cs:28-65), com a grafia dela */
    var lim = function (k, n, m) { if (tv[k] == null && crT(v[k]).length > n) E2[k] = m; };
    lim('Descrição', 255, 'Campo descrição tem um limite máximo de 255 caractéres.'); lim('CPF/CNPJ', 30, 'O campo de documento deve conter no máximo 30 caractéres.');
    var dg = crT(v['CPF/CNPJ']).replace(/\D/g, ''); if (!E2['CPF/CNPJ'] && tv['CPF/CNPJ'] == null && crT(v['CPF/CNPJ']) && dg.length !== 11 && dg.length !== 14) E2['CPF/CNPJ'] = 'CPF ou CNPJ inválido'; /* ContratosController.cs:1224-1227; o dígito verificador não se confere: os documentos do exemplo são fictícios */
    if (x.modo === 'editar' && !v['Forma de pagamento']) E2['Forma de pagamento'] = 'Erro ao buscar forma de pagamento.'; /* ao criar, a produção aceita sem forma (ValidaDados só roda com forma, ContratosController.cs:697-699); ao editar, sempre (:839, :1229-1233) */
    lim('Endereço de cobrança', 3000, 'O campo endereço de cobrança tem um limite de 3000 caracteres.'); lim('Endereço de serviço', 3000, 'O campo endereço do serviço tem um limite de 3000 caracteres.');
    var cod = crT(v['Código']); if (cod && tv['Código'] == null && crxRecs().concat(pega(D, 'comercial.contratos') || []).some(function (r) { return String(r.id) === cod; })) E2['Código'] = 'Já existe uma cobrança recorrente com código ' + cod;
    if (ini && fim && tv['Data de encerramento'] == null && (alt('Data de início') || alt('Data de encerramento'))) {
      if (fim <= ini) E2['Data de encerramento'] = 'Data de fim da cobrança recorrente deve ser maior que a data de início.'; /* ContratoValidatorBase.cs:84-94 */
      else if (fim > crxLim(ini)) E2['Data de encerramento'] = 'A vigência pode ter no máximo 5 anos. Informe um fim até ' + crpBr(crxLim(ini)) + '.'; }
    if (crT(v['Dia da cobrança']) && !crxDia(v['Dia da cobrança']) && tv['Dia da cobrança'] == null) E2['Dia da cobrança'] = +crT(v['Dia da cobrança']) > 31 ? 'O valor de dia(s) da cobrança deve ser menor ou igual a 31' : 'O valor de dia(s) da cobrança deve ser maior ou igual a 1'; /* contratoDetalhe.js:3133-3143 (contratos.diaCobrancaMinimo e diaCobrancaMaximo); o texto que não é número fica com a do mínimo */
    var bt = crT(v['Data base da cobrança']), b = crxBase(bt);
    if (tv['Data base da cobrança'] == null) {
      if (!bt) E2['Data base da cobrança'] = 'Informe a data base da cobrança (mês e ano, no formato mm/aaaa).';
      else if (!b) E2['Data base da cobrança'] = 'Informe o mês e o ano no formato mm/aaaa.';
      else if (ini && fim && (b < ini.slice(0, 7) || b > fim.slice(0, 7))) E2['Data base da cobrança'] = 'A data base da cobrança deve estar dentro do período de vigência da cobrança recorrente.';
      else { var p1 = crxP1(v); if (ini && p1 && p1 < ini && !E2['Dia da cobrança'] && (alt('Data de início') || alt('Dia da cobrança') || alt('Data base da cobrança'))) E2['Dia da cobrança'] = 'A primeira parcela venceria em ' + crpBr(p1) + ', antes do início da vigência (' + crpBr(ini) + '). ' +
        (p1.slice(0, 7) === ini.slice(0, 7) ? 'Informe um dia da cobrança a partir de ' + (+ini.slice(8, 10)) + ' ou uma data base em ' + crxExtenso(crpMes(ini.slice(0, 8) + '01', 1).slice(0, 7)) + '.' : 'Informe uma data base a partir de ' + crxExtenso(ini.slice(0, 7)) + '.'); } }
    var ds = crxDest(v); var inv = ds.filter(function (m) { return m.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m); })[0]; /* campoDestinatariosCobranca.js:15-37, :172 e :191 */
    if (inv) E2['Destinatários da cobrança'] = 'E-mail inválido: ' + inv; else if (ds.length > 5) E2['Destinatários da cobrança'] = 'Limite de 5 destinatários.';
    else if (!ds.length && crxExigeDest() && tv['Destinatários da cobrança'] == null) E2['Destinatários da cobrança'] = 'Informe ao menos um destinatário da cobrança.'; /* entrega 4b: campoDestinatariosCobranca.js:236-238 */
    if (!crxTudoTravado()) { var t = LI.totais({ objeto: 'orcamento', itens: CR.itens || [], descontoGeral: CR.dg });
      if (!(CR.itens || []).length) E2['Serviços'] = 'Adicione serviços para continuar.';
      else if (CR.dg && +CR.dg.v > 0 && (CR.dg.tipo === '%' ? +CR.dg.v >= 100 : +CR.dg.v >= t.subtotal)) E2['Serviços'] = 'Valor total de desconto deve ser menor que o total.'; }
    return E2; }
  crecEv(14, function (e) { var t = e.target; if (!t || !t.closest || !crxEh() || !t.closest('#cr-aba [data-cr-criar]')) return;
    CRX.err = crxErros(); CRX.banner = true; if (crFalta(CR.j.objetos[CRX_OBJ]).length) return; /* o 12-criar marca o que falta e redesenha; a faixa conta os dois */
    e.preventDefault(); e.stopImmediatePropagation(); if (Object.keys(CRX.err).length) { CR.aba = 0; crDesenha('[aria-invalid=true]'); return; }
    CRX.banner = false; crxSegue(); });

  /* ---------- salvar: a pergunta da nova; na edição, Trocar o cliente, Trocar a forma de pagamento ou a confirmação (contratoDetalhe.js:_seguirSalvar) ---------- */
  function crxSegue() { var x = crxX(), v = CR.val;
    /* entrega 4b: sem destinatário, com a opção desligada e o envio automático ligado, a pergunta vem antes das outras (contratoDetalhe.js:_clickSalvar; campoDestinatariosCobranca.js:241-265) */
    if (!CRX.semDest && acbLigada('contrato') && !crxDest(v).length && !crxExigeDest() && crxTravas()['Destinatários da cobrança'] == null) return stDialogo('Salvar sem destinatários da cobrança?',
      '<p class="ds-dialogo-tx">O envio automático da cobrança está ligado, mas a cobrança recorrente não tem destinatários da cobrança. Sem e-mail, esta cobrança recorrente não recebe o envio automático.</p>',
      [['Informar e-mail', 'cr-b0', function () { var el = $('#cr-aba [data-cr-v="Destinatários da cobrança"]'); if (el) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); } }],
        ['Salvar sem destinatário', 'cr-b1', function () { CRX.semDest = true; crxSegue(); }]], 'alertdialog', '[data-st-dl-b="1"]');
    CRX.semDest = false;
    if (x.modo !== 'editar') { if (!(v['Forma de pagamento'] && v['Categoria'] && v['Periodicidade'] && crxDia(v['Dia da cobrança']) && crxBase(v['Data base da cobrança']))) return crxCria(false, false);
      return stDialogo('Gerar as parcelas agora?', '<p class="ds-dialogo-tx">A cobrança recorrente só gera boletos, Pix e notas fiscais depois que as parcelas são geradas. Também é possível gerá-las depois, pelo aviso no topo da cobrança recorrente.</p>',
        [['Agora não', 'cr-b0', function () { crxCria(false, true); }], ['Gerar parcelas', 'cr-b1', function () { crxCria(true, false); }]], 'alertdialog', '[data-st-dl-b="1"]'); }
    var r = crpRec(x.id); if (!r) return; var T = crpTudo(r), nC = crT(v['Cliente']), nF = v['Forma de pagamento'] || '', ab = T.L.filter(function (p) { return !p.rec; });
    var tCli = nC && nC !== r.cli && ab.some(function (p) { return p.ds === 'emitido'; }), tF = nF && nF !== (r.cad.forma || '') && ab.length > 0, salva = function () { crxAplica(r); };
    CRX.troca = {}; if (tCli) return crxTrocaCli(r, T, nC, function () { if (tF) crxTrocaForma(r, T, nF, salva); else salva(); });
    if (tF) return crxTrocaForma(r, T, nF, salva);
    var fim0 = crpIso(r.cad.fim), fim1 = v['Data de encerramento'], ext = T.L.length && fim1 > fim0;
    stDialogo('Salvar as alterações?', ext ? '<p class="ds-dialogo-tx">' + esc('As parcelas até o novo fim da vigência (' + crpBr(fim1) + ') serão geradas.') + '</p>' : '', [['Voltar', 'cr-b0', null], ['Salvar', 'cr-b1', salva]], 'alertdialog', '[data-st-dl-b="1"]'); }
  function crxTab(L) { var cols = 'minmax(0,1fr) minmax(0,1.6fr)'; return crpTab('O que acontece com as parcelas', cols, [['Parcelas'], ['O que acontece']], L.map(function (x) { return '<div class="li-lin" role="row" style="grid-template-columns:' + cols + '"><span role="cell">' + esc(x[0]) + '</span><span role="cell">' + esc(x[1]) + '</span></div>'; }).join('')); }
  /* ModalTrocarCliente.cshtml (AT-6792): o documento emitido é cancelado; Voltar não troca o cliente */
  function crxTrocaCli(r, T, novo, segue) { var ab = T.L.filter(function (p) { return !p.rec; }), com = ab.filter(function (p) { return p.ds === 'emitido'; }), sem = ab.filter(function (p) { return p.ds !== 'emitido'; }), L = [];
    if (com.length) L.push(['Com boleto ou Pix emitido', 'O documento atual é cancelado no banco e a parcela passa para ' + novo + '.']); if (sem.length) L.push(['Em aberto, sem boleto ou Pix', 'Passam para ' + novo + '.']);
    stDialogo('Trocar o cliente', '<p class="ds-dialogo-tx">O cliente passa de <b>' + esc(r.cli) + '</b> para <b>' + esc(novo) + '</b> nas parcelas não pagas.</p>' + crxTab(L) + '<div class="st-aviso st-at" role="note"><p>Boleto ou Pix cancelado não pode mais ser pago. Para manter os documentos, use Voltar: o cliente não é trocado.</p></div>',
      [['Voltar', 'cr-b0', null], ['Cancelar documentos e trocar', 'ds-botao-destrutivo', function () { CRX.troca.cli = com.map(function (p) { return p.n; }); segue(); }]], 'alertdialog'); }
  /* ModalTrocaFormaPagamento.cshtml (AT-6793): as recebidas não mudam; a forma do Boleto e do Pix do protótipo é a do AuvoPay */
  function crxTrocaForma(r, T, nova, segue) { var rec = T.L.filter(function (p) { return p.rec; }), ab = T.L.filter(function (p) { return !p.rec; }), com = ab.filter(function (p) { return p.ds === 'emitido'; }), sem = ab.filter(function (p) { return p.ds !== 'emitido'; }), dn = crxDocDe(nova), L = [];
    var comp = dn === 'Pix' ? 'O Pix novo é gerado pelo AuvoPay, conforme a geração automática configurada.' : dn ? 'O boleto novo é gerado pelo AuvoPay, conforme a geração automática configurada.' : 'O sistema não gera boleto nem Pix para elas.';
    if (rec.length) L.push(['Recebidas', 'Não mudam.']); if (com.length) L.push(['Com boleto ou Pix emitido', 'O documento atual é cancelado no banco e a parcela passa para ' + nova + '. ' + comp]); if (sem.length) L.push(['Em aberto, sem boleto ou Pix', 'Passam para ' + nova + '. ' + comp]);
    stDialogo('Trocar a forma de pagamento', '<p class="ds-dialogo-tx">A forma de pagamento passa de <b>' + esc(r.cad.forma || '—') + '</b> para <b>' + esc(nova) + '</b> nas parcelas não pagas.</p>' + crxTab(L) +
      (com.length ? '<div class="st-aviso st-at" role="note"><p>Boleto ou Pix cancelado não pode mais ser pago. Para manter os documentos, use Voltar: a forma de pagamento não é trocada.</p></div>' : ''),
      [['Voltar', 'cr-b0', null], [com.length ? 'Cancelar documentos e trocar' : 'Trocar', com.length ? 'ds-botao-destrutivo' : 'cr-b1', function () { CRX.troca.forma = true; segue(); }]], 'alertdialog'); }

  /* ---------- gravar ---------- */
  function crxNfDe(v, nf) { nf = nf || {}; var o = {}, ve = false; nf.modo = CRX_NF[v['Geração automática da NFS-e']] || 'manual'; nf.dia = nf.modo === 'dia' ? +v['Dia da emissão'] || 1 : undefined;
    nf.iss = v['Descontar a retenção de ISS do valor a cobrar'] === 'Sim'; nf.obs = crT(v['Observação na nota']); nf.uf = v['UF da prestação'] || ''; nf.mun = crT(v['Município da prestação']); nf.emp = nf.emp || 'Seguir preferência de emissão';
    crTodos(CR.j.objetos[CRX_OBJ]).forEach(function (c) { /* os dados opcionais da nota: os campos depois da ajuda «Dados opcionais…» */ if (c.tipo === 'ajuda' && /^Dados opcionais/.test(c.ajuda || '')) ve = true; else if (ve && c.rotulo && crT(v[c.rotulo])) o[c.rotulo] = v[c.rotulo]; });
    nf.opc = o; return nf; }
  /* as parcelas do mês da data base até o fim da vigência, no dia da cobrança (contratoRenovacao.js); a que já passou do dia de gerar o boleto ou Pix fica sem ele */
  function crxGera(r) { var c = r.cad, P = c.parc, ini = crpIso(c.ini), V = crjCal(r, crxBase(c.base) + '-01', crpIso(c.fim)).filter(function (d) { return d >= ini; }), hj = perHoje();
    P.venc = V; P.val = V.map(function () { return r.valorN; }); P.n = V.length; P.p1 = V[0] || ''; P.rec = []; P.semDoc = crpDoc(r) ? V.map(function (d, i) { return crpSoma(d, -crpDiasDoc()) < hj ? i + 1 : 0; }).filter(Boolean) : []; }
  /* o card da lista e o bloco «Cadastro» da página: o que a cobrança recorrente mostra sai do cadastro */
  function crxDeriva(r) { var c = r.cad, T = crpTudo(r), L = T.L, px = L.filter(function (p) { return !p.rec; })[0], n = T.X.length, dn = (c.dest || []).length;
    r.pre = r.id + ' · ' + r.per + ' · '; r.pendN = n;
    (r.cels || []).forEach(function (q) { if (q.r === 'Valor') q.v = finBRL(r.valorN); if (q.r === 'Pendências') q.v = n ? (n === 1 ? '1 pendência' : n + ' pendências') : 'Sem pendências'; });
    var ab = r.ab = r.ab || {}; ab.curtos = [[r.doc || '—', 'CPF/CNPJ'], [r.per + (c.dia ? ' · dia ' + c.dia : ''), 'Cobrança'], [c.forma || '—', 'Forma de pagamento'], [c.sla || '—', 'SLA'], [r.resp, 'Responsável'], px ? [crxCurta(px.venc), 'Próxima parcela (' + px.n + '/' + L.length + ')'] : ['—', 'Próxima parcela']];
    var S = { 'Serviços': ['esq', (c.servs || []).map(function (s) { return s[0] + ' · ' + String(s[1]).replace('.', ',') + ' × ' + finBRL(s[2]); }).join('; ')], 'Vigência': ['esq', c.ini + ' a ' + c.fim], 'Destinatários da cobrança': ['dir', dn ? dn + (dn === 1 ? ' e-mail' : ' e-mails') + ' do cliente' : 'nenhum'] };
    ab.secoes = (ab.secoes && ab.secoes.length ? ab.secoes : Object.keys(S).map(function (k) { return [k]; })).map(function (s) { return S[s[0]] ? [s[0], S[s[0]][0], S[s[0]][1]] : s; }); }
  function crxCria(gerar, agoraNao) { var v = CR.val, x = crxX(), id = crT(v['Código']) || crxCod(), per = v['Periodicidade'] || 'Mensal', tot = crxTotal();
    var r = { obj: CRP_OBJ, id: id, st: 'Ativo', cor: 'verde', icone: 'admin-ponta-ativo', crit: false, titulo: crT(v['Descrição']), pre: '', cli: crT(v['Cliente']), doc: crT(v['CPF/CNPJ']), link: true, sitFin: 'Novo contrato', pendN: 0, vigTerm: false, per: per, valorN: tot, resp: v['Responsável'],
      cels: [{ v: 'Novo contrato', r: 'Situação financeira', w: 112, tipo: 'texto' }, { v: '', r: 'Termina em', w: 96, tipo: 'texto' }, { v: 'Sem pendências', r: 'Pendências', w: 112, tipo: 'texto' }, { v: finBRL(tot), r: 'Valor', w: 96, tipo: 'moeda' }], alertas: [], mais: [], ab: {},
      cad: { ini: crpBr(v['Data de início']), fim: crpBr(v['Data de encerramento']), dia: crxDia(v['Dia da cobrança']), forma: v['Forma de pagamento'] || '', sla: crT(v['SLA']), cc: v['Centro de custo'] || 'Sem centro de custo', sitN: 'nenhuma parcela vencida ou recebida', motivo: '', pend: [],
        criado: crpBr(perHoje()), por: crxQuem(), ass: crpBr(v['Data de assinatura'] || ''), endCob: crT(v['Endereço de cobrança']), cep: '', endServ: crT(v['Endereço de serviço']), base: crT(v['Data base da cobrança']), dest: crxDest(v), regraEmail: crxRg('email'), regraNota: crxRg('nota'), cat: v['Categoria'] || '',
        parc: { p1: '', n: 0, passo: CRX_PASSO[per] || 1, rec: [] }, servs: crxServs(), servD: crdVal(), obs: crT(v['Observação']), nf: crxNfDe(v) } };
    if (CR.dg && +CR.dg.v) r.cad.dg = { tipo: CR.dg.tipo, v: +CR.dg.v }; if (x.modo === 'copia') r.cad.copia = x.de; if (x.proj) { r.cad.proj = x.proj; r.cad.projT = x.proj; } /* D-121: nova a partir do projeto (R-89, R-92) */ if (agoraNao) r.cad.agoraNao = true;
    if (gerar) crxGera(r); crxDeriva(r); crjVisual(r); r.mais = crjMais(r); crxRecs().push(r);
    crFecha(true); E.mais = null; abreTela('detalhe/cobranca-recorrente/' + encodeURIComponent(id));
    acxAviso(gerar ? 'Cobrança recorrente salva e parcelas geradas.' : agoraNao ? 'Cobrança recorrente salva sem parcelas.' : 'Cobrança recorrente criada.'); }
  function crxAplica(r) { var v = CR.val, c = r.cad, tr = CRX.troca || {}, T0 = crpTudo(r), tem = T0.L.length > 0, P = c.parc, msg = 'Cobrança recorrente salva.'; CRX.troca = null;
    var livre = !T0.L.some(function (p) { return p.rec || p.pp || p.ds === 'emitido' || p.ds === 'pago'; }), fim0 = crpIso(c.fim), fim1 = v['Data de encerramento'];
    var per1 = v['Periodicidade'] || r.per, dia1 = crxDia(v['Dia da cobrança']), base1 = crT(v['Data base da cobrança']), cal = per1 !== r.per || dia1 !== (c.dia || 0) || base1 !== (c.base || '');
    if (tr.cli && tr.cli.length) { P = crjMat(r); tr.cli.forEach(function (n) { P.cancD = (P.cancD || []).concat(n); P.emit = (P.emit || []).filter(function (k) { return k !== n; }); }); }
    if ((v['Forma de pagamento'] || '') !== (c.forma || '')) { var f0 = crpDoc(r); if (f0 && c.parc) { c.parc.fDe = c.parc.fDe || {}; T0.L.forEach(function (p) { if (p.rec && !c.parc.fDe[p.n]) c.parc.fDe[p.n] = f0; }); } /* as recebidas não mudam */
      c.forma = v['Forma de pagamento'] || ''; var ab = T0.L.filter(function (p) { return !p.rec; }).map(function (p) { return p.n; }), hj = perHoje();
      ['emit', 'cancD', 'recus', 'semDoc'].forEach(function (k) { if (c.parc[k]) c.parc[k] = c.parc[k].filter(function (n) { return ab.indexOf(n) < 0; }); });
      if (crpDoc(r)) c.parc.semDoc = (c.parc.semDoc || []).concat(T0.L.filter(function (p) { return !p.rec && !p.pp && crpSoma(p.venc, -crpDiasDoc()) < hj; }).map(function (p) { return p.n; })); /* a rotina age só no dia: a que já passou fica sem documento */
      if (tem && ab.length) msg = 'Cobrança recorrente salva. As parcelas não pagas passaram para ' + c.forma + '.'; }
    r.cli = crT(v['Cliente']); r.doc = crT(v['CPF/CNPJ']); r.titulo = crT(v['Descrição']); r.resp = v['Responsável']; c.ass = crpBr(v['Data de assinatura'] || ''); c.ini = crpBr(v['Data de início']);
    c.sla = crT(v['SLA']); c.endCob = crT(v['Endereço de cobrança']); c.endServ = crT(v['Endereço de serviço']); c.obs = crT(v['Observação']); delete CRP.obs[r.id];
    c.dest = crxDest(v); c.regraEmail = crxRg('email'); c.regraNota = crxRg('nota'); c.cat = v['Categoria'] || ''; c.cc = v['Centro de custo'] || 'Sem centro de custo'; c.nf = crxNfDe(v, c.nf || {});
    if (!crxTudoTravado()) { var tot = crxTotal(); c.servs = crxServs(); c.servD = crdVal(); if (CR.dg && +CR.dg.v) c.dg = { tipo: CR.dg.tipo, v: +CR.dg.v }; else delete c.dg;
      if (tot !== r.valorN) { if (tem) { P = crjMat(r); T0.L.forEach(function (p) { if (p.ed) P.val[p.n - 1] = tot; }); } r.valorN = tot; } }
    r.per = per1; c.dia = dia1; c.base = base1; c.fim = crpBr(fim1);
    if (tem && cal && livre) { c.parc = { p1: '', n: 0, passo: CRX_PASSO[per1] || 1, rec: [] }; crxGera(r); }
    else { if (!tem) c.parc.passo = CRX_PASSO[per1] || 1;
      if (tem && fim1 > fim0) { P = crjMat(r); var ult = P.venc[P.venc.length - 1], G = crjCal(r, crpMes(ult.slice(0, 8) + '01', P.passo || 1), fim1); if (G.length) { crjJunta(r, G, r.valorN); msg = 'Cobrança recorrente salva e parcelas do período novo geradas.'; } }
      if (tem && fim1 < fim0) crjTira(r, crpTudo(r).L.filter(function (p) { return !p.rec && !p.pp && p.ds !== 'emitido' && p.venc > fim1; }).map(function (p) { return p.n; })); }
    crxDeriva(r); crFecha(true); crjDepois(r, msg); }

  /* ---------- a página: Editar, Duplicar e o aviso sem parcelas ---------- */
  /* AvisosParcelasContrato.cs e contratoDetalhe.js:1829-1880: «Gerar recebimentos», com as recusas do servidor (ContratosController.GerarRecebimentos) */
  function crxGerarPag(r) { var c = r.cad, e = !r.per ? 'Periodicidade não informada.' : !c.forma ? 'Forma de pagamento inválida.' : !c.cat ? 'Categoria inválida.' : !c.dia ? 'Dia da cobrança não informado.' : !crxBase(c.base) ? 'Data base da cobrança deve ser informada.' : !(r.valorN > 0) ? 'A cobrança recorrente tem um valor inválido para gerar as parcelas.' : '';
    if (e) return acxAviso(e); crxGera(r); crxDeriva(r); crjDepois(r, 'Parcelas geradas.'); }
  /* D-124 (19/12/2026): «Editar» no Mais opções da página abre a mesma gaveta do botão Editar; na encerrada fica desabilitado com a dica da produção
     (Translate.resx:26849 «Contrato encerrado não pode ser editado.»; BotoesAcao.cshtml:35/53/61) */
  var CRX_ENC = 'Cobrança recorrente encerrada não pode ser editada.';
  function crxMenuMarca() { var r = crpPag(); document.querySelectorAll('#conteudo .det-menu [role=menuitem]').forEach(function (b) {
    if (b.textContent.replace(/\s+/g, ' ').trim() !== 'Editar') return; if (r && r.st === 'Encerrado') { b.setAttribute('aria-disabled', 'true'); b.setAttribute('title', CRX_ENC); } }); }
  crecEv(15, function (e) { var g = e.target, b, r; if (!g || !g.closest) return;
    if ((b = g.closest('#conteudo .det-menu [role=menuitem]')) && b.textContent.replace(/\s+/g, ' ').trim() === 'Editar' && (r = crpPag())) { e.preventDefault(); e.stopImmediatePropagation();
      if (r.st === 'Encerrado') return acxAviso(CRX_ENC); E.mais = null; if (MA.DET) MA.DET.mais = false; conteudo(); return crxEdita(r); }
    if (g.closest('#conteudo [data-det-mais]')) setTimeout(crxMenuMarca, 0);
    if ((b = g.closest('#conteudo [data-det-editar^="recorrente:"]')) && (r = crpPag())) { e.preventDefault(); e.stopImmediatePropagation(); if (r.st === 'Encerrado') return acxAviso(CRX_ENC); return crxEdita(r); } /* D-124: antes saía em silêncio */
    if ((b = g.closest('#conteudo [data-crx-gerar]')) && (r = crpPag())) { e.preventDefault(); e.stopImmediatePropagation(); CRJ.volta = '#conteudo [data-det-mais]'; return crxGerarPag(r); }
  });

  /* ---------- entrega 4b: «Exigir destinatários da cobrança recorrente» e a tela Configurações › Contrato ----------
     Produção: Configurações gerais › Cobrança › aba Contratos, grupo «Campos do contrato», «Exigir destinatários da cobrança no contrato» (AbaEnvioEmailCobranca.cshtml:132-145, com o
     tooltip configContratosExigirDestinatariosTooltip; configuracoesGerais.js:1327-1334). Nasce desligada; base sem configuração não exige e a importação por planilha fica de fora
     (auvo.internal ContratoCommandHandle.cs:1032-1052). Ligada, o cadastro recusa sem destinatário (crxErros). Desligada, com o envio automático ligado, salvar sem destinatário pergunta
     antes (crxSegue). O envio automático do contrato está ligado quando algum dos três momentos está marcado (UtilEnvioAutomaticoCobranca.Ligado): na entrega 4c, lido da automação
     de cobrança dos contratos (08y, acbLigada). A tela Contrato segue a D-63, item 115: fica o Exigir, a cobrança automática aponta para Sistema › Automações
     (D-56) e saem a forma de pagamento padrão, o aviso de 90 · 60 · 30 dias e «Contrato expirado sai da lista». As linhas estão na fonte (dados.json, ajustes.config.contrato;
     telas/config-contrato.json). A chave é a da tela (AJ.liga, 10-ajustes), como toda chave de configuração: o cadastro lê dali, e o Desfazer do aviso vale também para ele */
  var CRX_CFG = 'config-contrato', CRX_EXIGE = 'Exigir destinatários da cobrança recorrente', CRX_AUTO = 'Cobrança automática por e-mail';
  function crxExigeDest() { var k = CRX_CFG + '|' + CRX_EXIGE, l; if (typeof AJ !== 'undefined' && AJ.liga && k in AJ.liga) return !!AJ.liga[k];
    l = (pega(D, 'ajustes.config.contrato') || []).filter(function (b) { return b.t === CRX_EXIGE; })[0]; return !!l && l.ctl === 'on'; }
  /* a linha «Cobrança automática por e-mail» abre a automação de cobrança dos contratos em Sistema › Automações (08y, entrega 4c) */
  /* D-109: o link da parcela a receber para a página (entrega 4b) e o estilo UI-1 das listas do Financeiro ficam no motor (08s-financeiro-cobranca-recorrente-ganchos.js) */

  /* ===== D-109: o que os outros arquivos e o motor usam ===== */
  /* D-115, item 12 (AT-6791): «Gerar parcelas» do aviso de parcelas faltando gera só as que faltam até o fim da vigência, depois da última, com as mesmas recusas do «Gerar parcelas» */
  function crpFaltaGera(r) { var c = r.cad, e = !r.per ? 'Periodicidade não informada.' : !c.forma ? 'Forma de pagamento inválida.' : !c.cat ? 'Categoria inválida.' : !c.dia ? 'Dia da cobrança não informado.' : !(r.valorN > 0) ? 'A cobrança recorrente tem um valor inválido para gerar as parcelas.' : '';
    if (e) return acxAviso(e); var P = crjMat(r), ult = P.venc[P.venc.length - 1], G = crjCal(r, crpMes(ult.slice(0, 8) + '01', P.passo || 1), crpIso(c.fim)).filter(function (d) { return d > ult; });
    if (G.length) crjJunta(r, G, r.valorN); crxDeriva(r); crjDepois(r, 'Parcelas geradas.'); }
  NS.crwAbre = crwAbre; NS.crxCopia = crxCopia; NS.crpFaltaGera = crpFaltaGera;
  NS.cobCr = function () { if (crxEh()) crxPinta(); }; /* era o MOTOR_EXT.cobCr do 08x */
  NS.liOp = function (el, op) { /* era o LI.monta do 08x: o grupo Serviços é o componente Itens (LI) só com serviços; sem parcela que possa mudar, só para leitura */
    if (crxEh() && op && el && el.closest && el.closest('#cr-aba')) { var am = op.aoMudar; XM.sob('nfat', 'nova-fatura'); /* D-150: o «Cadastrar serviço» da busca, o mesmo da fatura (contratoValores.js:69-75) */ op = Object.assign({}, op, { soTipo: 'Serviço', cadastra: 1, modo: crxTudoTravado() ? 'ler' : (op.modo || 'editar'), aoMudar: function (r) { if (am) am(r); crxItensMudou(); },
      /* 12/12 (2ª passada, volta 35): o serviço que já está na cobrança recorrente aparece «Já incluído» e não se escolhe de novo, como na janela «Incluir serviço» da produção,
         que o mostra marcado e desabilitado (contratoValores.js, drawCallback); antes, «PMOC mensal» entrava duas vezes */
      indispRot: 'Já incluído', indisp: function (c) { var n = String(c.nome || '').toLowerCase(); return (this && this.itens || []).some(function (it) { return it.ref ? it.ref === c.id : String(it.nome || '').toLowerCase() === n; }) ? 'Este serviço já está na cobrança recorrente.' : ''; } }); }
    return op; };
  (pega(D, 'financeiro.cobrancasRecorrentes') || []).forEach(function (r) { if (r.mais && r.mais.indexOf('Editar') < 0) r.mais.unshift('Editar'); crjSync(r); }); /* D-124: o «Mais opções» que veio dos dados também ganha o «Editar», e a página já aberta (cópia do dado) acompanha */
  XM.crec3 = { pinta: function () {} }; XM.crec = NS; RCX.solta(); /* o pedido que esperou os três arquivos */
})();
