/* ===== formas (sob demanda) ===== D-109 do PM do Financeiro (12/12/2026): o primeiro carregamento volta ao teto de 4,63 MB (régua do time de produto,
   #1112-discovery-7 e #1112-discovery-8). A página Formas de pagamento (Financeiro › Formas de pagamento da produção, /formasPagamentos; até 12/12 no módulo 08e do motor):
   lista, busca, menu de cada forma, janelas de criar, editar, confirmar e excluir, e os ouvintes delas. Só carrega quando a tela abre: o gancho fica em
   motor/08e-financeiro-formas-ganchos.js, que também guarda o que outra tela usa sem abrir esta (o registro da tela, as formas de exemplo e window.FIN_FORMAS_ATIVAS, que a
   Fatura e o Registrar pagamento leem). O código é o mesmo do módulo, na mesma ordem; o que ele usa do motor chega pela ponte window.MOTOR_EXT.fpagApi (FGX): o que nunca
   muda vem copiado aqui embaixo; o que o motor troca depois de carregar (AP, acxAviso) é lido sempre por FGX. Regras: cadastro-formas-de-pagamento.feature
   (D-53, itens 67 a 69). Fontes da produção: o cabeçalho do 08e-financeiro-formas-ganchos.js. */
(function () { 'use strict'; var X = window.MOTOR_EXT, FGX = X && X.fpagApi; if (!FGX || X.fpag) return;
  var $ = FGX.$, CF_SUB = FGX.CF_SUB, E = FGX.E, FP = FGX.FP, FP_TELA = FGX.FP_TELA, FP_VEUS = FGX.FP_VEUS, FP_VEU_SEL = FGX.FP_VEU_SEL, FX_CB = FGX.FX_CB, cfCol = FGX.cfCol, cfMarca = FGX.cfMarca, cfNorm = FGX.cfNorm, cfOpt = FGX.cfOpt, cfOrd = FGX.cfOrd, cfPl = FGX.cfPl, cfRow = FGX.cfRow, esc = FGX.esc, fpId = FGX.fpId, fpNovaF = FGX.fpNovaF, fpSemeia = FGX.fpSemeia, fxVeu = FGX.fxVeu, fxVeuFecha = FGX.fxVeuFecha, ic = FGX.ic;
  /* modalidades da produção, na ordem do enum (EnumValorModalidadePagamento.cs:8-38): sem Cartão de débito; Link de pagamento existe, mas não se escolhe (FPM:49), e a forma que já é Link mostra e mantém a modalidade (D-53, item 68) */
  var FP_MOD = [['boleto', 'Boleto'], ['link', 'Link de pagamento'], ['pix', 'Pix'], ['cartao', 'Cartão de crédito'], ['dinheiro', 'Dinheiro'], ['transf', 'Transferência'], ['outros', 'Outros']];
  function fpModNome(k) { var m = FP_MOD.filter(function (x) { return x[0] === k; })[0]; return m ? m[1] : ''; }
  /* desconto, juros e multa só com Boleto e Pix (FPH:64-76); as datas só no Pix (FPM:77, :94); Adiantar recebimentos com Cartão de crédito ou Link de pagamento (FPC:152-153; FPH:78-88) */
  function fpCond(k) { return k === 'boleto' || k === 'pix'; }
  function fpAdi(k) { return k === 'cartao' || k === 'link'; }
  /* o máximo de parcelas (FPJ:147-166): 12 com Pix e Boleto, 48 nas demais */
  function fpMax(k) { return fpCond(k) ? 12 : 48; }
  function fpAvParc(k) { return fpCond(k) ? 'Número máximo de parcelas para Pix/Boleto é 12 vezes.' : 'Número máximo de parcelas é 48 vezes.'; }
  /* contas: as do protótipo (FX_CB, 08c). A conta do AuvoPay encerrada (AP.st «enc»; AP.cbEnc guarda qual era) é a conta inativa; o protótipo não tem outra conta inativa */
  function fpContas() { return Object.keys(FX_CB); }
  function fpAp() { return typeof FGX.AP !== 'undefined' && FGX.AP ? FGX.AP : null; }
  function fpEnc(n) { var A = fpAp(); if (!A || A.st !== 'enc') return false; return A.cbEnc ? A.cbEnc === n : (FX_CB[n] || {}).tag === 'AuvoPay'; }
  function fpAuvo(n) { return !!n && ((FX_CB[n] || {}).tag === 'AuvoPay' || fpEnc(n)); }
  function fpPj(n) { return !!n && String((FX_CB[n] || {}).tag || '').toLowerCase() === 'pjbank'; }
  function fpAtiva(n) { return !fpEnc(n); }
  /* a chave de status trava, desligada, com a conta do AuvoPay ou do PJBank inativa (FPM:145-150; FPC:154-156) */
  function fpTrava(f) { return !!f.conta && (fpAuvo(f.conta) || fpPj(f.conta)) && !fpAtiva(f.conta); }
  function fpLigada(f) { return f.ativo && !fpTrava(f); }
  function fpAcha(id) { return (FP.L || []).filter(function (f) { return f.id === id; })[0] || null; }
  /* números: vírgula decimal; percentual com duas casas, acima de 100 vira 100,00 (FPJ:695-700); em branco ou 0,00 conta como não preenchido (FPJ:622-630, 652-670) */
  function fpNum(s) { var v = parseFloat(String(s == null ? '' : s).split('.').join('').replace(',', '.')); return isNaN(v) ? 0 : v; }
  function fpFmt(v) { return v.toFixed(2).replace('.', ','); }
  function fpPct(s) { var t = String(s == null ? '' : s).trim(), v = fpNum(t); return !t || v <= 0 ? '' : fpFmt(Math.min(v, 100)); }
  function fpReal(s) { var t = String(s == null ? '' : s).trim(), v = fpNum(t); return !t || v <= 0 ? '' : fpFmt(v); }
  /* Data limite desconto e A partir do: 45 opções cada (EnumTipoDiasAntesVencimento.cs e EnumTipoDiasAposVencimento.cs) */
  function fpDias(k, sel) { var h = cfOpt('', 'Selecione', !sel); for (var i = 1; i <= 45; i++) h += cfOpt(String(i), k === 'antes' ? (i === 1 ? '1 dia antes do vencimento' : i + ' dias antes do vencimento') : i + 'º dia após o vencimento', String(sel) === String(i)); return h; }
  function fpMaisSel(id) { return '#conteudo [data-fp] [data-fp-a=mais][data-fp-v="' + id + '"]'; }
  function fpFoco(sel) { if (sel) setTimeout(function () { var f = $(sel); if (f && f.focus) f.focus(); }, 0); }
  /* a lista (FPI:19-35; FPJ:409-456): o nome abre a edição, com a etiqueta AuvoPay quando a conta é do AuvoPay (FPJ:422-425); ativas e inativas, sem as excluídas (FPQ:39-49).
     09/12 (D-98, PM do Financeiro): saem as colunas Pagamento via e Origem e a etiqueta «Padrão», que a produção não tem (FPI:32-35: uma coluna, Descrição, e a do ⋮) */
  /* 09/12 (conferência de tela UI-2, item 3): o cabeçalho e as linhas usam a mesma grade; a coluna de Ações tem a largura de «Editar» + ⋮ (auto dava 40 px no cabeçalho e 108 na linha) */
  var FP_GR = 'grid-template-columns:minmax(0,1fr) 112px';
  function fpLinha(f, q) {
    return '<div class="aj-linha" data-ds="Linha de cadastro" role="row" data-fp-no="' + f.id + '" style="' + FP_GR + ';min-height:calc(var(--altura-32) * 2)"><div data-ds-zona="titulo" role="cell" class="aj-ti"><span class="aj-nm"><b><button type="button" class="det-link" data-fp-a="edita" data-fp-v="' + f.id + '" title="Editar forma de pagamento">' + cfMarca(f.nome, q) + '</button>' +
      (fpAuvo(f.conta) ? ' <span class="det-tag" data-fp-tag="auvopay">AuvoPay</span>' : '') + '</b>' +
      '<span>' + esc(f.parc > 1 ? 'Até ' + f.parc + ' parcelas' : '1 parcela') + (fpLigada(f) ? '' : ' · Inativa') + '</span></span></div>' +
      '<div data-ds-zona="acoes" role="cell" class="aj-acoes"><button type="button" data-ds-zona="acao" class="aj-acao" data-fp-a="edita" data-fp-v="' + f.id + '" aria-label="' + esc('Editar ' + f.nome) + '">Editar</button>' +
      '<span class="ds-lote-mn"><button type="button" data-ds-zona="mais" class="aj-mais" aria-label="' + esc('Ações de ' + f.nome) + '" aria-haspopup="menu" aria-expanded="false" data-fp-a="mais" data-fp-v="' + f.id + '">' + ic('mais-v') + '</button></span></div></div>'; }
  function fpLista() { var q = cfNorm(FP.busca.trim()), L = cfOrd((FP.L || []).filter(function (f) { return !q || cfNorm(f.nome).indexOf(q) >= 0; }));
    var st = q ? '<p role="status" style="margin:0;' + CF_SUB + '" data-fp-cont="">' + (L.length ? cfPl(L.length, '{0} forma encontrada', '{0} formas encontradas') : 'Nenhuma forma encontrada') + '</p>' : '<p role="status" data-fp-cont="" hidden></p>';
    /* lista vazia (FPJ:369-379) */
    if (!L.length) return st + '<section class="ds-vazio" data-ds="Estado vazio" data-fp-vazio=""><p class="ds-vazio-tx">Nenhuma forma de pagamento encontrada</p><span style="' + CF_SUB + '">' +
      (q ? 'Tente buscar por outro nome' : 'Adicione a primeira para usar nas cobranças e nas contas a receber') + '</span>' + (q ? '<span><button type="button" class="cr-b0" data-fp-a="limpa">Limpar busca</button></span>' : '') + '</section>';
    return st + '<div class="aj-lista" data-ds="Lista de cadastro" role="table" aria-label="Formas de pagamento"><div class="aj-cabl" data-ds-zona="cabecalho" role="row" style="' + FP_GR + '"><span role="columnheader">Nome</span><span role="columnheader" class="dir">Ações</span></div>' + L.map(function (f) { return fpLinha(f, q); }).join('') + '</div>'; }
  /* a página (FPI:12-35): título, Adicionar forma de pagamento, busca e a lista.
     12/12 (conferência de tela UI-2, itens 31, 33 e 34; só o visual, nomes e ordem da produção): a largura toda da área, como Centros de custo e Categorias (sem o teto de 1200);
     a busca na Barra de ferramentas do Cadastro (a mesma do 08r, com lupa); uma caixa só (a lista, sem a caixa de fora); linhas com a mesma altura, com ou sem a etiqueta AuvoPay */
  function fpPagina() { if (!FP.L) fpSemeia();
    return '<div data-fp="" style="' + cfCol(16) + ';min-width:0"><div style="display:flex;align-items:flex-end;justify-content:space-between;gap:var(--md-sys-space-16);flex-wrap:wrap"><div style="' + cfCol(4) + '"><h2 style="margin:0;font-size:var(--md-sys-typescale-title-medium-size)">Formas de pagamento</h2>' +
      '<span style="' + CF_SUB + '">Por onde o cliente paga, em que conta o dinheiro entra e quais condições valem.</span></div><button type="button" class="cr-b1" data-fp-a="nova">+ Adicionar forma de pagamento</button></div>' +
      '<section aria-label="Formas de pagamento" style="' + cfCol(12) + '"><div class="aj-barra" data-ds="Barra de ferramentas" data-ds-variante="cadastro" data-fp-barra=""><label class="aj-b">' + ic('busca-p') +
      '<input id="fp-busca" type="search" data-fp-busca="" value="' + esc(FP.busca) + '" aria-label="Buscar forma de pagamento" placeholder="Buscar forma de pagamento..." autocomplete="off" spellcheck="false"></label></div>' + fpLista() + '</section></div>'; }
  function fpDesenha(foco) { var w = $('#conteudo [data-fp]'); if (w) w.outerHTML = fpPagina(); fpFoco(foco); }
  new MutationObserver(function () { if (!E.tela || E.tela.id !== FP_TELA) return; var c = $('#conteudo .aj-cfg'); if (c) c.outerHTML = fpPagina(); /* o painel de preferências fica: é recurso geral da plataforma (D-104, que devolve o que a D-98 tirou) */ }).observe($('#conteudo') || document.body, { childList: true, subtree: true });
  /* ⋮ da linha (FPJ:433-446): Editar e Excluir */
  function fpMenuFecha(foco) { var mn = $('[data-fp-menu]'); if (!mn) return; var b = mn.parentNode.querySelector('[data-fp-a=mais]'); mn.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function fpMenu(b) { var ja = b.parentNode.querySelector('[data-fp-menu]'); fpMenuFecha(false); if (ja) return; var f = fpAcha(b.getAttribute('data-fp-v')); if (!f) return; b.setAttribute('aria-expanded', 'true');
    b.insertAdjacentHTML('afterend', '<span class="ds-lote-menu" role="menu" data-fp-menu="" aria-label="' + esc(b.getAttribute('aria-label')) + '"><button type="button" role="menuitem" data-fp-a="edita" data-fp-v="' + f.id + '">Editar</button><button type="button" role="menuitem" data-fp-a="exclui" data-fp-v="' + f.id + '">Excluir</button></span>');
    X.lc.lado(b, b.nextSibling); }
  /* formulário (FPM:12-158; FPC:83-165): Adicionar e Editar forma de pagamento. O bloco «Tarifas e adiantamento» fica no fim, como o bloco «Informações de tarifas» da produção (FPM:112-134) */
  function fpForm(foco) { var F = FP.f, ed = F.id ? fpAcha(F.id) : null, er = F.erro || {}, cond = fpCond(F.mod), pix = F.mod === 'pix', trava = fpTrava(F),
      inv = function (k) { return er[k] ? ' aria-invalid="true"' : ''; }, req = ' <i class="req" aria-hidden="true">*</i>',
      erro = function (k) { return '<span id="fp-' + k + '-e" style="' + CF_SUB + ';color:var(--risco-texto)"' + (er[k] ? '' : ' hidden') + '>' + esc(er[k] || '') + '</span>'; },
      inp = function (k, rot, extra, mais) { return '<div class="cr-c"><label for="fp-' + k + '">' + rot + '</label><input id="fp-' + k + '" data-fp-f="' + k + '" value="' + esc(F[k] == null ? '' : F[k]) + '"' + (extra || '') + ' autocomplete="off" aria-describedby="' + (mais ? 'fp-' + k + '-d ' : '') + 'fp-' + k + '-e"' + inv(k) + '>' + (mais || '') + erro(k) + '</div>'; },
      sel = function (k, rot, ops, mais) { return '<div class="cr-c"><label for="fp-' + k + '">' + rot + '</label><select id="fp-' + k + '" data-fp-f="' + k + '" aria-describedby="' + (mais ? 'fp-' + k + '-a ' : '') + 'fp-' + k + '-e"' + inv(k) + '>' + ops + '</select>' + (mais || '') + erro(k) + '</div>'; },
      g2 = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-12)', g3 = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-12)', pct = ' inputmode="decimal" placeholder="0,00" maxlength="6"';
    /* contas: só as ativas, mais a conta atual da forma, mesmo inativa, como «{nome} (inativa)» (FPC:113-121); etiqueta AuvoPay na opção (FPJ:51-52) */
    var contas = fpContas().filter(function (n) { return fpAtiva(n) || (ed && n === ed.conta); }), inat = !!F.conta && !fpAtiva(F.conta);
    var mods = FP_MOD.filter(function (m) { return m[0] !== 'link' || (ed && ed.mod === 'link'); });
    var corpo = '<div style="' + cfCol(12) + ';max-height:min(60vh,620px);overflow:auto;padding:var(--md-sys-space-2) var(--md-sys-space-4) var(--md-sys-space-2) 0" data-fp-form-c="">' +
      '<div style="' + g2 + '">' + inp('nome', 'Descrição' + req, ' maxlength="100" placeholder="Ex.: Boleto bancário" required') +
        inp('parc', 'Número máximo de parcelas' + req, ' type="number" min="1" max="' + fpMax(F.mod) + '" step="1" inputmode="numeric" required', '<span id="fp-parc-d" role="status" style="' + CF_SUB + '"' + (F.avParc ? '' : ' hidden') + '>' + esc(F.avParc || '') + '</span>') +
        sel('conta', 'Conta Bancária' + req, cfOpt('', 'Selecione', !F.conta) + contas.map(function (n) { return cfOpt(n, n + (fpAuvo(n) ? ' (AuvoPay)' : '') + (fpAtiva(n) ? '' : ' (inativa)'), n === F.conta); }).join(''),
          '<span id="fp-conta-a" role="status" style="' + CF_SUB + ';color:var(--atencao-texto)"' + (inat ? '' : ' hidden') + '>A conta desta forma de pagamento está inativa. Escolha uma conta ativa para continuar recebendo por esta forma.</span>') +
        sel('mod', 'Pagamento via' + req, cfOpt('', 'Selecione', !F.mod) + mods.map(function (m) { return cfOpt(m[0], m[1], m[0] === F.mod); }).join('')) + '</div>' +
      /* aviso do link de pagamento com a conta do AuvoPay (FPM:55-57; FPJ:228-240; D-53, item 68) */
      (F.mod === 'link' && fpAuvo(F.conta) ? '<p role="status" style="margin:0;' + CF_SUB + '" data-fp-link="">Obs: Para emitir link de pagamento é necessário que seu credenciamento com a subadquirente esteja aprovado e liberado para uso na sua conta.</p>' : '') +
      /* condições: só com Boleto e Pix; as datas, só no Pix (FPJ:188-226) */
      (cond ? '<div style="' + g2 + '" data-fp-cond="">' + inp('desc', 'Desconto (%/mês)', pct) + (pix ? sel('dAntes', 'Data limite desconto', fpDias('antes', F.dAntes)) : '') +
        inp('juros', 'Juros (%/mês)', pct) + (pix ? sel('dApos', 'A partir do', fpDias('apos', F.dApos)) : '') + inp('multa', 'Multa por atraso (%/mês)', pct) + '</div>' : '') +
      /* 09/12 (D-98, PM do Financeiro): sai a caixa «Forma padrão», que a produção não tem (FPM:12-158) */
      /* Tarifas e adiantamento (FPM:59-68, 112-134): os três campos valem para qualquer modalidade e são opcionais; Adiantar recebimentos só com Cartão de crédito (ou a forma que já é Link) */
      '<fieldset style="border:0;margin:0;padding:0;min-width:0;' + cfCol(12) + '" data-fp-tarifas=""><legend style="padding:0;margin:0 0 var(--md-sys-space-8);font-weight:600">Tarifas e adiantamento</legend><div style="' + g3 + '">' +
        inp('aliq', 'Valor alíquota (%)', pct) + inp('fixo', 'Valor fixo (R$)', ' inputmode="decimal" placeholder="0,00" maxlength="12"') + inp('prazo', 'Prazo de recebimento (dias)', ' type="number" min="1" max="365" step="1" inputmode="numeric"') + '</div>' +
        (fpAdi(F.mod) ? '<label class="cr-chk" style="cursor:pointer" data-fp-adi=""><input type="checkbox" id="fp-adiant" data-fp-f="adiant" style="accent-color:var(--acao-primaria)"' + (F.adiant ? ' checked' : '') + ' aria-describedby="fp-adiant-d"><span>Adiantar recebimentos<small id="fp-adiant-d">Os recebimentos de fatura parceladas serão adiantados em uma única parcela de recebimento.</small></span></label>' : '') + '</fieldset>' +
      /* status (FPM:136-154; FPJ:181-186): a chave mostra Ativo ou Inativo; trava, desligada, com a conta do AuvoPay ou do PJBank inativa */
      '<div class="cr-c"><span id="fp-st-r" style="font-weight:600">Status</span><label style="' + cfRow(12) + ';cursor:' + (trava ? 'default' : 'pointer') + '" data-ds="Chave liga-desliga" title="' + (trava ? 'Controle desativado, pois a conta está inativa.' : 'Status da forma de pagamento') + '">' +
        '<input type="checkbox" class="ds-chave" role="switch" id="fp-ativo" data-fp-f="ativo" aria-labelledby="fp-st-r fp-st-t"' + (fpLigada(F) ? ' checked' : '') + (trava ? ' disabled aria-describedby="fp-st-d"' : '') + '><span id="fp-st-t">' + (fpLigada(F) ? 'Ativo' : 'Inativo') + '</span></label>' +
        (trava ? '<span id="fp-st-d" style="' + CF_SUB + '">Controle desativado, pois a conta está inativa.</span>' : '') + '</div></div>';
    fxVeu('data-fp-form', ed ? 'Editar forma de pagamento' : 'Adicionar forma de pagamento', corpo, '<button type="button" class="cr-b0" data-fp-a="formx">Cancelar</button><button type="button" class="cr-b1" data-fp-a="salva">' + (ed ? 'Salvar' : 'Adicionar') + '</button>', 'dialog', foco || '#fp-nome');
    /* QUEBRA DE PADRÃO (registrada na entrega): o Diálogo do DS tem 440 px; o formulário da forma, com duas colunas e o bloco de tarifas, pede 720 px */
    var s = $('.ds-dialogo-veu[data-fp-form] .ds-dialogo'); if (s) s.style.width = 'min(720px, 100%)'; }
  function fpLe() { var F = FP.f, v = $('.ds-dialogo-veu[data-fp-form]'); if (!F || !v) return;
    [].forEach.call(v.querySelectorAll('[data-fp-f]'), function (x) { var k = x.getAttribute('data-fp-f'); if (x.type === 'checkbox') { if (!x.disabled) F[k] = x.checked; } else F[k] = x.value; }); }
  function fpAbre(id) { var f = id ? fpAcha(id) : null, F = fpNovaF(); if (f) Object.keys(f).forEach(function (k) { F[k] = f[k]; }); F.prazo0 = F.prazo; F.avParc = ''; F.erro = {};
    FP.de = f ? fpMaisSel(f.id) : '#conteudo [data-fp-a=nova]'; FP.f = F; fpForm(); }
  /* o máximo de parcelas confere ao sair do campo e ao trocar a modalidade (FPJ:147-166, :224) */
  function fpParc(F) { var v = parseInt(F.parc, 10), mx = fpMax(F.mod); if (!isNaN(v) && v > mx) { F.parc = String(mx); F.avParc = fpAvParc(F.mod); return true; } return false; }
  /* salvar (FPJ:130-145, 537-610; FPV): obrigatórios, as datas do Pix e o prazo; a mensagem fica no campo */
  function fpSalva() { var F = FP.f; if (!F) return; fpLe(); var er = {}, pix = F.mod === 'pix', p = parseInt(F.parc, 10), pr = String(F.prazo == null ? '' : F.prazo).trim(), dsc = fpPct(F.desc), jr = fpPct(F.juros), ed = F.id ? fpAcha(F.id) : null;
    if (!String(F.nome || '').trim()) er.nome = 'Descrição não pode ser vazia.';
    if (isNaN(p) || p < 1) er.parc = 'Quantidade máxima de parcelas deve ser maior ou igual a 1.';
    if (!F.conta) er.conta = 'Conta Bancária não selecionada!';
    if (!F.mod) er.mod = 'Pagamento via não selecionado!';
    if (pix) { if (dsc && !F.dAntes) er.dAntes = 'Data limite não selecionado!'; if (F.dAntes && !dsc) er.desc = 'Desconto não informado!';
      if (jr && !F.dApos) er.dApos = 'A partir do não selecionado!'; if (F.dApos && !jr) er.juros = 'Juros não informado!'; }
    if (pr && (+pr < 1 || +pr > 365)) er.prazo = 'Informe um prazo de 1 a 365 dias.';
    if (Object.keys(er).length) { F.erro = er; fpForm('#fp-' + Object.keys(er)[0]); return; }
    /* a forma usada em recebimentos que muda o prazo pede confirmação (FPJ:137-139, 490-513) */
    if (ed && ed.usada && pr !== String(F.prazo0 == null ? '' : F.prazo0).trim()) { fxVeuFecha('data-fp-form', true); FP.conf = true;
      return fxVeu('data-fp-conf', 'Atenção!', '<p class="ds-dialogo-tx">Deseja realmente alterar o prazo de recebimento?</p><p class="ds-dialogo-tx">A alteração do prazo de recebimento alterará a data de crédito, tenha certeza que todos os recebimentos processados para essa forma de pagamento, já foram marcados como pago.</p>',
        '<button type="button" class="cr-b0" data-fp-a="confx">Cancelar</button><button type="button" class="cr-b1" data-fp-a="confok">Confirmar</button>', 'alertdialog', '[data-fp-a=confx]'); }
    fpGrava(); }
  function fpGrava() { var F = FP.f; if (!F) return; var ed = F.id ? fpAcha(F.id) : null, o = ed || fpNovaF(), cond = fpCond(F.mod), pix = F.mod === 'pix', antes = ed ? ed.conta : '';
    if (!ed) o.id = fpId();
    o.nome = String(F.nome).trim(); o.parc = parseInt(F.parc, 10); o.conta = F.conta; o.mod = F.mod;
    /* o que ficou escondido não vai e, na edição, é apagado (FPH:196-211, :213-231) */
    o.desc = cond ? fpPct(F.desc) : ''; o.juros = cond ? fpPct(F.juros) : ''; o.multa = cond ? fpPct(F.multa) : ''; o.dAntes = pix && o.desc ? F.dAntes : ''; o.dApos = pix && o.juros ? F.dApos : '';
    o.aliq = fpPct(F.aliq); o.fixo = fpReal(F.fixo); o.prazo = String(F.prazo == null ? '' : F.prazo).trim(); o.adiant = fpAdi(F.mod) && !!F.adiant; if (!fpTrava(o)) o.ativo = !!F.ativo;
    if (!ed) FP.L.push(o);
    FP.f = null; FP.conf = null; FP.busca = ''; fxVeuFecha('data-fp-form', true); fxVeuFecha('data-fp-conf', true);
    if (ed && antes !== o.conta) { fpDesenha(); return fpResumo(o, antes, o.conta); }
    FGX.acxAviso(ed ? 'Forma de pagamento salva.' : 'Forma de pagamento adicionada com sucesso.'); fpDesenha(fpMaisSel(o.id)); }
  /* o resumo depois de trocar a conta (FPJ:319-354): as quatro frases, com o singular; as parcelas com boleto emitido ficam na conta antiga */
  function fpResumo(o, de, para) { var a = o.pc || [0, 0], b = o.pd || [0, 0], ct = function (m) { return m === 1 ? 'contrato' : 'contratos'; }, L = [];
    if (a[0] > 0) L.push(a[0] === 1 ? '1 parcela de ' + a[1] + ' contrato, em aberto e sem boleto, passou para a conta ' + para + '.' : a[0] + ' parcelas de ' + a[1] + ' ' + ct(a[1]) + ', em aberto e sem boleto, passaram para a conta ' + para + '.');
    if (b[0] > 0) L.push(b[0] === 1 ? '1 parcela de ' + b[1] + ' contrato tem boleto emitido e continua na conta ' + de + '. Para usar a conta nova, cancele o boleto no contrato e gere de novo.' : b[0] + ' parcelas de ' + b[1] + ' ' + ct(b[1]) + ' têm boleto emitido e continuam na conta ' + de + '. Para usar a conta nova, cancele o boleto no contrato e gere de novo.');
    L.push('Parcelas pagas, contas avulsas e faturas não mudam.'); o.pd = [0, 0]; FP.de = fpMaisSel(o.id);
    fxVeu('data-fp-res', 'Forma de pagamento salva', '<p class="ds-dialogo-tx">A conta bancária passou de ' + esc(de) + ' para ' + esc(para) + '.</p>' + L.map(function (l) { return '<p class="ds-dialogo-tx">' + esc(l) + '</p>'; }).join(''),
      '<button type="button" class="cr-b1" data-fp-a="resok">Entendi</button>', 'dialog', '[data-fp-a=resok]'); }
  /* excluir (FPX:25-30, 57-65; FPJ:360-367): sem bloqueio por uso, com a confirmação de hoje. 09/12 (D-98): sai a linha a mais da forma «Padrão» (D-53, item 69), que dependia da caixa «Forma padrão» */
  function fpExclui(id) { var f = fpAcha(id); if (!f) return; FP.exc = id; FP.de = fpMaisSel(id);
    fxVeu('data-fp-exc', 'Excluir forma de pagamento', '<p class="ds-dialogo-tx">Deseja excluir a forma de pagamento selecionada?</p><p class="ds-dialogo-tx">Todos os lançamentos cadastrados na forma de pagamento a ser excluída, serão mantidos.</p>' +
      '',
      '<button type="button" class="cr-b0" data-fp-a="excx">Cancelar</button><button type="button" class="ds-botao-destrutivo" data-fp-a="excok">Confirmar</button>', 'alertdialog', '[data-fp-a=excx]'); }
  function fpTira() { var f = fpAcha(FP.exc); FP.exc = null; fxVeuFecha('data-fp-exc', true); if (!f) return;
    var vis = [].map.call(document.querySelectorAll('#conteudo [data-fp] [data-fp-a=mais]'), function (b) { return b.getAttribute('data-fp-v'); }), k = vis.indexOf(f.id), p = vis[k + 1] || vis[k - 1];
    FP.L = FP.L.filter(function (x) { return x !== f; }); FGX.acxAviso('Forma de pagamento excluída com sucesso.'); fpDesenha(p ? fpMaisSel(p) : '#conteudo [data-fp-a=nova]'); }
  /* o que cada botão faz */
  var FP_AC = {
    nova: function () { fpAbre(''); },
    edita: function (b) { fpMenuFecha(false); fpAbre(b.getAttribute('data-fp-v')); },
    exclui: function (b) { fpMenuFecha(false); fpExclui(b.getAttribute('data-fp-v')); },
    mais: fpMenu,
    excx: function () { FP.exc = null; fxVeuFecha('data-fp-exc', true); fpFoco(FP.de); }, excok: fpTira,
    formx: function () { FP.f = null; fxVeuFecha('data-fp-form', true); fpFoco(FP.de); }, salva: fpSalva,
    confok: fpGrava, confx: function () { FP.conf = null; fxVeuFecha('data-fp-conf', true); if (FP.f) fpForm('#fp-prazo'); },
    resok: function () { fxVeuFecha('data-fp-res', true); FGX.acxAviso('Forma de pagamento salva.'); fpFoco(FP.de); },
    limpa: function () { FP.busca = ''; fpDesenha('#fp-busca'); } };
  function fpFechaVeu(v) { if (v.hasAttribute('data-fp-form')) FP_AC.formx(); else if (v.hasAttribute('data-fp-conf')) FP_AC.confx(); else if (v.hasAttribute('data-fp-exc')) FP_AC.excx(); else FP_AC.resok(); }
  /* cliques da página e das janelas dela, antes dos ganchos de captura; o fundo da janela fecha */
  window.addEventListener('click', function (e) { var t = e.target, b; if (!t || !t.closest) return;
    if (t.matches && t.matches(FP_VEU_SEL)) { e.stopImmediatePropagation(); fpFechaVeu(t); return; }
    if ($('[data-fp-menu]') && !t.closest('[data-fp-menu]') && !t.closest('[data-fp-a=mais]')) fpMenuFecha(false);
    b = t.closest(FP_VEUS.map(function (a) { return '.ds-dialogo-veu[' + a + '] [data-fp-a]'; }).join(', '));
    if (!b) { if (!E.tela || E.tela.id !== FP_TELA) return; b = t.closest('#conteudo [data-fp] [data-fp-a]'); if (!b) { if (t.closest('#conteudo [data-fp] button') && !t.closest('#acx-lote')) /* a faixa do lote: 08h */ e.stopImmediatePropagation(); return; } }
    e.stopImmediatePropagation(); e.preventDefault(); if (b.getAttribute('aria-disabled') !== 'true') FP_AC[b.getAttribute('data-fp-a')](b); }, true);
  /* teclado: Esc e setas no menu ⋮; Esc fecha a janela; Enter na Descrição salva (o Tab fica dentro da janela pelo FX_VEUS, 08b) */
  window.addEventListener('keydown', function (e) { var mn = $('[data-fp-menu]'), v = $(FP_VEU_SEL);
    if (mn) { if (e.key === 'Escape') { e.stopImmediatePropagation(); fpMenuFecha(true); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { var bs = [].slice.call(mn.querySelectorAll('[role=menuitem]')), k = bs.indexOf(document.activeElement); e.preventDefault(); bs[(k + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus(); return; }
      if (e.key === 'Tab') fpMenuFecha(false); }
    if (v && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); fpFechaVeu(v); return; }
    if (v && e.key === 'Enter' && e.target && e.target.id === 'fp-nome') { e.preventDefault(); e.stopImmediatePropagation(); fpSalva(); } }, true);
  /* busca com espera de 300 ms; o campo tira o erro ao digitar */
  var fpEspera = null;
  function fpTiraErro(x, k) { var F = FP.f; if (!F || !F.erro || !F.erro[k]) return; delete F.erro[k]; x.removeAttribute('aria-invalid'); var s = $('#fp-' + k + '-e'); if (s) { s.textContent = ''; s.hidden = true; } }
  document.addEventListener('input', function (e) { var x = e.target, k; if (!x || !x.getAttribute) return;
    if (x.hasAttribute('data-fp-busca')) { FP.busca = x.value; clearTimeout(fpEspera); fpEspera = setTimeout(function () { var p = ($('#fp-busca') || {}).selectionStart; fpDesenha(); setTimeout(function () { var i = $('#fp-busca'); if (i) { i.focus(); if (p != null) i.setSelectionRange(p, p); } }, 0); }, 300); return; }
    if ((k = x.getAttribute('data-fp-f')) && FP.f && x.type !== 'checkbox') { FP.f[k] = x.value; fpTiraErro(x, k); } });
  /* ao sair do campo ou trocar: parcelas e prazo com teto, percentuais com duas casas; modalidade e conta redesenham o formulário (FPJ:147-240) */
  document.addEventListener('change', function (e) { var x = e.target, k, F = FP.f; if (!x || !x.getAttribute || !F || !(k = x.getAttribute('data-fp-f'))) return; fpLe(); fpTiraErro(x, k);
    if (k === 'ativo') { var t = $('#fp-st-t'); if (t) t.textContent = x.checked ? 'Ativo' : 'Inativo'; return; }
    if (k === 'parc') { F.avParc = ''; if (fpParc(F)) return fpForm('#fp-parc'); var d = $('#fp-parc-d'); if (d) { d.textContent = ''; d.hidden = true; } return; }
    if (k === 'prazo') { var v = parseInt(F.prazo, 10); if (!isNaN(v)) { F.prazo = String(v > 365 ? 365 : v < 0 ? 0 : v); x.value = F.prazo; } return; }
    if (k === 'desc' || k === 'juros' || k === 'multa' || k === 'aliq') { F[k] = fpPct(F[k]); x.value = F[k]; return; }
    if (k === 'fixo') { F.fixo = fpReal(F.fixo); x.value = F.fixo; return; }
    if (k === 'mod') { F.avParc = ''; fpParc(F); if (!fpAdi(F.mod)) F.adiant = false; return fpForm('#fp-mod'); }
    if (k === 'conta') fpForm('#' + x.id); });
  /* fica de fora: a paginação de 10 da produção (FPJ:409-456; o protótipo tem 6 formas), a conta removida pela limpeza do financeiro (abre vazia, FPC:116) e as formas prontas da empresa nova (@pendente, /objeto) */
  /* FIN-FORMA da main (/ds-codigo, 07/12; #1207-maestro-w-33 e #1207-desenho-revisao-36 (2)), a parte de Formas de pagamento, trazida do motor/08h-financeiro-forma.js na junção
     eng/oks-financeiro (14/12/2026): coluna Seleção do «Ação em lote», aba Atividades do Editar e «+ Incluir» da conta bancária. As peças comuns chegam por window.MOTOR_EXT.ffApi */
  var FFA = X.ffApi; if (FFA) {
    FP_GR = FFA.ffGr(FP_GR);
    var ffFl = fpLinha; fpLinha = function (f) { return FFA.ffPoe(ffFl.apply(this, arguments), FP_GR + ';min-height:calc(var(--altura-32) * 2)', FFA.ffCx(FP_TELA, FFA.FF_FP, f)); }; /* a linha do ramo leva a altura mínima de duas linhas (D-98) depois da grade */
    var ffFi = fpLista; fpLista = function () { return FFA.ffTab(FFA.ffPoe(ffFi.apply(this, arguments), FP_GR, FFA.FF_CAB), FP_GR, FP_TELA); };
    var ffFp = fpPagina; fpPagina = function () { var h = ffFp.apply(this, arguments); FFA.ffMede(); setTimeout(FFA.ffDepois, 0); return h; };
    FP_AC.ffaba = FFA.ffTroca;
    var ffPf = fpForm; fpForm = function () { ffPf.apply(this, arguments); var F = FP.f, v = $('.ds-dialogo-veu[data-fp-form]'); if (!F || !v) return; if (F.id) FFA.ffAbas(v, 'fp', 'Identificação', FP_TELA, fpAcha(F.id)); FFA.ffInc('.ds-dialogo-veu[data-fp-form] #fp-conta', 'fp', 'incconta', 'conta bancária'); };
    FP_AC.incconta = function () { fpLe(); var F = FP.f; fxVeuFecha('data-fp-form', true); FFA.FF.conta = { F: F, nome: '' }; FFA.FX.cbEd = null; window.MOTOR_EXT.cbAbre('+ Nova conta bancária'); }; /* D-153 (21/12): o formulário inteiro da conta bancária (bancos.js), o mesmo de Configurações e da Conciliação; era o antigo, com «Auvobank» */
    new MutationObserver(function () { var C = FFA.FF.conta; if (!C || $('#acx-camada')) { if (C) C.viu = C.viu || !!$('#acx-camada'); return; } if (!C.viu) return; FFA.FF.conta = null; if (!E.tela || E.tela.id !== FP_TELA) { FP.f = null; return; } if (C.nome && FFA.FX_CONTAS.indexOf(C.nome) >= 0) { C.F.conta = C.nome; if (C.F.erro) delete C.F.erro.conta; } /* D-153: a conta salva pelo bancos.js já está na base (Conciliação, Configurações e FX_CONTAS); volta escolhida */ FP.f = C.F; fpForm('#fp-conta'); }).observe(document.body, { childList: true });
  }
  /* D-153 (21/12, decisoes.md D-153, achado 5; varredura da conferência, D-113): o «Forma de pagamento» do modelo de contrato (Configurações › Modelos de contrato, novo e Editar)
     não tinha opção nenhuma, e o «+ Incluir» ao lado só dava o aviso. Na produção é a lista das formas da empresa (Contratos/Configuracoes.cshtml:90-115; contratoDetalhe.js:103-132).
     Aqui: a lista de busca do DS (12a), só da lista, com as formas ativas deste cadastro (FIN_FORMAS_ATIVAS); o «+ Incluir» abre «Adicionar forma de pagamento» por cima do modelo
     e a forma salva volta escolhida no campo. Dentro dessa janela fica sem o «+ Incluir» da conta bancária: a conta abre numa gaveta, que tomaria o lugar do modelo */
  var MOD_T = 'cadastro-modelos-de-contrato', MOD = { i: null };
  function modSr() { var h = document.querySelector('#acx-camada .acx-host'); return h && h.shadowRoot; }
  function modI(sr) { return sr && sr.querySelector('input[aria-label="Forma de pagamento"][data-r137p-cb]'); }
  function modPrep(sr, i0) { var i = i0 || modI(sr); if (!i) return; var dl = sr.getElementById('fp-mod-dl');
    if (!dl) { i.insertAdjacentHTML('afterend', '<datalist id="fp-mod-dl"></datalist>'); dl = sr.getElementById('fp-mod-dl'); }
    dl.innerHTML = window.FIN_FORMAS_ATIVAS().map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('');
    if (i.hasAttribute('data-fp-mod')) return; i.removeAttribute('readonly'); i.setAttribute('data-fp-mod', ''); i.setAttribute('list', 'fp-mod-dl'); i.setAttribute('data-so-lista', ''); i.setAttribute('role', 'combobox'); i.setAttribute('aria-autocomplete', 'list'); i.setAttribute('aria-expanded', 'false'); i.setAttribute('autocomplete', 'off'); }
  function modEv(e) { var g = e.composedPath ? e.composedPath()[0] : e.target; if (!E.tela || E.tela.id !== MOD_T || !g || !g.matches || !g.matches('input[aria-label="Forma de pagamento"][data-r137p-cb]')) return; var r = g.getRootNode(); if (r && r !== document) modPrep(r, g); }
  window.addEventListener('pointerdown', modEv, true); window.addEventListener('focusin', modEv, true);
  window.addEventListener('click', function (e) { if (!E.tela || E.tela.id !== MOD_T) return; var g = e.composedPath ? e.composedPath()[0] : e.target, b = g && g.closest && g.closest('button'), sr = modSr();
    if (!b || !sr || b.getRootNode() !== sr) return; var w = b.closest('[data-ds-candidato="Busca e incluir no campo"]'), i = w && modI(w); if (!i) return;
    e.stopImmediatePropagation(); e.preventDefault(); modPrep(sr, i); MOD.i = i; if (!FP.L) fpSemeia(); fpAbre(''); }, true); /* antes do aviso «Novo cadastro … aberto por cima» (10-ajustes) */
  var modForm0 = fpForm; fpForm = function () { modForm0.apply(this, arguments); if (!MOD.i) return; var c = $('.ds-dialogo-veu[data-fp-form] [data-fp-a=incconta]'); if (c) c.remove(); };
  var modGrava0 = fpGrava; fpGrava = function () { var n = FP.L ? FP.L.length : 0, i = MOD.i; modGrava0.apply(this, arguments); if (!i) return; MOD.i = null; if (!i.isConnected) return;
    if (FP.L.length > n) { var o = FP.L[FP.L.length - 1]; modPrep(i.getRootNode(), i); i.value = o.ativo ? o.nome : ''; i.dispatchEvent(new Event('input', { bubbles: true, composed: true })); } setTimeout(function () { i.focus(); }, 0); };
  var modFx0 = FP_AC.formx; FP_AC.formx = function () { var i = MOD.i; MOD.i = null; modFx0.apply(this, arguments); if (i && i.isConnected) setTimeout(function () { i.focus(); }, 0); };
  X.fpMod = function () { if (E.tela && E.tela.id === MOD_T) modPrep(modSr()); };
  X.fpMod();
  X.fpag = { pinta: function () {} }; /* a página se redesenha sozinha (o observador do #conteudo, acima) */
  FGX.solta(); /* o pedido da tela que esperou este arquivo */
})();
