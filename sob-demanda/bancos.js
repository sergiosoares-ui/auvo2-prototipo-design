/* ===== bancos (sob demanda) ===== LOTE 4 da conferência de tela (10/12/2026; D-105; lacunas-bancos-categorias, itens 1 a 5 e a contradição do CB-4).
   A janela da conta bancária, aberta em Configurações › Cadastro › Financeiro › Contas bancárias e na lista da Conciliação (D-47 item 45), com o formulário da produção
   (Auvo_Suite origin/master: CBM = Areas/Sistema/Views/ContasBancarias/ModalContaBancaria.cshtml; CBJ = Scripts/Pages/contasBancarias/contasBancarias.js;
   CBH = o handler do servidor; regras em cadastro-contas-bancarias.feature):
   - Tipo: só Conta e Caixa (a Conta e a Caixinha de hoje; até o OF-1, 17/12, «Conta corrente»; D-40 item 3), vindo em Conta e travado no «Editar» (CBM:12-24; CBJ:441-473); a Conta tem o tipo no banco, Corrente ou Poupança;
   - Descrição *, até 100 caracteres (D-41 item 30; D-48 item 47: «Preencha descrição.» e «Nome deve ter no máximo 100 caracteres.»);
   - Conta padrão, Instituição financeira (opcional, «Selecione a instituição financeira») e Modalidade da conta (Pessoa Jurídica, que vem marcada, ou Pessoa Física): só na conta corrente (CBM:33-54, :71-88);
   - Saldo inicial da conta («Digite o saldo», aceita negativo; o dinheiro como nos outros cadastros do protótipo) e Data do saldo («Digite a data»): um pede o outro; saldo 0,00 não pede a data (CBM:56-69; CBJ:155-167);
   - Status: a chave Ativa ou Inativa, que vem Ativa (CBM:90-105; CBJ:147-153). De 10 a 14/12 saíram Agência, Conta e dígito, CNPJ da conta (CB-4) e as abas, que a produção não tem (D-87);
     voltam pela D-114 (item 18 do mapa), a mais: os três campos, opcionais, só na conta corrente, e as abas da captura («A conta», «Saldo», «Atividades» e, na conta digital,
     «Auvobank»), que o motor troca (05g, cadSecMonta). A aba «Saldo» mostra, só leitura, o saldo inicial e a data de «A conta» (um valor só, que se edita lá; CB-6)
     e o saldo atual, o mesmo da lista (abas-cadastro.json);
   - salvar com a chave desligada abre «Atenção!», com a conta de destino quando há lançamentos em aberto, formas de pagamento ou a conta é a padrão (CBJ:552-688; CBH:54-150);
   - a conta do AuvoPay não se inativa pela chave: abre «Conta usada pelo AuvoPay» (CBJ:421-433, :515-550; D-49 para o caminho dos passos);
   - os avisos «Conta adicionada com sucesso!» e «Conta atualizada!» (CB-17; D-47 item 31).
   No cadastro de Configurações, salvar é do motor (10e e 10f: a cobrança dos campos com *, o item que entra na lista); a trava daqui entra antes pelo gancho MOTOR_EXT.edsAntes (10e, D-88).
   Na Conciliação e na página do AuvoPay, este arquivo salva: a conta nova entra na lista da Conciliação e na escolha de conta dos lançamentos (MOTOR_EXT.cbx, 08c).
   DADO DE EXEMPLO (fictício): saldo inicial, instituição, conta padrão e o que cada conta tem ligado. Só tela: ao recarregar, o exemplo volta */
(function () {
  var M = window.MOTOR_EXT, A = M.nfatApi, esc = A.esc;
  var TX = function (x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); };
  /* OF-1, volta da conferência (17/12, D-113, ponto 2): o tipo que recebe extrato se chama «Conta», como a produção 3.90.0 (Translate.resx:17128, tcoreConciliacaoBancariaTxtConta; ModalContaBancaria.cshtml:71); Corrente ou Poupança passou ao «Tipo da conta no banco». «Caixa» fica (D-40 item 3) */
  var CORR = 'Conta', PJ = 'Pessoa Jurídica';
  /* ab: lançamentos em aberto; fp: formas de pagamento; em: lançamentos com boleto ou Pix emitido, que ficam na conta até serem pagos (CBH:85-87) */
  var CB = {
    'Banco do Brasil · 12345-6': { tipo: CORR, inst: '001 · Banco do Brasil', ag: '3421-7', cc: '12345-6', cnpj: '12.345.678/0001-90', tb: 'Corrente', mod: PJ, pad: true, saldo: 'R$ 5.000,00', data: '2026-01-01', ativa: true, ab: 3, fp: 2, em: 1 },
    'Conta digital': { tipo: CORR, inst: '077 · Banco Inter', ag: '0001', cc: '884213-0', cnpj: '12.345.678/0001-90', tb: 'Corrente', mod: PJ, pad: false, saldo: 'R$ 0,00', data: '2026-03-15', ativa: true, ab: 2, fp: 1, em: 0 },
    'Caixa interno': { tipo: 'Caixa', inst: '', mod: '', pad: false, saldo: 'R$ 200,00', data: '2026-01-01', ativa: true, ab: 0, fp: 0, em: 0 }
  };
  var NOMES = { 'Auvobank': 'Conta digital' }, REN = {}; /* a linha «Auvobank» da captura é a conta digital do AuvoPay (CB-11) */
  /* a lista de instituições da produção vem do servidor (~263; CBJ:317-333); aqui, as mais comuns */
  var BANCOS = ['001 · Banco do Brasil', '033 · Santander', '077 · Banco Inter', '104 · Caixa Econômica Federal', '237 · Bradesco', '260 · Nubank', '336 · C6 Bank', '341 · Itaú Unibanco', '748 · Sicredi', '756 · Sicoob'];
  var S = { passa: false };
  function cbx() { return M.cbx ? M.cbx() : null; }
  function auvo(n) { var x = cbx(); return !!(x && x.CB[n] && x.CB[n].tag === 'AuvoPay'); }
  function num(s) { s = String(s || '').trim(); var neg = /^[-−]/.test(s), n = Number(s.replace(/[^\d,]/g, '').replace(',', '.')) || 0; return neg ? -n : n; }
  /* o dinheiro dos cadastros do protótipo (10f, crcReais; volta #1207-desenho-revisao-15 (4)): ponto é milhar, vírgula os centavos, o sinal fica; ao salvar vira «R$ 1.500,00» */
  function dinOk(s) { s = String(s || '').trim().replace(/^[-−]\s*/, '').replace(/^R\$\s*/, ''); return /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(s); }
  function brl(n) { var a = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '−' : '') + 'R$ ' + a[0].replace(/\B(?=(\d{3})+$)/g, '.') + ',' + a[1]; }
  function pl(n, um, v) { return n + ' ' + (n === 1 ? um : v); }
  function sr0() { var h = document.querySelector('#acx-camada .acx-host'); return h && h.shadowRoot; }
  /* 10/12 (volta da conferência, itens 1 e 3): um saldo só por conta, o da Conciliação (Saldo no sistema, MOTOR_EXT.cbx().saldo), na lista de Configurações, no cabeçalho do Editar e no «Atenção!»; a lista acompanha o nome salvo no Editar */
  /* 11/12 (volta da FIN-JUNTA-2, #1210-maestro-w-5 (3)): a produção aceita duas contas com a mesma descrição (ContaBancariaValidator.cs só pede o nome). Cada conta criada
     nesta sessão fica presa à linha dela no cadastro (l._cat, a chave do núcleo, 10d: «nunca o nome como chave»), com a conta dela na Conciliação (l._cbc) e os dados dela
     (l._cbo). Antes, a busca pelo nome dava a primeira: duas contas «Caixa» mostravam o mesmo saldo. As contas do exemplo, de nome único, seguem pelo nome */
  function linhaK(k) { return k ? linhas().filter(function (l) { return l._cat === k; })[0] || null : null; }
  function contaL(l, n) { var x = cbx(); if (!x) return null; if (l && l._cbc && x.cs.indexOf(l._cbc) >= 0) return l._cbc; return x.cs.filter(function (k) { return (k.nome || k.t) === n; })[0] || null; }
  function dadosL(l, n) { return (l && l._cbo) || CB[n]; }
  function saldoDe(n, l) { var x = cbx(), c = contaL(l, n); return c ? x.saldo(c) : null; }
  function linhas() { var D = A.D(), g = (((D && D.ajustes) || {}).cadastros || {})['contas-bancarias']; return (g && g[0] && g[0].linhas) || []; }
  function sinc() { var mud = false; linhas().forEach(function (l) { var sd = saldoDe(l.t, l), t; if (sd == null) return; t = brl(sd); l.d = l.d || []; var si = Math.max(0, l.d.length - 1); /* OF-1: o saldo é o último dado da linha (Saldo no Auvo) */ if (l.d[si] !== t) { l.d[si] = t; mud = true; } }); return mud; }

  /* ----- o formulário ----- */
  function rot(t, corpo, x) { return '<label data-dc-tpl="4159" style="' + ST.lab + '"' + (x || '') + '><span data-dc-tpl="4160" style="' + ST.sp + '">' + esc(t) + '</span>' + corpo + '</label>'; }
  function grupo(t, ops, on, trava) { return rot(t, '<input data-dc-tpl="4161" readonly value="' + esc(on) + '" style="display:none"><span data-dc-tpl="4163" role="radiogroup" aria-label="' + esc(t) + '" data-ds-candidato="Escolha no campo" style="' + ST.rg + '">' +
    ops.map(function (o) { return '<button data-dc-tpl="4165" type="button" role="radio" aria-checked="' + (o === on) + '"' + (trava ? ' disabled' : '') + ' style="' + (o === on ? ST.r1 : ST.r0) + (trava && o !== on ? ';opacity:var(--md-sys-state-disabled-content-opacity);cursor:not-allowed' : trava ? ';cursor:default' : '') + '">' + (t === 'Origem do extrato' && o === OFN && window.MOTOR_EXT.ofLogo ? '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8);vertical-align:middle">' + window.MOTOR_EXT.ofLogo(16, 18, '', o === on) + esc(o) + '</span>' : esc(o)) + '</button>'; }).join('') /* D-139: o símbolo antes de «Open Finance» na Origem do extrato (ModalContaBancaria.cshtml:118), sem mudar a altura da opção */ + '</span>'); }
  function chave(on, aria, txt, x) { return '<span ' + x + ' style="' + ST.ch + '"><button data-dc-tpl="4168" type="button" role="switch" aria-checked="' + on + '" aria-label="' + aria + '" style="' + ST.sw + ';background:' + (on ? 'var(--acao-primaria)' : 'var(--borda-campo)') + ';justify-content:' + (on ? 'flex-end' : 'flex-start') + '"><span data-dc-tpl="4169" style="' + ST.bol + '"></span></button><span data-dc-tpl="4170" style="' + ST.chT + '">' + txt + '</span></span>'; }
  function pinta(b, on) { b.setAttribute('aria-checked', String(on)); b.style.background = on ? 'var(--acao-primaria)' : 'var(--borda-campo)'; b.style.justifyContent = on ? 'flex-end' : 'flex-start'; }
  var ST = null;
  /* os estilos são os da própria captura (rótulo, campo, escolha, chave), para a janela ficar igual às outras do cadastro */
  function estilos(sec) { var l = sec.querySelector('label'), r = sec.querySelector('[role=radio]'), g = sec.querySelector('[role=radiogroup]'), i = [].filter.call(sec.querySelectorAll('label > input'), function (x) { return x.style.display !== 'none'; })[0],
    w = sec.querySelector('[role=switch]'), sa = function (x) { return x ? x.getAttribute('style') || '' : ''; };
    if (!l || !r || !i || !w) return null;
    var r1 = r.cloneNode(); r1.style.background = 'var(--acao-primaria)'; r1.style.border = '1px solid var(--acao-primaria)'; r1.style.color = 'var(--texto-sobre-acao)'; r1.style.fontWeight = '700';
    var r0 = r.cloneNode(); if (r.getAttribute('aria-checked') === 'true') { var o = [].filter.call(g.querySelectorAll('[role=radio]'), function (x) { return x.getAttribute('aria-checked') !== 'true'; })[0]; if (o) r0 = o.cloneNode(); }
    var aj = [].filter.call(sec.querySelectorAll('label > span'), function (x) { return x !== l.querySelector('span') && !x.querySelector('[role=switch]') && /Entra marcada/.test(TX(x)); })[0];
    return { lab: sa(l).replace(/gap:[^;]*/, 'gap:calc(var(--espaco-4) + var(--espaco-2))'), sp: 'font-size:var(--texto-tamanho-13);font-weight:500;color:var(--texto-secundario)', inp: sa(i).replace(/display:\s*none;?/, ''), rg: sa(g), r0: sa(r0), r1: sa(r1), ch: sa(w.parentNode), sw: sa(w).replace(/background[^;]*;?|justify-content[^;]*;?/g, ''), bol: sa(w.firstElementChild), chT: sa(w.nextElementSibling), aj: 'font-size:var(--texto-tamanho-12);line-height:16px;color:var(--texto-secundario)' }; } /* 20/12 (D-135, 3b-2): rótulo 13/500 e texto de apoio 12, os das gavetas do Financeiro; o #455A64 e o #466C7F do pedido não têm token no DS (falta no DS), fica o --texto-secundario */
  /* OF-1 (D-115, 17/12; CBM:80-94, CBJ:898-939): «Tipo da conta no banco *» (Corrente ou Poupança, sem valor vale Corrente), só na conta corrente; a conta do Open Finance trava
     instituição, tipo da conta no banco e modalidade, com a frase da produção e a agência e a conta do banco; a conta do AuvoPay pede a instituição (CBJ:904-911) */
  /* 20/12 (D-135, 3b-2, pedido do PO): os campos em grupos, cada um um cartão com título 16/600, como a gaveta da fatura («Para quem»): Identificação (Tipo, Descrição, Conta padrão,
     Status), Dados do banco (Instituição, Tipo da conta no banco, Modalidade, Agência, Conta e dígito, CNPJ), Extrato (Origem do extrato e, no Open Finance, a situação da conexão) e Saldo inicial.
     Campo curto em meia largura, lado a lado; abaixo de 720 px, uma coluna. O aviso do Open Finance aparece uma vez, no alto de «Dados do banco». Os nomes, as regras e as mensagens não mudam */
  var CX = 'margin:0;padding:var(--espaco-16);background:var(--fundo-superficie);border:1px solid var(--borda-linha);border-radius:var(--canto-card)', H3 = 'margin:0;font-size:var(--texto-tamanho-16);line-height:24px;font-weight:600;color:var(--texto-principal)',
    G2 = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--espaco-16)', AV = 'margin:0;padding:var(--espaco-8) var(--espaco-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-small);background:var(--fundo-app);font-size:var(--texto-tamanho-12);line-height:16px;color:var(--texto-secundario)';
  function cartao(t, corpo, so, corr) { return '<section data-cb-grupo="' + t + '"' + (so ? ' data-cb-corr="flex"' + (corr ? '' : ' hidden') : '') + ' style="display:' + (so && !corr ? 'none' : 'flex') + ';flex-direction:column;gap:var(--espaco-16);' + CX + '"><h3 style="' + H3 + '">' + t + '</h3>' + corpo + '</section>'; }
  function g2(h, x) { return '<div data-cb-g2' + (x || '') + ' style="' + G2 + '">' + h + '</div>'; }
  function html(v, m) {
    var corr = v.tipo === CORR, tr = !m.novo && !!M.of && M.of.conectada(m.nome), i = ' style="' + ST.inp + '"', ro = tr ? ' readonly' : '', sgOf = m.of && m.of.on === OFN && !m.of.mig, sit = m.of && m.of.ed && M.of.descreve && M.of.descreve(m.nome);
    return '<style>#ccsec-cb1{container-type:inline-size}#ccsec-cb1 [data-of-pil]{display:inline-block;padding:var(--espaco-2) var(--espaco-8);border-radius:var(--md-sys-shape-corner-full);font-size:var(--texto-tamanho-12);font-weight:600}@container (max-width:719px){#ccsec-cb1 [data-cb-g2],#ccsec-cb1 [data-cb-sg]{grid-template-columns:minmax(0,1fr)!important}}</style>' +
      cartao('Identificação', g2(grupo('Tipo *', [CORR, 'Caixa'], v.tipo, !m.novo)) +
        rot('Descrição *', '<input data-dc-tpl="4161" data-cb-desc placeholder="Nome da conta bancária" value="' + esc(v.desc) + '"' + i + '>') +
        g2('<div data-cb-corr="block"' + (corr ? '' : ' hidden') + ' style="display:' + (corr ? 'block' : 'none') + '">' +
          rot('Conta padrão', '<input data-dc-tpl="4161" readonly value="' + (v.pad ? 'Sim' : 'Não') + '" style="display:none">' + chave(v.pad, 'Conta padrão', v.pad ? 'Sim' : 'Não', 'data-ds-candidato="Chave liga/desliga"') + '<span style="' + ST.aj + '">Entra marcada na cobrança e no pagamento novos. Só uma conta é a padrão.</span>') + '</div>' +
          rot('Status', '<input readonly data-cb-st-v value="' + (v.ativa ? 'Ativa' : 'Inativa') + '" style="display:none">' + chave(v.ativa, 'Status', v.ativa ? 'Ativa' : 'Inativa', 'data-cb-st' + (m.auvo ? ' title="A conta do AuvoPay muda pela página do AuvoPay"' : '')), ''))) +
      cartao('Dados do banco', (tr ? '<p role="note" data-cb-of-trava style="' + AV + '">' + esc(M.of.travado(m.nome)) + '</p>' : '') +
        rot('Instituição financeira' + (m.auvo ? ' *' : ''), '<select data-dc-tpl="4161" data-cb-inst' + (tr ? ' disabled' : '') + i + '><option value="">Selecione a instituição financeira</option>' + BANCOS.concat(v.inst && BANCOS.indexOf(v.inst) < 0 ? [v.inst] : []).map(function (b) { return '<option' + (b === v.inst ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select>') +
        g2(grupo('Tipo da conta no banco *', ['Corrente', 'Poupança'], v.tb || 'Corrente', tr) + grupo('Modalidade da conta *', [PJ, 'Pessoa Física'], v.mod || PJ, tr)) +
        /* D-114: Agência, Conta e dígito e CNPJ, opcionais e só na conta corrente. Na Caixa, cada campo fica hidden (vis, abaixo) */
        g2(rot('Agência', '<input data-dc-tpl="4161" data-cb-ag placeholder="Ex.: 3421-7" value="' + esc(v.ag || '') + '"' + i + ro + (corr ? '' : ' hidden') + '>') +
          rot('Conta e dígito', '<input data-dc-tpl="4161" data-cb-cc placeholder="Ex.: 12345-6" value="' + esc(v.cc || '') + '"' + i + ro + (corr ? '' : ' hidden') + '>') +
          rot('CNPJ da conta', '<input data-dc-tpl="4161" data-cb-cnpj placeholder="00.000.000/0000-00" value="' + esc(v.cnpj || '') + '"' + i + (corr ? '' : ' hidden') + '>'), ' data-cb-d114'), 1, corr) +
      (m.of ? cartao('Extrato', ofHtml(m.of, i) + (sit ? '<div style="display:flex;flex-direction:column;gap:calc(var(--espaco-4) + var(--espaco-2))"><span style="' + ST.sp + '">Situação da conexão</span><span>' + M.of.origem(m.nome, false, false) + '</span></div>' : ''), 1, corr) : '') +
      '<section data-cb-grupo="Saldo inicial" data-cb-sg' + (sgOf ? ' hidden' : '') + ' style="display:' + (sgOf ? 'none' : 'grid') + ';grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--espaco-16);' + CX + '"><h3 style="' + H3 + ';grid-column:1/-1">Saldo inicial</h3>' +
        rot('Saldo inicial da conta', '<input data-dc-tpl="4161" data-cb-saldo placeholder="Digite o saldo" value="' + esc(v.saldo) + '"' + i + '>') +
        rot('Data do saldo', '<input data-dc-tpl="4161" data-cb-data type="date" placeholder="Digite a data" value="' + esc(v.data) + '"' + i + '>') + '</section>'; }
  /* US-12 (OF-2, D-115): a origem do extrato da conta nova; o texto e as regras vêm do open-finance.js (M.of.form, com as linhas da produção) */
  var OFN = 'Open Finance';
  /* OF-3a (US-13): na edição da conta com Open Finance (F.ed), só a origem: a criada pela conta conectada não troca de origem; a migrada pode voltar para Arquivo OFX, com o texto
     da volta (CCO:142-165, :182-185); sem a permissão, a troca não aparece (CCO:157-165). Na conta com OFX que pode migrar (F.mig), o mesmo bloco da conta nova, com o texto da migração,
     a conta conectada só do banco da conta e o ponto de corte fixo quando há OFX (CCO:383-410, :563-624); o Migrar da página traz o aviso no alto (CCO:587-591) */
  function ofHtml(F, i) { var on = F.on === OFN, L = F.lista, f = M.of.form;
    if (F.ed) return '<div data-cb-corr="flex" data-cb-of="" style="flex-direction:column;gap:var(--md-sys-space-8);display:flex">' + grupo('Origem do extrato', F.cri || !F.pode ? [OFN] : [OFN, 'Arquivo OFX'], OFN) + '<span data-cb-of-aj style="' + ST.aj + '"></span></div>';
    return '<div data-cb-corr="flex" data-cb-of="" style="flex-direction:column;gap:var(--md-sys-space-8);display:flex">' + (F.pedido ? '<div class="ds-faixa-aviso" data-ds="Faixa de aviso" data-ds-escopo="bloco" role="status" data-cb-of-mig style="margin:0"><div class="ds-faixa-aviso-tx"><p>' + esc(f.avisoMig) + '</p></div></div>' : '') + grupo('Origem do extrato', [OFN, 'Arquivo OFX'], F.on) +
      '<span data-cb-of-aj style="' + ST.aj + '">' + esc(on ? (F.mig ? f.ajMig : f.ajOf) : f.ajOfx) + '</span><div data-cb-of-bl' + (on ? '' : ' hidden') + ' style="flex-direction:column;gap:var(--md-sys-space-8);display:' + (on ? 'flex' : 'none') + '">' +
      (L.length ? '<div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:var(--md-sys-space-12)">' +
        rot('Conta conectada *', '<select data-dc-tpl="4161" data-cb-of-k' + (on ? '' : ' hidden') + i + '><option value="">Escolha a conta conectada</option>' + L.map(function (d) { return '<option value="' + esc(d.ch) + '"' + (d.ch === F.pre ? ' selected' : '') + '>' + esc(f.rotulo(d)) + '</option>'; }).join('') + '</select>') +
        rot('Trazer lançamentos a partir de *', '<input data-dc-tpl="4161" data-cb-of-corte' + (on ? '' : ' hidden') + ' type="date" min="' + F.c.min + '" max="' + F.c.max + '" value="' + F.c.def + '"' + (F.c.fixo ? ' readonly' : '') + i + '>') + '</div><span style="' + ST.aj + '">' + esc(F.c.tx || f.ajCorte(F.c)) + '</span>'
      : '<div class="ds-faixa-aviso" data-ds="Faixa de aviso" data-ds-escopo="bloco" role="status" data-cb-of-sem style="margin:0"><div class="ds-faixa-aviso-tx"><p>' + esc(F.sem || f.sem) + '</p></div><button type="button" class="ds-faixa-aviso-ir" data-cb-of-abrir>Abrir Open Finance</button></div>') + '</div></div>'; }
  function ofD(as) { var m = as._cbm, s = campo(as, 'of-k'); return m.of && s ? m.of.lista.filter(function (d) { return d.ch === s.value; })[0] || null : null; }
  function ofOn(as) { return !!as._cbm.of && !as._cbm.of.ed && le(as).tipo === CORR && /^Open Finance/.test(marcado(as, 'Origem do extrato')); }
  /* um grupo de escolha marcado de fora (a conta conectada traz o tipo no banco e a modalidade) e travado ou solto */
  function marca(as, r, t, trava) { var g = grupoDe(as, r); if (!g) return; [].forEach.call(g.querySelectorAll('[role=radio]'), function (o) { var on = t ? TX(o) === t : o.getAttribute('aria-checked') === 'true';
      if (t) { o.setAttribute('aria-checked', String(on)); o.style.cssText = on ? ST.r1 : ST.r0; } o.disabled = trava; if (trava && !on) o.style.cssText = ST.r0 + ';opacity:var(--md-sys-state-disabled-content-opacity);cursor:not-allowed'; else if (!trava) o.style.cssText = on ? ST.r1 : ST.r0; });
    if (t && g.previousElementSibling) g.previousElementSibling.value = t; ofCor(g); }
  /* D-139, ajuste: o símbolo do Open Finance fica branco na opção selecionada (fundo preenchido) e colorido nas outras, como a produção */
  function ofCor(g) { var L = window.MOTOR_EXT.ofLogo; if (L) [].forEach.call(g.querySelectorAll('[role=radio] [data-of-logo]'), function (i) { var d = document.createElement('div'); d.innerHTML = L(16, 18, '', i.closest('[role=radio]').getAttribute('aria-checked') === 'true'); i.src = d.firstChild.src; }); }
  function ofAplica(as) { var d = ofD(as), s = campo(as, 'inst'), tv = as.querySelector('[data-cb-of-trava2]'), tr = !!d && ofOn(as);
    if (tr) { s.value = BANCOS.filter(function (b) { return b.indexOf(d.codigo + ' ') === 0; })[0] || ''; limpa(s); }
    s.disabled = tr; ['ag', 'cc'].forEach(function (k) { var c = campo(as, k); if (!c) return; if (tr) c.value = k === 'ag' ? d.ag : d.num; else if (c.readOnly) c.value = ''; c.readOnly = tr; }); marca(as, 'Tipo da conta no banco *', tr ? d.tb : '', tr); marca(as, 'Modalidade da conta *', tr ? (d.pf ? 'Pessoa Física' : PJ) : '', tr);
    if (tr && !tv) { tv = document.createElement('p'); tv.setAttribute('role', 'note'); tv.setAttribute('data-cb-of-trava2', ''); tv.style.cssText = AV; var h = as.querySelector('[data-cb-grupo="Dados do banco"] > h3'); h.parentNode.insertBefore(tv, h.nextSibling); } /* 20/12 (D-135): uma vez, no alto do grupo */ if (tv) { if (tr) tv.textContent = M.of.form.trava(d); else tv.remove(); } }
  function ofVis(as) { if (!as._cbm || !as._cbm.of) return; if (as._cbm.of.ed) { var a0 = as.querySelector('[data-cb-of-aj]'); if (a0) { a0.textContent = /^Arquivo OFX/.test(marcado(as, 'Origem do extrato')) ? M.of.form.ajVolta : ''; a0.hidden = !a0.textContent; } return; }
    var on = ofOn(as), aj = as.querySelector('[data-cb-of-aj]'), bl = as.querySelector('[data-cb-of-bl]'), sg = as.querySelector('[data-cb-sg]');
    if (on === as._ofOn) return; as._ofOn = on; aj.textContent = /^Open Finance/.test(marcado(as, 'Origem do extrato')) ? (as._cbm.of.mig ? M.of.form.ajMig : M.of.form.ajOf) : M.of.form.ajOfx;
    bl.hidden = !on; bl.style.display = on ? 'flex' : 'none'; [campo(as, 'of-k'), campo(as, 'of-corte')].forEach(function (c) { if (c) c.hidden = !on; }); /* o 10e só deixa de cobrar o campo com * que está hidden ele mesmo */ if (!as._cbm.of.mig) { sg.hidden = on; sg.style.display = on ? 'none' : 'grid'; } /* na migração o saldo inicial fica: o acerto é do Conferir saldos (US-13) */
    if (on && !as._cbm.of.mig) { campo(as, 'saldo').value = ''; campo(as, 'data').value = ''; limpa(campo(as, 'saldo')); limpa(campo(as, 'data')); pede(as); } ofAplica(as); }
  /* abre: Nova (o tipo vem em Conta corrente), Editar do cadastro (a linha clicada) ou Editar da Conciliação (FX.cbEd) */
  function modo(as) { var t = (A.E().tela || {}).id || '', x = cbx(), ed = t === 'conciliacao' && x && x.FX.cbEd, pri = as.querySelector('[data-v1ab-pri]'), novo = ed ? false : !!pri && /^Criar /.test(TX(pri)),
    k = as.getRootNode()._crc, l = k && document.querySelector('#conteudo [data-aj-k="' + k + '"]'), al = as.getAttribute('aria-label') || '', u = S.ult && Date.now() - S.ult.t < 5000 && linhaK(S.ult.k);
    if (!novo && !ed && !l && u && u._cbo && !u._v) { k = S.ult.k; l = document.querySelector('#conteudo [data-aj-k="' + k + '"]'); } /* a linha que veio da Conciliação ou do Open Finance não tem captura própria: vale a linha clicada */
    nome = novo ? '' : ed ? ed.nome : l ? (l.getAttribute('data-aj-msg') || '').replace(/^Editar · /, '') : REN[NOMES[al] || al] || NOMES[al] || al; /* REN: a conta do exemplo já renomeada abre com o nome novo */ /* a conta criada nesta sessão: a linha pela chave que o 10f guarda na janela (sr._crc); a do exemplo: o nome da captura */
    var ln = novo ? null : linhaK(k); return { novo: novo, nome: nome, ln: ln, cad: t === 'cadastro-contas-bancarias', /* D-153: só o cadastro de Configurações; da forma de pagamento (outra tela «cadastro-») a conta entra nas duas listas */ auvo: !novo && auvo(nome), ativa0: !novo && (dadosL(ln, nome) || {}).ativa !== false }; }
  function monta(sr) {
    var as = sr.querySelector('aside[data-aba-cad]'), sec = as && as.querySelector('#ccsec-cb1'), g = sec && sec.querySelector('[role=radiogroup][aria-label="Tipo *"]');
    if (!g || as.hasAttribute('data-cb-form') || !/Conta corrente/.test(TX(g))) /* a escolha da captura, que o html() troca */ return !!(as && as.hasAttribute('data-cb-form'));
    ST = ST || estilos(sec); if (!ST) return false;
    var m = modo(as), o = dadosL(m.ln, m.nome) || {}, v = m.novo ? { tipo: CORR, tb: 'Corrente', desc: '', pad: false, inst: '', ag: '', cc: '', cnpj: '', saldo: '', data: '', mod: PJ, ativa: true }
      : { tipo: o.tipo || (/^Caixa/.test(m.nome) ? 'Caixa' : CORR), tb: o.tb || 'Corrente', desc: m.nome, pad: !!o.pad, inst: o.inst || '', ag: o.ag || '', cc: o.cc || '', cnpj: o.cnpj || '', saldo: o.saldo || '', data: o.data || '', mod: o.mod || PJ, ativa: o.ativa !== false };
    if (m.novo && M.of && M.of.form && M.of.pode()) { var L = M.of.form.lista(), pre = M.of.form.pre(); m.of = { lista: L, pre: pre, on: pre || L.length ? OFN : 'Arquivo OFX', c: M.of.form.corte() }; }
    else if (!m.novo && v.tipo === CORR && M.of && M.of.form && M.of.form.entrada) { if (M.of.conectada(m.nome)) m.of = { ed: true, cri: M.of.form.entrada(m.nome) === 'Criada', pode: M.of.pode(), on: OFN };
      else if (M.of.form.podeMigrar(m.nome)) { var mg = M.of.form.mig(m.nome, v.inst, v.data); if (!mg.c.nao) m.of = { mig: true, lista: mg.lista, pre: '', pedido: mg.pedido, on: mg.pedido ? OFN : 'Arquivo OFX', c: mg.c, sem: mg.sem }; } }
    as.setAttribute('data-cb-form', ''); as._cbm = m;
    /* D-153 (21/12): as abas «Saldo» e «Atividades» de qualquer caminho (Conciliação, AuvoPay, forma de pagamento): o motor (05g) só as montava com a tela de Configurações aberta */
    if ((A.E().tela || {}).id !== 'cadastro-contas-bancarias' && M.cadSec) M.cadSec(sr, 'cadastro-contas-bancarias', m.novo ? '' : m.nome);
    /* D-146, ajuste 2 da conferência (20/12): o «Migrar para Open Finance» do ⋮ abre a gaveta já no bloco Extrato, com o foco no «Open Finance»; antes abria no alto, em Identificação, e a migração ficava fora da tela */
    if (m.of && m.of.pedido) (function vai(k) { var x = as.querySelector('[data-cb-of]'), g = x && [].filter.call(x.querySelectorAll('[role=radio]'), function (o) { return /^Open Finance/.test(TX(o)); })[0]; if (!g) { if (k < 20) setTimeout(function () { vai(k + 1); }, 60); return; }
      var c = x.closest('section') || x; c.scrollIntoView({ block: 'start' }); g.focus({ preventScroll: true }); })(0);
    /* D-114 (item 18): as abas da captura ficam (de 10 a 14/12 a tablist saía aqui). A aba «Saldo» mostra, só leitura, o saldo inicial e a data de «A conta» (um valor só,
       que se edita lá, como a produção, CB-6) e o saldo atual, o mesmo da lista e da Conciliação; na conta nova, o atual é o saldo inicial digitado */
    new MutationObserver(function () { var p = as.querySelector('[data-cadsec="Saldo"]'); if (!p) return; var w = le(as), sd = m.novo ? null : saldoDe(m.nome, m.ln), d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(w.data || ''),
      vv = { 'Saldo inicial': w.saldo || '', 'Data do saldo inicial': d ? d[3] + '/' + d[2] + '/' + d[1] : '', 'Saldo atual': sd != null ? brl(sd) : dinOk(w.saldo) ? brl(num(w.saldo)) : '' };
      [].forEach.call(p.querySelectorAll('.cr-c'), function (c) { var x = c.querySelector('input'), k = TX(c.querySelector('.lb, label, span') || c), q = Object.keys(vv).filter(function (r) { return k.indexOf(r) === 0; })[0]; if (!x || !q) return;
        if (!x.readOnly) x.readOnly = true; if (x.value !== vv[q]) x.value = vv[q]; }); }).observe(as, { childList: true, subtree: true });
    if (!m.novo) { var de = as.getAttribute('aria-label'), w = document.createTreeWalker(as, 4), n; if (/^Editar /.test(de || '')) de = ''; /* FIN-JUNTA-2 (10/12): o 10l-editar-topo da prévia já pôs o verbo («Editar conta bancária») no rótulo; ele não é o nome antigo, e trocá-lo punha o nome da conta no título */ as.setAttribute('aria-label', m.nome);
      while ((n = w.nextNode())) if (n.data.trim() && n.data.trim() === de && de !== m.nome && !(n.parentNode && n.parentNode.closest('[role=tab]'))) n.data = m.nome; /* 20/12 (conferência sob a D-113): a aba da conta digital fica com o nome dela; só o nome da conta muda */ else if (/^Nova conta bancária$/.test(n.data.trim())) n.data = 'Editar conta bancária';
      [].forEach.call(as.querySelectorAll('[data-topo-cab] [role=switch][aria-label="Ativo"]'), function (b) { b.parentNode.remove(); }); /* o Status fica no formulário, como na produção (CBM:90-105) */
      /* 10/12 (volta da conferência, itens 3 e 5): o cabeçalho diz o tipo do formulário (a conta do AuvoPay, «Conta corrente · AuvoPay», como a linha da lista, CB-11) e o saldo da Conciliação, o mesmo da lista e do «Atenção!» */
      [].forEach.call(as.querySelectorAll('[data-dc-tpl="4119"]'), function (p) { var r = TX(p.querySelector('[data-dc-tpl="4121"]')), b = p.querySelector('[data-dc-tpl="4120"]'), al = b && (b.querySelector('.sc-interp') || b), sd;
        if (al && r === 'Tipo') al.textContent = v.tipo + (m.auvo ? ' · AuvoPay' : ''); else if (al && r === 'Saldo' && (sd = saldoDe(m.nome, m.ln)) != null) al.textContent = brl(sd); }); }
    sec.innerHTML = html(v, m); sec.style.display = 'flex'; sec.style.flexDirection = 'column'; sec.style.gap = 'var(--espaco-24)';
    if (m.of && m.novo) { var ro = [].filter.call(sec.querySelectorAll('[role=radiogroup][aria-label="Origem do extrato"] [role=radio]'), function (o) { return TX(o) === OFN; })[0]; if (ro) ro.insertAdjacentHTML('beforeend', '<span data-cb-of-rec style="margin-left:var(--md-sys-space-8);padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-full);background:var(--sucesso-bg);color:var(--sucesso-texto);font-size:var(--md-sys-typescale-label-small-size);font-weight:600">Recomendado</span>'); as._ofOn = m.of.on === OFN; ofAplica(as); }
    if (m.of && !m.novo) { as._ofOn = m.of.ed ? null : m.of.on === OFN; if (m.of.ed) ofVis(as); else ofAplica(as); }
    [].forEach.call(sec.querySelectorAll('input:not([readonly]), select'), function (c) { c.defaultValue = c.value; if (c.tagName === 'SELECT') [].forEach.call(c.options, function (o) { o.defaultSelected = o.selected; }); });
    [].forEach.call(sec.querySelectorAll('input, select, [role=radiogroup], [role=switch]'), function (c) { c._crc = 1; }); /* o item criado nesta sessão já vem preenchido daqui: o 10f (crcEnche) não o reescreve */
    pede(as);
    new MutationObserver(function () { vis(as); ofCor(sec); }).observe(sec, { attributes: true, attributeFilter: ['aria-checked'], subtree: true });
    return true; }
  /* os campos só da conta corrente somem na Caixa (CBJ:139-145); a conta padrão volta desmarcada */
  function vis(as) { var c = le(as).tipo === CORR; [].forEach.call(as.querySelectorAll('[data-cb-corr]'), function (x) { x.hidden = !c; x.style.display = c ? x.getAttribute('data-cb-corr') : 'none'; });
    [].forEach.call(as.querySelectorAll('[data-cb-d114] input'), function (x) { x.hidden = !c; }); ofVis(as);
    [].forEach.call(as.querySelectorAll('[data-cb-m]'), function (m) { var l = m.closest('label'), i = l && l.querySelector('input,select,textarea'); if (l && (l.hidden || l.closest('[hidden]') || (i && i.hidden))) limpa(i || m); }); } /* 20/12: o campo que some leva junto a mensagem dele (a conta conectada, ao trocar para Caixa ou Arquivo OFX) */
  function campo(as, k) { return as.querySelector('[data-cb-' + k + ']'); }
  function grupoDe(as, r) { return as.querySelector('[role=radiogroup][aria-label="' + r + '"]'); }
  function marcado(as, r) { var g = grupoDe(as, r), o = g && g.querySelector('[role=radio][aria-checked=true]'); return o ? TX(o) : ''; }
  function le(as) { var tipo = marcado(as, 'Tipo *'), c = tipo === CORR, p = as.querySelector('[role=switch][aria-label="Conta padrão"]'), s = as.querySelector('[data-cb-st] [role=switch]');
    return { tipo: tipo, tb: c ? marcado(as, 'Tipo da conta no banco *') || 'Corrente' : '', desc: campo(as, 'desc').value.trim(), pad: c && !!p && p.getAttribute('aria-checked') === 'true', inst: c ? campo(as, 'inst').value : '', ag: c ? campo(as, 'ag').value.trim() : '', cc: c ? campo(as, 'cc').value.trim() : '', cnpj: c ? campo(as, 'cnpj').value.trim() : '', saldo: campo(as, 'saldo').value.trim(), data: campo(as, 'data').value,
      mod: marcado(as, 'Modalidade da conta *'), ativa: !s || s.getAttribute('aria-checked') === 'true' }; }
  /* um pede o outro: o rótulo ganha o * (CBJ:155-167) */
  function pede(as) { var s = campo(as, 'saldo'), d = campo(as, 'data'), poe = function (c, on) { var sp = c.closest('label').querySelector('span'), t = TX(sp).replace(/ \*$/, ''); sp.textContent = on ? t + ' *' : t; };
    poe(d, num(s.value) !== 0); poe(s, !!d.value); }
  function erro(c, t) { var l = c.closest('label'), mm = l.querySelector('[data-cb-m]'); if (!mm) { mm = document.createElement('div'); mm.setAttribute('data-cb-m', ''); mm.setAttribute('data-eds-m', ''); /* 20/12: o marcador comum da mensagem de campo (motor/10e), para quem lê a tela achar o campo que falta */ mm.className = 'ds-campo-erro'; mm.id = 'cb-m-' + (++erro.n);
    mm.style.cssText = 'font-size:var(--md-sys-typescale-label-medium-size);color:var(--risco-texto);font-weight:600'; l.appendChild(mm); } mm.textContent = t; c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', mm.id); }
  erro.n = 0;
  function limpa(c) { var l = c && c.closest('label'), mm = l && l.querySelector('[data-cb-m]'); if (mm) mm.remove(); if (c) { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); } }
  function confere(as, v) { var m = as._cbm, r = [], d = campo(as, 'desc'), p = as.querySelector('[role=switch][aria-label="Conta padrão"]');
    [d, campo(as, 'saldo'), campo(as, 'data'), campo(as, 'inst'), p, campo(as, 'of-k'), campo(as, 'of-corte')].forEach(limpa);
    if (ofOn(as)) { var ok = campo(as, 'of-k'), oc = campo(as, 'of-corte'), cc = m.of.c; /* CCO:710-723 */
      if (!ofD(as)) r.push([ok || grupoDe(as, 'Origem do extrato'), m.of.mig ? M.of.form.escolhaMig : 'Escolha a conta conectada que vira esta conta no Auvo.']);
      else if (!oc.value || oc.value < cc.min || oc.value > cc.max) r.push([oc, M.of.form.foraCorte(cc)]); }
    if (!v.desc) r.push([d, 'Preencha descrição.']); else if (v.desc.length > 100) r.push([d, 'Nome deve ter no máximo 100 caracteres.']);
    if (m.auvo && v.tipo === CORR && !v.inst) r.push([campo(as, 'inst'), 'Preencha instituição financeira.']); /* OF-1: a conta do AuvoPay pede a instituição (CBJ:904-911, :937-938) */
    if (v.saldo && !dinOk(v.saldo)) r.push([campo(as, 'saldo'), 'Saldo inicial da conta inválido: use só números, com vírgula para os centavos.']);
    else if (num(v.saldo) !== 0 && !v.data) r.push([campo(as, 'data'), 'Preencha data do saldo.']);
    if (v.data && !v.saldo) r.push([campo(as, 'saldo'), 'Preencha saldo inicial da conta.']);
    if (v.pad && Object.keys(CB).some(function (k) { return k !== m.nome && CB[k].pad; })) r.push([p, 'É permitido apenas uma conta padrão']); /* CBH:164-169 e :366-371 */
    r.forEach(function (x) { erro(x[0], x[1]); }); if (r.length) { r[0][0].focus(); if (r[0][0].scrollIntoView) r[0][0].scrollIntoView({ block: 'center' }); } return !r.length; }

  /* ----- salvar ----- */
  function salva(as, b) { var m = as._cbm, v = le(as); if (!confere(as, v)) return;
    var fim = function (tx) { var g = grava(m, v); if (m.cad) { S.passa = true; try { b.click(); } finally { S.passa = false; } if (m.novo && g) presa(g, v.desc); var x0 = cbx(); if (x0) { sinc(); x0.desenha(); } } else { var x = cbx(); if (x) { x.FX.cbEd = null; x.fecha(); x.desenha(); } } M.aviso(tx); };
    if (!m.novo && m.ativa0 && !v.ativa) return atencao(m, v, fim);
    if (!m.novo && !m.ativa0 && v.ativa && M.of && M.of.voltou) { var f1 = fim; fim = function (tx) { f1(tx); M.of.voltou(m.nome); }; } /* US-15, cenários 09 e 10: a reativada volta pela conexão */
    if (m.of && m.of.ed && !m.of.cri && /^Arquivo OFX/.test(marcado(as, 'Origem do extrato'))) { if (!M.of.pode()) return; var fv = fim; return M.of.form.confirmaVolta(m.nome, function () { fv(M.of.form.volta(m.nome)); }); } /* a volta (CCO:722-751) */
    var od = ofOn(as) && ofD(as), oc0 = od && campo(as, 'of-corte'); if (od) { var f0 = fim; fim = function () { f0(m.of.mig ? M.of.form.migrado(od, v.desc, oc0.value) : M.of.form.salvo(od, v.desc)); if ((A.E().tela || {}).id === 'open-finance' && M.of.pagina) M.of.pagina(); }; }
    fim(m.novo ? 'Conta adicionada com sucesso!' : 'Conta atualizada!'); }
  /* a conta também entra (ou muda de nome) na lista da Conciliação e na escolha de conta dos lançamentos; inativa, sai da escolha (feature, «inativar…»: «deixará de aparecer … nos novos lançamentos») */
  function grava(m, v) { var nome = v.desc, o = m.novo ? { ab: 0, fp: 0, em: 0 } : dadosL(m.ln, m.nome) || { ab: 0, fp: 0, em: 0 }; if (!m.novo && nome !== m.nome && CB[m.nome] === o) delete CB[m.nome];
    if (!m.novo && nome !== m.nome && M.of && M.of.renomeia) M.of.renomeia(m.nome, nome);
    if (!m.novo && nome !== m.nome) { linhas().forEach(function (l) { if (l.t === m.nome && !l._v) l.t = nome; }); var ach = false; Object.keys(REN).forEach(function (q) { if (REN[q] === m.nome) { REN[q] = nome; ach = true; } }); if (!ach) REN[m.nome] = nome; } /* a linha do exemplo; a criada nesta sessão o 10f (crcMuda) já renomeia */
    Object.assign(o, { tipo: v.tipo, tb: v.tb, inst: v.inst, ag: v.ag, cc: v.cc, cnpj: v.cnpj, mod: v.mod, pad: v.pad, saldo: v.saldo && brl(num(v.saldo)), data: v.data, ativa: v.ativa });
    if (!CB[nome] || (!m.novo && !(m.ln && m.ln._cbo))) CB[nome] = o; /* o nome repetido fica com os dados na linha (presa, abaixo) */
    var x = cbx(); if (!x) return { o: o, c: null }; var cs = x.cs, c = m.novo ? null : contaL(m.ln, m.nome), i;
    if (m.novo) { var sd = brl(num(v.saldo)); c = { nome: nome, saldos: [['Saldo no banco', sd], ['Saldo no sistema', sd], ['Diferença', 'R$ 0,00']], secoes: [] }; cs.push(c); if (!x.CB[nome]) x.CB[nome] = { tipo: v.tipo, tb: v.tb, ed: 'Editar' }; } /* sempre uma conta nova, mesmo com o nome de outra */
    else if (c && nome !== m.nome) { var resta = cs.some(function (k) { return k !== c && (k.nome || k.t) === m.nome; }); c.nome = nome; x.CB[nome] = x.CB[nome] || x.CB[m.nome] || { tipo: v.tipo };
      if (!resta) { delete x.CB[m.nome]; if ((i = x.FC.indexOf(m.nome)) >= 0) x.FC[i] = nome; } }
    if (x.CB[nome]) { x.CB[nome].tipo = v.tipo; x.CB[nome].tb = v.tb; } /* OF-1: o tipo no banco vai ao título da conciliação e à lista dela */
    i = x.FC.indexOf(nome); if (v.ativa && i < 0) x.FC.push(nome); else if (!v.ativa && i >= 0) x.FC.splice(i, 1);
    /* a conta criada fora do cadastro de Configurações (o «+ Nova conta bancária» da Conciliação e o «+ Criar conta no Auvo» do Open Finance) entra também na lista do cadastro:
       na produção as duas são a mesma lista (CBI; conciliacao.feature, «as duas telas mostram a mesma lista»). As células se refazem pela conta (celulas, abaixo) */
    if (m.novo && !m.cad) { var L = linhas(), l0 = L[0] || {}; L.push({ t: nome, s: v.tipo === 'Caixa' ? 'Caixa' : CORR, ic: l0.ic, d: ['', v.tb, v.ativa ? 'Ativa' : 'Inativa', '', '', brl(num(v.saldo))], acao: ['Editar'], mais: true, _cbc: c, _cbo: o }); }
    return { o: o, c: c }; }
  /* a linha que o 10f acabou de criar (a última com o nome, ainda sem conta presa) fica com a conta e os dados dela */
  function presa(g, nome) { var L = linhas(); for (var j = L.length - 1; j >= 0; j--) if (L[j].t === nome && !L[j]._cbc && L[j]._v) { L[j]._cbc = g.c; L[j]._cbo = g.o; return; } }
  /* 12/12: encadeado, porque o config-validacoes.js (Nova inutilização) usa o mesmo gancho */
  var EA0 = M.edsAntes; M.edsAntes = function (sr, b) { var as = sr.querySelector('aside[data-cb-form]'); if (!as || S.passa) return EA0 && !as ? EA0.apply(this, arguments) : false; salva(as, b); return true; };

  /* ----- «Atenção!» ao inativar (CBJ:552-688) ----- */
  function veu(tit, corpo, rod, papel) { fechaVeu(); var de = document.activeElement; while (de && de.shadowRoot && de.shadowRoot.activeElement) de = de.shadowRoot.activeElement;
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-cb-veu=""><section class="ds-dialogo" role="' + (papel || 'alertdialog') + '" aria-modal="true" aria-labelledby="cb-dl-tt" aria-describedby="cb-dl-tx" data-ds="Diálogo de confirmação"><h2 class="ds-dialogo-tt" id="cb-dl-tt">' + esc(tit) + '</h2>' + corpo + '<footer class="ds-dialogo-rod">' + rod + '</footer></section></div>');
    var v = document.querySelector('[data-cb-veu]'); v._de = de; var f = v.querySelector('[data-cb-x]'); if (f) f.focus(); return v; }
  function fechaVeu() { var v = document.querySelector('[data-cb-veu]'); if (!v) return; var de = v._de; v.remove(); if (de && de.isConnected && de.focus) de.focus(); }
  function atencao(m, v, fim) { var o = dadosL(m.ln, m.nome) || {}, ab = o.ab || 0, fp = o.fp || 0, em = Math.min(o.em || 0, ab), pad = !!o.pad, liga = ab - em + fp, quer = liga > 0 || pad, x = cbx(),
    c = x && contaL(m.ln, m.nome), sd = c ? x.saldo(c) : num(o.saldo),
    outras = Object.keys(CB).filter(function (k) { return k !== m.nome && CB[k].ativa !== false && (!pad || CB[k].tipo === CORR); });
    var t = '<p class="ds-dialogo-tx" id="cb-dl-tx">' + esc('A conta ' + m.nome + ' será inativada e deixará de aparecer no Fluxo de Caixa, na Conciliação bancária e nos novos lançamentos.' + (sd ? ' O saldo de ' + brl(sd) + ' fica fora desses relatórios.' : '')) + '</p>';
    var oft = M.of && M.of.inativaTx ? M.of.inativaTx(m.nome) : ''; if (oft) t += '<p class="ds-dialogo-tx" data-of-inat="">' + esc(oft) + '</p>'; /* US-15 (OF-2): o parágrafo do Open Finance (listaContasOpenFinance.js:266-290) */
    if (liga) t += '<p class="ds-dialogo-tx">' + esc([ab - em && pl(ab - em, 'lançamento em aberto', 'lançamentos em aberto'), fp && pl(fp, 'forma de pagamento', 'formas de pagamento')].filter(Boolean).join(' e ') + (liga === 1 ? ' passará' : ' passarão') + ' para a conta escolhida abaixo.' + (pad ? ' Ela também passa a ser a conta padrão.' : '')) + '</p>';
    if (em) t += '<p class="ds-dialogo-tx">' + esc(em === 1 ? '1 lançamento com boleto ou Pix emitido fica nesta conta até ser pago.' : em + ' lançamentos com boleto ou Pix emitido ficam nesta conta até serem pagos.') + '</p>';
    if (quer && outras.length) t += '<div class="cr-c" data-cb-dest-c><label for="cb-dest">' + (liga ? 'Selecione a conta que vai recebê-los' : 'Selecione a nova conta padrão') + '</label><select id="cb-dest" data-cb-dest><option value="">Selecione</option>' + outras.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select><div class="m" id="cb-dest-m" hidden></div></div>';
    else if (quer) t += '<p class="ds-dialogo-tx">Não há outra conta ativa para receber os lançamentos e as formas de pagamento. Cadastre uma conta antes de inativar esta.</p><div class="cr-c"><div class="m" id="cb-dest-m" hidden></div></div>';
    var w = veu('Atenção!', t, '<button type="button" class="cr-b0" data-cb-x="">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-cb-inativa="">Inativar</button>');
    w._ok = function () { var s = w.querySelector('[data-cb-dest]'), mm = w.querySelector('#cb-dest-m'), diz = function (tx) { mm.textContent = tx; mm.hidden = false; mm.parentNode.classList.add('err'); if (s) { s.setAttribute('aria-invalid', 'true'); s.setAttribute('aria-describedby', 'cb-dest-m'); s.focus(); } };
      if (quer && !s) return diz('Cadastre outra conta ativa antes de inativar esta conta.'); if (quer && !s.value) return diz('Nenhuma conta selecionada');
      var d = s ? s.value : '', D = d && CB[d]; if (D) { D.ab = (D.ab || 0) + ab - em; D.fp = (D.fp || 0) + fp; if (pad) { D.pad = true; o.pad = false; v.pad = false; } o.ab = em; o.fp = 0; }
      fechaVeu(); if (oft) M.of.saiu(m.nome, 'inativar'); fim(liga ? 'Conta inativada. Os lançamentos em aberto e as formas de pagamento passaram para "' + d + '".' + (pad ? ' "' + d + '" passa a ser a conta padrão.' : '') : pad && d ? 'Conta inativada. "' + d + '" passa a ser a conta padrão.' : 'Conta inativada.'); }; }
  /* a conta do AuvoPay: a chave fica travada e a janela diz o caminho (D-49: o do 2.0, Cadastro › Financeiro › AuvoPay) */
  function auvoPay(ativa) { veu('Conta usada pelo AuvoPay', '<p class="ds-dialogo-tx" id="cb-dl-tx">' + (ativa ? 'Esta conta recebe os pagamentos do AuvoPay. Para inativá-la:' : 'Esta conta só volta a ficar ativa quando é escolhida no AuvoPay. Para ativá-la:') + '</p><ol class="ds-dialogo-tx" style="margin:0;padding-left:var(--md-sys-space-24)">' +
    (ativa ? ['Acesse Configurações > Cadastro > Financeiro > AuvoPay.', 'Em Conta bancária padrão, selecione outra conta e salve.', 'Volte a Configurações > Cadastro > Financeiro > Contas bancárias e inative esta conta.'] : ['Acesse Configurações > Cadastro > Financeiro > AuvoPay.', 'Em Conta bancária padrão, selecione esta conta e salve.']).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>',
    '<button type="button" class="cr-b1" data-cb-x="">Fechar</button>', 'dialog'); }

  /* ----- os cliques e o que se digita ----- */
  function daqui(e) { var g = e.composedPath && e.composedPath()[0], as = g && g.closest && g.closest('aside[data-cb-form]'); return as ? [g, as] : null; }
  function troca(as, o) { var g = o.closest('[role=radiogroup]'), on = g.querySelector('[role=radio][aria-checked=true]'); if (o === on || o.disabled) return; if (on) { on.setAttribute('aria-checked', 'false'); on.style.cssText = ST.r0; } o.setAttribute('aria-checked', 'true'); o.style.cssText = ST.r1; ofCor(g);
    suja(g.previousElementSibling, TX(o)); }
  function suja(i, val) { if (!i) return; i.value = val; i.dispatchEvent(new Event('input', { bubbles: true, composed: true })); } /* conta como alteração («Descartar alterações?», 05-acoes-fluxo) */
  window.addEventListener('click', function (e) { var v = document.querySelector('[data-cb-veu]'), g = e.target;
    if (v) { if (g.closest('[data-cb-x]') || g === v) { e.stopImmediatePropagation(); fechaVeu(); } else if (g.closest('[data-cb-inativa]')) { e.stopImmediatePropagation(); v._ok(); } return; }
    var x = daqui(e); if (!x) return; var as = x[1], m = as._cbm, b;
    if ((b = x[0].closest('[data-v1-abre-nova="AJ-EXCLUIR"]')) && m.cad && !m.novo) { e.stopImmediatePropagation(); e.preventDefault(); var xx = cbx(), n0 = m.nome; if (xx) { xx.fecha(); exclui(n0); } return; } /* o Excluir do rodapé é o da lista (sem Lixeira, D-47 item 39) */
    if ((b = x[0].closest('[data-cb-st]')) && (b = b.querySelector('[role=switch]'))) { /* o texto «Ativa»/«Inativa» ao lado também muda a chave, como o rótulo da produção (CBM:90-105) */ e.stopImmediatePropagation(); e.preventDefault(); var on = b.getAttribute('aria-checked') === 'true';
      if (m.auvo) return auvoPay(on); pinta(b, !on); b.nextElementSibling.textContent = on ? 'Inativa' : 'Ativa'; suja(as.querySelector('[data-cb-st-v]'), on ? 'Inativa' : 'Ativa'); return; }
    if ((b = x[0].closest('[data-cb-of-abrir]'))) { e.stopImmediatePropagation(); e.preventDefault(); var xo = cbx(); try { sessionStorage.setItem('of-de', (A.E().tela || {}).id || ''); } catch (er) { } if (xo) xo.fecha(); location.hash = '#open-finance'; return; } /* CCO:552-556 */
    if (m.cad) return; /* no cadastro de Configurações, as escolhas, a chave e o salvar são do motor (10e), com o gancho edsAntes */
    if ((b = x[0].closest('[role=radio]'))) { e.stopImmediatePropagation(); e.preventDefault(); troca(as, b); b.focus(); return; }
    if ((b = x[0].closest('[data-ds-candidato="Chave liga/desliga"] [role=switch]'))) { e.stopImmediatePropagation(); e.preventDefault(); var p = b.getAttribute('aria-checked') !== 'true'; pinta(b, p); b.nextElementSibling.textContent = p ? 'Sim' : 'Não'; suja(b.closest('label').querySelector('input'), p ? 'Sim' : 'Não'); limpa(b); return; }
    if ((b = x[0].closest('[data-v1ab-pri]'))) { e.stopImmediatePropagation(); e.preventDefault(); salva(as, b); } }, true);
  window.addEventListener('input', function (e) { var x = daqui(e), c = x && x[0]; if (!c) { c = e.target; if (c && c.matches && c.matches('[data-cb-dest]')) { var mm = document.getElementById('cb-dest-m'); if (mm) { mm.hidden = true; mm.parentNode.classList.remove('err'); } c.removeAttribute('aria-invalid'); } return; }
    if (c.hasAttribute('data-cb-of-k')) { limpa(c); ofAplica(x[1]); return; }
    if (c.hasAttribute('data-cb-saldo') || c.hasAttribute('data-cb-data')) { pede(x[1]); limpa(campo(x[1], 'saldo')); limpa(campo(x[1], 'data')); } else limpa(c); }, true);
  window.addEventListener('change', function (e) { var c = e.target; if (c && c.matches && c.matches('[data-cb-dest]')) c.dispatchEvent(new Event('input', { bubbles: true })); }, true);
  window.addEventListener('keydown', function (e) { var v = document.querySelector('[data-cb-veu]'); if (!v) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fechaVeu(); return; }
    if (e.key === 'Tab') { var f = [].filter.call(v.querySelectorAll('button, select'), function (x) { return x.offsetParent !== null; }), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); } } }, true);
  /* a janela abre no #acx-camada: o formulário troca assim que a captura está montada */
  function olha() { var k = 0; (function tenta() { var sr = sr0(); if (!(sr && monta(sr)) && ++k < 30) setTimeout(tenta, 50); })(); }
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.id === 'acx-camada') olha(); }); }); }).observe(document.body, { childList: true });
  if (document.querySelector('#acx-camada')) olha();
  /* ----- as listas das contas (LOTE 4 grupo 2 da conferência: CB-11 a CB-16, CB-18 e item 8; cadastro-contas-bancarias.feature) -----
     A produção tem uma lista só, «Bancos e Conciliações» (CBI:94-108; CBJ:782-848); no 2.0 ela abre em Financeiro › Conciliação bancária (08c, fxCbLista) e em
     Configurações › Cadastro › Financeiro › Contas bancárias (10-ajustes). As duas ficam com o que a de hoje tem:
     - a etiqueta AuvoPay ao lado do nome (CBJ:813-819), o aviso «Possui conciliações pendentes» e o nome que abre a conciliação da conta (CBJ:821-822);
     - «Saldo no Auvo» com o ícone de ajuda (CBI:99; resx contasBancariasTooltipSaldoAuvo; o Tooltip rico do DS) e o saldo da Conciliação, o mesmo do Editar e do «Atenção!»;
     - a busca por descrição, tipo de conta ou saldo (CBJ:785; CBX:13-19) e o Ordenar por descrição, tipo de conta e saldo (CBJ:793-806; CBQ:106-134);
     - o ⋮ com Excluir (CBJ:750-780), o mesmo da Conciliação (08c: bloqueio por vínculo, sem Lixeira, D-47 item 39); o Excluir do rodapé do Editar também.
     Sem lote nas contas (CB-18, D-40 item 22): a entrada saiu de telas/acoes/lote-acoes.json. Este arquivo olha o desenho por conta própria: a lista acerta o saldo e o
     resto em toda carga, sem depender da ordem em que os arquivos chegam (volta da conferência, 10/12) */
  var AJUDA = 'Saldo de lançamentos registrados no sistema através de contas a pagar, receber e transferências', PH = 'Buscar descrição, tipo de conta ou saldo',
    ORD = ['Padrão', 'Descrição A–Z', 'Descrição Z–A', 'Tipo de conta', 'Saldo no Auvo'], LS = { q: '', qz: '', oc: 0, oz: 0 }, FALTA0 = 0; /* q e oc: a busca e a ordem da Conciliação; qz e oz: as do cadastro (as opções do Ordenar do cadastro vêm da tela, na mesma ordem) */
  function conta(n) { var x = cbx(), i = -1; if (x) x.cs.some(function (k, j) { if ((k.nome || k.t) === n) { i = j; return true; } return false; }); return i < 0 ? null : { x: x, c: x.cs[i], i: i }; }
  function tipoDe(n) { var x = cbx(), o = CB[n] || {}, t = x && x.CB[n]; return o.tipo || (t && t.tipo) || (/^Caixa/.test(n) ? 'Caixa' : CORR); }
  function dig(s) { return String(s || '').replace(/\D/g, ''); }
  /* a produção compara o termo com o nome, o tipo e o saldo (CBX:13-19): aqui o texto e, quando o termo é número, o saldo só com os algarismos («4840» acha R$ 4.840,02) */
  function bate(q, r) { q = q.trim().toLowerCase(); if (!q) return true; return (r.n + ' ' + r.tp + ' ' + r.sdt).toLowerCase().indexOf(q) >= 0 || (/^[\d.,\s]+$/.test(q) && !!dig(q) && dig(r.sdt).indexOf(dig(q)) >= 0); }
  /* volta da conferência (10/12): a linha da lista é display:grid pela classe, e o hidden sozinho não a tirava da tela; o vazio é o do cadastro do núcleo (10-ajustes: «Nada com «…».») nas duas listas */
  function some(r, v) { if (r.hidden !== v) r.hidden = v; var d = v ? 'none' : ''; if (r.style.display !== d) r.style.display = d; }
  function vazio(lt, sim, q) { var vz = lt.parentNode.querySelector('[data-cbl-vz]'), t = 'Nada com «' + q + '».'; some(lt, sim);
    if (sim && !vz) lt.insertAdjacentHTML('afterend', '<p class="aj-vz" role="status" data-cbl-vz="">' + esc(t) + '</p>'); else if (sim && vz.textContent !== t) vz.textContent = t; else if (!sim && vz) vz.remove(); }
  function ordem(o) { return function (a, b) { var p = a._cb, q = b._cb, nm = p.n.localeCompare(q.n, 'pt');
    return o === 1 ? nm : o === 2 ? -nm : o === 3 ? p.tp.localeCompare(q.tp, 'pt') || nm : o === 4 ? (p.sd - q.sd) || nm : nm || p.i - q.i; }; }
  /* volta 4 da 2ª passada da conferência (12/12): a ordem padrão é o nome de A a Z, como a produção (contasBancarias.js:789-846, sem order, manda a coluna 0, «Nome»,
     sem direção; jQueryDataTableParamModel.cs:85-93 e :123-133; ContaBancariaQueries.cs:106-129, OrderBy(Nome)); antes, a ordem de cadastro */
  /* reordena só quando a ordem muda (o observador abaixo vê cada mudança do desenho) */
  function poe(pai, rs, o) { var s = rs.slice().sort(ordem(o)); if (s.every(function (r, i) { return r === rs[i]; })) return; s.forEach(function (r) { pai.appendChild(r); }); }
  function ajuda(cab) { var h = cab && [].filter.call(cab.querySelectorAll('[role=columnheader]'), function (s) { return /^Saldo no Auvo/i.test(TX(s)); })[0]; if (!h || h.querySelector('.ds-trico-bt')) return;
    h.removeAttribute('title'); h.insertAdjacentHTML('beforeend', ' ' + A.tri({ titulo: 'Saldo no Auvo', texto: AJUDA }, 'o Saldo no Auvo')); }
  function mais(n, ico) { return '<span class="ds-lote-mn"><button type="button" data-ds-zona="mais" class="aj-mais" aria-label="' + esc('Mais ações de ' + n) + '" aria-haspopup="menu" aria-expanded="false" data-cbl-mais="' + esc(n) + '">' + ico + '</button></span>'; }
  /* Configurações › Cadastro › Financeiro › Contas bancárias. A busca passa a ser a desta lista, a mesma da Conciliação (volta da conferência, 10/12: a do cadastro, 10-ajustes,
     não achava «4840»); a linha sem conta na Conciliação espera: o 08c renomeia as contas da conciliação depois que os dados chegam (fxD51Aplica, a cada 50 ms), e na carga
     com cache a lista chegava antes do nome novo, ficava marcada sem a conta e com o saldo do dados.json (volta da conferência, 10/12). Tenta de novo por até 3 s */
  /* OF-1 (D-115, 17/12; US-04 da AT-6177): as colunas da produção, CBJ:1203-1213 e CBI:116-125, com o que cada uma mostra (CBJ:985-1043):
     Descrição (o nome leva à conciliação; selos AuvoPay, «Cadastro incompleto» e «Conta padrão»), Instituição financeira («Conta interna» na Caixa, «Banco não informado»; na conta do
     Open Finance, agência e conta do banco), Tipo de conta, Situação (Ativa ou Inativa), Origem do extrato (open-finance.js), Conciliação («Sem extrato» na Caixa, «Possui pendências»,
     «Sem pendências») e Saldo no Auvo (com «No banco: R$ …» na conta do Open Finance). A coluna se acha pelo título: o usuário pode esconder coluna (10-ajustes, vC) */
  function celDe(tab, r, t) { var cp = r.querySelector('[data-fx-cb-campo="' + t + '"]'); if (cp) return cp; /* D-135 (20/12): no cartão da Conciliação o dado vem pelo nome, não pela coluna */ var hs = [].slice.call(tab.querySelectorAll('.aj-cabl [role=columnheader]')), i = -1; hs.some(function (h, j) { if (TX(h).indexOf(t) === 0) { i = j; return true; } }); return i >= 0 ? r.children[i] || null : null; }
  function curto(b) { return String(b || '').replace(/^\s*\d+\s*·\s*/, ''); }
  function celulas(tab, r, n, ln, k) { var o = dadosL(ln, n) || {}, cx = (o.tipo || tipoDe(n)) === 'Caixa', P = M.of.pilula, x = k && k.x, tg = x && x.CB[n] && x.CB[n].tag, put = function (t, h) { var cs = r.querySelectorAll('[data-fx-cb-campo="' + t + '"]'); if (cs.length) [].forEach.call(cs, function (c) { c.innerHTML = h; }); else { var c = celDe(tab, r, t); if (c) c.innerHTML = h; } }, card = !!r.querySelector('[data-fx-cb-selos]');
    var sl = (tg ? P(tg, 'cinza') : '') + (tg === 'AuvoPay' && !cx && !o.inst ? P('Cadastro incompleto', 'amarelo', 'Conta AuvoPay precisa de instituição.') : '') + (o.pad ? P('Conta padrão', 'cinza') : '') + (card && o.ativa === false ? P('Inativa', 'cinza') : ''), nm = r.querySelector('[data-fx-cb-selos]') || r.querySelector('.aj-nm'); /* D-135: no cartão, «Inativa» vira selo ao lado do nome */
    [].forEach.call(nm.querySelectorAll(':scope > span'), function (e) { e.remove(); }); if (sl) nm.insertAdjacentHTML('beforeend', '<span data-cbl-selos="" style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-4)">' + sl + '</span>');
    var of = M.of.conectada(n) && M.of.descreve(n).o;
    var it = cx ? esc('Conta interna') : o.inst ? '<span title="' + esc(o.inst) + '">' + esc(curto(o.inst)) + '</span>' + (of && !cx ? M.of.sub('Agência ' + of.ag + ' · Conta ' + of.cc) : '') : '<span style="color:var(--texto-secundario)">Banco não informado</span>';
    put('Instituição financeira', '<span style="display:flex;align-items:center;gap:var(--md-sys-space-8)">' + M.of.avatar(cx ? '' : curto(o.inst), cx) + '<span style="min-width:0">' + it + '</span></span>'); /* volta da conferência (17/12, ressalva 5): o avatar do banco */
    put('Tipo de conta', esc(cx ? 'Caixa' : o.tb || 'Corrente')); /* volta da conferência (17/12, bloqueio 2): Corrente, Poupança ou Caixa, como a produção (ContaBancariaDTO.cs:19-21, a Caixinha de hoje é a Caixa) */
    put('Situação', o.ativa === false ? P('Inativa', 'cinza') : P('Ativa', 'verde'));
    put('Origem do extrato', M.of.origem(n, cx, o.ativa));
    if (card) { put('Instituição (curta)', '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-8)">' + M.of.avatar(cx ? '' : curto(o.inst), cx) + esc(cx ? 'Conta interna' : o.inst ? curto(o.inst) : 'Banco não informado') + '</span>'); put('Origem (curta)', esc(cx ? 'Sem extrato' : M.of.conectada(n) ? 'Open Finance' : 'Arquivo OFX'));
      put('Agência e conta', cx || !o.ag ? '—' : esc('Agência ' + o.ag + ' · Conta ' + (o.cc || '—'))); /* D-135: o resumo aberto do cartão */
      put('Atalho do extrato', cx ? '' : '<button type="button" class="fin-bt sec" data-fx-cb-ir="' + (k ? k.i : '') + '|' + (M.of.conectada(n) ? 'sinc' : 'ofx') + '">' + (M.of.conectada(n) ? 'Sincronizar' : 'Importar OFX') + '</button>'); }
    var pd = k ? x.pend(k.c) : 0; put('Conciliação', cx ? P('Sem extrato', 'cinza') : pd ? P('Possui pendências', 'amarelo', '', ' data-cbl-pend="' + pd + '"') : P('Sem pendências', 'cinza')); }
  function decCad() { var x = cbx(), tab = document.querySelector('#conteudo .aj-lista .aj-tab'); if (!x || !tab) return;
    if (!M.of) { M.sob('of', 'open-finance'); return; } /* OF-1: o estado do Open Finance; ao chegar, redesenha a lista */
    ajuda(tab.querySelector('.aj-cabl')); M.of.aviso();
    var falta = false, rs = [].slice.call(tab.querySelectorAll('.aj-linha')), nm = function (r) { var b = r.querySelector('.aj-nm b'); return b ? r._cbn || TX(b) : null; },
      espera = x.cs.some(function (k) { return !rs.some(function (r) { return nm(r) === (k.nome || k.t); }); }) && Date.now() - (FALTA0 = FALTA0 || Date.now()) < 3000; /* alguma conta da conciliação ainda com o nome antigo */
    rs.forEach(function (r, i) { var b = r.querySelector('.aj-nm b'); if (!b) return;
      var n = r._cbn || (r._cbn = TX(b)), ek = r.querySelector('[data-aj-k]'), ln = linhaK(ek && ek.getAttribute('data-aj-k')), cc = contaL(ln, n), k = cc ? { x: x, c: cc, i: x.cs.indexOf(cc) } : null, cel = celDe(tab, r, 'Saldo no Auvo'), sd = k ? x.saldo(k.c) : null;
      if (!k && !r.hasAttribute('data-cbl-l') && espera) { falta = true; return; }
      if (cel && !cel.querySelector('[data-cbl-sd]')) cel.innerHTML = '<span data-cbl-sd="">' + cel.innerHTML + '</span>' + M.of.noBanco(n, brl); var cs = cel && cel.querySelector('[data-cbl-sd]');
      if (sd != null && cs && TX(cs) !== brl(sd)) cs.textContent = brl(sd);
      if (cs) { var cor = (sd != null ? sd : num(TX(cs))) > 0 ? 'var(--sucesso-texto)' : (sd != null ? sd : num(TX(cs))) < 0 ? 'var(--risco-texto)' : ''; if (cs.style.color !== cor) cs.style.color = cor; } /* ressalva 6: verde positivo, vermelho negativo (CBJ:1042-1049) */
      r._cb = r._cb || { n: n, tp: TX(celDe(tab, r, 'Tipo de conta')) || tipoDe(n), i: i }; r._cb.sd = sd != null ? sd : num(TX(cs)); r._cb.sdt = TX(cs);
      if (r.hasAttribute('data-cbl-l')) return; r.setAttribute('data-cbl-l', '');
      b.innerHTML = k ? '<button type="button" class="det-link" data-cbl-abre="' + esc(n) + '" title="Abrir a conciliação desta conta">' + esc(n) + '</button>' : esc(n); celulas(tab, r, n, ln, k); r._cb.tp = TX(celDe(tab, r, 'Tipo de conta')) || r._cb.tp; /* OF-1: os selos (antes a etiqueta ao lado do nome) e «Possui pendências» vão às colunas da produção */
      var mm = r.querySelector('span.aj-mais[aria-hidden]'); if (mm && k) mm.outerHTML = mais(n, mm.innerHTML); });
    if (falta) setTimeout(function () { M.banc.pinta(); }, 60); else FALTA0 = 0;
    var rc = rs.filter(function (r) { return r._cb; }); poe(tab, rc, LS.oz);
    var sel = document.querySelector('#conteudo .aj-barra select.aj-ord'); if (sel) { sel.setAttribute('data-cbl-ordz', ''); if (sel.selectedIndex !== LS.oz) sel.selectedIndex = LS.oz; }
    var bz = document.querySelector('#conteudo .aj-barra input[data-aj-busca]'); if (bz && bz.value !== LS.qz && document.activeElement !== bz) bz.value = LS.qz;
    rc.forEach(function (r) { some(r, !bate(LS.qz, r._cb)); }); var lz = tab.closest('.aj-lista'); if (lz && rc.length) vazio(lz, rc.every(function (r) { return r.hidden; }), LS.qz); }
  /* Financeiro › Conciliação bancária, na lista das contas: a busca da barra passa a ser a da lista (a busca da tela procurava lançamento e dizia «Nenhum item com…»), com o Ordenar ao lado */
  /* D-135, Lote 3b-1 (20/12): o resumo aberto do cartão da Conciliação, em duas colunas, como o da fatura (.v1g-cols): à esquerda os dados da conta, à direita a Conciliação
     (quantas pendências e desde quando) e o Saldo no Auvo; embaixo, os atalhos que já existem. Os dados do banco vêm por celulas (data-fx-cb-campo), como no cartão fechado */
  function resumo(g) { var i = g.getAttribute('data-fx-cb-resumo'), pd = +g.getAttribute('data-pd'), de = g.getAttribute('data-de'), dado = function (r, v) { return '<div><span class="v1g-sub">' + esc(r) + '</span><p data-fx-cb-campo="' + esc(r) + '">' + (v || '') + '</p></div>'; };
    g.innerHTML = '<div data-v1-gaveta="' + esc(g.getAttribute('data-ab-gav')) + '" data-v1-gaveta-p=""><div class="v1g-cols duas"><div data-col="esq" class="v1g-col"><section class="v1g-bl" aria-label="A conta"><h4>A conta</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--md-sys-space-12) var(--md-sys-space-24)">' +
      dado('Instituição financeira') + dado('Tipo de conta', esc(g.getAttribute('data-tx'))) + dado('Agência e conta', '—') + dado('Situação') + dado('Origem do extrato') + '</div></section></div>' +
      '<div data-col="dir" class="v1g-col"><section class="v1g-bl" aria-label="Conciliação"><h4>Conciliação</h4><p data-fx-cb-campo="Conciliação"></p>' + (de ? '<p class="v1g-sub" data-fx-cb-desde="">' + esc(pd + (pd === 1 ? ' pendência' : ' pendências') + ' desde ' + de) + '</p>' : '') + '</section>' +
      '<section class="v1g-bl" aria-label="Saldo no Auvo"><h4>Saldo no Auvo</h4><p data-fx-cb-campo="Saldo no Auvo">' + esc(g.getAttribute('data-sd')) + '</p></section></div></div>' +
      '<div data-fx-cb-atalhos="" style="display:flex;flex-wrap:wrap;gap:var(--md-sys-space-8);padding:var(--md-sys-space-16) var(--md-sys-space-16) 0"><span data-fx-cb-campo="Atalho do extrato" style="display:contents"></span><button type="button" class="fin-bt sec" data-fx-cb-ed="' + esc(i) + '">Editar conta</button></div></div>';
    var r = g.closest('[data-fx-cb-linha]'); if (r) r.removeAttribute('data-cbl-l'); }
  function decConc() { var x = cbx(), L = document.querySelector('#conteudo [data-fx-cb-lista]'), lt = L && L.querySelector('.aj-lista, [data-fx-cb-cards]'); if (!x || !lt) return; /* D-135: a lista em cartões */
    ajuda(lt.querySelector('.aj-cabl'));
    var bar = document.querySelector('#conteudo .fin-barra'), inp = bar && bar.querySelector('label input');
    if (inp && !inp.hasAttribute('data-cbl-busca')) { ['data-bu-barra', 'role', 'aria-controls', 'aria-expanded', 'aria-autocomplete'].forEach(function (a) { inp.removeAttribute(a); });
      inp.setAttribute('data-cbl-busca', ''); inp.placeholder = PH; inp.setAttribute('aria-label', PH); inp.value = LS.q;
      var r0 = esc('Ordenar por: ' + ORD[LS.oc]); inp.closest('label').insertAdjacentHTML('afterend', '<span class="fin-sel" data-cbl-ord=""' + (LS.oc ? ' data-mt-escolha=""' : '') + ' title="' + r0 + '">' + A.ic('ordenar') +
        '<select data-cbl-ordsel="" aria-label="' + r0 + '" title="' + r0 + '">' + ORD.map(function (o, i) { return '<option' + (i === LS.oc ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></span>'); }
    if (!M.of) { M.sob('of', 'open-finance'); return; } /* D-131, Lote 3 item 1 (20/12): as colunas da OF-1 também aqui; a Origem do extrato vem do open-finance.js */
    var rs = [].slice.call(lt.querySelectorAll('[data-fx-cb-linha]'));
    [].forEach.call(lt.querySelectorAll('[data-fx-cb-resumo]:empty'), resumo); /* D-135: o resumo aberto do cartão */
    rs.forEach(function (r, i) { var ci = +r.getAttribute('data-fx-cb-linha'), c = x.cs[ci], n = c ? (c.nome || c.t) : '';
      if (c && !r.hasAttribute('data-cbl-l')) { r.setAttribute('data-cbl-l', ''); celulas(lt, r, n, linhas().filter(function (l) { return l.t === n; })[0] || null, { x: x, c: c, i: ci }); } /* as mesmas células do cadastro de Configurações (celulas, acima) */
      r._cb = r._cb || { n: n, tp: TX(celDe(lt, r, 'Tipo de conta')), i: i }; r._cb.sd = c ? x.saldo(c) : 0; r._cb.sdt = TX(celDe(lt, r, 'Saldo no Auvo'));
      some(r, !bate(LS.q, r._cb)); });
    poe(lt, rs, LS.oc);
    if (rs.length) vazio(lt, rs.every(function (r) { return r.hidden; }), LS.q); }
  /* o ⋮ da linha do cadastro: o menu com Excluir (o mesmo .ds-lote-menu da Conciliação), Esc e Tab fecham */
  function menuFecha(foco) { var mn = document.querySelector('[data-cbl-menu]'); if (!mn) return; var b = mn.parentNode.querySelector('[data-cbl-mais]'); mn.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function exclui(n) { var k = conta(n); if (k) k.x.exclui(k.i); }
  window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#conteudo [data-aj-k]'); if (b) S.ult = { k: b.getAttribute('data-aj-k'), t: Date.now() }; }, true);
  M.cbInst = function (n) { return (CB[n] && CB[n].inst) || ''; }
  M.cbSaldoIni = function (n) { var c = CB[n]; return c ? { v: num(c.saldo), d: c.data || '' } : null; } /* o Conferir saldos (conc-of3c2.js, passo 5) mostra o antes e o depois */
  M.cbAtiva = function (n) { return !(CB[n] && CB[n].ativa === false); }
  M.cbTira = function (n) { var ls = linhas(); for (var i = ls.length - 1; i >= 0; i--) if (ls[i].t === n) ls.splice(i, 1); delete CB[n];
    setTimeout(function () { if ((A.E().tela || {}).id !== 'cadastro-contas-bancarias') return; var f = document.querySelector('#conteudo .aj-linha [data-cbl-abre]') || document.querySelector('#topo button.pri, #topo [data-v1-topo-pri]'); if (f) f.focus(); }, 30); };
  window.addEventListener('click', function (e) { var g = e.target, b; if (!g.closest || document.querySelector('[data-cb-veu]')) return;
    var mn = document.querySelector('[data-cbl-menu]'); if (mn && !g.closest('[data-cbl-menu]') && !g.closest('[data-cbl-mais]')) menuFecha(false);
    if ((b = g.closest('[data-cbl-abre]'))) { e.stopImmediatePropagation(); e.preventDefault(); var k = conta(b.getAttribute('data-cbl-abre')); if (k) k.x.abre(k.i); return; }
    if ((b = g.closest('[data-cbl-mais]'))) { e.stopImmediatePropagation(); e.preventDefault(); var ja = b.parentNode.querySelector('[data-cbl-menu]'); menuFecha(false); if (ja) return; var n = b.getAttribute('data-cbl-mais'); b.setAttribute('aria-expanded', 'true');
      b.insertAdjacentHTML('afterend', '<span class="ds-lote-menu" role="menu" data-cbl-menu="" aria-label="' + esc(b.getAttribute('aria-label')) + '"><button type="button" role="menuitem" data-cbl-ex="' + esc(n) + '">Excluir</button></span>');
      b.parentNode.querySelector('[data-cbl-ex]').focus(); return; }
    if ((b = g.closest('[data-cbl-ex]'))) { e.stopImmediatePropagation(); e.preventDefault(); menuFecha(true); exclui(b.getAttribute('data-cbl-ex')); } }, true);
  window.addEventListener('keydown', function (e) { var mn = document.querySelector('[data-cbl-menu]'); if (!mn) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); menuFecha(true); } else if (e.key === 'Tab') menuFecha(false); }, true);
  window.addEventListener('input', function (e) { var c = e.target; if (!c || !c.matches) return;
    if (c.matches('[data-cbl-busca]')) { e.stopImmediatePropagation(); LS.q = c.value; decConc(); return; }
    if (c.matches('#conteudo .aj-barra input[data-aj-busca]') && (A.E().tela || {}).id === 'cadastro-contas-bancarias') { e.stopImmediatePropagation(); LS.qz = c.value; decCad(); } }, true); /* antes do núcleo (10-ajustes, no document) */
  window.addEventListener('change', function (e) { var c = e.target; if (!c || !c.matches) return;
    if (c.matches('[data-cbl-ordsel]')) { LS.oc = c.selectedIndex; var r = 'Ordenar por: ' + ORD[LS.oc], w = c.parentNode; c.setAttribute('aria-label', r); c.title = r; w.title = r; if (LS.oc) w.setAttribute('data-mt-escolha', ''); else w.removeAttribute('data-mt-escolha'); decConc(); }
    else if (c.matches('[data-cbl-ordz]')) { LS.oz = c.selectedIndex; decCad(); } }, true);
  window.addEventListener('hashchange', function () { LS.q = LS.qz = ''; });
  M.banc = { pinta: function () { var t = (A.E().tela || {}).id, x = cbx(); if (!x) return; if (t === 'cadastro-contas-bancarias') { if (sinc()) { x.desenha(); return; } decCad(); } else if (t === 'conciliacao') { decConc(); M.sob('cpen', 'conc-pendentes'); M.sob('ofc', 'open-finance-conta'); M.sob('cmes', 'open-finance-conta'); M.sob('of3c', 'open-finance-conta'); M.sob('of3c2', 'open-finance-conta'); M.sob('of4b', 'conc-pendentes'); M.sob('of4c', 'conc-pendentes'); M.sob('of4d', 'conc-pendentes'); /* OF-3a: a página da conta com Open Finance */ } },
    pad: function () { return Object.keys(CB).filter(function (k) { return CB[k].pad && CB[k].ativa !== false; })[0] || ''; } }; /* 12/12 (2ª passada, volta 18): a conta padrão ativa, que a Nova conta traz marcada (sob-demanda/contas.js) */ /* item 6: o filtro das conciliações pendentes (sob-demanda/conc-pendentes.js) */
  var olhaL = false; new MutationObserver(function () { if (olhaL) return; olhaL = true; setTimeout(function () { olhaL = false; M.banc.pinta(); }, 0); }).observe(document.body, { childList: true, subtree: true });
  M.banc.pinta();
})();
