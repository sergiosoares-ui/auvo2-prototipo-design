/* 19/12/2026 (robô peso: a pasta passou de 505 arquivos): este arquivo leva também filtro-busca, na ordem de carga de antes, sem mudar comportamento. Cada parte guarda a própria chave em MOTOR_EXT; o carregador (fvSob, motor/13-aberto-fatura.js) não carrega o mesmo arquivo duas vezes. */
/* ===== sob-demanda/config-validacoes.js ===== (PM do Financeiro, 12/12/2026; 2ª passada da conferência de tela, voltas 20 a 23; D-88, D-109)
   Carregado só quando abre a Numeração inutilizada da NF-e, as Automações ou Configurações › Financeiro e Contrato (08q, abreTela) e quando abre uma automação de cobrança (08y,
   acbAbre); o primeiro carregamento fica no teto de 4,63 MB.

   Nova inutilização (voltas 20 e 21; regra cadastro-numeracao-inutilizada-da-nf-e.feature, «Recusas da inutilização de numeração da NF-e»; D-36 item 17, D-46 itens 30 e 34):
   - Série, Número inicial e Número final só aceitam dígitos (InutilizacaoFaixaModal.cshtml:73-81, onkeypress só de 0 a 9). Os campos vazios, o teclado numérico e a ajuda
     «De 15 a 300 caracteres» (o limite da validação da produção, Index.cshtml:1994) estão na própria captura, telas/acoes/capturas-recuperadas.json;
   - ao criar, depois do «Preencha …» dos campos com * (10e), as recusas da produção, uma por vez e na ordem dela (Auvo_Suite Index.cshtml:1986-1996, cada uma com return):
     «O número inicial deve ser menor ou igual ao numero final da sequência.», «Os números iniciais e finais da sequência não podem ser iguais a 0» e
     «O motivo da inutilização deve ser preenchido com no mínimo 15 e no máximo 300 caracteres.»; e a do servidor, «Esta faixa de notas fiscais já se encontra inutilizada!»
     (auvo.internal ProdutoNotaFiscalCommandHandler.cs:1337-1348), que vale para a mesma série com o mesmo número inicial e o mesmo final (NotaFiscalRepository.cs:524-534):
     uma faixa que só se sobrepõe a outra passa, como na produção. A produção compara também a empresa emitente; aqui só a empresa principal inutiliza (regra), e a
     comparação é a da série e dos números;
   - a produção mostra a recusa num aviso; aqui ela fica embaixo do campo, com o foco nele (o padrão do «Preencha …» do 10e), e sai quando o campo muda.
   Fica fora: a recusa do PlugNotas para números de NF-e já autorizada ou cancelada (ProdutoNotaFiscalCommandHandler.cs:1356-1390), que depende das notas do exemplo.

   Cobrança automática dos contratos e das faturas (voltas 22 e 23; Configurações › Financeiro › Lembrete de fatura e Automações; regra cadastro-automacoes.feature):
   «Antes do vencimento» ou «Após o vencimento» marcado com os dias em «Selecione» não salva: «O número de dias antes do vencimento deve ser informado.» e
   «O número de dias após o vencimento deve ser informado.» (auvo.internal ConfiguracaoEnvioEmailCobrancaValidatorBase.cs:24-32), embaixo dos dias, com o foco no primeiro. */
(function () {
  var M = window.MOTOR_EXT; if (!M || M.cfv) return;
  var TX = { ini: 'O número inicial deve ser menor ou igual ao numero final da sequência.', zero: 'Os números iniciais e finais da sequência não podem ser iguais a 0',
    mot: 'O motivo da inutilização deve ser preenchido com no mínimo 15 e no máximo 300 caracteres.', ja: 'Esta faixa de notas fiscais já se encontra inutilizada!' };
  var NUM = ['Série', 'Número inicial', 'Número final'], TELA = 'numeracao-inutilizada-da-nf-e';
  function tx(x) { return (x && x.textContent || '').replace(/\s+/g, ' ').trim(); }
  function raiz() { var h = document.querySelector('#acx-camada .acx-host'); return h && h.shadowRoot; }
  function aside(r) { return r && r.querySelector('aside[aria-label="Nova inutilização"]'); }
  /* o campo pelo rótulo («Série *»): o visível do label, como o 10e lê (o input escondido da Justificativa fica de fora) */
  function campo(as, rot) { var l = [].filter.call(as.querySelectorAll('label'), function (x) { var s = x.querySelector('span'); return s && tx(s).replace(/ \*$/, '') === rot; })[0];
    return l ? [].filter.call(l.querySelectorAll('input,textarea'), function (i) { return i.style.display !== 'none' && !i.hidden; })[0] || null : null; }

  /* ----- erro embaixo do campo (.ds-campo-erro, como o 10e e o 10c) ----- */
  function erra(L, pre) { L.forEach(function (x, k) { var c = x[0], m = c.parentNode.querySelector('[data-cfv-m]');
      if (!m) { m = document.createElement(pre ? 'span' : 'div'); m.className = pre ? 'm' : 'ds-campo-erro'; m.setAttribute('data-cfv-m', ''); m.setAttribute('role', 'alert'); m.id = 'cfv-m-' + (pre || '') + k; c.insertAdjacentElement('afterend', m); }
      m.textContent = x[1]; c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', m.id); if (pre) c.parentNode.classList.add('err'); });
    var f = L[0][0]; f.focus(); if (f.scrollIntoView) f.scrollIntoView({ block: 'center' }); }
  function tira(c) { var m = c && c.parentNode && c.parentNode.querySelector('[data-cfv-m]'); if (!m) return; m.remove(); c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); c.parentNode.classList.remove('err'); }

  /* ----- Nova inutilização: as recusas, pelo gancho do salvar do 10e (encadeado com o do bancos.js) ----- */
  function faixas() { var D = M.nfatApi && M.nfatApi.D(), gs = D && D.ajustes && D.ajustes.cadastros && D.ajustes.cadastros[TELA], o = [];
    (Array.isArray(gs) ? gs : []).forEach(function (g) { (g.linhas || []).forEach(function (l) { var p = String(l.s || '').split(' a '); if (p.length === 2) o.push([String(l.t || '').trim(), +p[0].replace(/\D/g, ''), +p[1].replace(/\D/g, '')]); }); });
    return o; }
  function valida(as) { var se = campo(as, 'Série'), a = campo(as, 'Número inicial'), b = campo(as, 'Número final'), j = campo(as, 'Justificativa'), L = [];
    if (!se || !a || !b || !j) return false; [se, a, b, j].forEach(tira);
    if ([se, a, b, j].some(function (c) { return !String(c.value || '').trim(); })) return false; /* o «Preencha …» é do 10e */
    var n0 = parseInt(a.value, 10), n1 = parseInt(b.value, 10), s = se.value.trim();
    if (n0 > n1) L.push([b, TX.ini]);
    else if (!(n0 > 0) || !(n1 > 0)) L.push([!(n0 > 0) ? a : b, TX.zero]);
    else if (j.value.length < 15 || j.value.length > 300) L.push([j, TX.mot]);
    else if (faixas().some(function (f) { return f[0] === s && f[1] === n0 && f[2] === n1; })) L.push([a, TX.ja]);
    if (!L.length) return false; erra(L); return true; }
  var EA0 = M.edsAntes;
  M.edsAntes = function (r, b) { var as = r && r.querySelector('aside[aria-label="Nova inutilização"]'); if (!as) return EA0 ? EA0.apply(this, arguments) : false; return valida(as); };

  window.addEventListener('input', function (e) { var g = e.composedPath && e.composedPath()[0], r = raiz(), as = aside(r); if (!as || !g || !g.getRootNode || g.getRootNode() !== r) return;
    if (NUM.some(function (k) { return campo(as, k) === g; })) { var d = g.value.replace(/\D/g, ''); if (d !== g.value) g.value = d; }
    tira(g); }, true);

  /* ----- Cobrança automática: os dias do «Antes» e do «Após» (08y, acbSalva) ----- */
  var ACB = [['antes', 'diasAntes', 'O número de dias antes do vencimento deve ser informado.'], ['apos', 'diasApos', 'O número de dias após o vencimento deve ser informado.']];
  function acbFalta(a, x) { var c = a.querySelector('[data-acb="' + x[0] + '"]'), s = a.querySelector('[data-acb="' + x[1] + '"]'); return s && c && c.checked && !(+s.value > 0) ? s : null; }
  function acb() { var a = document.querySelector('#cr-aba[data-acb]'), L = []; if (!a) return false;
    ACB.forEach(function (x) { var s = a.querySelector('[data-acb="' + x[1] + '"]'); tira(s); if (acbFalta(a, x)) L.push([s, x[2]]); });
    if (!L.length) return false; erra(L, 'a'); return true; }
  document.addEventListener('change', function (e) { var a = e.target && e.target.closest && e.target.closest('#cr-aba[data-acb]'); if (!a) return;
    ACB.forEach(function (x) { var s = a.querySelector('[data-acb="' + x[1] + '"]'); if (s && s.hasAttribute('aria-invalid') && !acbFalta(a, x)) tira(s); }); });

  M.cfv = { pinta: function () {}, acb: acb };
})();
/* sob-demanda/filtro-busca.js · a busca nas listas longas dos filtros dos relatórios (18/12/2026, paridade D-115, item 11; AT-9310 e AT-9362, PR 16011).
   Produção 3.90.0 (Auvo_Suite 4b9e2da21e): Scripts/Pages/filtros/filtroSelect2.js (a lista com o campo de busca nas listas que podem ser longas; «Nenhum resultado»;
   a lista abre alinhada ao filtro e dentro da tela), dreGerencial.js:2785-2786 (Conta e Centro de custo), fluxoDeCaixa.js:265-266 (Conta bancária e Categoria),
   relatorioCentroCusto.js:57-58 (Centro, Grupo e Tipo). Regras: relatorio-dre-gerencial.feature, relatorio-fluxo-de-caixa.feature e relatorio-centros-de-custo.feature.
   Como liga: o relatório marca o <select> com data-fbusca e carrega este arquivo (MOTOR_EXT.sob('fbusca', 'filtro-busca')). O <select> continua sendo o valor e o
   evento: ao escolher, o valor vai para ele e ele dispara «change», como antes. Só a lista muda: em vez da nativa, abre a do design system (a mesma .li-sug dos
   campos de busca), com o campo «Buscar» no alto. Teclado: Enter, espaço ou Alt+↓ no filtro abrem; ↑/↓ andam; Enter escolhe; Esc fecha e devolve o foco. */
(function () {
  'use strict';
  var M = window.MOTOR_EXT; if (!M || M.fbusca) return;
  var P = null, SEL = null, AT = -1;
  function sA(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rot(s) { var l = s.closest('label'), t = s.getAttribute('aria-label') || (l ? [].filter.call(l.childNodes, function (c) { return c.nodeType === 3; }).map(function (c) { return c.textContent; }).join(' ').trim() : ''); return t || 'a lista'; }
  function css() { if (document.getElementById('fbusca-css')) return; var st = document.createElement('style'); st.id = 'fbusca-css';
    st.textContent = '#fbusca{position:fixed;z-index:60;box-sizing:border-box;display:flex;flex-direction:column;gap:var(--md-sys-space-4);padding:var(--md-sys-space-8);background:var(--fundo-superficie);border:1px solid var(--borda-campo);border-radius:8px;box-shadow:var(--sombra-2);font:inherit;color:var(--texto-principal)}' +
      '#fbusca input{box-sizing:border-box;width:100%;font:inherit;padding:6px 10px;border:1px solid var(--borda-campo);border-radius:6px;background:var(--fundo-superficie);color:inherit}#fbusca input:focus-visible{outline:2px solid var(--borda-foco);outline-offset:1px}' +
      '#fbusca ul{margin:0;padding:0;list-style:none;overflow-y:auto;max-height:280px}#fbusca li{padding:7px 10px;border-radius:6px;cursor:pointer}#fbusca li[aria-selected=true],#fbusca li:hover{background:var(--fundo-selecionado)}' +
      '#fbusca li[data-g]{cursor:default;font-weight:500;color:var(--texto-secundario);padding-top:10px}#fbusca li[data-g]:hover{background:none}#fbusca li[aria-disabled=true]{color:var(--texto-secundario);cursor:not-allowed}#fbusca li[aria-disabled=true]:hover{background:none}' +
      '#fbusca li[data-vazio]{cursor:default;color:var(--texto-secundario)}#fbusca li[data-vazio]:hover{background:none}#fbusca li[data-esc]::after{content:" ✓";color:var(--texto-secundario)}';
    document.head.appendChild(st); }
  function itens(s) { var L = []; [].forEach.call(s.children, function (c) { if (c.tagName === 'OPTGROUP') { L.push({ g: c.label }); [].forEach.call(c.children, function (o) { L.push({ v: o.value, t: o.textContent, d: o.disabled }); }); } else if (c.tagName === 'OPTION') L.push({ v: c.value, t: c.textContent, d: c.disabled }); }); return L; }
  function lista() { if (!P || !SEL) return; var q = sA(P.querySelector('input').value).trim(), L = itens(SEL), out = [], g = null;
    L.forEach(function (x) { if (x.g != null) { g = x.g; return; } if (q && sA(x.t).indexOf(q) < 0) return; if (g != null) { out.push({ g: g }); g = null; } out.push(x); });
    var ul = P.querySelector('ul'), n = 0;
    ul.innerHTML = out.filter(function (x) { return x.g == null; }).length ? out.map(function (x) { if (x.g != null) return '<li data-g="" role="presentation">' + esc(x.g) + '</li>';
      return '<li role="option" id="fbusca-o' + (n++) + '" data-v="' + esc(x.v) + '"' + (x.d ? ' aria-disabled="true"' : '') + (x.v === SEL.value ? ' data-esc=""' : '') + ' aria-selected="false">' + esc(x.t) + '</li>'; }).join('')
      : '<li data-vazio="" role="presentation">Nenhum resultado</li>';
    AT = -1; marca(); }
  function opts() { return P ? [].slice.call(P.querySelectorAll('li[role=option]:not([aria-disabled=true])')) : []; }
  function marca() { var o = opts(), inp = P.querySelector('input'); o.forEach(function (li, i) { li.setAttribute('aria-selected', String(i === AT)); }); if (o[AT]) { inp.setAttribute('aria-activedescendant', o[AT].id); o[AT].scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant'); }
  function poe() { if (!P || !SEL) return; var r = SEL.closest('label') ? SEL.closest('label').getBoundingClientRect() : SEL.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var w = Math.max(r.width, 260); P.style.minWidth = w + 'px'; P.style.maxWidth = Math.min(480, vw - 16) + 'px'; var pw = P.getBoundingClientRect().width;
    P.style.left = Math.max(8, Math.min(r.left, vw - pw - 8)) + 'px'; var ph = P.getBoundingClientRect().height, abaixo = r.bottom + 4 + ph <= vh || r.top - 4 - ph < 0;
    P.style.top = (abaixo ? r.bottom + 4 : r.top - 4 - ph) + 'px'; }
  function fecha(volta) { if (!P) return; var s = SEL; P.remove(); P = null; SEL = null; AT = -1; if (s) { s.setAttribute('aria-expanded', 'false'); if (volta) s.focus(); } }
  function abre(s) { fecha(); css(); SEL = s; var r = rot(s);
    P = document.createElement('div'); P.id = 'fbusca'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', r);
    P.innerHTML = '<input type="search" placeholder="Buscar" aria-label="Buscar em ' + esc(r) + '" role="combobox" aria-expanded="true" aria-controls="fbusca-l" aria-autocomplete="list" autocomplete="off"><ul id="fbusca-l" role="listbox" aria-label="' + esc(r) + '"></ul>';
    document.body.appendChild(P); s.setAttribute('aria-expanded', 'true'); lista(); poe(); P.querySelector('input').focus(); }
  function escolhe(li) { if (!li || !SEL || li.getAttribute('aria-disabled') === 'true') return; var s = SEL, v = li.getAttribute('data-v'); fecha(true); if (s.value !== v) { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); } }
  /* no filtro marcado: o clique e as teclas que abririam a lista nativa abrem esta */
  window.addEventListener('mousedown', function (e) { var s = e.target && e.target.closest && e.target.closest('select[data-fbusca]'); if (s) { e.preventDefault(); if (SEL === s) fecha(true); else { s.focus(); abre(s); } return; }
    if (P && !P.contains(e.target)) fecha(false); }, true);
  window.addEventListener('keydown', function (e) { var s = e.target && e.target.matches && e.target.matches('select[data-fbusca]') ? e.target : null;
    if (s && !P && (e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown') || e.key === 'F4')) { e.preventDefault(); abre(s); return; }
    if (!P || !P.contains(e.target)) return; var o = opts();
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fecha(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); AT = Math.min(o.length - 1, AT + 1); marca(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); AT = Math.max(0, AT - 1); marca(); }
    else if (e.key === 'Enter') { e.preventDefault(); escolhe(o[AT >= 0 ? AT : 0]); }
    else if (e.key === 'Tab') fecha(false); }, true);
  document.addEventListener('input', function (e) { if (P && e.target === P.querySelector('input')) { lista(); poe(); } }, true);
  document.addEventListener('click', function (e) { if (!P || !P.contains(e.target)) return; var li = e.target.closest('li[role=option]'); if (li) escolhe(li); }, true);
  window.addEventListener('resize', function () { fecha(false); }); window.addEventListener('scroll', function (e) { if (P && !P.contains(e.target)) fecha(false); }, true);
  M.fbusca = { pinta: function () {} };
})();
/* ===== janela da cobrança automática (22/12/2026, PM do Financeiro) ===== veio do motor/08y-financeiro-cobranca-automatica.js sem mudar o código, para o primeiro carregamento
   ficar no teto de 4,63 MB: este arquivo já carregava quando a automação abre (08y, acbAbre) e quando abrem as Automações e Configurações › Financeiro e Contrato (08q).
   O estado (ACB), o salvar e os ganchos ficam no 08y, que entrega aqui o que a janela lê (MOTOR_EXT.acbApi) e chama acbHtml, acbCss, acbAvisos e acbAlvoHtml. */
(function () {
  var M = window.MOTOR_EXT, A = M && M.acbApi; if (!A || M.acbJan) return;
  var $ = A.$, D = A.D(), esc = A.esc, pega = A.pega, stCss = A.stCss, fnePlug = A.fnePlug, fneI = A.fneI, acbEspOps = A.acbEspOps,
    ACB = A.ACB, ACB_TX = A.ACB_TX, ACB_ESP = A.ACB_ESP, ACB_LIM = A.ACB_LIM, ACB_NQ = A.ACB_NQ, ACB_NS = A.ACB_NS;
  var ACB_CLI = [['todos', 'Todos os clientes'], ['grupo', 'Um grupo de clientes'], ['um', 'Um cliente'], ['menos', 'Todos, menos os marcados']], ACB_GRUPOS = ['Condomínios', 'Rede de lojas'];
  var ACB_MOMS = [['noDia', 'No dia do vencimento'], ['antes', 'Antes do vencimento'], ['apos', 'Após o vencimento']];
  function acbClis() { return (pega(D, 'comercial.clientes') || []).map(function (x) { return x.titulo || x.nome; }).filter(Boolean); }
  function acbAlvoHtml(w) { if (w.cliModo === 'todos') return ''; var g = w.cliModo === 'grupo', l = g ? ACB_GRUPOS : acbClis(), sel = String(w.cliAlvo || '').split('|'), rot = g ? 'Grupo de clientes' : w.cliModo === 'um' ? 'Cliente' : 'Clientes fora do envio';
    if (w.cliModo === 'menos') return '<fieldset class="acb-g acb-fora"><legend class="d">' + esc(rot) + '</legend>' + l.map(function (n) { return '<label class="cr-chk acb-ck"><input type="checkbox" data-acb-fora="' + esc(n) + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> ' + esc(n) + '</label>'; }).join('') + '</fieldset>';
    return '<div class="cr-c"><label for="acb-alvo">' + esc(rot) + '</label><select id="acb-alvo" data-acb-txt="cliAlvo"><option value="">Selecione</option>' + l.map(function (n) { return '<option' + (w.cliAlvo === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div>'; }
  function acbMaisHtml(w) { var ck = function (c, rot) { return '<label class="cr-chk acb-ck"><input type="checkbox" data-acb="' + c + '"' + (w[c] ? ' checked' : '') + '> ' + esc(rot) + '</label>'; };
    return '<h4 class="acb-h4" id="acb-por">Por onde</h4><div class="acb-g" role="group" aria-labelledby="acb-por">' + ck('email', 'E-mail') + ck('whats', 'WhatsApp') + '</div>' +
      '<p class="d acb-dica">O e-mail é o envio de hoje. O WhatsApp sai pelo número conectado em Configurações › Canal do WhatsApp.</p><div class="st-aviso st-at" role="alert" data-acb-av="canal" hidden></div>' +
      '<h4 class="acb-h4">Mensagem de cada envio</h4><p class="d acb-dica">Em branco, vai o modelo do e-mail de cobrança.</p>' + ACB_MOMS.map(function (m) { return '<div class="cr-c" data-acb-msgm="' + m[0] + '"' + (w[m[0]] ? '' : ' hidden') + '><label for="acb-msg-' + m[0] + '">' + esc(m[1]) + '</label><textarea id="acb-msg-' + m[0] + '" rows="2" data-acb-txt="msg_' + m[0] + '" placeholder="Modelo do e-mail de cobrança">' + esc(w['msg_' + m[0]] || '') + '</textarea></div>'; }).join('') +
      '<h4 class="acb-h4" id="acb-cli-t">Para quais clientes</h4><div class="cr-c"><select data-acb-txt="cliModo" aria-labelledby="acb-cli-t">' + ACB_CLI.map(function (o) { return '<option value="' + o[0] + '"' + (w.cliModo === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div><div data-acb-alvo="">' + acbAlvoHtml(w) + '</div>'; }
  var ACB_MOM = ['Desabilitado', 'Habilitado: Ao criar o recebimento', 'Habilitado: Antes da data de Vencimento'];
  var ACB_DICA = { antes: 'Essa seleção diz respeito a quantidade de dias antes do vencimento e não ao dia do mês.', apos: 'Essa seleção diz respeito a quantidade de dias após o vencimento e não ao dia do mês.' };
  /* os itens que ficam fora do envio: contratos ativos e faturas em aberto sem destinatário (ObterTotaisSemDestinatariosCobranca) */
  function acbSemDest(k) { if (k === 'contrato') return (pega(D, 'financeiro.cobrancasRecorrentes') || []).filter(function (r) { return r.st === 'Ativo' && !((r.cad || {}).dest || []).length; }).length;
    return (pega(D, 'financeiro.faturas') || []).filter(function (f) { return !/^(Paga|Cancelada|Recebida)/.test(f.st || '') && !(f.destinatarios || []).length; }).length; }
  function acbAvDest(k) { var n = acbSemDest(k); if (n <= 0) return '';
    var t = k === 'fatura' ? (n === 1 ? '1 fatura em aberto sem destinatários da cobrança fica fora do envio automático.' : n + ' faturas em aberto sem destinatários da cobrança ficam fora do envio automático.')
      : (n === 1 ? '1 contrato ativo sem destinatários da cobrança fica fora do envio automático.' : n + ' contratos ativos sem destinatários da cobrança ficam fora do envio automático.');
    return esc(t) + ' <a href="#" data-acb-ver="' + k + '" style="color:var(--texto-link);font-weight:600">' + (k === 'fatura' ? 'Ver faturas' : 'Ver contratos') + '</a>'; }
  /* configuracoesCobranca.js:106-135 (decisão do PO de 23/11/2026: com os mesmos dias o aviso também aparece, com o texto de «mesmo dia») */
  function acbAvGer(w) { if (w.notaEsp === ACB_ESP[2] || w.notaEsp === ACB_ESP[3]) return acbAvEsp(w); if (w.momento === 0) return 'Com a geração automática desabilitada, as parcelas sem boleto ou Pix gerado recebem o e-mail de cobrança sem boleto e sem Pix.';
    if (w.momento === 2 && w.antes) { var de = w.diasAntes || 0, dg = w.diasGer || 0;
      if (dg > 0 && de === dg) return dg === 1 ? 'O boleto e o Pix são gerados 1 dia antes do vencimento, no mesmo dia do primeiro e-mail, e podem não ficar prontos antes do envio. Esse e-mail pode ser enviado sem boleto e sem Pix.'
        : 'O boleto e o Pix são gerados ' + dg + ' dias antes do vencimento, no mesmo dia do primeiro e-mail, e podem não ficar prontos antes do envio. Esse e-mail pode ser enviado sem boleto e sem Pix.';
      if (dg > 0 && de > dg) return (dg === 1 ? 'O boleto e o Pix são gerados 1 dia antes do vencimento' : 'O boleto e o Pix são gerados ' + dg + ' dias antes do vencimento') + ', depois do primeiro e-mail (' + de + ' dias antes). Esse e-mail é enviado sem boleto e sem Pix.'; }
    return ''; }
  var ACB_ETX = { fatura: 'Aplica-se apenas ao primeiro e-mail de cobrança de cada parcela, que só é enviado quando o que foi escolhido estiver pronto. Os demais são enviados nas datas configuradas. Faturas sem nota fiscal não aguardam a nota fiscal. Parcelas sem boleto ou Pix gerado pelo Auvo não aguardam o boleto ou Pix.',
    contrato: 'Aplica-se apenas ao primeiro e-mail de cobrança de cada parcela, que só é enviado quando o que foi escolhido estiver pronto. Os demais são enviados nas datas configuradas. Parcelas sem boleto ou Pix gerado pelo Auvo não aguardam o boleto ou Pix. Aguardam a nota fiscal só os contratos que geram a nota automaticamente em dia do mês e as parcelas que já têm nota fiscal.',
    lim: 'Ao atingir o limite, o primeiro e-mail de cobrança é enviado mesmo sem os itens pendentes.' };
  function acbEspHtml(k, w) { var sel = function (c, L) { return L.map(function (o) { return '<option' + (w[c] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); }, esp = w.notaEsp !== ACB_ESP[0];
    return '<div class="acb-gr acb-esp"><div class="cr-c"><label for="acb-ea">Primeiro e-mail aguarda' + fneI(ACB_ETX[k]) + '</label><select id="acb-ea" data-acb-txt="notaEsp">' + sel('notaEsp', acbEspOps()) + '</select></div>' +
      '<div class="cr-c" data-acb-elim=""' + (esp ? '' : ' hidden') + '><label for="acb-el">Limite da espera' + fneI(ACB_ETX.lim) + '</label><select id="acb-el" data-acb-txt="notaLim">' + sel('notaLim', ACB_LIM) + '</select></div>' +
      '<div class="cr-c acb-dias" data-acb-edias=""' + (esp && w.notaLim === ACB_LIM[1] ? '' : ' hidden') + '><select data-acb="espDias" aria-label="Dias após o vencimento">' + acbDiasOps(w.espDias, 0) + '</select> dias</div></div>'; }
  /* os avisos da espera pelo boleto (configuracoesCobranca.js:146-178), no lugar dos avisos da geração, só com a espera incluindo boleto ou Pix */
  function acbAvEsp(w) { var lim = w.notaLim === ACB_LIM[2] ? '' : w.notaLim === ACB_LIM[1] ? (w.espDias === 1 ? 'até 1 dia após o vencimento' : 'até ' + w.espDias + ' dias após o vencimento') : 'até o vencimento';
    if (w.momento === 0) return lim ? 'Com a geração automática desabilitada, o primeiro e-mail de cobrança aguarda o boleto ou Pix ser gerado manualmente ' + lim + '. Caso contrário, é enviado sem eles.' : 'Com a geração automática desabilitada, o primeiro e-mail de cobrança só é enviado quando o boleto ou Pix for gerado manualmente.';
    if (w.momento === 2 && w.antes) { var de = w.diasAntes || 0, dg = w.diasGer || 0, q = dg === 1 ? '1 dia antes do vencimento' : dg + ' dias antes do vencimento'; if (dg <= 0) return '';
      if (de === dg) return 'O boleto e o Pix são gerados ' + q + ', no mesmo dia do primeiro e-mail de cobrança. O envio aguarda ambos ficarem prontos.';
      if (de > dg) return 'O boleto e o Pix são gerados ' + q + ', depois da data do primeiro e-mail (' + (de === 1 ? '1 dia antes' : de + ' dias antes') + '). O e-mail aguarda e é enviado junto com eles.'; }
    return ''; }
  var ACB_NTX = { fatura: { d: 'A nota fiscal das faturas é enviada ao cliente por e-mail, com PDF e XML anexados.', av: 'A nota fiscal será anexada ao primeiro e-mail de cobrança (automático ou manual). Se nenhuma cobrança for enviada até o prazo configurado, a nota será enviada sozinha.' },
    contrato: { d: 'A nota fiscal dos contratos é enviada ao cliente por e-mail, com PDF e XML anexados.', av: 'A nota fiscal será anexada ao primeiro e-mail de cobrança da parcela (automático ou manual). Se nenhuma cobrança for enviada até o prazo configurado, a nota será enviada sozinha.' },
    nfe: 'Para NF-e, a legislação exige o envio ou a disponibilização imediata do XML após a autorização; ao ativar esta opção, essa responsabilidade passa a ser da empresa.',
    iq: 'A nota é enviada aos destinatários da cobrança e aos e-mails cadastrados na própria nota.', is: 'Se nenhum e-mail de cobrança for enviado até esse prazo, a nota é enviada sozinha.' };
  function acbNHtml(k, w) { if (typeof fnePlug === 'function' && !fnePlug()) return ''; var esp = w.notaQuando === ACB_NQ[1], dias = esp && w.notaSem === ACB_NS[1], dOps = ''; for (var i = 1; i <= 30; i++) dOps += '<option value="' + i + '"' + (+w.notaDias === i ? ' selected' : '') + '>' + i + '</option>';
    var sel = function (c, L) { return L.map(function (o) { return '<option' + (w[c] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); };
    return '<h3 class="acb-h3b" id="acb-tn">Envio da nota fiscal</h3><p class="d">' + esc(ACB_NTX[k].d) + '</p>' +
      '<div class="acb-gr"><div class="cr-c"><label for="acb-nq">Quando enviar' + fneI(ACB_NTX.iq) + '</label><select id="acb-nq" data-acb-txt="notaQuando">' + sel('notaQuando', ACB_NQ) + '</select></div>' +
      '<div class="cr-c" data-acb-nsem=""' + (esp ? '' : ' hidden') + '><label for="acb-ns">Enviar sem a cobrança' + fneI(ACB_NTX.is) + '</label><select id="acb-ns" data-acb-txt="notaSem">' + sel('notaSem', ACB_NS) + '</select></div>' +
      '<div class="cr-c" data-acb-ndias=""' + (dias ? '' : ' hidden') + '><label for="acb-nd">Dias após o vencimento</label><span style="display:flex;align-items:center;gap:var(--md-sys-space-8)"><select id="acb-nd" data-acb="notaDias">' + dOps + '</select> dias</span></div></div>' +
      '<div class="st-aviso st-at" role="status" data-acb-nav=""' + (esp ? '' : ' hidden') + '><p>' + esc(ACB_NTX[k].av) + '</p><p>' + esc(ACB_NTX.nfe) + '</p></div>'; }
  function acbDiasOps(v, sel) { var h = sel ? '<option value="0">Selecione</option>' : ''; for (var i = 1; i <= 30; i++) h += '<option value="' + i + '"' + (+v === i ? ' selected' : '') + '>' + i + '</option>'; return h; }
  function acbHtml(k) { var w = ACB.w, T = ACB_TX[k], ck = function (c, rot) { return '<label class="cr-chk acb-ck"><input type="checkbox" data-acb="' + c + '"' + (w[c] ? ' checked' : '') + '> ' + esc(rot) + '</label>'; },
      dias = function (c, rot, dica) { return '<div class="acb-l">' + ck(c, rot) + '<span class="cr-c acb-dias"><select data-acb="' + (c === 'antes' ? 'diasAntes' : 'diasApos') + '" aria-label="' + esc('Dias ' + (c === 'antes' ? 'antes' : 'após') + ' do vencimento') + '">' + acbDiasOps(w[c === 'antes' ? 'diasAntes' : 'diasApos'], 1) + '</select></span></div><p class="d acb-dica">' + esc(dica) + '</p>'; };
    return '<h3>' + esc(T.t1) + '</h3><p class="d">' + esc(T.d1) + '</p>' + (T.t2 ? '<h4 class="acb-h4">' + esc(T.t2) + '</h4>' : '') +
      '<div class="acb-g" role="group" aria-label="' + esc(T.t2 || T.t1) + '">' + ck('noDia', 'No dia do vencimento') + dias('antes', 'Antes do vencimento', ACB_DICA.antes) + dias('apos', 'Após o vencimento', ACB_DICA.apos) + '</div>' +
      acbEspHtml(k, w) + '<div class="st-aviso st-at" role="status" data-acb-av="dest" hidden></div>' + acbMaisHtml(w) +
      '<h3 class="acb-h3b" id="acb-t3">' + esc(T.t3) + '</h3><p class="d">' + esc(T.d3) + '</p>' +
      '<div class="acb-gr"><div class="cr-c"><select id="acb-mom" data-acb="momento" aria-labelledby="acb-t3">' + ACB_MOM.map(function (m, i) { return '<option value="' + i + '"' + (w.momento === i ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
      '<div class="cr-c" data-acb-dia=""' + (w.momento === 2 ? '' : ' hidden') + '><label for="acb-dg">Dia</label><select id="acb-dg" data-acb="diasGer">' + acbDiasOps(w.diasGer, 0) + '</select></div>' +
      '<p class="d acb-dica acb-dica-dia" data-acb-dia=""' + (w.momento === 2 ? '' : ' hidden') + '>' + esc(ACB_DICA.antes) + '</p></div>' +
      '<div class="st-aviso st-at" role="status" data-acb-av="ger" hidden></div>' + acbNHtml(k, w); }
  function acbCss() { if (typeof stCss === 'function') stCss(); /* o aviso do Financeiro (.st-aviso, 08m) */ if (document.getElementById('acb-css')) return; var s = document.createElement('style'); s.id = 'acb-css';
    s.textContent = '#cr-aba[data-acb] h3{margin:0}#cr-aba[data-acb] .acb-h3b{margin-top:var(--md-sys-space-16)}#cr-aba[data-acb] .acb-h4{margin:var(--md-sys-space-8) 0 0;font-size:var(--md-sys-typescale-label-large-size)}' +
      '#cr-aba[data-acb] .acb-g{display:flex;flex-direction:column;gap:var(--md-sys-space-8)}#cr-aba[data-acb] .acb-l{display:flex;align-items:center;gap:var(--md-sys-space-12)}' +
      '#cr-aba[data-acb] .acb-dica{margin:0}#cr-aba[data-acb] .acb-dias{display:inline-flex;flex:none}#cr-aba[data-acb] .acb-gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--md-sys-space-12);row-gap:var(--md-sys-space-4);align-items:end}#cr-aba[data-acb] .acb-dica-dia{grid-column:2}#cr-aba[data-acb] [data-acb-dia][hidden]{display:none}' +
      '#cr-aba[data-acb] .st-aviso[hidden],#cr-aba[data-acb] [data-acb-nsem][hidden],#cr-aba[data-acb] [data-acb-ndias][hidden]{display:none}#cr-aba[data-acb] [data-acb-msgm][hidden],#cr-aba[data-acb] [data-acb-elim][hidden],#cr-aba[data-acb] [data-acb-edias][hidden]{display:none}#cr-aba[data-acb] .acb-esp{margin-top:var(--md-sys-space-12)}#cr-aba[data-acb] .acb-fora{border:0;padding:0;margin:0}#cr-aba[data-acb] .acb-fora legend{padding:0}';
    document.head.appendChild(s); }
  function acbAvisos() { var a = $('#cr-aba[data-acb]'), w = ACB.w, k = ACB.k; if (!a || !w) return; var lig = w.noDia || w.antes || w.apos, d = a.querySelector('[data-acb-av="dest"]'), g = a.querySelector('[data-acb-av="ger"]'), dia = a.querySelector('[data-acb-dia]');
    var hd = lig ? acbAvDest(k) : '', hg = lig ? acbAvGer(w) : ''; if (d) { d.innerHTML = hd ? '<p>' + hd + '</p>' : ''; d.hidden = !hd; } if (g) { g.innerHTML = hg ? '<p>' + esc(hg) + '</p>' : ''; g.hidden = !hg; } if (dia) a.querySelectorAll('[data-acb-dia]').forEach(function (e) { e.hidden = w.momento !== 2; });
    a.querySelectorAll('[data-acb-msgm]').forEach(function (e) { e.hidden = !w[e.getAttribute('data-acb-msgm')]; });
    var esp = w.notaQuando === ACB_NQ[1]; a.querySelectorAll('[data-acb-nsem],[data-acb-nav]').forEach(function (e) { e.hidden = !esp; }); a.querySelectorAll('[data-acb-ndias]').forEach(function (e) { e.hidden = !(esp && w.notaSem === ACB_NS[1]); });
    var ea = w.notaEsp !== ACB_ESP[0]; a.querySelectorAll('[data-acb-elim]').forEach(function (e) { e.hidden = !ea; }); a.querySelectorAll('[data-acb-edias]').forEach(function (e) { e.hidden = !(ea && w.notaLim === ACB_LIM[1]); }); var cv = a.querySelector('[data-acb-av="canal"]'); if (cv && (w.email || w.whats)) { cv.hidden = true; cv.innerHTML = ''; } }
  M.acbJan = { acbHtml: acbHtml, acbCss: acbCss, acbAvisos: acbAvisos, acbAlvoHtml: acbAlvoHtml };
})();
