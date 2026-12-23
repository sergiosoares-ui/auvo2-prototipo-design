/* sob-demanda/nota-campos.js · os campos do destinatário e dos itens, comuns à nota de serviço (NFS-e) e à nota de produto (NF-e). 2ª passada da conferência, voltas 38 a 44
   e 47 (PM do Financeiro, 12/12/2026, D-44: o mesmo resultado da produção). Carregado pelo motor (13b-criar-nota-servico.js, nfcCarrega) quando a nota abre, para não pesar
   no primeiro carregamento (D-109). Usa o motor pela ponte window.MOTOR_EXT.nfeApi. Regras: regras/notas-fiscais.feature, cenário «Campos do destinatário e dos itens da nota».
   Produção (Auvo_Suite origin/master):
   - ao salvar, o servidor recusa com «{campo} vazio ou inválido» (NotaFiscalController.cs:2030-2113; Translate.resx notaFiscalCampoVazioOuInvalido): CPF ou CNPJ com dígito
     verificador, também o CNPJ alfanumérico (UtilValidaCampo.cs:131-230); E-mail, lista com «;» só no PlugNotas (AT-6920, :2086-2106; ?exemplo=enotas aceita um só);
     Telefone, quando preenchido, no padrão (UtilValidaCampo.cs:422-430); e a NFS-e sem serviço, «Selecione no mínimo um serviço» (:2034-2037). Logradouro, CEP e Bairro
     vazios já ficam no obrigatório do formulário;
   - máscaras e limites (NotaFiscalProdutoModalControl.js:1054-1073; ServicoModal.cshtml:145-196; ProdutoModal.cshtml:342-376): CPF/CNPJ com máscara e até 18 caracteres,
     CEP 00000-000, Inscrição municipal 20, E-mail 255, Logradouro 255, Número 10, Bairro 100, Complemento 255; na NF-e, Número e Inscrição estadual só com dígitos;
   - itens: a quantidade aceita dígitos e uma vírgula com até 2 casas e, ao sair do campo, vazia ou zero vira 1 (blocosNfse.js:62-112); valor unitário e desconto em R$ com
     a máscara de dinheiro, sem sinal nem letra (blocosNfse.js:911-925); na NF-e, «O desconto não pode ser maior que o valor do item.» trava o salvar e aparece como
     «{produto}: {problema}» (descontoItemNFe.js:14-50). O desconto em R$ e o total que não fica negativo são do componente de itens (13-aberto.js, opção descRs);
   - escolher o cliente traz os dados de cobrança dele (notaFiscalProduto.js:117-159; notaFiscalServico.js:800-830). O cadastro de cliente do protótipo só tem o endereço e
     a cidade e o telefone: entram Telefone, Logradouro, Número, Complemento, Município e UF; e-mail, CEP, bairro, contribuinte, inscrição estadual e consumidor final ficam para quando o cadastro
     os tiver (dados.json, com a junção FIN-JUNTA-3); 18/12: o cadastro tem a cobrança, e eles entram (cliCob, abaixo);
   - Data de cadastro desabilitada, em dd/mm/aaaa (ServicoModal.cshtml:147; ProdutoModal.cshtml:335);
   - 18/12 (paridade D-115, item 4; AT-6760): Data de competência na NFS-e, só no PlugNotas (?exemplo=enotas a esconde), obrigatória, começa hoje e recusa data futura com
     «A data de competência não pode ser posterior a hoje.» (ServicoModal.cshtml:152-153; competenciaNfse.js:11, :48, :63);
   - 18/12 (paridade D-115, item 5; AT-7014, PR 15907): «Descrição do serviço na nota» na NFS-e, só no PlugNotas, logo abaixo dos serviços. Produção 3.90.0 (Auvo_Suite 4b9e2da21e):
     Scripts/Pages/nota-fiscal/descricaoServicoNfse.js (DSN): as linhas de valores automáticos (Configurações › Nota fiscal › «Informações adicionais na NFS-e»), uma por
     serviço da lista, em cinza e sem edição (DSN:100-130, :242-270); a descrição de cada serviço, uma vez por serviço, editável só nesta nota (DSN:303-330); contador do texto
     inteiro «n / 1000» (DSN:360-368); sem nenhuma opção de valores automáticos a descrição é obrigatória, com «Informe a descrição do serviço.» ou «…de todos os serviços.»;
     acima do limite, «A nota passou {n} caracteres do limite do provedor. Encurte as descrições.» (DSN:335-350). As opções são as da empresa de exemplo
     (sob-demanda/nota-servico.js, INI › 12.345.678/0001-90: Valor Unitário e Quantidade); ?exemplo=sem-valores-automaticos desliga as três. A descrição começa com a do
     cadastro do serviço (a «Descrição do serviço na NFS-e»; o catálogo de exemplo não tem, então começa vazia). Com dois blocos (dois cadastros fiscais), a produção tem um
     campo por nota; aqui o campo é um só e cada nota leva as linhas e as descrições dos seus serviços. */
(function () {
  'use strict';
  var A = window.MOTOR_EXT.nfeApi; if (!A || window.MOTOR_EXT.nfCampos) return;
  var CR = A.CR, $ = A.$, esc = A.esc, NSV = 'nota-de-servico', NFE = 'nota-fiscal';
  var LIM = { 'CPF/CNPJ': 18, 'Inscrição municipal': 20, 'E-mail': 255, 'Logradouro': 255, 'Número': 10, 'Bairro': 100, 'Complemento': 255, 'CEP': 9, 'Código CIB': 9 };
  var E = {}, SERV = '', DESC = '';
  function eh() { return (CR.ab === NSV || CR.ab === NFE) && (!CR.ed || !!CR.ed.nota) && !CR.pilha; }
  function tx(v) { return String(v == null ? '' : v).trim(); }

  /* ----- máscaras ----- */
  function masca(s, pat) { var o = '', i = 0; for (var k = 0; k < pat.length && i < s.length; k++) { var p = pat.charAt(k); o += p === '0' || p === 'A' ? s.charAt(i++) : p; } return o; }
  function mDoc(v) { var l = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return l.length <= 11 && !/[A-Z]/.test(l) ? masca(l, '000.000.000-00') : masca(l.slice(0, 14), 'AA.AAA.AAA/AAAA-00'); }
  function mCep(v) { return masca(String(v || '').replace(/\D/g, '').slice(0, 8), '00000-000'); }
  function mMoeda(v) { var d = String(v || '').replace(/\D/g, '').replace(/^0+/, ''); if (!d) return String(v || '').replace(/\D/g, '') ? '0,00' : ''; while (d.length < 3) d = '0' + d;
    return d.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + d.slice(-2); }
  function fQtd(v) { var t = String(v || ''); t = (t.indexOf(',') >= 0 ? t.replace(/\./g, '') : t.replace(/\./g, ',')).replace(/[^0-9,]/g, ''); var i = t.indexOf(',');
    return i < 0 ? t : t.slice(0, i + 1) + t.slice(i + 1).replace(/,/g, '').slice(0, 2); }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function num(v) { var n = parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; }
  function qtdTx(q) { return q.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: false }); }

  /* ----- o que o servidor confere ----- */
  function cpf(v) { if (/^(\d)\1+$/.test(v) || v === '12345678909') return false; var n = v.split('').map(Number), s = 0, r, i;
    for (i = 0; i < 9; i++) s += (10 - i) * n[i]; r = s % 11; if ((r < 2 ? 0 : 11 - r) !== n[9]) return false;
    for (s = 0, i = 0; i < 10; i++) s += (11 - i) * n[i]; r = s % 11; return (r < 2 ? 0 : 11 - r) === n[10]; }
  function cnpj(v) { if (!/^[0-9A-Z]{12}\d\d$/.test(v) || v.slice(0, 12) === '000000000000') return false; var p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], p2 = [6].concat(p1), s = 0, r, d1, i;
    for (i = 0; i < 12; i++) s += (v.charCodeAt(i) - 48) * p1[i]; r = s % 11; d1 = r < 2 ? 0 : 11 - r;
    for (s = 0, i = 0; i < 12; i++) s += (v.charCodeAt(i) - 48) * p2[i]; s += d1 * p2[12]; r = s % 11; return d1 === +v.charAt(12) && (r < 2 ? 0 : 11 - r) === +v.charAt(13); }
  function docOk(v) { var a = String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return a.length === 11 && /^\d+$/.test(a) ? cpf(a) : a.length === 14 ? cnpj(a) : false; }
  function mailOk(v) { var m = tx(v); return !!m && m.length <= 100 && /^[^\s@]+@[^\s@]+$/.test(m); }
  function mailsOk(v) { var l = String(v || '').split(';').map(tx).filter(Boolean); return l.length > 0 && l.every(mailOk); }
  function telOk(v) { return !tx(v) || /\(?\b([0-9]{2,3}|0((x|[0-9]){2,3}[0-9]{2}))\)?\s*[0-9]{4,5}[- ]*[0-9]{4}\b/.test(String(v)); }
  function descProb() { if (CR.ab !== NFE) return ''; var it = (CR.itens || []).filter(function (i) { return (+i.d || 0) > (+i.q || 0) * (+i.u || 0); })[0];
    return it ? (it.nome ? it.nome + ': ' : '') + 'O desconto não pode ser maior que o valor do item.' : ''; }
  function confere() { if (!eh()) return true; var v = CR.val; E = {}; SERV = ''; DESC = descProb();
    if (CR.ab === NSV && !(CR.itens || []).length) SERV = 'Selecione no mínimo um serviço';
    if (!docOk(v['CPF/CNPJ'])) E['CPF/CNPJ'] = 'CPF ou CNPJ vazio ou inválido';
    if (!(A.ex('enotas') ? mailOk(v['E-mail']) : mailsOk(v['E-mail']))) E['E-mail'] = 'E-mail vazio ou inválido';
    if (!telOk(v['Telefone'])) E['Telefone'] = 'Telefone vazio ou inválido';
    if (CR.ab === NSV && !CR.val['§eNotas'] && tx(v['Data de competência']) > hoje()) E['Data de competência'] = 'A data de competência não pode ser posterior a hoje.'; /* AT-6760: competenciaNfse.js:11, :48 */
    var NFDE = ''; if (nfdOn() && (CR.itens || []).length) { CR.val['§nfdTentou'] = 1; NFDE = nfdErro(nfdCalc()); } /* AT-7014: DSN validar() */
    if (!SERV && !DESC && !NFDE && !Object.keys(E).length) return true;
    pinta(); var ab = $('#cr-aba'), f = ab && (ab.querySelector('[aria-invalid="true"][data-cr-v]') || ab.querySelector('[data-nfc-msg]'));
    if (!f && NFDE) f = ab && (ab.querySelector('[data-nfd] textarea[aria-invalid]') || ab.querySelector('[data-nfd] textarea'));
    if (f) { if (!f.matches('input,select,textarea')) f.setAttribute('tabindex', '-1'); f.focus(); } return false; }

  /* ----- Descrição do serviço na nota (AT-7014) ----- */
  var NFD_LIM = 1000, NFD_DICA = 'Define a "Descrição do Serviço" na nota, seguindo a ordem da lista. A primeira linha traz os valores automáticos (bloqueada) e o restante vem do cadastro. Alterações aqui valem apenas para esta nota. Limite total de 1.000 caracteres.';
  function nfdOn() { return CR.ab === NSV && !CR.val['§eNotas'] && eh(); }
  function nfdOpc() { return A.ex('sem-valores-automaticos') ? {} : { vu: 1, q: 1 }; }
  function nfdT() { var t = CR.val['§nfd']; if (!t || typeof t !== 'object') t = CR.val['§nfd'] = {}; return t; }
  function nfdK(it) { return String(it.ref || it.nome || ''); }
  function nfdLimpa(s) { var l = String(s == null ? '' : s).replace(/[\uD800-\uDFFF\uFEFF]/g, '').replace(/\r\n|\r|\u2028|\u2029/g, '\n').replace(/\t/g, ' ').replace(/\u00A0/g, ' ').split('\n').map(function (x) { return x.trim(); });
    while (l.length && !l[0]) l.shift(); while (l.length && !l[l.length - 1]) l.pop(); return l.join('\n'); }
  function nfdBrl(n) { return (Math.round(n * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function nfdLinha(it, o) { var q = +it.q || 0, u = +it.u || 0, d = +it.d || 0, b = q * u, p = [], ret = /^sim$/i.test(tx(CR.val['ISS retido na fonte'])), al = num(CR.val['Alíquota ISS (%)']);
    if (o.vu) p.push('Vl. Unit.: R$ ' + nfdBrl(u)); if (o.q) p.push('Qtde: ' + qtdTx(Math.round(q * 100) / 100));
    if (o.vl) { if (d > 0) p.push('Vl. Bruto: R$ ' + nfdBrl(b), 'Desconto: R$ ' + nfdBrl(d), 'Vl. Líquido: R$ ' + nfdBrl(b - d)); else p.push('Vl. Liq.: R$ ' + nfdBrl(ret ? b - b * al / 100 : b)); }
    return p.join(' '); }
  /* a nota da parcela da cobrança recorrente começa na descrição do serviço salva nela (D-115, item 5, parte do contrato; cobranca-recorrente-3.js, crd; contratoNotaFiscalServico.js:307 e :382) */
  function nfdCrp() { var x = CR.ctx && CR.ctx.crp, X = window.MOTOR_EXT && window.MOTOR_EXT.crec, r = x && X && X.crpRec ? X.crpRec(x.id) : null; return r && r.cad && r.cad.servD || null; }
  function nfdCalc() { var o = nfdOpc(), its = CR.itens || [], T = nfdT(), L = window.MOTOR_EXT.catItens(0, 1) /* D-150: os serviços da base de Configurações › Serviços */, auto = !!(o.vu || o.q || o.vl), sv = [], nm = {};
    its.forEach(function (it) { var k = nfdK(it); if (sv.indexOf(k) < 0) { sv.push(k); nm[k] = it.nome; if (T[k] == null) { var c = L.filter(function (x) { return x.id === it.ref; })[0], sd = nfdCrp(); T[k] = sd && sd[it.nome] != null ? sd[it.nome] : (c && c.descNfse) || ''; } } });
    var ln = auto ? its.map(function (it) { return nfdLinha(it, o); }) : [], ds = sv.map(function (k) { return nfdLimpa(T[k]); }), txt = ln.filter(Boolean).concat(ds.filter(Boolean)).join('\n');
    return { ln: ln, sv: sv, nm: nm, txt: txt, n: txt.length, obr: !auto, vz: sv.filter(function (k) { return !nfdLimpa(T[k]); }) }; }
  function nfdErro(r) { if (CR.val['§nfdTentou'] && r.obr && r.vz.length) return r.sv.length > 1 ? 'Informe a descrição de todos os serviços.' : 'Informe a descrição do serviço.';
    var x = r.n - NFD_LIM; return x > 0 ? (x === 1 ? 'A nota passou 1 caractere do limite do provedor. Encurte as descrições.' : 'A nota passou ' + x + ' caracteres do limite do provedor. Encurte as descrições.') : ''; }
  function nfd(ab) { var cx = ab.querySelector('[data-nfd]'); if (!nfdOn() || !(CR.itens || []).length) { if (cx) cx.remove(); return; }
    var g = ab.querySelector('section[data-cr-grupo="Serviços"]'); if (!g) return; var r = nfdCalc(), er = nfdErro(r), T = nfdT();
    if (!cx) { g.insertAdjacentHTML('beforeend', '<div class="cr-c nfd" data-nfd="" data-cr-campo="Descrição do serviço na nota"><span class="nfd-rot" id="nfd-rot">Descrição do serviço na nota<i class="req" aria-hidden="true" data-nfd-req="">*</i></span>' +
        '<div class="d">' + esc(NFD_DICA) + '</div><div class="nfd-cx" role="group" aria-labelledby="nfd-rot"><div class="nfd-v" data-nfd-v=""></div><div class="nfd-t" data-nfd-t=""></div></div>' +
        '<div class="nfd-rod"><span class="m" role="alert" data-nfd-m=""></span><span class="nfd-n" data-nfd-n=""></span></div></div>'); cx = ab.querySelector('[data-nfd]');
      if (!document.getElementById('nfd-css')) { var st = document.createElement('style'); st.id = 'nfd-css'; st.textContent = '#cr-aba .nfd{grid-column:1/-1}#cr-aba .nfd-rot{font-weight:500}#cr-aba .nfd-cx{border:1px solid var(--borda-campo);border-radius:var(--canto-caixa);padding:var(--md-sys-space-8)}' +
        '#cr-aba .nfd[data-err] .nfd-cx{border-color:var(--risco-texto);border-width:2px}#cr-aba .nfd-v div{color:var(--texto-secundario);user-select:none;white-space:pre-wrap}#cr-aba .nfd .nfd-t textarea{display:block;width:100%;border:0;border-radius:0;resize:vertical;font:inherit;padding:2px 0;min-height:0;background:transparent}#cr-aba .nfd .nfd-t textarea:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}' +
        '#cr-aba .nfd-rod{display:flex;justify-content:space-between;gap:8px}#cr-aba .nfd-n{margin-left:auto;color:var(--texto-secundario)}#cr-aba .nfd-n[data-estouro]{color:var(--risco-texto)}'; document.head.appendChild(st); } }
    var vh = r.ln.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join(''), v = cx.querySelector('[data-nfd-v]'); if (v.innerHTML !== vh) v.innerHTML = vh;
    var tb = cx.querySelector('[data-nfd-t]'), ex0 = {}; Array.prototype.slice.call(tb.querySelectorAll('textarea')).forEach(function (t) { var k = t.getAttribute('data-nfd-k'); if (r.sv.indexOf(k) < 0 || ex0[k]) t.remove(); else ex0[k] = t; });
    r.sv.forEach(function (k, i) { var t = ex0[k]; if (!t) { t = document.createElement('textarea'); t.rows = 1; t.maxLength = NFD_LIM; t.setAttribute('data-nfd-k', k); t.placeholder = 'Descrição de ' + r.nm[k]; t.setAttribute('aria-label', 'Descrição de ' + r.nm[k] + ' na nota'); t.value = T[k] || ''; }
      if (tb.children[i] !== t) tb.insertBefore(t, tb.children[i] || null); if (CR.val['§nfdTentou'] && r.obr && r.vz.indexOf(k) >= 0) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); });
    cx.querySelector('[data-nfd-req]').hidden = !r.obr; cx.querySelector('[data-nfd-m]').textContent = er; if (er) cx.setAttribute('data-err', ''); else cx.removeAttribute('data-err');
    var nn = cx.querySelector('[data-nfd-n]'); nn.textContent = r.n + ' / ' + NFD_LIM; if (r.n > NFD_LIM) nn.setAttribute('data-estouro', ''); else nn.removeAttribute('data-estouro'); return er; }
  window.addEventListener('input', function (e) { var t = e.target; if (!t || !t.matches || !t.matches('#cr-aba textarea[data-nfd-k]')) return; e.stopImmediatePropagation(); nfdT()[t.getAttribute('data-nfd-k')] = t.value; var ab = $('#cr-aba'); if (ab) nfd(ab); }, true);
  ['input', 'change', 'click'].forEach(function (ev) { window.addEventListener(ev, function (e) { var t = e.target; if (!nfdOn() || !t || !t.closest || !t.closest('#cr-aba') || t.closest('[data-nfd]')) return; setTimeout(function () { var ab = $('#cr-aba'); if (ab) nfd(ab); }, 0); }); });

  /* ----- o desenho: limites, data, erros e mensagens ----- */
  function msg(ab, k, t) { var la = ab.querySelector('[data-li-alvo]'), m = ab.querySelector('[data-nfc-msg="' + k + '"]');
    if (!t) { if (m) m.remove(); return; } if (!m && la) { la.insertAdjacentHTML('afterend', '<div class="d" role="alert" data-nfc-msg="' + k + '" style="color:var(--md-sys-color-error)"></div>'); m = ab.querySelector('[data-nfc-msg="' + k + '"]'); }
    if (m) m.textContent = t; }
  /* D-140 (20/12/2026, pedido do PO; conferência D-113): a Nova/Editar nota fiscal sem a coluna lateral. O que vale para as duas notas (o selo do status no cabeçalho e a
     linha fina dos vínculos no «Resumo da nota») tem o estilo aqui; na nota de serviço, a ordem da produção (ServicoModal.cshtml): Tomador → Operação → Serviços → tributos →
     Resumo (os totais) → Observação, sempre à vista. A nota de produto se arruma em sob-demanda/nota-produto.js. Nenhum campo nem capacidade sai (D-114). */
  function css2() { if (document.getElementById('nfc-css2')) return; var st = document.createElement('style'); st.id = 'nfc-css2'; st.textContent =
    '#cr-aba [data-nfe-oculto]{display:none!important}#cr-aba .nfe-selo{display:inline-flex;align-items:center;height:22px;margin-left:var(--md-sys-space-8);padding:0 var(--md-sys-space-8);border-radius:var(--md-sys-shape-corner-extra-small);font-size:var(--md-sys-typescale-label-small-size);font-weight:700;white-space:nowrap;vertical-align:middle}#cr-aba .cr-topo > div > .nfe-selo{margin-left:0;margin-top:var(--md-sys-space-4)}' +
    '#cr-aba .nfe-selo[data-tom=neutro]{background:var(--fundo-faixa);color:var(--texto-secundario)}#cr-aba .nfe-selo[data-tom=ok]{background:var(--sucesso-bg);color:var(--sucesso-texto)}#cr-aba .nfe-selo[data-tom=erro]{background:var(--risco-fundo);color:var(--risco-texto)}#cr-aba .nfe-selo[data-tom=espera]{background:var(--atencao-fundo);color:var(--atencao-texto)}' +
    '#cr-aba .nfe-vinc{grid-column:1/-1;margin-top:var(--espaco-12);display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:var(--md-sys-space-4);font-size:var(--texto-tamanho-12);color:var(--texto-secundario)}#cr-aba .nfe-vinc>.lb::after{content:":"}#cr-aba .nfe-vinc .cr-res{display:inline-flex;align-items:center;justify-content:flex-start;gap:var(--md-sys-space-4);width:auto;padding:0;border:0;background:none}#cr-aba .nfe-vinc>#cr-vin{flex-basis:100%}' +
    '#cr-aba .nfe-vinc [data-cr-vincular]{height:auto;min-height:0;padding:0;border:0;background:none;color:var(--acao-primaria);font-size:var(--texto-tamanho-12);font-weight:600;cursor:pointer}' +
    '#cr-aba section[data-cr-grupo="Observação"] .cr-c>label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '#cr-aba [data-nsv-totais]>.lb{display:none}#cr-aba [data-nsv-totais]>[role=group]{overflow:hidden;display:flex;flex-wrap:wrap;border:1px solid var(--borda-linha);border-radius:var(--canto-card)}' +
    '#cr-aba [data-nsv-totais] .cr-total{flex:1 1 120px;display:flex;flex-direction:column;gap:var(--md-sys-space-4);margin:0;padding:var(--espaco-12) var(--espaco-16);border-right:1px solid var(--borda-linha);font-size:var(--texto-tamanho-12);color:var(--texto-secundario);text-align:left}' +
    '#cr-aba [data-nsv-totais] .cr-total>b{font-size:var(--texto-tamanho-14);font-weight:600;color:var(--texto-principal)}#cr-aba [data-nsv-totais] .cr-total:last-child{border-right:0;align-items:flex-end;text-align:right;background:var(--fundo-faixa)}' +
    '#cr-aba [data-nsv-totais] .cr-total:last-child>b{font-size:var(--md-sys-typescale-title-medium-size);font-weight:700}'; document.head.appendChild(st); }
  function tom(st) { return /erro|rejeit|denegad|cancelad/i.test(st) ? 'erro' : /transmiss|pendente|processa/i.test(st) ? 'espera' : /^(emitida|enviada|autorizada)/i.test(st) ? 'ok' : 'neutro'; }
  function selo(ab) { var s = ab.querySelector('.cr-topo .s') || ab.querySelector('.cr-topo > div'), st = (CR.ed && CR.ed.st) || tx(CR.val['Status']) || 'Não emitida', se = s && s.querySelector('[data-nfe-st]');
    if (s && !se) { s.insertAdjacentHTML('beforeend', ' <span class="nfe-selo" data-nfe-st></span>'); se = s.querySelector('[data-nfe-st]'); } if (se) { se.textContent = st; se.setAttribute('data-tom', tom(st)); } }
  function layNsv(ab) { var pr = ab.querySelector('[data-cr-col="principal"]'); if (!pr) return; selo(ab);
    var rs = pr.querySelector('section[data-cr-grupo="Responsável e vínculos"]');
    if (rs && !rs.hasAttribute('data-nfe-resumo')) { rs.setAttribute('data-nfe-resumo', ''); rs.setAttribute('aria-labelledby', 'nfe-res-tt'); rs.insertAdjacentHTML('afterbegin', '<h3 id="nfe-res-tt">Resumo da nota</h3>');
      var sc = rs.querySelector('[data-cr-campo="Status"]'); if (sc) sc.setAttribute('data-nfe-oculto', '');
      var vl = rs.querySelector('[data-cr-ctx="vinculos"]'), vb = vl && vl.querySelector('[data-cr-vincular]'); if (vl) vl.classList.add('nfe-vinc'); if (vb) vb.insertAdjacentHTML('beforebegin', '<span aria-hidden="true">·</span>'); }
    var tt = rs && rs.querySelector('[data-nsv-totais]'), h3 = rs && rs.querySelector('#nfe-res-tt'); if (tt && h3 && h3.nextElementSibling !== tt) h3.after(tt);
    var md = pr.querySelector('section[data-cr-grupo="Mais dados"] > h3'); if (md) md.textContent = 'Tributos da nota';
    var ob = pr.querySelector('section[data-cr-grupo="Observação"]'); if (ob && ob.nextElementSibling) pr.appendChild(ob); }
  /* D-152 (lista fechada, item 6): a nota que já abre com o cliente (pela fatura: aba Notas fiscais, Mais opções, «Fatura criada», ⋮ da lista) traz os dados dele pelo mesmo
     preenchimento da nota avulsa (cliPoe), uma vez por abertura. Antes o aviso de troca de cliente chegava antes deste arquivo carregar e a nota abria sem CPF/CNPJ nem
     endereço. Como a produção, os dados vêm do cadastro do cliente (faturaNotaFiscalServico.js:232-234, BuscarDadosCliente) */
  var CLI0 = {};
  function pinta() { var ab = $('#cr-aba'); if (!ab || !eh()) return; if (!CR.ed && CR.val !== CLI0.v) { CLI0.v = CR.val; var nm = tx(CR.val['Cliente']); if (nm) { cliPoe(cliDados(nm) || {}); A.crAtualiza(); } } css2(); if (CR.ab === NSV) layNsv(ab); else selo(ab);
    Object.keys(LIM).forEach(function (k) { var i = ab.querySelector('input[data-cr-v="' + k + '"]'); if (i) i.setAttribute('maxlength', String(LIM[k])); });
    ['CPF/CNPJ', 'CEP'].concat(CR.ab === NFE ? ['Número', 'Inscrição estadual'] : []).forEach(function (k) { var i = ab.querySelector('input[data-cr-v="' + k + '"]'); if (i) i.setAttribute('inputmode', k === 'CPF/CNPJ' ? 'text' : 'numeric'); });
    var ic = CR.ab === NSV && !CR.val['§eNotas'] && ab.querySelector('input[data-cr-v="Data de competência"]'); /* AT-6760: começa hoje, também ao editar a nota antiga sem competência; o calendário não oferece dia futuro (competenciaNfse.js:63) */
    if (ic) { ic.setAttribute('max', hoje()); if (!tx(CR.val['Data de competência'])) { A.crAuto('Data de competência', hoje()); A.crAtualiza(); } } /* o crAtualiza refaz o «Falta preencher» do rodapé */
    var o = ab.querySelector('output[data-cr-v="Data de cadastro"]'), d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tx(CR.val['Data de cadastro'])); if (o && d) o.textContent = d[3] + '/' + d[2] + '/' + d[1];
    if (SERV && (CR.itens || []).length) SERV = ''; if (DESC) DESC = descProb();
    msg(ab, 'serv', SERV); msg(ab, 'desc', DESC); nfd(ab);
    Object.keys(E).forEach(function (k) { var cx = ab.querySelector('[data-cr-campo="' + k + '"]'); if (!cx) return; cx.classList.add('err'); var i = cx.querySelector('[data-cr-v]'); if (i) i.setAttribute('aria-invalid', 'true');
      var m = cx.querySelector('.m'); if (m) m.textContent = E[k]; else cx.insertAdjacentHTML('beforeend', '<div class="m" role="alert">' + esc(E[k]) + '</div>'); }); }
  function limpa(x, r) { delete E[r]; var cx = x.closest('.cr-c'), m = cx && cx.querySelector('.m'); if (m) m.remove(); if (cx) cx.classList.remove('err'); x.removeAttribute('aria-invalid'); }

  /* ----- enquanto se digita (na captura, antes do formulário e do componente de itens lerem o valor) ----- */
  window.addEventListener('input', function (e) { var x = e.target; if (!eh() || !x || !x.closest || !x.closest('#cr-aba') || x.tagName !== 'INPUT') return;
    var k = x.getAttribute('data-k'), r = x.getAttribute('data-cr-v'), v = x.value, nv = v;
    if (k && x.closest('[data-li]')) nv = k === 'q' ? fQtd(v) : k === 'u' || k === 'd' ? mMoeda(v) : v;
    else if (r === 'CPF/CNPJ') nv = mDoc(v); else if (r === 'CEP') nv = mCep(v);
    else if (CR.ab === NFE && (r === 'Número' || r === 'Inscrição estadual')) nv = v.replace(/\D/g, '');
    if (nv !== v) x.value = nv; if (r && E[r]) limpa(x, r); }, true);
  /* ao sair do campo: a quantidade vazia ou zero vira 1; na NF-e, o desconto maior que o item avisa na hora */
  window.addEventListener('change', function (e) { var x = e.target; if (!eh() || !x || !x.closest || !x.closest('#cr-aba [data-li]')) return; var k = x.getAttribute('data-k');
    if (k === 'q') { var q = Math.round(num(fQtd(x.value)) * 100) / 100, t = qtdTx(q > 0 ? q : 1); if (t !== x.value) { x.value = t; x.dispatchEvent(new Event('input', { bubbles: true })); } }
    if (k === 'd' || k === 'q' || k === 'u') { DESC = descProb(); var ab = $('#cr-aba'); if (ab) msg(ab, 'desc', DESC); } }, true);

  /* incluir ou tirar item (clique na sugestão ou na lixeira) não redesenha o formulário: as mensagens dos itens se refazem logo depois */
  window.addEventListener('click', function (e) { var x = e.target; if (!eh() || !x || !x.closest || !x.closest('#cr-aba') || (!SERV && !DESC)) return;
    setTimeout(function () { var ab = $('#cr-aba'); if (!ab) return; if (SERV && (CR.itens || []).length) SERV = ''; if (DESC) DESC = descProb(); msg(ab, 'serv', SERV); msg(ab, 'desc', DESC); }, 0); }, true);

  /* ----- escolher o cliente traz os dados de cobrança que o cadastro tem ----- */
  function cliDados(nome) { var c = ((A.D().comercial || {}).clientes || []).filter(function (q) { return (q.nome || q.titulo) === nome; })[0], s = c && ((c.ab || {}).secoes || []).filter(function (x) { return x[0] === 'Endereço'; })[0];
    var cl = (A.D().tabelas || {}).clientes || {}, ck = Object.keys(cl).filter(function (id) { return cl[id].nome === nome; })[0], r = {}, i = -1, p;
    if (ck && cl[ck].ct && cl[ck].ct[2]) r['Telefone'] = cl[ck].ct[2]; if (ck && cl[ck].doc) r['CPF/CNPJ'] = cl[ck].doc;
    var cb = c && c.cobranca, pt = cb && cb.partes; if (pt) return cliCob(r, cb, pt);
    if (!s) return Object.keys(r).length ? r : null; p = String(s[2] || '').split(' · ');
    p.forEach(function (x, j) { if (i < 0 && /,\s*\d+\s*$/.test(x)) i = j; }); if (i < 0) return Object.keys(r).length ? r : null;
    var m = /^(.*?),\s*(\d+)\s*$/.exec(p[i]); r['Logradouro'] = m[1]; r['Número'] = m[2];
    var cm = (((CR.j || {}).objetos || {})[CR.ab] || {}).grupos || [], ops = []; cm.forEach(function (g) { (g.campos || []).forEach(function (f) { if (f.rotulo === 'Município') ops = f.opcoes || []; }); });
    var cid = p[p.length - 1]; if (ops.indexOf(cid) >= 0 && p.length - 1 > i) { r['Município'] = cid; r['UF'] = 'SC'; } /* a lista do protótipo tem só cidades de SC */
    var resto = p.slice(i + 1, r['Município'] ? p.length - 1 : p.length); if (resto.length) r['Complemento'] = resto.join(', ');
    return r; }
  /* 18/12 (paridade D-115): o cadastro do cliente passou a ter a cobrança (dados.json, cobranca, CAD-1 do PM do Service, 16/12), e a nota traz dela o que a produção traz:
     CEP, Logradouro, Número, Complemento, Bairro, Município e UF, E-mail, Contribuinte ICMS, Inscrição estadual e Consumidor final na NF-e (notaFiscalProduto.js:117-138,
     origin/master 3880a5fbad; Consumidor final não informado vale «Não», :136-137) e E-mail, endereço e Inscrição municipal na NFS-e (notaFiscalServico.js:829-836).
     Só entra o campo que a nota tem; o vazio não apaga o que a pessoa já digitou (crAuto) */
  var CONTRIB = { 'Não contribuinte': '1 - Não contribuinte', 'Contribuinte': '2 - Contribuinte', 'Contribuinte isento': '3 - Isento', 'Isento': '3 - Isento' };
  function cliCob(r, cb, pt) { var tem = {}, o = ((CR.j || {}).objetos || {})[CR.ab] || {}, ops = [];
    (o.grupos || []).concat(o.mais || []).forEach(function (g) { (g.campos || []).forEach(function (f) { tem[f.rotulo] = 1; if (f.rotulo === 'Município') ops = f.opcoes || []; }); });
    var v = { 'CEP': pt[0], 'Número': pt[1], 'Logradouro': pt[2], 'Complemento': pt[3], 'Bairro': pt[4], 'E-mail': cb.emails, 'Inscrição estadual': cb.ie, 'Inscrição municipal': cb.im,
      'Contribuinte ICMS': CONTRIB[cb.contribuinte], 'Consumidor final': cb.consumidorFinal === 'Sim' ? 'Sim' : 'Não' };
    if (pt[5] && ops.indexOf(pt[5]) >= 0) { v['Município'] = pt[5]; v['UF'] = pt[6]; }
    Object.keys(v).forEach(function (k) { if (tem[k] && v[k]) r[k] = v[k]; }); return Object.keys(r).length ? r : null; }
  /* 18/12 (conferência da triagem): trocar o cliente põe em cada campo que vem do cliente o valor do novo, também o vazio, como a produção (notaFiscalProduto.js:118-153,
     notaFiscalServico.js:811-836): sem cobrança, tudo limpa e o Contribuinte volta ao 1 e o Consumidor final a «Não». No 2.0, o que a pessoa digitou fica: só se troca o campo
     vazio, o que veio do cliente anterior (CR.auto) e o que está no valor de partida da nota */
  var DO_CLI = ['CPF/CNPJ', 'Telefone', 'E-mail', 'CEP', 'Logradouro', 'Número', 'Complemento', 'Bairro', 'UF', 'Município', 'Inscrição municipal', 'Contribuinte ICMS', 'Inscrição estadual', 'Consumidor final'];
  function cliPoe(r) { var o = ((CR.j || {}).objetos || {})[CR.ab] || {}, pad = {}; CR.auto = CR.auto || {};
    (o.grupos || []).concat(o.mais || []).forEach(function (g) { (g.campos || []).forEach(function (f) { pad[f.rotulo] = f.valor == null ? '' : String(f.valor); }); });
    DO_CLI.forEach(function (k) { if (!(k in pad)) return; var cur = CR.val[k] == null ? '' : String(CR.val[k]), nv = r[k] ? r[k] : pad[k];
      if (A.crT(cur) && CR.auto[k] !== cur && cur !== pad[k]) return; CR.auto[k] = cur; A.crAuto(k, nv); }); }
  document.addEventListener('change', function (e) { var x = e.target; if (!eh() || !x || !x.matches || !x.matches('#cr-aba [data-cr-v="Cliente"]')) return;
    cliPoe(cliDados(tx(x.value)) || {}); A.crAtualiza(); });

  /* a recusa da data futura também ao mudar o campo, não só ao salvar (competenciaNfse.js:48; conferência do bloco 1, 18/12) */
  document.addEventListener('change', function (e) { var x = e.target; if (!nfdOn() || !x || !x.matches || !x.matches('#cr-aba input[data-cr-v="Data de competência"]')) return;
    if (tx(x.value) > hoje()) { E['Data de competência'] = 'A data de competência não pode ser posterior a hoje.'; var ab = $('#cr-aba'); if (ab) pinta(); } else if (E['Data de competência']) limpa(x, 'Data de competência'); });

  window.MOTOR_EXT.nfCampos = { pinta: pinta, confere: confere, docOk: docOk };
})();
