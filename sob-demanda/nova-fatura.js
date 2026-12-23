/* Nova fatura · o que ela ganhou da Nova Fatura da produção (LOTE 2 da conferência de tela, grupo A, itens 3 a 7; PM do Financeiro, 10/12/2026).
   Carregado só quando a janela «Nova fatura» abre (D-105 item 2: o primeiro carregamento fica no teto de 4,9 MB); usa o motor pela ponte
   MOTOR_EXT.nfatApi (13-aberto-fatura.js). Os campos simples estão em telas/criar.json (CPF/CNPJ, «Dados da fatura» com Data de emissão, Categoria e
   Centro de custo, Nota interna, Rodapé, Criado por); aqui ficam:
   - as opções de Categoria e Centro de custo e os valores de partida: a data de hoje e quem cria (SecaoLateral.cshtml:205-222 e a lateral da fatura);
   - o CPF/CNPJ e o centro de custo que vêm do cliente; o CPF/CNPJ só se edita quando o cliente não tem um (SecaoLateral.cshtml:121-125, como a Faturar);
   - «Custos adicionais» (a produção: «Custos Adicionais (Não será lançado em nota fiscal)»), com o lançamento da OS, só com custo do cadastro e com
     «Cadastrar outro»; o total entra nas parcelas e a Cobrança diz o total da fatura;
   - «Anexos»: «+ Incluir anexo», até 20 Mb por arquivo, sem arquivo vazio nem nome repetido, e o «Excluir» pergunta (SecaoLateral.cshtml:255-268; faturaDetalhe.js:1587-1751);
   - «Criar e enviar» (o «Salvar e enviar» da produção): confere o que falta, abre «Confirme o e-mail para envio» com os destinatários da cobrança e
     «Me enviar cópia do e-mail», e cria a fatura já enviada (faturaDetalhe.js:93-99 e :590-640);
   - na busca de Itens, o «Em estoque» do produto e «Cadastrar produto» e «Cadastrar serviço» (item 12). */
(function () {
  var A = window.MOTOR_EXT && window.MOTOR_EXT.nfatApi; if (!A || window.MOTOR_EXT.nfat) return;
  var CR = A.CR, $ = A.$, esc = A.esc, MB20 = 20 * 1024 * 1024, LIM = { 'Assunto': 255, 'CPF/CNPJ': 18, 'Observação': 10000, 'Nota interna': 10000, 'Rodapé': 10000, 'Endereço de serviço': 999, 'Endereço de cobrança': 999 };
  function obj() { return CR.j && CR.j.objetos && CR.j.objetos.fatura; }
  function cfg(rot) { var o = obj(), r = null; if (!o) return null; (o.grupos || []).forEach(function (g) { (g.campos || []).forEach(function (c) { if (c.rotulo === rot) r = c; }); }); return r; }
  function nome() { var m = A.menu(); return String((m && m.usuario && m.usuario.rotulo) || '').split(',')[0].trim(); }
  function ehCliente(n) { var D = A.D(); return !!n && ((D && D.comercial && D.comercial.clientes) || []).some(function (x) { return (x.nome || x.titulo) === n; }); }
  function sanf(t) { return $('#cr-aba [data-cr-sanf="' + t + '"]'); }
  function resumo(t, tx) { CR.val['§' + t] = tx; var s = sanf(t), r = s && s.querySelector('button > span:not(.cr-seta)'); if (r) { r.textContent = tx; r.title = tx; } }
  function pl(n, um, v) { return n + ' ' + (n === 1 ? um : v); }
  function kb(b) { return b >= 1048576 ? (Math.round(b / 104857.6) / 10).toString().replace('.', ',') + ' Mb' : Math.max(1, Math.round(b / 1024)) + ' Kb'; }
  function para(e) { e.preventDefault(); e.stopPropagation(); }

  /* as opções das duas listas: as categorias de receita e os centros de custo, com «Sem …» primeiro (como a Faturar, fvDados).
     D-153 (21/12, decisoes.md D-153): a base é a do cadastro (MOTOR_EXT.finCat e finCc, 08d), lida de novo a cada abertura: o que se cria em Financeiro › Categorias ou em
     Centros de custo aparece na hora. O valor já escolhido que não está na base (o centro que veio do cliente) fica. Devolve se a lista mudou.
     Resposta 2 do a-definir-D153 (22/12): o centro gravado e depois inativado vem primeiro (finCc) e com «(inativo)» no rótulo (ccMarca, no pinta) */
  function opcoes() { var M = window.MOTOR_EXT, mud = false, vc = CR.val['Centro de custo'];
    [[cfg('Categoria'), ['Sem categoria'].concat(M.finCat('receita'))], [cfg('Centro de custo'), ['Sem centro de custo'].concat(A.centros(/^Sem /.test(vc || '') ? '' : vc))]].forEach(function (p) { var o = p[0], L = p[1], v = o && CR.val[o.rotulo]; if (!o) return;
      if (v && L.indexOf(v) < 0) L.push(v); if ((o.opcoes || []).join('|') !== L.join('|')) { o.opcoes = L; mud = true; } }); return mud; }
  function poe(k, v) { CR.val[k] = v; var c = cfg(k), i = $('#cr-aba [data-cr-v="' + k + '"]');
    if (c && c.opcoes && v && c.opcoes.indexOf(v) < 0) c.opcoes.push(v);
    if (i && i.tagName === 'SELECT' && v && ![].some.call(i.options, function (x) { return x.value === v; })) i.insertAdjacentHTML('beforeend', '<option>' + esc(v) + '</option>');
    if (i) i.value = v; }
  /* o cliente traz o CPF/CNPJ (travado quando o cadastro tem) e, só na fatura nova, o centro de custo dele. D-159 (22/12, B6): o endereço de cobrança vem dos dados de cobrança do cliente
     (cliEndCob, 12m), e não do endereço principal que o criarDe (12) e o faturaCli (13) põem nos dois campos; o de serviço segue o principal (FaturasController.cs:285-287, :347-358 e :600-601) */
  function doCliente(n) { if (!ehCliente(n)) return; var K = A.cli(n); poe('CPF/CNPJ', K.doc || ''); var i = $('#cr-aba [data-cr-v="CPF/CNPJ"]'); if (i) i.readOnly = !!K.doc; poe('Endereço de cobrança', window.MOTOR_EXT.cliEndCob(n)); if (/^Sem endereço no cadastro/.test(CR.val['Endereço de serviço'])) poe('Endereço de serviço', '');
    if (!CR.ed && K.centro) poe('Centro de custo', K.centro); }
  var fc0 = window.MOTOR_EXT.faturaCli; window.MOTOR_EXT.faturaCli = function (n) { if (fc0) fc0.apply(this, arguments); if (CR.ab === 'fatura') doCliente(n); };
  /* os valores de partida, uma vez por abertura (a marca «§» não conta como mudança do usuário) */
  function partida() { if (CR.val['§nfat']) return; CR.val['§nfat'] = '1'; if (CR.ed) return;
    if (!CR.val['Data de emissão']) poe('Data de emissão', (A.D() || {}).HOJE || '');
    if (!CR.val['Criado por']) poe('Criado por', nome());
    if (CR.val['Cliente']) doCliente(CR.val['Cliente']); }

  /* Custos adicionais: o bloco da OS (12b-criar-os.js), dentro da seção, com o lembrete da produção. Como na produção, o custo vem do cadastro
     (Configurações › Cadastro › Custos adicionais; a janela «Incluir Custo Adicional», ModalIncluirCusto.cshtml), com o valor dele, que pode ser
     trocado; não há custo avulso, e «Cadastrar outro» cria o custo no cadastro (a janela «Criar Custo Adicional», ModalNovoCustoAdicional.cshtml;
     faturaValores.js:664-760; o servidor: «Título não pode ser vazio.», até 200 caracteres, «O valor não pode ser menor que 0.» e «Custo de mesmo nome já cadastrado!») */
  function custoCad() { return A.cad('custos-adicionais'); }
  function num(s) { s = String(s == null ? '' : s).replace(/R\$|\s/g, ''); if (!s) return NaN; if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); var v = Number(s); return isFinite(v) ? v : NaN; }
  function preco(n) { var l = custoCad().filter(function (x) { return x.t === n; })[0]; return l ? (num(l.s) || 0) : null; }
  function custos() { var s = sanf('Custos adicionais'), dentro = s && s.querySelector('.cr-in'); if (!dentro) return;
    var a = ((CR.j.objetos.tarefa || {}).abas || []).filter(function (x) { return x.t === 'Itens'; })[0], b = ((a && a.conteudo) || []).filter(function (x) { return x.botao === '+ Custo adicional'; })[0] || {};
    var v = dentro.querySelector('[data-cr-custos]'); if (v) v.remove();
    dentro.insertAdjacentHTML('beforeend', A.custoHtml(Object.assign({}, b, { titulo: '', dica: 'Escolha um custo do cadastro', opcoes: custoCad().map(function (l) { return l.t; }), vazio: 'Não será lançado em nota fiscal.' })));
    var t = dentro.querySelector('[data-cr-custos] > b'); if (t && !t.textContent) t.remove();
    var lb = dentro.querySelector('[data-cr-custos] [data-cr-msg="+ Custo adicional"]'); if (lb) lb.insertAdjacentHTML('afterend', ' <button type="button" class="cr-b2" data-nfat-custo-novo="">Cadastrar outro</button>');
    var C = CR.custos || [], tot = C.reduce(function (s2, c) { return s2 + (+c.v || 0); }, 0); resumo('Custos adicionais', C.length ? pl(C.length, 'custo', 'custos') + ' · ' + A.brl(tot) : 'nenhum'); }
  /* lançar só custo do cadastro: o que não está nele não entra (a produção: «Selecione ao menos um custo para incluir») */
  function custoBarra() { var di = $('#cr-aba [data-cr-custo]'), vi = $('#cr-aba [data-cr-custo-v]'), d = di ? di.value.trim() : ''; if (preco(d) != null) return false;
    var C = CR.custos = CR.custos || []; C._r = { d: d, v: vi ? vi.value : '' }; C._e = { d: 'Selecione ao menos um custo para incluir.' }; A.crDesenha('[data-cr-custo]'); return true; }
  /* escolher o custo traz o valor do cadastro, também por cima do que já estava digitado (a produção preenche o valor ao escolher o custo); depois dá para trocar */
  document.addEventListener('input', function (e) { var x = e.target; if (CR.ab !== 'fatura' || !x || !x.matches || !x.matches('#cr-aba [data-cr-custo]')) return;
    var p = preco(x.value.trim()), C = CR.custos = CR.custos || [], R = C._r = C._r || {}, vi = $('#cr-aba [data-cr-custo-v]'); if (p == null || !vi) return;
    C._auto = vi.value = R.v = A.brl(p).replace('R$', '').trim(); }, true);
  /* «Criar Custo Adicional»: Descrição e Valor; salvo, o custo entra no cadastro e fica escolhido */
  function abreCst() { fechaCst(); document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-nfat-cst=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="nfat-cst-tt" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="nfat-cst-tt">Criar Custo Adicional</h2>' +
      '<div class="cr-c"><label for="nfat-cst-d">Descrição <i class="req" aria-hidden="true">*</i></label><input id="nfat-cst-d" type="text" maxlength="200" autocomplete="off" aria-required="true"></div>' +
      '<div class="cr-c"><label for="nfat-cst-v">Valor (R$)</label><input id="nfat-cst-v" type="text" inputmode="decimal" placeholder="0,00" autocomplete="off"></div>' +
      '<footer class="ds-dialogo-rod" data-ds="Rodapé com botões"><button type="button" class="cr-b0" data-nfat-cst-x="">Cancelar</button><button type="button" class="cr-b1" data-nfat-cst-ok="">Salvar</button></footer></section></div>');
    var i = $('#nfat-cst-d'); if (i) i.focus(); }
  function fechaCst(volta) { var v = $('[data-nfat-cst]'); if (v) v.remove(); if (volta) { var b = $('#cr-aba [data-nfat-custo-novo]'); if (b) b.focus(); } }
  function erroCst(i, tx) { var c = i.closest('.cr-c'), m = c.querySelector('.m'); c.classList.add('err'); i.setAttribute('aria-invalid', 'true');
    if (!m) { c.insertAdjacentHTML('beforeend', '<div class="m" role="alert" id="' + i.id + '-m"></div>'); m = c.querySelector('.m'); i.setAttribute('aria-describedby', i.id + '-m'); } m.textContent = tx; i.focus(); }
  function salvaCst() { var di = $('#nfat-cst-d'), vi = $('#nfat-cst-v'), d = di.value.trim(), vt = vi.value.trim(), v = vt ? num(vt) : 0;
    if (!d) { erroCst(di, 'Título não pode ser vazio.'); return; }
    if (!(v >= 0)) { erroCst(vi, 'O valor não pode ser menor que 0.'); return; }
    if (custoCad().some(function (l) { return String(l.t).toLowerCase() === d.toLowerCase(); })) { erroCst(di, 'Custo de mesmo nome já cadastrado!'); return; } /* auvo.internal AdicionarCustoAdicionalValidator.cs:10-18 e CustoAdicionalCommandHandler.cs:40-43 */
    var D = A.D(), L = (((D.ajustes || {}).cadastros || {})['custos-adicionais'] || [])[0]; if (!L) return; var m0 = (L.linhas || [])[0] || {};
    L.linhas.push({ t: d, s: A.brl(Math.round(v * 100) / 100), ic: m0.ic || '', d: [], acao: ['Editar'], mais: true });
    fechaCst(); var C = CR.custos = CR.custos || []; C._r = { d: d, v: A.brl(Math.round(v * 100) / 100).replace('R$', '').trim() }; C._auto = C._r.v; C._e = null;
    A.crDesenha('[data-cr-custo-v]'); A.crAviso('Custo criado com sucesso!'); }

  /* Anexos: a lista com «Excluir» e o botão; os nomes ficam no CR.anex, como os da OS */
  function anexos() { var s = sanf('Anexos'), dentro = s && s.querySelector('.cr-in'); if (!dentro) return; var L = CR.anex || [], T = CR.anexT || {};
    var v = dentro.querySelector('[data-nfat-anx]'); if (v) v.remove();
    dentro.insertAdjacentHTML('beforeend', '<div data-nfat-anx="">' + (L.length ? '<ul class="cr-lst" aria-label="Arquivos anexados">' + L.map(function (n, i) {
      return '<li style="display:flex;justify-content:space-between;align-items:center;gap:var(--md-sys-space-8)"><span title="' + esc(n) + '" style="min-width:0;overflow:hidden;text-overflow:ellipsis">' + esc(n) + (T[n] ? ' · ' + kb(T[n]) : '') + '</span>' +
        '<button type="button" class="cr-link" style="flex:none" data-nfat-anx-x="' + i + '" aria-label="Excluir o anexo ' + esc(n) + '">Excluir</button></li>'; }).join('') + '</ul>' : '') +
      '<div><button type="button" class="cr-b2" data-nfat-anx-add="">+ Incluir anexo</button></div><span class="d">Até 20 Mb por arquivo.</span></div>');
    resumo('Anexos', L.length ? pl(L.length, 'arquivo', 'arquivos') : 'nenhum'); }
  function escolhe() { var fi = document.createElement('input'); fi.type = 'file'; fi.multiple = true;
    fi.onchange = function () { var L = CR.anex = CR.anex || [], T = CR.anexT = CR.anexT || {}, rej = [], m = [];
      [].forEach.call(fi.files || [], function (q) {
        if (q.size > MB20) { rej.push(q.name + ' (excede o tamanho máximo de 20Mb)'); return; }
        if (!q.size) { if (m.indexOf('Arquivo vazio!') < 0) m.push('Arquivo vazio!'); return; }
        if (L.indexOf(q.name) >= 0) { if (m.indexOf('Arquivo de mesmo nome já inserido!') < 0) m.push('Arquivo de mesmo nome já inserido!'); return; }
        L.push(q.name); T[q.name] = q.size; });
      if (rej.length) m.unshift('Arquivos rejeitados: ' + rej.join('; '));
      if (CR.ab === 'fatura') A.crDesenha('[data-nfat-anx-add]'); if (m.length) A.crAviso(m.join(' ')); };
    fi.click(); }
  /* «Excluir» do anexo pergunta antes, como a produção («Você tem certeza que deseja excluir este anexo?», faturaDetalhe.js:1744-1751) */
  function tira(k) { var L = CR.anex || [], n = L[k]; if (n == null) return;
    A.dialogo({ titulo: 'Excluir o anexo?', efeito: '«' + n + '» sai dos anexos desta fatura.', rotulo: 'Excluir', risco: true, acao: function () {
      var i = L.indexOf(n); if (i >= 0) L.splice(i, 1); A.crDesenha(L.length ? '[data-nfat-anx-x="' + Math.min(i, L.length - 1) + '"]' : '[data-nfat-anx-add]'); } }); }

  /* os limites de tamanho da produção (faturas.feature, «Limites de tamanho e valores mínimos da fatura») */
  function limites(ab) { Object.keys(LIM).forEach(function (k) { var i = ab.querySelector('[data-cr-v="' + k + '"]'); if (i) i.maxLength = LIM[k]; });
    var d = ab.querySelector('[data-cr-v="CPF/CNPJ"]'), K = A.cli(CR.val['Cliente'] || ''); if (d) d.readOnly = !!(ehCliente(CR.val['Cliente']) && K.doc); cliDica(ab); }
  /* 18/12 (D-116, o delta do FIN-1 aplicado): o nome longo no campo Cliente termina em reticências, e o nome inteiro aparece na dica ao passar o mouse, como a produção
     (AT-8403: Faturas/Fatura.cshtml:217-221, text-overflow: ellipsis; faturaDetalhe.js:2846 e :2901, o nome no title; Auvo_Suite 4b9e2da21e). Só visual, sem texto novo */
  function cliDica(ab) { var c = ab.querySelector('[data-cr-v="Cliente"]'); if (!c) return; c.style.textOverflow = 'ellipsis'; c.title = c.value || ''; }
  window.addEventListener('input', function (e) { var x = e.target; if (CR.ab === 'fatura' && x && x.matches && x.matches('#cr-aba [data-cr-v="Cliente"]')) x.title = x.value || ''; }, true);

  /* «Criar e enviar», antes do «Criar fatura»; só na fatura nova */
  function botao(ab) { var o = obj(), p = ab.querySelector('[data-cr-criar]'); if (CR.ed || CR.pilha || !p || ab.querySelector('[data-nfat-env]')) return;
    p.insertAdjacentHTML('beforebegin', '<button type="button" class="cr-b0" data-nfat-env="">' + esc((o && o.rodape && o.rodape.enviar) || 'Criar e enviar') + '</button>'); }
  function envia() { var p = $('#cr-aba [data-cr-criar]'), m = $('#cr-falta'); if (!p) return;
    if (A.falta().length || (m && m.textContent.trim()) || regras().length) { p.click(); return; } /* o que falta, o bloqueio da cobrança ou as travas abaixo aparecem como no «Criar fatura» */
    unicos(); abreDl(); }
  function abreDl() { fechaDl(); var em = String(CR.val['Destinatários da cobrança'] || '').trim();
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-nfat-dl=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="nfat-dl-tt" data-ds="Diálogo de confirmação">' +
      '<h2 class="ds-dialogo-tt" id="nfat-dl-tt">Confirme o e-mail para envio</h2>' +
      '<div class="cr-c"><label for="nfat-em">E-mail</label><input id="nfat-em" type="text" autocomplete="off" value="' + esc(em) + '" aria-describedby="nfat-em-d"><div class="d" id="nfat-em-d">Utilize ponto e vírgula ; para inserir mais de um e-mail.</div></div>' +
      '<label class="cr-chk"><input type="checkbox" id="nfat-copia"><span>Me enviar cópia do e-mail</span></label>' +
      '<footer class="ds-dialogo-rod" data-ds="Rodapé com botões"><button type="button" class="cr-b0" data-nfat-volta="">Voltar</button><button type="button" class="cr-b1" data-nfat-ok="">Confirmar e criar fatura</button></footer></section></div>');
    var i = $('#nfat-em'); if (i) { i.focus(); i.select(); } }
  function fechaDl(volta) { var v = $('[data-nfat-dl]'); if (v) v.remove(); if (volta) { var b = $('#cr-aba [data-nfat-env]'); if (b) b.focus(); } }
  function erroDl(i, tx) { var c = i.closest('.cr-c'), m = c.querySelector('.m'); c.classList.add('err'); i.setAttribute('aria-invalid', 'true');
    if (!m) { c.insertAdjacentHTML('beforeend', '<div class="m" role="alert" id="nfat-em-m"></div>'); m = c.querySelector('.m'); i.setAttribute('aria-describedby', 'nfat-em-d nfat-em-m'); } m.textContent = tx; i.focus(); }
  function confirma() { var i = $('#nfat-em'), v = i ? i.value.trim() : '', L = v.split(/[;,]/).map(function (x) { return x.trim(); }).filter(Boolean);
    var ruim = !L.length ? 'Informe ao menos um destinatário da cobrança.' : L.some(function (x) { return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); }) ? 'Endereço de E-mail inválido.' : v.length > 500 ? 'O(s) destinatário(s) deve(em) ter no máximo 500 caracteres' : '';
    if (ruim) { erroDl(i, ruim); return; }
    var cp = $('#nfat-copia').checked, p = $('#cr-aba [data-cr-criar]'); fechaDl(); if (!p) return; p.click();
    if (!$('#cr-aba')) A.crAviso('Fatura criada e enviada para ' + L.join(', ') + (cp ? ', com cópia para você.' : '.')); }

  window.addEventListener('click', function (e) { var t = e.target, b; if (!t.closest) return;
    if (t.closest('[data-nfat-cst]')) { e.stopPropagation(); if (t.closest('[data-nfat-cst-x]')) { e.preventDefault(); fechaCst(true); } else if (t.closest('[data-nfat-cst-ok]')) { e.preventDefault(); salvaCst(); } return; }
    if (t.closest('[data-nfat-cad-dl]')) { e.stopPropagation(); if (t.closest('[data-nfat-cad-x]')) { e.preventDefault(); fechaCad(true); } else if (t.closest('[data-nfat-cad-ok]')) { e.preventDefault(); salvaCad(); } return; }
    if (t.closest('[data-nfat-dl]')) { e.stopPropagation(); if (t.closest('[data-nfat-volta]')) { e.preventDefault(); fechaDl(true); } else if (t.closest('[data-nfat-ok]')) { e.preventDefault(); confirma(); } return; }
    if ((b = CADT[CR.ab] && t.closest('#cr-aba .li-sug [data-nfat-cad]'))) { para(e); abreCad(b.getAttribute('data-nfat-cad'), b.getAttribute('data-q')); return; }
    if (CR.ab !== 'fatura' || !t.closest('#cr-aba')) return;
    if (t.closest('[data-nfat-custo-novo]')) { para(e); abreCst(); return; }
    if (t.closest('[data-cr-msg="+ Custo adicional"]') && custoBarra()) { para(e); return; }
    if (t.closest('[data-nfat-anx-add]')) { para(e); escolhe(); return; }
    if ((b = t.closest('[data-nfat-anx-x]'))) { para(e); tira(+b.getAttribute('data-nfat-anx-x')); return; }
    if (t.closest('[data-nfat-env]')) { para(e); envia(); } }, true);
  /* D-152 (22/12): os anexos da Nova fatura vão à aba Anexos da página da fatura criada (antes se perdiam); o Editar reabre com eles (pagina-fatura.js) */
  window.addEventListener('click', function (e) { var t = e.target; if (CR.ab !== 'fatura' || CR.ed || !t.closest || !t.closest('#cr-aba [data-cr-criar], #cr-aba [data-nfat-env]') || !(CR.anex || []).length) return;
    var an = CR.anex.slice(), T = Object.assign({}, CR.anexT), L = (A.D().financeiro || {}).faturas || [], f0 = L[0], us = (A.menu() || {}).usuario || {}, hj = new Date();
    setTimeout(function () { var f = ((A.D().financeiro || {}).faturas || [])[0], XP = window.MOTOR_EXT.anxPor; if (!f || f === f0 || !XP) return;
      XP['detalhe/fatura/' + f.id] = an.map(function (n, i) { return { id: 'nf' + i, nome: n, tam: T[n] || 0, em: ('0' + hj.getDate()).slice(-2) + '/' + ('0' + (hj.getMonth() + 1)).slice(-2), por: us.nome || String(us.rotulo || '').split(',')[0].trim() || 'Você' }; }); }, 0); }, true);
  /* D-152 (lista fechada, item 3): o desconto geral, o tipo do desconto de cada item e os custos da Nova fatura ficam na fatura (FAT_VAL), de onde a nota tira o rateio (pagina-fatura.js) */
  window.addEventListener('click', function (e) { var t = e.target; if (CR.ab !== 'fatura' || CR.ed || !t.closest || !t.closest('#cr-aba [data-cr-criar], #cr-aba [data-nfat-env]')) return;
    var dg = CR.dg && +CR.dg.v ? [CR.dg.tipo, +CR.dg.v] : null, it = (CR.itens || []).map(function (x) { return [x.ref, x.dt]; }), cu = (CR.custos || []).map(function (c) { return [c.nome, +c.v || 0]; }), f0 = ((A.D().financeiro || {}).faturas || [])[0], ca = String(CR.val['Categoria'] || '').trim();
    setTimeout(function () { var f = ((A.D().financeiro || {}).faturas || [])[0], K = window.MOTOR_EXT.ftnApi, V = f && f !== f0 && K && K.F.val[f.id]; if (!V) return;
      (V.it || []).forEach(function (x, i) { if (it[i]) { x[5] = it[i][0]; x[6] = it[i][1]; } }); V.cu = cu; if (!/^(Sem |Escolha)/.test(ca)) V.cat = ca; /* item 4: a categoria vai às parcelas a receber */ if (dg) { var sb = (V.it || []).reduce(function (t, x) { var q = x[2] * x[3]; return t + (x[6] === 'R$' ? Math.max(0, q - x[4]) : q - q * Math.min(x[4], 100) / 100); }, 0) + cu.reduce(function (t, c) { return t + c[1]; }, 0); V.dgx = dg; V.dg = Math.round(Math.min(dg[0] === '%' ? sb * Math.min(dg[1], 100) / 100 : dg[1], sb) * 100) / 100; } }, 0); }, true);
  window.addEventListener('keydown', function (e) { var x = e.target, cs = $('[data-nfat-cst]'), cd = $('[data-nfat-cad-dl]');
    if (cd) { if (e.key === 'Escape') { para(e); fechaCad(true); return; } if (e.key === 'Enter' && x && x.tagName === 'INPUT' && /^nfat-cad-/.test(x.id)) { para(e); salvaCad(); return; }
      if (e.key === 'Tab') { var f1 = [].slice.call(cd.querySelectorAll('input,textarea,button')), a1 = f1.indexOf(document.activeElement); if (e.shiftKey ? a1 <= 0 : a1 === f1.length - 1) { para(e); f1[e.shiftKey ? f1.length - 1 : 0].focus(); } } return; }
    if (e.key === 'Enter' && CADT[CR.ab] && x && x.matches && x.matches('#cr-aba [data-li-busca]')) { var so = x.parentNode.querySelector('.li-sug:not([hidden]) [data-nfat-cad][aria-selected="true"]'); if (so) { para(e); abreCad(so.getAttribute('data-nfat-cad'), so.getAttribute('data-q')); return; } }
    if (cs) { if (e.key === 'Escape') { para(e); fechaCst(true); return; } if (e.key === 'Enter' && x && /^nfat-cst-/.test(x.id)) { para(e); salvaCst(); return; }
      if (e.key === 'Tab') { var f0 = [].slice.call(cs.querySelectorAll('input,button')), a0 = f0.indexOf(document.activeElement); if (e.shiftKey ? a0 <= 0 : a0 === f0.length - 1) { para(e); f0[e.shiftKey ? f0.length - 1 : 0].focus(); } } return; }
    if (e.key === 'Enter' && CR.ab === 'fatura' && x && x.matches && x.matches('#cr-aba [data-cr-custo], #cr-aba [data-cr-custo-v]') && x.getAttribute('aria-expanded') !== 'true' && custoBarra()) { para(e); return; }
    var dl = $('[data-nfat-dl]'); if (!dl) return;
    if (e.key === 'Escape') { para(e); fechaDl(true); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'nfat-em') { para(e); confirma(); return; }
    if (e.key === 'Tab') { var f = [].slice.call(dl.querySelectorAll('input,button')), a = f.indexOf(document.activeElement); if (e.shiftKey ? a <= 0 : a === f.length - 1) { para(e); f[e.shiftKey ? f.length - 1 : 0].focus(); } } }, true);
  document.addEventListener('input', function (e) { var x = e.target; if (x && /^nfat-(em|cst-d|cst-v|cad-n|cad-pv|cad-etot)$/.test(x.id) && x.getAttribute('aria-invalid')) { var c = x.closest('.cr-c'), m = c.querySelector('.m'); c.classList.remove('err'); x.removeAttribute('aria-invalid'); if (x.id === 'nfat-em') x.setAttribute('aria-describedby', 'nfat-em-d'); else x.removeAttribute('aria-describedby'); if (m) m.remove(); } });

  /* com custo lançado, a Cobrança diz o total que vai às parcelas: na produção, o total soma produtos, serviços e custos (faturaValores.js:145-152, o Resumo) */
  function total() { var ab = $('#cr-aba'), g = ab && ab.querySelector('[data-cob-alvo]'), x = ab && ab.querySelector('[data-nfat-total]'), ct = (CR.custos || []).reduce(function (s2, c) { return s2 + (+c.v || 0); }, 0);
    if (!g || !ct || CR.ab !== 'fatura') { if (x) x.remove(); return; } g = g.closest('.cr-grade');
    if (!x) { g.insertAdjacentHTML('beforebegin', '<p class="fat-nota" role="status" data-nfat-total="" style="margin:0 0 var(--md-sys-space-8)"></p>'); x = ab.querySelector('[data-nfat-total]'); }
    x.textContent = 'Total da fatura: ' + A.brl(A.total()) + ', com ' + A.brl(ct) + ' de custos adicionais. As parcelas dividem este total.'; }
  window.addEventListener('input', function (e) { if (CR.ab === 'fatura' && e.target.closest && e.target.closest('#cr-aba')) setTimeout(total, 0); }, true);
  /* Itens (LOTE 2 da conferência de tela, item 12): a busca da Nova fatura mostra o «Em estoque» de cada produto (a janela «Incluir produto»,
     ModalIncluirProduto.cshtml:15-26) e termina com «Cadastrar produto» e «Cadastrar serviço» (GerenciarProdutos/Shared/ModalCadastroProduto.cshtml:18-45;
     Servico/Shared/ModalCadastroServico.cshtml:14-24; faturaValores.js:112-135 e modaisDeCadastroRapido.js:78-215): salvo, o item entra no cadastro,
     na busca e na fatura, com quantidade 1, e a página diz «Produto cadastrado com sucesso!» ou «Serviço adicionado com sucesso.» */
  var NCAD = 0;
  function chave(n) { return String(n || '').replace(/\([^)]*\)/g, '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  /* o estoque do cadastro de produtos (o nome da busca e o do cadastro batem sem pontuação e sem o que está entre parênteses: «Gás R410A (kg)» e «Gás R-410A (cilindro)») */
  function estoque(n) { var k = chave(n), D = A.D() || {}, p = ((D.admin || {}).produtos || []).filter(function (x) { var q = chave(x.titulo), c = k.length < q.length ? k : q; return c.length >= 8 && k.indexOf(c) === 0 && q.indexOf(c) === 0; })[0];
    var c = p && (p.cel || []).filter(function (x) { return x[1] === 'Em estoque'; })[0]; return c ? c[0] : ''; }
  /* 18/12 (D-116, o delta do FIN-2 aplicado): «Cadastrar produto» só para quem pode editar o cadastro de produtos, como a produção (Faturas/Valores.cshtml:38 e
     ModalIncluirProduto.cshtml:36: auvoServiceAtivo && PodeEditarCadastroDeProdutos; Usuario.cs:988-989: não é Usuário e, sendo Financeiro, tem «Pode editar produtos»;
     Auvo_Suite 4b9e2da21e). No 2.0 é o nível «Editar» ou «Tudo» na área Administração do perfil, como o «+ Novo › Novo produto» (produtos.feature, «Quem vê e usa produtos
     e equipamentos»); o papel é o da conta ativa (cfgApi.papel, 08q) e o nível vem do perfil pronto dele (perfilDe, 12u; Administração é a 6ª área). O Auvo Service, no 2.0,
     está sempre ativo. «Cadastrar serviço» não muda */
  function podeProd() { var X = window.MOTOR_EXT, pa = X.cfgApi && X.cfgApi.papel ? X.cfgApi.papel() : 'Gestor'; if (pa === 'Administrador') return true; if (pa === 'Usuário') return false;
    var p = X.perfilDe && X.perfilDe(pa), nv = p && p.n ? p.n[5] : 'Editar'; return nv === 'Editar' || nv === 'Tudo'; }
  /* D-150 (21/12): a Nova cobrança recorrente ganha o «Cadastrar serviço», igual ao da fatura (contratos/contratoValores.js:69-75; Contratos/Valores.cshtml:20-24, só serviço).
     Este arquivo carrega também com ela (cobranca-recorrente-3.js); o resto dele só vale na fatura */
  var CADT = { fatura: 1, 'cobranca-recorrente': 1 };
  function sug(ul) { if (ul.hidden || ul.querySelector('[data-nfat-cad]')) return; var cat = window.MOTOR_EXT.catItens() /* D-150: a base única (motor 10r) */, inp = ul.parentNode.querySelector('[data-li-busca]'), q = inp ? inp.value.trim() : '';
    [].forEach.call(ul.querySelectorAll('li[data-ref]'), function (li) { var c = cat.filter(function (x) { return x.id === li.getAttribute('data-ref'); })[0], sm = li.querySelector('small'); if (c && c.tipo === 'Produto' && sm) sm.textContent += ' · Em estoque: ' + (estoque(c.nome) || '—'); });
    ul.insertAdjacentHTML('beforeend', (podeProd() && CR.ab === 'fatura' ? ['Produto', 'Serviço'] : ['Serviço']).map(function (t) { return '<li role="option" aria-selected="false" data-nfat-cad="' + t + '" data-q="' + esc(q) + '"><span><b>Cadastrar ' + t.toLowerCase() + '</b></span></li>'; }).join('')); }
  new MutationObserver(function () { if (!CADT[CR.ab]) return; var ul = $('#cr-aba .li-sug'); if (ul) sug(ul); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  function abreCad(t, q) { fechaCad(); var P = t === 'Produto', c = function (id, rot, o) { return '<div class="cr-c"><label for="' + id + '">' + rot + (o.req ? ' <i class="req" aria-hidden="true">*</i>' : '') + '</label><input id="' + id + '" type="text" autocomplete="off"' + (o.dec ? ' inputmode="decimal"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.req ? ' aria-required="true"' : '') + ' value="' + esc(o.v || '') + '"></div>'; };
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-nfat-cad-dl="' + t + '"><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="nfat-cad-tt" data-ds="Diálogo de confirmação"><h2 class="ds-dialogo-tt" id="nfat-cad-tt">Cadastrar ' + t.toLowerCase() + '</h2>' +
      (P ? c('nfat-cad-n', 'Nome', { req: 1, max: 100, ph: 'Nome do produto', v: q }) + '<div class="cr-grade">' + c('nfat-cad-pv', 'Valor unitário', { req: 1, dec: 1, v: '0,00' }) + c('nfat-cad-cu', 'Custo unitário', { dec: 1, v: '0,00' }) + c('nfat-cad-emin', 'Estoque mínimo', { dec: 1, v: '0' }) + c('nfat-cad-etot', 'Estoque total', { req: 1, dec: 1, v: '0' }) + '</div>'
        : c('nfat-cad-n', 'Título do serviço', { req: 1, max: 100, ph: 'Nome do serviço', v: q }) + c('nfat-cad-pv', 'Preço', { req: 1, dec: 1, v: '0,00' }) + '<div class="cr-c"><label for="nfat-cad-ds">Descrição do serviço na NFS-e</label><textarea id="nfat-cad-ds" rows="3"></textarea></div>') +
      '<p class="m" role="alert" data-nfat-cad-er="" hidden style="margin:0;color:var(--risco-texto)"></p>' +
      '<footer class="ds-dialogo-rod" data-ds="Rodapé com botões"><button type="button" class="cr-b0" data-nfat-cad-x="">Cancelar</button><button type="button" class="cr-b1" data-nfat-cad-ok="">Salvar</button></footer></section></div>');
    var i = $('#nfat-cad-n'); if (i) { i.focus(); i.select(); } }
  function fechaCad(volta) { var v = $('[data-nfat-cad-dl]'); if (v) v.remove(); if (volta) { var b = $('#cr-aba [data-li-busca]'); if (b) b.focus(); } }
  function salvaCad() { var v = $('[data-nfat-cad-dl]'); if (!v) return; var t = v.getAttribute('data-nfat-cad-dl'), P = t === 'Produto', g = function (id) { var x = $('#' + id); return x ? x.value.trim() : ''; };
    var nm = g('nfat-cad-n'), pv = num(g('nfat-cad-pv')), tot = P ? num(g('nfat-cad-etot')) : 0, fal = [], er = $('[data-nfat-cad-er]');
    [['nfat-cad-n', !nm, P ? 'nome' : 'título do serviço'], ['nfat-cad-pv', !(pv >= 0), P ? 'valor unitário' : 'preço']].concat(P ? [['nfat-cad-etot', !(tot >= 0), 'estoque total']] : []).forEach(function (x) {
      var i = $('#' + x[0]); i.closest('.cr-c').classList.toggle('err', x[1]); if (x[1]) { i.setAttribute('aria-invalid', 'true'); fal.push(x); } else i.removeAttribute('aria-invalid'); });
    if (fal.length) { er.textContent = 'Para salvar, preencha: ' + fal.map(function (x) { return x[2]; }).join(', ') + '.'; er.hidden = false; $('#' + fal[0][0]).focus(); return; }
    var D = A.D(), id = P ? 'produtos-nfat' + (((D.admin || {}).produtos || []).length) : 'sf' + (++NCAD), pr = Math.round(pv * 100) / 100; /* D-150: o produto entra só na base da D-147 (o card de Administração › Produtos, que a busca lê); o id é o do card */
    if (P) { var Pr = (D.admin = D.admin || {}).produtos = D.admin.produtos || [], mi = num(g('nfat-cad-emin')) || 0, ab = mi > 0 && tot < mi, q2 = function (n) { return String(+n || 0).replace('.', ','); },
        cur = [[A.brl(pr), 'Preço de venda'], [mi > 0 ? q2(mi) + ' un.' : 'Sem mínimo definido', 'Estoque mínimo']], Ab = D.aberto = D.aberto || {}; /* como o produto que a compra cadastra (08o-financeiro-compra-nova.js, cpnNovoProd) */
      Pr.push({ id: id, st: ab ? 'Abaixo do mínimo' : 'Ativo', cor: ab ? 'vermelho' : 'azul', icone: ab ? 'admin-ponta-abaixo-do-minimo' : 'admin-ponta-ativo', critico: ab, titulo: nm, sub: 'Sem categoria',
        cel: [mi > 0 ? [q2(tot) + ' de ' + q2(mi) + ' un.', 'Em estoque', 'contagem'] : [q2(tot) + ' un.', 'Em estoque', 'data']], celCrit: ab, ab: { curtos: cur, secoes: [['Descrição', 'esq', nm]], ultima: 'Produto cadastrado na fatura' }, abaixoMin: ab, grupo: ab ? 'abaixo do mínimo' : 'em dia', menu: 'm0' });
      Ab.itens = Ab.itens || {}; Ab.itens['Produto|' + nm] = { curtos: cur, larga: 1, esq: [{ b: 'Descrição', it: [{ p: nm }] }], dir: [], verdet: ['Ver todos os detalhes'], rod: { txt: 'Produto cadastrado na fatura', meta: 'Você', ver: 'Ver tudo' }, w: 'b' }; }
    /* D-150: o serviço entra só na base de Configurações › Serviços (a busca lê dela, motor 10r › catItens), com o que foi digitado: é o item criado pelo «+ Novo serviço»
       (motor 10f, _v e _de: 'novo'), e o «Editar» dele reabre com o próprio nome, preço e descrição, e não com os da Higienização de split. A produção grava título, preço
       e descrição no cadastro (modaisDeCadastroRapido.js:157-172) */
    else { var S = (((D.ajustes || {}).cadastros || {}).servicos || [])[0], br = A.brl(pr); if (S && S.linhas) S.linhas.push({ id: id, t: nm, s: br, d: ['', ''], acao: ['Editar'], mais: true, _cat: 'nfat' + NCAD, _de: 'novo', _op: 'tela|cadastro-servicos|+ Novo serviço', _p: {},
      _v: { 'Nome': nm, 'Preço': br, 'Categoria': '', 'Tipo de OS': '', 'Código externo': '', 'Descrição': g('nfat-cad-ds') } }); }
    fechaCad(); if (CR.li) CR.li.adiciona(id); A.crAviso(P ? 'Produto cadastrado com sucesso!' : 'Serviço adicionado com sucesso.'); }

  /* 12/12 (2ª passada da conferência de tela, voltas 7 a 10): as travas do «Criar fatura», do «Criar e enviar» e do «Salvar» da produção, na ordem dela, depois do
     que falta preencher: a Descrição (o assunto; faturaDetalhe.js:1295-1300), o Valor maior que zero (:1445-1447), os Destinatários da cobrança (FaturasController.cs:1824-1857:
     separa por «;» e «,», tira os repetidos sem olhar maiúscula, «E-mail inválido: x» e «Limite de 5 destinatários.»; o e-mail de campoDestinatariosCobranca.js:15, até 254)
     e o Desconto (AdicionarFaturaValidator.cs:21-26 e :117-119: não menor que 0 e, em percentual, não maior que 100%; o «Desconto geral» dos Itens já não aceita negativo e para em 100%, 13-aberto.js). O erro fica no campo, com o foco no primeiro (o erro de campo do Financeiro:
     .cr-c.err, aria-invalid e a frase em .m ligada por aria-describedby, como o 08d). O Valor só aceita dígitos, vírgula e ponto, como a máscara de moeda da produção;
     a formatação ao digitar («R$ 1.234,56») não entra */
  var RX_EM = /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  function nr(s) { s = String(s == null ? '' : s).replace(/R\$|\s|%/g, ''); if (s.indexOf(',') >= 0 || /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return s === '' ? null : Number(s); }
  function dests() { var L = [], vis = {}; String(CR.val['Destinatários da cobrança'] || '').split(/[;,]/).forEach(function (x) { x = x.trim(); var k = x.toLowerCase(); if (x && !vis[k]) { vis[k] = 1; L.push(x); } }); return L; }
  function regras() { var E = [], v = CR.val, L = dests(), ruim = L.filter(function (x) { return x.length > 254 || !RX_EM.test(x); })[0], d = nr(v['Desconto']);
    if (!String(v['Assunto'] || '').trim()) E.push(['Assunto', 'É necessário definir um assunto para a Fatura.']); /* D-130: «Descrição» passou a «Assunto», como a produção */
    if (!(CR.itens || []).length && !(CR.custos || []).length) E.push(['Itens', 'Adicione produtos, serviços e/ou custos adicionais']); /* D-130: sai o «Valor» digitado; o total sai dos itens e a fatura precisa de ao menos um item (faturaDetalhe.js, a mensagem da produção) */
    if (ruim) E.push(['Destinatários da cobrança', 'E-mail inválido: ' + ruim]); else if (L.length > 5) E.push(['Destinatários da cobrança', 'Limite de 5 destinatários.']);
    if (d < 0) E.push(['Desconto', 'O desconto não pode ser menor que 0']); else if (/%\s*$/.test(v['Desconto'] || '') && d > 100) E.push(['Desconto', 'O desconto não pode ser maior que 100%']);
    return E; }
  function marca(E) { var o = obj(), g0 = ((o && o.grupos) || []).filter(function (g) { return (g.campos || []).some(function (c) { return c.rotulo === E[0][0]; }); })[0], ia = o ? o.abas.map(function (x) { return x.t; }).indexOf((g0 && g0.aba) || o.abas[0].t) : 0;
    CR.aba = ia < 0 ? 0 : ia; A.crDesenha(); /* D-130: abre a aba do 1º erro */
    E.forEach(function (x, i) { var cx = $('#cr-aba [data-cr-campo="' + x[0] + '"]'), inp = cx && cx.querySelector('[data-cr-v]'), m;
      if (!cx) return; cx.classList.add('err'); cx.setAttribute('data-nfat-er', ''); m = cx.querySelector('.m'); if (!m) { cx.insertAdjacentHTML('beforeend', '<div class="m" role="alert"></div>'); m = cx.querySelector('.m'); }
      m.textContent = x[1]; m.id = m.id || 'nfat-er-' + i; if (inp) { inp.setAttribute('aria-invalid', 'true'); var db = (inp.getAttribute('aria-describedby') || '').split(' ').filter(Boolean); if (db.indexOf(m.id) < 0) inp.setAttribute('aria-describedby', db.concat(m.id).join(' ')); }
      if (!i && inp) { inp.focus(); if (inp.scrollIntoView) inp.scrollIntoView({ block: 'center' }); } }); }
  window.addEventListener('click', function (e) { var t = e.target; if (CR.ab !== 'fatura' || !t.closest || !t.closest('#cr-aba [data-cr-criar]') || A.falta().length) return;
    var E = regras(); if (E.length) { e.preventDefault(); e.stopImmediatePropagation(); marca(E); return; }
    unicos(); if (!CR.ed) regra(); }, true);
  /* D-152 (21/12): o envio escolhido na criação (inclusive a que vem do «Criar fatura» do orçamento) fica na fatura, e a página e o «Editar fatura»
     o mostram; antes a fatura nascia sem ele e a página dizia o padrão da configuração («Assim que for autorizada»). Na produção o envio da nota
     é da fatura (SecaoLateral.cshtml:172-187) */
  function regra() { var X = window.MOTOR_EXT, L = A.D().financeiro.faturas, n0 = L[0], R = [['E-mail de cobrança automático', 'email', 'regraEmail'], ['Envio da nota fiscal', 'nota', 'regraNota']].map(function (r) {
      var o = X.fneOps ? X.fneOps(r[1]) : [], v = String(CR.val[r[0]] || ''); v = /^\d$/.test(v) ? o[+v] : v; return [r[2], v && v !== o[0] && o.indexOf(v) > 0 ? v : '']; });
    setTimeout(function () { var f = L[0]; if (f && f !== n0) R.forEach(function (r) { if (r[1]) f[r[0]] = r[1]; }); }, 0); }
  /* os destinatários sem repetidos, separados por «; » (o que a produção grava) */
  function unicos() { var L = dests().join('; '), i = $('#cr-aba [data-cr-v="Destinatários da cobrança"]'); if (L !== String(CR.val['Destinatários da cobrança'] || '').trim()) { CR.val['Destinatários da cobrança'] = L; if (i) i.value = L; } }
  window.addEventListener('input', function (e) { var x = e.target, c = x.closest && x.closest('[data-nfat-er]');
    if (CR.ab === 'fatura' && x.matches && x.matches('#cr-aba [data-cr-v="Valor"]')) { var v = x.value.replace(/[^\d,.]/g, ''); if (v !== x.value) x.value = v; }
    if (c) { c.removeAttribute('data-nfat-er'); c.classList.remove('err'); x.removeAttribute('aria-invalid'); var m = c.querySelector('.m'); if (m) { var db = (x.getAttribute('aria-describedby') || '').split(' ').filter(function (y) { return y && y !== m.id; }); if (db.length) x.setAttribute('aria-describedby', db.join(' ')); else x.removeAttribute('aria-describedby'); m.remove(); } } }, true);

  function ccMarca(ab) { var s = ab.querySelector('select[data-cr-v="Centro de custo"]'), R = window.MOTOR_EXT.finCcRot; if (s && R) [].forEach.call(s.options, function (o) { var t = R(o.value); if (o.text !== t) { o.value = o.value; o.text = t; } }); } /* o valor fica (o.value vira atributo antes de o texto mudar) */
  function pinta() { var ab = $('#cr-aba'); if (!ab || CR.ab !== 'fatura') return; partida(); custos(); anexos(); limites(ab); botao(ab); total(); ccMarca(ab);
    if (opcoes()) setTimeout(function () { if (CR.ab !== 'fatura' || !$('#cr-aba')) return; var limpo = A.retrato() === CR.ini; A.crDesenha(); if (limpo) CR.ini = A.retrato(); }, 0); } /* D-153: a base mudou desde a última abertura */
  window.MOTOR_EXT.nfat = { pinta: pinta };
  /* a primeira abertura chega antes deste arquivo: as listas ganham as opções, a janela se redesenha e, se ninguém mexeu ainda, o retrato
     de partida (o que conta para «Descartar as alterações?») passa a incluir os valores de partida */
  opcoes(); if (CR.ab === 'fatura' && $('#cr-aba')) { var limpo = A.retrato() === CR.ini, fa = document.activeElement, k = fa && fa.getAttribute && fa.getAttribute('data-cr-v');
    A.crDesenha(k ? '[data-cr-v="' + k + '"]' : 'input:not([readonly]):not([type=radio]),select,textarea'); if (limpo) CR.ini = A.retrato(); }
})();
/* D-152 lista fechada, item 4 (22/12/2026): a fatura com cobrança tem cada parcela no A receber e no Fluxo de caixa desde que nasce, pela Nova fatura, pela Faturar da OS
   (também a do Dashboard e do PMOC), pelo «Criar cobrança» ou pelo Editar; com cliente, valor, vencimento, forma, conta bancária da forma, categoria e centro de custo.
   Mudar valor, parcelas ou vencimento acerta as mesmas contas, sem duplicar; a fatura que perde a cobrança (Sem cobrança, Não cobrada, Cancelada) ou sai da lista tira as
   que não foram recebidas. Receber pela fatura ou pelo A receber é a mesma conta (pagina-fatura.js › ctaAberta), e com todas recebidas a fatura fica recebida (quita).
   Produção: auvo.internal 60e105f3b FaturaCommandHandler.cs:366-380 (a fatura e os recebimentos salvos juntos) e :171-232; FluxoCaixaQueries.cs:327-343.
   Regras: fluxo-de-caixa.feature, «O a receber nasce quando a cobrança é criada» e «Fatura sem cobrança fica fora do Fluxo de caixa» (D-19); faturas.feature:528.
   As faturas do exemplo que já têm conta, ou que têm cobrança sem conta e ninguém mexeu (F-1180, F-1181), ficam como estão */
(function () {
  var X = window.MOTOR_EXT, A = X && X.nfatApi; if (!A || X.fatCtas) return;
  var pega = function (o, c) { return c.split('.').reduce(function (x, k) { return x && x[k]; }, o); }, r2 = function (v) { return Math.round(v * 100) / 100; };
  var num = function (s) { s = String(s == null ? '' : s).replace(/[^\d,.-]/g, ''); return Number(s.indexOf(',') >= 0 ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
  var iso = function (s) { var m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : /^\d{4}-\d\d-\d\d/.test(s || '') ? s.slice(0, 10) : ''; };
  var rec = function (c) { return /^(Paga em|Recebido em)$/.test(((c.cels || [])[0] || {}).r || '') || +c.recebido > 0 || (c._recs || []).length > 0; };
  function contaDa(fo) { var cs = (X.cbx && X.cbx().FC) || []; return window.FIN_FORMAS_DA_CONTA ? cs.filter(function (n) { return !/^Conta digital$|pjbank/i.test(n) && window.FIN_FORMAS_DA_CONTA(n).indexOf(fo) >= 0; })[0] || '' : ''; } /* a conta de integração (AuvoPay, PJBank) recebe pelo repasse e não teria baixa à mão: fica sem conta, como a parcela criada pelo Registrar (ctaCria) */
  /* as parcelas que a fatura quer: as do Editar (FAT_VAL.pc, com forma) ou as do «Criar cobrança» e da criação (f.parcelas); o valor da parcela, ou o total dividido com a sobra na última */
  function quer(f, v, tot) { var pc = (v.pc || []).filter(function (x) { return x && x[0]; }), fp = f.parcelas || [], n = pc.length || fp.length, L = [], s = 0, i;
    for (i = 0; i < n; i++) { var a = pc[i], b = fp[i] || {}, val = a && a[3] != null ? num(a[3]) : fp.length === n ? num(b.v) : r2(tot / n); if (i === n - 1 && !(a && a[3] != null) && fp.length !== n) val = r2(tot - s); s = r2(s + val);
      L.push({ v: val, venc: iso(a ? a[1] : b.venc) || iso(v.vn), forma: (a && a[0]) || b.forma || f.forma || v.fp || '' }); }
    return L; }
  var R0 = {}; /* recebida antes de este arquivo chegar (o exemplo) */
  X.fatCtas = function () { var D = A.D(), FL = pega(D, 'financeiro.faturas'), C = pega(D, 'financeiro.contas'), V = window.FAT_VAL || {}, P0 = X.pfat, K = X.ftnApi, ids = {}, mud = 0, i; if (!FL || !C || !P0 || !X.ctaNova || !X.ctaVenc) return 0; if (!R0._) { R0._ = 1; C.forEach(function (c) { R0[c.id] = rec(c); }); }
    FL.forEach(function (f) { if (!/^F-\d+$/.test(f.id || '')) return; ids[f.id] = 1; var v = V[f.id] || {}, M = C.filter(function (c) { return c._fat === f.id; });
      if (!M.length && (!(K && K.F && K.F.dad[f.id]) && !f.forma && !v._ed || P0.parcelas(f).length)) return; /* do exemplo, sem mexer, ou já com a conta dela */
      var Q = /^(Sem cobrança|Não cobrada|Cancelada)$/.test(f.st || '') ? [] : quer(f, v, P0.valorFat(f)); if (Q.length && !Q[0].forma) Q = []; var as = String(f.titulo || '').replace(/^F-\d+ · /, '');
      M.forEach(function (c) { if (c._fatI < Q.length || rec(c)) return; C.splice(C.indexOf(c), 1); mud = 1; });
      Q.slice().reverse().forEach(function (q, j) { j = Q.length - 1 - j; var c = M.filter(function (x) { return x._fatI === j; })[0], tt = f.id + ' · ' + as + ' · parcela ' + (j + 1) + '/' + Q.length;
        if (!c) { X.ctaNova({ 'Cliente': f.cli, 'Descrição': tt, 'Valor': A.brl(q.v), 'Vencimento': q.venc, 'Forma de pagamento': q.forma, 'Conta bancária': contaDa(q.forma), 'Categoria': v.cat || '', 'Centro de custo': v.cc || '', 'Data de competência': iso(v.em) }, 'receber');
          c = C[0]; if (!c || c.titulo !== tt) return; c._fat = f.id; c._fatI = j; c._venc = q.venc; c.ab.secoes.splice(1, 0, ['Faturas', 'esq', f.id]); mud = 1; return; }
        if (rec(c)) return; if (c.titulo !== tt) { c.titulo = tt; c.ab.secoes[0][2] = tt; mud = 1; } var pr = v.cat ? v.cat + ' · ' : ''; if (c.pre !== pr || (c.centroCusto || '') !== (v.cc || '')) { c.pre = pr; c.centroCusto = v.cc || ''; mud = 1; }
        if (num(c.cels[1].v) !== q.v) { c.cels[1] = Object.assign({}, c.cels[1], { v: A.brl(q.v) }); mud = 1; } if (q.venc && c._venc !== q.venc) { X.ctaVenc(c, q.venc); mud = 1; } });
      }); /* o status da fatura pelo que se recebeu na sessão, pela página dela ou pelo Fluxo de caixa: o mesmo quita e parcial do Registrar da página (pagina-fatura.js) */
    FL.forEach(function (f) { if (!/^F-\d+$/.test(f.id || '') || f._quita || f.st === 'Cancelada') return; var re = new RegExp('(^|[^\\w-])' + f.id.replace(/-/g, '\\-') + '(?![\\w-])'), L = C.filter(function (c) { return c.lado === 'receber' && re.test(JSON.stringify(c)); });
      if (!L.some(function (c) { return rec(c) && !R0[c.id]; })) return; if (L.every(function (c) { return /^(Paga em|Recebido em)$/.test(((c.cels || [])[0] || {}).r || ''); })) { if (X.fatQuita) { X.fatQuita(f.id); mud = 1; } } else if (/Sem cobrança/i.test(f.st || '') && X.fatParcial) { X.fatParcial(f.id); mud = 1; } });
    for (i = C.length - 1; i >= 0; i--) if (C[i]._fat && !ids[C[i]._fat] && !rec(C[i])) { C.splice(i, 1); mud = 1; }
    return mud; };
  var t = 0; new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = 0; if (X.fatCtas() && X.cbx && !document.querySelector('#cr-aba,#acx-camada .acx-host')) X.cbx().desenha(); }, 150); }).observe(document.body, { childList: true, subtree: true });
  X.fatCtas();
})();
