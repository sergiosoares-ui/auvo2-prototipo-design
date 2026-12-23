/* ===== o cadastro do serviço (sob demanda) ===== D-146, parte 5 (21/12/2026; PM do Financeiro, decisoes.md D-146, conduzida pela sessão parceira pelo PO, D-113).
   Carregado pela lista de Configurações › Cadastro › Serviços (sob-demanda/produto-editar.js, plAntes) e pelo Editar e pelo Novo serviço (gancho no motor
   10r-produto-lista.js, acxMostra). Usa o que o motor expõe em MOTOR_EXT.plApi. Produção (Auvo_Suite 3880a5fbad):
   - Modelos de observação (a produção chama «Templates»): Servico/Index.cshtml (botão na lista), TemplatesObservacao.cshtml, AdicionarTemplateObservacao.cshtml e
     SelecionarTemplateObservacao.cshtml; Scripts/Pages/servico.js:190-215, :405-500, :580-610 e :822-860. Os nomes são os da regra do dono, cadastro-servicos.feature
     «Observação do serviço e modelos de observação» (PM do Service): «Modelos de observação» no ⋮, «+ Novo modelo», «Editar» e «Excluir», Título e Texto obrigatórios,
     «Usar modelo» na observação e, com texto, «Trocar o texto da observação pelo do modelo?» com «Trocar» e «Manter». Os modelos são os da conta, os mesmos do Itens
     (telas/foco.json › obsModelos, motor 12f, pelo MOTOR_EXT.plApi.obsMod);
   - Formatação do texto na NFS-e: Servico/Editar.cshtml:61-80 e servico.js:335-350 (ao desligar, «Retirar Formatação!» com o texto da ajuda).
   O código fiscal por empresa emitente e a chave da Formatação são campos da aba Dados fiscais (telas/acoes/abas-cadastro.json, servicos).
   «+ Incluir categoria» e «+ Incluir tipo de tarefa» só davam um aviso: agora abrem, logo abaixo do campo, o nome do item novo, que entra em Configurações
   (Categorias de produtos, que também guarda as de serviço, e Tipos de tarefas) e volta escolhido no campo. Regras: produtos.feature, cenários @CAD-4 @D-146 do serviço. */
(function () { 'use strict'; var X = window.MOTOR_EXT, P = X && X.plApi; if (!P || X.serv) return;
  var $ = P.S, esc = P.esc, E = P.E, ajDe = P.ajDe, pega = P.pega, catDes = P.catDes, cfDialogo = P.cfDialogo, acxAviso = P.acxAviso, conteudo = P.conteudo, ACX = P.ACX;
  var SV_ID = 'cadastro-servicos';
  /* os modelos de observação da conta: os mesmos do «Usar modelo» do Itens da OS e do orçamento (telas/foco.json › obsModelos, motor 12f) */
  var TPL0 = [];
  function TPL() { return P.obsMod || TPL0; }
  if (!P.obsMod) fetch('telas/foco.json').then(function (r) { return r.json(); }).then(function (j) { if (!P.obsMod && !TPL0.length) (j.obsModelos || []).forEach(function (x) { TPL0.push(x); }); }).catch(function () {});
  var TX_FMT = 'Com a função desabilitada, a descrição do serviço na NFS-e não irá considerar as quebras de linha existentes no texto. Assim evitando erros de emissão de nota, caso seu município exija tal padrão.';

  /* ---------- diálogo no corpo da página (fora da janela do cadastro), no padrão do diálogo do DS ---------- */
  function dlg(id, tt, corpo, rod) { var v = $('[data-sv-dlg="' + id + '"]'); if (v) v.remove();
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-sv-dlg="' + id + '"><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="sv-tt-' + id + '" style="max-width:560px;width:calc(100% - 32px)">' +
      '<h2 class="ds-dialogo-tt" id="sv-tt-' + id + '">' + esc(tt) + '</h2><div data-sv-corpo="">' + corpo + '</div><footer class="ds-dialogo-rod">' + rod + '</footer></section></div>');
    var a = $('[data-sv-dlg="' + id + '"] input, [data-sv-dlg="' + id + '"] [data-sv-foco]') || $('[data-sv-dlg="' + id + '"] footer button'); if (a) a.focus(); }
  function fecha(id) { var v = $('[data-sv-dlg="' + id + '"]'); if (v) v.remove(); }
  var BT = function (t, x, cl) { return '<button type="button" class="' + (cl || 'cr-b0') + '"' + x + '>' + esc(t) + '</button>'; };
  var TB = 'style="width:100%;border-collapse:collapse"', TH = 'style="text-align:left;padding:var(--md-sys-space-8);border-bottom:1px solid var(--borda-linha);font-weight:600"', TD = 'style="padding:var(--md-sys-space-8);border-bottom:1px solid var(--borda-linha)"';

  /* ---------- Modelos de observação: a lista (⋮ da lista de Serviços › Modelos de observação) ---------- */
  function tplLista(foco) { var L = TPL(), c = L.length ? '<table ' + TB + '><thead><tr><th scope="col" ' + TH + '>Modelo</th><th scope="col" ' + TH + '>Editar</th><th scope="col" ' + TH + '>Excluir</th></tr></thead><tbody>' +
      L.map(function (x, i) { return '<tr><td ' + TD + '>' + esc(x.titulo) + '</td><td ' + TD + '>' + BT('Editar', ' data-sv-tpl-ed="' + i + '" aria-label="Editar o modelo ' + esc(x.titulo) + '"') + '</td><td ' + TD + '>' + BT('Excluir', ' data-sv-tpl-rm="' + i + '" aria-label="Excluir o modelo ' + esc(x.titulo) + '"') + '</td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="ds-dialogo-tx">Nenhum modelo de observação na conta.</p>';
    dlg('tpl', 'Modelos de observação', '<p class="ds-dialogo-tx">Valem para qualquer serviço: o texto entra pela «Usar modelo» da observação do serviço e do Itens da OS e do orçamento.</p>' + c, BT('Fechar', ' data-sv-x="tpl"') + BT('+ Novo modelo', ' data-sv-tpl-add=""', 'cr-b1'));
    if (foco) { var b = $(foco); if (b) b.focus(); } }
  function tplForm(i) { var x = i == null ? { titulo: '', texto: '' } : TPL()[i];
    dlg('tplf', i == null ? 'Novo modelo de observação' : 'Editar modelo de observação',
      '<div class="cr-c" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4);margin-bottom:var(--md-sys-space-12)"><label for="sv-tpl-t">Título <span aria-hidden="true">*</span></label><input id="sv-tpl-t" data-sv-tpl-t="" maxlength="255" autocomplete="off" value="' + esc(x.titulo) + '"></div>' +
      '<div class="cr-c" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4)"><label for="sv-tpl-x">Texto <span aria-hidden="true">*</span></label><textarea id="sv-tpl-x" data-sv-tpl-x="" maxlength="10000" rows="5">' + esc(x.texto) + '</textarea><span class="d" data-sv-tpl-n="">' + x.texto.length + ' de 10.000 caracteres</span></div>' +
      '<p class="m" role="status" data-sv-tpl-er="" style="color:var(--erro-texto)"></p>', BT('Cancelar', ' data-sv-x="tplf"') + BT('Salvar', ' data-sv-tpl-ok="' + (i == null ? '' : i) + '"', 'cr-b1')); }
  function tplSalva(b) { var L = TPL(), t = $('[data-sv-tpl-t]'), x = $('[data-sv-tpl-x]'), er = $('[data-sv-tpl-er]'), nm = t.value.replace(/\s+/g, ' ').trim(), tx = x.value.trim(), i = b.getAttribute('data-sv-tpl-ok');
    var diz = function (m, c) { er.textContent = m; er.setAttribute('role', 'alert'); c.setAttribute('aria-invalid', 'true'); c.focus(); };
    t.removeAttribute('aria-invalid'); x.removeAttribute('aria-invalid');
    if (!nm) return diz('Preencha o título do modelo.', t); if (!tx) return diz('Preencha o texto do modelo.', x);
    var ja = L.filter(function (y, k) { return String(k) !== i && y.titulo.toLowerCase() === nm.toLowerCase(); })[0]; if (ja) return diz('Já existe o modelo ' + ja.titulo + '.', t);
    if (i === '') L.push({ titulo: nm, texto: tx }); else { L[+i].titulo = nm; L[+i].texto = tx; }
    fecha('tplf'); tplLista(); acxAviso(i === '' ? 'Modelo de observação criado.' : 'Modelo de observação salvo.'); }
  function tplRemove(i) { var L = TPL(), x = L[i]; if (!x) return;
    cfDialogo({ titulo: 'Excluir o modelo de observação?', lista: [x.titulo], efeito: 'A observação dos serviços e das OS que já usaram o texto não muda.', rotulo: 'Excluir', risco: true,
      acao: function () { var k = L.indexOf(x); if (k >= 0) L.splice(k, 1); tplLista(); acxAviso('Modelo de observação excluído. Desfazer', function () { L.splice(Math.min(k, L.length), 0, x); if ($('[data-sv-dlg="tpl"]')) tplLista(); }); } }); }

  /* ---------- «Usar modelo» na observação do serviço (aba Observação) ---------- */
  function obsTa(sr) { return sr.querySelector('[data-cadsec="Observação"] textarea'); }
  function tplEscolhe(sr) { var L = TPL(); dlg('tpls', 'Usar modelo de observação', L.length ? '<table ' + TB + '><thead><tr><th scope="col" ' + TH + '>Modelo</th></tr></thead><tbody>' +
      L.map(function (x, i) { return '<tr><td ' + TD + '><button type="button" class="det-link" data-sv-tpl-usa="' + i + '"' + (i ? '' : ' data-sv-foco=""') + '>' + esc(x.titulo) + '</button></td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="ds-dialogo-tx">Nenhum modelo de observação na conta. Crie em Modelos de observação, no ⋮ da lista de serviços.</p>', BT('Fechar', ' data-sv-x="tpls"')); X.serv._sr = sr; }
  function tplUsa(i) { var sr = X.serv._sr, x = TPL()[i], ta = sr && obsTa(sr); fecha('tpls'); if (!x || !ta) return;
    var poe = function () { ta.value = String(x.texto).slice(0, 10000); ta.dispatchEvent(new Event('input', { bubbles: true })); obsConta(sr); if (ACX.aberta) ACX.aberta.sujo = true; ta.focus(); };
    if (!ta.value.trim()) return poe();
    cfDialogo({ titulo: 'Trocar o texto da observação pelo do modelo?', efeito: 'O texto de agora sai e entra o do modelo ' + x.titulo + '.', rotulo: 'Trocar', acao: poe });
    var v = $('[data-cfd-volta]'); if (v) v.textContent = 'Manter'; }
  /* a Observação padrão vai até 10.000 caracteres, com o contador «n / 10000» (Editar.cshtml:201-204) */
  function obsConta(sr) { var ta = obsTa(sr), c = sr.querySelector('[data-sv-obs-n]'); if (ta && c) c.textContent = ta.value.length + ' / 10000'; }
  function obsDeco(sr) { var ta = obsTa(sr); if (!ta || sr.querySelector('[data-sv-tpl-abre]')) return; ta.maxLength = 10000; if (ta.value.length > 10000) ta.value = ta.value.slice(0, 10000);
    var ap = sr.querySelector('[data-dc-tpl="4202"]'); ta.insertAdjacentHTML('afterend', '<span data-sv-obs-n="" aria-live="polite"' + (ap && ap.getAttribute('style') ? ' style="' + esc(ap.getAttribute('style')) + '"' : '') + '>' + ta.value.length + ' / 10000</span>');
    ta.insertAdjacentHTML('afterend', '<button type="button" data-dc-tpl="4196" data-sv-tpl-abre="" style="align-self:flex-start;margin-top:var(--md-sys-space-8)"><span class="sc-interp">Usar modelo</span></button>');
    var ref = sr.querySelector('button[data-dc-tpl="4196"]:not([data-sv-tpl-abre])'), nv = sr.querySelector('[data-sv-tpl-abre]'); if (ref && ref.getAttribute('style')) nv.setAttribute('style', ref.getAttribute('style') + ';align-self:flex-start;margin-top:var(--md-sys-space-8)'); }

  /* ---------- «+ Incluir categoria» e «+ Incluir tipo de tarefa» ---------- */
  var INC = { categoria: { rot: 'Nome da categoria *', ph: 'Como Instalação e manutenção', ok: 'Criar categoria', nao: 'Cancelar categoria', onde: 'A categoria fica em Configurações › Categorias de produtos (as de serviço também) e já volta escolhida aqui.', cad: 'ajustes.cadastros.categorias-de-produtos', tela: 'cadastro-categorias-de-produtos', aviso: 'Categoria ', vazio: 'Preencha o nome da categoria.' },
    'tipo de tarefa': { rot: 'Nome do tipo de tarefa *', ph: 'Como Manutenção corretiva', ok: 'Criar tipo de tarefa', nao: 'Cancelar tipo de tarefa', onde: 'O tipo fica em Configurações › Tipos de tarefas e já volta escolhido aqui. O tempo padrão e o questionário você completa lá.', cad: 'ajustes.cadastros.tipos-de-tarefas', tela: 'cadastro-tipos-de-tarefas', aviso: 'Tipo de tarefa ', vazio: 'Preencha o nome do tipo de tarefa.' } };
  function incGrupo(k) { var T = P.TELAS[INC[k].tela], gs = T && T.ajustes ? ajDe(T.ajustes) : pega(P.D(), INC[k].cad); return (gs && gs[0]) || null; }
  function incNomes(k) { if (k === 'categoria' && X.prodEdApi && X.prodEdApi.cats) return X.prodEdApi.cats(); /* 22/12: a mesma lista do «Criar categoria» do produto (a de dados.json é a de antes da D-151) */ var g = incGrupo(k); return g && g.linhas ? g.linhas.map(function (l) { return String(l.t); }) : []; }
  function incForm(sr, b) { var k = b.getAttribute('data-sv-inc'), I = INC[k], cx = b.closest('label'), ab = sr.querySelector('[data-sv-inc-f]'); if (ab) { var era = ab.getAttribute('data-sv-inc-f'); incFecha(sr); if (era === k) return; }
    var st = function (sel) { var x = sr.querySelector('#ccsec-sv1 ' + sel); return x && x.getAttribute('style') ? ' style="' + esc(x.getAttribute('style')) + '"' : ''; };
    cx.insertAdjacentHTML('afterend', '<div data-sv-inc-f="' + k + '" role="group" aria-label="' + esc(I.rot.replace(' *', '')) + '" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium)">' +
      '<label data-dc-tpl="4159"' + st('label[data-dc-tpl="4159"]') + '><span data-dc-tpl="4160"' + st('[data-dc-tpl="4160"]') + '><span class="sc-interp">' + esc(I.rot) + '</span></span><input data-dc-tpl="4161"' + st('input[data-dc-tpl="4161"]:not([readonly])') + ' data-sv-inc-nm="" maxlength="100" autocomplete="off" placeholder="' + esc(I.ph) + '"></label>' +
      '<span data-dc-tpl="4202"' + st('[data-dc-tpl="4202"]') + ' data-sv-inc-er="" role="status"><span class="sc-interp">' + esc(I.onde) + '</span></span>' +
      '<div style="display:flex;gap:var(--md-sys-space-8)"><button type="button"' + st('button[data-dc-tpl="4196"]') + ' data-sv-inc-ok="' + k + '"><span class="sc-interp">' + esc(I.ok) + '</span></button><button data-dc-tpl="4196" type="button"' + st('button[data-dc-tpl="4196"]') + ' data-sv-inc-nao=""><span class="sc-interp">' + esc(I.nao) + '</span></button></div></div>');
    b.setAttribute('aria-expanded', 'true'); var i = sr.querySelector('[data-sv-inc-nm]'); if (i) i.focus(); }
  /* 22/12 (D-151, conferência do 2e9a5319a; literal da sessão condutora: «É a mesma janela e o mesmo defeito, não vale deixar pela metade»): o «Criar categoria» e o «Criar tipo de tarefa»
     não levam data-dc-tpl (o estilo já vem no style): no «+ Novo serviço», o motor (10e-editar-salva.js › edsPrin) tomava o primeiro «Criar …» com data-dc-tpl como o botão principal
     da janela e criava o serviço, ou pedia o Nome, sem criar a categoria. Como no «Novo produto» (produto-editar.js › catForm) */
  function incFecha(sr, foco) { var f = sr.querySelector('[data-sv-inc-f]'); if (!f) return; var k = f.getAttribute('data-sv-inc-f'), b = sr.querySelector('[data-sv-inc="' + k + '"]'); f.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function incCria(sr, k) { var I = INC[k], i = sr.querySelector('[data-sv-inc-nm]'), er = sr.querySelector('[data-sv-inc-er]'), nm = i ? i.value.replace(/\s+/g, ' ').trim() : '';
    var diz = function (t) { er.textContent = t; er.setAttribute('role', 'alert'); i.setAttribute('aria-invalid', 'true'); i.focus(); };
    if (!nm) return diz(I.vazio); var ja = incNomes(k).filter(function (c) { return c.toLowerCase() === nm.toLowerCase(); })[0]; if (ja) return diz('Já existe ' + (k === 'categoria' ? 'a categoria ' : 'o tipo de tarefa ') + ja + '. Escolha no campo.');
    if (k === 'categoria' && X.prodEdApi && X.prodEdApi.novaCat) { var CT = 'cadastro-categorias-de-produtos'; X.prodEdApi.novaCat(nm); /* 22/12: sem a tela carregada a categoria ficava só na lista do campo e não aparecia em Categorias de produtos; carrega a tela e leva as que faltam */ if (!P.TELAS[CT]) fetch('telas/' + CT + '.json').then(function (r) { return r.json(); }).then(function (t) { P.TELAS[CT] = P.TELAS[CT] || t; var n = X.prodEdApi.cats(); X.prodCat0.forEach(function (c) { if (n.indexOf(c) < 0) X.prodEdApi.novaCat(c); }); }, function () {}); } else { var g = incGrupo(k); if (g && g.linhas) { var m = g.linhas[0] || {}; g.linhas.push({ t: nm, s: '', ic: m.ic, d: [''], acao: ['Editar'], mais: true }); } }
    [].forEach.call(sr.querySelectorAll('#ccsec-sv1 input[data-r137p-cb="' + k + '"]'), function (x) { x.value = nm; x.dispatchEvent(new Event('input', { bubbles: true })); });
    if (ACX.aberta) ACX.aberta.sujo = true; incFecha(sr, true); acxAviso(I.aviso + nm + (k === 'categoria' ? ' criada e escolhida.' : ' criado e escolhido.')); }

  /* ---------- a janela do serviço ---------- */
  function abre(sr) { if (!sr || sr.__sv) return; if (!sr.querySelector('#ccsec-sv1')) return; sr.__sv = 1;
    [].forEach.call(sr.querySelectorAll('#ccsec-sv1 button[data-dc-tpl="4196"]'), function (b) { var m = /^\+ Incluir (categoria|tipo de tarefa)$/.exec(b.textContent.trim()); if (!m) return;
      b.setAttribute('data-v1n-toast', ''); b.setAttribute('data-sv-inc', m[1]); b.setAttribute('aria-expanded', 'false'); });
    var n0 = sr.querySelector('#ccsec-sv1 input[data-dc-tpl="4161"]'), novo = !!n0 && !n0.value.trim(); /* o serviço novo abre com o Nome vazio */
    sr.addEventListener('click', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target, b; if (!g || !g.closest) return;
      if ((b = g.closest('[data-sv-inc]'))) { e.preventDefault(); e.stopImmediatePropagation(); return incForm(sr, b); }
      if ((b = g.closest('[data-sv-inc-ok]'))) { e.preventDefault(); e.stopImmediatePropagation(); return incCria(sr, b.getAttribute('data-sv-inc-ok')); }
      if (g.closest('[data-sv-inc-nao]')) { e.preventDefault(); e.stopImmediatePropagation(); return incFecha(sr, true); }
      if (g.closest('[data-sv-tpl-abre]')) { e.preventDefault(); e.stopImmediatePropagation(); return tplEscolhe(sr); }
    }, true);
    new MutationObserver(function () { deco(sr, novo); }).observe(sr, { childList: true, subtree: true }); /* as abas desenham ao abrir, e redesenham */
    sr.addEventListener('keydown', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target; if (!g || !g.closest) return;
      if (e.key === 'Escape' && g.closest('[data-sv-inc-f]')) { e.preventDefault(); e.stopImmediatePropagation(); incFecha(sr, true); }
      if (e.key === 'Enter' && g.hasAttribute && g.hasAttribute('data-sv-inc-nm')) { e.preventDefault(); e.stopImmediatePropagation(); incCria(sr, g.closest('[data-sv-inc-f]').getAttribute('data-sv-inc-f')); } }, true);
    sr.addEventListener('input', function () { obsConta(sr); }, true);
    sr.addEventListener('change', function (e) { var g = e.composedPath ? e.composedPath()[0] : e.target, c = g && g.closest && g.closest('label');
      if (g && g.type === 'checkbox' && c && /Formatação do texto na NFS-e/.test(c.textContent) && !g.checked) { cfDialogo({ titulo: 'Retirar Formatação!', efeito: TX_FMT, rotulo: 'Ok', acao: function () {} }); var v0 = $('[data-cfd-volta]'), ok0 = $('[data-cfd-ok]'); if (v0) v0.remove(); if (ok0) ok0.focus(); } /* só informativo, com «Ok» (servico.js:340-348) */ }, true);
    deco(sr, novo); }
  /* o que as abas desenham só ao abrir: o «Usar modelo» na Observação e, no serviço novo, a Formatação ligada (na produção vem ligada) */
  /* ---------- D-150 (21/12; decisoes.md D-150): o código fiscal do serviço é um vínculo só, por empresa emitente ----------
     A aba Dados fiscais mostra e grava o vínculo da linha da base (l.cf = { empresa: código }, motor 10r › catItens), o mesmo que Serviços e produtos fiscais › Serviços
     vinculados grava e que a nota de serviço lê. Cada empresa lista só os códigos dela (MOTOR_EXT.cfiApi.cods). Com uma empresa ativa, um campo só, «Código fiscal»;
     com mais de uma (?exemplo=varias-empresas), um por empresa, com o nome dela (produção: Servico/Editar.cshtml:209-233; ServicoController.cs:112-137, AT-4978).
     Grava só quando a janela fecha salvando («Salvar» ou «Criar serviço»); Cancelar não muda o vínculo */
  function cfVarias() { return /[?&#]exemplo=[^&#]*varias-empresas/.test(location.search + location.hash); }
  function cfDeco(sr) { var C = X.cfiApi, pn = sr.querySelector('[data-cadsec="Dados fiscais"]'); if (!C || !pn) return; var x = P.item && P.item(), cf = (x && x.l.cf) || {}, Es = cfVarias() ? C.emps : C.emps.slice(0, 1);
    [].forEach.call(pn.querySelectorAll('select'), function (s) { var lb = pn.querySelector('label[for="' + s.id + '"]'), e = lb && C.emps.indexOf(lb.textContent.trim()) >= 0 ? lb.textContent.trim() : ''; if (!e || s._svcf) return;
      s._svcf = 1; s.setAttribute('data-sv-cf', e); /* a aba que volta salva (10i) traz a marca no HTML, e o vínculo vale de novo */ var cx = s.closest('.cr-c'); if (Es.indexOf(e) < 0) { cx.hidden = true; return; }
      var v = cf[e] || '', L = C.cods(e); if (v && L.indexOf(v) < 0) L.push(v);
      s.innerHTML = '<option value="">Selecione...</option>' + L.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('');
      if (Es.length < 2) { lb.textContent = 'Código fiscal'; if (!cx.querySelector('.ds-campo-apoio')) cx.insertAdjacentHTML('beforeend', '<p class="ds-campo-apoio">Os códigos vêm de Serviços e produtos fiscais.</p>'); } });
    if (Es.length < 2) [].forEach.call(pn.querySelectorAll('.cr-c > .lb'), function (b) { if (b.textContent.trim() === 'Código fiscal') b.parentNode.hidden = true; }); /* a nota «por empresa emitente» só vale com mais de uma */ }
  function cfGrava(sr, b) { var pn = sr.querySelector('[data-cadsec="Dados fiscais"]'), S = pn ? [].filter.call(pn.querySelectorAll('select[data-sv-cf]'), function (s) { return !s.closest('.cr-c').hidden; }) : [];
    if (!S.length) return; var x = P.item && P.item(), V = {}, n = sr.querySelector('#ccsec-sv1 input[data-dc-tpl="4161"]'), nm = n ? n.value.trim() : ''; S.forEach(function (s) { V[s.getAttribute('data-sv-cf')] = s.value; });
    setTimeout(function () { if (ACX.aberta && ACX.aberta.sr === sr) return; /* não fechou: faltou algo */ var l = x && x.l; if (!l) { var L = ((ajDe(P.TELAS[SV_ID].ajustes) || [])[0] || {}).linhas || []; l = L.filter(function (y) { return String(y.t) === nm; }).pop(); } if (!l) return;
      l.cf = l.cf || {}; Object.keys(V).forEach(function (e) { if (V[e]) l.cf[e] = V[e]; else delete l.cf[e]; }); }, 30); }
  var EA0 = X.edsAntes; X.edsAntes = function (sr, b) { if (EA0 && EA0.apply(this, arguments)) return true; if (sr && sr.__sv) cfGrava(sr, b); return false; }; /* o «Salvar» e o «Criar serviço» do motor (10e) */
  function deco(sr, novo) { cfDeco(sr); obsDeco(sr); if (novo && !sr.__svFmt) { var c = [].filter.call(sr.querySelectorAll('[data-cadsec="Dados fiscais"] label'), function (x) { return /Formatação do texto na NFS-e/.test(x.textContent); })[0], i = c && c.querySelector('input[type=checkbox]'); if (i) { sr.__svFmt = 1; i.checked = true; i.defaultChecked = true; /* o padrão entra na foto da aba (acxMudou compara com defaultChecked): Cancelar sem mexer fecha sem perguntar */ } } }

  /* ---------- cliques no corpo da página: ⋮ da lista e os diálogos dos modelos ---------- */
  document.addEventListener('click', function (e) { var g = e.target, b; if (!g || !g.closest) return;
    if (g.closest('[data-aj-cadmais]') && E.tela && E.tela.id === SV_ID) return setTimeout(function () { var m = $('#aj-cadmenu'), csv = m && (m.querySelector('[data-aj-cadop="csv"]') || m.lastElementChild); if (!m || m.querySelector('[data-sv-op]') || !csv) return;
      var it = document.createElement('button'); it.type = 'button'; it.setAttribute('role', 'menuitem'); it.setAttribute('data-sv-op', 'tpl'); it.className = csv.className; if (csv.getAttribute('style')) it.setAttribute('style', csv.getAttribute('style')); it.textContent = 'Modelos de observação'; csv.insertAdjacentElement('afterend', it); }, 0);
    if (g.closest('[data-sv-op="tpl"]')) { e.stopImmediatePropagation(); var mm = $('#aj-cadmenu'); if (mm) mm.remove(); var bm = $('[data-aj-cadmais]'); if (bm) bm.setAttribute('aria-expanded', 'false'); return tplLista(); }
    if (!g.closest('[data-sv-dlg]')) return; e.stopImmediatePropagation();
    if ((b = g.closest('[data-sv-x]'))) { var id = b.getAttribute('data-sv-x'); fecha(id); if (id === 'tplf') tplLista(); return; }
    if (g.closest('[data-sv-tpl-add]')) return tplForm(null);
    if ((b = g.closest('[data-sv-tpl-ed]'))) return tplForm(+b.getAttribute('data-sv-tpl-ed'));
    if ((b = g.closest('[data-sv-tpl-rm]'))) return tplRemove(+b.getAttribute('data-sv-tpl-rm'));
    if ((b = g.closest('[data-sv-tpl-ok]'))) return tplSalva(b);
    if ((b = g.closest('[data-sv-tpl-usa]'))) return tplUsa(+b.getAttribute('data-sv-tpl-usa'));
    if (!g.closest('.ds-dialogo')) { var v = g.closest('[data-sv-dlg]'); if (v) v.remove(); } }, true);
  document.addEventListener('input', function (e) { var g = e.target; if (g && g.hasAttribute && g.hasAttribute('data-sv-tpl-x')) { var n = $('[data-sv-tpl-n]'); if (n) n.textContent = g.value.length + ' de 10.000 caracteres'; } }, true);
  document.addEventListener('keydown', function (e) { var v = document.querySelectorAll('[data-sv-dlg]'); if (!v.length || $('.ds-dialogo-veu[data-cfd]')) return; v = v[v.length - 1];
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); var id = v.getAttribute('data-sv-dlg'); v.remove(); if (id === 'tplf') tplLista(); } }, true);

  /* Filtros › Status: Todos (o padrão, com «· Inativo» na linha, como a lista da produção, Servico/Index.cshtml:66), Ativos e Desativados (motor/10r, ST_TODOS) */
  function antes(t) { if (t.id === SV_ID && t.ajustes && !t.ajustes.filtros) t.ajustes.filtros = { Status: 'ativos' }; }
  X.serv = { antes: antes, depois: function () {}, abre: abre, tpl: function () { return TPL(); } };
  if (E.tela && E.tela.id === SV_ID) conteudo();
  if (ACX.aberta && ACX.aberta.sr && E.tela && E.tela.id === SV_ID) abre(ACX.aberta.sr);
})();

/* ===== Importar produtos por XML (sob demanda) ===== D-147 (21/12/2026; PM do Financeiro, decisoes.md D-147): o assistente saiu de sob-demanda/produto-editar.js,
   que chegou ao teto de 100 KB por arquivo com a base única de produtos (os 11 da Administração). Carrega com o cadastro do serviço (MOTOR_EXT.servVem) e liga no primeiro
   «Importar produtos por XML» do Mais ações da lista de produtos. O texto e o comportamento são os mesmos de antes (D-146, conferência da parte 4, defeito 2) */
(function () { var X = window.MOTOR_EXT, feito = false; if (!X || X.pxAbre) return;
  X.pxAbre = function () { if (!feito) { feito = true; liga(); } X.pxAbre2(); };
  function liga() { var P = X.plApi, Q = X.prodLista.api, conteudo = P.conteudo, $ = P.S, esc = P.esc, E = P.E, TELAS = P.TELAS, ajDe = P.ajDe, cfDialogo = P.cfDialogo, acxAviso = P.acxAviso,
    PL = Q.PL, PL_ID = Q.PL_ID, plNum = Q.plNum, plQt = Q.plQt, plInfo = Q.plInfo;
  /* ===== Importar produtos por XML (D-146, conferência da parte 4, defeito 2) =====
     O assistente de 3 passos da produção (Areas/Sistema/Views/ProdutosImportacaoXml: Index, Importacao, Produtos, Conclusao e BotoesAcao.cshtml;
     Scripts/Pages/produtos-importacao-xml/produtosImportacaoXml.js; textos produtosImportacaoXml* e tcoreComprasCompraImportacao_stepProdutos_* do Translate.resx).
     A leitura do XML, os casos de exemplo, a busca do produto já cadastrado e o visual são os da importação de compra (sob-demanda/compras.js, MOTOR_EXT.cpnCi).
     1. Importação: «Selecione o XML da nota fiscal». 2. Produtos: «Concilie os produtos da Nota Fiscal»; cada item em Novo, Pesquisar (vincular) ou Não importar (js:245-247).
     3. Conclusão: «Confirme a importação», as três contagens, «Lançar entrada no estoque com as quantidades da nota» (desmarcado), o aviso de escopo e o resumo
     (Criar cadastro, Vincular, Não importar); «Importar produtos» fica desligado com todos em Não importar (js:521-525). No fim, a mensagem da produção (js:530-552) e a lista. */
  var PX = { w: null };
  function plR(n) { return (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function pxCi() { return window.MOTOR_EXT.cpnCi; }
  function pxVem(f) { if (pxCi()) return f(); window.MOTOR_EXT.sob('cpn', 'compras'); var n = 0, t = setInterval(function () { if (pxCi() || ++n > 100) { clearInterval(t); if (pxCi()) f(); } }, 50); }
  function pxAbre() { pxVem(function () { pxCi().css(); PX.de = document.activeElement; PX.w = { passo: 1, nota: null, arq: '', itens: [], err: '', est: false, caso: '' }; pxDes(); var b = $('#px-aba [data-px-escolhe]'); if (b) b.focus(); }); }
  function pxFecha() { var a = $('#px-aba'), f = $('#cr-fundo[data-px]'); if (a) a.remove(); if (f) f.remove(); PX.w = null; if (PX.de && PX.de.isConnected && PX.de.focus) PX.de.focus(); }
  function pxP1(W) { var C = pxCi();
    return '<p class="d cr-nota"><b>Selecione o XML da nota fiscal</b></p><section class="cr-sec"><div class="cr-c' + (W.err ? ' err' : '') + '"><button type="button" class="cr-b0" data-px-escolhe="">Selecione o arquivo XML</button> <span class="d">' + esc(W.arq || 'Nenhum arquivo selecionado') + '</span>' +
      (W.err ? '<p class="m" role="alert">' + esc(W.err) + '</p>' : '') + '</div></section>' +
      '<details class="st-sim"><summary>Para conferir no protótipo: simular a leitura de um arquivo</summary><div class="cr-c" style="margin-top:var(--md-sys-space-8)"><label for="px-caso">Arquivo de exemplo</label><select id="px-caso" data-px-caso=""><option value=""></option>' +
      C.casos.filter(function (c) { return /^(ok|forn-novo|dois|nao-nfe|deser)$/.test(c[0]); }).map(function (c) { return '<option value="' + c[0] + '"' + (W.caso === c[0] ? ' selected' : '') + '>' + esc(c[1].replace(/, fornecedor cadastrado| \(criado ao salvar\)/, '')) + '</option>'; }).join('') + '</select></div></details>'; }
  /* 21/12 (conferência da correção da parte 4, lacunas do passo 2; produtosImportacaoXml.js, AT-6814/6815): os campos por item (Nome*, Código (SKU), NCM, Origem, Unidade,
     EAN, Quantidade de entrada e Custo unitário*), NCM e EAN no lado da nota, Pesquisar por digitação («Produto não encontrado»), a sugestão pelo mesmo EAN, SKU ou nome
     (js:579-580, textoCriterio), a validação por item com «e mais N.» (js:393-436), «Mesmo cadastro (item N)» na Conclusão (js:65-80, :448-516) e «N produtos encontrados · NF n» */
  var PX_ORI = ['Nacional, exceto as indicadas nos códigos 3, 4, 5 e 8', 'Estrangeira - Importação direta, exceto a indicada no código 6', 'Estrangeira - Adquirida no mercado interno, exceto a indicada no código 7',
    'Nacional, mercadoria ou bem com Conteúdo de Importação superior a 40% e inferior ou igual a 70%', 'Nacional, cuja produção tenha sido feita em conformidade com os processos produtivos básicos',
    'Nacional, mercadoria ou bem com Conteúdo de Importação inferior ou igual a 40%', 'Estrangeira - Importação direta, sem similar nacional, constante em lista da CAMEX',
    'Estrangeira - Adquirida no mercado interno, sem similar nacional, constante em lista da CAMEX', 'Nacional, mercadoria ou bem com Conteúdo de Importação superior a 70%'];
  /* os arquivos de exemplo não trazem NCM e EAN; o de verdade traz (prod › NCM e cEAN) */
  var PX_EX = { 'CMP-18K': ['84143019', '7891234500018'], 'TXV-3TR': ['84818099', ''], 'MVC-13': ['85015110', ''], 'CAP-35': ['85322200', '7891234500032'], 'TUB-014': ['74111010', ''] };
  function pxCad() { var t = TELAS[PL_ID], gs = t && t.ajustes ? ajDe(t.ajustes) : [], A = pxCi().cad(), L = [];
    (gs || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { if (l._exc) return; var n = String(l.t), a = A.filter(function (c) { return pxNo(c.nome) === pxNo(n); })[0], s = (window.MOTOR_EXT.prodEst || {})[n] || {};
      L.push({ nome: n, sku: a ? a.sku : '', ean: s.ean || '', un: plInfo(l).un }); }); }); return L.length ? L : A; }
  function pxNo(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function pxSug(x) { var C = pxCad(), m = function (k, v) { return v && C.filter(function (c) { return pxNo(c[k]) === pxNo(v); })[0]; }, a;
    if ((a = m('ean', x.ean))) return [a, 'ean']; if ((a = m('sku', x.sku))) return [a, 'sku']; if ((a = m('nome', x.nome))) return [a, 'nome']; return null; }
  function pxDeCad(p, c) { var x = p.x; return { nome: c.nome, sku: c.sku || '', ncm: c.ncm || x.ncm || '', orig: c.orig || x.orig || '0', un: c.un || x.un || '', ean: c.ean || x.ean || '', q: plQt(x.q), cu: plR(x.u).replace(/^R\$\s*/, '') }; }
  function pxCarrega(r) { var W = PX.w; if (!W) return; if (r.erro) { W.err = r.erro; W.nota = null; return pxDes(); }
    W.err = ''; W.erros = null; W.nota = r; W.itens = r.itens.map(function (x) { var e = PX_EX[x.sku] || []; if (x.ncm == null) x.ncm = e[0] || ''; if (x.ean == null) x.ean = e[1] || ''; if (!x.orig) x.orig = '0';
      var s = pxSug(x), p = { x: x, ac: s ? 'vincular' : 'novo', ref: s ? s[0].nome : '', crit: s ? s[1] : null, busca: s ? s[0].nome : '' };
      p.n = { nome: x.nome, sku: x.sku || '', ncm: x.ncm, orig: x.orig, un: x.un || '', ean: x.ean, q: plQt(x.q), cu: plR(x.u).replace(/^R\$\s*/, '') }; p.s = s ? pxDeCad(p, s[0]) : null; return p; }); W.passo = 2; pxDes(); }
  function pxCampos(i, k, v) { var c = function (f, rot, o) { o = o || {}; var id = 'px-' + f + '-' + k + i;
      return '<div class="cr-c"><label for="' + id + '">' + rot + (o.req ? ' <span aria-hidden="true">*</span>' : '') + '</label><input id="' + id + '" data-px-f="' + i + '|' + k + '|' + f + '" value="' + esc(v[f]) + '" autocomplete="off"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + '></div>'; };
    return '<div class="cr-grade" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--md-sys-space-8) var(--md-sys-space-12)">' + c('nome', 'Nome', { req: 1, max: 255 }) + c('sku', 'Código (SKU)', { max: 255 }) + c('ncm', 'NCM', { max: 8, im: 'numeric' }) +
      '<div class="cr-c"><label for="px-orig-' + k + i + '">Origem</label><select id="px-orig-' + k + i + '" data-px-f="' + i + '|' + k + '|orig"><option value=""></option>' + PX_ORI.map(function (o, j) { return '<option value="' + j + '"' + (String(v.orig) === String(j) ? ' selected' : '') + '>' + j + ' - ' + esc(o) + '</option>'; }).join('') + '</select></div>' +
      c('un', 'Unidade', { max: 5 }) + c('ean', 'EAN', { max: 14, im: 'numeric' }) + c('q', 'Quantidade de entrada', { im: 'decimal' }) + c('cu', 'Custo unitário', { req: 1, im: 'decimal' }) + '</div>'; }
  function pxPesq(W, p, i) { var C = pxCad(), q = pxNo(p.busca), R = !p.ref && q.length >= 2 ? C.filter(function (c) { return pxNo(c.nome).indexOf(q) >= 0 || (c.sku && pxNo(c.sku).indexOf(q) >= 0); }).slice(0, 30) : null;
    return '<div class="cr-c ci-bx"><label for="px-q' + i + '">Produto no Auvo <span aria-hidden="true">*</span></label><input id="px-q' + i + '" data-px-q="' + i + '" role="combobox" aria-autocomplete="list" aria-expanded="' + !!R + '" aria-controls="px-lb' + i + '" placeholder="Pesquisar por nome ou código (SKU)" value="' + esc(p.busca) + '" autocomplete="off">' +
      (R ? '<div class="ds-busca-lista" id="px-lb' + i + '" role="listbox" style="position:static;margin-top:var(--md-sys-space-4)">' + (R.length ? R.map(function (c) { return '<button type="button" role="option" aria-selected="false" data-px-esc="' + i + '" data-px-nome="' + esc(c.nome) + '" style="display:block;width:100%;text-align:left"><span>' + esc(c.nome) + '</span>' + (c.sku ? ' <small class="d">' + esc(c.sku) + '</small>' : '') + '</button>'; }).join('') : '<p class="d" data-px-nada="">Produto não encontrado</p>') + '</div>' : '') + '</div>' +
      (p.ref && p.crit ? '<p class="d" data-px-crit="">' + { ean: 'Sugerido pelo mesmo EAN.', sku: 'Sugerido pelo mesmo código (SKU).', nome: 'Sugerido pelo mesmo nome.' }[p.crit] + '</p>' : '') + (p.ref && p.s ? pxCampos(i, 's', p.s) : ''); }
  function pxP2(W) { var N = W.itens.length;
    return '<p class="d" data-px-cab="">' + N + (N === 1 ? ' produto encontrado' : ' produtos encontrados') + ' · NF ' + esc(W.nota.num || '') + '</p>' +
      '<p class="d cr-nota"><b>Concilie os produtos da Nota Fiscal</b><br>Confira se os produtos da nota estão associados corretamente. Se precisar, altere os dados ou cadastre um produto novo. Esta importação cria apenas os cadastros de produto.</p>' +
      (W.erros && W.erros.length ? '<div class="m" role="alert" data-px-erros="" style="color:var(--erro-texto);margin-bottom:var(--md-sys-space-12)">' + W.erros.slice(0, 8).map(esc).join('<br>') + (W.erros.length > 8 ? '<br>e mais ' + (W.erros.length - 8) + '.' : '') + '</div>' : '') +
      W.itens.map(function (p, i) { var x = p.x, dl = [['Nome', x.nome], ['Código (SKU)', x.sku || '—'], ['NCM', x.ncm || '—'], ['EAN', x.ean || '—'], ['Unidade', x.un || '—'], ['Quantidade', plQt(x.q)], ['Valor unitário', plR(x.u)], ['Valor total', plR(x.t)]],
        ab = [['novo', 'Novo'], ['vincular', 'Pesquisar'], ['ignorar', 'Não importar']].map(function (t) { var at = p.ac === t[0]; return '<button type="button" role="tab" aria-selected="' + at + '"' + (at ? '' : ' tabindex="-1"') + ' data-px-ac="' + t[0] + '" data-px-i="' + i + '">' + t[1] + '</button>'; }).join(''),
        corpo = p.ac === 'novo' ? pxCampos(i, 'n', p.n) : p.ac === 'vincular' ? pxPesq(W, p, i) : '<p class="d">Este item não será cadastrado.</p>';
        return '<section class="cr-sec" data-px-it="' + i + '"><h3>Produto ' + (i + 1) + ' de ' + N + '</h3><div class="ci-par"><div class="ci-car"><h4>Produtos da Nota Fiscal</h4><dl class="ci-dl">' + dl.map(function (d) { return '<div><dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
          '<div class="ci-car"><h4>Produtos a serem lançados no Auvo</h4><div class="cr-abas ci-abas" role="tablist" aria-label="O que fazer com o produto ' + (i + 1) + '">' + ab + '</div>' + corpo + '</div></div></section>'; }).join(''); }
  function pxErros(W) { var E2 = []; W.itens.forEach(function (p, i) { if (p.ac === 'ignorar') return; var pf = 'Item ' + (i + 1) + ': ';
      if (p.ac === 'vincular' && !p.ref) return E2.push(pf + 'escolha o produto na aba Pesquisar.'); var v = p.ac === 'novo' ? p.n : p.s, s = function (k) { return String(v[k] == null ? '' : v[k]).trim(); };
      if (!s('nome')) E2.push(pf + 'informe o nome do produto.'); if (s('ean') && !/^\d{1,14}$/.test(s('ean'))) E2.push(pf + 'o EAN deve ter só números, com até 14 dígitos.');
      if (s('ncm') && !/^\d{8}$/.test(s('ncm'))) E2.push(pf + 'o NCM deve ter 8 números.'); if (s('un').length > 5) E2.push(pf + 'a unidade pode ter no máximo 5 caracteres.');
      var cu = plNum(s('cu')), q = s('q') === '' ? 0 : plNum(s('q')); if (!s('cu') || cu == null || cu < 0) E2.push(pf + 'informe um custo unitário válido.'); if (q == null || q < 0) E2.push(pf + 'informe uma quantidade válida.'); }); return E2; }
  function pxRes(W) { var r = { novos: 0, vinc: {}, ign: 0, L: [] }, ch = {};
    W.itens.forEach(function (p, i) { if (p.ac === 'ignorar') { r.ign++; return r.L.push([p.x.nome, 'Não importar', '—']); }
      if (p.ac === 'vincular') { r.vinc[p.ref] = 1; return r.L.push([p.x.nome, 'Vincular', p.ref]); }
      var ks = []; if (/^\d{1,14}$/.test(String(p.n.ean).trim())) ks.push('ean:' + String(p.n.ean).trim()); if (String(p.n.sku).trim()) ks.push('sku:' + String(p.n.sku).trim().toUpperCase());
      var ja = ks.map(function (k) { return ch[k]; }).filter(function (x) { return x != null; })[0];
      if (ja != null) { p.mesmo = ja; return r.L.push([p.x.nome, 'Mesmo cadastro', String(W.itens[ja].n.nome).trim() + ' (item ' + (ja + 1) + ')']); }
      p.mesmo = null; ks.forEach(function (k) { ch[k] = i; }); r.novos++; r.L.push([p.x.nome, 'Criar cadastro', String(p.n.nome).trim()]); });
    r.nv = Object.keys(r.vinc).length; return r; }
  function pxP3(W) { var r = pxRes(W), n = function (v, t) { return '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-4)"><b style="font-size:var(--md-sys-typescale-headline-small-size)" data-px-cont="">' + v + '</b><span class="d">' + t + '</span></div>'; };
    return '<p class="d cr-nota"><b>Confirme a importação</b></p><section class="cr-sec"><div style="display:flex;gap:var(--md-sys-space-24);flex-wrap:wrap">' + n(r.novos, 'cadastros novos') + n(r.nv, 'vinculados a produtos existentes') + n(r.ign, 'itens não importados') + '</div></section>' +
      '<section class="cr-sec"><h3>Opções</h3><label style="display:flex;gap:var(--md-sys-space-8);align-items:center"><input type="checkbox" data-px-est=""' + (W.est ? ' checked' : '') + '> Lançar entrada no estoque com as quantidades da nota</label><p class="d">Desmarcado, a importação só cria ou atualiza o cadastro. O saldo continua como está.</p>' +
      '<p class="d" role="note" data-px-aviso="">Esta importação cria apenas os cadastros de produto. Não gera compra, fornecedor nem conta a pagar.</p></section>' +
      '<section class="cr-sec"><h3>Resumo da importação</h3><table class="st-tab" style="width:100%"><thead><tr><th scope="col" style="text-align:left">Produto da nota fiscal</th><th scope="col" style="text-align:left">Ação</th><th scope="col" style="text-align:left">Produto no Auvo</th></tr></thead><tbody>' +
      r.L.map(function (l) { return '<tr><td>' + esc(l[0]) + '</td><td>' + esc(l[1]) + '</td><td>' + esc(l[2]) + '</td></tr>'; }).join('') + '</tbody></table></section>'; }
  function pxDes() { var W = PX.w; if (!W) return; var a = $('#px-aba'), P = ['Importação', 'Produtos', 'Conclusão'], tudoIgn = W.passo === 3 && W.itens.every(function (p) { return p.ac === 'ignorar'; });
    var abas = '<div class="cr-abas" role="tablist" aria-label="Passos da importação">' + P.map(function (t, i) { var at = W.passo === i + 1, pode = i + 1 < W.passo; return '<button type="button" role="tab" aria-selected="' + at + '"' + (at ? '' : ' tabindex="-1"') + (at || pode ? '' : ' disabled') + (pode ? ' data-px-ir="' + (i + 1) + '"' : '') + '>' + (i + 1) + '. ' + t + '</button>'; }).join('') + '</div>';
    var rod = '<span class="msg" id="px-msg" role="status" aria-live="polite">' + (W.msg ? esc(W.msg) : '') + '</span><button type="button" class="cr-b0" data-px-cancela="">Cancelar</button>' + (W.passo > 1 ? '<button type="button" class="cr-b0" data-px-volta="">Voltar</button>' : '') +
      (W.passo === 3 ? '<button type="button" class="cr-b1" data-px-fim=""' + (tudoIgn ? ' aria-disabled="true" title="Escolha ao menos um item para importar."' : '') + '>Importar produtos</button>' : '<button type="button" class="cr-b1" data-px-avanca="">Avançar</button>');
    var h = '<section id="px-aba" class="cr" data-px-passo="' + W.passo + '" role="dialog" aria-modal="true" aria-labelledby="px-tt" tabindex="-1"><header class="cr-topo"><div><h2 id="px-tt">Importar produtos por XML</h2></div><button type="button" class="cr-x" aria-label="Fechar" data-px-x="">×</button></header>' + abas +
      '<div class="cr-corpo" role="tabpanel">' + (W.passo === 1 ? pxP1(W) : W.passo === 2 ? pxP2(W) : pxP3(W)) + '</div><footer class="cr-rod">' + rod + '</footer></section>';
    if (a) a.outerHTML = h; else document.body.insertAdjacentHTML('beforeend', '<div id="cr-fundo" data-px=""></div>' + h); W.msg = ''; }
  function pxAvanca() { var W = PX.w; if (W.passo === 1) { if (!W.nota) { W.err = 'Selecione o XML da nota fiscal para avançar.'; return pxDes(); } W.passo = 2; return pxDes(); }
    var er = pxErros(W); if (er.length) { W.erros = er; W.msg = 'Para avançar, corrija os itens indicados.'; pxDes(); var a = $('#px-aba [data-px-erros]'); if (a) a.scrollIntoView({ block: 'nearest' }); return; } W.erros = null;
    W.tentou = 0; W.passo = 3; pxDes(); }
  function pxFim() { var W = PX.w, t = E.tela, gs = t && t.id === PL_ID ? ajDe(t.ajustes) : null, g0 = gs && gs[0], base = g0 && g0.linhas && g0.linhas[0], r = pxRes(W), ST0 = window.MOTOR_EXT.prodEst || {};
    W.itens.forEach(function (p) { if (p.ac === 'ignorar') return; var v = p.ac === 'novo' ? p.n : p.s, q = plNum(v.q) || 0, mais = function (n) { var s = ST0[n]; if (s && s.est) s.est.t = String((plNum(s.est.t) || 0) + q); else if (PL[n]) PL[n].t = (PL[n].t || 0) + q; };
      if (p.ac === 'vincular') { if (W.est) mais(p.ref); return; }
      if (p.mesmo != null) { if (W.est) mais(String(W.itens[p.mesmo].n.nome).trim()); return; }
      var nm = String(p.n.nome).trim(); if (!PL[nm]) PL[nm] = { cat: '', min: 0, t: W.est ? q : 0, v: +p.x.u || null };
      if (base && !g0.linhas.some(function (l) { return String(l.t) === nm; })) g0.linhas.push(Object.assign({}, base, { t: nm, s: String(p.n.un || 'un').toLowerCase(), _cat: 'xml+' + (++PX.n || (PX.n = 1)), _de: base._cat })); });
    var ps = []; if (r.novos) ps.push(r.novos === 1 ? '1 produto cadastrado' : r.novos + ' produtos cadastrados'); if (r.nv) ps.push(r.nv === 1 ? '1 vinculado a produto existente' : r.nv + ' vinculados a produtos existentes');
    PX.de = null; pxFecha(); if (t && t.id === PL_ID) conteudo(); acxAviso(ps.length ? 'Importação concluída: ' + ps.join(' e ') + '.' : 'Nenhum produto foi importado.'); }
  function pxR(i, f, v) { var W = PX.w, p = W && W.itens[+i]; if (p) p[f] = v; }
  function pxFoca(sel) { var x = $(sel); if (x) { x.focus(); if (x.setSelectionRange && x.type === 'text') x.setSelectionRange(x.value.length, x.value.length); } }
  document.addEventListener('click', function (e) { var W = PX.w, g = e.target; if (!W || !g || !g.closest || !g.closest('#px-aba')) return; var b;
    if ((b = g.closest('[data-px-x],[data-px-cancela]'))) { e.stopImmediatePropagation(); if (!W.nota) return pxFecha(); return cfDialogo({ titulo: 'Descartar a importação?', efeito: 'Os produtos lidos da nota e o que você escolheu para cada um serão perdidos.', rotulo: 'Descartar', risco: true, acao: pxFecha }); }
    if ((b = g.closest('[data-px-escolhe]'))) { var f = document.createElement('input'); f.type = 'file'; f.accept = '.xml,text/xml,application/xml'; f.hidden = true; document.body.appendChild(f);
      f.addEventListener('change', function () { var a = f.files && f.files[0]; f.remove(); if (!a) return; W.arq = a.name; if (!/\.xml$/i.test(a.name)) return pxCarrega({ erro: pxCi().tx.tipo }); pxCi().arquivo(a, pxCarrega); }); return f.click(); }
    if ((b = g.closest('[data-px-ac]'))) { pxR(b.getAttribute('data-px-i'), 'ac', b.getAttribute('data-px-ac')); pxDes(); var x = $('#px-aba [data-px-ac="' + b.getAttribute('data-px-ac') + '"][data-px-i="' + b.getAttribute('data-px-i') + '"]'); if (x) x.focus(); return; }
    if ((b = g.closest('[data-px-esc]'))) { var j = +b.getAttribute('data-px-esc'), pp = W.itens[j], nm = b.getAttribute('data-px-nome'), c = pxCad().filter(function (y) { return y.nome === nm; })[0]; if (!pp || !c) return;
      pp.ref = nm; pp.busca = nm; pp.crit = null; pp.s = pxDeCad(pp, c); pxDes(); return pxFoca('#px-aba [data-px-f="' + j + '|s|nome"]'); }
    if ((b = g.closest('[data-px-ir]'))) { W.passo = +b.getAttribute('data-px-ir'); return pxDes(); }
    if (g.closest('[data-px-volta]')) { W.passo--; return pxDes(); }
    if (g.closest('[data-px-avanca]')) return pxAvanca();
    if ((b = g.closest('[data-px-fim]'))) { if (b.getAttribute('aria-disabled') === 'true') { W.msg = 'Escolha ao menos um item para importar.'; return pxDes(); } return pxFim(); } }, true);
  document.addEventListener('input', function (e) { var g = e.target, W = PX.w; if (!W || !g || !g.closest || !g.closest('#px-aba')) return; var f = g.getAttribute('data-px-f');
    if (f) { f = f.split('|'); var p = W.itens[+f[0]], v = p && p[f[1]]; if (v) v[f[2]] = g.value; return; }
    if (g.hasAttribute('data-px-q')) { var i = g.getAttribute('data-px-q'), q = W.itens[+i]; q.busca = g.value; if (q.ref && g.value !== q.ref) { q.ref = ''; q.crit = null; q.s = null; } pxDes(); pxFoca('#px-aba [data-px-q="' + i + '"]'); } }, true);
  document.addEventListener('change', function (e) { var g = e.target, W = PX.w; if (!W || !g || !g.closest || !g.closest('#px-aba')) return;
    if (g.hasAttribute('data-px-est')) { W.est = g.checked; }
    if (g.hasAttribute('data-px-caso')) { W.caso = g.value; if (!g.value) return; W.arq = 'Arquivo de exemplo'; pxCarrega(pxCi().caso(g.value)); } }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && PX.w && !$('.ds-dialogo-veu')) { e.stopImmediatePropagation(); var b = $('#px-aba [data-px-cancela]'); if (b) b.click(); } }, true);
  X.pxAbre2 = pxAbre; }
})();

/* ===== estoque (D-151, 21/12/2026; PM do Financeiro, decisoes.md D-151, varredura da conferência, D-113; ajuste do mesmo dia pelo recado da sessão condutora) =====
   Ganchos no motor 10r-produto-lista.js (acxMostra, acxAbre, maisFluxo e conteudo). Carrega depois de sob-demanda/produto-editar.js e usa a base dele (prodLista, prodEd, prodEst).
   1. O «Movimentar» de Administração › Produtos (⋮ do card e Mais opções da página) fechava sem gravar, aceitava saída maior que o saldo, tinha o «De» preso em
      «Estoque da empresa», o «Para» com dois técnicos e o bloco «Dar baixa no estoque · tarefa 9906». Agora usa a movimentação do Editar produto (D-146): Entrada,
      Saída e Transferência; De e Para com o estoque da empresa e todos os colaboradores; recusa quantidade zero, saída acima do saldo e transferência para o mesmo
      estoque; grava no estoque do Editar (as linhas «Adição no estoque» e «Remoção do estoque» da D-146), nas Atividades da página e no card. O «Custo unitário» da
      entrada é só leitura, com o preço de custo do cadastro (resposta 1 ao a-definir-D151). Produção (Auvo_Suite 3880a5fbad):
      Areas/Sistema/Views/GerenciarProdutos/Produto.cshtml:228, 267-271 e 440-495; MovimentacaoEstoqueProduto.cs:51-68; MapeadorDeProduto.cs:692 e 705 (o valor da movimentação é o do produto).
   2. A regra de baixa é a escolha só de «Quando dar baixa no estoque» (as cinco opções de config-estoque.feature, CAD-8-4); a linha «Regras de estoque» saiu, e o link
      «Regras de estoque ›» das outras abas (PS-010) leva à escolha (10r). Com a escolha em «Manual», a OS finalizada com produtos ainda sem baixa tem «Dar baixa no
      estoque» (⋮ do card e Mais opções da página, 10r): a aba lista os produtos ainda sem baixa, todos marcados, com a quantidade e o estoque de onde saem (o do técnico
      da OS, se ele tem o bastante, senão o da empresa), no bloco de marcar itens que estava no Movimentar (capturas, 05k); ao confirmar, só os marcados saem, pela mesma
      base do Movimentar, a aba fecha e aparece «Baixa registrada.»; o que teve baixa não volta. A OS do exemplo não tem a lista de produtos: a aba usa a do bloco capturado
      (tarefa 9906), com os produtos da base.
   3. O relatório «Estoque por colaborador» sai do estoque da base, com a categoria do cadastro.
   E, em produto-editar.js e no 10r/10q, o roteiro da sessão condutora: (a) a janela reaberta mostra o estoque salvo (estMonta repinta); (b) o nome do alto é o do produto
   (10q, pfiTopo); (c) o salvo no Editar antes de abrir a lista de Administração chega ao card (pjSync); (e) a categoria renomeada chega aos produtos (10r, plApi.cr).
   Regras: produtos.feature («O Movimentar grava na mesma base do Editar produto», «Uma base só de categorias de produto») e config-estoque.feature («A regra de baixa
   num lugar só», «Dar baixa no estoque na OS finalizada»). Robô: revisao/robos/livro/d151-estoque.mjs. Só tela */
(function () { var X = window.MOTOR_EXT, P = X && X.plApi; if (!P || X.d151) return;
  var E = P.E, esc = P.esc, ACX = P.ACX, osT = P.osT, EMP = 'Estoque da empresa', VV = !/[?&]valores=nao\b/.test(location.search), PE = !/[?&]estoque=nao\b/.test(location.search), PT = /[?&]estoque=transfere\b/.test(location.search), AT = {};
  function Q() { return X.prodLista.api; }
  function nk(s) { return String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, ' ').trim(); }
  function num(v) { v = String(v == null ? '' : v).trim().replace(/[^\d,.-]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); var n = parseFloat(v); return isFinite(n) ? n : NaN; }
  function qt(n) { return Q().plQt(n); }
  function z(x) { return (x < 10 ? '0' : '') + x; }
  function agora() { var d = new Date(); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function linhas() { var r = []; Q().plGs().forEach(function (g) { (g.linhas || []).forEach(function (l) { if (!l._exc) r.push(l); }); }); return r; }
  /* a chave do estoque do produto: a mesma da aba Dados (D-147, pjPinta) */
  function chave(l) { var S = X.prodEst || {}; return l._t0 != null && !S[l.t] ? l._t0 : String(l.t); }
  function admin() { return ((P.D() || {}).admin || {}).produtos || []; }
  function card(l) { return admin().filter(function (y) { return l._adm ? y.id === l._adm : nk(y.titulo) === nk(l.t); })[0] || null; }
  function daCard(d) { var L = linhas(); return d ? L.filter(function (y) { return y._adm === d.id; })[0] || L.filter(function (y) { return nk(y.t) === nk(d.titulo); })[0] : null; }
  /* De e Para: o estoque da empresa e todos os colaboradores (os técnicos das equipes e quem já tem o produto) */
  function colabs(e) { var D0 = P.D(), L = []; (((D0 && D0.admin) || {}).colaboradores || []).forEach(function (c) { if (c && c.titulo && L.indexOf(c.titulo) < 0) L.push(c.titulo); }); /* todo o cadastro de colaboradores (a produção lista os usuários do Service, produto.js:754-761) */ ((D0 && D0.equipesTecnicos && D0.equipesTecnicos.equipes) || []).forEach(function (q) { (q.tecnicos || []).forEach(function (t) { if (L.indexOf(t) < 0) L.push(t); }); });
    e.c.forEach(function (x) { if (L.indexOf(x[0]) < 0) L.push(x[0]); }); return L.sort(function (a, b) { return a.localeCompare(b); }); }
  function saldo(e, de) { if (de === EMP) return num(e.t) - e.c.reduce(function (m, x) { return m + num(x[1]); }, 0); var x = e.c.filter(function (y) { return y[0] === de; })[0]; return x ? num(x[1]) : 0; }

  /* ---------- 1. Movimentar ---------- */
  /* o produto vem do card do ⋮ que abriu a aba (X.d1K, guardado no clique pelo 10r) ou da página do produto; nunca do título da aba, que é o da captura (o Filtro G4):
     antes, sem achar o card, a aba caía no título e o Movimentar do Compressor 18k mexia no Filtro G4 (recado da sessão condutora, 21/12, item 1) */
  function prodDe() { var t = E.tela, d = null, k = X.d1K; if (t && t.detalhe && t.card) d = t.card.d; else if (k && P.pj) d = (P.pj.itens(t).filter(function (x) { return x.chave === k; })[0] || {}).d; return daCard(d); }
  function opts(L, v) { return L.map(function (n) { return '<option value="' + esc(n) + '"' + (n === v ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join(''); }
  function campo(id, r, ctl, x) { return '<div class="v1a-c' + (x || '') + '" data-d151-c="' + id + '"><label for="d151-' + id + '">' + esc(r) + '</label>' + ctl + '<span class="er" id="d151-er-' + id + '" data-d151-er="' + id + '" hidden></span></div>'; }
  /* o preço de custo do cadastro: o salvo no Editar (campo ou aba guardada) e, sem ele, o de partida (telas/acoes/abas-cadastro.json › produtos), lido quando a aba abre */
  var AB = null; function custo(l) { var e = l._ed || {}, x = (e.c || []).filter(function (y) { return nk(y[0]).replace(/\s*\*$/, '') === 'Preço de custo'; })[0]; if (x && x[1]) return x[1];
    var h = Object.keys(e.p || {}).map(function (k) { return e.p[k]; }).join(''), m = /Preço de custo[\s\S]*?value="([^"]*)"/.exec(h); if (m && m[1]) return m[1];
    var it = AB && AB.itens && (AB.itens[l._t0 != null ? l._t0 : l.t] || AB.itens[l.t]), c = it && ((it['Preço e estoque'] || [])[0] || {}).c, v = c && c.filter(function (y) { return y[0] === 0; })[0]; return v && v[1] ? v[1] : '—'; }
  function mov(r, s) { if (s.hasAttribute('data-d151')) return; var l = prodDe(); s.setAttribute('data-d151', '');
    if (!l) { var c0 = s.querySelector('.v1f-corpo'), p0 = s.querySelector('.v1f-rod [data-v1ab-pri], .v1f-rod .pri'), h0 = s.querySelector('.v1f-cab > b'); s.setAttribute('aria-label', 'Movimentar'); if (h0) h0.textContent = 'Movimentar';
      if (c0) c0.innerHTML = '<div class="v1a-av" role="alert">Não deu para saber de qual produto é este Movimentar. Feche e abra de novo pelo ⋮ do produto.</div>'; if (p0) { p0.disabled = true; p0.setAttribute('aria-disabled', 'true'); }
      s._d151 = function (ev) { ev.stopImmediatePropagation(); ev.preventDefault(); }; return; }
    var k = chave(l), e = X.prodEd.est(k), un = Q().plInfo(l).un, u = un === 'un' ? 'un.' : un, nm = String(l.t), tt = 'Movimentar ' + nm, L = [EMP].concat(colabs(e)), co = s.querySelector('.v1f-corpo');
    s.setAttribute('aria-label', tt); var hb = s.querySelector('.v1f-cab > b'), cb = s.querySelector('[data-v1ab-cartao] b'); if (hb) hb.textContent = tt; if (cb) { cb.textContent = nm; cb.title = nm; }
    var sd = L.filter(function (n) { return n === EMP || saldo(e, n) > 0; }).map(function (n) { return n + ': ' + qt(saldo(e, n)) + ' ' + u; }).join(' · ');
    co.innerHTML = '<div class="v1a-ctx" data-v1a-ctx=""><div class="v1a-ctx-top"><span class="v1a-obj">Estoque</span><span class="v1a-est">Total: ' + esc(qt(num(e.t)) + ' ' + u) + '</span></div><b>' + esc(tt) + '</b><span class="sub" data-d151-saldos="">' + esc(sd) + '</span></div>' +
      '<section class="v1a-sec"><h3>Movimentação</h3><div class="v1a-grid">' + campo('tipo', 'Tipo', '<select id="d151-tipo">' + opts(['Entrada', 'Saída', 'Transferência'], 'Entrada') + '</select>', ' larga') +
      campo('q', 'Quantidade *', '<div class="v1a-suf"><input id="d151-q" type="text" inputmode="decimal" value="1"><span>' + esc(u) + '</span></div>') +
      (VV ? campo('cu', 'Custo unitário', '<input id="d151-cu" type="text" readonly aria-readonly="true" value="' + esc(custo(l)) + '" aria-describedby="d151-cu-d"><p class="ds-campo-apoio" id="d151-cu-d">O custo do produto. Muda no cadastro: Configurações › Produtos › Editar › Preço e estoque.</p>') : '') +
      campo('de', 'De', '<select id="d151-de">' + opts(L, EMP) + '</select>') + campo('para', 'Para', '<select id="d151-para">' + opts(L, EMP) + '</select>') +
      campo('obs', 'Observação', '<input id="d151-obs" type="text" value="">', ' larga') + '</div></section>' +
      '<div class="v1a-av">Só quem tem a permissão "Movimentar o estoque da empresa" faz esta ação. Saída maior que o saldo é recusada.</div>';
    var g = function (i) { return r.querySelector('#d151-' + i); };
    var er = function (i, m) { var x = r.querySelector('[data-d151-er="' + i + '"]'), c = g(i); if (!x) return; x.textContent = m || ''; x.hidden = !m; x.classList.toggle('m', !!m); x.style.display = m ? 'block' : '';
      if (c) { if (m) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', x.id); } else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); } } };
    var vis = function () { var tp = g('tipo').value; [['de', tp !== 'Entrada'], ['para', tp !== 'Saída'], ['cu', tp === 'Entrada']].forEach(function (x) { var c = r.querySelector('[data-d151-c="' + x[0] + '"]'); if (c) c.style.display = x[1] ? '' : 'none'; }); ['de', 'para'].forEach(function (i) { er(i, ''); }); };
    vis(); g('tipo').addEventListener('change', vis); if (!AB && P.pj) P.pj.abJ().then(function (j) { AB = j; var c = g('cu'); if (c) c.value = c.defaultValue = custo(l); });
    /* sem a permissão (index.html?estoque=nao: o Financeiro sem «Pode movimentar estoque da empresa»), só o saldo, como o Editar (D-146, Produto.cshtml:16-19) */
    if (!PE) { [].forEach.call(co.querySelectorAll('input,select'), function (x) { x.disabled = true; }); var av = co.querySelector('.v1a-av'), pb = s.querySelector('.v1f-rod [data-v1ab-pri], .v1f-rod .pri'); if (av) av.textContent = 'Você não tem a permissão "Movimentar o estoque da empresa": vê o saldo, mas não movimenta.'; if (pb) { pb.disabled = true; pb.setAttribute('aria-disabled', 'true'); } }
    /* sem a permissão, o Administrador, o Gestor e o Usuário só transferem entre o estoque da empresa e os colaboradores (index.html?estoque=transfere; Produto.cshtml:16-19 e 267-280;
       resposta 4 ao a-definir-D151): Entrada e Saída ficam desligadas, e o total não muda */
    if (PE && PT) { var tq = g('tipo'); [].forEach.call(tq.options, function (o) { o.disabled = o.value !== 'Transferência'; }); tq.value = 'Transferência'; tq.dispatchEvent(new Event('change')); var av2 = co.querySelector('.v1a-av'); if (av2) av2.textContent = 'Sem a permissão "Movimentar o estoque da empresa", você só transfere entre o estoque da empresa e os colaboradores.'; }
    s._d151 = function (ev) { ev.stopImmediatePropagation(); ev.preventDefault(); if (!PE || (PT && g('tipo').value !== 'Transferência')) return;
      var tp = g('tipo').value, q = num(g('q').value), de = tp === 'Entrada' ? '' : g('de').value, pa = tp === 'Saída' ? '' : g('para').value, m1 = '', m2 = '', m3 = '';
      if (!(q > 0)) m1 = 'A quantidade precisa ser maior que zero.'; else if (de && q > saldo(e, de)) m2 = de + ' tem só ' + qt(Math.max(0, saldo(e, de))) + ' ' + u + ' deste produto.';
      if (tp === 'Transferência' && de === pa) m3 = 'Escolha um destino diferente da origem.';
      er('q', m1); er('de', m2); er('para', m3); var f = m1 ? 'q' : m2 ? 'de' : m3 ? 'para' : ''; if (f) { g(f).focus(); return; }
      grava(l, k, e, tp, q, de, pa, g('obs').value.trim(), u); P.F(); P.acxAviso('Movimentação registrada.'); P.conteudo(); }; }
  /* o mesmo registro do Editar produto (D-146, estMov): o total e cada colaborador que mudou viram uma linha de Movimentações */
  function grava(l, k, e, tp, q, de, pa, obs, u) { var S = X.prodEst = X.prodEst || {}, h = agora(), o = { t: num(e.t), c: e.c.map(function (x) { return [x[0], num(x[1]), x[2]]; }) }, n = { t: o.t, c: o.c.map(function (x) { return x.slice(); }) };
    var mexe = function (nm, d) { if (nm === EMP) return; var x = n.c.filter(function (y) { return y[0] === nm; })[0]; if (!x) n.c.push(x = [nm, 0, h]); x[1] += d; };
    if (tp === 'Entrada') { n.t += q; mexe(pa, q); } else if (tp === 'Saída') { n.t -= q; mexe(de, -q); } else { mexe(de, -q); mexe(pa, q); }
    var m = [], dt = n.t - o.t; if (dt) m.push([h, dt > 0 ? 'Adição no estoque' : 'Remoção do estoque', Math.abs(dt), '']);
    n.c.forEach(function (x) { var a = o.c.filter(function (y) { return y[0] === x[0]; })[0], dd = x[1] - (a ? a[1] : 0); if (dd) { m.push([h, dd > 0 ? 'Adição no estoque' : 'Remoção do estoque', Math.abs(dd), x[0]]); x[2] = h; } });
    var s = S[k] = S[k] || {}; s.est = { t: n.t, c: n.c.filter(function (x) { return x[1] > 0; }), m: e.m.concat(m) };
    var tx = (tp === 'Entrada' ? 'Entrada de ' : tp === 'Saída' ? 'Saída de ' : 'Transferência de ') + qt(q) + ' ' + u + (tp === 'Entrada' ? ' · Para ' + pa : tp === 'Saída' ? ' · De ' + de : ' · De ' + de + ' para ' + pa) + (obs ? ' · ' + obs : ''), qm = 'Você · ' + h.slice(0, 5) + ' ' + h.slice(11);
    (AT[k] = AT[k] || []).unshift([tx, qm]); MV.unshift({ h: h, tp: tp, l: l, q: q, de: de, pa: pa, obs: obs }); m.forEach(function (x) { SIG[k + '|' + x.join('|')] = 1; }); /* para a Movimentação detalhada (seção 5) */
    var a = card(l); if (!a) return; a.ab = a.ab || { curtos: [], secoes: [], ultima: '' }; a.ab.ultima = tx + ' ' + qm;
    /* «Parado» é sem saída em 60 dias (produtos.feature, CAD-4-1): a saída tira; a transferência não é saída */
    if (tp === 'Saída') { a.parado60 = false; if (a.st === 'Parado') { var m0 = admin().filter(function (y) { return y.id === 'produtos05'; })[0] || {}; a.st = 'Ativo'; a.cor = m0.cor; a.icone = m0.icone; } } }
  /* Últimas atividades e Atividades da página do produto */
  function pinta(t) { if (!t || !t.detalhe || t.detalhe.objeto !== 'Produto' || !t.card || !t.card.d) return; var l = daCard(t.card.d), k = l && chave(l), L = l && AT[k];
    /* «Situação e números» e o aviso do topo vêm da página capturada: depois de movimentar (ou salvar o Editar), mostram o total e a categoria da base, como o card */
    if (l && (X.prodEst || {})[k]) { var e = X.prodEd.est(k), un = Q().plInfo(l).un, tq = qt(num(e.t)) + ' ' + (un === 'un' ? 'un.' : un), cd = card(l);
      var sn = [].filter.call(document.querySelectorAll('#conteudo section.det-bl'), function (x) { var h = x.querySelector('h3'); return h && h.textContent.trim() === 'Situação e números'; })[0]; /* o data-cdz-sn (11z) chega depois do desenho: acha pelo título */
      [].forEach.call(sn ? sn.querySelectorAll('.det-cg > div') : [], function (x) { var r = x.querySelector('.det-cr'), v = x.querySelector('.det-cv'), n = r && r.textContent.trim(); if (!v) return; if (n === 'Quantidade' || n === 'Quantidade total') v.textContent = tq; if (n === 'Detalhe' && cd && cd.sub) v.textContent = cd.sub; });
      [].forEach.call(document.querySelectorAll('#conteudo *'), function (x) { if (x.children.length === 0 && /^Quantidade [\d.,]+ \S+$/.test(x.textContent.trim()) && !(sn && sn.contains(x))) x.textContent = 'Quantidade ' + tq; }); }
    if (!L || !L.length) return;
    var u = [].filter.call(document.querySelectorAll('#conteudo section[data-det-bloco="copia"]'), function (x) { var h = x.querySelector('h3'); return h && /^Últimas atividades/.test(h.textContent.trim()); })[0], cs = u && u.querySelector('.det-cs'), ul = document.querySelector('#conteudo [data-det-bloco="atividades"] ul.det-ativ');
    if (cs && !cs.querySelector('[data-d151-at]')) { cs.insertAdjacentHTML('afterbegin', L.map(function (x) { return '<span class="det-cv" data-d151-at="">' + esc(x[0]) + '</span><span class="det-cr">' + esc(x[1]) + '</span>'; }).join('')); while (cs.children.length > 6) cs.removeChild(cs.lastElementChild); }
    if (ul && !ul.querySelector('[data-d151-at]')) ul.insertAdjacentHTML('afterbegin', L.map(function (x) { return '<li data-d151-at=""><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('')); }

  /* ---------- 2. Dar baixa no estoque na OS finalizada (regra «Manual») ---------- */
  var OSI = [['Capacitor 35µF', 2], ['Filtro G4 (caixa)', 1], ['Gás R-410A (cilindro)', 1]], FEITA = {}, TD = 'padding:6px 8px;border-bottom:1px solid var(--borda-linha,#EEECE7)';
  function itensOS(d) { var F = FEITA[d.id] || {}; return OSI.map(function (x) { var l = linhas().filter(function (y) { return nk(y.t) === nk(x[0]); })[0]; if (!l || F[x[0]]) return null;
    var e = X.prodEd.est(chave(l)), un = Q().plInfo(l).un; return { l: l, k: chave(l), e: e, q: x[1], u: un === 'un' ? 'un.' : un, de: d.tec && saldo(e, d.tec) >= x[1] ? d.tec : EMP }; }).filter(Boolean); }
  function baixa(d) { var I = itensOS(d), n = (d.ag && d.ag.num) || String(d.id).replace(/\D/g, ''), tt = osT('Dar baixa no estoque · tarefa ' + n); if (!I.length) return;
    var th = function (x) { return '<th style="text-align:left;font-size:var(--md-sys-typescale-label-small-size);font-weight:700;color:var(--texto-secundario,#60606C);' + TD + '">' + x + '</th>'; };
    P.M({ html: '<section class="v1f-aba" data-ds="Aba de ação" aria-modal="true" aria-label="' + esc(tt) + '" role="dialog" tabindex="-1" data-v1ab="aba" data-v1ab-topo="acao" data-d151="" data-d151-baixa="' + esc(d.id) + '">' +
      '<header class="v1f-cab v1f-cab-ac"><b>' + esc(tt) + '</b><button class="v1f-x" data-x="" aria-label="Fechar">×</button></header><div class="v1f-corpo">' +
      '<div class="v1a-ctx" data-v1a-ctx=""><div class="v1a-ctx-top"><span class="v1a-obj">' + esc(osT('Tarefa')) + '</span><span class="v1a-est">Finalizada</span></div><b>' + esc(osT(d.item || '')) + '</b><span class="sub">' + esc([d.cliente, d.tec].filter(Boolean).join(' · ')) + '</span></div>' +
      '<section class="v1a-sec" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)"><h3>Produtos ainda sem baixa</h3><p class="ds-campo-apoio">' + esc(osT('Baixa manual: marque o que saiu do estoque nesta tarefa.')) + '</p>' +
      '<table style="width:100%;border-collapse:collapse;font-size:var(--md-sys-typescale-body-medium-size)"><thead><tr>' + th('') + th('Item') + th('Qtd.') + th('De onde sai') + '</tr></thead><tbody>' +
      I.map(function (x, i) { return '<tr data-d151-it="' + i + '"><td style="' + TD + '"><input type="checkbox" checked aria-label="' + esc(String(x.l.t)) + '"></td><td style="' + TD + '">' + esc(String(x.l.t)) + '</td><td style="' + TD + '">' + esc(qt(x.q) + ' ' + x.u) + '</td><td style="' + TD + '">' + esc(x.de) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="ds-campo-erro" role="alert" data-d151-bx-er="" hidden></div></section></div>' +
      '<footer class="v1f-rod" data-v1ab-rod=""><button data-volta="">Cancelar</button><button class="pri" data-v1ab-pri="">Dar baixa nos itens marcados</button></footer></section>' });
    var c = document.getElementById('acx-camada'), s = c && c.querySelector('section[data-d151-baixa]'); if (!s) return;
    s._d151 = function (ev) { ev.stopImmediatePropagation(); ev.preventDefault(); var er = s.querySelector('[data-d151-bx-er]'), M = [], m = '';
      [].forEach.call(s.querySelectorAll('tbody tr[data-d151-it]'), function (r) { var x = I[+r.getAttribute('data-d151-it')], ck = r.querySelector('input'); if (ck && ck.checked) M.push(x); });
      if (!M.length) m = 'Marque ao menos um item.'; else M.some(function (x) { if (x.q > saldo(x.e, x.de)) { m = x.de + ' tem só ' + qt(Math.max(0, saldo(x.e, x.de))) + ' ' + x.u + ' de ' + x.l.t + '.'; return true; } return false; });
      if (m) { er.textContent = m; er.hidden = false; return; }
      var F = FEITA[d.id] = FEITA[d.id] || {}; M.forEach(function (x) { var e = X.prodEd.est(x.k); grava(x.l, x.k, e, 'Saída', x.q, x.de, '', osT('Tarefa ' + n), x.u); F[String(x.l.t)] = 1; });
      if (!itensOS(d).length) (X.d151Fim = X.d151Fim || {})[d.id] = 1; P.F(); P.acxAviso('Baixa registrada.'); P.conteudo(); };
    s.addEventListener('change', function () { var er = s.querySelector('[data-d151-bx-er]'); if (er) er.hidden = true; }); }

  /* ---------- 3. o relatório «Estoque por colaborador», da mesma base ---------- */
  function ach(n, f) { if (!Array.isArray(n)) return null; if (typeof n[0] === 'string' && f(n)) return n; for (var i = 0; i < n.length; i++) { var r = Array.isArray(n[i]) ? ach(n[i], f) : null; if (r) return r; } return null; }
  function txt(n) { return typeof n === 'string' ? n : Array.isArray(n) ? n.slice(typeof n[0] === 'string' ? 1 : 0).map(txt).join('') : ''; }
  function refs(n, r) { r = r || []; if (Array.isArray(n)) n.forEach(function (x, i) { if (typeof x === 'string') { if (i) r.push([n, i]); } else refs(x, r); }); return r; }
  function poe(n, vs) { var R = refs(n); vs.forEach(function (v, i) { var x = R[i]; if (x && v != null) x[0][x[1]] = v; }); return n; }
  function ult(n, v) { var R = refs(n), x = R[R.length - 1]; if (x) x[0][x[1]] = v; return n; }
  function kpi(C, lab, v) { var d = ach(C, function (n) { return n.some(function (x) { return Array.isArray(x) && x[0] === 'span' && txt(x).trim() === lab; }); }), b = d && d.filter(function (x) { return Array.isArray(x) && x[0] === 'b'; })[0]; if (b) poe(b, [v]); }
  function rel(t) { var C = t.foto && t.foto.corpo, tb = C && ach(C, function (n) { return n[0] === 'tbody'; }), tf = C && ach(C, function (n) { return n[0] === 'tfoot'; }); if (!tb) return;
    var T = t._d151 = t._d151 || { g: JSON.stringify(tb.filter(function (x) { return Array.isArray(x) && x[1] && !Array.isArray(x[1]); })[0]), i: JSON.stringify(tb.filter(function (x) { return Array.isArray(x) && Array.isArray(x[1]); })[0]) };
    var G = {}, ord = [], pr = {}, tot = 0, rows = []; linhas().forEach(function (l) { var e = X.prodEd.est(chave(l)), c = Q().plInfo(l).cat; e.c.forEach(function (x) { var q = num(x[1]); if (!(q > 0)) return; if (!G[x[0]]) { G[x[0]] = []; ord.push(x[0]); } G[x[0]].push([String(l.t), c, q]); }); });
    ord.sort(function (a, b) { return a.localeCompare(b); }).forEach(function (n) { var s = G[n].reduce(function (m, y) { return m + y[2]; }, 0); tot += s; rows.push(ult(poe(JSON.parse(T.g), [n]), qt(s) + ' un.'));
      G[n].forEach(function (y) { pr[y[0]] = 1; var i = JSON.parse(T.i), R = refs(i); poe(i, [y[0] + ' ', y[1] ? '· ' + y[1] : '', qt(y[2]) + ' un.'].slice(0, R.length)); rows.push(i); }); });
    var hd = tb.filter(function (x, i) { return i === 0 || (x && typeof x === 'object' && !Array.isArray(x)); }); tb.length = 0; [].push.apply(tb, hd.concat(rows));
    if (tf) ult(tf, qt(tot) + ' un.'); kpi(C, 'Colaboradores com estoque', String(ord.length)); kpi(C, 'Unidades com a equipe', qt(tot) + ' un.'); kpi(C, 'Produtos diferentes', String(Object.keys(pr).length)); }

  /* ---------- 4. a lista «Estoques», da mesma base (resposta 2 ao a-definir-D151): o depósito é o estoque da empresa; o veículo e o estoque de colaborador, o do responsável;
     o almoxarifado no cliente fica como está (não há esse estoque na base) ---------- */
  /* 22/12 (sessão condutora, depois do 75f40d808): o «Depósito» somava o saldo da empresa inteiro, com as 3 un. do Filtro HEPA H13 que estão no «Almoxarifado Hospital São Lucas»
     (contadas nas duas linhas). O estoque «No cliente» é o que a captura põe no «Com técnicos» do produto com o nome desse estoque (NC0, lido antes de qualquer mudança);
     ele sai do Depósito e fica na linha dele, e a soma das linhas é o total da base */
  function est(t) { lugDe(t); var L = linhas(), tot = function (nm, nc) { var n = 0, q = 0; L.forEach(function (l) { var a = card(l), x = nc ? ncq(a, nm) : saldo(X.prodEd.est(chave(l)), nm) - (nm === EMP ? ncq(a) : 0); if (x > 0) { n++; q += x; } }); return n + (n === 1 ? ' produto · ' : ' produtos · ') + qt(q) + ' un.'; };
    ((t.ajustes && P.ajDe(t.ajustes)) || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { var v = l.v || {}, nc = v.Tipo === 'No cliente', nm = v.Tipo === 'Depósito' ? EMP : nc ? String(l.t) : v['Responsável']; if (nm && l.d) l.d[0] = tot(nm, nc); }); }); }
  var NCN = {}, NC0 = {}; admin().forEach(function (a) { var s = ((a.ab || {}).secoes || []).filter(function (x) { return x[0] === 'Com técnicos'; })[0], p = s ? String(s[2]).split(' · ') : [], r = [];
    for (var i = 0; i + 1 < p.length; i += 2) r.push([p[i], num(p[i + 1])]); NC0[a.id] = r; });
  function ncl(a, nm) { return ((a && NC0[a.id]) || []).filter(function (x) { return nm ? x[0] === nm : NCN[x[0]]; }); }
  function ncq(a, nm) { return ncl(a, nm).reduce(function (m, x) { return m + x[1]; }, 0); }
  /* ---------- 5. uma base para o card, o agrupamento e a Movimentação detalhada (recado da sessão condutora, 21/12, itens 2 a 4) ---------- */
  var MV = [], SIG = {}, LUG = null, T0 = Math.floor(performance.timeOrigin / 6e4) * 6e4;
  /* o nome de cada estoque na lista Estoques: o depósito é o estoque da empresa; o veículo e o estoque do colaborador, o do responsável (como a resposta 2 ao a-definir-D151) */
  function lugDe(t) { var M = {}; ((t.ajustes && P.ajDe(t.ajustes)) || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { var v = l.v || {}, nm = v.Tipo === 'Depósito' ? EMP : v.Tipo === 'No cliente' ? '' : v['Responsável']; if (v.Tipo === 'No cliente') NCN[String(l.t)] = 1; if (nm && !M[nm]) M[nm] = String(l.t); }); }); return M; }
  function lugares() { var t = P.TELAS['cadastro-estoques']; if (t) return lugDe(t); if (!LUG && P.pj) { LUG = {}; P.pj.carrega('telas/cadastro-estoques.json').then(function (j) { LUG = lugDe(j); P.conteudo(); }, function () {}); } return LUG || {}; }
  function lug(nm) { return lugares()[nm] || nm; }
  /* item 2: o «Com técnicos» do card aberto sai da base para todo produto com estoque salvo (Movimentar, Editar, Configurações › Produtos) */
  function sync() { var S = X.prodEst || {}; linhas().forEach(function (l) { var k = chave(l), a; if (!S[k] || !(a = card(l)) || !a.ab) return; var e = X.prodEd.est(k), un = Q().plInfo(l).un, u = un === 'un' ? 'un.' : un;
      var pl = [[EMP, saldo(e, EMP) - ncq(a)]].concat(ncl(a), e.c.map(function (x) { return [x[0], num(x[1])]; })).filter(function (x) { return x[1] > 0; }).map(function (x) { return lug(x[0]) + ' · ' + qt(x[1]) + ' ' + u; }), ps = pl.join(' · ') || 'Sem estoque';
      (a.ab.secoes || []).forEach(function (x) { if (x[0] === 'Com técnicos') x[2] = ps; });
      /* a gaveta do card aberto é a da captura (dados.json › aberto.itens, 13-aberto.js): o bloco «Com técnicos» dela segue a mesma base */
      var g = ((P.D() || {}).aberto || {}).itens; g = g && g['Produto|' + a.titulo]; if (g) (g.esq || []).concat(g.dir || []).forEach(function (b) { if (b.b === 'Com técnicos') b.it = [pl.length ? { cx: pl.map(function (t) { return { t: t }; }) } : { p: ps }]; }); }); }
  /* item 4: «Agrupar por Categoria» de Administração › Produtos leva o card ao grupo da categoria dele na base; a ordem medida na v142 (01b, agrAplica) só sabe a de partida */
  /* a categoria sem grupo (nova, sem produto antes, renomeada) ganha um: o mesmo cabeçalho (window.plGrupo), na ordem alfabética dos outros, antes do «Sem categoria»;
     o grupo que fica sem card some, como na lista com Filtros (01b › agrAplica). Recolher fica aqui (FE, pelo nome da categoria): a fila da v142 não sabe que o card mudou de grupo */
  var FE = {}; window.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mt-agrg] button[aria-expanded]'), sel = document.querySelector('[data-mt-agrsel]');
    if (!b || !E.tela || E.tela.id !== 'produtos' || !sel || sel.value !== 'Categoria') return; e.stopImmediatePropagation(); var n = b.querySelector('.pl-gn'); n = n && n.textContent.trim(); FE[n] = !FE[n]; P.conteudo(); }, true);
  function grupos(t) { var m = t && t.id === 'produtos' && document.querySelector('#conteudo .mt-lista'), sel = document.querySelector('[data-mt-agrsel]'); if (!m || !sel || sel.value !== 'Categoria' || !P.pj) return;
    var G = {}, I = P.pj.itens(t), un = t.uni || ['item', 'itens'], topo = function (x) { while (x && x.parentElement !== m) x = x.parentElement; return x; }, dono = function (x) { while (x && !x.matches('[data-mt-agrg]')) x = x.previousElementSibling; return x; };
    [].forEach.call(m.querySelectorAll('[data-mt-agrg]'), function (g) { var n = g.querySelector('.pl-gn'); if (n) G[n.textContent.trim()] = topo(g); });
    var novo = function (cat) { var d = document.createElement('div'), ps = Object.keys(G).filter(function (n) { return !G[n].hasAttribute('data-mt-agrg-sem') && n.localeCompare(cat, 'pt') > 0; }).sort(function (x, y) { return x.localeCompare(y, 'pt'); })[0], sem = Object.keys(G).filter(function (n) { return G[n].hasAttribute('data-mt-agrg-sem'); })[0];
      d.className = 'fin-grupo mt-agrg'; d.setAttribute('data-mt-agrg', 'cat:' + cat); d.innerHTML = window.plGrupo('', esc(cat), 0, 1); var at = G[ps || sem];
      if (at) m.insertBefore(d, at); else { var c = m.querySelectorAll('[data-mt-card]'), u = topo(c[c.length - 1]); if (u) u.after(d); else m.appendChild(d); } return (G[cat] = d); };
    [].forEach.call(m.querySelectorAll('[data-mt-card]'), function (w) { var c = (I.filter(function (x) { return x.chave === w.getAttribute('data-mt-card'); })[0] || {}).d, l = daCard(c), cat = l && Q().plInfo(l).cat, at = topo(w), g;
      if (!cat || !at) return; g = G[cat] || novo(cat); if (dono(at) === g) return; var fim = g; while (fim.nextElementSibling && !fim.nextElementSibling.matches('[data-mt-agrg]')) fim = fim.nextElementSibling; fim.after(at); });
    Object.keys(G).forEach(function (n) { var g = G[n], c = 0, x = g.nextElementSibling, fe = !!FE[n]; while (x && !x.matches('[data-mt-agrg]')) { if (x.matches('[data-mt-card]') || x.querySelector('[data-mt-card]')) { c++; x.hidden = fe; x.style.display = fe ? 'none' : ''; } x = x.nextElementSibling; }
      g.innerHTML = window.plGrupo('title="' + esc(n + ' · ' + c + ' ' + (c === 1 ? un[0] : un[1])) + '"', esc(n), c, !fe); g.hidden = !c; }); }
  /* item 3: a Movimentação detalhada põe em cima o que se movimentou nesta sessão (Movimentar, baixa na OS e Editar produto), e a categoria de cada linha vem da base */
  function rs(n) { return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.'); }
  function dt(h) { var m = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/.exec(h || ''); return m ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5]).getTime() : 0; }
  function vale(l, q) { var c = num(custo(l)); return c > 0 ? rs(c * q) : 'Sem valor'; }
  function relMov(t) { var C = t.foto && t.foto.corpo, tb = C && ach(C, function (n) { return n[0] === 'tbody'; }), tf = C && ach(C, function (n) { return n[0] === 'tfoot'; }); if (!tb) return;
    var O = t._d1m = t._d1m || JSON.stringify(tb.slice(1)), rows = JSON.parse(O), mol = JSON.stringify(rows.filter(function (r) { return refs(r).length === 9; })[0]), novas = [];
    var hj = String((P.D() || {}).HOJE || '2026-10-09'), dd = hj.slice(8, 10) + '/' + hj.slice(5, 7); /* o dia de hoje do protótipo (o «Hoje» do período, 01-nucleo › perHoje): a linha da sessão cai no período aberto */
    var lin = function (h, tp, l, q, de, pa, v) { var r = JSON.parse(mol); poe(r, [dd + ' ' + h.slice(11, 16), tp, String(l.t), Q().plInfo(l).cat || '—', qt(q), de || '—', pa || '—', 'Você', v]); return r; };
    MV.forEach(function (x) { var o = x.obs || ''; novas.push([x.h, lin(x.h, x.tp, x.l, x.q, x.tp === 'Entrada' ? o : lug(x.de), x.tp === 'Saída' ? o : lug(x.pa), x.tp === 'Transferência' ? 'Sem valor' : vale(x.l, x.q))]); });
    linhas().forEach(function (l) { var k = chave(l); if (!(X.prodEst || {})[k]) return; X.prodEd.est(k).m.forEach(function (m) { if (dt(m[0]) < T0 || SIG[k + '|' + m.join('|')]) return; var ad = m[1] === 'Adição no estoque', q = num(m[2]), E0 = lug(EMP);
      novas.push([m[0], m[3] ? lin(m[0], ad ? 'Atribuição ao colaborador' : 'Remoção do colaborador', l, q, ad ? E0 : lug(m[3]), ad ? lug(m[3]) : E0, 'Sem valor') : lin(m[0], ad ? 'Ajuste positivo' : 'Ajuste negativo', l, q, ad ? 'Editar produto' : E0, ad ? E0 : 'Editar produto', 'Sem valor')]); }); });
    novas.sort(function (a, b) { return dt(b[0]) - dt(a[0]); });
    rows.forEach(function (r) { var b = ach(r, function (n) { return n[0] === 'b'; }), nm = b && nk(txt(b)), l = nm && linhas().filter(function (y) { return nk(y.t) === nm || (y._t0 != null && nk(y._t0) === nm); })[0], c = r[4];
      if (l && Array.isArray(c) && typeof c[c.length - 1] === 'string') c[c.length - 1] = Q().plInfo(l).cat || c[c.length - 1]; });
    rows = novas.map(function (x) { return x[1]; }).concat(rows); tb.length = 1; [].push.apply(tb, rows);
    var tq = 0, en = 0, sa = 0, tv = 0; rows.forEach(function (r) { var c = r.slice(1).map(txt), q = num(c[4]) || 0, v = num(c[8]); tq += q; if (/^(Entrada|Ajuste positivo)$/.test(c[1])) en += q; if (/^(Saída|Ajuste negativo)$/.test(c[1])) sa += q; if (v > 0) tv += v; });
    var R2 = tf ? refs(tf) : []; if (R2.length >= 3) { R2[R2.length - 2][0][R2[R2.length - 2][1]] = qt(tq); ult(tf, rs(tv)); }
    kpi(C, 'Movimentações', String(rows.length)); kpi(C, 'Entradas', qt(en) + ' un.'); kpi(C, 'Saídas e ajustes negativos', qt(sa) + ' un.'); kpi(C, 'Valor movimentado', rs(tv)); }
  function liga() { if (X.pjPinta && !X.pjPinta._d151) { var p0 = X.pjPinta; X.pjPinta = function (t) { var r = p0.apply(this, arguments); try { pinta(t); grupos(t); } catch (e) { /* só desenho */ } return r; }; X.pjPinta._d151 = 1; } }
  /* item e: a categoria renomeada chega aos produtos. A linha guarda em _c0 o nome com que foi vista primeiro (a tela de categorias chama rel ao abrir); cr(c) dá o nome de agora, cr(c, 1) diz se c é categoria */
  function cats() { var t = P.TELAS['cadastro-categorias-de-produtos'], d = t && t.ajustes && P.ajDe(t.ajustes), L = (d && d[0] && d[0].linhas) || []; L.forEach(function (l) { if (l._c0 == null) l._c0 = String(l.t); }); return L; }
  function cr(c, eh) { var L = cats(), x = L.filter(function (l) { return !l._exc && l._c0 === String(c) && String(l.t) !== l._c0; })[0]; return eh ? !!x || L.some(function (l) { return String(l.t) === String(c); }) : x ? String(x.t) : c; }
  P.cr = cr; X.d151 = { acx: function (r) { var s = r.querySelector('section[aria-label^="Movimentar "]'); liga(); if (s) mov(r, s); }, rel: function (t) { liga(); if (t.id === 'cadastro-categorias-de-produtos') cats(); else if (t.id === 'cadastro-estoques') est(t); else if (t.id === 'relatorio-mov-estoque') relMov(t); else if (/^relatorio/.test(t.id)) rel(t); else sync(t); },
    baixa: function (d) { var f = document.getElementById('mt-flut'); if (f) { if (f._volta) f._volta.setAttribute('aria-expanded', 'false'); f.remove(); } liga(); baixa(d); }, cr: cr, at: AT };
  /* o botão principal das duas janelas (Movimentar e Dar baixa no estoque): pelo window, antes do clique do motor que fecha a aba (05-acoes-fluxo, no document) */
  window.addEventListener('click', function (ev) { var g = ev.composedPath ? ev.composedPath()[0] : ev.target, b = g && g.closest && g.closest('.v1f-rod [data-v1ab-pri], .v1f-rod .pri'), s = b && b.closest('section[data-d151]'); if (s && s._d151 && ACX.aberta) s._d151(ev); }, true);
  liga();
})();
