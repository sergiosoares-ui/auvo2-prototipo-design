/* sob-demanda/produto-editar.js · o «Editar» do produto (Configurações › Produtos) com os campos da produção que faltavam. D-146, parte 2 (PM do Financeiro,
   20/12/2026, pedido do PO; conferência por delegação, D-113). Carregado só quando a janela abre, pelo 10q-produto-fiscal.js (MOTOR_EXT.prodEdApi).
   Regra: regras/produtos.feature, «Campos do produto e o que é obrigatório» (@D-146). Produção (Auvo_Suite origin/master 3880a5fbad):
   Areas/Sistema/Views/GerenciarProdutos/Produto.cshtml (PRD) e Scripts/Pages/gerenciar-produtos/templateEspecificacoesProduto.js.
   - Imagem do produto (PRD:145-159, dropify): JPG, JPEG ou PNG, de 200 a 2000 px de largura e de altura, até 5 MB; trocar e remover; a miniatura vai à lista.
   - Unidade: até 5 caracteres, livre; os 5 botões (un, kg, m, l, cx) ficam como atalho.
   - Equipamento associado (PRD:364-371): busca por identificador ou nome, só da lista.
   - Especificações (PRD:376-412): nome e valor, cada uma com remover; «Adicionar especificação» e «Usar template» (modelos de especificação, com «Criar modelo»).
   D-146, parte 3 (aba «Preço e estoque»; PRD:194-330 os cartões, :440-500 o estoque dos colaboradores e as movimentações; produto.js:720-860):
   - Estoque total (editável só com a permissão de movimentar o estoque da empresa), Estoque empresa (só leitura: o total menos o que está com os colaboradores) e Com colaboradores;
   - Estoque dos colaboradores: «+ Nova atribuição» com um ou mais colaboradores (entram com 1 unidade, como a produção), Unidades com − e +, Valor total e Última movimentação;
     sem a permissão, só leitura (AT-9138: o perfil Financeiro sem «movimentar estoque» só lê);
   - Movimentações: Data · Evento · Quantidade · Valor total · Colaborador; o «Salvar» grava uma por mudança (Adição no estoque ou Remoção do estoque);
   - quem não vê valores vê «--» nos preços, na margem e nos totais.
   SÓ DO PROTÓTIPO: «?valores=nao» faz o papel do perfil sem «Ver valores» (como o 14c) e «?estoque=nao» o do perfil sem «movimentar estoque».
   O que muda fica num rascunho e só vale no «Salvar»; «Cancelar» e o fechar descartam. Os campos ficam no padrão da janela capturada (data-dc-tpl). */
/* a API do Editar (era do motor 10q; D-146 parte 4, pelo teto de peso): monta-se do que o motor expõe em MOTOR_EXT.plApi (10r-produto-lista.js) */
(function () { var P = window.MOTOR_EXT.plApi, TELAS = P.TELAS, E = P.E, esc = P.esc; P.cr = P.cr || function (c, eh) { return !eh && c; };
  /* D-146 (20/12): no Editar produto, o campo Categoria (a busca capturada da v142) não tinha opção nenhuma. Na produção é a lista das categorias
     da conta (select2 do ProdutoCategoria). Aqui ele lista as de Configurações › Categorias de produtos, com a lista de busca do DS (12a), só da lista */
  var PFI_CAT0 = window.MOTOR_EXT.prodCat0 = window.MOTOR_EXT.prodCat0 || ['Cobre', 'Consumíveis', 'Elétrica', 'Filtros', 'Gases', 'Peças', 'Serviços de climatização'];
  function pfiCats() { var t = TELAS['cadastro-categorias-de-produtos'], d = t && t.ajustes && t.ajustes.dados, L = d && d[0] && d[0].linhas; return L && L.length ? L.map(function (l) { return l.t; }) : PFI_CAT0; }
  function pfiCat(sr, i0) { var i = i0 || (sr && sr.querySelector('input[aria-label="Categoria"][data-r137p-cb="categoria"]:not([data-pf-cat])')); if (!i || i.hasAttribute('data-pf-cat')) return; var id = 'pf-cat-dl', dl = sr.getElementById ? sr.getElementById(id) : null;
    if (!dl) { i.insertAdjacentHTML('afterend', '<datalist id="' + id + '"></datalist>'); dl = sr.getElementById(id); }
    dl.innerHTML = pfiCats().map(function (c) { return '<option value="' + esc(c) + '"></option>'; }).join('');
    i.setAttribute('data-pf-cat', ''); i.setAttribute('list', id); i.setAttribute('data-so-lista', ''); i.setAttribute('role', 'combobox'); i.setAttribute('aria-autocomplete', 'list'); i.setAttribute('aria-expanded', 'false'); i.setAttribute('autocomplete', 'off'); }
  /* a janela redesenha o campo depois de aberta (o input é outro): prepara de novo no toque e no foco, antes da lista do DS (12a) */
  function pfiCatEv(e) { var g = e.composedPath ? e.composedPath()[0] : e.target; if (!g || !g.matches || !g.matches('input[aria-label="Categoria"][data-r137p-cb="categoria"]') || !E.tela || E.tela.id !== 'cadastro-produtos') return; var r = g.getRootNode(); if (r && r !== document) pfiCat(r, g); }
  window.addEventListener('pointerdown', pfiCatEv, true); window.addEventListener('focusin', pfiCatEv, true);
  window.MOTOR_EXT.prodCat = function (sr, de0) { if (de0) { var i = sr.querySelector('[data-pf-cat]'); if (i) i.removeAttribute('data-pf-cat'); } pfiCat(sr); if (!sr.__pfCat) { sr.__pfCat = 1; sr.addEventListener('focusin', pfiCatEv, true); } };
  var PFI_TPL0 = window.MOTOR_EXT.prodTpl0 = window.MOTOR_EXT.prodTpl0 || [{ n: 'Split padrão', i: ['Capacidade', 'Gás', 'Tensão'] }, { n: 'Chiller', i: ['Capacidade (TR)', 'Compressores', 'Fluido'] }];
  window.MOTOR_EXT.prodEdApi = { esc: P.esc, ic: P.ic, D: P.D, aviso: function (t) { P.acxAviso(t); }, sujo: function () { if (P.ACX.aberta) P.ACX.aberta.sujo = true; },
    equipamentos: function () { var D = P.D(); return ((D && D.tabelas && D.tabelas.equipamentos) || []).map(function (e) { return e.nome; }); },
    modelos: function () { var t = TELAS['cadastro-modelos-de-especificacao'], d = t && t.ajustes && t.ajustes.dados, L = d && d[0] && d[0].linhas; return L && L.length ? L.map(function (l) { return { n: l.t, i: String((l.v && l.v['Itens do modelo']) || '').split(' · ').filter(Boolean) }; }) : PFI_TPL0.map(function (x) { return { n: x.n, i: x.i.slice() }; }); },
    depois: function () { setTimeout(function () { if (window.MOTOR_EXT.prodLista) window.MOTOR_EXT.prodLista.mini(); }, 0); }, cats: pfiCats,
    /* «+ Incluir categoria»: a categoria nova entra em Configurações › Categorias de produtos, como a criada lá (descrição obrigatória e única, CAD-4-14) */
    novaCat: function (nm) { var t = TELAS['cadastro-categorias-de-produtos'], d = t && t.ajustes && t.ajustes.dados, L = d && d[0] && d[0].linhas, l = { t: nm, s: '0 produtos', d: ['Categoria de produto'], acao: ['Editar'], mais: true, v: { 'Nome': nm, 'Modelo de especificação': '' } };
      if (L) L.push(l); else PFI_CAT0.push(nm); },
    novoMod: function (nm, it) { var t = TELAS['cadastro-modelos-de-especificacao'], d = t && t.ajustes && t.ajustes.dados, L = d && d[0] && d[0].linhas, j = it.join(' · ');
      if (L) L.push({ t: nm, s: j, d: ['Modelo de especificação'], acao: ['Editar'], mais: true, v: { 'Nome': nm, 'Itens do modelo': j } }); else PFI_TPL0.push({ n: nm, i: it.slice() }); } };
})();
(function () {
  var A = window.MOTOR_EXT.prodEdApi, esc = A.esc, ST = window.MOTOR_EXT.prodEst = window.MOTOR_EXT.prodEst || {}, UNS = ['un', 'kg', 'm', 'l', 'cx'];
  var EXT = /\.(jpe?g|png)$/i, MAXB = 5 * 1024 * 1024, MIN = 200, MAX = 2000;
  var TPL = window.MOTOR_EXT.prodTpl = window.MOTOR_EXT.prodTpl || null;
  function tpls() { if (!TPL) TPL = window.MOTOR_EXT.prodTpl = A.modelos(); return TPL; }
  function lb(t) { return '<span data-dc-tpl="4160" data-pe-x=""><span class="sc-interp">' + esc(t) + '</span></span>'; }
  function ap(t, x) { return '<span data-dc-tpl="4202" data-pe-x=""' + (x || '') + '><span class="sc-interp">' + esc(t) + '</span></span>'; }
  function bt(t, x) { return '<button data-dc-tpl="4196" data-pe-x="" type="button"' + (x || '') + '><span class="sc-interp">' + esc(t) + '</span></button>'; }
  /* o estoque de partida: o relatório «Estoque por colaborador» (telas/relatorio-estoque-colab.json) e os técnicos das equipes */
  var SEED = { 'Compressor 18k': { t: 2, c: [['Paulo Antunes', 1, '16/12/2026 14:25']], m: [['12/12/2026 09:10', 'Adição no estoque', 1, ''], ['16/12/2026 14:25', 'Adição no estoque', 1, 'Paulo Antunes']] },
    'Gás R-410A (cilindro)': { t: 1, c: [], m: [['11/12/2026 15:30', 'Adição no estoque', 1, '']] },
    'Termostato digital': { t: 11, c: [], m: [['02/12/2026 09:00', 'Adição no estoque', 11, '']] },
    'Válvula de serviço 3/8"': { t: 6, c: [], m: [['02/12/2026 09:05', 'Adição no estoque', 6, '']] },
    'Capacitor 35µF': { t: 14, c: [['Carlos Mendes', 2, '15/12/2026 08:40'], ['Paulo Antunes', 2, '15/12/2026 08:42']], m: [['10/12/2026 16:05', 'Adição no estoque', 10, ''], ['15/12/2026 08:40', 'Adição no estoque', 2, 'Carlos Mendes'], ['15/12/2026 08:42', 'Adição no estoque', 2, 'Paulo Antunes']] },
    'Filtro G4 (caixa)': { t: 22, c: [['Ana Silveira', 4, '14/12/2026 10:15'], ['Bruno Rocha', 6, '14/12/2026 10:20']], m: [['08/12/2026 17:40', 'Adição no estoque', 12, ''], ['14/12/2026 10:15', 'Adição no estoque', 4, 'Ana Silveira'], ['14/12/2026 10:20', 'Adição no estoque', 6, 'Bruno Rocha']] },
    'Tubo de cobre 1/4" (m)': { t: 40, c: [['Lucas Machado', 8, '08/12/2026 09:12']], m: [['04/12/2026 14:00', 'Adição no estoque', 32, ''], ['08/12/2026 09:12', 'Adição no estoque', 8, 'Lucas Machado']] },
    'Contator 25A': { t: 9, c: [], m: [['05/12/2026 15:45', 'Adição no estoque', 9, '']] },
    'Fita isolante (rolo)': { t: 26, c: [['Paulo Antunes', 3, '13/12/2026 08:45'], ['Rafael Souza', 3, '13/12/2026 08:50']], m: [['06/12/2026 11:00', 'Adição no estoque', 20, ''], ['13/12/2026 08:45', 'Adição no estoque', 3, 'Paulo Antunes'], ['13/12/2026 08:50', 'Adição no estoque', 3, 'Rafael Souza']] },
    'Dreno flexível (m)': { t: 35, c: [['Ana Silveira', 5, '17/12/2026 11:20']], m: [['09/12/2026 10:00', 'Adição no estoque', 30, ''], ['17/12/2026 11:20', 'Adição no estoque', 5, 'Ana Silveira']] },
    'Filtro HEPA H13': { t: 5, c: [['Carlos Mendes', 2, '15/12/2026 08:35']], m: [['03/12/2026 09:30', 'Adição no estoque', 3, ''], ['15/12/2026 08:35', 'Adição no estoque', 2, 'Carlos Mendes']] } };
  function novo(n) { var s = ST[n] || {}, e = s.est || SEED[n] || { t: 0, c: [], m: [] }, I = (n && window.MOTOR_EXT.prodInfo && window.MOTOR_EXT.prodInfo(n)) || {}; /* I: o de partida da lista (10r, D-146 parte 4) */
    return { img: s.img || '', un: s.un || I.un || '', eq: s.eq != null ? s.eq : I.eq || '', cat: s.cat != null ? window.MOTOR_EXT.plApi.cr(s.cat) : I.cat == null ? null : I.cat, esp: (s.esp || I.esp || []).map(function (x) { return [x[0], x[1]]; }),
      est: { t: e.t, c: e.c.map(function (x) { return x.slice(); }), m: e.m.map(function (x) { return x.slice(); }) }, est0: { t: e.t, c: e.c.map(function (x) { return x.slice(); }) } }; }
  var VV = !/[?&]valores=nao\b/.test(location.search), PE = !/[?&]estoque=nao\b/.test(location.search);
  function num(v) { v = String(v == null ? '' : v).replace(/[^\d,.-]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function qt(n) { return (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }
  function brl(n) { return VV ? n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '--'; }
  function agora() { var d = new Date(), z = function (x) { return (x < 10 ? '0' : '') + x; }; return z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function colabs() { var D0 = A.D && A.D(), L = []; ((D0 && D0.equipesTecnicos && D0.equipesTecnicos.equipes) || []).forEach(function (q) { (q.tecnicos || []).forEach(function (t) { if (L.indexOf(t) < 0) L.push(t); }); }); return L.sort(function (a, b) { return a.localeCompare(b); }); }
  /* --- aba «Preço e estoque» --- */
  function estP(sr) { return sr.querySelector('[data-cadsec="Preço e estoque"]'); }
  function campoDe(p, r) { var c = [].filter.call(p.querySelectorAll('.cr-c'), function (x) { var l = x.querySelector('label'); return l && l.textContent.replace(/\s*\*$/, '').trim() === r; })[0]; return c && c.querySelector('input'); }
  function vu(sr) { var p = estP(sr), i = p && campoDe(p, 'Preço de venda'); return i && !i.hasAttribute('data-pe-vv') ? num(i.value) : 0; }
  function cmT(e) { return e.c.reduce(function (a, x) { return a + num(x[1]); }, 0); }
  function estHtml(sr) { var R = sr._pe, e = R.est, v = vu(sr), cm = cmT(e), ro = PE ? '' : ' readonly aria-readonly="true"';
    var cel = function (id, r, val, x, aj) { return '<div class="cr-c"><label for="' + id + '">' + esc(r) + '</label><input type="text" id="' + id + '" inputmode="decimal" value="' + esc(val) + '"' + x + '>' + (aj ? '<p class="ds-campo-apoio">' + esc(aj) + '</p>' : '') + '</div>'; };
    var leit = function (id, r, val, x, aj) { return '<div class="cr-c"><label id="' + id + '-r">' + esc(r) + '</label><p class="cr-leitura" role="status" aria-labelledby="' + id + '-r"' + x + '>' + esc(val) + '</p>' + (aj ? '<p class="ds-campo-apoio"' + (id === 'pe-est-e' ? ' data-pe-est-e-aj=""' : '') + '>' + esc(aj) + '</p>' : '') + '</div>'; };
    var lin = e.c.map(function (x, i) { var q = num(x[1]);
      return '<tr data-pe-col="' + i + '"><th scope="row">' + esc(x[0]) + '</th><td>' + (PE ? '<span style="display:inline-flex;align-items:center;gap:var(--md-sys-space-4)"><button type="button" class="cr-b2" data-pe-menos="' + i + '" aria-label="' + esc('Tirar uma unidade de ' + x[0]) + '">−</button>' +
        '<span class="cr-c" style="display:inline-flex;width:72px"><input type="text" inputmode="decimal" data-pe-q="' + i + '" aria-label="' + esc('Unidades com ' + x[0]) + '" value="' + esc(qt(q)) + '" style="text-align:center"></span>' +
        '<button type="button" class="cr-b2" data-pe-mais="' + i + '" aria-label="' + esc('Pôr uma unidade com ' + x[0]) + '">+</button></span>' : '<span data-pe-q-ro="' + i + '">' + esc(qt(q)) + '</span>') + '</td>' +
        '<td data-pe-vt="' + i + '">' + esc(brl(q * v)) + '</td><td>' + esc(x[2] || '—') + '</td></tr>'; }).join('');
    var mov = e.m.slice().reverse().map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(qt(num(x[2]))) + '</td><td>' + esc(brl(num(x[2]) * v)) + '</td><td>' + esc(x[3] || '--') + '</td></tr>'; }).join('');
    return '<div data-pe-est="">' +
      '<section class="cr-sec"><h3>Estoque</h3><div data-pe-est-cart="" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--md-sys-space-12);align-items:start">' +
      (PE ? cel('pe-est-t', 'Estoque total', qt(e.t), ' data-pe-est-t=""', 'O estoque da empresa mais o que está com os colaboradores.') : leit('pe-est-t', 'Estoque total', qt(e.t), ' data-pe-est-t=""', 'Só quem pode movimentar o estoque da empresa altera.')) +
      leit('pe-est-e', 'Estoque empresa', qt(e.t - cm), ' data-pe-est-e=""', 'O total menos o que está com os colaboradores.') +
      leit('pe-est-c', 'Com colaboradores', qt(cm), ' data-pe-est-c=""', 'A soma do estoque dos colaboradores.') + '</div>' +
      '<p class="ds-campo-erro" data-pe-est-erro="" role="alert" hidden></p></section>' +
      '<section class="cr-sec" data-pe-col-sec=""><h3>Estoque dos colaboradores</h3>' + (PE ? '<div><button type="button" class="cr-b2" data-pe-atr="" aria-expanded="false">+ Nova atribuição</button></div><div data-pe-atr-lugar=""></div>' : '') +
      (e.c.length ? '<table class="ds-anx" aria-label="Estoque dos colaboradores"><thead><tr><th scope="col">Colaborador</th><th scope="col">Unidades</th><th scope="col">Valor total</th><th scope="col">Última movimentação</th></tr></thead><tbody>' + lin + '</tbody></table>'
        : '<p class="ds-campo-apoio" data-pe-col-nada="">Nenhum colaborador com este produto.' + (PE ? ' Use «+ Nova atribuição».' : '') + '</p>') + '</section>' +
      '<section class="cr-sec"><h3>Movimentações</h3>' + (e.m.length ? '<table class="ds-anx" aria-label="Movimentações" data-pe-mov=""><thead><tr><th scope="col">Data</th><th scope="col">Evento</th><th scope="col">Quantidade</th><th scope="col">Valor total</th><th scope="col">Colaborador</th></tr></thead><tbody>' + mov + '</tbody></table>'
        : '<p class="ds-campo-apoio">Nenhuma movimentação ainda.</p>') + '<p class="ds-campo-apoio">As mudanças no estoque entram aqui ao salvar.</p></section></div>'; }
  function atrHtml(sr) { var ja = sr._pe.est.c.map(function (x) { return x[0]; }), L = colabs().filter(function (n) { return ja.indexOf(n) < 0; });
    return '<div data-pe-atr-f="" role="group" aria-label="Nova atribuição" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium)">' +
      '<fieldset class="ds-grupo"><legend>Selecione os colaboradores</legend>' + (L.length ? L.map(function (n) { return '<label class="cr-chk"><input type="checkbox" data-pe-atr-c="' + esc(n) + '"><span>' + esc(n) + '</span></label>'; }).join('') : '<p class="ds-campo-apoio">Todos os colaboradores já estão na lista.</p>') + '</fieldset>' +
      '<p class="ds-campo-apoio" data-pe-atr-erro="" role="status"></p><div style="display:flex;gap:var(--md-sys-space-8)"><button type="button" class="cr-b2" data-pe-atr-ok="">Atribuir</button><button type="button" class="cr-b2" data-pe-atr-nao="">Cancelar atribuição</button></div></div>'; }
  function estPinta(sr) { var p = estP(sr); if (!p) return; var o = p.querySelector('[data-pe-est]'), f = p.querySelector('[data-pe-atr-f]'); if (o) o.outerHTML = estHtml(sr); else p.insertAdjacentHTML('beforeend', estHtml(sr)); if (f) { var a = p.querySelector('[data-pe-atr]'), l = p.querySelector('[data-pe-atr-lugar]'); if (a && l) { l.appendChild(f); a.setAttribute('aria-expanded', 'true'); } } estConta(sr); }
  function estConta(sr) { var p = estP(sr), e = sr._pe.est, v = vu(sr), cm = cmT(e); if (!p) return; var x = p.querySelector('[data-pe-est-e]'), c = p.querySelector('[data-pe-est-c]'); var neg = e.t - cm < 0, xa = p.querySelector('[data-pe-est-e-aj]'); if (x) { x.textContent = qt(e.t - cm); x.style.color = neg ? 'var(--risco-texto)' : ''; } if (xa) { xa.textContent = neg ? 'Os colaboradores têm mais do que o estoque total.' : 'O total menos o que está com os colaboradores.'; xa.style.color = neg ? 'var(--risco-texto)' : ''; } if (c) c.textContent = qt(cm);
    var er = p.querySelector('[data-pe-est-erro]'); if (er && !neg) { er.hidden = true; er.textContent = ''; }
    e.c.forEach(function (k, i) { var t = p.querySelector('[data-pe-vt="' + i + '"]'); if (t) t.textContent = brl(num(k[1]) * v); }); }
  function estMonta(sr) { var p = estP(sr); if (!p) return; if (p.querySelector('[data-pe-est]')) { if (!sr._peE) { sr._peE = 1; estPinta(sr); estConta(sr); } return; } sr._peE = 1;
    if (!VV) ['Preço de custo', 'Preço de venda', 'Margem'].forEach(function (r) { var i = campoDe(p, r); if (i) { i.setAttribute('data-pe-vv', ''); i.value = '--'; i.readOnly = true; i.setAttribute('aria-readonly', 'true'); i.removeAttribute('placeholder'); } });
    var c0 = cad(sr._pe.nome); (VV ? [['Preço de venda', /^R\$/], ['Estoque mínimo', /un\.$/]] : [['Estoque mínimo', /un\.$/]]).forEach(function (r) { var i = campoDe(p, r[0]), v = c0 && c0[r[0]]; if (i && !i.value && v && r[1].test(v)) i.value = r[0] === 'Estoque mínimo' ? v.replace(/\s*un\.$/, '') : v; });
    p.insertAdjacentHTML('beforeend', estHtml(sr)); }
  /* o preço de venda e o estoque mínimo que o card do produto já mostra (dados.json › admin.produtos › ab.curtos) */
  function cad(n) { var k = function (x) { return String(x || '').toLowerCase().replace(/[\s\u00b5\u03bc]/g, ''); }, L = ((A.D() || {}).admin || {}).produtos || [], o = L.filter(function (x) { return k(x.titulo) === k(n); })[0], r = {};
    ((o && o.ab && o.ab.curtos) || []).forEach(function (c) { r[c[1]] = c[0]; }); return o ? r : null; }
  function estMov(R) { var e = R.est, o = R.est0, m = [], h = agora(), d = num(e.t) - num(o.t);
    if (d) m.push([h, d > 0 ? 'Adição no estoque' : 'Remoção do estoque', Math.abs(d), '']);
    e.c.forEach(function (x) { var a = o.c.filter(function (y) { return y[0] === x[0]; })[0], dd = num(x[1]) - (a ? num(a[1]) : 0); if (dd) { m.push([h, dd > 0 ? 'Adição no estoque' : 'Remoção do estoque', Math.abs(dd), x[0]]); x[2] = h; } });
    return m; }

  /* --- imagem --- */
  function imgHtml(R) { var tem = !!R.img;
    return '<div data-pe-img="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4)">' + lb('Imagem do produto') +
      '<div style="display:flex;gap:var(--md-sys-space-12);align-items:center">' +
      '<div data-pe-img-ver="" style="width:96px;height:96px;flex:0 0 auto;border-radius:var(--md-sys-shape-corner-medium);border:1px solid var(--borda-linha);background:var(--fundo-sutil);display:flex;align-items:center;justify-content:center;overflow:hidden">' +
      (tem ? '<img alt="' + esc('Imagem de ' + R.nome) + '" src="' + R.img + '" style="width:100%;height:100%;object-fit:cover">' : '<span style="color:var(--texto-secundario);font-size:var(--md-sys-typescale-body-small-size)">Sem imagem</span>') + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);min-width:0;flex:1">' +
      (tem ? '<div style="display:flex;gap:var(--md-sys-space-8);flex-wrap:wrap">' + bt('Trocar imagem', ' data-pe-img-esc=""') + bt('Remover imagem', ' data-pe-img-tira=""') + '</div>'
        : '<div data-pe-img-esc="" data-pe-img-solta="" role="button" tabindex="0" aria-label="Enviar imagem do produto: arraste ou clique" style="cursor:pointer;border:1px dashed var(--borda-forte);border-radius:var(--md-sys-shape-corner-medium);padding:var(--md-sys-space-12) var(--md-sys-space-16);display:flex;flex-direction:column;gap:var(--md-sys-space-2)"><b style="font-size:var(--md-sys-typescale-label-large-size);color:var(--texto-principal)">Arraste ou clique para enviar</b><span style="font-size:var(--md-sys-typescale-body-small-size);color:var(--texto-secundario)">JPG, JPEG ou PNG, de 200 a 2000 px, até 5 MB</span></div>') +
      '<input type="file" data-pe-img-arq="" accept=".jpg,.jpeg,.png,image/jpeg,image/png" hidden>' +
      '<span data-pe-img-erro="" role="alert" style="color:var(--texto-erro);font-size:var(--md-sys-typescale-body-small-size)"></span></div></div></div>'; }
  function imgLe(sr, R, f) { var er = sr.querySelector('[data-pe-img-erro]'), diz = function (t) { if (er) er.textContent = t; };
    if (!f) return; if (!EXT.test(f.name || '') || !/^image\/(jpeg|png)$/.test(f.type || 'image/png')) { diz('Formato não aceito. Envie JPG, JPEG ou PNG.'); return; }
    if (f.size > MAXB) { diz('A imagem passa de 5 MB. Envie uma menor.'); return; }
    var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight;
      if (w < MIN || h < MIN) { diz('A imagem é pequena: tem ' + w + ' × ' + h + ' px. O mínimo é 200 × 200 px.'); return; }
      if (w > MAX || h > MAX) { diz('A imagem é grande: tem ' + w + ' × ' + h + ' px. O máximo é 2000 × 2000 px.'); return; }
      R.img = fr.result; troca(sr, R, 'img'); A.sujo(); }; im.onerror = function () { diz('Não foi possível ler a imagem. Envie outro arquivo.'); }; im.src = fr.result; }; fr.readAsDataURL(f); }
  /* --- unidade, equipamento, especificações --- */
  function unHtml(R) { return '<input data-dc-tpl="4161" data-pe-x="" data-pe-un="" aria-label="Unidade *" maxlength="5" placeholder="Até 5 caracteres, como un, cx, kg" value="' + esc(R.un) + '">'; }
  function unPinta(sr, R) { var g = sr.querySelector('[role=radiogroup][aria-label^="Unidade"]'); if (!g) return; var L = g.querySelectorAll('[role=radio]'), um = [].some.call(L, function (b) { return b.textContent.trim() === R.un; });
    [].forEach.call(L, function (b, i) { var on = b.textContent.trim() === R.un; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (!um && !i) ? 0 : -1; /* padrão ARIA do radiogroup: o Tab entra no escolhido, as setas andam */ if (sr._peCh) b.setAttribute('style', on ? sr._peCh.on : sr._peCh.off); }); }
  function unTopo(sr, un) { var r = [].filter.call(sr.querySelectorAll('span'), function (x) { return x.textContent.trim() === 'Unidade' && x.previousElementSibling; })[0], v = r && r.previousElementSibling; if (!v) return; var t = v.querySelector('.sc-interp') || v; t.textContent = un || '—'; }
  function eqHtml(R) { return '<label data-dc-tpl="4159" data-pe-x="" data-pe-eq-cx="">' + lb('Equipamento associado') + '<span data-dc-tpl="4190" data-pe-x="" style="display:flex;align-items:center;gap:var(--md-sys-space-8);height:40px;border:1px solid var(--borda-campo);border-radius:var(--md-sys-shape-corner-extra-small-increased);padding:0 var(--md-sys-space-12);background:var(--fundo-superficie);box-sizing:border-box">' + A.ic('busca').replace('<svg', '<svg data-dc-tpl="4191" data-pe-x=""') + '' +
    '<input data-dc-tpl="4194" data-pe-x="" style="flex:1 1 0%;min-width:0;border:0;outline:0;padding:0;font-family:inherit;font-size:var(--md-sys-typescale-body-medium-size);color:var(--texto-principal);background:transparent" data-pe-eq="" aria-label="Equipamento associado" placeholder="Buscar equipamento" list="pe-eq-dl" data-so-lista="" role="combobox" aria-autocomplete="list" aria-expanded="false" autocomplete="off" value="' + esc(R.eq) + '"></span>' +
    '<datalist id="pe-eq-dl">' + A.equipamentos().map(function (e) { return '<option value="' + esc(e) + '"></option>'; }).join('') + '</datalist>' + ap('Pelo identificador ou pelo nome. O produto aparece no equipamento escolhido.') + '</label>'; }
  function espLinha(x, i) { return '<div data-pe-esp-l="' + i + '" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:var(--md-sys-space-8);align-items:center">' +
    '<input data-dc-tpl="4161" data-pe-x="" data-pe-esp-k="' + i + '" aria-label="' + esc('Nome da especificação ' + (i + 1)) + '" maxlength="100" placeholder="Como Capacidade" value="' + esc(x[0]) + '">' +
    '<input data-dc-tpl="4161" data-pe-x="" data-pe-esp-v="' + i + '" aria-label="' + esc('Valor da especificação ' + (i + 1)) + '" maxlength="250" placeholder="Como 18.000 BTU" value="' + esc(x[1]) + '">' +
    '<button type="button" data-pe-esp-tira="' + i + '" class="ds-anx-tira" aria-label="' + esc('Remover especificação ' + (x[0] || (i + 1))) + '">Remover</button></div>'; }
  function espHtml(R) { return '<div data-pe-esp="" role="group" aria-label="Especificações" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + lb('Especificações') +
    (R.esp.length ? '<div aria-hidden="true" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:var(--md-sys-space-8)">' + lb('Nome') + lb('Valor') + '<span class="ds-anx-tira" style="visibility:hidden">Remover</span></div>' + R.esp.map(espLinha).join('') : ap('Nenhuma especificação. Adicione uma ou use um template.', ' data-pe-esp-nada=""')) +
    '<div style="display:flex;gap:var(--md-sys-space-8);flex-wrap:wrap;position:relative">' + bt('+ Adicionar especificação', ' data-pe-esp-add=""') + bt('Usar template', ' data-pe-tpl="" aria-haspopup="menu" aria-expanded="false"') + '</div>' +
    ap('Nome e valor de cada característica do produto. O template traz os nomes de um modelo de especificação.') + '</div>'; }
  function tplMenu() { return '<span class="ds-lote-menu" role="menu" data-pe-tpl-mn="" aria-label="Templates de especificação" style="position:absolute;top:100%;left:0;z-index:5">' +
    tpls().map(function (t, i) { return '<button type="button" role="menuitem" data-pe-tpl-i="' + i + '">' + esc(t.n) + ' <span style="color:var(--texto-secundario)">· ' + esc(t.i.join(', ')) + '</span></button>'; }).join('') +
    '<button type="button" role="menuitem" data-pe-tpl-novo="">+ Criar modelo com as especificações de agora</button></span>'; }
  /* --- o estilo da janela capturada mora em cada elemento (style): os campos novos copiam o do Nome, da ajuda e do «+ Incluir categoria» --- */
  function refs(p) { var nm = [].filter.call(p.querySelectorAll(':scope > label[data-dc-tpl="4159"]'), function (l) { return /^Nome/.test(l.textContent.trim()); })[0], R = {};
    if (nm) { R['4159'] = nm.getAttribute('style'); var s0 = nm.querySelector('[data-dc-tpl="4160"]'), i0 = nm.querySelector('input[data-dc-tpl="4161"]'); if (s0) { var cs = getComputedStyle(s0); R['4160'] = (s0.getAttribute('style') || '') + ';font-weight:' + cs.fontWeight + ';font-size:' + cs.fontSize + ';line-height:' + cs.lineHeight; } if (i0) R['4161'] = i0.getAttribute('style'); }
    var a0 = p.querySelector('[data-dc-tpl="4202"]:not([data-pe-x])'), b0 = p.querySelector('button[data-dc-tpl="4196"]:not([data-pe-x])'); if (a0) R['4202'] = a0.getAttribute('style'); if (b0) R['4196'] = b0.getAttribute('style');
    var cb = p.querySelector('input[aria-label="Categoria"][data-dc-tpl="4194"]'), cw = cb && cb.parentNode, cv = cw && cw.querySelector('svg'); if (cb) R['4194'] = cb.getAttribute('style'); if (cw) R['4190'] = cw.getAttribute('style') + ';flex:none;width:100%'; if (cv) R['4191'] = cv.getAttribute('style'); return R; }
  function veste(sr, raiz) { var R = sr._peSt || {}; [].forEach.call(raiz.querySelectorAll('[data-pe-x]'), function (x) { var k = x.getAttribute('data-dc-tpl'), s = R[k]; if (s) x.setAttribute('style', s + (x.getAttribute('data-pe-st') || '')); }); }
  function chips(sr) { var g = sr.querySelector('[role=radiogroup][aria-label^="Unidade"]'); if (!g || sr._peCh) return; var on = g.querySelector('[aria-checked=true]'), off = g.querySelector('[aria-checked=false]'); if (on && off) sr._peCh = { on: on.getAttribute('style') || '', off: off.getAttribute('style') || '' }; }
  /* --- montar e redesenhar --- */
  function troca(sr, R, q) { var p = sr.querySelector('#ccsec-pr1'); if (!p) return;
    if (q === 'img') { var o = p.querySelector('[data-pe-img]'); if (o) o.outerHTML = imgHtml(R); }
    if (q === 'esp') { var e = p.querySelector('[data-pe-esp]'); if (e) e.outerHTML = espHtml(R); } veste(sr, p); }
  function monta(sr) { var R = sr._pe, p = sr.querySelector('#ccsec-pr1'); if (!R || !p || p.querySelector('[data-pe-img]')) return; sr._peSt = refs(p); chips(sr);
    p.insertAdjacentHTML('afterbegin', imgHtml(R));
    var g = p.querySelector('[role=radiogroup][aria-label^="Unidade"]'); if (g) { if (!R.un) { var c = g.querySelector('[aria-checked=true]'); R.un = c ? c.textContent.trim() : ''; } g.insertAdjacentHTML('beforebegin', unHtml(R)); var ro = g.parentNode.querySelector('input[readonly]'); if (ro) ro.style.display = 'none'; g.setAttribute('aria-label', g.getAttribute('aria-label').replace(/ \*$/, '')); unPinta(sr, R); }
    unTopo(sr, R.un);
    var ls = [].slice.call(p.querySelectorAll(':scope > label')), de = ls.filter(function (l) { return /^Descrição/.test(l.textContent.trim()); })[0], es = ls.filter(function (l) { return /^Especificações/.test(l.textContent.trim()); })[0];
    if (de) de.insertAdjacentHTML('afterend', eqHtml(R)); else p.insertAdjacentHTML('beforeend', eqHtml(R));
    if (es) { es.style.display = 'none'; es.insertAdjacentHTML('afterend', espHtml(R)); } else p.insertAdjacentHTML('beforeend', espHtml(R));
    var ci = p.querySelector('input[aria-label="Categoria"]'); if (ci && R.cat != null) ci.value = R.cat;
    var inc = [].filter.call(p.querySelectorAll('button[data-dc-tpl]'), function (x) { return /^\+ Incluir categoria$/.test(x.textContent.trim()); })[0]; if (inc) { inc.setAttribute('data-v1n-toast', ''); inc.setAttribute('data-pe-cat-inc', ''); inc.setAttribute('aria-expanded', 'false'); }
    veste(sr, p); }
  /* «+ Incluir categoria» (D-146 item 2): o aviso dizia que um cadastro abria por cima, e nada abria. Agora abre, logo abaixo do campo, a descrição da categoria nova */
  function catForm(sr) { var inc = sr.querySelector('[data-pe-cat-inc]'), cx = inc && inc.closest('label'); if (!cx || sr.querySelector('[data-pe-cat-nova]')) return;
    cx.insertAdjacentHTML('afterend', '<div data-pe-cat-nova="" role="group" aria-label="Nova categoria" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium)">' +
      '<label data-dc-tpl="4159" data-pe-x="">' + lb('Descrição da categoria *') + '<input data-dc-tpl="4161" data-pe-x="" data-pe-cat-nm="" maxlength="100" placeholder="Como Filtros e peças de ar"></label>' + ap('A categoria fica em Configurações › Categorias de produtos e já volta escolhida aqui.', ' data-pe-cat-erro="" role="status"') +
      '<div style="display:flex;gap:var(--md-sys-space-8)">' + bt('Criar categoria', ' data-pe-cat-ok=""') + bt('Cancelar categoria', ' data-pe-cat-nao=""') + '</div></div>');
    inc.setAttribute('aria-expanded', 'true'); veste(sr, sr.querySelector('#ccsec-pr1')); sr.querySelector('[data-pe-cat-ok]').removeAttribute('data-dc-tpl'); var i = sr.querySelector('[data-pe-cat-nm]'); if (i) i.focus(); }
  function catFecha(sr) { var f = sr.querySelector('[data-pe-cat-nova]'), inc = sr.querySelector('[data-pe-cat-inc]'); if (f) f.remove(); if (inc) { inc.setAttribute('aria-expanded', 'false'); inc.focus(); } }
  function catCria(sr) { var i = sr.querySelector('[data-pe-cat-nm]'), er = sr.querySelector('[data-pe-cat-erro]'), nm = i ? i.value.replace(/\s+/g, ' ').trim() : '';
    if (!nm) { er.textContent = 'Preencha a descrição da categoria.'; er.setAttribute('role', 'alert'); i.focus(); return; }
    var ja = A.cats().filter(function (c) { return c.toLowerCase() === nm.toLowerCase(); })[0]; if (ja) { er.textContent = 'Já existe a categoria ' + ja + '. Escolha ela no campo.'; er.setAttribute('role', 'alert'); i.focus(); return; }
    A.novaCat(nm); var dl = sr.getElementById('pf-cat-dl'); if (dl) dl.insertAdjacentHTML('beforeend', '<option value="' + esc(nm) + '"></option>');
    var ci = sr.querySelector('#ccsec-pr1 input[aria-label="Categoria"]'); if (ci) { ci.value = nm; sr._pe.cat = nm; } catFecha(sr); A.sujo(); A.aviso('Categoria ' + nm + ' criada e escolhida.'); }
  function le(sr) { var R = sr._pe; [].forEach.call(sr.querySelectorAll('[data-pe-esp-k]'), function (x) { var i = +x.getAttribute('data-pe-esp-k'); if (R.esp[i]) R.esp[i][0] = x.value; });
    [].forEach.call(sr.querySelectorAll('[data-pe-esp-v]'), function (x) { var i = +x.getAttribute('data-pe-esp-v'); if (R.esp[i]) R.esp[i][1] = x.value; }); }
  function guarda(sr) { var R = sr._pe; if (!R) return; le(sr); if (erros(sr).length) return; var ni = nomeIn(sr), nm = ni ? ni.value.trim() : R.nome; if (!nm || !String(R.un || '').trim()) return; if (!R.nome) R.nome = nm; var ci = sr.querySelector('#ccsec-pr1 input[aria-label="Categoria"]');
    var mv = estMov(R); ST[R.nome] = { est: { t: num(R.est.t), c: R.est.c.map(function (x) { return [x[0], num(x[1]), x[2]]; }), m: R.est.m.concat(mv) }, img: R.img, un: R.un, eq: R.eq, cat: ci ? ci.value : R.cat, esp: R.esp.filter(function (x) { return String(x[0] || '').trim(); }).map(function (x) { return [x[0].trim(), String(x[1] || '').trim()]; }) };
    var pP = estP(sr), pm = pP && campoDe(pP, 'Estoque mínimo'), pv = pP && campoDe(pP, 'Preço de venda'); if (pm) ST[R.nome].min = pm.value; if (pv) ST[R.nome].pv = pv.value; /* a lista mostra (10r) */
    var N = novo(R.nome); R.est = N.est; R.est0 = N.est0; if (estP(sr) && estP(sr).querySelector('[data-pe-est]')) { estPinta(sr); estConta(sr); }
    A.depois(R.nome); }
  /* As recusas do Salvar da produção (Produto.cs:225-239, D-146, conferência da parte 3): estoque mínimo negativo, especificação sem nome ou sem valor e,
     com algum colaborador, mais unidades com os colaboradores do que o estoque total. Entram pelo gancho MOTOR_EXT.edsAntes (10e), antes da cobrança dos campos com * */
  function painel(sr, nm) { var p = sr.querySelector('[data-cadsec="' + nm + '"]'); if (p) return p; var t = abaDe(sr, nm); return (t && t._cadsec && t._cadsec._p) || null; }
  function abaDe(sr, nm) { return [].filter.call(sr.querySelectorAll('[role=tab]'), function (x) { return x.textContent.trim() === nm; })[0]; }
  function erros(sr) { var R = sr._pe, L = []; if (!R) return L;
    var r = R.esp.map(function (x, i) { var k = String(x[0] || '').trim(), v = String(x[1] || '').trim(); return k && !v ? [i, 'v'] : (!k && v ? [i, 'k'] : null); }).filter(Boolean);
    if (r.length) L.push({ aba: 'Identificação', t: 'esp', r: r });
    var pe = painel(sr, 'Preço e estoque'), mi = pe && campoDe(pe, 'Estoque mínimo'); if (mi && String(mi.value).trim() && num(mi.value) < 0) L.push({ aba: 'Preço e estoque', t: 'min' });
    var cm = cmT(R.est); if (cm !== 0 && cm > num(R.est.t)) L.push({ aba: 'Preço e estoque', t: 'est' });
    return L; }
  function errTira(c) { if (!c) return; [].forEach.call(c.querySelectorAll('[data-pe-m]'), function (m) { m.remove(); }); [].forEach.call(c.querySelectorAll('[aria-invalid]'), function (i) { i.removeAttribute('aria-invalid'); }); }
  function errPoe(depois, txt, campo) { if (!depois) return; var m = document.createElement('p'); m.className = 'ds-campo-erro'; m.setAttribute('data-pe-m', ''); m.setAttribute('role', 'alert'); m.style.margin = '0'; m.style.color = 'var(--risco-texto)'; m.style.fontSize = 'var(--md-sys-typescale-body-small-size)'; m.textContent = txt; depois.insertAdjacentElement('afterend', m); if (campo) campo.setAttribute('aria-invalid', 'true'); }
  function marca(sr, L) { var t = abaDe(sr, L[0].aba); if (t && t.getAttribute('aria-selected') !== 'true') t.click();
    var f0 = null;
    L.forEach(function (x) {
      if (x.t === 'esp') { var g = sr.querySelector('[data-pe-esp]'); if (!g || x.aba !== L[0].aba && !g.isConnected) return; errTira(g);
        x.r.forEach(function (q) { var l = g.querySelector('[data-pe-esp-l="' + q[0] + '"]'), i = l && l.querySelector(q[1] === 'v' ? '[data-pe-esp-v]' : '[data-pe-esp-k]'); errPoe(l, q[1] === 'v' ? 'Preencha o valor.' : 'Preencha o nome.', i); f0 = f0 || i; });
        var ad = g.querySelector('[data-pe-esp-add]'); errPoe(ad && ad.parentNode, 'Uma ou mais especificações inválidas.'); }
      var p = estP(sr); if (!p) return;
      if (x.t === 'min') { var mi = campoDe(p, 'Estoque mínimo'), c = mi && mi.closest('.cr-c'); errTira(c); errPoe(mi, 'O estoque mínimo deve ser maior ou igual a zero.', mi); f0 = f0 || mi; }
      if (x.t === 'est') { var er = p.querySelector('[data-pe-est-erro]'); if (er) { er.textContent = 'A quantidade de produtos com os colaboradores não pode ser maior que a quantidade em estoque.'; er.hidden = false; } f0 = f0 || p.querySelector('input[data-pe-est-t]') || p.querySelector('[data-pe-q]'); }
    });
    if (f0) { f0.focus(); if (f0.scrollIntoView) f0.scrollIntoView({ block: 'center' }); } }
  var EA0 = window.MOTOR_EXT.edsAntes; window.MOTOR_EXT.edsAntes = function (sr, b) { if (EA0 && EA0.apply(this, arguments)) return true; if (!sr || !sr._pe) return false; le(sr); var L = erros(sr); if (!L.length) return false; marca(sr, L); return true; };
  /* D-147 (21/12): a base passou a ser a de Administração, e a captura da posição da linha pode ser a de outro produto (nome e código dela): a janela traz o nome da linha e o código do card */
  function fixa(sr, nome) { var i = nomeIn(sr), de = i && i.value; if (!i || !nome) return; if (de && de !== nome) { var w = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) if (t.nodeValue.indexOf(de) >= 0) t.nodeValue = t.nodeValue.split(de).join(nome); [].forEach.call(sr.querySelectorAll('input,textarea'), function (x) { if (x.value === de) x.value = x.defaultValue = nome; }); }
    var c = [].filter.call(sr.querySelectorAll('label'), function (x) { return /^Código externo/.test(x.textContent.trim()); })[0], ci = c && (c.querySelector('input') || (c.htmlFor && sr.querySelector('[id="' + c.htmlFor + '"]'))), cod = window.MOTOR_EXT.pjCod ? window.MOTOR_EXT.pjCod(nome) : null; if (ci && cod != null) ci.value = ci.defaultValue = cod;
    /* D-154: o «Dados fiscais» do alto da janela é o do produto (Fiscal completo ou o que falta), e não o da captura */ var fs0 = window.MOTOR_EXT.pjFiscTxt ? window.MOTOR_EXT.pjFiscTxt(nome) : null, w2 = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT), t2;
    if (fs0) while ((t2 = w2.nextNode())) { var e2 = t2.parentElement, s2 = e2 && (e2.nextElementSibling || (e2.parentElement && e2.parentElement.nextElementSibling)); if (s2 && !e2.closest('[role=tab],label') && s2.textContent.trim() === 'Dados fiscais' && /^(Fiscal completo|Falta .+)$/.test(t2.nodeValue.trim())) t2.nodeValue = fs0; } }
  function nomeIn(sr) { var l = [].filter.call(sr.querySelectorAll('#ccsec-pr1 > label[data-dc-tpl="4159"]'), function (x) { return /^Nome/.test(x.textContent.trim()); })[0]; return l && l.querySelector('input'); }
  function liga(sr) { if (sr.__pe) return; sr.__pe = 1;
    sr.addEventListener('click', function (e) { var g = e.composedPath()[0], b, R = sr._pe; if (!g || !g.closest || !R) return;
      if ((b = g.closest('[data-pe-img-esc]'))) { e.preventDefault(); var f = sr.querySelector('[data-pe-img-arq]'); if (f) f.click(); return; }
      if (g.closest('[data-pe-img-tira]')) { e.preventDefault(); R.img = ''; troca(sr, R, 'img'); A.sujo(); var n = sr.querySelector('[data-pe-img-esc]'); if (n) n.focus(); return; }
      if (g.closest('[data-pe-esp-add]')) { e.preventDefault(); le(sr); R.esp.push(['', '']); troca(sr, R, 'esp'); var k = sr.querySelector('[data-pe-esp-k="' + (R.esp.length - 1) + '"]'); if (k) k.focus(); A.sujo(); return; }
      if ((b = g.closest('[data-pe-esp-tira]'))) { e.preventDefault(); le(sr); var i = +b.getAttribute('data-pe-esp-tira'); R.esp.splice(i, 1); troca(sr, R, 'esp'); var ad = sr.querySelector('[data-pe-esp-add]'); if (ad) ad.focus(); A.sujo(); return; }
      if ((b = g.closest('[data-pe-menos],[data-pe-mais]'))) { e.preventDefault(); var mi = b.hasAttribute('data-pe-mais'), ix = +b.getAttribute(mi ? 'data-pe-mais' : 'data-pe-menos'), k = R.est.c[ix]; if (!k) return; k[1] = Math.max(0, num(k[1]) + (mi ? 1 : -1)); var qi = sr.querySelector('[data-pe-q="' + ix + '"]'); if (qi) qi.value = qt(k[1]); estConta(sr); A.sujo(); return; }
      if ((b = g.closest('[data-pe-atr]'))) { e.preventDefault(); var af = sr.querySelector('[data-pe-atr-f]'); if (af) { af.remove(); b.setAttribute('aria-expanded', 'false'); return; } var lg = sr.querySelector('[data-pe-atr-lugar]'); if (!lg) return; lg.innerHTML = atrHtml(sr); b.setAttribute('aria-expanded', 'true'); var nf = lg.firstElementChild; if (nf && nf.scrollIntoView) nf.scrollIntoView({ block: 'nearest' }); var c1 = sr.querySelector('[data-pe-atr-c]') || sr.querySelector('[data-pe-atr-ok]'); if (c1) c1.focus(); return; }
      if (g.closest('[data-pe-atr-nao]')) { e.preventDefault(); var af2 = sr.querySelector('[data-pe-atr-f]'); if (af2) af2.remove(); var ab = sr.querySelector('[data-pe-atr]'); if (ab) { ab.setAttribute('aria-expanded', 'false'); ab.focus(); } return; }
      if (g.closest('[data-pe-atr-ok]')) { e.preventDefault(); var es = [].filter.call(sr.querySelectorAll('[data-pe-atr-c]'), function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-pe-atr-c'); });
        if (!es.length) { var er = sr.querySelector('[data-pe-atr-erro]'); er.textContent = 'Selecione pelo menos um colaborador.'; er.setAttribute('role', 'alert'); return; }
        es.forEach(function (n) { R.est.c.push([n, 1, '']); }); var af3 = sr.querySelector('[data-pe-atr-f]'); if (af3) af3.remove(); estPinta(sr); A.sujo(); A.aviso(es.length > 1 ? es.length + ' colaboradores atribuídos, com 1 unidade cada.' : es[0] + ' atribuído, com 1 unidade.'); var q0 = sr.querySelector('[data-pe-q="' + (R.est.c.length - 1) + '"]'); if (q0) q0.focus(); return; }
      if (g.closest('[data-pe-cat-inc]')) { e.preventDefault(); if (sr.querySelector('[data-pe-cat-nova]')) catFecha(sr); else catForm(sr); return; }
      if (g.closest('[data-pe-cat-ok]')) { e.preventDefault(); catCria(sr); return; }
      if (g.closest('[data-pe-cat-nao]')) { e.preventDefault(); catFecha(sr); return; }
      var mn = sr.querySelector('[data-pe-tpl-mn]');
      if ((b = g.closest('[data-pe-tpl]'))) { e.preventDefault(); if (mn) { mn.remove(); b.setAttribute('aria-expanded', 'false'); return; } b.insertAdjacentHTML('afterend', tplMenu()); b.setAttribute('aria-expanded', 'true'); var it = sr.querySelector('[data-pe-tpl-mn] [role=menuitem]'); if (it) it.focus(); return; }
      if ((b = g.closest('[data-pe-tpl-i]'))) { e.preventDefault(); le(sr); var t = tpls()[+b.getAttribute('data-pe-tpl-i')], tem = R.esp.map(function (x) { return String(x[0]).trim().toLowerCase(); });
        t.i.forEach(function (n) { if (tem.indexOf(n.toLowerCase()) < 0) R.esp.push([n, '']); }); R.esp = R.esp.filter(function (x) { return String(x[0]).trim() || String(x[1]).trim(); }); troca(sr, R, 'esp'); A.sujo(); A.aviso('Template ' + t.n + ' aplicado: preencha os valores.'); return; }
      if (g.closest('[data-pe-tpl-novo]')) { e.preventDefault(); le(sr); var it2 = R.esp.map(function (x) { return String(x[0]).trim(); }).filter(Boolean); if (mn) mn.remove();
        if (!it2.length) { A.aviso('Adicione ao menos uma especificação com nome para criar o modelo.'); return; }
        var nm = 'Modelo de ' + R.nome; tpls().push({ n: nm, i: it2 }); A.aviso('Modelo «' + nm + '» criado com ' + it2.length + (it2.length > 1 ? ' especificações.' : ' especificação.')); return; }
      if (mn && !g.closest('[data-pe-tpl-mn]')) { mn.remove(); var tb = sr.querySelector('[data-pe-tpl]'); if (tb) tb.setAttribute('aria-expanded', 'false'); }
    }, true);
    /* a janela capturada trata o clique dos botões de unidade e do «Salvar» antes da sombra: aqui vale o apertar (ponteiro ou teclado), que vem antes do clique */
    function antes(g, so) { var R = sr._pe, b; if (!g || !g.closest || !R) return;
      if ((b = g.closest('[role=radiogroup][aria-label^="Unidade"] [role=radio]'))) { R.un = b.textContent.trim(); var u = sr.querySelector('[data-pe-un]'); if (u) u.value = R.un; unPinta(sr, R); A.sujo(); return; }
      if (!so && g.closest('[data-v1ab-pri]')) guarda(sr); }
    /* 21/12 (livro da 792ebf313, editar-guarda): a troca do chip pelo clique (mouse, Enter, Espaço e o element.click() da tecnologia assistiva) passa pelo motor (10e, edsTroca), que para o clique
       antes da sombra; o motor chama este gancho a cada troca (10r). Sem ele o chip ficava «kg» e o campo e o salvo, «un» */
    sr._peUn = function (o) { antes(o, 1); };
    sr.addEventListener('pointerdown', function (e) { if (e.button === 0) antes(e.composedPath()[0]); }, true);
    sr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') antes(e.composedPath()[0]); }, true);
    sr.addEventListener('keydown', function (e) { var g = e.composedPath()[0]; if (!g || !g.closest) return; var rd = /^Arrow/.test(e.key) && g.closest('[role=radiogroup][aria-label^="Unidade"] [role=radio]');
      if (rd) { e.preventDefault(); e.stopPropagation(); var L = [].slice.call(rd.closest('[role=radiogroup]').querySelectorAll('[role=radio]')), j = (L.indexOf(rd) + (/Right|Down/.test(e.key) ? 1 : -1) + L.length) % L.length; L[j].click(); var L2 = sr.querySelectorAll('[role=radiogroup][aria-label^="Unidade"] [role=radio]'); (L2[j] || L[j]).focus(); return; } /* as setas escolhem a vizinha, em volta */
      if (g.closest('[data-pe-img-solta]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); var f = sr.querySelector('[data-pe-img-arq]'); if (f) f.click(); }
      if (g.matches && g.matches('[data-pe-cat-nm]') && e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); catCria(sr); return; }
      if (e.key === 'Escape' && sr.querySelector('[data-pe-cat-nova]') && g.closest('[data-pe-cat-nova]')) { e.preventDefault(); e.stopPropagation(); catFecha(sr); return; }
      if (e.key === 'Escape' && sr.querySelector('[data-pe-tpl-mn]')) { e.stopPropagation(); sr.querySelector('[data-pe-tpl-mn]').remove(); var tb = sr.querySelector('[data-pe-tpl]'); if (tb) { tb.setAttribute('aria-expanded', 'false'); tb.focus(); } } }, true);
    sr.addEventListener('change', function (e) { var g = e.composedPath()[0], R = sr._pe; if (!g || !R) return;
      if (g.matches('[data-pe-img-arq]')) { imgLe(sr, R, g.files && g.files[0]); g.value = ''; }
      if (g.matches('[data-pe-eq]')) { R.eq = g.value; A.sujo(); } }, true);
    sr.addEventListener('input', function (e) { var g = e.composedPath()[0], R = sr._pe; if (!g || !R) return;
      if (g.matches('[data-pe-un]')) { g.value = g.value.replace(/\s+/g, '').slice(0, 5); R.un = g.value; unPinta(sr, R); A.sujo(); }
      if (g.matches('[data-pe-eq]')) R.eq = g.value;
      if (g.matches('[data-pe-q]')) { var k = R.est.c[+g.getAttribute('data-pe-q')]; if (k) { k[1] = Math.max(0, num(g.value)); estConta(sr); } }
      if (g.matches('[data-pe-est-t]')) { R.est.t = num(g.value); estConta(sr); }
      if (estP(sr) && estP(sr).contains(g) && /^Preço de venda/.test(((g.closest('.cr-c') || {}).textContent || '').trim())) estConta(sr);
      if (g.matches('[data-pe-esp-k],[data-pe-esp-v]')) { var ek = g.hasAttribute('data-pe-esp-k'), ix = +g.getAttribute(ek ? 'data-pe-esp-k' : 'data-pe-esp-v'); if (R.esp[ix]) R.esp[ix][ek ? 0 : 1] = g.value; errTira(g.closest('[data-pe-esp-l]')); if (!erros(sr).some(function (x) { return x.t === 'esp'; })) errTira(sr.querySelector('[data-pe-esp]')); A.sujo(); }
      if (estP(sr) && estP(sr).contains(g) && /^Estoque mínimo/.test(((g.closest('.cr-c') || {}).textContent || '').trim())) errTira(g.closest('.cr-c')); }, true);
    sr.addEventListener('dragover', function (e) { if (e.composedPath()[0].closest && e.composedPath()[0].closest('[data-pe-img-solta]')) e.preventDefault(); }, true);
    sr.addEventListener('drop', function (e) { var z = e.composedPath()[0].closest && e.composedPath()[0].closest('[data-pe-img-solta]'); if (!z) return; e.preventDefault(); imgLe(sr, sr._pe, e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); }, true);
    new MutationObserver(function () { if (sr._pe && sr.querySelector('#ccsec-pr1') && !sr.querySelector('#ccsec-pr1 [data-pe-img]')) monta(sr); if (sr._pe) estMonta(sr); }).observe(sr, { childList: true, subtree: true }); }
  /* «+ Incluir modelo de especificação» no Editar da categoria de produto (D-146, conferência da parte 2, ajuste 4): avisava que um cadastro abria por cima, e nada abria.
     Agora abre, logo abaixo do campo, o nome do modelo e os nomes das especificações; o modelo criado fica em Modelos de especificação e volta escolhido */
  function modIn(sr) { return sr.querySelector('input[aria-label="Modelo de especificação"][data-dc-tpl="4194"]'); }
  function modLista(sr) { var mi = modIn(sr), dl = sr.querySelector('#pe-mod-dl'); if (!mi) return; if (!dl) { dl = document.createElement('datalist'); dl.id = 'pe-mod-dl'; mi.insertAdjacentElement('afterend', dl); }
    dl.innerHTML = tpls().map(function (t) { return '<option value="' + esc(t.n) + '"></option>'; }).join(''); mi.setAttribute('list', 'pe-mod-dl'); mi.setAttribute('data-so-lista', ''); mi.setAttribute('role', 'combobox'); mi.setAttribute('aria-autocomplete', 'list'); mi.setAttribute('aria-expanded', 'false'); mi.setAttribute('autocomplete', 'off'); }
  function modLinha(v, i) { return '<div data-pe-mod-l="' + i + '" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--md-sys-space-8);align-items:center"><input data-dc-tpl="4161" data-pe-x="" data-pe-mod-k="' + i + '" aria-label="' + esc('Nome da especificação ' + (i + 1)) + '" maxlength="100" placeholder="Como Capacidade" value="' + esc(v) + '"><button type="button" class="ds-anx-tira" data-pe-mod-tira="' + i + '" aria-label="' + esc('Remover especificação ' + (v || (i + 1))) + '">Remover</button></div>'; }
  function modItens(sr) { return [].map.call(sr.querySelectorAll('[data-pe-mod-k]'), function (x) { return x.value; }); }
  function modPinta(sr, L) { var c = sr.querySelector('[data-pe-mod-ls]'); if (!c) return; c.innerHTML = L.map(modLinha).join(''); veste(sr, c); }
  function modForm(sr) { var inc = sr.querySelector('[data-pe-mod-inc]'), cx = inc && inc.closest('label'); if (!cx || sr.querySelector('[data-pe-mod-novo]')) return;
    cx.insertAdjacentHTML('afterend', '<div data-pe-mod-novo="" role="group" aria-label="Novo modelo de especificação" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8);padding:var(--md-sys-space-12);border:1px solid var(--borda-linha);border-radius:var(--md-sys-shape-corner-medium)">' +
      '<label data-dc-tpl="4159" data-pe-x="">' + lb('Nome do modelo *') + '<input data-dc-tpl="4161" data-pe-x="" data-pe-mod-nm="" maxlength="100" placeholder="Como Split padrão"></label>' +
      '<div style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)">' + lb('Especificações do modelo *') + '<div data-pe-mod-ls="" style="display:flex;flex-direction:column;gap:var(--md-sys-space-8)"></div>' +
      '<div>' + bt('+ Adicionar', ' data-pe-mod-add=""') + '</div></div>' + ap('Só os nomes; o valor de cada uma se preenche no produto. O modelo fica em Configurações › Modelos de especificação e já volta escolhido aqui.', ' data-pe-mod-erro="" role="status"') +
      '<div style="display:flex;gap:var(--md-sys-space-8)">' + bt('Criar modelo', ' data-pe-mod-ok=""') + bt('Cancelar modelo', ' data-pe-mod-nao=""') + '</div></div>');
    modPinta(sr, ['']); inc.setAttribute('aria-expanded', 'true'); veste(sr, cx.parentNode); var i = sr.querySelector('[data-pe-mod-nm]'); if (i) i.focus(); }
  function modFecha(sr) { var f = sr.querySelector('[data-pe-mod-novo]'), inc = sr.querySelector('[data-pe-mod-inc]'); if (f) f.remove(); if (inc) { inc.setAttribute('aria-expanded', 'false'); inc.focus(); } }
  function modErro(sr, t, f) { var er = sr.querySelector('[data-pe-mod-erro]'); er.textContent = t; er.setAttribute('role', 'alert'); if (f) f.focus(); }
  function modCria(sr) { var i = sr.querySelector('[data-pe-mod-nm]'), nm = i ? i.value.replace(/\s+/g, ' ').trim() : '', L = [];
    modItens(sr).forEach(function (v) { v = v.replace(/\s+/g, ' ').trim(); if (v && L.map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) < 0) L.push(v); });
    if (!nm) return modErro(sr, 'Preencha o nome do modelo.', i);
    var ja = tpls().filter(function (t) { return t.n.toLowerCase() === nm.toLowerCase(); })[0]; if (ja) return modErro(sr, 'Já existe o modelo ' + ja.n + '. Escolha ele no campo.', i);
    if (!L.length) return modErro(sr, 'Escreva pelo menos uma especificação.', sr.querySelector('[data-pe-mod-k]'));
    A.novoMod(nm, L); tpls().push({ n: nm, i: L }); modLista(sr); var mi = modIn(sr); if (mi) { mi.value = nm; mi.dispatchEvent(new Event('input', { bubbles: true })); } modFecha(sr); A.sujo(); A.aviso('Modelo ' + nm + ' criado e escolhido.'); }
  function modLiga(sr) { var mi = modIn(sr); if (!mi) return; var cx = mi.closest('label'); sr._peSt = sr._peSt || refs(cx.parentNode); modLista(sr);
    /* o «Remover» é o do DS (anexos.css), que esta janela não carrega */
    if (!sr.querySelector('style[data-pe-mod-css]')) { var st = document.createElement('style'); st.setAttribute('data-pe-mod-css', ''); st.textContent = '.ds-anx-tira{all:unset;position:relative;box-sizing:border-box;cursor:pointer;min-height:24px;padding:0 var(--md-sys-space-8);font-size:var(--md-sys-typescale-body-small-size);color:var(--risco-texto);border-radius:var(--md-sys-shape-corner-small)}.ds-anx-tira:hover{background:var(--fundo-sutil)}.ds-anx-tira:focus-visible{outline:2px solid var(--borda-foco);outline-offset:2px}'; sr.appendChild(st); }
    var inc = [].filter.call(cx.querySelectorAll('button[data-dc-tpl]'), function (x) { return /^\+ Incluir modelo de especificação$/.test(x.textContent.trim()); })[0]; if (inc) { inc.setAttribute('data-v1n-toast', ''); inc.setAttribute('data-pe-mod-inc', ''); inc.setAttribute('aria-expanded', 'false'); }
    if (sr.__peMod) return; sr.__peMod = 1;
    sr.addEventListener('click', function (e) { var g = e.composedPath()[0], b; if (!g || !g.closest) return;
      if (g.closest('[data-pe-mod-inc]')) { e.preventDefault(); if (sr.querySelector('[data-pe-mod-novo]')) modFecha(sr); else modForm(sr); return; }
      if (g.closest('[data-pe-mod-add]')) { e.preventDefault(); var L = modItens(sr); L.push(''); modPinta(sr, L); var k = sr.querySelector('[data-pe-mod-k="' + (L.length - 1) + '"]'); if (k) k.focus(); return; }
      if ((b = g.closest('[data-pe-mod-tira]'))) { e.preventDefault(); var L2 = modItens(sr); L2.splice(+b.getAttribute('data-pe-mod-tira'), 1); if (!L2.length) L2 = ['']; modPinta(sr, L2); var k2 = sr.querySelector('[data-pe-mod-k]'); if (k2) k2.focus(); return; }
      if (g.closest('[data-pe-mod-ok]')) { e.preventDefault(); modCria(sr); return; }
      if (g.closest('[data-pe-mod-nao]')) { e.preventDefault(); modFecha(sr); } });
    sr.addEventListener('keydown', function (e) { var g = e.composedPath()[0]; if (!g || !g.closest || !g.closest('[data-pe-mod-novo]')) return; if (e.key === 'Enter' && g.tagName === 'INPUT') { e.preventDefault(); e.stopPropagation(); modCria(sr); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); modFecha(sr); } }, true); }

  /* 21/12 (D-147, conferência da sessão D-113; design-cadastros): na aba Identificação, Código externo, Categoria e Unidade ficam em meia linha, como os curtos das outras abas
     (Preço e estoque, Dados fiscais) e como no Novo cliente; Nome, Descrição e Equipamento associado seguem na linha inteira. A caixa da Categoria e a do Equipamento associado
     (o campo de buscar e incluir) têm 36 de altura, como os outros campos. Só desenho, nenhum campo ou texto muda */
  var PE_LAY = "#ccsec-pr1{flex-direction:row !important;flex-wrap:wrap !important;column-gap:var(--md-sys-space-16) !important}#ccsec-pr1>*{flex:1 1 100%;min-width:0;box-sizing:border-box}#ccsec-pr1>[data-pe-curto]{flex:0 1 calc(50% - var(--md-sys-space-16) / 2)}#ccsec-pr1 [data-dc-tpl=\"4189\"],#ccsec-pr1 [data-dc-tpl=\"4190\"]{height:36px !important}";
  function lay(sr) { if (!sr.querySelector('style[data-pe-lay]')) { var st = document.createElement('style'); st.setAttribute('data-pe-lay', ''); st.textContent = PE_LAY; sr.appendChild(st); }
    [].forEach.call(sr.querySelectorAll('#ccsec-pr1 > label'), function (l) { var t = l.querySelector(':scope > span:first-child'); if (t && /^(Código externo|Categoria|Unidade)\b/.test(t.textContent.trim())) l.setAttribute('data-pe-curto', ''); }); }
  window.MOTOR_EXT.prodEd = { abre: function (sr, nome, vis) { if (!sr) return; fixa(sr, vis || nome); lay(sr); /* vis: o nome da linha clicada (a cópia ou o renomeado); nome: o do original, que acha os dados */ var R = novo(nome); R.nome = nome; sr._pe = R; liga(sr); monta(sr); }, modelo: modLiga, est: function (n) { return novo(n).est; } };
})();

/* ===== a lista de produtos (D-146, parte 4, 21/12; PM do Financeiro, decisoes.md D-146) =====
   Carregada pela lista de Produtos, Serviços, Fornecedores e Categorias de produto (ganchos no motor 10r-produto-lista.js, MOTOR_EXT.plApi), e não só pelo Editar:
   a lógica fica aqui para não pesar no primeiro carregamento (teto de 4,63 MB, D-109). */
(function () {
  /* A lista de Configurações › Cadastro › Produtos como a da produção (Auvo_Suite 3880a5fbad, Areas/Sistema/Views/GerenciarProdutos/Index.cshtml):
     - colunas (:143-153): miniatura e Nome, Estoque mínimo, Estoque e Valor unitário. O «Falta NCM» da coluna Dados fiscais, que saiu, fica ao lado da unidade;
     - Filtros (:175-221): Categoria, Equipamento associado, Descrição do produto, Especificação (nome e valor), Status e Abaixo do estoque mínimo;
     - «Remover selecionados» (:51-54) na barra da Ação em lote, com a confirmação de gerenciarProdutos.js:219-253;
     - Mais Ações (:58-85): Importar produtos por XML, Exportar relatório detalhado de movimentação de estoque (período de emissão, limite de 3 meses,
       RelatorioDetalhadoDeMovimentacaoDeEstoque.cshtml e .js) e Exportar relatório de estoque por colaborador, com os avisos da produção;
     - «Repor estoque» (o CTA do Marketplace, :35-36, Shared/_CtaMarketplace.cshtml) leva ao Marketplace.
     Conferência da parte 2, ajuste 3: o ⋮ da linha de Produtos, Serviços, Fornecedores e Categorias de produto era só desenho; agora abre Duplicar, Inativar
     (ou Ativar) e Excluir, os mesmos do Editar (10d e 10h). Ajuste 6: a contagem das Categorias de produto é a dos produtos da lista, «N produto(s)».
     Os números de partida são os do Editar (telas/acoes/abas-cadastro.json › produtos e o estoque de sob-demanda/produto-editar.js); o que se salva no Editar
     (MOTOR_EXT.prodEst) vale por cima. Só tela */
  var P = window.MOTOR_EXT.plApi, FJ = P.FILJ, conteudo = P.conteudo, $ = P.S, esc = P.esc, ic = P.ic, E = P.E, AJ = P.AJ, FIL = P.FIL, TELAS = P.TELAS, ajDe = P.ajDe, pega = P.pega, catLinha = P.catLinha, catDes = P.catDes, catPoe = P.catPoe, catDuplica = P.catDuplica, cexExclui = P.cexExclui, catFora = P.catFora, CEX_FORA = P.CEX_FORA, filAtivos = P.filAtivos, cfDialogo = P.cfDialogo, acxAviso = P.acxAviso, ajSelLimpa = P.ajSelLimpa, osT = P.osT;
  var PL = {
    'Compressor 18k': { cat: 'Peças', min: 3, t: 2, v: 2650 },
    'Gás R-410A (cilindro)': { cat: 'Gases', esp: [['Gás', 'R410A']], de: 'Cilindro de 11,3 kg', min: 4, t: 1, v: 120 },
    'Termostato digital': { cat: 'Peças', eq: 'Split 12k', esp: [['Capacidade', '12.000 BTUs']], min: null, t: 11, v: null },
    'Válvula de serviço 3/8"': { cat: 'Peças', min: null, t: 6, v: null },
    'Capacitor 35µF': { cat: 'Elétrica', esp: [['Tensão', '440 V']], min: null, t: 14, v: 96 },
    'Filtro G4 (caixa)': { cat: 'Filtros', eq: 'Split 9k', min: 10, t: 22, v: 220 },
    'Tubo de cobre 1/4" (m)': { cat: 'Cobre', min: null, t: 40, v: 624 },
    'Contator 25A': { cat: 'Elétrica', min: null, t: 9, v: 79 },
    'Fita isolante (rolo)': { cat: 'Consumíveis', min: null, t: 26, v: null },
    'Dreno flexível (m)': { cat: 'Consumíveis', min: null, t: 35, v: null },
    'Filtro HEPA H13': { cat: 'Filtros', min: null, t: 5, v: 574 } };
  var PL_TELAS = { 'cadastro-produtos': 1, 'cadastro-servicos': 1, 'cadastro-fornecedores': 1, 'cadastro-categorias-de-produtos': 1, 'cadastro-estoques': 1 }, PL_ID = 'cadastro-produtos';
  function plNum(v) { v = String(v == null ? '' : v).replace(/[^\d,.-]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); var n = parseFloat(v); return isFinite(n) ? n : null; }
  function plQt(n) { return (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }
  /* o produto como a lista o vê: o de partida com o salvo no Editar por cima */
  function plInfo(l) { var n = String(l.t), o = !PL[n] && l._de && E.tela && E.tela.id === PL_ID && catLinha(E.tela, l._de), b = PL[n] || (o && Object.assign({}, PL[String(o.l.t)], { t: 0 })) || {}, /* a cópia (Duplicar) leva o do original, sem o estoque */ s = (window.MOTOR_EXT.prodEst || {})[n] || {}, un = s.un || String(l.s || '').trim() || 'un';
    return { n: n, un: un, cat: P.cr(s.cat != null ? s.cat : b.cat || ''), eq: s.eq != null ? s.eq : b.eq || '', de: b.de || '', esp: s.esp || b.esp || [],
      min: s.min != null ? plNum(s.min) : b.min == null ? null : b.min, t: s.est ? plNum(s.est.t) : b.t || 0, v: s.pv != null ? plNum(s.pv) : b.v == null ? null : b.v }; }
  window.MOTOR_EXT.prodInfo = function (n) { var b = PL[n], l = plLinhas().filter(function (x) { return String(x.t) === n; })[0], un = l ? String(l.s || '').trim() : ''; /* D-147: a unidade da linha, e não a da captura da janela */ return b ? { cat: P.cr(b.cat), eq: b.eq || '', un: un, esp: (b.esp || []).map(function (x) { return x.slice(); }) } : un ? { un: un } : null; };
  function plGs() { var t = TELAS[PL_ID]; return (t && t.ajustes && ajDe(t.ajustes)) || pega(P.D(), 'ajustes.cadastros.produtos') || []; }
  function plLinhas() { var r = []; plGs().forEach(function (g) { (g.linhas || []).forEach(function (l) { if (!l._exc) r.push(l); }); }); return r; }
  function plBaixo(i) { return i.min != null && i.min > 0 && i.t < i.min; }
  function plMonta(t) { var A = t.ajustes; if (!A.filtros) A.filtros = { Status: 'ativos' };
    (ajDe(A) || []).forEach(function (g) { if (!g.linhas) return; g.cols = ['', 'Nome', 'Estoque mínimo', 'Estoque', 'Valor unitário', 'Ações']; g.grade = '28px minmax(0px, 1fr) minmax(96px, 128px) minmax(96px, 128px) minmax(112px, 148px) auto';
      g.linhas.forEach(function (l) { l._d0 = l.d || []; var i = plInfo(l); l.d = [i.min == null ? '—' : plQt(i.min) + ' ' + i.un, plQt(i.t) + ' ' + i.un, i.v == null ? '—' : i.v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })]; }); }); }
  /* Categorias de produto: «0 produtos», «1 produto», «6 produtos», contados na lista de produtos (o exemplo dizia «14 produtos» e «9 serviços») */
  /* D-151: serviços também */
  function plSvCat(l) { var x = l._ed && (l._ed.c || []).filter(function (y) { return String(y[0]).replace(/\s*\*\s*$/, '').trim() === 'Categoria'; })[0]; return x ? String(x[1] || '').trim() : 'Serviços de climatização'; }
  function plCats(t) { var c = {}, v = {}, ts = TELAS['cadastro-servicos']; plLinhas().forEach(function (l) { var k = plInfo(l).cat; if (k) c[k] = (c[k] || 0) + 1; });
    ((ts && ts.ajustes && ajDe(ts.ajustes)) || pega(P.D(), 'ajustes.cadastros.servicos') || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { var k = !l._exc && plSvCat(l); if (k) v[k] = (v[k] || 0) + 1; }); });
    (ajDe(t.ajustes) || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { var q = c[String(l.t)] || 0, w = v[String(l.t)] || 0, p = q + (q === 1 ? ' produto' : ' produtos'), z = w + (w === 1 ? ' serviço' : ' serviços'); l.s = w && q ? p + ' e ' + z : w ? z : p; }); }); }
  /* depois do desenho, cada linha volta com o dado dela (a lista só mostra as colunas novas; quem lê o dado, como a etiqueta fiscal da fatura, vê o de sempre) */
  function plDepois(t) { if (t.id === 'cadastro-servicos') { if (window.MOTOR_EXT.serv) window.MOTOR_EXT.serv.depois(t); return; } if (t.id !== PL_ID) return; (ajDe(t.ajustes) || []).forEach(function (g) { (g.linhas || []).forEach(function (l) { if (l._d0) l.d = l._d0; }); }); }
  /* Serviços (D-146 parte 5): a lista e o cadastro do serviço moram em sob-demanda/servico-editar.js, que carrega aqui na primeira vez */
  function plServ(t) { if (t.ajustes && !t.ajustes.filtros) t.ajustes.filtros = { Status: 'ativos' }; /* Serviços: Status Todos, Ativos e Desativados; abre em Todos (10r, ST_TODOS) */ if (window.MOTOR_EXT.serv) return window.MOTOR_EXT.serv.antes(t); window.MOTOR_EXT.servVem(); }
  function plAntes(t) { if (t.id === PL_ID) plMonta(t); else if (t.id === 'cadastro-categorias-de-produtos') plCats(t); else if (t.id === 'cadastro-servicos') plServ(t); }

  /* ---- Filtros: Categoria, Equipamento associado e Abaixo do estoque mínimo como as listas do painel (j.extras, 01b); Descrição e Especificação como campos de texto ---- */
  var PLF = { host: null };
  function plTem(a, b) { return String(a || '').toLowerCase().indexOf(String(b || '').toLowerCase().trim()) >= 0; }
  function plEspPar(v) { var m = /^(.*?)\s*=\s*(.*)$/.exec(String(v || '')); return m ? [m[1], m[2]] : [String(v || ''), '']; }
  function plFilJ(t, gs, r) { var j = t && t.id === PL_ID && FJ() && FJ()[t.id]; if (!j || !j.cad) return r;
    var f = j.f, F = FIL[t.id] || {}, cats = (window.MOTOR_EXT.prodEdApi && window.MOTOR_EXT.prodEdApi.cats()) || [], eqs = ((P.D() && P.D().tabelas && P.D().tabelas.equipamentos) || []).map(function (e) { return e.nome; });
    f.Categoria = {}; cats.forEach(function (c) { f.Categoria[c] = []; }); f['Equipamento associado'] = {}; eqs.forEach(function (e) { f['Equipamento associado'][e] = []; }); f['Abaixo do estoque mínimo'] = { Sim: [] }; f['Descrição do produto'] = {}; f['Especificação'] = {};
    var dq = F['Descrição do produto'], ep = F['Especificação'] ? plEspPar(F['Especificação']) : null; if (dq) f['Descrição do produto'][dq] = []; if (ep) f['Especificação'][F['Especificação']] = [];
    gs.forEach(function (g) { (g.linhas || []).forEach(function (l) { var i = plInfo(l), n = String(l.t);
      if (i.cat) (f.Categoria[i.cat] = f.Categoria[i.cat] || []).push(n); if (i.eq) (f['Equipamento associado'][i.eq] = f['Equipamento associado'][i.eq] || []).push(n); if (plBaixo(i)) f['Abaixo do estoque mínimo'].Sim.push(n);
      if (dq && plTem(i.de, dq)) f['Descrição do produto'][dq].push(n);
      if (ep && i.esp.some(function (x) { return (!ep[0] || plTem(x[0], ep[0])) && (!ep[1] || plTem(x[1], ep[1])); })) f['Especificação'][F['Especificação']].push(n); }); });
    j.extras = [{ rot: 'Categoria', ops: Object.keys(f.Categoria), todos: 'Todas' }, { rot: 'Equipamento associado', ops: Object.keys(f['Equipamento associado']), todos: 'Todos' }, { rot: 'Abaixo do estoque mínimo', ops: ['Sim'], todos: 'Todos' }];
    plTxSync(); var n = filAtivos(t.id).length; return 'Filtros' + (n ? ' (' + n + ')' : ''); }
  /* os campos de texto: ao confirmar (Enter ou sair do campo), a escolha entra como um filtro do painel (um select escondido com o texto), e a ficha e o «Limpar» valem igual */
  function plTxSync() { var sr = PLF.host && PLF.host.shadowRoot, F = FIL[PL_ID] || {}; if (!sr) return; var d = sr.querySelector('[data-pl-tx="d"]'), k = sr.querySelector('[data-pl-tx="k"]'), v = sr.querySelector('[data-pl-tx="v"]'), ep = plEspPar(F['Especificação'] || '');
    if (d && sr.activeElement !== d) d.value = F['Descrição do produto'] || ''; if (k && sr.activeElement !== k && sr.activeElement !== v) { k.value = F['Especificação'] ? ep[0] : ''; v.value = F['Especificação'] ? ep[1] : ''; } }
  function plTxPoe(sr, rot, val) { var j = FJ() && FJ()[PL_ID], J0 = PLF.j || j; if (!J0) return; [J0, j].forEach(function (x) { if (x) { x.f[rot] = x.f[rot] || {}; if (val) x.f[rot][val] = x.f[rot][val] || []; } });
    var s = sr.querySelector('select[data-pl-sel="' + rot + '"]'); if (!s) return; s.innerHTML = '<option value=""></option>' + (val ? '<option>' + esc(val) + '</option>' : ''); s.selectedIndex = val ? 1 : 0; s.dispatchEvent(new Event('change', { bubbles: true })); }
  function plLiga(host, sr) { var r; if (!E.tela || E.tela.id !== PL_ID || !sr || sr.querySelector('[data-pl-tx]')) return r; PLF.host = host; PLF.j = FJ() && FJ()[PL_ID];
    var mod = [].slice.call(sr.querySelectorAll('label')).filter(function (l) { return l.querySelector('select'); }).pop(), stL = (mod && mod.getAttribute('style')) || '', stS = ((mod && mod.querySelector('select').getAttribute('style')) || '').replace(/height:[^;]*;?/, '');
    var inp = function (k, a, ph) { return '<input type="text" data-pl-tx="' + k + '" aria-label="' + a + '" placeholder="' + ph + '" autocomplete="off" style="' + esc(stS) + 'height:30px;min-width:0;width:100%">'; },
      sel = function (r0) { return '<select data-pl-sel="' + r0 + '" aria-label="' + r0 + '" hidden="" tabindex="-1"></select>'; };
    var h = '<label data-pl-fx="" style="' + esc(stL) + '">Descrição do produto' + inp('d', 'Descrição do produto', 'Contém') + sel('Descrição do produto') + '</label>' +
      '<div data-pl-fx="" role="group" aria-label="Especificação" style="' + esc(stL) + '"><span>Especificação</span>' + inp('k', 'Nome da especificação', 'Nome') + inp('v', 'Valor da especificação', 'Valor') + sel('Especificação') + '</div>';
    var ant = sr.querySelector('label[data-mt-fx]:last-of-type') || mod; if (ant) ant.insertAdjacentHTML('afterend', h); else return r;
    sr.addEventListener('change', function (ev) { var i = ev.target; if (!i || !i.matches || !i.matches('input[data-pl-tx]')) return; ev.stopImmediatePropagation(); var x = i.getAttribute('data-pl-tx');
      if (x === 'd') plTxPoe(sr, 'Descrição do produto', i.value.trim()); else { var k = sr.querySelector('[data-pl-tx="k"]').value.trim(), v = sr.querySelector('[data-pl-tx="v"]').value.trim(); plTxPoe(sr, 'Especificação', v ? (k ? k + ' ' : '') + '= ' + v : k); } }, true);
    sr.addEventListener('keydown', function (ev) { var i = ev.target; if (ev.key === 'Enter' && i && i.matches && i.matches('input[data-pl-tx]')) { ev.preventDefault(); i.dispatchEvent(new Event('change', { bubbles: true })); } }, true);
    plTxSync(); }

  /* ---- Ação em lote: «Remover selecionados» (lote-acoes.json › cadastro-produtos) ---- */
  window.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-lote-acao="Remover selecionados"]'); if (!b || !E.tela || E.tela.id !== PL_ID) return; e.stopImmediatePropagation(); e.preventDefault();
    var de = E.tela.ajustes.de, sel = Object.keys(AJ.sel).filter(function (k) { return AJ.sel[k] && k.indexOf(de + '|') === 0; }), ls = [];
    plGs().forEach(function (g) { (g.linhas || []).forEach(function (l) { if (!l._exc && sel.indexOf(de + '|' + l.t + '|' + l.s) >= 0) ls.push(l); }); }); if (!ls.length) return;
    cfDialogo({ titulo: 'Tem certeza de que deseja excluir os produtos selecionados?', lista: ls.map(function (l) { return osT(String(l.t)); }), efeito: 'Eles saem das listas e da busca. O que já foi registrado com eles (tarefas, orçamentos, faturas) guarda o nome da época.', desfaz: 'Ficam 30 dias na lixeira e dá para desfazer.', rotulo: 'Excluir', risco: true,
      acao: function () { ls.forEach(function (l) { l._exc = 1; }); ajSelLimpa(); conteudo(); acxAviso(ls.length + (ls.length === 1 ? ' produto removido com sucesso!' : ' produtos removidos com sucesso!') + ' Desfazer', function () { ls.forEach(function (l) { delete l._exc; }); if (E.tela && E.tela.id === PL_ID) conteudo(); }); } }); }, true);

  /* ---- Mais Ações: os três itens da produção que o ⋮ não tinha («Importar» e «Exportar em Excel» já são o Importar produtos e o Exportar produtos) ---- */
  function plBaixa(tx) { acxAviso(tx || 'Gerando arquivo para download'); setTimeout(function () { acxAviso('Download Completo'); }, 900); }
  window.addEventListener('click', function (e) { var g = e.target; if (!g || !g.closest || !E.tela || E.tela.id !== PL_ID) return;
    if (g.closest('[data-aj-cadmais]')) { setTimeout(function () { var m = $('#aj-cadmenu'), csv = m && m.querySelector('[data-aj-cadop="csv"]'); if (!csv || m.querySelector('[data-pl-op]')) return;
      csv.insertAdjacentHTML('afterend', ['xml|Importar produtos por XML', 'mov|Exportar relatório detalhado de movimentação de estoque', 'colab|Exportar relatório de estoque por colaborador'].map(function (x) { x = x.split('|'); return '<button type="button" role="menuitem" data-pl-op="' + x[0] + '">' + x[1] + '</button>'; }).join('')); }, 0); return; }
    var b = g.closest('[data-pl-op]'); if (!b) return; e.stopImmediatePropagation(); var op = b.getAttribute('data-pl-op'), m = $('#aj-cadmenu'); if (m) m.remove(); var bm = $('[data-aj-cadmais]'); if (bm) bm.setAttribute('aria-expanded', 'false');
    if (op === 'colab') return plBaixa(); if (op === 'mov') return plRel();
    if (op === 'xml') return window.MOTOR_EXT.servVem(function () { window.MOTOR_EXT.pxAbre(); }); /* D-147: o assistente mora em sob-demanda/servico-editar.js */ }, true);
  /* o relatório detalhado: o período de emissão (De e Até, limite de 3 meses) e «Emitir relatório»; vale com os filtros da lista ligados, como na produção (obtenhaFiltro) */
  function plRel() { var v = $('[data-pl-rel]'); if (v) v.remove(); var cp = function (k, r) { return '<label class="v1ed-c" style="display:flex;flex-direction:column;gap:var(--md-sys-space-4);font-size:var(--md-sys-typescale-label-medium-size);color:var(--texto-secundario)">' + r + '<input type="date" data-pl-d="' + k + '" aria-label="' + r + ' (período de emissão)" style="font:inherit;color:var(--texto-principal);border:1px solid var(--borda-campo);background:var(--fundo-superficie);padding:0 var(--md-sys-space-8)"></label>'; };
    document.body.insertAdjacentHTML('beforeend', '<div class="ds-dialogo-veu" data-pl-rel=""><section class="ds-dialogo" role="dialog" aria-modal="true" aria-labelledby="pl-rel-tt" data-ds="Diálogo"><h2 class="ds-dialogo-tt" id="pl-rel-tt">Relatório detalhado de movimentação de estoque</h2>' +
      '<div role="group" aria-label="Período de emissão" style="display:grid;gap:var(--md-sys-space-8)"><p class="ds-dialogo-tx" style="margin:0">Período de emissão</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--md-sys-space-12)">' + cp('de', 'De') + cp('ate', 'Até') + '</div>' +
      '<p class="ds-campo-apoio" style="margin:0">Limite de 3 meses.</p><p class="ds-campo-erro" data-pl-rel-erro="" hidden=""></p></div>' +
      '<footer class="ds-dialogo-rod"><button type="button" class="cr-b0" data-pl-rel-x="">Fechar</button><button type="button" class="cr-b1" data-pl-rel-ok="">Emitir relatório</button></footer></section></div>');
    $('[data-pl-d="de"]').focus(); }
  function plRelFecha() { var v = $('[data-pl-rel]'); if (v) v.remove(); var b = $('[data-aj-cadmais]'); if (b) b.focus(); }
  document.addEventListener('click', function (e) { var g = e.target; if (!g || !g.closest || !g.closest('[data-pl-rel]')) return; e.stopImmediatePropagation();
    if (g.closest('[data-pl-rel-x]') || !g.closest('.ds-dialogo')) return plRelFecha(); if (!g.closest('[data-pl-rel-ok]')) return;
    var a = $('[data-pl-d="de"]').value, z = $('[data-pl-d="ate"]').value, er = $('[data-pl-rel-erro]'), msg = !a || !z ? 'Preencha as duas datas do período.' : z < a ? 'A data final deve ser depois da inicial.' : (function () { var d = new Date(a + 'T00:00:00'); d.setMonth(d.getMonth() + 3); return new Date(z + 'T00:00:00') > d ? 'O período tem limite de 3 meses.' : ''; })();
    if (msg) { er.textContent = msg; er.hidden = false; er.setAttribute('role', 'alert'); return; } plRelFecha(); plBaixa('Gerando arquivo do relatório para download'); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('[data-pl-rel]')) { e.stopImmediatePropagation(); plRelFecha(); } }, true);

  /* ---- ⋮ da linha (Produtos, Serviços, Fornecedores e Categorias de produto): Duplicar, Inativar ou Ativar, Excluir ---- */
  function plMnFecha(foco) { var m = $('[data-pl-mn]'); if (!m) return; var b = m.parentNode.querySelector('[data-pl-mais]'); m.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus(); } }
  function plPinta() { var t = E.tela; if (!t || !PL_TELAS[t.id]) return;
    if (t.id === PL_ID) { [].forEach.call(document.querySelectorAll('#conteudo .aj-linha'), function (r) { var b = r.querySelector('[data-aj-k]'), x = b && catLinha(t, b.getAttribute('data-aj-k')), u = r.querySelector('.aj-nm > span');
        if (x && u && (x.l._d0 || [])[0] === 'Falta NCM' && !u.hasAttribute('data-pl-suf')) { u.setAttribute('data-pl-suf', ' · Falta NCM'); u.textContent += ' · Falta NCM'; } });
      var br = $('#conteudo .aj-barra'); if (br && !br.querySelector('[data-pl-repor]')) br.insertAdjacentHTML('beforeend', '<button type="button" class="cr-b0" data-pl-repor="" title="Abre o Marketplace para comprar o que falta">' + ic('marketplace') + ' Repor estoque</button>'); }
    [].forEach.call(document.querySelectorAll('#conteudo .aj-linha span.aj-mais[aria-hidden]'), function (s) { var r = s.closest('.aj-linha'), b = r && r.querySelector('[data-aj-k]'), nm = r && r.querySelector('.aj-nm > b'); if (!b || !nm) return;
      s.outerHTML = '<span class="ds-lote-mn"><button type="button" data-ds-zona="mais" class="aj-mais" aria-label="' + esc('Mais ações de ' + nm.textContent.trim()) + '" aria-haspopup="menu" aria-expanded="false" data-pl-mais="' + esc(b.getAttribute('data-aj-k')) + '">' + s.innerHTML + '</button></span>'; }); }
  window.addEventListener('click', function (e) { var g = e.target, t = E.tela; if (!g || !g.closest || !t || !PL_TELAS[t.id]) return;
    if (g.closest('[data-pl-repor]')) { e.stopImmediatePropagation(); location.hash = '#marketplace'; return; }
    var b = g.closest('[data-pl-mais]'); if (b) { e.stopImmediatePropagation(); var ja = b.parentNode.querySelector('[data-pl-mn]'); plMnFecha(false); if (ja) return; var x = catLinha(t, b.getAttribute('data-pl-mais')); if (!x) return;
      var it = function (a, r) { return '<button type="button" role="menuitem" data-pl-a="' + a + '">' + r + '</button>'; };
      b.insertAdjacentHTML('afterend', '<span class="ds-lote-menu" role="menu" data-pl-mn="" aria-label="' + esc(b.getAttribute('aria-label')) + '">' + it('dup', 'Duplicar') + (catFora(t.id, x) ? '' : it('ativo', catDes(t.id, x.l) ? 'Ativar' : 'Inativar')) + (CEX_FORA[t.id] ? '' : it('exc', 'Excluir')) + '</span>');
      /* 21/12 (D-146, conferência da parte 4, defeito 1): o ⋮ da última linha abre para cima quando o menu não cabe embaixo, com o fundo 4 px acima do ⋮ (como na Conciliação) */
      var mn = b.parentNode.querySelector('[data-pl-mn]'), cx = $('#conteudo'), lim = Math.min(window.innerHeight, cx ? cx.getBoundingClientRect().bottom : window.innerHeight);
      if (mn && mn.getBoundingClientRect().bottom > lim) { mn.style.top = 'auto'; mn.style.bottom = 'calc(100% + var(--md-sys-space-4))'; mn.setAttribute('data-pl-cima', ''); }
      b.setAttribute('aria-expanded', 'true'); var p = b.parentNode.querySelector('[role=menuitem]'); if (p) p.focus(); return; }
    var a = g.closest('[data-pl-a]'); if (a) { e.stopImmediatePropagation(); var mb = a.closest('.ds-lote-mn').querySelector('[data-pl-mais]'), k = mb.getAttribute('data-pl-mais'), y = catLinha(t, k), op = a.getAttribute('data-pl-a'); plMnFecha(false); if (!y) return;
      if (op === 'dup') return catDuplica(y); if (op === 'exc') return cexExclui(y, t.id);
      var era = catDes(t.id, y.l), nome = osT(String(y.l.t)); catPoe(t.id, k, !era); acxAviso((era ? 'Reativado: ' : 'Inativado: ') + nome + '. Desfazer', function () { catPoe(t.id, k, era); }); return; }
    if (!g.closest('[data-pl-mn]')) plMnFecha(false); }, true);
  window.addEventListener('keydown', function (e) { var m = $('[data-pl-mn]'); if (!m) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); plMnFecha(true); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; var ops = [].slice.call(m.querySelectorAll('[role=menuitem]')), i = ops.indexOf(document.activeElement); e.preventDefault(); ops[(i + (e.key === 'ArrowDown' ? 1 : ops.length - 1)) % ops.length].focus(); }, true);
  function plMini() { var S = window.MOTOR_EXT.prodEst; if (!S || !E.tela || E.tela.id !== 'cadastro-produtos') return;
    [].forEach.call(document.querySelectorAll('#conteudo .aj-linha'), function (l) { var b = l.querySelector('.aj-nm > b'), x = b && S[b.textContent.trim()]; if (!x) return; var ic = l.querySelector('.aj-ic'), u = l.querySelector('.aj-nm > span');
      if (ic) { var im = ic.querySelector('img[data-pe-mini]'); if (x.img) { if (!im) { ic.setAttribute('data-pe-ic', ic.innerHTML); ic.innerHTML = '<img data-pe-mini="" alt="" src="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">'; im = ic.querySelector('img'); } im.src = x.img; } else if (im) ic.innerHTML = ic.getAttribute('data-pe-ic') || ''; }
      if (u && x.un) u.textContent = x.un + (u.getAttribute('data-pl-suf') || ''); }); } /* a miniatura e a unidade salvas no Editar; data-pl-suf: o «· Falta NCM» da lista */
  window.MOTOR_EXT.prodLista = { antes: plAntes, depois: plDepois, filJ: plFilJ, liga: plLiga, pinta: function () { plMini(); plPinta(); }, mini: plMini, api: { PL: PL, PL_ID: PL_ID, plNum: plNum, plQt: plQt, plInfo: plInfo, plGs: plGs } };
})();
/* ===== um formulário de produto em todo caminho (D-147, 21/12/2026; PM do Financeiro, decisoes.md D-147) =====
   Ganchos no motor 10r-produto-lista.js. Todo caminho que cria ou edita produto (o «+ Novo › Novo produto» de qualquer tela, o ⋮ › Editar do card de Administração › Produtos,
   o Editar do bloco «Cadastro do produto» e o Mais opções › Editar da página do produto) abre a janela de Configurações › Produtos (D-146: Identificação, Preço e estoque,
   Dados fiscais, Anexos e Atividades) por cima da tela em que se está; o formulário em sanfonas e o de 4 campos saíram. Na produção o produto tem um cadastro só
   (Areas/Sistema/Views/GerenciarProdutos/Produto.cshtml). As duas listas leem a mesma base: o que se salva na janela vale nos cards de Administração (nome, estoque, preço,
   mínimo e o status «Abaixo do mínimo») e na lista de Configurações; o produto criado entra nas duas; o excluído sai das duas. A aba Dados da página do produto mostra o
   cadastro inteiro só para ler, e o Editar dela abre a janela. Regra: regras/produtos.feature, «Um formulário de produto em todo caminho» (@D-147). Só tela */
(function () { var X = window.MOTOR_EXT, P = X.plApi, J = P.pj, E = P.E, TELAS = P.TELAS, esc = P.esc, Q = X.prodLista.api, ID = 'cadastro-produtos', NOVO = 'tela|' + ID + '|+ Novo ▾|Produtoum produto ou peça que você vende ou usa', AB = null;
  function nk(s) { return String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, ' ').trim(); }
  function tela() { return TELAS[ID] ? Promise.resolve(TELAS[ID]) : J.carrega('telas/' + ID + '.json').then(function (t) { TELAS[ID] = t; return t; }); }
  function linhas() { var r = []; Q.plGs().forEach(function (g) { (g.linhas || []).forEach(function (l) { r.push(l); }); }); return r; }
  function achaL(c, nm) { var r = null; P.catLinha(c, '') /* dá a chave às linhas */; linhas().forEach(function (l) { if (!r && !l._exc && nk(l.t) === nk(nm)) r = l; }); return r; }
  X.pjAbre = function (nome, b) { if (X.pj) return; tela().then(function (c) { if (X.pj) return; var j = X.pj = { t: E.tela, c: c, fim: fim, fisc: X.pjFiscVem }, l = nome && achaL(c, nome); X.pjFiscVem = null; if (j.fisc) fiscGuarda(j.fisc); if (nome && !l) { X.pj = null; P.acxAviso('Produto «' + nome + '» não encontrado no cadastro.'); return; }
    E.tela = c; if (l) { var h = j.h = document.createElement('button'); h.type = 'button'; h.hidden = true; h.textContent = 'Editar'; h.setAttribute('data-aj-k', l._cat); h.setAttribute('data-aj-msg', 'Editar · ' + l.t); document.getElementById('conteudo').appendChild(h); h.click(); }
    else { J.CAT.k = ''; J.nome(''); J.rec(NOVO).then(function (r) { if (X.pj === j) J.usa(r, b || document.querySelector('#topo .novo'), NOVO); }); }
    var n = 0, iv = setInterval(function () { if (X.pj !== j) return clearInterval(iv); if (P.ACX.aberta) { clearInterval(iv); if (j.h) { j.h.remove(); j.h = null; } if (j.fisc) fiscVai(j.fisc); return; } if (++n > 200) { clearInterval(iv); fim(); } }, 50); }); };
  function fim() { var j = X.pj; if (!j) return; X.pj = null; if (j.h) j.h.remove(); if (E.tela === j.c) E.tela = j.t; P.conteudo(); if (j.fisc) fiscVolta(j.fisc); }
  /* D-154 (21/12/2026): da etiqueta «Sem dado fiscal · Atualizar tributação» da fatura (13-aberto-fatura.js), a janela abre na aba «Dados fiscais» com o que falta destacado;
     ao fechar, a fatura volta onde estava e a etiqueta sai do item que ficou completo (pjFalta: só o que faltava na partida é conferido de novo). Regra: faturas.feature, «Item sem dado fiscal…» */
  var FR = { NCM: 'NCM', Unidade: 'Unidade na nota', Origem: 'Origem' };
  function fiscOk(k, v) { v = nk(v); return k === 'NCM' ? v.replace(/\D/g, '').length === 8 : !!v && !/^Selecione/.test(v); }
  function fiscItens(f) { return String(f || '').replace(/^Falta /, '').split(/, | e /).filter(function (k) { return FR[k]; }); }
  X.pjFalta = function (l, f) { if (!l || !l._ed) return f; var r = fiscItens(f).filter(function (k) { return !fiscOk(k, val(l, FR[k])); }); return r.length ? 'Falta ' + (r.length > 1 ? r.slice(0, -1).join(', ') + ' e ' + r[r.length - 1] : r[0]) : ''; };
  X.pjFiscTxt = function (nm) { var l = linhas().filter(function (y) { return !y._exc && nk(y.t) === nk(nm); })[0], f = l && ((l._d0 || l.d || [])[0] || ''); if (!l || !/^(Fiscal completo|Falta )/.test(f)) return null; return /^Falta /.test(f) ? X.pjFalta(l, f) || 'Fiscal completo' : f; };
  function fiscSr() { var hs = [].filter.call(document.querySelectorAll('#acx-camada .acx-host'), function (h) { return h.shadowRoot && h.shadowRoot.querySelector('[role=tab]'); }); return hs.length ? hs[hs.length - 1].shadowRoot : null; }
  function fiscVai(v) { var n = 0; (function vai() { var sr = fiscSr(), g = sr && [].filter.call(sr.querySelectorAll('[role=tab]'), function (x) { return x.textContent.trim() === 'Dados fiscais'; })[0]; if (!g) { if (++n < 40) setTimeout(vai, 50); return; } if (g.getAttribute('aria-selected') !== 'true') { g.click(); if (++n < 40) setTimeout(vai, 100); return; } /* a aba só troca depois que a janela liga os cliques */
    setTimeout(function () { var p0 = null; fiscItens(v.f).forEach(function (k) { var c = sr.querySelector('[data-pf-k="' + FR[k] + '"]'), i = c && c.querySelector('input,select'); if (!i || fiscOk(k, i.value)) return; c.classList.add('err'); i.setAttribute('aria-invalid', 'true');
      if (!c.querySelector('.ds-campo-apoio,.m')) c.insertAdjacentHTML('beforeend', '<p class="m">Obrigatório para emitir a nota fiscal de produto.</p>'); if (!p0) p0 = i;
      ['input', 'change'].forEach(function (ev) { i.addEventListener(ev, function () { var ok = fiscOk(k, i.tagName === 'SELECT' ? (i.options[i.selectedIndex] || {}).text : i.value); c.classList.toggle('err', !ok); if (ok) i.removeAttribute('aria-invalid'); else i.setAttribute('aria-invalid', 'true'); }); }); });
      if (p0) try { p0.focus(); } catch (er) {} }, 80); })(); }
  function fiscGuarda(v) { var b = v.b, k = b && b.closest && b.closest('[data-mt-card]'), e = b; v.card = k ? k.getAttribute('data-mt-card') : ''; v.sc = []; v.y = window.scrollY;
    while (e && e !== document.body) { var c = e.id ? '#' + e.id : e.classList && e.classList.length ? '.' + e.classList[0] : ''; if (c && e.scrollTop > 0) v.sc.push([c, e.scrollTop]); e = e.parentElement; } }
  function fiscVolta(v) { setTimeout(function () { var k = v.card && document.querySelector('#conteudo [data-mt-card="' + v.card + '"] [data-mt="abre"][aria-expanded="false"]'); if (k) k.click(); /* o card aberto volta aberto */
    setTimeout(function () { try { window.scrollTo(0, v.y || 0); } catch (er) {} (v.sc || []).forEach(function (x) { var e = document.querySelector(x[0]); if (e) e.scrollTop = x[1]; });
      var b = v.b && v.b.isConnected ? v.b : document.querySelector((v.card ? '#conteudo [data-mt-card="' + v.card + '"] ' : '#conteudo ') + '[data-li-fisc]') || (v.card && document.querySelector('#conteudo [data-mt-card="' + v.card + '"] [data-mt="abre"][aria-expanded]')); if (b) setTimeout(function () { try { if (b.isConnected) b.focus({ preventScroll: true }); } catch (er) {} }, 250); (v.sc || []).forEach(function (x) { var e = document.querySelector(x[0]); if (e) e.scrollTop = x[1]; }); }, k ? 350 : 0); }, 60); }
  /* a base única: cada linha de Configurações › Produtos é um card de Administração › Produtos (o mesmo nome na partida; depois, a chave guardada na linha) */
  var ST0 = { b: ['Abaixo do mínimo', 'produtos01'], a: ['Ativo', 'produtos05'] };
  function uq(u) { return u === 'un' ? 'un.' : u; }
  function qt(n) { return Q.plQt(n); }
  function brl(n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function cur(a, r, v) { var c = a.ab.curtos = a.ab.curtos || [], x = c.filter(function (y) { return y[1] === r; })[0]; if (x) x[0] = v; else c.push([v, r]); }
  function poe(A, a, l, i) { var bx = i.min != null && i.min > 0 && i.t < i.min, de = function (k) { return A.filter(function (y) { return y.id === ST0[k][1]; })[0]; }, m = de(bx ? 'b' : 'a');
    a.titulo = String(l.t); a.cel = a.cel || [['', 'Em estoque', 'data']]; a.cel[0][0] = (bx ? qt(i.t) + ' de ' + qt(i.min) : qt(i.t)) + ' ' + uq(i.un); a.cel[0][2] = bx ? 'contagem' : 'data'; a.celCrit = bx;
    a.ab = a.ab || { curtos: [], secoes: [], ultima: '' }; cur(a, 'Preço de venda', i.v == null ? 'Sem preço' : brl(i.v)); if (i.min != null || a.ab.curtos.some(function (y) { return y[1] === 'Estoque mínimo'; })) cur(a, 'Estoque mínimo', i.min == null ? 'Sem mínimo definido' : qt(i.min) + ' ' + uq(i.un));
    a.abaixoMin = bx; a.semMinimo = i.min == null; a.grupo = bx ? 'abaixo do mínimo' : 'em dia';
    if (i.cat) { var cs = (X.prodEdApi && X.prodEdApi.cats()) || [], pt = String(a.sub || '').split(' · ').filter(Boolean), ix = -1; pt.forEach(function (y, k) { if (ix < 0 && (cs.indexOf(y) >= 0 || P.cr(y, 1))) ix = k; }); if (ix < 0) pt.unshift(i.cat); else pt[ix] = i.cat; a.sub = pt.join(' · '); }
    if (bx || a.st === 'Abaixo do mínimo') { a.st = ST0[bx ? 'b' : 'a'][0]; if (m) { a.cor = m.cor; a.icone = m.icone; } a.critico = bx; } }
  function info(l) { var i = Q.plInfo(l); if (l._t0 != null && l._t0 !== l.t) { var o = Q.plInfo(Object.assign({}, l, { t: l._t0 })); ['cat', 'eq', 'esp', 'min', 't', 'v', 'un'].forEach(function (k) { i[k] = o[k]; }); var s = (X.prodEst || {})[l.t]; if (s) i = Q.plInfo(l); } return i; }
  X.pjCod = function (nm) { var l = linhas().filter(function (y) { return !y._exc && nk(y.t) === nk(nm); })[0], A = (P.D().admin || {}).produtos || [], a; if (!l || l._ed || l._v) return null; a = A.filter(function (y) { return l._adm ? y.id === l._adm : nk(y.titulo) === nk(nm); })[0]; return a ? ((a.cel || []).filter(function (y) { return y[1] === 'Código'; })[0] || [''])[0] : null; };
  X.pjSync = function () { var D = P.D(), A = D && D.admin && D.admin.produtos; if (!A) return; var c = TELAS[ID]; if (c) P.catLinha(c, '');
    linhas().forEach(function (l) { var a = l._adm ? A.filter(function (y) { return y.id === l._adm; })[0] : null;
      if (!l._adm && !l._exc) { a = A.filter(function (y) { return nk(y.titulo) === nk(l.t) && !y._pj; })[0]; if (a) a._pj = 1; }
      if (l._exc) { if (a) A.splice(A.indexOf(a), 1); l._adm = l._adm || '-'; return; }
      var i = info(l), sg = JSON.stringify([l.t, i.t, i.min, i.v, i.un, i.cat]);
      if (!a && !l._adm) { var n = A.reduce(function (m, y) { var q = +String(y.id).replace(/\D/g, ''); return q > m ? q : m; }, 0) + 1, m0 = A.filter(function (y) { return y.id === 'produtos05'; })[0] || {};
        a = { id: 'produtos' + (n < 10 ? '0' : '') + n, st: 'Ativo', cor: m0.cor, icone: m0.icone, critico: false, titulo: String(l.t), sub: i.cat || 'Peças', foto: String(l.t).charAt(0).toUpperCase(), cel: [['', 'Em estoque', 'data']],
          ab: { curtos: [], secoes: [['Descrição', 'esq', String(l.t)]], ultima: '' }, emReposicao: false, parado60: false, menu: 'm1', _pj: 1 }; A.push(a); l._pjS = ''; }
      if (!a) return; l._adm = a.id; if (l._pjS == null) l._pjS = (X.prodEst || {})[l._t0 != null ? l._t0 : l.t] ? '' : sg; if (l._pjS === sg) return; l._pjS = sg; poe(A, a, l, i); });
    var t = E.tela; if (t && t.detalhe && t.card && t.card.d) { var d = A.filter(function (y) { return y.id === t.card.d.id; })[0]; if (d) ['titulo', 'sub', 'cel', 'ab', 'st', 'cor', 'icone', 'critico', 'abaixoMin', 'semMinimo', 'grupo', 'celCrit', 'parado60'].forEach(function (k) { if (d[k] !== undefined) t.card.d[k] = d[k]; }); } };
  /* a aba Dados da página do produto: o cadastro inteiro só para ler (os mesmos dados da janela), e o Editar do bloco abre a janela */
  function painel(l, r) { var h = l._ed && l._ed.p, v = null; if (!h) return null; Object.keys(h).some(function (k) { var w = document.createElement('div'); w.innerHTML = h[k];
      var lb = [].filter.call(w.querySelectorAll('label'), function (x) { return nk(x.textContent).replace(/\s*\*$/, '') === r; })[0], c = lb && (lb.htmlFor ? w.querySelector('[id="' + lb.htmlFor + '"]') : lb.querySelector('input,select,textarea'));
      if (!c) return false; if (c.tagName === 'SELECT') { var o = c.querySelector('option[selected]') || c.options[0]; v = o ? nk(o.textContent) : ''; } else v = c.tagName === 'TEXTAREA' ? c.textContent : c.getAttribute('value') || ''; return true; }); return v; }
  function val(l, r) { var x = l._ed && (l._ed.c || []).filter(function (y) { return nk(y[0]).replace(/\s*\*$/, '') === r; })[0]; if (x) return x[1]; var p = painel(l, r); if (p != null) return p; if (l._v && l._v[r] != null) return l._v[r];
    var it = AB && AB.itens && (AB.itens[l._t0 != null ? l._t0 : l.t] || AB.itens[l.t]), k = AB ? AB.campos.map(function (c) { return c.k; }).indexOf(r) : -1, o = '';
    if (it && k >= 0) Object.keys(it).forEach(function (tb) { (it[tb] || []).forEach(function (s) { (s.c || []).forEach(function (y) { if (y[0] === k && y[1] != null) o = y[1]; }); }); }); return o; }
  X.pjPinta = function (t) { if (!t || !t.detalhe || t.detalhe.objeto !== 'Produto' || !t.card || X.pj) return; var ab = document.querySelector('#conteudo .det-abas [role=tab][aria-selected="true"]'); if (!ab || ab.getAttribute('data-det-aba') !== 'Dados') return;
    var s = document.querySelector('#conteudo section[data-det-bloco="copia"] [data-det-editar^="produto:"]'), sec = s && s.closest('section'), g = sec && sec.querySelector('.det-cg'); if (!g || sec.querySelector('[data-pj-dados]')) return;
    if (!AB) { J.abJ().then(function (j) { AB = j || { campos: [], itens: {} }; X.pjPinta(E.tela); }); return; }
    var A = (P.D().admin || {}).produtos || [], a = A.filter(function (y) { return y.id === t.card.d.id; })[0] || t.card.d, l = linhas().filter(function (y) { return y._adm === a.id; })[0] || linhas().filter(function (y) { return nk(y.t) === nk(a.titulo); })[0];
    if (!l) return; var i = info(l), nm = String(l.t), st = (X.prodEst || {})[l._t0 != null && !(X.prodEst || {})[nm] ? l._t0 : nm] || {}, es = X.prodEd.est(l._t0 != null && !(X.prodEst || {})[nm] ? l._t0 : nm), cod = ((a.cel || []).filter(function (y) { return y[1] === 'Código'; })[0] || [])[0] || '';
    var emp = es.t - es.c.reduce(function (m, y) { return m + (+y[1] || 0); }, 0), un = i.un, vv = !/[?&]valores=nao\b/.test(location.search), pr = function (r) { var x = val(l, r); return x || '—'; };
    var P2 = [['Imagem', st.img ? '<img alt="' + esc('Imagem de ' + nm) + '" src="' + st.img + '" style="width:48px;height:48px;object-fit:cover;border-radius:var(--raio-pequeno,4px)">' : 'Sem imagem', 1], ['Nome', nm], ['Código externo', val(l, 'Código externo') || cod || '—'], ['Categoria', i.cat || '—'], ['Unidade', un],
      ['Descrição', val(l, 'Descrição') || i.de || '—'], ['Equipamento associado', i.eq || '—'], ['Especificações', i.esp.length ? i.esp.map(function (y) { return y[0] + ': ' + y[1]; }).join(' · ') : '—'],
      ['Preço de custo', vv ? pr('Preço de custo') : '--'], ['Preço de venda', vv ? (i.v == null ? 'Sem preço' : brl(i.v)) : '--'], ['Estoque mínimo', i.min == null ? 'Sem mínimo definido' : qt(i.min) + ' ' + un],
      ['Situação fiscal', (l.d || [])[0] || '—'], ['NCM', pr('NCM')], ['CFOP', pr('CFOP')], ['CST do ICMS', pr('CST do ICMS')],
      ['Estoque total', qt(es.t) + ' ' + un], ['Estoque empresa', qt(emp) + ' ' + un], ['Com colaboradores', qt(es.t - emp) + ' ' + un]];
    var par = function (x) { return '<div><span class="det-cr">' + esc(x[0]) + '</span><span class="det-cv">' + (x[2] ? x[1] : esc(x[1])) + '</span></div>'; };
    g.outerHTML = '<div data-pj-dados=""><div class="det-cg" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + P2.map(par).join('') + '</div>' +
      '<h4 class="det-cr" style="margin:var(--espaco-4,16px) 0 var(--espaco-2,8px)">Estoque dos colaboradores</h4>' + (es.c.length ? '<ul style="margin:0;padding:0;list-style:none">' + es.c.map(function (y) { return '<li class="det-cv">' + esc(y[0] + ' · ' + qt(+y[1] || 0) + ' ' + un + (y[2] ? ' · última movimentação ' + y[2] : '')) + '</li>'; }).join('') + '</ul>' : '<p class="det-cv">Nenhum colaborador com este produto.</p>') + '</div>'; };
})();
